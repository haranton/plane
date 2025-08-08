# Django imports
from django.db import models
from django.db.models import Q
import uuid
from uuid import uuid4

# Module imports
from .project import ProjectBaseModel
from .base import BaseModel


class Customer(models.Model):
    """
    Model for shops reference with minimal fields
    """
    id = models.UUIDField(
        default=uuid.uuid4, unique=True, editable=False, db_index=True, primary_key=True
    )
    name = models.CharField(
        max_length=255,
        verbose_name="Customer Name"
    )

    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        verbose_name="Phone Number"
    )

    telegram_login = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="Telegram Login"
    )

    project = models.ForeignKey(
        "db.Project",  # Указываем связанную модель Project
        on_delete=models.CASCADE,
        related_name="customers",
        verbose_name="Project",
        db_column="project_id"  # Явно указываем название колонки в БД
    )

    class Meta:
        verbose_name = "Customer"
        verbose_name_plural = "Customers"
        db_table = "customers"
        ordering = ("name",)
        constraints = [
            models.UniqueConstraint(
                fields=["name", "project"],
                name="unique_customer_name_per_project"
            )
        ]

    def __str__(self):
        return f"{self.name} (Project: {self.project.name})"