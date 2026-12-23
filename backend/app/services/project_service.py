
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.project import Project
from backend.app.schemas.project import ProjectCreate, ProjectUpdate


def create_project(db: Session, project_data: ProjectCreate) -> Project:
    """Create a new construction project."""

    project = Project(**project_data.model_dump())

    db.add(project)
    db.commit()
    db.refresh(project)

    return project


def get_project(db: Session, project_id: UUID) -> Project | None:
    """Retrieve a project using its UUID."""

    statement = select(Project).where(Project.id == project_id)

    return db.scalar(statement)


def get_project_by_code(db: Session, project_code: str) -> Project | None:
    """Retrieve a project using its unique project code."""

    statement = select(Project).where(
        Project.project_code == project_code
    )

    return db.scalar(statement)


def get_all_projects(
    db: Session,
    skip: int = 0,
    limit: int = 100
) -> list[Project]:
    """Retrieve projects with pagination."""

    statement = (
        select(Project)
        .order_by(Project.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


def update_project(
    db: Session,
    project: Project,
    project_data: ProjectUpdate
) -> Project:
    """Update an existing project."""

    update_data = project_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(project, field, value)

    db.commit()
    db.refresh(project)

    return project


def delete_project(db: Session, project: Project) -> None:
    """Delete a project."""

    db.delete(project)
    db.commit()
