
from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class EmployeeBase(BaseModel):
    employee_code: str = Field(min_length=2, max_length=30)

    first_name: str = Field(min_length=2, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)

    email: EmailStr | None = None
    phone: str = Field(min_length=5, max_length=20)

    job_title: str = Field(min_length=2, max_length=100)
    department: str | None = None

    employment_type: str = "permanent"

    project_id: UUID | None = None
    site_id: UUID | None = None

    joining_date: date | None = None
    status: str = "active"

    address: str | None = None


class EmployeeCreate(EmployeeBase):
    @model_validator(mode="after")
    def validate_assignment(self):
        if self.site_id and not self.project_id:
            raise ValueError(
                "A project must be selected when assigning a site."
            )
        return self


class EmployeeUpdate(BaseModel):
    employee_code: str | None = Field(
        default=None, min_length=2, max_length=30
    )

    first_name: str | None = Field(
        default=None, min_length=2, max_length=100
    )
    last_name: str | None = Field(default=None, max_length=100)

    email: EmailStr | None = None
    phone: str | None = Field(default=None, min_length=5, max_length=20)

    job_title: str | None = Field(default=None, max_length=100)
    department: str | None = None

    employment_type: str | None = None

    project_id: UUID | None = None
    site_id: UUID | None = None

    joining_date: date | None = None
    status: str | None = None

    address: str | None = None


class EmployeeResponse(EmployeeBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
