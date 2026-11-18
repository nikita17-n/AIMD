
from django.db import models


class ImageScan(models.Model):

    # Detection result choices
    RESULT_CHOICES = [
        ('ai', 'AI Generated'),
        ('real', 'Authentic'),
        ('unknown', 'Unknown'),
    ]

    # Scan status choices
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    # Uploaded image
    image = models.ImageField(upload_to='scanned_images/')

    # Detection information
    result = models.CharField(
        max_length=20,
        choices=RESULT_CHOICES,
        default='unknown'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    confidence = models.FloatField(
        null=True,
        blank=True
    )

    # Upload date
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Image Scan {self.id}"
