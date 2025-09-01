from django.urls import path, include
from rest_framework.routers import DefaultRouter
from plane.app.views import ShopViewSet

router = DefaultRouter()
router.register(
    r"shops", 
    ShopViewSet, 
    basename="shop"
)

urlpatterns = [
    path(
        "workspaces/<str:slug>/projects/<uuid:project_id>/",
        include(router.urls)
    ),
]
