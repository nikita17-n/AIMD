from django.conf import settings
from django.db import models

class ImageScan(models.Model):
    RESULT_CHOICES = [
        ("ai", "Likely AI-generated"),
        ("real", "Likely authentic"),
        ("unknown", "Inconclusive"),
    ]
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("completed", "Completed"),
        ("failed", "Failed"),
    ]
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                              null=True, blank=True, related_name="image_scans")
    image = models.ImageField(upload_to="scanned_images/%Y/%m/")
    original_name = models.CharField(max_length=255, blank=True)
    result = models.CharField(max_length=20, choices=RESULT_CHOICES, default="unknown")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    confidence = models.FloatField(null=True, blank=True)
    ai_probability = models.FloatField(null=True, blank=True)
    real_probability = models.FloatField(null=True, blank=True)
    processing_ms = models.PositiveIntegerField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Scan #{self.pk} ({self.get_result_display()})"

class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=180, blank=True)
    message = models.TextField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)
    is_resolved = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.subject or 'Contact'} — {self.email}"
