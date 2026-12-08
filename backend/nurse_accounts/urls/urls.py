from django.urls import path

from nurse_accounts.views.views import (
    NurseForgotPasswordView,
    NurseResetPasswordView,
     NurseLoginView,
)

urlpatterns = [
    path("forgot-password/",NurseForgotPasswordView.as_view(),name="nurse-forgot-password"),

    path("reset-password/",NurseResetPasswordView.as_view(),name="nurse-reset-password"),

    path("login/",NurseLoginView.as_view(),name="nurse-login"),
]