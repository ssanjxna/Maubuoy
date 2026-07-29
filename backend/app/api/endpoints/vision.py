# backend/app/api/endpoints/vision.py
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from typing import Optional
import logging
import os
import json

from app.services.vision_service import VisionService

router = APIRouter(prefix="/vision", tags=["Computer Vision"])
logger = logging.getLogger(__name__)

# Model paths
MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "..", "..", "models", "coral_resnet50_3class.pth"
)

YOLO_MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "..", "..", "models", "coral_yolo11n.pt"
)

# Initialize service
try:
    vision_service = VisionService(MODEL_PATH, YOLO_MODEL_PATH)
    logger.info(f"✅ Vision API initialized with ResNet50 + YOLO11n")
except Exception as e:
    logger.error(f" Failed to initialize vision service: {e}")
    raise

@router.post("/analyze-image")
async def analyze_image(
    file: UploadFile = File(...),
    sensor_data: Optional[str] = Form(None)
):
    """Analyze coral health from uploaded image."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, detail="File must be an image")
    
    try:
        contents = await file.read()
        sensors = json.loads(sensor_data) if sensor_data else None
        result = await vision_service.analyze_image(contents, sensors)
        return result
    except Exception as e:
        logger.error(f"Image analysis failed: {e}")
        raise HTTPException(500, detail=str(e))

@router.post("/analyze-video")  # ✅ THIS ENDPOINT WAS MISSING
async def analyze_video(
    file: UploadFile = File(...),
    sensor_data: Optional[str] = Form(None)
):
    """Analyze coral health from uploaded video."""
    if not file.content_type or not file.content_type.startswith("video/"):
        raise HTTPException(400, detail="File must be a video")
    
    try:
        contents = await file.read()
        sensors = json.loads(sensor_data) if sensor_data else None
        result = await vision_service.analyze_video(contents, sensors)
        return result
    except Exception as e:
        logger.error(f"Video analysis failed: {e}")
        raise HTTPException(500, detail=str(e))

# Legacy endpoint for backward compatibility
@router.post("/analyze")
async def analyze_coral_health(
    file: UploadFile = File(...),
    sensor_data: Optional[str] = Form(None)
):
    """Auto-detect image or video and analyze."""
    if file.content_type and file.content_type.startswith("video/"):
        return await analyze_video(file, sensor_data)
    else:
        return await analyze_image(file, sensor_data)