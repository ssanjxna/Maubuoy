import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import io
from pathlib import Path

class CoralClassifier:
    """
    ResNet50 classifier trained in cv_engine.ipynb.
    Classes: ['Bleached', 'Dead', 'Healthy']
    Best Val Acc: 0.6773
    """
    
    #  CRITICAL: Must match the order from Colab output!
    CLASSES = ["Bleached", "Dead", "Healthy"]
    
    def __init__(self, model_path: str, device: str = None):
        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")
        
        # 1. Load ResNet50 architecture
        self.model = models.resnet50(weights=None)
        num_ftrs = self.model.fc.in_features
        # Colab defines 3 classes
        self.model.fc = nn.Linear(num_ftrs, len(self.CLASSES))
        
        # 2. Load trained weights
        if not Path(model_path).exists():
            raise FileNotFoundError(f"Model file not found: {model_path}")
            
        self.model.load_state_dict(
            torch.load(model_path, map_location=self.device, weights_only=True)
        )
        self.model.to(self.device)
        self.model.eval()
        
        # 3. Preprocessing (Must match Colab's 'val' transform)
        self.transform = transforms.Compose([
            transforms.Resize(256),          # Match notebook
            transforms.CenterCrop(224),      # Match notebook
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
        ])
    
    def predict(self, image_bytes: bytes) -> dict:
        """Predict coral health from image bytes."""
        # Preprocess
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        input_tensor = self.transform(image).unsqueeze(0).to(self.device)
        
        # Inference
        with torch.no_grad():
            outputs = self.model(input_tensor)
            probabilities = torch.softmax(outputs, dim=1)[0]
            confidence, predicted_idx = torch.max(probabilities, 0)
        
        label = self.CLASSES[predicted_idx.item()]
        
        return {
            "label": label,
            "confidence": float(confidence),
            "probabilities": {
                cls: float(probabilities[i]) 
                for i, cls in enumerate(self.CLASSES)
            },
        }