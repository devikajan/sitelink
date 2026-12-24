
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.schemas.material import (
    MaterialCreate,
    MaterialUpdate,
    MaterialResponse,
)
from backend.app.services import material_service


router = APIRouter(
    prefix="/materials",
    tags=["Materials"]
)


@router.get("/", response_model=list[MaterialResponse])
def read_materials(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    return material_service.get_materials(db, skip, limit)


@router.get("/{material_id}", response_model=MaterialResponse)
def read_material(
    material_id: UUID,
    db: Session = Depends(get_db)
):
    material = material_service.get_material(db, material_id)

    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Material not found."
        )

    return material


@router.post(
    "/",
    response_model=MaterialResponse,
    status_code=status.HTTP_201_CREATED
)
def create_material(
    material_data: MaterialCreate,
    db: Session = Depends(get_db)
):
    try:
        return material_service.create_material(db, material_data)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A material with this material code may already exist."
        )


@router.patch("/{material_id}", response_model=MaterialResponse)
def update_material(
    material_id: UUID,
    material_data: MaterialUpdate,
    db: Session = Depends(get_db)
):
    material = material_service.get_material(db, material_id)

    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Material not found."
        )

    try:
        return material_service.update_material(
            db, material, material_data
        )
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The material code is already in use."
        )


@router.delete(
    "/{material_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_material(
    material_id: UUID,
    db: Session = Depends(get_db)
):
    material = material_service.get_material(db, material_id)

    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Material not found."
        )

    material_service.delete_material(db, material)

    return None
