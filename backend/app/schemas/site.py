from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class SiteBase(BaseModel):
    project_id: UUID
    site_code: str = Field(min_length=2, max_length=30)
    name: str = Field(min_length=2, max_length=200)
    address: str = Field(min_length=2)
    site_manager: str | None = None
    contact_number: str | None = None
    status: str = "active"


class SiteCreate(SiteBase):
    pass


class SiteUpdate(BaseModel):
    project_id: UUID | None = None
    site_code: str | None = Field(default=None, min_length=2, max_length=30)
    name: str | None = Field(default=None, min_length=2, max_length=200)
    address: str | None = Field(default=None, min_length=2)
    site_manager: str | None = None
    contact_number: str | None = None
    status: str | None = None


class SiteResponse(SiteBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)