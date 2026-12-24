
from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class TaskBase(BaseModel):
    project_id: UUID
    site_id: UUID | None = None

    title: str = Field(min_length=2, max_length=200)
    description: str | None = None

    assigned_to: str | None = None

    priority: str = "medium"
    status: str = "todo"

    start_date: date | None = None
    due_date: date | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if (
            self.start_date
            and self.due_date
            and self.due_date < self.start_date
        ):
            raise ValueError(
                "Due date cannot be before the start date."
            )

        return self


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    project_id: UUID | None = None
    site_id: UUID | None = None

    title: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = None

    assigned_to: str | None = None

    priority: str | None = None
    status: str | None = None

    start_date: date | None = None
    due_date: date | None = None


class TaskResponse(TaskBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
