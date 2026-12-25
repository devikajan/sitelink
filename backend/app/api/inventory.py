
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.inventory import Inventory
from backend.app.models.inventory_transaction import InventoryTransaction
from backend.app.schemas.inventory import (
    InventoryResponse,
    InventoryTransactionResponse,
    StockInRequest,
    StockOutRequest,
    StockTransferRequest,
)
from backend.app.services.inventory_service import (
    stock_in,
    stock_out,
    stock_transfer,
)

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.get("/", response_model=list[InventoryResponse])
def get_inventory(db: Session = Depends(get_db)):
    return db.execute(
        select(Inventory).order_by(Inventory.created_at.desc())
    ).scalars().all()


@router.get("/{inventory_id}", response_model=InventoryResponse)
def get_inventory_item(
    inventory_id: UUID,
    db: Session = Depends(get_db),
):
    inventory = db.get(Inventory, inventory_id)

    if inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found.",
        )

    return inventory


@router.post("/stock-in", response_model=InventoryResponse)
def create_stock_in(
    request: StockInRequest,
    db: Session = Depends(get_db),
):
    return stock_in(
        db=db,
        material_id=request.material_id,
        site_id=request.site_id,
        quantity=request.quantity,
        reference_number=request.reference_number,
        notes=request.notes,
    )


@router.post("/stock-out", response_model=InventoryResponse)
def create_stock_out(
    request: StockOutRequest,
    db: Session = Depends(get_db),
):
    return stock_out(
        db=db,
        inventory_id=request.inventory_id,
        quantity=request.quantity,
        reference_number=request.reference_number,
        notes=request.notes,
    )


@router.get(
    "/{inventory_id}/transactions",
    response_model=list[InventoryTransactionResponse],
)
def get_inventory_transactions(
    inventory_id: UUID,
    db: Session = Depends(get_db),
):
    inventory = db.get(Inventory, inventory_id)

    if inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found.",
        )

    return db.execute(
        select(InventoryTransaction)
        .where(InventoryTransaction.inventory_id == inventory_id)
        .order_by(InventoryTransaction.transaction_date.desc())
    ).scalars().all()

@router.post("/transfer")
def create_stock_transfer(
    request: StockTransferRequest,
    db: Session = Depends(get_db),
):
    return stock_transfer(
        db=db,
        source_inventory_id=request.source_inventory_id,
        destination_site_id=request.destination_site_id,
        quantity=request.quantity,
        reference_number=request.reference_number,
        notes=request.notes,
    )
