
from pydantic import BaseModel, ConfigDict, Field


class ProductBase(BaseModel):
    name: str
    description: str = ""
    price: float = Field(gt=0)
    image: str | None = None
    category_id: int
    popular: bool = False
    available: bool = True


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    price: float | None = Field(default=None, gt=0)
    image: str | None = None
    category_id: int | None = None
    popular: bool | None = None
    available: bool | None = None


class ProductResponse(ProductBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
