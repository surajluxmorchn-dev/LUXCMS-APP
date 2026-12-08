from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status

from django.core.mail import send_mail
from django.conf import settings


from doctor_accounts.serializers.serializer import DoctorLoginSerializer

import os
import secrets
import hashlib
from datetime import datetime, timedelta, timezone
from django.conf import settings
from django.core.mail import send_mail
from rest_framework.permissions import AllowAny

from doctor_accounts.db import (
    doctors_collection,
    password_reset_tokens_collection
)

from doctor_accounts.serializers.serializer import (
    DoctorForgotPasswordSerializer
)

from django.contrib.auth.hashers import make_password
from doctor_accounts.serializers.serializer import DoctorResetPasswordSerializer


class DoctorLoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = DoctorLoginSerializer(data=request.data)

        if serializer.is_valid():

            return Response(
                {
                    "success": True,
                    "message": "Doctor login successful",
                    "data": serializer.validated_data
                },
                status=status.HTTP_200_OK
            )

        return Response(
            {
                "success": False,
                "message": "Login failed",
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )


class TestEmailView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        try:
            send_mail(
                subject="Doctor Authentication - Email Test",
                message="Your Django email configuration is working successfully!",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=["srinivasan95009@gmail.com"],
                fail_silently=False,
            )

            return Response({
                "success": True,
                "message": "Test email sent successfully!"
            }, status=status.HTTP_200_OK)

        except Exception as e:

            return Response({
                "success": False,
                "message": str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)



class DoctorForgotPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = DoctorForgotPasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Invalid email address",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data["email"]

        doctor = doctors_collection.find_one({
            "email": email,
            "is_active": True
        })

        # Use the same response whether the account exists or not.
        if not doctor:
            return Response(
                {
                    "success": True,
                    "message": "If the email is registered, a password reset link will be sent."
                },
                status=status.HTTP_200_OK
            )

        # Generate a secure random token
        reset_token = secrets.token_urlsafe(32)

        # Store only the SHA-256 hash
        token_hash = hashlib.sha256(
            reset_token.encode()
        ).hexdigest()

        # Set token expiry to 30 minutes
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=30)

        # Invalidate previous reset tokens for this doctor
        password_reset_tokens_collection.delete_many({
            "doctor_id": doctor["doctor_id"]
        })

        # Store the new token
        password_reset_tokens_collection.insert_one({
            "doctor_id": doctor["doctor_id"],
            "token_hash": token_hash,
            "expires_at": expires_at,
            "used": False,
            "created_at": datetime.now(timezone.utc)
        })

        # Build reset link
        frontend_url = os.getenv(
            "FRONTEND_URL",
            "http://localhost:3000"
        )

        reset_link = (
            f"{frontend_url.rstrip('/')}/reset-password/"
            f"?token={reset_token}"
        )

        # Send reset email
        send_mail(
            subject="Doctor Password Reset",
            message=(
                f"Hello {doctor['full_name']},\n\n"
                "We received a request to reset your password.\n\n"
                f"Click the link below to reset your password:\n{reset_link}\n\n"
                "This link expires in 30 minutes and can only be used once.\n\n"
                "If you did not request this, please ignore this email."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False
        )

        return Response(
            {
                "success": True,
                "message": "If the email is registered, a password reset link will be sent."
            },
            status=status.HTTP_200_OK
        )



class DoctorResetPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = DoctorResetPasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Password validation failed",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        reset_token = serializer.validated_data["token"]

        # Hash the received token
        token_hash = hashlib.sha256(
            reset_token.encode()
        ).hexdigest()

        # Find valid reset token
        token_record = password_reset_tokens_collection.find_one({
            "token_hash": token_hash,
            "used": False,
            "expires_at": {
                "$gt": datetime.now(timezone.utc)
            }
        })

        if not token_record:
            return Response(
                {
                    "success": False,
                    "message": "Invalid or expired reset token"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find doctor
        doctor = doctors_collection.find_one({
            "doctor_id": token_record["doctor_id"],
            "is_active": True
        })

        if not doctor:
            return Response(
                {
                    "success": False,
                    "message": "Doctor not found or inactive"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # Hash the new password
        new_password_hash = make_password(
            serializer.validated_data["new_password"]
        )

        # Update doctor password
        doctors_collection.update_one(
            {"doctor_id": doctor["doctor_id"]},
            {
                "$set": {
                    "password": new_password_hash
                }
            }
        )

        # Mark reset token as used
        password_reset_tokens_collection.update_one(
            {"_id": token_record["_id"]},
            {
                "$set": {
                    "used": True,
                    "used_at": datetime.now(timezone.utc)
                }
            }
        )

        return Response(
            {
                "success": True,
                "message": "Password reset successfully"
            },
            status=status.HTTP_200_OK
        )