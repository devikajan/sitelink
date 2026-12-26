
from fastapi import FastAPI
from sqlalchemy import text
from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.database import engine
from backend.app.api.project import router as project_router
from backend.app.api.site import router as site_router
from backend.app.api.task import router as task_router
from backend.app.api.employee import router as employee_router
from backend.app.api.materials import router as material_router
from backend.app.api.inventory import router as inventory_router
from backend.app.core.config import settings

app = FastAPI(
    title="SiteLink API",
    description="AI-powered Construction Site Management Platform",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        *(
            [settings.FRONTEND_URL.rstrip("/")]
            if settings.FRONTEND_URL
            else []
        ),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(project_router, prefix="/api/v1")
app.include_router(site_router, prefix="/api/v1")
app.include_router(task_router, prefix="/api/v1")
app.include_router(employee_router, prefix="/api/v1")
app.include_router(material_router, prefix="/api/v1")
app.include_router(inventory_router, prefix="/api/v1")

@app.get("/")
def root():
    return {
        "application": "SiteLink",
        "message": "Construction Management API",
        "status": "running",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "SiteLink API",
    }


@app.get("/health/db")
def database_health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "status": "connected",
        "database": "PostgreSQL",
    }
