
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.employee import Employee
from backend.app.models.project import Project
from backend.app.models.site import Site
from backend.app.schemas.employee import (
    EmployeeCreate,
    EmployeeResponse,
    EmployeeUpdate,
)
from backend.app.services.employee_service import (
    create_employee,
    delete_employee,
    get_all_employees,
    get_employee,
    get_employee_by_code,
    get_employees_by_project,
    update_employee,
)


router = APIRouter(
    prefix="/employees",
    tags=["Employees"],
)


def validate_assignment(
    db: Session,
    project_id: UUID | None,
    site_id: UUID | None,
):
    if site_id and not project_id:
        raise HTTPException(
            status_code=400,
            detail="A project must be selected when assigning a site.",
        )

    if project_id:
        project = db.scalar(
            select(Project).where(Project.id == project_id)
        )

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found.",
            )

    if site_id:
        site = db.scalar(
            select(Site).where(Site.id == site_id)
        )

        if not site:
            raise HTTPException(
                status_code=404,
                detail="Site not found.",
            )

        if site.project_id != project_id:
            raise HTTPException(
                status_code=400,
                detail="The selected site does not belong to the selected project.",
            )


@router.post(
    "/",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_employee_endpoint(
    employee_data: EmployeeCreate,
    db: Session = Depends(get_db),
):
    existing_employee = get_employee_by_code(
        db,
        employee_data.employee_code,
    )

    if existing_employee:
        raise HTTPException(
            status_code=409,
            detail="Employee code already exists.",
        )

    if employee_data.email:
        existing_email = db.scalar(
            select(Employee).where(
                Employee.email == employee_data.email
            )
        )

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="Email address already exists.",
            )

    validate_assignment(
        db,
        employee_data.project_id,
        employee_data.site_id,
    )

    return create_employee(db, employee_data)


@router.get(
    "/",
    response_model=list[EmployeeResponse],
)
def list_employees(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    return get_all_employees(db, skip, limit)


@router.get(
    "/project/{project_id}",
    response_model=list[EmployeeResponse],
)
def list_employees_by_project(
    project_id: UUID,
    db: Session = Depends(get_db),
):
    return get_employees_by_project(db, project_id)


@router.get(
    "/{employee_id}",
    response_model=EmployeeResponse,
)
def retrieve_employee(
    employee_id: UUID,
    db: Session = Depends(get_db),
):
    employee = get_employee(db, employee_id)

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found.",
        )

    return employee


@router.patch(
    "/{employee_id}",
    response_model=EmployeeResponse,
)
def edit_employee(
    employee_id: UUID,
    employee_data: EmployeeUpdate,
    db: Session = Depends(get_db),
):
    employee = get_employee(db, employee_id)

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found.",
        )

    update_data = employee_data.model_dump(exclude_unset=True)

    new_code = update_data.get("employee_code")

    if new_code and new_code != employee.employee_code:
        existing_employee = get_employee_by_code(db, new_code)

        if existing_employee:
            raise HTTPException(
                status_code=409,
                detail="Employee code already exists.",
            )

    new_email = update_data.get("email")

    if new_email and new_email != employee.email:
        existing_email = db.scalar(
            select(Employee).where(Employee.email == new_email)
        )

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="Email address already exists.",
            )

    project_id = update_data.get(
        "project_id",
        employee.project_id,
    )

    site_id = update_data.get(
        "site_id",
        employee.site_id,
    )

    validate_assignment(db, project_id, site_id)

    return update_employee(db, employee, employee_data)


@router.delete(
    "/{employee_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_employee(
    employee_id: UUID,
    db: Session = Depends(get_db),
):
    employee = get_employee(db, employee_id)

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found.",
        )

    delete_employee(db, employee)

    return None
