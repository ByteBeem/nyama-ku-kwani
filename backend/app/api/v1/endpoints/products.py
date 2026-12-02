
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models.product import Product
from app.models.category import Category
from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
)
from app.api.deps import get_admin_user
from app.models.user import User

from uuid import UUID


router = APIRouter(prefix="/products", tags=["Products"])


@router.get("/", response_model=list[ProductResponse])
def get_products(
    category: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
):
    query = (
        db.query(Product)
        .join(Category)
        .options(joinedload(Product.category))
        .filter(
            Product.available.is_(True),
            Category.is_active.is_(True),
        )
    )

    if category:
        if category.isdigit():
            query = query.filter(
                Product.category_id == int(category)
            )
        else:
            query = query.filter(
                Category.slug == category
            )

    if search:
        term = f"%{search}%"
        query = query.filter(
            Product.name.ilike(term)
            | Product.description.ilike(term)
        )

    return query.order_by(Product.name.asc()).all()




@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: UUID,
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(
            Product.id == product_id,
            Product.available.is_(True),
        )
        .first()
    )

    if not product:
        raise HTTPException(404, "Product not found")

    return product


@router.post("/", response_model=ProductResponse, status_code=201)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    category = db.query(Category).filter(
        Category.id == data.category_id,
        Category.is_active.is_(True),
    ).first()

    if not category:
        raise HTTPException(404, "Category not found")

    product = Product(**data.model_dump())

    db.add(product)
    db.commit()
    db.refresh(product)

    return product


@router.patch("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(404, "Product not found")

    updates = data.model_dump(exclude_unset=True)

    if "category_id" in updates:
        category = db.query(Category).filter(
            Category.id == updates["category_id"],
            Category.is_active.is_(True),
        ).first()

        if not category:
            raise HTTPException(404, "Category not found")

    for key, value in updates.items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)

    return product


@router.delete("/{product_id}", status_code=204)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(404, "Product not found")

    # Hide products rather than permanently deleting historical
    # product references from existing orders.
    product.available = False

    db.commit()
