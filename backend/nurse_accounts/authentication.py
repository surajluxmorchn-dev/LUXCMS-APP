from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed

from nurse_accounts.db import nurses_collection


class NurseUser:

    def __init__(self, nurse):

        self.nurse_id = nurse["nurse_id"]
        self.full_name = nurse["full_name"]
        self.email = nurse["email"]

        self.is_authenticated = True
        self.is_active = nurse.get("is_active", False)


class NurseJWTAuthentication(JWTAuthentication):

    def get_user(self, validated_token):

        nurse_id = validated_token.get("nurse_id")

        if not nurse_id:
            raise AuthenticationFailed(
                "Token does not contain nurse information."
            )

        nurse = nurses_collection.find_one({
            "nurse_id": nurse_id
        })

        if not nurse:
            raise AuthenticationFailed(
                "Nurse not found."
            )

        if not nurse.get("is_active", False):
            raise AuthenticationFailed(
                "Nurse account is inactive."
            )

        return NurseUser(nurse)