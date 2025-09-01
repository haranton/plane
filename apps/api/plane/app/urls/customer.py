from django.urls import path, include
from rest_framework.routers import DefaultRouter
from plane.app.views import CustomerViewSet

router = DefaultRouter()
router.register(
    r"customers", 
    CustomerViewSet, 
    basename="customer"
)

urlpatterns = [
    path(
        "workspaces/<str:slug>/projects/<uuid:project_id>/",
        include(router.urls)
    ),
]
