"""Inference adapter for the supplied binary MobileNetV2 Keras classifier.

The supplied model was trained on AiArtData and RealArt folders. It is a binary
AI-art-vs-real-art classifier; it was NOT trained on tampered/edited images.
"""
import json
import logging
import threading
from functools import lru_cache
from pathlib import Path

import numpy as np
from django.conf import settings

logger = logging.getLogger(__name__)
MODEL_PATH = Path(settings.BASE_DIR) / "models" / "ai_art_classifier.keras"
CLASS_PATH = Path(settings.BASE_DIR) / "models" / "class_names.json"
CONFIDENCE_THRESHOLD = 0.60
_model_lock = threading.Lock()

@lru_cache(maxsize=1)
def _load_artifacts():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Classifier not found: {MODEL_PATH}")
    if not CLASS_PATH.exists():
        raise FileNotFoundError(f"Class mapping not found: {CLASS_PATH}")
    import tensorflow as tf
    model = tf.keras.models.load_model(MODEL_PATH, compile=False)
    class_names = json.loads(CLASS_PATH.read_text(encoding="utf-8"))
    if len(class_names) != 2 or model.output_shape[-1] != 1:
        raise ValueError("Expected the supplied binary sigmoid classifier and two class names.")
    # The training script's sigmoid output maps to class_names[1] when >= 0.5.
    if class_names != ["AiArtData", "RealArt"]:
        logger.warning("Unexpected class order in class_names.json: %s", class_names)
    return tf, model, class_names

def detect_image(image_path):
    """Return normalized probabilities and a cautious label.

    Model graph includes MobileNetV2 preprocess_input, so feed RGB pixels in
    the original 0..255 range; do not preprocess a second time here.
    """
    with _model_lock:
        tf, model, class_names = _load_artifacts()
    image = tf.keras.utils.load_img(image_path, target_size=(224, 224), color_mode="rgb")
    array = tf.keras.utils.img_to_array(image)
    batch = np.expand_dims(array, axis=0)
    score_class_1 = float(np.asarray(model.predict(batch, verbose=0)).reshape(-1)[0])
    score_class_1 = min(max(score_class_1, 0.0), 1.0)
    probabilities = {class_names[0]: 1.0 - score_class_1, class_names[1]: score_class_1}
    ai_probability = probabilities.get("AiArtData", probabilities[class_names[0]])
    real_probability = probabilities.get("RealArt", probabilities[class_names[1]])
    top_probability = max(ai_probability, real_probability)
    if top_probability < CONFIDENCE_THRESHOLD:
        result = "unknown"
    else:
        result = "real" if real_probability >= ai_probability else "ai"
    return {
        "status": "completed",
        "result": result,
        "confidence": round(top_probability * 100, 2),
        "ai_probability": round(ai_probability * 100, 2),
        "real_probability": round(real_probability * 100, 2),
        "note": "This model distinguishes AI-generated art from real art. It cannot reliably determine whether a real image has been AI-edited or tampered with.",
    }
