from django.urls import path

from doctor_accounts.views.views import (
    DoctorLoginView,
    TestEmailView,
     DoctorForgotPasswordView,
     DoctorResetPasswordView,
)

urlpatterns = [
    path("login/", DoctorLoginView.as_view(), name="doctor-login"),

    path("test-email/", TestEmailView.as_view(), name="test-email"),

    path("forgot-password/",DoctorForgotPasswordView.as_view(),name="doctor-forgot-password"),

    path("reset-password/", DoctorResetPasswordView.as_view(), name="doctor-reset-password"),
]