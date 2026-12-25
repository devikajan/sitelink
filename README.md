# SiteLink

### Connect. Manage. Build.

**SiteLink** is an AI-powered construction site management platform designed to bring construction projects, site operations, workforce coordination, materials, inventory, finances and project intelligence into one centralized workspace.

It aims to simplify construction management by connecting project stakeholders with operational information, improving visibility and enabling data-driven decision-making.

---

## Overview

Construction projects involve multiple teams, sites, resources and activities that must work together efficiently.

SiteLink is being developed to address these challenges through a centralized digital platform that helps construction organizations:

- Manage multiple construction projects and sites.
- Monitor project progress, tasks and schedules.
- Coordinate employees and site operations.
- Maintain construction material records.
- Track inventory quantities and material movements across sites.
- Track project budgets and expenses.
- Manage safety inspections and documentation.
- Generate AI-powered operational insights.
- Improve project visibility and decision-making.

SiteLink follows a modular monolithic architecture with a responsive web interface and a centralized backend.

---

## Key Features

### 1. Executive Dashboard

- Centralized project overview.
- Total and active project statistics.
- Site summaries.
- Project progress overview.
- Recent operational activity.
- Quick navigation to management modules.

### 2. Project Management

- Create, view, update and delete projects.
- Maintain project information and locations.
- Track project status and completion percentage.
- Record project budgets and timelines.
- View individual project details.

### 3. Site Management

- Create and manage construction sites.
- Associate sites with projects.
- Maintain site addresses and contact information.
- Assign site managers.
- Track site status.

### 4. Task and Schedule Management

- Create and assign project tasks.
- Associate tasks with projects and sites.
- Set priorities and due dates.
- Track task statuses.
- View tasks through a calendar-based schedule.
- Monitor overdue and upcoming tasks.

### 5. Workforce Management

- Maintain employee records.
- Store employee contact and employment information.
- Associate employees with projects and sites.
- Manage employment types and employee status.
- View and update individual employee profiles.

### 6. Materials Management

- Maintain a centralized construction materials directory.
- Store material codes, categories and units.
- Record unit costs.
- Configure material reorder levels.
- Manage active and inactive material records.
- View material details and update material information.

### 7. Inventory Management

- Maintain inventory quantities for construction materials at individual sites.
- View stock availability across construction sites.
- Record stock-in transactions.
- Record stock-out transactions.
- Transfer materials between sites.
- Maintain inventory movement history.
- Identify low-stock and out-of-stock materials.
- Display reorder recommendations based on material reorder levels.
- Prefill restocking forms using reorder recommendations.

Inventory records are maintained separately from the materials directory, allowing the same material to have different stock quantities at different construction sites.

### 8. Finance Management

Planned capabilities:

- Project budgets.
- Expense tracking.
- Invoice management.
- Financial summaries.
- Budget variance analysis.

### 9. Safety and Inspections

Planned capabilities:

- Safety inspection records.
- Site compliance monitoring.
- Incident reporting.
- Inspection tracking.

### 10. AI-Powered Intelligence

Planned intelligent capabilities:

- Construction progress summaries.
- Project delay risk analysis.
- Budget and cost insights.
- Material demand forecasting.
- Natural-language project assistance.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Database | PostgreSQL |
| Migrations | Alembic |
| Containerization | Docker |
| Version Control | Git and GitHub |

### AI and Analytics

Planned technologies:

- Python
- Scikit-learn
- XGBoost
- SHAP
- Large Language Model integration

---

## System Architecture

SiteLink follows a modular monolithic architecture.

```text
                       SITELINK
                           |
               +-----------+-----------+
               |                       |
           FRONTEND                 BACKEND
               |                       |
            Next.js                 FastAPI
            React                      |
          TypeScript               API Layer
        Tailwind CSS                  |
                                   Services
                                      |
                                  SQLAlchemy
                                      |
                                  PostgreSQL
                                      |
                                    Alembic
                                   Migrations
```

The application separates frontend components, API endpoints, business logic and database access to support maintainability and future expansion.

---

## Project Structure

