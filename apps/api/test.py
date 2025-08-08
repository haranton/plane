from rest_framework.test import APIClient, APITestCase
from django.urls import reverse
from plane.models import Issue  # или откуда импортируется Issue


class IssueDetailAPITest(APITestCase):
    def setUp(self):
        # Создай необходимые объекты воркспейса, проекта и задачи для теста
        # Например:
        self.workspace_slug = "my-workspace"
        self.project_id = "some-uuid-project-id"
        self.issue = Issue.objects.create(
            project_id=self.project_id,
            workspace__slug=self.workspace_slug,
            # ... другие обязательные поля
        )
        self.url = reverse(
            'issue',  # имя из urls.py
            kwargs={
                "slug": self.workspace_slug,
                "project_id": self.project_id,
                "pk": self.issue.pk,
            }
        )
        self.client = APIClient()

    def test_get_issue_returns_correct_json(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)

        # Проверяем ключи в json ответе (пример)
        data = response.json()
        self.assertIn("id", data)
        self.assertIn("title", data)
        self.assertIn("state", data)
        # и т.д., что ожидаешь в JSON

        # Можно проверить конкретные значения
        self.assertEqual(data["id"], str(self.issue.pk))
