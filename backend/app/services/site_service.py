from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.site import Site
from backend.app.schemas.site import SiteCreate, SiteUpdate


def create_site(db: Session, site_data: SiteCreate) -> Site:
    site = Site(**site_data.model_dump())

    db.add(site)
    db.commit()
    db.refresh(site)

    return site


def get_site(db: Session, site_id: UUID) -> Site | None:
    statement = select(Site).where(Site.id == site_id)
    return db.scalar(statement)


def get_all_sites(
    db: Session,
    skip: int = 0,
    limit: int = 100,
) -> list[Site]:
    statement = (
        select(Site)
        .order_by(Site.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


def get_sites_by_project(
    db: Session,
    project_id: UUID,
) -> list[Site]:
    statement = (
        select(Site)
        .where(Site.project_id == project_id)
        .order_by(Site.created_at.desc())
    )

    return list(db.scalars(statement).all())


def update_site(
    db: Session,
    site: Site,
    site_data: SiteUpdate,
) -> Site:
    update_data = site_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(site, field, value)

    db.commit()
    db.refresh(site)

    return site


def delete_site(db: Session, site: Site) -> None:
    db.delete(site)
    db.commit()