```text
sitelink/
│
├── frontend/
│   ├── app/
│   │   ├── projects/
│   │   ├── sites/
│   │   ├── tasks/
│   │   ├── schedule/
│   │   ├── workforce/
│   │   ├── materials/
│   │   ├── inventory/
│   │   │   ├── history/
│   │   │   ├── stock-in/
│   │   │   ├── stock-out/
│   │   │   └── transfer/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── lib/
│   │   └── api.ts
│   │
│   ├── public/
│   ├── package.json
│   └── .env.local
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── project.py
│   │   │   ├── site.py
│   │   │   ├── task.py
│   │   │   ├── employee.py
│   │   │   ├── materials.py
│   │   │   └── inventory.py
│   │   │
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── database.py
│   │   │
│   │   ├── models/
│   │   │   ├── inventory.py
│   │   │   └── inventory_transaction.py
│   │   │
│   │   ├── schemas/
│   │   ├── services/
│   │   │   └── inventory_service.py
│   │   └── main.py
│   │
│   ├── migrations/
│   │   └── versions/
│   │
│   └── requirements.txt
│
├── ai_engine/
├── infrastructure/
├── docs/
├── docker-compose.yml
├── alembic.ini
├── .env.example
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following tools:

- Node.js
- npm
- Python 3.11+
- PostgreSQL
- Git
- Docker Desktop

### 1. Clone the Repository

```bash
git clone https://github.com/devikajan/sitelink.git
cd sitelink
```

### 2. Configure Environment Variables

Create the root environment file:

```bash
cp .env.example .env
```

Configure the database credentials in `.env`.

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

Do not commit actual environment files or database credentials.

### 3. Start PostgreSQL

Start the PostgreSQL service using Docker Compose:

```bash
docker compose up -d db
```

### 4. Set Up the Backend

Create and activate a virtual environment:

```bash
python3.11 -m venv backend/.venv
source backend/.venv/bin/activate
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Apply database migrations:

```bash
alembic -c alembic.ini upgrade head
```

Start the FastAPI server:

```bash
uvicorn backend.app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:3000`

---

## API Endpoints

All application endpoints use the `/api/v1` prefix.

### Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects/` | Retrieve projects |
| POST | `/projects/` | Create a project |
| GET | `/projects/{project_id}` | Retrieve project details |
| PATCH | `/projects/{project_id}` | Update a project |
| DELETE | `/projects/{project_id}` | Delete a project |

### Sites

| Method | Endpoint | Description |
|---|---|---|
| GET | `/sites/` | Retrieve sites |
| POST | `/sites/` | Create a site |
| GET | `/sites/{site_id}` | Retrieve site details |
| PATCH | `/sites/{site_id}` | Update a site |
| DELETE | `/sites/{site_id}` | Delete a site |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks/` | Retrieve tasks |
| POST | `/tasks/` | Create a task |
| GET | `/tasks/{task_id}` | Retrieve task details |
| PATCH | `/tasks/{task_id}` | Update a task |
| DELETE | `/tasks/{task_id}` | Delete a task |

### Employees

| Method | Endpoint | Description |
|---|---|---|
| GET | `/employees/` | Retrieve employees |
| POST | `/employees/` | Create an employee |
| GET | `/employees/{employee_id}` | Retrieve employee details |
| PATCH | `/employees/{employee_id}` | Update an employee |
| DELETE | `/employees/{employee_id}` | Delete an employee |

### Materials

| Method | Endpoint | Description |
|---|---|---|
| GET | `/materials/` | Retrieve materials |
| POST | `/materials/` | Create a material |
| GET | `/materials/{material_id}` | Retrieve material details |
| PATCH | `/materials/{material_id}` | Update a material |
| DELETE | `/materials/{material_id}` | Delete a material |

### Inventory

| Method | Endpoint | Description |
|---|---|---|
| GET | `/inventory/` | Retrieve inventory records |
| GET | `/inventory/{inventory_id}` | Retrieve an inventory record |
| POST | `/inventory/stock-in` | Record incoming stock |
| POST | `/inventory/stock-out` | Record outgoing stock |
| GET | `/inventory/{inventory_id}/transactions` | Retrieve inventory movement history |
| POST | `/inventory/transfer` | Transfer stock between sites |

The Schedule currently uses task data from the Tasks API.

API documentation is available through FastAPI Swagger UI at `/docs`.

---

## Database

SiteLink uses PostgreSQL as its relational database and SQLAlchemy as its ORM.

The current database models cover:

- Projects
- Sites
- Tasks
- Employees
- Materials
- Inventory
- Inventory Transactions

### Inventory Data Model

Inventory management uses two separate database models:

**1. Inventory**

Maintains the current stock position of a material at a particular construction site.

Key fields include:

- Material ID
- Site ID
- Quantity on hand
- Reserved quantity
- Storage location
- Created and updated timestamps

A unique constraint on material and site ensures that each material has a single inventory record per site.

**2. Inventory Transactions**

Maintains a record of inventory movements.

Key fields include:

- Inventory ID
- Transaction type
- Quantity
- Reference number
- Notes
- Transaction date
- Created timestamp

Supported transaction types:

- `stock_in`
- `stock_out`
- `transfer_in`
- `transfer_out`

Stock availability is calculated using the quantity on hand minus the reserved quantity. Stock-out and transfer operations validate available stock before processing.

Database schema changes are managed through Alembic migrations.

Each model has its corresponding validation schemas and service-layer operations.

---

## Design System

SiteLink uses a professional visual identity designed around clarity, reliability and usability.

| Element | Colour | Hex |
|---|---|---|
| Primary | Deep Navy | `#142B45` |
| Secondary | Navy | `#263B53` |
| Accent | Burnt Orange | `#C96A2B` |
| Accent Hover | Dark Burnt Orange | `#AD5520` |
| Background | Light Grey | `#F4F6F8` |
| Cards | White | `#FFFFFF` |

