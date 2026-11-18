from django.contrib import admin
from .models import ImageScan, ContactMessage

@admin.register(ImageScan)
class ImageScanAdmin(admin.ModelAdmin):
    list_display = ("id", "original_name", "owner", "result", "status", "confidence", "uploaded_at")
    list_filter = ("result", "status", "uploaded_at")
    search_fields = ("original_name", "owner__email")
    readonly_fields = ("uploaded_at", "processing_ms")

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "subject", "created_at", "is_resolved")
    list_filter = ("is_resolved", "created_at")
    search_fields = ("name", "email", "subject", "message")
