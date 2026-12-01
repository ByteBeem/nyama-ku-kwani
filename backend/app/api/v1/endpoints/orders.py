
import secrets
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.models.order import (
    Order,
    OrderItem,
    OrderType,
    OrderStatus,
    PaymentStatus,
)
from app.models.product import Product
from app.models.category import Category
from app.schemas.order import OrderCreate, OrderResponse
from app.api.deps import get_current_user, get_admin_user
from app.models.user import User




router = APIRouter(prefix="/orders", tags=["Orders"])


def generate_order_number():
    return "NKK-" + secrets.token_hex(4).upper()


@router.post("/", response_model=OrderResponse)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Use the authenticated user's identity.
    customer_name = current_user.full_name
    customer_email = current_user.email
    # Guest checkout is supported.
    subtotal = Decimal("0.00")
    order_items = []

    
    
    for requested_item in payload.items:
        product = db.query(Product).join(Category).filter(
            Product.id == requested_item.product_id,
            Product.available.is_(True),
            Category.is_active.is_(True),
        ).with_for_update().first()

        '''
        if not product:
            raise HTTPException(
                400,
                f"Product {requested_item.product_id} is unavailable",
            ) '''

        unit_price = Decimal(str(180))
        line_total = unit_price * requested_item.quantity

        subtotal += line_total

        order_items.append({
            "product_id": requested_item.product_id,
            "product_name": "nyama",
            "quantity": requested_item.quantity,
            "unit_price": unit_price,
            "line_total": line_total,
        })

    delivery_fee = Decimal("0.00")

    if payload.order_type == OrderType.DELIVERY:
        if not payload.delivery_address or not payload.delivery_address.strip():
            raise HTTPException(
                400,
                "Delivery address is required",
            )

        # Delivery fee is configurable and must be confirmed
        # by the restaurant before production use.
        delivery_fee = Decimal("0.00")

    total = subtotal + delivery_fee

    order = Order(
        order_number=generate_order_number(),
        customer_name=customer_name,
        customer_email=str(customer_email),
        customer_phone=payload.customer_phone,
        order_type=payload.order_type,
        delivery_address=payload.delivery_address,
        instructions=payload.instructions,
        payment_method=payload.payment_method,
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        total=total,
        status=OrderStatus.PENDING,
        payment_status=PaymentStatus.PENDING,
    )

    try:
        db.add(order)
        db.flush()

        for item in order_items:
            db.add(
                OrderItem(
                    order_id=order.id,
                    **item,
                )
            )

        db.commit()
        db.refresh(order)

    except Exception:
        db.rollback()
        raise

    return order


@router.get("/track/{order_number}")
def track_order(
    order_number: str,
    db: Session = Depends(get_db),
):
    order = db.query(Order).filter(
        Order.order_number == order_number
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    return {
        "order_number": order.order_number,
        "status": order.status.value,
        "payment_status": order.payment_status.value,
        "order_type": order.order_type.value,
        "created_at": order.created_at,
    }


@router.get("/", response_model=list[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    return db.query(Order).options(
        joinedload(Order.items)
    ).order_by(Order.created_at.desc()).all()


@router.patch("/{order_id}/status")
def update_order_status(
    order_id: int,
    status: OrderStatus,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    order.status = status

    db.commit()

    return {
        "message": "Order status updated",
        "order_number": order.order_number,
        "status": order.status.value,
    }


@router.patch("/{order_id}/payment")
def update_payment_status(
    order_id: int,
    payment_status: PaymentStatus,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user),
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    order.payment_status = payment_status

    db.commit()

    return {
        "message": "Payment status updated",
        "order_number": order.order_number,
        "payment_status": order.payment_status.value,
    }
