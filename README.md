
# SiteLink
### Connect. Manage. Build.

**SiteLink** is an AI-powered construction site management platform designed to bring construction projects, site operations, workforce coordination, materials, finances and project intelligence into one centralized workspace.

It aims to simplify construction management by connecting project stakeholders with real-time operational information and intelligent insights.

---

## Overview

Construction projects involve multiple teams, sites, resources and activities that need to work together efficiently.

SiteLink aims to address these challenges through a centralized digital platform that helps construction organizations:

- Manage multiple construction projects and sites.
- Monitor project progress and milestones.
- Coordinate workers, contractors and site activities.
- Track construction materials and inventory.
- Monitor project budgets and expenses.
- Manage safety inspections and documentation.
- Generate AI-powered operational insights.
- Improve project visibility and decision-making.

SiteLink is being developed as a modular, scalable web application with a responsive interface.

---

## Key Features

### 1. Executive Dashboard
- Centralized project overview.
- Active project and site summaries.
- Workforce and task statistics.
- Project progress monitoring.
- Operational activity overview.

### 2. Project Management
- Create and manage construction projects.
- Maintain project information and locations.
- Track project status and completion percentage.
- Manage project schedules and budgets.

### 3. Site Management
- Organize construction sites.
- Monitor daily site activities.
- Record construction progress.
- Maintain site-level operational information.

### 4. Workforce Management
- Employee and contractor records.
- Workforce coordination.
- Attendance management.
- Task allocation.

### 5. Materials and Inventory
- Construction material records.
- Inventory monitoring.
- Material requests.
- Supplier coordination.

### 6. Finance Management
- Project budgets.
- Expense tracking.
- Invoice management.
- Financial summaries.

### 7. Safety and Inspections
- Safety inspection records.
- Site compliance monitoring.
- Incident reporting.
- Inspection tracking.

### 8. AI-Powered Intelligence
Planned intelligent capabilities include:
- Construction progress summaries.
- Project delay risk analysis.
- Budget and cost insights.
- Material demand forecasting.
- Natural-language project assistance.

---

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic

### Database
- PostgreSQL
- Alembic

### AI and Analytics
Planned:
- Python
- Scikit-learn
- XGBoost
- SHAP
- Large Language Model integration

### Development Tools
- Visual Studio Code
- Git and GitHub
- Docker
- npm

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
       Next.js                   FastAPI
       React                       |
       TypeScript           +------+------+
       Tailwind CSS         |             |
                         API Layer    Services
                                      |
                                  SQLAlchemy
                                      |
                                  PostgreSQL
                                      |
                                Alembic
                                Migrations
```

The architecture separates the frontend, API layer, business logic and database access to support maintainability and future expansion.

---

## Project Structure

```text
sitelink/
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── public/
│   ├── package.json
│   └── .env.local
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── project.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── database.py
│   │   ├── models/
│   │   │   └── project.py
│   │   ├── schemas/
│   │   │   └── project.py
│   │   ├── services/
│   │   │   └── project_service.py
│   │   └── main.py
│   │
│   ├── migrations/
│   │   ├── versions/
│   │   └── env.py
│   │
│   └── requirements.txt
│
├── ai_engine/
├── infrastructure/
├── docs/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Python 3.11+
- PostgreSQL 16
- Git
- Docker Desktop (if using the provided Docker configuration)

### 1. Clone the repository

```bash
git clone https://github.com/devikajan/sitelink.git
cd sitelink
```

### 2. Configure the environment

Create a local environment file:

```bash
cp .env.example .env
```

Update the database credentials in `.env`.

For the frontend, create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

### 3. Start PostgreSQL

If using Docker Compose:

```bash
docker compose up -d db
```

### 4. Set up the backend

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
alembic upgrade head
```

Start the FastAPI server:

```bash
uvicorn backend.app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

---

## API Endpoints

The initial Projects API provides the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/projects/` | Create a project |
| GET | `/api/v1/projects/` | Retrieve projects |
| GET | `/api/v1/projects/{project_id}` | Retrieve project details |
| PATCH | `/api/v1/projects/{project_id}` | Update a project |
| DELETE | `/api/v1/projects/{project_id}` | Delete a project |

API documentation is available through FastAPI Swagger UI at `/docs`.

---

## Database

The initial database implementation includes a `projects` table.

Project records contain:

- Unique project identifier.
- Project code.
- Project name and description.
- Project type.
- Location.
- Project status.
- Start and expected completion dates.
- Budget.
- Progress percentage.
- Creation and update timestamps.

Database schema changes are managed using Alembic migrations.

---

## Design System

SiteLink uses a professional visual identity designed around clarity, reliability and usability.

| Element | Colour | Hex |
|---|---|---|
| Primary | Deep Navy | `#142B45` |
| Accent | Burnt Orange | `#C96A2B` |
| Accent Hover | Dark Burnt Orange | `#AD5520` |
| Background | Light Grey | `#F4F6F8` |
| Cards | White | `#FFFFFF` |

The interface follows a light dashboard design with responsive layouts and clear visual hierarchy.

---

## Development Roadmap

- [x] Project repository and initial structure.
- [x] Next.js frontend initialization.
- [x] FastAPI backend initialization.
- [x] PostgreSQL database connection.
- [x] SQLAlchemy database configuration.
- [x] Project database model.
- [x] Project validation schemas.
- [x] Project service layer.
- [x] Projects REST API.
- [x] Alembic migration setup.
- [x] Initial projects table migration.
- [x] CRUD API testing.
- [x] Initial SiteLink dashboard UI.
- [x] Brand colour system.
- [ ] Frontend and backend API integration.
- [ ] Functional project management interface.
- [ ] Site management module.
- [ ] Workforce and attendance module.
- [ ] Materials and inventory module.
- [ ] Finance and expense module.
- [ ] Safety and inspection module.
- [ ] Document management module.
- [ ] Authentication and role-based access control.
- [ ] AI-powered analytics and insights.
- [ ] Automated testing.
- [ ] Production deployment.

---

## Project Status

**Currently in active development.**

The initial application foundation and Projects CRUD backend have been implemented and tested. Frontend integration and additional construction management modules are under development.

Features identified as planned are not yet production-ready.

---

## Vision

SiteLink aims to make construction project management more connected, transparent and intelligent.

By bringing project operations and AI-driven insights into one platform, SiteLink seeks to help construction teams make better-informed decisions and manage projects more effectively.

---

## Author

**Devika Janardhanan**

GitHub: [@devikajan](https://github.com/devikajan)

---

*SiteLink — Connect. Manage. Build.*
