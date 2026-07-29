from pathlib import Path
from app.models.coral_classifier import CoralClassifier
from app.services.video_processor import VideoProcessor
from app.services.rag_service import RAGService
from datetime import datetime
import os
import tempfile

class VisionService:
    """
    Unified service for coral health analysis.
    Supports both images (ResNet50) and videos (YOLO11n).
    """
    
    def __init__(self, model_path: str, yolo_model_path: str = None):
        # ResNet50 for images
        self.classifier = CoralClassifier(model_path)
        
        # YOLO11n for videos (optional)
        self.video_processor = None
        if yolo_model_path and Path(yolo_model_path).exists():
            self.video_processor = VideoProcessor(yolo_model_path)
        
        # RAG for guidelines
        self.rag = RAGService()
        
        print(f"✅ Vision service initialized:")
        print(f"   - ResNet50: {model_path}")
        if self.video_processor:
            print(f"   - YOLO11n: {yolo_model_path}")
        print(f"   - RAG: Enabled")
    
    async def analyze_image(self, image_bytes: bytes, sensor_data: dict = None) -> dict:
        """Analyze single image using ResNet50."""
        prediction = self.classifier.predict(image_bytes)
        
        label = prediction["label"]
        confidence = prediction["confidence"]
        
        reasoning = self._generate_reasoning(label, confidence, sensor_data)
        severity = self._calculate_severity(label, confidence, sensor_data)
        action = self._generate_action(label, severity, sensor_data)
        
        return {
            **prediction,
            "reasoning": reasoning,
            "recommended_action": action,
            "severity": severity,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "model_info": {
                "architecture": "ResNet50",
                "classes": self.classifier.CLASSES,
                "input_size": self.classifier.INPUT_SIZE
            }
        }
    
    async def analyze_video(self, video_bytes: bytes, sensor_data: dict = None) -> dict:
        """Analyze video using YOLO11n."""
        if not self.video_processor:
            raise RuntimeError("Video processor not initialized")
        
        # Save video to temporary file
        temp_video = tempfile.NamedTemporaryFile(delete=False, suffix='.mp4')
        temp_video.write(video_bytes)
        temp_video.close()
        
        try:
            # Process video
            result = self.video_processor.process_video(temp_video.name)
            
            # Add RAG-based recommendations
            if result['status'] == 'success':
                protocols = self.rag.get_restoration_protocols()
                result['restoration_guidelines'] = protocols[:300] + "..."
                
                # Add severity based on overall condition
                if result['overall_condition'] == 'Bleached':
                    result['severity'] = 'high'
                    result['recommended_action'] = (
                        "Deploy shading within 48 hours. Monitor temperature trends closely. "
                        "Consider access restrictions to reduce additional stress."
                    )
                elif result['overall_condition'] == 'Dead':
                    result['severity'] = 'critical'
                    result['recommended_action'] = (
                        "URGENT: Remove dead coral structures. Initiate coral gardening protocol. "
                        "Document site for MMCS records."
                    )
                else:  # Healthy
                    result['severity'] = 'low'
                    result['recommended_action'] = (
                        "Continue routine monitoring. Next assessment in 30 days."
                    )
                
                result['reasoning'] = (
                    f"Video analysis detected {result['total_detections']} coral instances. "
                    f"Selected {result['selected_closeups']} high-quality close-ups. "
                    f"Primary detection: {result['primary_detection']['class']} "
                    f"({result['primary_detection']['confidence']*100:.1f}% confidence) "
                    f"at timestamp {result['primary_detection']['timestamp']:.1f}s."
                )
            
            result['timestamp'] = datetime.utcnow().isoformat() + "Z"
            result['model_info'] = {
                "architecture": "YOLO11n",
                "classes": ["Healthy", "Bleached", "Dead"],
                "input_size": 640
            }
            
            return result
            
        finally:
            # Cleanup temporary files
            os.unlink(temp_video.name)
            
            # Cleanup crop files if they exist
            if 'crops' in result:
                for crop in result['crops']:
                    if os.path.exists(crop['path']):
                        os.unlink(crop['path'])
    
    def _generate_reasoning(self, label: str, confidence: float, sensor_data: dict = None) -> str:
        """Generate multimodal reasoning."""
        base = {
            "Bleached": f"ResNet50 detected pale coloration with {confidence*100:.1f}% confidence, indicating zooxanthellae expulsion.",
            "Dead": f"ResNet50 identified necrotic tissue with {confidence*100:.1f}% confidence, suggesting irreversible mortality.",
            "Healthy": f"ResNet50 identified healthy pigmentation with {confidence*100:.1f}% confidence."
        }.get(label, "Uncertain classification.")
        
        if sensor_data:
            context = []
            if sensor_data.get("temp", 0) > 30:
                context.append(f"Elevated temperature ({sensor_data['temp']}°C) exceeds threshold.")
            if (sensor_data.get("ssta_dhw", 0) or 0) > 4:
                context.append(f"NOAA DHW alert: {sensor_data['ssta_dhw']}°C-weeks.")
            if sensor_data.get("ph", 8.2) < 8.0:
                context.append(f"Low pH ({sensor_data['ph']}) indicates acidification.")
            
            if context:
                return f"{base} Environmental context: {' '.join(context)}"
        
        return base
    
    def _calculate_severity(self, label: str, confidence: float, sensor_data: dict = None) -> str:
        """Calculate severity level."""
        score = 0
        
        if label == "Dead":
            score += 3
        elif label == "Bleached":
            score += 2
            if confidence > 0.8:
                score += 1
        
        if sensor_data:
            if sensor_data.get("temp", 0) > 31:
                score += 2
            elif sensor_data.get("temp", 0) > 30:
                score += 1
            if (sensor_data.get("ssta_dhw", 0) or 0) > 4:
                score += 2
        
        if score >= 5:
            return "critical"
        elif score >= 3:
            return "high"
        elif score >= 1:
            return "moderate"
        return "low"
    
    def _generate_action(self, label: str, severity: str, sensor_data: dict = None) -> str:
        """Generate actionable recommendation."""
        if severity == "critical":
            if label == "Bleached":
                return "IMMEDIATE: Deploy shading. Alert MMCS. Monitor hourly."
            elif label == "Dead":
                return "URGENT: Remove dead coral. Initiate restoration. Document site."
        
        if severity == "high" or label == "Bleached":
            return "Deploy shading within 48h. Monitor closely. Prepare restoration materials."
        
        if severity == "moderate":
            return "Increase monitoring to twice daily. Track trends."
        
        return "Continue routine monitoring. Next assessment in 30 days."