
from django import forms
from .models import ImageScan


class ImageScanForm(forms.ModelForm):

    class Meta:
        model = ImageScan
        fields = ['image']

        widgets = {
            'image': forms.ClearableFileInput(attrs={
                'accept': 'image/jpeg,image/png,image/webp',
                'class': 'image-upload'
            })
        }

    def clean_image(self):
        image = self.cleaned_data.get('image')

        if image:
            allowed_types = [
                'image/jpeg',
                'image/png',
                'image/webp'
            ]

            if image.content_type not in allowed_types:
                raise forms.ValidationError(
                    'Only JPG, PNG and WEBP images are allowed.'
                )

            if image.size > 5 * 1024 * 1024:
                raise forms.ValidationError(
                    'Image size must not exceed 5 MB.'
                )

        return image
