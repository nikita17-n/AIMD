#!/usr/bin/env bash
# Render build script.
# Static files are served by WhiteNoise, so they must be collected at build time.
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --noinput
