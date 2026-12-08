from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/nurse_accounts/", include("nurse_accounts.urls.urls")),
]
