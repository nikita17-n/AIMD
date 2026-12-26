"""Temporary local visual-QA settings. Not part of the application."""
from .settings import *  # noqa: F401,F403

DEBUG = True
ALLOWED_HOSTS = ["127.0.0.1", "localhost", "testserver"]

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "qa_tmp.sqlite3",
    }
}
MEDIA_ROOT = BASE_DIR / "qa_media_tmp"
