
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.app.models.employee import Employee
from backend.app.schemas.employee import EmployeeCreate, EmployeeUpdate


def create_employee(
    db: Session,
    employee_data: EmployeeCreate,
) -> Employee:
    employee = Employee(**employee_data.model_dump())

    db.add(employee)
    db.commit()
    db.refresh(employee)

    return employee


def get_employee(
    db: Session,
    employee_id: UUID,
) -> Employee | None:
    statement = select(Employee).where(Employee.id == employee_id)
    return db.scalar(statement)


def get_employee_by_code(
    db: Session,
    employee_code: str,
) -> Employee | None:
    statement = select(Employee).where(
        Employee.employee_code == employee_code
    )
    return db.scalar(statement)


def get_all_employees(
    db: Session,
    skip: int = 0,
    limit: int = 100,
) -> list[Employee]:
    statement = (
        select(Employee)
        .order_by(Employee.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


def get_employees_by_project(
    db: Session,
    project_id: UUID,
) -> list[Employee]:
    statement = (
        select(Employee)
        .where(Employee.project_id == project_id)
        .order_by(Employee.created_at.desc())
    )

    return list(db.scalars(statement).all())


def update_employee(
    db: Session,
    employee: Employee,
    employee_data: EmployeeUpdate,
) -> Employee:
    update_data = employee_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(employee, field, value)

    db.commit()
    db.refresh(employee)

    return employee


def delete_employee(
    db: Session,
    employee: Employee,
) -> None:
    db.delete(employee)
    db.commit()
