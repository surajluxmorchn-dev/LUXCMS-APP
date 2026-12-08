from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed


class DoctorUser:

    def __init__(self, doctor):

        self.doctor_id = doctor["doctor_id"]
        self.full_name = doctor["full_name"]
        self.email = doctor["email"]
        self.mobile_number = doctor["mobile_number"]

        self.is_authenticated = True
        self.is_active = doctor.get("is_active", True)


class DoctorJWTAuthentication(JWTAuthentication):

    def get_user(self, validated_token):

        doctor_id = validated_token.get("doctor_id")

        if not doctor_id:
            raise AuthenticationFailed("Invalid doctor token")

        from doctor_accounts.db import doctors_collection

        doctor = doctors_collection.find_one({
            "doctor_id": doctor_id,
            "is_active": True
        })

        if not doctor:
            raise AuthenticationFailed("Doctor not found or inactive")

        return DoctorUser(doctor)