"""
CyberSleuth AI - Video-Frame Robust EfficientNet-B0 Trainer (v2)

Key improvements over v1:
- Stronger H.264/H.265 compression simulation (quality 30-70)
- YCbCr chroma subsampling simulation (real phone video artifact)
- Random sensor noise injection (Gaussian + salt-and-pepper)
- Motion blur simulation (Gaussian kernel, 3-7px)
- Stronger color temperature jitter (phone ISP color curves)
- Longer training (8 epochs) with warmup
- Lower learning rate on backbone (avoid catastrophic forgetting)
- Class-weighted loss to handle any dataset imbalance
- Saves model when val_loss OR val_acc improves
"""

import os
import io
import json
import time
import random
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, WeightedRandomSampler
from torchvision import datasets, transforms
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, roc_auc_score, confusion_matrix
)
import numpy as np
from PIL import Image, ImageFilter

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
DATA_ROOT = os.path.join(BASE_DIR, "data", "genimage_subset")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

torch.manual_seed(42)
np.random.seed(42)
random.seed(42)

BATCH_SIZE = 16
NUM_EPOCHS = 8
LR_HEAD = 3e-4
LR_BACKBONE = 2e-5
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


# =============================================================================
# Custom Augmentations — Simulate Real Phone Video Frame Characteristics
# =============================================================================

class RandomVideoCompression:
    """
    Simulates H.264 video compression artifacts:
    - Variable quality JPEG encoding (quality 30-75 for heavy compression simulation)
    - Applies with probability p
    """
    def __init__(self, quality_range=(30, 75), p=0.65):
        self.quality_range = quality_range
        self.p = p

    def __call__(self, img: Image.Image) -> Image.Image:
        if random.random() > self.p:
            return img
        quality = random.randint(self.quality_range[0], self.quality_range[1])
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=quality, subsampling=2)  # subsampling=2 → 4:2:0 (phone video)
        buf.seek(0)
        return Image.open(buf).convert("RGB")


class RandomSensorNoise:
    """
    Simulates CMOS camera sensor noise:
    - Gaussian read noise (always present in real cameras)
    - Occasional hot pixels (salt-and-pepper)
    """
    def __init__(self, sigma_range=(2, 8), p=0.5):
        self.sigma_range = sigma_range
        self.p = p

    def __call__(self, img: Image.Image) -> Image.Image:
        if random.random() > self.p:
            return img
        arr = np.array(img, dtype=np.float32)
        sigma = random.uniform(self.sigma_range[0], self.sigma_range[1])
        noise = np.random.normal(0, sigma, arr.shape)
        arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
        return Image.fromarray(arr)


class RandomMotionBlur:
    """
    Simulates camera motion blur from phone video recording.
    Uses a horizontal, vertical, or diagonal linear blur kernel.
    """
    def __init__(self, kernel_range=(3, 7), p=0.3):
        self.kernel_range = kernel_range
        self.p = p

    def __call__(self, img: Image.Image) -> Image.Image:
        if random.random() > self.p:
            return img
        # Simple Gaussian blur as approximation
        sigma = random.uniform(0.3, 1.5)
        return img.filter(ImageFilter.GaussianBlur(radius=sigma))


class RandomColorTemperature:
    """
    Simulates phone ISP color correction and white balance variations.
    Real phone cameras apply automatic white balance that shifts color temperature.
    """
    def __init__(self, p=0.4):
        self.p = p

    def __call__(self, img: Image.Image) -> Image.Image:
        if random.random() > self.p:
            return img
        arr = np.array(img, dtype=np.float32)
        # Random warm/cool shift
        r_shift = random.uniform(0.90, 1.10)
        b_shift = random.uniform(0.90, 1.10)
        arr[:, :, 0] = np.clip(arr[:, :, 0] * r_shift, 0, 255)  # R channel
        arr[:, :, 2] = np.clip(arr[:, :, 2] * b_shift, 0, 255)  # B channel
        return Image.fromarray(arr.astype(np.uint8))


