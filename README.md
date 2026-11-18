# AIMD — AI Media Detection

Django application for image authenticity analysis using the supplied TensorFlow/Keras classifier.

## Included functionality

- Connects `models/ai_art_classifier.keras` and `models/class_names.json` to Django inference.
- Validates JPG, PNG and WEBP uploads (10 MB maximum).
- Displays AI-generated and authentic class probabilities.
- Returns **Inconclusive** when the highest class probability is below 60%.
- Real email-based registration/login, per-user dashboard and scan history.
- Contact form submissions saved in SQLite.
- Responsive professional dark/purple interface.
- Migration `0002_enhance_aimd` upgrades the original `ImageScan` table while preserving existing rows.

## Important: what the supplied model can detect

Your model was trained on exactly two folders/classes: `AiArtData` and `RealArt`. It can estimate **AI-generated art vs real art**. It has no `AI-tampered` or `AI-edited` class and cannot reliably identify inpainting, face swaps, object removal, generative fill, or other AI manipulation. The interface explicitly reports tampering as "not assessed". A separate, well-labelled tampering dataset and model are required for that feature.

Probabilities are model scores, not calibrated forensic certainty. The 60% threshold is a conservative display rule, not a scientifically validated guarantee.

## Windows setup

Use Python 3.10 or 3.11 for TensorFlow 2.15.1.

```powershell
py -3.10 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Open http://127.0.0.1:8000/

The project includes the model in `models/`. TensorFlow loads lazily on the first scan, so basic Django pages can load before model initialization.

## Using your existing uploaded database

This bundle's `pic/migrations/0001_initial.py` matches the original AIMD `ImageScan` schema (the schema in your uploaded SQLite database), and `0002_enhance_aimd.py` adds the new fields and contact table. Before upgrading, back up `db.sqlite3` and `media/`. Put your existing database at the project root as `db.sqlite3`, copy your old `media/` directory, then run:

```powershell
python manage.py migrate
```

Do not delete your original database. The new migration is additive and is designed to preserve existing scan records.

## Model input contract

The training script applies MobileNetV2 `preprocess_input` inside the saved model graph. `pic/detector.py` therefore sends RGB pixel arrays in the 0–255 range and does not preprocess a second time. The expected model input is `(None, 224, 224, 3)` with one sigmoid output. The supplied class mapping is `["AiArtData", "RealArt"]`, so sigmoid output maps to `RealArt` when >= 0.5.

## Security / production checklist

- Set `DJANGO_DEBUG=False`, a strong `DJANGO_SECRET_KEY`, and production `DJANGO_ALLOWED_HOSTS`.
- Use HTTPS and secure cookies behind a correctly configured reverse proxy.
- Configure private/durable media storage; Django development media serving is not for production.
- Add rate limiting, file scanning, retention/deletion controls and backups before public deployment.
- Do not expose uploaded private images through public storage URLs.
- Run `python manage.py check` and `python manage.py test`.

`training/train_classifier.py` is your original training script copied into the project. It expects a `dataset/` directory with the same two class folders. Keep an independent held-out test set when reporting performance.
