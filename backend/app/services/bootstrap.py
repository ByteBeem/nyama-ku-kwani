
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.user import User, UserRole


def create_initial_admin(db: Session):
    email = settings.ADMIN_EMAIL.lower()

    existing = db.query(User).filter(
        User.email == email
    ).first()

    if existing:
        return

    admin = User(
        full_name="Restaurant Administrator",
        email=email,
        phone="0000000000",
        hashed_password=hash_password(settings.ADMIN_PASSWORD),
        role=UserRole.ADMIN,
        is_active=True,
    )

    db.add(admin)
    db.commit()
