
import base64
from io import BytesIO
from pathlib import Path
from threading import RLock
from typing import Any

import numpy as np
from PIL import Image

MODEL_PATH = (
    Path(__file__).resolve().parents[1]
    / "models"
    / "best.pt"
)

CONFIDENCE_THRESHOLD = 0.25
IOU_THRESHOLD = 0.50
IMAGE_SIZE = 640
MAX_DETECTIONS = 20

_model: Any | None = None
_model_error: str | None = None
_model_lock = RLock()


def load_model() -> bool:
    """Load the existing trained YOLO model."""
    global _model, _model_error

    with _model_lock:
        if _model is not None:
            return True

        if not MODEL_PATH.is_file():
            _model_error = f"Model not found: {MODEL_PATH}"
            print(f"[MODEL] {_model_error}", flush=True)
            return False

        try:
            from ultralytics import YOLO

            _model = YOLO(str(MODEL_PATH))
            _model_error = None

            print(
                f"[MODEL] Trained model loaded: {MODEL_PATH.name}",
                flush=True
            )
            print(
                f"[MODEL] Task: {_model.task} | Classes: {_model.names}",
                flush=True
            )
            return True

        except Exception as exc:
            _model = None
            _model_error = f"{type(exc).__name__}: {exc}"

            print(
                f"[MODEL] Loading failed: {_model_error}",
                flush=True
            )
            return False


def model_status() -> dict:
    """Return the current model loading status."""
    with _model_lock:
        names = getattr(_model, "names", {}) if _model else {}

        if isinstance(names, dict):
            class_names = list(names.values())
        else:
            class_names = list(names) if names else []

        return {
            "api_status": "online",
            "model_loaded": _model is not None,
            "model_file": MODEL_PATH.name,
            "model_task": getattr(_model, "task", None),
            "class_names": class_names,
            "error": _model_error
        }


def image_to_data_url(image: Image.Image) -> str:
    """Convert a PIL image to a JPEG data URL."""
    buffer = BytesIO()

    image.save(
        buffer,
        format="JPEG",
        quality=88,
        optimize=True
    )

    encoded = base64.b64encode(
        buffer.getvalue()
    ).decode("ascii")

    return f"data:image/jpeg;base64,{encoded}"


def validate_single_face(image: Image.Image) -> dict:
    """Accept only images containing exactly one detected face."""

    if _model is None:
        raise RuntimeError(
            _model_error or "Trained model is not loaded."
        )

    image = image.convert("RGB")
    width, height = image.size

    # Ultralytics NumPy image inputs use BGR channel ordering.
    image_bgr = np.asarray(image)[:, :, ::-1].copy()

    with _model_lock:
        predictions = _model.predict(
            source=image_bgr,
            conf=CONFIDENCE_THRESHOLD,
            iou=IOU_THRESHOLD,
            imgsz=IMAGE_SIZE,
            max_det=MAX_DETECTIONS,
            verbose=False,
            device="cpu"
        )

    result = predictions[0]
    boxes = result.boxes

    face_count = 0 if boxes is None else len(boxes)
    detections = []

    if boxes is not None:
        names = _model.names

        for index in range(face_count):
            coords = (
                boxes.xyxy[index]
                .detach()
                .cpu()
                .tolist()
            )

            class_id = int(
                boxes.cls[index].detach().cpu().item()
            )

            confidence = float(
                boxes.conf[index].detach().cpu().item()
            )

            if isinstance(names, dict):
                class_name = str(
                    names.get(class_id, class_id)
                )
            else:
                class_name = str(names[class_id])

            detections.append({
                "class_name": class_name,
                "confidence": confidence,
                "x1": float(coords[0]),
                "y1": float(coords[1]),
                "x2": float(coords[2]),
                "y2": float(coords[3])
            })

    # YOLO's plot() returns an annotated BGR image.
    annotated_bgr = result.plot()
    annotated_rgb = annotated_bgr[:, :, ::-1]

    annotated_image = Image.fromarray(annotated_rgb)

    if face_count == 0:
        accepted = False
        message = (
            "No face detected. Please upload a clear face image."
        )
        face_crop = None

    elif face_count > 1:
        accepted = False
        message = (
            "Multiple faces detected. Please upload an image "
            "containing only one person."
        )
        face_crop = None

    else:
        accepted = True
        message = (
            "Face verified successfully. You can proceed."
        )

        detection = detections[0]

        x1 = max(0, min(width, int(detection["x1"])))
        y1 = max(0, min(height, int(detection["y1"])))
        x2 = max(0, min(width, int(detection["x2"])))
        y2 = max(0, min(height, int(detection["y2"])))

        if x2 <= x1 or y2 <= y1:
            accepted = False
            message = (
                "Invalid face area detected. "
                "Please upload another image."
            )
            face_crop = None
        else:
            cropped = image.crop((x1, y1, x2, y2))
            face_crop = image_to_data_url(cropped)

    return {
        "accepted": accepted,
        "face_count": face_count,
        "message": message,
        "detections": detections,
        "annotated_image": image_to_data_url(annotated_image),
        "face_crop": face_crop,
        "image_width": width,
        "image_height": height,
        "model_file": MODEL_PATH.name,
        "model_task": _model.task
    }
