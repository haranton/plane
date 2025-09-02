from plane.db.models import Customer
from .base import BaseSerializer

class CustomerSerializer(BaseSerializer):
    class Meta:
        model = Customer
        fields = ["id", "name", "phone_number", "telegram_login", "project"]
        read_only_fields = ["id", "project"]