from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from plane.db.models import Customer, Project
from plane.app.serializers import CustomerSerializer
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

@method_decorator(csrf_exempt, name='dispatch')
class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    # permission_classes = [IsAuthenticated]
    permission_classes = [] 

    def get_queryset(self):
        project_id = self.kwargs.get("project_id")
        return Customer.objects.filter(project_id=project_id).order_by("name")

    def perform_create(self, serializer):
        project_id = self.kwargs.get("project_id")
        project = get_object_or_404(Project, id=project_id)
        serializer.save(project=project)
