"""
CyberSleuth AI - Fine-Tuned EfficientNet-B0 Image Classifier
Fine-tunes top convolutional stages (Layers 7 & 8) + Classifier Head.
Uses aspect-ratio preserving transforms (Resize 256 + CenterCrop 224)
to eliminate false positives on real images and improve AI detection accuracy.
"""

import os
import json
import time
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix
import numpy as np

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
DATA_ROOT = os.path.join(BASE_DIR, "data", "genimage_subset")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

torch.manual_seed(42)
np.random.seed(42)

BATCH_SIZE = 16
NUM_EPOCHS = 5
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def get_transforms():
    imagenet_mean = [0.485, 0.456, 0.406]
    imagenet_std = [0.229, 0.224, 0.225]

    train_transform = transforms.Compose([
        transforms.Resize(256),
        transforms.RandomCrop(224),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.ColorJitter(brightness=0.05, contrast=0.05),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std)
    ])

    eval_transform = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std)
    ])

    return train_transform, eval_transform

def build_finetune_model():
    weights = EfficientNet_B0_Weights.DEFAULT
    model = efficientnet_b0(weights=weights)

    # Freeze lower layers (0 to 6) to keep fundamental edge/texture filters
    for layer in model.features[:7]:
        for param in layer.parameters():
            param.requires_grad = False

    # Unfreeze top feature layers (7 and 8) to learn generative forensic artifacts
    for layer in model.features[7:]:
        for param in layer.parameters():
            param.requires_grad = True

    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.3, inplace=True),
        nn.Linear(in_features, 2)
    )

    return model.to(DEVICE)

def evaluate(model, dataloader, criterion):
    model.eval()
    running_loss = 0.0
    all_preds, all_labels, all_probas = [], [], []

    with torch.no_grad():
        for inputs, labels in dataloader:
            inputs = inputs.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(inputs)
            loss = criterion(outputs, labels)
            running_loss += loss.item() * inputs.size(0)

            probas = torch.softmax(outputs, dim=1)[:, 1]
            preds = torch.argmax(outputs, dim=1)

            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
            all_probas.extend(probas.cpu().numpy())

    total = len(dataloader.dataset)
    epoch_loss = running_loss / total
    epoch_acc = accuracy_score(all_labels, all_preds)

    return epoch_loss, epoch_acc, all_labels, all_preds, all_probas

def run_training():
    print(f"[*] Starting Fine-Tuning Pipeline on Device: {DEVICE}")
    train_trans, eval_trans = get_transforms()

    train_dataset = datasets.ImageFolder(os.path.join(DATA_ROOT, "train"), transform=train_trans)
    val_dataset = datasets.ImageFolder(os.path.join(DATA_ROOT, "val"), transform=eval_trans)
    test_dataset = datasets.ImageFolder(os.path.join(DATA_ROOT, "test"), transform=eval_trans)

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

    model = build_finetune_model()
    criterion = nn.CrossEntropyLoss()

    # Differential learning rate: lower for backbone, higher for head
    backbone_params = [p for layer in model.features[7:] for p in layer.parameters() if p.requires_grad]
    head_params = list(model.classifier.parameters())
    optimizer = torch.optim.AdamW([
        {"params": backbone_params, "lr": 1e-4, "weight_decay": 1e-4},
        {"params": head_params, "lr": 1e-3, "weight_decay": 1e-4}
    ])
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=NUM_EPOCHS)

    best_val_loss = float("inf")
    best_weights_path = os.path.join(MODELS_DIR, "efficientnet_ai_image.pt")
    history = []

    print(f"[*] Fine-tuning {sum(p.numel() for p in model.parameters() if p.requires_grad)} parameters...")
    start_time = time.time()

    for epoch in range(1, NUM_EPOCHS + 1):
        epoch_start = time.time()
        model.train()
        train_loss, correct, total = 0.0, 0, 0

        for inputs, labels in train_loader:
            inputs, labels = inputs.to(DEVICE), labels.to(DEVICE)
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            train_loss += loss.item() * inputs.size(0)
            preds = torch.argmax(outputs, dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)

        scheduler.step()
        train_acc = correct / total
        train_epoch_loss = train_loss / total

        val_loss, val_acc, _, _, _ = evaluate(model, val_loader, criterion)
        elapsed = time.time() - epoch_start

        history.append({
            "epoch": epoch,
            "train_loss": round(train_epoch_loss, 4),
            "train_acc": round(train_acc, 4),
            "val_loss": round(val_loss, 4),
            "val_acc": round(val_acc, 4)
        })

        print(f"Epoch [{epoch}/{NUM_EPOCHS}] ({elapsed:.1f}s) | Train Loss: {train_epoch_loss:.4f} Acc: {train_acc*100:.1f}% | Val Loss: {val_loss:.4f} Acc: {val_acc*100:.1f}%")

        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save(model.state_dict(), best_weights_path)
            print(f"    -> Saved improved checkpoint (val_loss: {val_loss:.4f})")

    total_duration = round(time.time() - start_time, 1)
    print(f"\n[+] Fine-tuning completed in {total_duration}s. Evaluating on isolated test set...")

    # Load best weights
    model.load_state_dict(torch.load(best_weights_path, map_location=DEVICE))
    test_loss, test_acc, y_true, y_pred, y_probas = evaluate(model, test_loader, criterion)

    prec = precision_score(y_true, y_pred, zero_division=0)
    rec = recall_score(y_true, y_pred, zero_division=0)
    f1 = f1_score(y_true, y_pred, zero_division=0)
    roc_auc = roc_auc_score(y_true, y_probas)
    cm = confusion_matrix(y_true, y_pred).tolist()

    metrics = {
        "model_architecture": "EfficientNet-B0 (Fine-Tuned Top Layers)",
        "pretrained_backbone": "ImageNet-1K with Layers 7 & 8 Unfrozen",
        "classification_head": "Dropout(0.3) -> Linear(1280, 2)",
        "dataset": "NeurIPS GenImage Benchmark (Stable Diffusion & ImageNet)",
        "total_images": 1000,
        "splits": {"train": 700, "val": 150, "test": 150},
        "training_duration_seconds": total_duration,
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

    metrics_path = os.path.join(MODELS_DIR, "image_model_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)

    print("\n" + "=" * 60)
    print(f"TEST ACCURACY:  {test_acc * 100:.2f}%")
    print(f"TEST PRECISION: {prec * 100:.2f}%")
    print(f"TEST RECALL:    {rec * 100:.2f}%")
    print(f"TEST F1-SCORE:  {f1 * 100:.2f}%")
    print(f"TEST ROC-AUC:   {roc_auc:.4f}")
    print(f"CONFUSION MATRIX (TN, FP / FN, TP):\n{np.array(cm)}")
    print("=" * 60)

if __name__ == "__main__":
    run_training()
