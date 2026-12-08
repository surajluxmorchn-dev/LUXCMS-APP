import re
from rest_framework import serializers


class NurseLoginSerializer(serializers.Serializer):
    nurse_id = serializers.CharField(required=False)
    email = serializers.EmailField(required=False)
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, attrs):
        nurse_id = attrs.get("nurse_id")
        email = attrs.get("email")

        if not nurse_id and not email:
            raise serializers.ValidationError(
                "Please enter your Nurse ID or registered email."
            )

        if nurse_id and email:
            raise serializers.ValidationError(
                "Please provide either Nurse ID or email, not both."
            )

        if nurse_id:
            attrs["nurse_id"] = nurse_id.strip().upper()

        if email:
            attrs["email"] = email.strip().lower()

        return attrs


class NurseForgotPasswordSerializer(serializers.Serializer):
    nurse_id = serializers.CharField(required=False)
    email = serializers.EmailField(required=False)

    def validate(self, attrs):
        nurse_id = attrs.get("nurse_id")
        email = attrs.get("email")

        if not nurse_id and not email:
            raise serializers.ValidationError(
                "Please enter your Nurse ID or registered email."
            )

        if nurse_id and email:
            raise serializers.ValidationError(
                "Please provide either Nurse ID or email, not both."
            )

        if nurse_id:
            attrs["nurse_id"] = nurse_id.strip().upper()

        if email:
            attrs["email"] = email.strip().lower()

        return attrs


class NurseResetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )
    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, attrs):
        password = attrs["new_password"]
        confirm_password = attrs["confirm_password"]

        if password != confirm_password:
            raise serializers.ValidationError(
                "Password and confirm password do not match."
            )

        if len(password) < 8:
            raise serializers.ValidationError(
                "Password must contain at least 8 characters."
            )

        if not re.search(r"[A-Z]", password):
            raise serializers.ValidationError(
                "Password must contain at least one uppercase letter."
            )

        if not re.search(r"[a-z]", password):
            raise serializers.ValidationError(
                "Password must contain at least one lowercase letter."
            )

        if not re.search(r"\d", password):
            raise serializers.ValidationError(
                "Password must contain at least one number."
            )

        if not re.search(r"[^A-Za-z0-9]", password):
            raise serializers.ValidationError(
                "Password must contain at least one special character."
            )

        return attrs