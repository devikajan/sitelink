
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.project import Project
from backend.app.models.site import Site
from backend.app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from backend.app.services import task_service


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"],
)


@router.post(
    "/",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db),
):
    project = db.get(Project, task_data.project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    if task_data.site_id:
        site = db.get(Site, task_data.site_id)

        if not site:
            raise HTTPException(
                status_code=404,
                detail="Site not found.",
            )

        if site.project_id != task_data.project_id:
            raise HTTPException(
                status_code=400,
                detail="The selected site does not belong to this project.",
            )

    return task_service.create_task(db, task_data)


@router.get("/", response_model=list[TaskResponse])
def get_tasks(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return task_service.get_all_tasks(db, skip, limit)


@router.get(
    "/project/{project_id}",
    response_model=list[TaskResponse],
)
def get_project_tasks(
    project_id: UUID,
    db: Session = Depends(get_db),
):
    project = db.get(Project, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    return task_service.get_tasks_by_project(db, project_id)


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: UUID,
    db: Session = Depends(get_db),
):
    task = task_service.get_task(db, task_id)

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found.",
        )

    return task


@router.patch("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: UUID,
    task_data: TaskUpdate,
    db: Session = Depends(get_db),
):
    task = task_service.get_task(db, task_id)

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found.",
        )

    update_data = task_data.model_dump(exclude_unset=True)

    project_id = update_data.get("project_id", task.project_id)
    site_id = update_data.get("site_id", task.site_id)

    project = db.get(Project, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    if site_id:
        site = db.get(Site, site_id)

        if not site:
            raise HTTPException(
                status_code=404,
                detail="Site not found.",
            )

        if site.project_id != project_id:
            raise HTTPException(
                status_code=400,
                detail="The selected site does not belong to this project.",
            )

    return task_service.update_task(db, task, task_data)


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_task(
    task_id: UUID,
    db: Session = Depends(get_db),
):
    task = task_service.get_task(db, task_id)

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found.",
        )

    task_service.delete_task(db, task)

    return None
