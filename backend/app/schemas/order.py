
from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from app.models.order import (
    OrderType,
    PaymentMethod,
    PaymentStatus,
    OrderStatus,
)


class OrderItemCreate(BaseModel):
    product_id: UUID
    quantity: int = Field(gt=0)



class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=150)
    customer_email: EmailStr
    customer_phone: str = Field(min_length=7, max_length=30)

    order_type: OrderType
    delivery_address: str | None = None
    instructions: str | None = None

    payment_method: PaymentMethod

    items: list[OrderItemCreate] = Field(min_length=1, max_length=50)


class OrderItemResponse(BaseModel):
    product_id: UUID
    product_name: str
    quantity: int
    unit_price: float
    line_total: float

    model_config = ConfigDict(from_attributes=True)




class OrderResponse(BaseModel):
    id: UUID
    order_number: str
    customer_name: str
    order_type: OrderType
    payment_method: PaymentMethod
    payment_status: PaymentStatus
    status: OrderStatus
    subtotal: float
    delivery_fee: float
    total: float
    created_at: datetime
    items: list[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)
