
from sqlalchemy.orm import Session

from app.models.category import Category


INITIAL_CATEGORIES = [
    {
        "name": "Grills",
        "slug": "grills",
        "description": "Flame-grilled favourites",
    },
    {
        "name": "Full Meals",
        "slug": "meals",
        "description": "Complete delicious meals",
    },
    {
        "name": "Sides",
        "slug": "sides",
        "description": "Perfect meal companions",
    },
    {
        "name": "Drinks",
        "slug": "drinks",
        "description": "Refreshing drinks",
    },
]


def seed_categories(db: Session):
    for item in INITIAL_CATEGORIES:
        exists = db.query(Category).filter(
            Category.slug == item["slug"]
        ).first()

        if not exists:
            db.add(Category(**item))

    db.commit()
