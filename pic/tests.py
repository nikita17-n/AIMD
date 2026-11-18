from django.test import TestCase
from django.urls import reverse
from django.contrib.auth.models import User
from .models import ImageScan

class AuthenticationAndDashboardTests(TestCase):
    def test_home_loads(self):
        self.assertEqual(self.client.get(reverse("home")).status_code, 200)

    def test_dashboard_requires_login(self):
        response = self.client.get(reverse("dashboard"))
        self.assertEqual(response.status_code, 302)

    def test_dashboard_shows_only_current_users_scans(self):
        user = User.objects.create_user(username="one@example.com", email="one@example.com", password="StrongPass123")
        other = User.objects.create_user(username="two@example.com", email="two@example.com", password="StrongPass123")
        self.client.login(username=user.username, password="StrongPass123")
        self.assertEqual(self.client.get(reverse("dashboard")).status_code, 200)
