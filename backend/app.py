from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
import base64
from io import BytesIO
from datetime import datetime

import torch
import timm
from PIL import Image

from torchvision import transforms
from torchvision.transforms.functional import to_tensor, to_pil_image
from torchvision.utils import draw_bounding_boxes
from torchvision.models.detection import fasterrcnn_resnet50_fpn, FasterRCNN
from torchvision.models.detection.backbone_utils import resnet_fpn_backbone

from ultralytics import YOLO

# ================== APP SETUP ==================
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend-backend communication

# Select GPU if available, else CPU
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using device: {device}")

# ================== PATH SETUP ==================
# Base directory of the backend (portable across OS)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

# ================== LOAD LABEL MAPPINGS ==================
# Load class index-to-label mappings
with open(os.path.join(MODEL_DIR, "ripeness.json")) as f:
    ripeness_labels = json.load(f)

with open(os.path.join(MODEL_DIR, "health.json")) as f:
    health_labels = json.load(f)

# ================== LOAD DETECTION MODELS ==================
print("Loading detection models...")

# Faster R-CNN with ResNet50 backbone
resnet_50 = fasterrcnn_resnet50_fpn(pretrained=False, num_classes=2)
resnet_50.load_state_dict(
    torch.load(os.path.join(MODEL_DIR, "faster_rcnn_resnet50.pth"), map_location=device)
)
resnet_50.eval().to(device)

# Faster R-CNN with ResNet18 backbone
backbone = resnet_fpn_backbone("resnet18", weights=None)
resnet_18 = FasterRCNN(backbone, num_classes=2)
ckpt = torch.load(os.path.join(MODEL_DIR, "faster_rcnn_resnet18.pth"), map_location=device)
resnet_18.load_state_dict(ckpt["model_state_dict"])
resnet_18.eval().to(device)

# YOLOv8s detector
yolov8s = YOLO(os.path.join(MODEL_DIR, "yolov8s_best.pt"))
yolov8s.to(device)

# ================== LOAD CLASSIFICATION MODELS ==================
print("Loading classification models...")

# Ripeness classification model (Swin-Tiny Transformer)
ripeness_model = timm.create_model(
    "swin_tiny_patch4_window7_224",
    pretrained=False,
    num_classes=len(ripeness_labels),
)
ripeness_ckpt = torch.load(
    os.path.join(MODEL_DIR, "swin_tiny_ripeness.pth"), map_location=device
)
ripeness_model.load_state_dict(ripeness_ckpt["model_state_dict"])
ripeness_model.eval().to(device)

# Health classification model (ConvNeXt)
health_model = timm.create_model(
    "convnext_tiny",
    pretrained=False,
    num_classes=len(health_labels),
)
health_model.load_state_dict(
    torch.load(os.path.join(MODEL_DIR, "convnext_tiny_health.pth"), map_location=device)
)
health_model.eval().to(device)

# ================== IMAGE TRANSFORMS ==================
# Transform used for ripeness and health classification
classifier_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

# ================== DETECTION FUNCTION ==================
def detect_boxes(model, model_name, image_tensor, image_pil, threshold):
    """Run object detection and return bounding boxes."""
    if model_name == "yolov8s":
        # YOLO expects PIL image directly
        results = model.predict(image_pil, conf=threshold, device=device, save=False)
        boxes = []
        for r in results:
            for b in r.boxes:
                boxes.append(b.xyxy[0])
        return torch.stack(boxes) if boxes else torch.empty((0, 4))
    else:
        # Faster R-CNN expects tensor input
        with torch.no_grad():
            preds = model(image_tensor)[0]
        return preds["boxes"][preds["scores"] > threshold]

# ================== API ENDPOINT ==================
@app.route("/process", methods=["POST"])
def process_images():
    try:
        # Read request parameters
        options = json.loads(request.form.get("options", "{}"))
        threshold = float(request.form.get("threshold", 25)) / 100
        model_name = request.form.get("model").lower()

        # Map model name to loaded model
        model_map = {
            "resnet_50": (resnet_50, "Faster R-CNN (ResNet50)"),
            "resnet_18": (resnet_18, "Faster R-CNN (ResNet18)"),
            "yolov8s": (yolov8s, "YOLOv8s"),
        }

        if model_name not in model_map:
            return jsonify({"error": "Invalid model selected"}), 400

        model, display_name = model_map[model_name]
        images = request.files.getlist("image_keys")

        if not images:
            return jsonify({"error": "No images uploaded"}), 400

        results = []

        for img in images:
            # Load uploaded image directly from memory
            image_pil = Image.open(BytesIO(img.read())).convert("RGB")
            image_tensor = to_tensor(image_pil).unsqueeze(0).to(device)

            # Detect mangoes
            boxes = detect_boxes(model, model_name, image_tensor, image_pil, threshold)
            mangoes = []

            for box in boxes:
                box = box.int()

                # Crop detected mango
                crop = to_pil_image(
                    image_tensor[0][:, box[1]:box[3], box[0]:box[2]]
                )
                input_tensor = classifier_transform(crop).unsqueeze(0).to(device)

                ripeness = health = "N/A"

                # Ripeness classification
                if options.get("ripeness"):
                    with torch.no_grad():
                        pred = ripeness_model(input_tensor)
                    ripeness = ripeness_labels[str(pred.argmax(1).item())]

                # Health classification
                if options.get("health"):
                    with torch.no_grad():
                        pred = health_model(input_tensor)
                    health = health_labels[str(pred.argmax(1).item())]

                mangoes.append({
                    "box": box.tolist(),
                    "ripeness": ripeness,
                    "health": health
                })

            # Draw bounding boxes if mangoes are detected
            annotated_img = image_tensor[0]
            if len(boxes) > 0:
                annotated_img = draw_bounding_boxes(
                    (annotated_img * 255).byte(),
                    boxes,
                    colors="purple",
                    width=2
                )

            # Convert annotated image to base64 for frontend
            buffer = BytesIO()
            to_pil_image(annotated_img).save(buffer, format="JPEG")
            encoded = base64.b64encode(buffer.getvalue()).decode()

            results.append({
                "filename": img.filename,
                "mangoes": mangoes,
                "annotated_image": encoded,
                "metadata": {
                    "totalMangoes": len(mangoes),
                    "modelUsed": display_name,
                    "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
            })

        return jsonify({"status": "success", "results": results})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ================== RUN SERVER ==================
if __name__ == "__main__":
    app.run(debug=True)
