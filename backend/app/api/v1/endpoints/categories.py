
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.category import Category
from app.schemas.category import (
    CategoryCreate,
    CategoryResponse,
)
from app.api.deps import get_admin_user
from app.models.user import User


router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("/", response_model=list[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).filter(
        Category.is_active.is_(True)
    ).order_by(Category.name).all()


@router.post("/", response_model=CategoryResponse, status_code=201)
def create_category(
    data: CategoryCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    existing = db.query(Category).filter(
        (Category.name == data.name) |
        (Category.slug == data.slug)
    ).first()

    if existing:
        raise HTTPException(409, "Category already exists")

    category = Category(**data.model_dump())

    db.add(category)
    db.commit()
    db.refresh(category)

    return category


@router.delete("/{category_id}", status_code=204)
def deactivate_category(
    category_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(404, "Category not found")

    category.is_active = False
    db.commit()
