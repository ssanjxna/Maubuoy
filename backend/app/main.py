# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.api.endpoints import vision  # ✅ This imports the router with all endpoints

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 MauBuoy AI API starting up...")
    yield
    logger.info("🛑 MauBuoy AI API shutting down...")

app = FastAPI(
    title="MauBuoy AI API",
    description="Coral reef health monitoring with ResNet50 + YOLO11n + Multimodal Reasoning",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Register the vision router (which contains /analyze-image, /analyze-video, /analyze)
app.include_router(vision.router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "🌊 MauBuoy AI API is running",
        "status": "healthy",
        "endpoints": {
            "analyze_image": "/api/v1/vision/analyze-image [POST]",
            "analyze_video": "/api/v1/vision/analyze-video [POST]",
            "analyze_legacy": "/api/v1/vision/analyze [POST]",
            "docs": "/docs",
        },
    }

@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "vision_model": "loaded",
        "multimodal_support": True,
    }