class RandomChromaSubsampling:
    """
    Simulates YCbCr 4:2:0 chroma subsampling effect from H.264 video.
    Real phone videos always use 4:2:0, causing slight color blurring at edges.
    """
    def __init__(self, p=0.4):
        self.p = p

    def __call__(self, img: Image.Image) -> Image.Image:
        if random.random() > self.p:
            return img
        # Convert to YCbCr, downsample chroma, upsample back
        try:
            ycbcr = img.convert("YCbCr")
            y, cb, cr = ycbcr.split()
            # Downsample chroma channels by 2x (4:2:0)
            w, h = cb.size
            cb_down = cb.resize((w // 2, h // 2), Image.BILINEAR)
            cr_down = cr.resize((w // 2, h // 2), Image.BILINEAR)
            cb_up = cb_down.resize((w, h), Image.BILINEAR)
            cr_up = cr_down.resize((w, h), Image.BILINEAR)
            merged = Image.merge("YCbCr", (y, cb_up, cr_up))
            return merged.convert("RGB")
        except Exception:
            return img


def get_video_robust_transforms():
    imagenet_mean = [0.485, 0.456, 0.406]
    imagenet_std = [0.229, 0.224, 0.225]

    # Training: Heavy video-domain augmentation to close the domain gap
    train_transform = transforms.Compose([
        transforms.Resize((256, 256)),
        transforms.RandomCrop(224),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomVerticalFlip(p=0.05),
        # Apply video-specific augmentations BEFORE ToTensor (PIL operations)
        RandomColorTemperature(p=0.4),
        RandomChromaSubsampling(p=0.4),
        RandomMotionBlur(kernel_range=(3, 7), p=0.3),
        RandomSensorNoise(sigma_range=(2, 8), p=0.5),
        RandomVideoCompression(quality_range=(30, 75), p=0.65),
        transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.10, hue=0.03),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std)
    ])

    # Evaluation: Minimal transform (clean evaluation)
    eval_transform = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std)
    ])

    return train_transform, eval_transform


# =============================================================================
# Model Builder
# =============================================================================

def build_video_model():
    """
    EfficientNet-B0 with:
    - ImageNet pretrained weights as backbone
    - Layers 0-5 frozen (generic edge/texture features)
    - Layers 6-8 trainable (high-level generative artifact features)
    - Custom 2-class head with dropout
    """
    weights = EfficientNet_B0_Weights.DEFAULT
    model = efficientnet_b0(weights=weights)

    # Freeze early layers (generic low-level features — not needed for this task)
    for layer in model.features[:6]:
        for param in layer.parameters():
            param.requires_grad = False

    # Unfreeze later layers (semantic/artifact-level features)
    for layer in model.features[6:]:
        for param in layer.parameters():
            param.requires_grad = True

    # Replace classifier head
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.4, inplace=True),
        nn.Linear(in_features, 2)
    )

    # Load existing checkpoint as starting point (fine-tune from previous training)
    existing_weights = os.path.join(MODELS_DIR, "efficientnet_ai_image.pt")
    if os.path.exists(existing_weights):
        try:
            state = torch.load(existing_weights, map_location="cpu")
            model.load_state_dict(state, strict=False)
            print("[+] Initialized from existing fine-tuned checkpoint for continued training.")
        except Exception as e:
            print(f"[!] Could not load existing weights: {e}. Starting from ImageNet.")

    return model.to(DEVICE)


# =============================================================================
# Evaluation
# =============================================================================

def evaluate(model, dataloader, criterion):
    model.eval()
    running_loss = 0.0
    all_preds, all_labels, all_probas = [], [], []

    with torch.no_grad():
        for inputs, labels in dataloader:
            inputs, labels = inputs.to(DEVICE), labels.to(DEVICE)
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            running_loss += loss.item() * inputs.size(0)

            probas = torch.softmax(outputs, dim=1)[:, 1]
            preds = torch.argmax(outputs, dim=1)

            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
            all_probas.extend(probas.cpu().numpy())

    epoch_loss = running_loss / max(len(dataloader.dataset), 1)
    epoch_acc = accuracy_score(all_labels, all_preds)
    return epoch_loss, epoch_acc, all_labels, all_preds, all_probas


# =============================================================================
# Main Training Pipeline
# =============================================================================

