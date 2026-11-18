# Supplied model notes

- File: `models/ai_art_classifier.keras`
- Class order file: `models/class_names.json`
- Class order: `["AiArtData", "RealArt"]`
- Training script: MobileNetV2 transfer learning, 224×224 RGB, sigmoid output, binary cross-entropy.
- The training graph includes MobileNetV2 `preprocess_input`; the web inference path must not apply it twice.
- The graph image supplied separately shows training loss falling more than validation loss, with a visible generalization gap. Consider more diverse data, a held-out test set, augmentation review, and calibration before relying on a hard threshold.
- No tampered/edited class is present in the supplied labels.
