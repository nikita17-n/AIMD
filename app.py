
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.concurrency import run_in_threadpool
from pathlib import Path
import tempfile
import os

import os
os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "AIMD.settings"
)

import django
django.setup()

from pic.detector import detect_image
app = FastAPI(title="AIMD AI Detection API")


@app.get("/")
def home():
    return {"message": "AIMD inference API is running"}


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image.")

    suffix = Path(file.filename or "image.jpg").suffix or ".jpg"

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            temp.write(await file.read())
            temp_path = temp.name

        try:
            result = await run_in_threadpool(detect_image, temp_path)
            return result
        finally:
            os.unlink(temp_path)

    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
