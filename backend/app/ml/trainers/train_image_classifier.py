"""
CyberSleuth AI - EfficientNet-B0 Binary Image Classification Pipeline
Trains a transfer learning model on real-world GenImage benchmark data:
Class 0 = REAL (ImageNet)
Class 1 = AI_GENERATED (Diffusion / Generative Models)
Evaluates on an isolated test set and saves weights + metrics.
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

# Set random seed for reproducibility
torch.manual_seed(42)
np.random.seed(42)

# Training Hyperparameters
BATCH_SIZE = 16
NUM_EPOCHS = 5
LEARNING_RATE = 1e-3
WEIGHT_DECAY = 1e-4
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

def get_data_transforms():
    """
    Constructs PyTorch transforms.
    Augmentation is applied STRICTLY to the training split to avoid data leakage.
    """
    imagenet_mean = [0.485, 0.456, 0.406]
    imagenet_std = [0.229, 0.224, 0.225]

    train_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=10),
        transforms.ColorJitter(brightness=0.1, contrast=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std)
    ])

    val_test_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std)
    ])

    return train_transform, val_test_transform

def build_efficientnet_model():
    """Builds EfficientNet-B0 with frozen convolutional backbone and 2-class head."""
    weights = EfficientNet_B0_Weights.DEFAULT
    model = efficientnet_b0(weights=weights)

    # Freeze feature extractor layers
    for param in model.features.parameters():
        param.requires_grad = False

    # Replace classifier head for binary classification (0: Real, 1: AI)
    in_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.3, inplace=True),
        nn.Linear(in_features, 2)
    )

    return model.to(DEVICE)

def evaluate(model, dataloader, criterion):
    """Evaluates loss, accuracy, and collected probabilities."""
    model.eval()
    running_loss = 0.0
    all_preds = []
    all_labels = []
    all_probas = []

    with torch.no_grad():
        for inputs, labels in dataloader:
            inputs = inputs.to(DEVICE)
            labels = labels.to(DEVICE)

            outputs = model(inputs)
            loss = criterion(outputs, labels)
            running_loss += loss.item() * inputs.size(0)

            probas = torch.softmax(outputs, dim=1)[:, 1] # Probability of Class 1 (AI)
            preds = torch.argmax(outputs, dim=1)

            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
            all_probas.extend(probas.cpu().numpy())

    total = len(dataloader.dataset)
    epoch_loss = running_loss / total
    epoch_acc = accuracy_score(all_labels, all_preds)

    return epoch_loss, epoch_acc, all_labels, all_preds, all_probas

def train_pipeline():
    print(f"[*] Initializing EfficientNet-B0 Training Pipeline on Device: {DEVICE}")
    train_trans, val_test_trans = get_data_transforms()

    train_path = os.path.join(DATA_ROOT, "train")
    val_path = os.path.join(DATA_ROOT, "val")
    test_path = os.path.join(DATA_ROOT, "test")

    print(f"[*] Loading datasets from: {DATA_ROOT}")
    train_dataset = datasets.ImageFolder(train_path, transform=train_trans)
    val_dataset = datasets.ImageFolder(val_path, transform=val_test_trans)
    test_dataset = datasets.ImageFolder(test_path, transform=val_test_trans)

    print(f"    • Train images:      {len(train_dataset)} ({train_dataset.class_to_idx})")
    print(f"    • Validation images: {len(val_dataset)} ({val_dataset.class_to_idx})")
    print(f"    • Test images:       {len(test_dataset)} ({test_dataset.class_to_idx})")

    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

    model = build_efficientnet_model()
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.AdamW(model.classifier.parameters(), lr=LEARNING_RATE, weight_decay=WEIGHT_DECAY)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=NUM_EPOCHS)

    best_val_loss = float("inf")
    best_weights_path = os.path.join(MODELS_DIR, "efficientnet_ai_image.pt")
    training_history = []

    print("\n" + "=" * 60)
    print("Beginning Transfer Learning (5 Epochs)")
    print("=" * 60)

    start_time = time.time()

    for epoch in range(1, NUM_EPOCHS + 1):
        epoch_start = time.time()
        model.train()
        train_loss = 0.0
        correct = 0

        for inputs, labels in train_loader:
            inputs = inputs.to(DEVICE)
            labels = labels.to(DEVICE)

            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            train_loss += loss.item() * inputs.size(0)
            preds = torch.argmax(outputs, dim=1)
            correct += torch.sum(preds == labels.data).item()

        scheduler.step()

        train_loss = train_loss / len(train_dataset)
        train_acc = correct / len(train_dataset)

        # Validation evaluation
        val_loss, val_acc, _, _, _ = evaluate(model, val_loader, criterion)
        epoch_duration = round(time.time() - epoch_start, 1)

        print(f"Epoch {epoch}/{NUM_EPOCHS} ({epoch_duration}s) | "
              f"Train Loss: {train_loss:.4f}, Train Acc: {train_acc:.4f} | "
              f"Val Loss: {val_loss:.4f}, Val Acc: {val_acc:.4f}")

        training_history.append({
            "epoch": epoch,
            "train_loss": round(train_loss, 4),
            "train_acc": round(train_acc, 4),
            "val_loss": round(val_loss, 4),
            "val_acc": round(val_acc, 4)
        })

        # Save best model checkpoint based on validation loss
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save(model.state_dict(), best_weights_path)
            print(f"  [+] Validation loss improved. Checkpoint saved to: {best_weights_path}")

    total_training_time = round(time.time() - start_time, 1)
    print("=" * 60)
    print(f"[+] Training finished in {total_training_time} seconds.")

    # -------------------------------------------------------------
    # Independent Test Set Evaluation (150 completely unseen images)
    # -------------------------------------------------------------
    print("\n[*] Loading best checkpoint for Independent Test Set Evaluation...")
    model.load_state_dict(torch.load(best_weights_path, map_location=DEVICE))

    test_loss, test_acc, test_labels, test_preds, test_probas = evaluate(model, test_loader, criterion)
    
    test_prec = float(precision_score(test_labels, test_preds, zero_division=0))
    test_rec = float(recall_score(test_labels, test_preds, zero_division=0))
    test_f1 = float(f1_score(test_labels, test_preds, zero_division=0))
    test_roc_auc = float(roc_auc_score(test_labels, test_probas))
    cm = confusion_matrix(test_labels, test_preds).tolist()

    print("\n" + "=" * 60)
    print("Independent Test Set Performance (Isolated Unseen Data)")
    print("=" * 60)
    print(f"• Test Accuracy:  {test_acc * 100:.2f}%")
    print(f"• Test Precision: {test_prec * 100:.2f}%")
    print(f"• Test Recall:    {test_rec * 100:.2f}%")
    print(f"• Test F1-Score:  {test_f1:.4f}")
    print(f"• Test ROC-AUC:   {test_roc_auc:.4f}")
    print(f"• Confusion Matrix:")
    print(f"    [[True Negative (Real): {cm[0][0]}, False Positive (Real classified as AI): {cm[0][1]}],")
    print(f"     [False Negative (AI classified as Real): {cm[1][0]}, True Positive (AI): {cm[1][1]}]]")
    print("=" * 60)

    # Persist metrics to JSON
    metrics_path = os.path.join(MODELS_DIR, "image_model_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump({
            "model_architecture": "EfficientNet-B0 (Transfer Learning)",
            "pretrained_backbone": "ImageNet-1K (Frozen)",
            "classification_head": "Dropout(0.3) -> Linear(1280, 2)",
            "dataset": "NeurIPS GenImage Benchmark (Stable Diffusion & ImageNet)",
            "total_images": 1000,
            "splits": {"train": 700, "val": 150, "test": 150},
            "training_duration_seconds": total_training_time,
            "test_evaluation": {
                "accuracy": round(test_acc, 4),
                "precision": round(test_prec, 4),
                "recall": round(test_rec, 4),
                "f1_score": round(test_f1, 4),
                "roc_auc": round(test_roc_auc, 4),
                "confusion_matrix": cm
            },
            "training_history": training_history
        }, f, indent=2)

    print(f"\n[+] Saved detailed evaluation metrics to: {metrics_path}")
    return test_acc, test_f1

if __name__ == "__main__":
    train_pipeline()
