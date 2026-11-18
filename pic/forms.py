from django import forms
from PIL import Image, UnidentifiedImageError
from .models import ImageScan, ContactMessage

class ImageScanForm(forms.ModelForm):
    class Meta:
        model = ImageScan
        fields = ["image"]
        widgets = {"image": forms.ClearableFileInput(attrs={
            "accept": "image/jpeg,image/png,image/webp",
            "class": "form-control",
        })}

    def clean_image(self):
        uploaded = self.cleaned_data.get("image")
        if not uploaded:
            raise forms.ValidationError("Choose an image to scan.")
        if uploaded.size > 10 * 1024 * 1024:
            raise forms.ValidationError("Image must be 10 MB or smaller.")
        try:
            uploaded.seek(0)
            image = Image.open(uploaded)
            if image.format not in {"JPEG", "PNG", "WEBP"}:
                raise forms.ValidationError("Only JPG, PNG and WEBP images are supported.")
            image.verify()
            uploaded.seek(0)
        except (UnidentifiedImageError, OSError, ValueError):
            raise forms.ValidationError("This file is not a valid image.")
        return uploaded

class ContactMessageForm(forms.ModelForm):
    class Meta:
        model = ContactMessage
        fields = ["name", "email", "subject", "message"]
        widgets = {
            "name": forms.TextInput(attrs={"class": "form-input", "placeholder": "Your name"}),
            "email": forms.EmailInput(attrs={"class": "form-input", "placeholder": "you@example.com"}),
            "subject": forms.TextInput(attrs={"class": "form-input", "placeholder": "How can we help?"}),
            "message": forms.Textarea(attrs={"class": "form-input", "rows": 5, "maxlength": 1000, "placeholder": "Write your message..."}),
        }
