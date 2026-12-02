
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.models import *
from app.services.bootstrap import create_initial_admin
from app.api.v1.router import api_router
from app.services.seed import seed_categories
from starlette.middleware.sessions import SessionMiddleware
from app.services.seed_products import seed_products
from fastapi.staticfiles import StaticFiles

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        create_initial_admin(db)
        seed_categories(db)
        seed_products(db)

    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="Restaurant ordering and management API",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

app.add_middleware(
    SessionMiddleware,
    secret_key=settings.SECRET_KEY,
    same_site="lax",
    https_only=settings.COOKIE_SECURE,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOADS_DIR = Path(settings.UPLOAD_DIR).resolve().parent
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

print(f"Serving uploaded files from: {UPLOADS_DIR}")

app.mount(
    "/uploads",
    StaticFiles(directory=str(UPLOADS_DIR)),
    name="uploads",
)

app.include_router(api_router)


@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "healthy",
        "application": settings.APP_NAME,
    }


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to NYAMA KU KWANI API",
        "status": "running",
        "version": "1.0.0",
    }
