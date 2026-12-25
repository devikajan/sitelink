
from decimal import Decimal
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.inventory import Inventory
from backend.app.models.inventory_transaction import InventoryTransaction


def stock_in(
    db: Session,
    material_id: UUID,
    site_id: UUID,
    quantity: Decimal,
    reference_number: str | None = None,
    notes: str | None = None,
):
    inventory = db.execute(
        select(Inventory)
        .where(
            Inventory.material_id == material_id,
            Inventory.site_id == site_id,
        )
        .with_for_update()
    ).scalar_one_or_none()

    if inventory is None:
        inventory = Inventory(
            material_id=material_id,
            site_id=site_id,
            quantity_on_hand=Decimal("0"),
            reserved_quantity=Decimal("0"),
        )
        db.add(inventory)
        db.flush()

    inventory.quantity_on_hand += quantity

    transaction = InventoryTransaction(
        inventory_id=inventory.id,
        transaction_type="stock_in",
        quantity=quantity,
        reference_number=reference_number,
        notes=notes,
    )

    db.add(transaction)
    db.commit()
    db.refresh(inventory)

    return inventory


def stock_out(
    db: Session,
    inventory_id: UUID,
    quantity: Decimal,
    reference_number: str | None = None,
    notes: str | None = None,
):
    inventory = db.execute(
        select(Inventory)
        .where(Inventory.id == inventory_id)
        .with_for_update()
    ).scalar_one_or_none()

    if inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory record not found.",
        )

    available_quantity = (
        inventory.quantity_on_hand - inventory.reserved_quantity
    )

    if quantity > available_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient available stock.",
        )

    inventory.quantity_on_hand -= quantity

    transaction = InventoryTransaction(
        inventory_id=inventory.id,
        transaction_type="stock_out",
        quantity=quantity,
        reference_number=reference_number,
        notes=notes,
    )

    db.add(transaction)
    db.commit()
    db.refresh(inventory)

    return inventory



def stock_transfer(
    db: Session,
    source_inventory_id: UUID,
    destination_site_id: UUID,
    quantity: Decimal,
    reference_number: str | None = None,
    notes: str | None = None,
):
    source_inventory = db.execute(
        select(Inventory)
        .where(Inventory.id == source_inventory_id)
        .with_for_update()
    ).scalar_one_or_none()

    if source_inventory is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Source inventory record not found.",
        )

    if source_inventory.site_id == destination_site_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Source and destination sites must be different.",
        )

    available_quantity = (
        source_inventory.quantity_on_hand
        - source_inventory.reserved_quantity
    )

    if quantity > available_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient available stock for transfer.",
        )

    destination_inventory = db.execute(
        select(Inventory)
        .where(
            Inventory.material_id == source_inventory.material_id,
            Inventory.site_id == destination_site_id,
        )
        .with_for_update()
    ).scalar_one_or_none()

    if destination_inventory is None:
        destination_inventory = Inventory(
            material_id=source_inventory.material_id,
            site_id=destination_site_id,
            quantity_on_hand=Decimal("0"),
            reserved_quantity=Decimal("0"),
        )
        db.add(destination_inventory)
        db.flush()

    source_inventory.quantity_on_hand -= quantity
    destination_inventory.quantity_on_hand += quantity

    db.add_all([
        InventoryTransaction(
            inventory_id=source_inventory.id,
            transaction_type="transfer_out",
            quantity=quantity,
            reference_number=reference_number,
            notes=notes,
        ),
        InventoryTransaction(
            inventory_id=destination_inventory.id,
            transaction_type="transfer_in",
            quantity=quantity,
            reference_number=reference_number,
            notes=notes,
        ),
    ])

    db.commit()
    db.refresh(source_inventory)
    db.refresh(destination_inventory)

    return {
        "source": source_inventory,
        "destination": destination_inventory,
    }
