
from io import BytesIO

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status
)

from PIL import Image, ImageOps, UnidentifiedImageError

from ..deps import get_current_user
from ..model_service import model_status, validate_single_face

router = APIRouter(tags=["face validation"])

MAX_UPLOAD_BYTES = 10 * 1024 * 1024

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp"
}


@router.get("/health")
def face_model_health():
    """Check whether the trained model is loaded."""
    return model_status()


@router.post("/face/validate")
async def validate_face(
    image: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Run the trained model and validate the single-face condition."""

    status_info = model_status()

    if not status_info["model_loaded"]:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "message": "The trained model is not ready.",
                "error": status_info["error"]
            }
        )

    if image.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Upload a JPG, PNG, or WebP image."
        )

    contents = await image.read(MAX_UPLOAD_BYTES + 1)

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Image must be smaller than 10 MB."
        )

    try:
        with Image.open(BytesIO(contents)) as opened:
            opened.load()
            source_image = ImageOps.exif_transpose(
                opened
            ).convert("RGB")

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError
    ):
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is not a valid image."
        )

    try:
        result = validate_single_face(source_image)

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=(
                f"Face detection failed: "
                f"{type(exc).__name__}: {exc}"
            )
        )

    return result
