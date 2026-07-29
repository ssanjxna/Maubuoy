import ollama
import base64
import json
import re
from pathlib import Path
from PIL import Image
import io

MODEL_NAME = 'gemma4'
TEST_DIR = Path("data/coral_images/test")
MAX_IMAGE_SIZE = 512

test_images = sorted(TEST_DIR.glob("*.jpg"))[:10]

if not test_images:
    print("❌ ERROR: No .jpg files found in data/coral_images/test/")
    exit(1)

# Robust JSON extractor (handles markdown/code blocks)
def extract_json(text):
    text = re.sub(r'```(?:json)?\s*', '', text).strip()
    text = re.sub(r'\s*```', '', text).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r'\{.*\}', text, re.DOTALL)
        return json.loads(match.group()) if match else {}

# Extract base label from filename (e.g., "bleached1" -> "bleached")
def get_expected_label(filename):
    stem = filename.stem.lower()
    return re.sub(r'\d+$', '', stem)

print(f"🔍 Testing {MODEL_NAME} vision on {len(test_images)} images...")
print(f"⚙️  Resizing to {MAX_IMAGE_SIZE}x{MAX_IMAGE_SIZE} | Classes: Healthy, Bleached\n")

results = []
correct = 0
total = len(test_images)

def resize_image_b64(img_path):
    img = Image.open(img_path)
    img.thumbnail((MAX_IMAGE_SIZE, MAX_IMAGE_SIZE), Image.Resampling.LANCZOS)
    buffer = io.BytesIO()
    img.save(buffer, format="JPEG", quality=85)
    return base64.b64encode(buffer.getvalue()).decode()

for i, img_path in enumerate(test_images, 1):
    expected_label = get_expected_label(img_path)
    print(f"[{i}/{total}] {img_path.name} (Expected: {expected_label})")

    try:
        b64 = resize_image_b64(img_path)

        # Optimized prompt for 2-class validation
        prompt = f"""<image>{b64}</image>
        You are a marine biologist analyzing coral health.

        VISUAL CUES:
        - HEALTHY: Vibrant colors (brown, green, purple), visible polyps, diverse fish life
        - BLEACHED: White/pale skeleton, loss of color, ghostly appearance

        Analyze this image carefully. Choose ONE: ["healthy", "bleached"]
        Return ONLY JSON: {{"label": str, "confidence": float}}
        No markdown. Be objective - do not assume bleaching unless clearly visible."""

        resp = ollama.chat(model=MODEL_NAME, messages=[{
            'role': 'user',
            'content': prompt
        }])

        parsed = extract_json(resp['message']['content'])
        predicted_label = parsed.get("label", "").lower().strip()
        confidence = parsed.get("confidence", 0.0)

        is_correct = expected_label == predicted_label
        if is_correct: correct += 1

        print(f"   {'✅' if is_correct else '❌'} Predicted: {predicted_label} | Conf: {confidence:.2f}")
        results.append({"file": img_path.name, "expected": expected_label, "predicted": predicted_label, "confidence": confidence, "correct": is_correct})

    except Exception as e:
        print(f"   ⚠️ ERROR: {e}")
        results.append({"file": img_path.name, "error": str(e)})

print("\n" + "="*50)
accuracy = (correct / total) * 100 if total > 0 else 0
print(f"📊 FINAL RESULT: {correct}/{total} correct ({accuracy:.0f}%)")

if accuracy >= 80:
    print("✅ VISION VALIDATED - Gemma 4 can handle classification")
elif accuracy >= 60:
    print("⚠️ MARGINAL - Add visual RAG or use EfficientNetB0")
else:
    print(" VISION INSUFFICIENT - Proceed with EfficientNetB0 pipeline")