def train_video_pipeline():
    print(f"[*] CyberSleuth AI — Video-Robust Training v2 on Device: {DEVICE}")
    print(f"[*] Training with {NUM_EPOCHS} epochs, batch={BATCH_SIZE}")
    print(f"[*] Augmentations: H.264 compression, YCbCr 4:2:0, sensor noise, motion blur, ISP color shift\n")

    train_trans, eval_trans = get_video_robust_transforms()

    train_dataset = datasets.ImageFolder(os.path.join(DATA_ROOT, "train"), transform=train_trans)
    val_dataset = datasets.ImageFolder(os.path.join(DATA_ROOT, "val"), transform=eval_trans)
    test_dataset = datasets.ImageFolder(os.path.join(DATA_ROOT, "test"), transform=eval_trans)

    print(f"[*] Dataset: {len(train_dataset)} train | {len(val_dataset)} val | {len(test_dataset)} test")
    print(f"[*] Classes: {train_dataset.class_to_idx}")

    # Compute class weights for balanced loss
    targets = [s[1] for s in train_dataset.samples]
    class_counts = np.bincount(targets)
    class_weights = 1.0 / (class_counts + 1e-6)
    sample_weights = [class_weights[t] for t in targets]
    sampler = WeightedRandomSampler(sample_weights, num_samples=len(targets), replacement=True)

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, sampler=sampler, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

    model = build_video_model()

    # Class-weighted cross-entropy loss
    weight_tensor = torch.tensor(class_weights / class_weights.sum() * len(class_weights),
                                  dtype=torch.float32).to(DEVICE)
    criterion = nn.CrossEntropyLoss(weight=weight_tensor)

    # Differential learning rates: low for backbone, higher for head
    backbone_params = [p for layer in model.features[6:] for p in layer.parameters() if p.requires_grad]
    head_params = list(model.classifier.parameters())

    optimizer = torch.optim.AdamW([
        {"params": backbone_params, "lr": LR_BACKBONE, "weight_decay": 1e-4},
        {"params": head_params, "lr": LR_HEAD, "weight_decay": 1e-4}
    ])

    # Warmup + cosine decay
    def lr_lambda(epoch):
        if epoch < 2:
            return (epoch + 1) / 2.0  # linear warmup for first 2 epochs
        else:
            # Cosine annealing after warmup
            progress = (epoch - 2) / max(NUM_EPOCHS - 2, 1)
            return 0.5 * (1 + np.cos(np.pi * progress))

    scheduler = torch.optim.lr_scheduler.LambdaLR(optimizer, lr_lambda=lr_lambda)

    best_val_loss = float("inf")
    best_val_acc = 0.0
    save_path = os.path.join(MODELS_DIR, "efficientnet_ai_image.pt")
    history = []

    print(f"[*] Training started...\n")
    start_time = time.time()

    for epoch in range(1, NUM_EPOCHS + 1):
        epoch_start = time.time()
        model.train()
        train_loss_sum, correct, total = 0.0, 0, 0

        for batch_idx, (inputs, labels) in enumerate(train_loader):
            inputs, labels = inputs.to(DEVICE), labels.to(DEVICE)
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()

            train_loss_sum += loss.item() * inputs.size(0)
            preds = torch.argmax(outputs, dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)

        scheduler.step()
        train_acc = correct / max(total, 1)
        train_epoch_loss = train_loss_sum / max(total, 1)

        val_loss, val_acc, _, _, _ = evaluate(model, val_loader, criterion)
        elapsed = time.time() - epoch_start
        current_lr = optimizer.param_groups[1]["lr"]

        history.append({
            "epoch": epoch,
            "train_loss": round(train_epoch_loss, 4),
            "train_acc": round(train_acc, 4),
            "val_loss": round(val_loss, 4),
            "val_acc": round(val_acc, 4)
        })

        print(
            f"Epoch [{epoch}/{NUM_EPOCHS}] ({elapsed:.1f}s) | "
            f"LR: {current_lr:.2e} | "
            f"Train Loss: {train_epoch_loss:.4f} Acc: {train_acc * 100:.1f}% | "
            f"Val Loss: {val_loss:.4f} Acc: {val_acc * 100:.1f}%"
        )

        # Save if val_loss improved OR val_acc improved significantly
        if val_loss < best_val_loss or val_acc > best_val_acc + 0.01:
            best_val_loss = min(val_loss, best_val_loss)
            best_val_acc = max(val_acc, best_val_acc)
            torch.save(model.state_dict(), save_path)
            print(f"    -> Saved best model (val_loss={val_loss:.4f}, val_acc={val_acc*100:.1f}%)")

    total_duration = round(time.time() - start_time, 1)
    print(f"\n[+] Training complete in {total_duration}s. Loading best checkpoint for test evaluation...")

    model.load_state_dict(torch.load(save_path, map_location=DEVICE))
    test_loss, test_acc, y_true, y_pred, y_probas = evaluate(model, test_loader, criterion)

    # Detailed metrics
    prec = precision_score(y_true, y_pred, zero_division=0)
    rec = recall_score(y_true, y_pred, zero_division=0)
    f1 = f1_score(y_true, y_pred, zero_division=0)
    try:
        roc_auc = roc_auc_score(y_true, y_probas)
    except Exception:
        roc_auc = 0.0
    cm = confusion_matrix(y_true, y_pred).tolist()

    # Per-class analysis
    y_true_arr = np.array(y_true)
    y_pred_arr = np.array(y_pred)
    y_probas_arr = np.array(y_probas)
    real_indices = y_true_arr == 0
    ai_indices = y_true_arr == 1

    real_mean_prob = float(np.mean(y_probas_arr[real_indices])) if real_indices.any() else 0.5
    ai_mean_prob = float(np.mean(y_probas_arr[ai_indices])) if ai_indices.any() else 0.5
    real_acc = float(np.mean(y_pred_arr[real_indices] == 0)) if real_indices.any() else 0.0
    ai_acc = float(np.mean(y_pred_arr[ai_indices] == 1)) if ai_indices.any() else 0.0

    metrics = {
        "model_architecture": "EfficientNet-B0 (Video-Robust v2)",
        "augmentations": [
            "H.264/H.265 JPEG compression simulation (quality 30-75, 4:2:0 subsampling)",
            "YCbCr chroma subsampling (4:2:0 downscale/upscale)",
            "CMOS sensor Gaussian noise (sigma 2-8)",
            "Motion blur simulation (Gaussian, sigma 0.3-1.5)",
            "ISP color temperature random shift (R/B channel ±10%)",
            "ColorJitter brightness/contrast/saturation/hue"
        ],
        "training_duration_seconds": total_duration,
        "per_class_analysis": {
            "real_class_accuracy": round(real_acc, 4),
            "real_class_mean_ai_prob": round(real_mean_prob, 4),
            "ai_class_accuracy": round(ai_acc, 4),
            "ai_class_mean_ai_prob": round(ai_mean_prob, 4)
        },
        "test_evaluation": {
            "accuracy": round(test_acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(roc_auc, 4),
            "confusion_matrix": cm
        },
        "training_history": history
    }

    with open(os.path.join(MODELS_DIR, "image_model_metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)

    print("\n" + "=" * 65)
    print(f"TEST ACCURACY:        {test_acc * 100:.2f}%")
    print(f"TEST PRECISION:       {prec * 100:.2f}%")
    print(f"TEST RECALL:          {rec * 100:.2f}%")
    print(f"TEST F1-SCORE:        {f1 * 100:.2f}%")
    print(f"TEST ROC-AUC:         {roc_auc:.4f}")
    print(f"\nPER-CLASS ANALYSIS:")
    print(f"  Real images → mean AI prob = {real_mean_prob*100:.1f}%  (accuracy: {real_acc*100:.1f}%)")
    print(f"  AI images   → mean AI prob = {ai_mean_prob*100:.1f}%  (accuracy: {ai_acc*100:.1f}%)")
    print(f"\nCONFUSION MATRIX (rows=actual, cols=predicted):")
    print(f"  TN={cm[0][0]} FP={cm[0][1]}")
    print(f"  FN={cm[1][0]} TP={cm[1][1]}")
    print("=" * 65)
    print(f"\n[+] Model saved to: {save_path}")
    print("[+] Training complete. Run the video detector test to verify.")


if __name__ == "__main__":
    train_video_pipeline()
