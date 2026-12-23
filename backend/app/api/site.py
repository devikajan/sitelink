from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.project import Project
from backend.app.schemas.site import (
    SiteCreate,
    SiteUpdate,
    SiteResponse,
)
from backend.app.services import site_service


router = APIRouter(
    prefix="/sites",
    tags=["Sites"],
)


@router.post(
    "/",
    response_model=SiteResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_site(
    site_data: SiteCreate,
    db: Session = Depends(get_db),
):
    project = db.get(Project, site_data.project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    try:
        existing_site = db.query(site_service.Site).filter(
            site_service.Site.site_code == site_data.site_code
        ).first()

        if existing_site:
            raise HTTPException(
                status_code=409,
                detail="Site code already exists.",
            )

        return site_service.create_site(db, site_data)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Site code already exists.",
        )


@router.get("/", response_model=list[SiteResponse])
def get_sites(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return site_service.get_all_sites(db, skip, limit)


@router.get(
    "/project/{project_id}",
    response_model=list[SiteResponse],
)
def get_sites_by_project(
    project_id: UUID,
    db: Session = Depends(get_db),
):
    project = db.get(Project, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    return site_service.get_sites_by_project(db, project_id)


@router.get("/{site_id}", response_model=SiteResponse)
def get_site(
    site_id: UUID,
    db: Session = Depends(get_db),
):
    site = site_service.get_site(db, site_id)

    if not site:
        raise HTTPException(
            status_code=404,
            detail="Site not found.",
        )

    return site


@router.patch("/{site_id}", response_model=SiteResponse)
def update_site(
    site_id: UUID,
    site_data: SiteUpdate,
    db: Session = Depends(get_db),
):
    site = site_service.get_site(db, site_id)

    if not site:
        raise HTTPException(
            status_code=404,
            detail="Site not found.",
        )

    if site_data.project_id is not None:
        project = db.get(Project, site_data.project_id)

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found.",
            )

    if site_data.site_code is not None:
        existing_site = (
            db.query(site_service.Site)
            .filter(
                site_service.Site.site_code == site_data.site_code,
                site_service.Site.id != site_id,
            )
            .first()
        )

        if existing_site:
            raise HTTPException(
                status_code=409,
                detail="Site code already exists.",
            )

    try:
        return site_service.update_site(db, site, site_data)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Site code already exists.",
        )


@router.delete("/{site_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_site(
    site_id: UUID,
    db: Session = Depends(get_db),
):
    site = site_service.get_site(db, site_id)

    if not site:
        raise HTTPException(
            status_code=404,
            detail="Site not found.",
        )

    site_service.delete_site(db, site)