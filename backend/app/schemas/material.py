
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class MaterialBase(BaseModel):
    material_code: str = Field(min_length=2, max_length=30)
    name: str = Field(min_length=2, max_length=150)
    category: str = Field(min_length=2, max_length=100)

    description: str | None = None

    unit: str = Field(min_length=1, max_length=30)

    unit_cost: float = Field(ge=0, default=0)
    reorder_level: float = Field(ge=0, default=0)

    status: str = "active"


class MaterialCreate(MaterialBase):
    pass


class MaterialUpdate(BaseModel):
    material_code: str | None = Field(
        default=None, min_length=2, max_length=30
    )
    name: str | None = Field(
        default=None, min_length=2, max_length=150
    )
    category: str | None = Field(
        default=None, min_length=2, max_length=100
    )
    description: str | None = None
    unit: str | None = Field(
        default=None, min_length=1, max_length=30
    )
    unit_cost: float | None = Field(default=None, ge=0)
    reorder_level: float | None = Field(default=None, ge=0)
    status: str | None = None


class MaterialResponse(MaterialBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
