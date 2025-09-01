from plane.db.models import Shop
from .base import BaseSerializer

class ShopSerializer(BaseSerializer):
    class Meta:
        model = Shop
        fields = ["id", "name", "project"]