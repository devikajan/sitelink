
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class InventoryBase(BaseModel):
    material_id: UUID
    site_id: UUID
    storage_location: str | None = None


class InventoryCreate(InventoryBase):
    pass


class InventoryResponse(InventoryBase):
    id: UUID
    quantity_on_hand: Decimal
    reserved_quantity: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class InventoryTransactionResponse(BaseModel):
    id: UUID
    inventory_id: UUID
    transaction_type: str
    quantity: Decimal
    reference_number: str | None = None
    notes: str | None = None
    transaction_date: datetime
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


from typing import Literal


class InventoryTransactionCreate(BaseModel):
    transaction_type: Literal["stock_in", "stock_out"]
    quantity: Decimal = Field(gt=0)
    reference_number: str | None = None
    notes: str | None = None



class StockInRequest(BaseModel):
    material_id: UUID
    site_id: UUID
    quantity: Decimal = Field(gt=0)
    reference_number: str | None = None
    notes: str | None = None


class StockOutRequest(BaseModel):
    inventory_id: UUID
    quantity: Decimal = Field(gt=0)
    reference_number: str | None = None
    notes: str | None = None

class StockTransferRequest(BaseModel):
    source_inventory_id: UUID
    destination_site_id: UUID
    quantity: Decimal = Field(gt=0)
    reference_number: str | None = None
    notes: str | None = None