The interface follows a light dashboard design with responsive layouts, clear visual hierarchy and consistent navigation.

---

## Development Roadmap

### Completed

- [x] GitHub repository and project structure.
- [x] Next.js frontend initialization.
- [x] FastAPI backend initialization.
- [x] PostgreSQL database connection.
- [x] SQLAlchemy database configuration.
- [x] Alembic migration setup.
- [x] Projects database model and CRUD API.
- [x] Sites database model and CRUD API.
- [x] Tasks database model and CRUD API.
- [x] Employees database model and CRUD API.
- [x] Materials database model and CRUD API.
- [x] Executive dashboard.
- [x] Projects management interface.
- [x] Sites management interface.
- [x] Tasks management interface.
- [x] Calendar-based schedule.
- [x] Workforce management interface.
- [x] Materials directory.
- [x] Add Material interface.
- [x] Material details and edit interfaces.
- [x] Inventory database models and migration.
- [x] Inventory API endpoints and service layer.
- [x] Inventory dashboard.
- [x] Stock-in and stock-out functionality.
- [x] Inter-site stock transfer functionality.
- [x] Inventory movement history.
- [x] Low-stock identification and reorder recommendations.
- [x] Frontend and backend API integration for implemented modules.

### In Progress

- [ ] Materials loading performance improvements.
- [ ] Workforce attendance management.
- [ ] Dashboard enhancements.
- [ ] Inventory testing and further refinements.

### Planned

- [ ] Finance and expense management.
- [ ] Safety and inspection management.
- [ ] Document management.
- [ ] Supplier management.
- [ ] Authentication and role-based access control.
- [ ] AI-powered analytics and insights.
- [ ] Automated testing.
- [ ] Production deployment.

---

## Project Status

**Currently in active development.**

The initial application foundation has been established, including the frontend, backend, PostgreSQL database integration and CRUD functionality for the Projects, Sites, Tasks, Employees and Materials modules.

The executive dashboard, calendar-based schedule and Inventory Management module are also implemented.

Inventory functionality includes site-specific stock tracking, stock-in, stock-out, inter-site transfers, movement history and reorder recommendations.

Further development is focused on improving existing modules, expanding construction-specific functionality and introducing intelligent analytics.

Features identified as planned or in progress are not yet production-ready.

---

## Vision

SiteLink aims to make construction project management more connected, transparent and intelligent.

By bringing project operations, workforce coordination, resource management and AI-driven insights into one platform, SiteLink seeks to help construction organizations make better-informed decisions and manage projects more effectively.

---

## Author

**Devika Janardhanan**

GitHub: [@devikajan](https://github.com/devikajan)

---

*SiteLink — Connect. Manage. Build.*
