from plane.app.views.base import BaseViewSet
from plane.db.models import Shop, Project
from plane.app.serializers import ShopSerializer
from django.shortcuts import get_object_or_404

class ShopViewSet(BaseViewSet):
    serializer_class = ShopSerializer
    model = Shop  

    def get_queryset(self):
        project_id = self.kwargs.get("project_id")
        return Shop.objects.filter(project_id=project_id).order_by("name")

    def perform_create(self, serializer):
        project_id = self.kwargs.get("project_id")
        project = get_object_or_404(Project, id=project_id)
        serializer.save(project=project)
