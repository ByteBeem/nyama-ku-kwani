
import uuid
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, HTTPException, Depends

from app.core.config import settings
from app.api.deps import get_admin_user
from app.models.user import User


router = APIRouter(prefix="/uploads", tags=["Uploads"])

ALLOWED_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


@router.post("/product-image")
async def upload_product_image(
    file: UploadFile = File(...),
    admin: User = Depends(get_admin_user),
):
    extension = ALLOWED_TYPES.get(file.content_type)

    if not extension:
        raise HTTPException(
            400,
            "Only JPEG, PNG and WebP images are accepted",
        )

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid.uuid4().hex}{extension}"
    destination = upload_dir / filename

    max_size = settings.MAX_UPLOAD_SIZE
    total = 0

    try:
        with destination.open("wb") as output:
            while chunk := await file.read(1024 * 1024):
                total += len(chunk)

                if total > max_size:
                    raise HTTPException(413, "Image exceeds 5 MB limit")

                output.write(chunk)

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    finally:
        await file.close()

    return {
        "filename": filename,
        "image": f"{settings.BACKEND_URL}/uploads/{filename}",
    }
