# Django imports
from django.db import models
from django.db.models import Q
import uuid
from uuid import uuid4

# Module imports
from .project import ProjectBaseModel
from .base import BaseModel

class Shop(models.Model):
    id = models.UUIDField(
        default=uuid.uuid4, unique=True, editable=False, db_index=True, primary_key=True
    )
    name = models.CharField(
        max_length=255,
        verbose_name="Shop Name"
    )
    project = models.ForeignKey(
        "db.Project",  # Указываем связанную модель Project
        on_delete=models.CASCADE,
        related_name="shops",
        verbose_name="Project",
        db_column="project_id"  # Явно указываем название колонки в БД
    )

    class Meta:
        verbose_name = "Shop"
        verbose_name_plural = "Shops"
        db_table = "shops"
        ordering = ("name",)
        # Обеспечиваем уникальность имени магазина в рамках проекта
        constraints = [
            models.UniqueConstraint(
                fields=["name", "project"],
                name="unique_shop_name_per_project"
            )
        ]

    def __str__(self):
        return f"{self.name} (Project: {self.project.name})"