# SiteLink

### Connect. Manage. Build.

**SiteLink** is an AI-powered construction site management platform designed to bring construction projects, site operations, workforce coordination, materials, finances and project intelligence into one centralized workspace.

It aims to simplify construction management by connecting project stakeholders with operational information, improving visibility and enabling data-driven decision-making.

---

## Overview

Construction projects involve multiple teams, sites, resources and activities that must work together efficiently.

SiteLink is being developed to address these challenges through a centralized digital platform that helps construction organizations:

- Manage multiple construction projects and sites.
- Monitor project progress, tasks and schedules.
- Coordinate employees and site operations.
- Maintain construction material records.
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

Inventory quantities, material movements and supplier coordination are planned for future development.

### 7. Finance Management

Planned capabilities:

- Project budgets.
- Expense tracking.
- Invoice management.
- Financial summaries.
- Budget variance analysis.

### 8. Safety and Inspections

Planned capabilities:

- Safety inspection records.
- Site compliance monitoring.
- Incident reporting.
- Inspection tracking.

### 9. AI-Powered Intelligence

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
              +------------+------------+
              |                         |
          FRONTEND                   BACKEND
              |                         |
           Next.js                  FastAPI
           React                       |
         TypeScript              API Layer
       Tailwind CSS                   |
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
│   │   │   └── materials.py
│   │   │
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── database.py
│   │   │
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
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

| Method | Endpoint
