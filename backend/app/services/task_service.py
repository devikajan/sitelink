
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.task import Task
from backend.app.schemas.task import TaskCreate, TaskUpdate


def create_task(db: Session, task_data: TaskCreate) -> Task:
    task = Task(**task_data.model_dump())

    db.add(task)
    db.commit()
    db.refresh(task)

    return task


def get_task(db: Session, task_id: UUID) -> Task | None:
    statement = select(Task).where(Task.id == task_id)
    return db.scalar(statement)


def get_all_tasks(
    db: Session,
    skip: int = 0,
    limit: int = 100,
) -> list[Task]:
    statement = (
        select(Task)
        .order_by(Task.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


def get_tasks_by_project(
    db: Session,
    project_id: UUID,
) -> list[Task]:
    statement = (
        select(Task)
        .where(Task.project_id == project_id)
        .order_by(Task.created_at.desc())
    )

    return list(db.scalars(statement).all())


def update_task(
    db: Session,
    task: Task,
    task_data: TaskUpdate,
) -> Task:
    update_data = task_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)

    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()
