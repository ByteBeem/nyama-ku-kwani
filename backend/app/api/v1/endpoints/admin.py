
from fastapi import APIRouter, Depends

from app.api.deps import get_admin_user
from app.core.database import get_db
from app.models.user import User
from app.models.order import Order
from sqlalchemy.orm import Session

router = APIRouter(
    prefix="/admin",
    tags=["Administration"],
)


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    total_orders = db.query(Order).count()

    pending_orders = db.query(Order).filter(
        Order.status == "pending"
    ).count()

    completed_orders = db.query(Order).filter(
        Order.status == "completed"
    ).count()

    return {
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
    }
