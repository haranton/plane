from plane.app.views.base import BaseViewSet
from plane.db.models import Customer, Project
from plane.app.serializers import CustomerSerializer
from django.shortcuts import get_object_or_404

class CustomerViewSet(BaseViewSet):
    serializer_class = CustomerSerializer
    model = Customer  
    
    def get_queryset(self):
        project_id = self.kwargs.get("project_id")
        return Customer.objects.filter(project_id=project_id).order_by("name")

    def perform_create(self, serializer):
        project_id = self.kwargs.get("project_id")
        project = get_object_or_404(Project, id=project_id)
        serializer.save(project=project)
