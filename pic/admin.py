
from django.contrib import admin
from django.utils.html import format_html
from .models import ImageScan


@admin.register(ImageScan)
class ImageScanAdmin(admin.ModelAdmin):

    # Columns displayed on the admin list page
    list_display = (
        'id',
        'image_preview',
        'result',
        'status',
        'confidence',
        'uploaded_at',
    )

    # Filters on the right side
    list_filter = (
        'result',
        'status',
        'uploaded_at',
    )

    # Search functionality
    search_fields = ('result', 'status')

    # Show newest scans first
    ordering = ('-uploaded_at',)

    # Number of records per page
    list_per_page = 20

    # Date-based navigation
    date_hierarchy = 'uploaded_at'

    # Prevent accidental editing of upload date
    readonly_fields = ('uploaded_at', 'image_preview')

    # Display image preview
    @admin.display(description='Image Preview')
    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" width="100" height="100" '
                'style="object-fit:cover; border-radius:8px;" />',
                obj.image.url
            )
        return "No Image"

    # Organize the edit page into sections
    fieldsets = (
        ('Uploaded Image', {
            'fields': ('image', 'image_preview')
        }),
        ('Detection Information', {
            'fields': ('result', 'status', 'confidence')
        }),
        ('Upload Information', {
            'fields': ('uploaded_at',)
        }),
    )
admin.site.site_header = "AIMD - AI Image Detection"
admin.site.site_title = "AIMD Admin Portal"
admin.site.index_title = "Welcome to AIMD Management"