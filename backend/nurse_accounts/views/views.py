from datetime import datetime, timezone

from django.conf import settings
from django.core.mail import send_mail
from django.contrib.auth.hashers import make_password, check_password

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken

from nurse_accounts.db import nurses_collection

from nurse_accounts.serializers.serializer import (
    NurseLoginSerializer,
    NurseForgotPasswordSerializer,
    NurseResetPasswordSerializer
)

from nurse_accounts.models.model import (
    generate_password_reset_token,
    hash_reset_token
)


# NURSE LOGIN API

class NurseLoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = NurseLoginSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Invalid input.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        # Find nurse using Nurse ID or email
        if data.get("nurse_id"):
            nurse = nurses_collection.find_one({
                "nurse_id": data["nurse_id"]
            })
        else:
            nurse = nurses_collection.find_one({
                "email": data["email"]
            })

        if not nurse or not check_password(
            data["password"],
            nurse.get("password", "")
        ):
            return Response(
                {
                    "success": False,
                    "message": "Invalid Nurse ID/email or password."
                },
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not nurse.get("is_active", False):
            return Response(
                {
                    "success": False,
                    "message": "Your nurse account is inactive."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        # Generate JWT tokens
        refresh = RefreshToken()
        refresh["nurse_id"] = nurse["nurse_id"]

        access = refresh.access_token

        return Response(
            {
                "success": True,
                "message": "Nurse login successful.",
                "nurse": {
                    "nurse_id": nurse["nurse_id"],
                    "full_name": nurse["full_name"],
                    "email": nurse["email"]
                },
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(access)
                }
            },
            status=status.HTTP_200_OK
        )


# NURSE FORGOT PASSWORD API

class NurseForgotPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = NurseForgotPasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Invalid input.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        if data.get("nurse_id"):
            nurse = nurses_collection.find_one({
                "nurse_id": data["nurse_id"],
                "is_active": True
            })
        else:
            nurse = nurses_collection.find_one({
                "email": data["email"],
                "is_active": True
            })

        generic_message = (
            "If the nurse account exists, a password reset link "
            "will be sent to the registered email."
        )

        if not nurse or not nurse.get("email"):
            return Response(
                {
                    "success": True,
                    "message": generic_message
                },
                status=status.HTTP_200_OK
            )

        token, token_hash, expiry = generate_password_reset_token()

        nurses_collection.update_one(
            {"_id": nurse["_id"]},
            {
                "$set": {
                    "reset_token_hash": token_hash,
                    "reset_token_expiry": expiry,
                    "updated_at": datetime.now(timezone.utc)
                }
            }
        )

        reset_link = (
            f"{settings.NURSE_PASSWORD_RESET_URL}"
            f"?token={token}"
        )

        subject = "Nurse Portal - Password Reset"

        message = f"""
Hello {nurse.get('full_name', 'Nurse')},

We received a request to reset your Nurse Portal password.

Click the link below to reset your password:

{reset_link}

This link is valid for 30 minutes and can only be used once.

If you did not request this password reset, please ignore this email.

Regards,
LUX Healthcare Team
"""

        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[nurse["email"]],
                fail_silently=False
            )

        except Exception:
            nurses_collection.update_one(
                {"_id": nurse["_id"]},
                {
                    "$set": {
                        "reset_token_hash": None,
                        "reset_token_expiry": None
                    }
                }
            )

            return Response(
                {
                    "success": False,
                    "message": "Unable to send password reset email."
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response(
            {
                "success": True,
                "message": generic_message
            },
            status=status.HTTP_200_OK
        )


# NURSE RESET PASSWORD API

class NurseResetPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = NurseResetPasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Invalid input.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        token_hash = hash_reset_token(data["token"])

        now = datetime.now(timezone.utc)

        nurse = nurses_collection.find_one({
            "reset_token_hash": token_hash,
            "reset_token_expiry": {"$gt": now},
            "is_active": True
        })

        if not nurse:
            return Response(
                {
                    "success": False,
                    "message": "Invalid or expired password reset link."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        result = nurses_collection.update_one(
            {
                "_id": nurse["_id"],
                "reset_token_hash": token_hash,
                "reset_token_expiry": {"$gt": now}
            },
            {
                "$set": {
                    "password": make_password(data["new_password"]),
                    "updated_at": now
                },
                "$unset": {
                    "reset_token_hash": "",
                    "reset_token_expiry": ""
                }
            }
        )

        if result.modified_count == 0:
            return Response(
                {
                    "success": False,
                    "message": "Invalid or expired password reset link."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            {
                "success": True,
                "message": "Password reset successfully."
            },
            status=status.HTTP_200_OK
        )