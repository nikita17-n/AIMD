from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):
    dependencies = [
        ("pic", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    operations = [
        migrations.AddField(
            model_name="imagescan", name="owner",
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE,
                                    related_name="image_scans", to=settings.AUTH_USER_MODEL),
        ),
        migrations.AddField(model_name="imagescan", name="original_name",
                            field=models.CharField(blank=True, max_length=255)),
        migrations.AddField(model_name="imagescan", name="ai_probability",
                            field=models.FloatField(blank=True, null=True)),
        migrations.AddField(model_name="imagescan", name="real_probability",
                            field=models.FloatField(blank=True, null=True)),
        migrations.AddField(model_name="imagescan", name="processing_ms",
                            field=models.PositiveIntegerField(blank=True, null=True)),
        migrations.AddField(model_name="imagescan", name="error_message",
                            field=models.TextField(blank=True)),
        migrations.AlterField(
            model_name="imagescan", name="image",
            field=models.ImageField(upload_to="scanned_images/%Y/%m/"),
        ),
        migrations.AlterField(
            model_name="imagescan", name="result",
            field=models.CharField(choices=[("ai", "Likely AI-generated"), ("real", "Likely authentic"), ("unknown", "Inconclusive")], default="unknown", max_length=20),
        ),
        migrations.AlterField(
            model_name="imagescan", name="status",
            field=models.CharField(choices=[("pending", "Pending"), ("completed", "Completed"), ("failed", "Failed")], default="pending", max_length=20),
        ),
        migrations.CreateModel(
            name="ContactMessage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=120)),
                ("email", models.EmailField(max_length=254)),
                ("subject", models.CharField(blank=True, max_length=180)),
                ("message", models.TextField(max_length=1000)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("is_resolved", models.BooleanField(default=False)),
            ],
        ),
    ]
