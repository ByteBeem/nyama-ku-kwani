
from pathlib import Path

from sqlalchemy.orm import Session

from app.models.product import Product
from app.models.category import Category


PRODUCTS = [
    {
        "name": "Product 1",
        "description": "A generous grilled meat platter with delicious sides.",
        "price": 189.00,
        "image": "/uploads/products/plate1.jpg",
        "category_slug": "grills",
        "popular": True,
    },
    {
        "name": "Product 2",
        "description": "Tender ribs coated in a rich BBQ-style sauce.",
        "price": 149.00,
        "image": "/uploads/products/plate2.jpg",
        "category_slug": "grills",
        "popular": True,
    },
    {
        "name": "Product 3",
        "description": "Flame-grilled chicken served with tasty sides.",
        "price": 99.00,
        "image": "/uploads/products/plate3.jpg",
        "category_slug": "meals",
        "popular": False,
    },
    {
        "name": "Product 4",
        "description": "Juicy grilled sausage prepared over the fire.",
        "price": 85.00,
        "image": "/uploads/products/plate4.jpg",
        "category_slug": "grills",
        "popular": False,
    },
    {
        "name": "Product 5",
        "description": "Traditional South African pap with spicy chakalaka.",
        "price": 45.00,
        "image": "/uploads/products/plate5.jpg",
        "category_slug": "sides",
        "popular": False,
    },
    {
        "name": "Product 6",
        "description": "Crispy golden potato chips.",
        "price": 30.00,
        "image": "/uploads/products/plate6.jpg",
        "category_slug": "sides",
        "popular": False,
    },
    {
        "name": "Product 7",
        "description": "A refreshing cold drink.",
        "price": 20.00,
        "image": "/uploads/products/plate7.jpg",
        "category_slug": "drinks",
        "popular": False,
    },
    {
        "name": "Product 8",
        "description": "Delicious food prepared fresh for you.",
        "price": 0.00,
        "image": "/uploads/products/plate8.jpg",
        "category_slug": "meals",
        "popular": False,
    },
    {
        "name": "Product 9",
        "description": "Delicious food prepared fresh for you.",
        "price": 0.00,
        "image": "/uploads/products/plate9.jpg",
        "category_slug": "meals",
        "popular": False,
    },
    {
        "name": "Product 10",
        "description": "Delicious food prepared fresh for you.",
        "price": 0.00,
        "image": "/uploads/products/plate10.jpg",
        "category_slug": "meals",
        "popular": False,
    },
    {
        "name": "Product 11",
        "description": "Delicious food prepared fresh for you.",
        "price": 0.00,
        "image": "/uploads/products/plate11.jpg",
        "category_slug": "meals",
        "popular": False,
    },
    {
        "name": "Product 12",
        "description": "Delicious food prepared fresh for you.",
        "price": 0.00,
        "image": "/uploads/products/plate12.jpg",
        "category_slug": "meals",
        "popular": False,
    },
]



def seed_products(db: Session) -> None:
    # Never overwrite or duplicate existing products.
    existing_count = db.query(Product).count()

    if existing_count > 0:
        print(
            f"Products already exist ({existing_count}). "
            "Skipping product seeding."
        )
        return

    # Resolve categories by slug rather than assuming database IDs.
    categories = {
        category.slug: category
        for category in db.query(Category).filter(
            Category.is_active.is_(True)
        ).all()
    }

    products_to_create = []

    for item in PRODUCTS:
        category_slug = item["category_slug"]
        category = categories.get(category_slug)

        if category is None:
            raise ValueError(
                f"Cannot seed product '{item['name']}': "
                f"active category '{category_slug}' was not found."
            )

        image_path = (
            Path(__file__).resolve().parents[2]
            / "uploads"
            / "products"
            / Path(item["image"]).name
        )

        if not image_path.is_file():
            raise FileNotFoundError(
                f"Product image not found: {image_path}"
            )

        products_to_create.append(
            Product(
                name=item["name"],
                description=item["description"],
                price=item["price"],
                image=item["image"],
                category_id=category.id,
                available=True,
                popular=item["popular"],
            )
        )

    try:
        db.add_all(products_to_create)
        db.commit()

        print(
            f"Successfully seeded {len(products_to_create)} products."
        )

        for product in products_to_create:
            print(f"Product: {product.name} | UUID: {product.id}")

    except Exception:
        db.rollback()
        raise
