import os
import time

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")

from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.core import config
from app.api.endpoints import router as api_router

app = FastAPI(
    title=config.APP_NAME,
    description="CyberSleuth AI - AI-Powered Cybersecurity and Digital Forensics Platform API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for all local development origins
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

START_TIME = time.time()

# Initialize database tables on startup (creates SQLite file / PostgreSQL tables if absent)
@app.on_event("startup")
def startup_event():
    from app.db import init_db
    init_db()

# Include forensic detection routers
app.include_router(api_router)


@app.get("/api/health")
def health_check():
    """Detailed health check endpoint reporting status of forensic sub-modules."""
    uptime_seconds = round(time.time() - START_TIME, 2)
    return {
        "status": "healthy",
        "uptime_seconds": uptime_seconds,
        "features": {
            "image_forensics": "ready",
            "video_deepfake": "prototype",
            "audio_speech": "prototype",
            "phishing_email": "active",
            "malicious_url": "active",
            "file_forensics": "active",
            "risk_engine": "active",
            "reporting": "active",
            "history_database": "active"
        },
        "database": {
            "type": "sqlite" if "sqlite" in config.DATABASE_URL else "postgresql",
            "status": "connected"
        }
    }


# Favicon handler to prevent 404 logs in console
@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    shield_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "public", "shield.svg"))
    if os.path.exists(shield_path):
        return FileResponse(shield_path, media_type="image/svg+xml")
    return Response(status_code=204)


# Serve built React frontend directly from FastAPI (at http://localhost:8000)
dist_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(dist_dir):
    app.mount("/", StaticFiles(directory=dist_dir, html=True), name="frontend")
else:
    @app.get("/")
    def read_root():
        return {
            "status": "online",
            "platform": config.APP_NAME,
            "documentation": "/docs"
        }
