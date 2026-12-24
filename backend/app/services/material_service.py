
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.material import Material
from backend.app.schemas.material import MaterialCreate, MaterialUpdate


def get_materials(
    db: Session,
    skip: int = 0,
    limit: int = 100
):
    statement = (
        select(Material)
        .order_by(Material.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return db.scalars(statement).all()


def get_material(
    db: Session,
    material_id: UUID
):
    return db.get(Material, material_id)


def create_material(
    db: Session,
    material_data: MaterialCreate
):
    material = Material(**material_data.model_dump())

    db.add(material)
    db.commit()
    db.refresh(material)

    return material


def update_material(
    db: Session,
    material: Material,
    material_data: MaterialUpdate
):
    update_data = material_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(material, field, value)

    db.commit()
    db.refresh(material)

    return material


def delete_material(
    db: Session,
    material: Material
):
    db.delete(material)
    db.commit()

    return True
