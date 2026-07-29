import cv2
import torch
import numpy as np
from pathlib import Path
from ultralytics import YOLO
from typing import List, Dict, Tuple
import tempfile
import os

class VideoProcessor:
    """
    Processes coral reef videos to extract and classify coral close-ups.
    Uses YOLO11n for detection and classification.
    """
    
    def __init__(self, model_path: str):
        self.model_path = model_path
        self.model = None
        self._load_model()
        
        # Reliability gate thresholds (from your document)
        self.MIN_CONFIDENCE = 0.50
        self.MIN_AREA_RATIO = 0.015
        self.MAX_AREA_RATIO = 0.80
        self.MIN_SHARPNESS = 25.0
        self.TARGET_AREA_RATIO = 0.25
        
    def _load_model(self):
        """Load YOLO11n model."""
        if not Path(self.model_path).exists():
            raise FileNotFoundError(f"YOLO model not found at {self.model_path}")
        
        self.model = YOLO(self.model_path)
        print(f"✅ YOLO11n video processor loaded: {self.model_path}")
    
    def process_video(self, video_path: str, max_frames: int = 240) -> Dict:
        """
        Process video and extract coral close-ups.
        
        Args:
            video_path: Path to video file
            max_frames: Maximum frames to analyze (~1fps, capped at 240)
            
        Returns:
            Dict with selected close-ups, primary detection, and overall condition
        """
        cap = cv2.VideoCapture(video_path)
        
        if not cap.isOpened():
            raise ValueError(f"Cannot open video: {video_path}")
        
        # Get video metadata
        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        
        # Sample frames (~1 per second)
        frame_interval = max(1, int(fps))
        frame_positions = list(range(0, min(total_frames, max_frames * frame_interval), frame_interval))
        
        print(f"📹 Video: {total_frames} frames, {fps:.1f} fps")
        print(f" Analyzing {len(frame_positions)} sampled frames...")
        
        # Process frames
        all_detections = []
        
        for frame_idx, frame_pos in enumerate(frame_positions):
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_pos)
            ret, frame = cap.read()
            
            if not ret:
                continue
            
            # Run YOLO detection
            results = self.model(frame, imgsz=640, conf=0.50, iou=0.50, verbose=False)
            
            # Extract detections
            for result in results:
                if result.boxes is None:
                    continue
                
                boxes = result.boxes.xyxy.cpu().numpy()
                confs = result.boxes.conf.cpu().numpy()
                classes = result.boxes.cls.cpu().numpy()
                
                for box, conf, cls in zip(boxes, confs, classes):
                    x1, y1, x2, y2 = box
                    crop = frame[int(y1):int(y2), int(x1):int(x2)]
                    
                    # Calculate metrics
                    area_ratio = ((x2 - x1) * (y2 - y1)) / (width * height)
                    sharpness = self._calculate_sharpness(crop)
                    
                    # Apply reliability gate
                    if self._passes_reliability_gate(conf, area_ratio, sharpness):
                        score = self._calculate_quality_score(conf, area_ratio, sharpness)
                        
                        all_detections.append({
                            'frame_idx': frame_idx,
                            'frame_pos': frame_pos,
                            'timestamp': frame_pos / fps,
                            'box': (x1, y1, x2, y2),
                            'crop': crop,
                            'class_idx': int(cls),
                            'class_name': ['Healthy', 'Bleached', 'Dead'][int(cls)],
                            'confidence': float(conf),
                            'area_ratio': area_ratio,
                            'sharpness': sharpness,
                            'quality_score': score
                        })
        
        cap.release()
        
        # Remove near-duplicates using perceptual hashing
        unique_detections = self._remove_duplicates(all_detections)
        
        # Rank and select top 3
        unique_detections.sort(key=lambda x: x['quality_score'], reverse=True)
        selected = unique_detections[:3]
        
        # Determine overall condition
        if not selected:
            return {
                'status': 'no_reliable_coral_detected',
                'overall_condition': 'Uncertain',
                'selected_closeups': 0,
                'message': 'No reliable coral detections found in video'
            }
        
        # Weighted overall condition
        total_weight = sum(d['quality_score'] for d in selected)
        class_weights = {'Healthy': 0, 'Bleached': 0, 'Dead': 0}
        
        for det in selected:
            class_weights[det['class_name']] += det['quality_score']
        
        overall_condition = max(class_weights, key=class_weights.get)
        
        # Save selected crops to temporary files
        crop_paths = []
        for i, det in enumerate(selected):
            temp_path = tempfile.mktemp(suffix='.jpg')
            cv2.imwrite(temp_path, det['crop'])
            crop_paths.append({
                'path': temp_path,
                'class': det['class_name'],
                'confidence': det['confidence'],
                'timestamp': det['timestamp'],
                'quality_score': det['quality_score']
            })
        
        return {
            'status': 'success',
            'overall_condition': overall_condition,
            'selected_closeups': len(selected),
            'primary_detection': {
                'class': selected[0]['class_name'],
                'confidence': selected[0]['confidence'],
                'timestamp': selected[0]['timestamp']
            },
            'crops': crop_paths,
            'total_detections': len(all_detections),
            'unique_detections': len(unique_detections)
        }
    
    def _calculate_sharpness(self, crop: np.ndarray) -> float:
        """Calculate Laplacian variance as sharpness metric."""
        gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
        return cv2.Laplacian(gray, cv2.CV_64F).var()
    
    def _passes_reliability_gate(self, confidence: float, area_ratio: float, sharpness: float) -> bool:
        """Apply reliability gate from document."""
        return (
            confidence >= self.MIN_CONFIDENCE and
            self.MIN_AREA_RATIO <= area_ratio <= self.MAX_AREA_RATIO and
            sharpness >= self.MIN_SHARPNESS
        )
    
    def _calculate_quality_score(self, confidence: float, area_ratio: float, sharpness: float) -> float:
        """
        Calculate quality score using corrected formula from document.
        """
        # Area quality (best near target ratio of 0.25)
        area_quality = np.exp(-abs(np.log(area_ratio / self.TARGET_AREA_RATIO)))
        
        # Sharpness quality
        sharpness_quality = min(np.log1p(sharpness) / np.log1p(1500), 1.0)
        
        # Combined score (confidence dominates)
        score = (
            0.65 * confidence +
            0.20 * area_quality +
            0.10 * sharpness_quality +
            0.05 * 0.5  # Edge quality (simplified)
        )
        
        return score
    
    def _remove_duplicates(self, detections: List[Dict], hamming_threshold: int = 8) -> List[Dict]:
        """
        Remove near-duplicate detections using difference hashing.
        """
        if not detections:
            return []
        
        selected = []
        selected_hashes = []
        
        for det in detections:
            crop = det['crop']
            crop_hash = self._dhash(crop)
            
            # Check if duplicate
            is_duplicate = False
            for existing_hash in selected_hashes:
                if self._hamming_distance(crop_hash, existing_hash) <= hamming_threshold:
                    is_duplicate = True
                    break
            
            if not is_duplicate:
                selected.append(det)
                selected_hashes.append(crop_hash)
        
        return selected
    
    def _dhash(self, image: np.ndarray, hash_size: int = 8) -> np.ndarray:
        """Difference hash for perceptual similarity."""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        resized = cv2.resize(gray, (hash_size + 1, hash_size))
        
        diff = resized[:, 1:] > resized[:, :-1]
        return diff.flatten()
    
    def _hamming_distance(self, hash1: np.ndarray, hash2: np.ndarray) -> int:
        """Calculate Hamming distance between two hashes."""
        return np.sum(hash1 != hash2)