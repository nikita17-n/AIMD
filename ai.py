
import tensorflow as tf
import numpy as np
import matplotlib.pyplot as plt
import json
import os

from tensorflow.keras import layers, models
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

# =====================================
# 1. CONFIGURATION
# =====================================

DATASET_PATH = "dataset"

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 15
SEED = 42

MODEL_PATH = "ai_art_classifier.keras"

# =====================================
# 2. LOAD DATASET
# =====================================

print("Loading dataset...")

train_data = tf.keras.utils.image_dataset_from_directory(
    DATASET_PATH,
    validation_split=0.2,
    subset="training",
    seed=SEED,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    label_mode="binary"
)

val_data = tf.keras.utils.image_dataset_from_directory(
    DATASET_PATH,
    validation_split=0.2,
    subset="validation",
    seed=SEED,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    label_mode="binary"
)

class_names = train_data.class_names

print("Classes:", class_names)

# Save class names
with open("class_names.json", "w") as f:
    json.dump(class_names, f)

# Improve loading performance
AUTOTUNE = tf.data.AUTOTUNE

train_data = train_data.prefetch(
    buffer_size=AUTOTUNE
)

val_data = val_data.prefetch(
    buffer_size=AUTOTUNE
)

# =====================================
# 3. DATA AUGMENTATION
# =====================================

data_augmentation = models.Sequential([
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.1),
    layers.RandomZoom(0.1),
])

# =====================================
# 4. LOAD PRETRAINED MODEL
# =====================================

base_model = MobileNetV2(
    weights="imagenet",
    include_top=False,
    input_shape=(224, 224, 3)
)

# Freeze pretrained layers
base_model.trainable = False

# =====================================
# 5. BUILD CLASSIFICATION MODEL
# =====================================

inputs = layers.Input(shape=(224, 224, 3))

x = data_augmentation(inputs)

x = preprocess_input(x)

x = base_model(x, training=False)

x = layers.GlobalAveragePooling2D()(x)

x = layers.Dropout(0.3)(x)

x = layers.Dense(
    128,
    activation="relu"
)(x)

x = layers.Dropout(0.2)(x)

outputs = layers.Dense(
    1,
    activation="sigmoid"
)(x)

model = models.Model(inputs, outputs)

# =====================================
# 6. COMPILE MODEL
# =====================================

model.compile(
    optimizer=tf.keras.optimizers.Adam(
        learning_rate=0.0001
    ),
    loss="binary_crossentropy",
    metrics=[
        "accuracy",
        tf.keras.metrics.Precision(),
        tf.keras.metrics.Recall()
    ]
)

model.summary()

# =====================================
# 7. CALLBACKS
# =====================================

callbacks = [
    tf.keras.callbacks.EarlyStopping(
        monitor="val_loss",
        patience=4,
        restore_best_weights=True
    ),

    tf.keras.callbacks.ModelCheckpoint(
        MODEL_PATH,
        monitor="val_loss",
        save_best_only=True
    )
]

# =====================================
# 8. TRAIN MODEL
# =====================================

print("\nStarting training...\n")

history = model.fit(
    train_data,
    validation_data=val_data,
    epochs=EPOCHS,
    callbacks=callbacks
)

# =====================================
# 9. SAVE MODEL
# =====================================

model.save(MODEL_PATH)

print("\nModel saved successfully!")

# =====================================
# 10. EVALUATE MODEL
# =====================================

results = model.evaluate(val_data)

print("\nEvaluation Results:")
print("Loss:", results[0])
print("Accuracy:", results[1])
print("Precision:", results[2])
print("Recall:", results[3])

# =====================================
# 11. PLOT ACCURACY
# =====================================

plt.figure(figsize=(10, 5))

plt.plot(
    history.history["accuracy"],
    label="Training Accuracy"
)

plt.plot(
    history.history["val_accuracy"],
    label="Validation Accuracy"
)

plt.title("AI Art vs Real Art - Accuracy")

plt.xlabel("Epochs")
plt.ylabel("Accuracy")

plt.legend()
plt.savefig("accuracy_graph.png")
plt.show()

# =====================================
# 12. PLOT LOSS
# =====================================

plt.figure(figsize=(10, 5))

plt.plot(
    history.history["loss"],
    label="Training Loss"
)

plt.plot(
    history.history["val_loss"],
    label="Validation Loss"
)

plt.title("Model Loss")

plt.xlabel("Epochs")
plt.ylabel("Loss")

plt.legend()
plt.savefig("loss_graph.png")
plt.show()


# =====================================
# 13. PREDICT NEW IMAGE
# =====================================

def predict_art(image_path):

    image = tf.keras.utils.load_img(
        image_path,
        target_size=IMG_SIZE
    )

    image_array = tf.keras.utils.img_to_array(image)

    image_array = np.expand_dims(
        image_array,
        axis=0
    )

    prediction = model.predict(image_array, verbose=0)[0][0]

    predicted_class = (
        class_names[1] if prediction >= 0.5
        else class_names[0]
    )

    confidence = (
        prediction if prediction >= 0.5
        else 1 - prediction
    ) * 100

    print("\nPrediction:", predicted_class)
    print("Confidence:", round(float(confidence), 2), "%")

    plt.imshow(image)
    plt.title(
        f"{predicted_class} ({confidence:.2f}%)"
    )
    plt.axis("off")
    plt.show()


# =====================================
# 14. TEST YOUR OWN IMAGE
# =====================================

# Replace with your image path
# predict_art("test_image.jpg")

print("\nAI Art Classifier is ready!")
