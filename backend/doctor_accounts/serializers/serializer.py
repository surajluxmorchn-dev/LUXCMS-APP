from rest_framework import serializers
from django.contrib.auth.hashers import check_password
from rest_framework_simplejwt.tokens import RefreshToken

from rest_framework import serializers

from doctor_accounts.db import doctors_collection


class DoctorLoginSerializer(serializers.Serializer):

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):

        email = attrs["email"].strip().lower()
        password = attrs["password"]

        # Find doctor in MongoDB
        doctor = doctors_collection.find_one({
            "email": email
        })

        # Verify email and password
        if not doctor or not check_password(
            password,
            doctor.get("password", "")
        ):
            raise serializers.ValidationError(
                "Invalid email or password"
            )

        # Check doctor account status
        if not doctor.get("is_active", False):
            raise serializers.ValidationError(
                "Doctor account is inactive"
            )

        # Generate JWT tokens
        refresh = RefreshToken()

        refresh["doctor_id"] = doctor["doctor_id"]
        refresh["email"] = doctor["email"]

        access = refresh.access_token

        return {
            "doctor": {
                "doctor_id": doctor["doctor_id"],
                "full_name": doctor["full_name"],
                "email": doctor["email"],
                "mobile_number": doctor["mobile_number"],
                "specialization": doctor["specialization"]
            },
            "refresh": str(refresh),
            "access": str(access)
        }

class DoctorForgotPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    def validate_email(self, value):
        return value.strip().lower()


class DoctorResetPasswordSerializer(serializers.Serializer):

    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):

        password = attrs["new_password"]
        confirm_password = attrs["confirm_password"]

        if password != confirm_password:
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match"}
            )

        if len(password) < 8:
            raise serializers.ValidationError(
                {"new_password": "Password must contain at least 8 characters"}
            )

        if not any(char.isupper() for char in password):
            raise serializers.ValidationError(
                {"new_password": "Password must contain an uppercase letter"}
            )

        if not any(char.isdigit() for char in password):
            raise serializers.ValidationError(
                {"new_password": "Password must contain a number"}
            )

        if not any(not char.isalnum() for char in password):
            raise serializers.ValidationError(
                {"new_password": "Password must contain a special character"}
            )

        return attrs