
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ProjectBase(BaseModel):
    project_code: str = Field(min_length=2, max_length=30)
    name: str = Field(min_length=2, max_length=200)
    description: str | None = None
    project_type: str = Field(max_length=50)
    location: str = Field(min_length=2, max_length=255)
    status: str = "planning"
    start_date: date | None = None
    expected_end_date: date | None = None
    budget: Decimal = Field(default=Decimal("0.00"), ge=0)
    progress_percentage: int = Field(default=0, ge=0, le=100)

    @model_validator(mode="after")
    def validate_dates(self):
        if (
            self.start_date
            and self.expected_end_date
            and self.expected_end_date < self.start_date
        ):
            raise ValueError(
                "Expected end date cannot be before start date."
            )

        return self


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    project_code: str | None = Field(
        default=None, min_length=2, max_length=30
    )
    name: str | None = Field(
        default=None, min_length=2, max_length=200
    )
    description: str | None = None
    project_type: str | None = Field(default=None, max_length=50)
    location: str | None = Field(
        default=None, min_length=2, max_length=255
    )
    status: str | None = None
    start_date: date | None = None
    expected_end_date: date | None = None
    budget: Decimal | None = Field(default=None, ge=0)
    progress_percentage: int | None = Field(
        default=None, ge=0, le=100
    )


class ProjectResponse(ProjectBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
