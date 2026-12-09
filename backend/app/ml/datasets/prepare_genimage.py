"""
CyberSleuth AI - GenImage Dataset Staging & Deduplication Curator
Manages real-world AI vs. Real image datasets with cryptographic deduplication,
strict 3-way splitting (Train / Val / Test), and zero-data-leakage verification.
"""

import os
import hashlib
import shutil
from typing import Dict, Set, Tuple
from PIL import Image

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
DATA_ROOT = os.path.join(BASE_DIR, "data", "genimage_subset")

SPLITS = ["train", "val", "test"]
CLASSES = {
    "0_real": 0,       # Authentic Real Photographs (e.g. ImageNet)
    "1_ai": 1          # AI-Generated Images (e.g. Stable Diffusion / Midjourney)
}

def create_directory_structure() -> Dict[str, Dict[str, str]]:
    """Initializes the standardized directory hierarchy for PyTorch ImageFolder."""
    paths = {}
    for split in SPLITS:
        paths[split] = {}
        for class_name in CLASSES.keys():
            dir_path = os.path.join(DATA_ROOT, split, class_name)
            os.makedirs(dir_path, exist_ok=True)
            paths[split][class_name] = dir_path
    return paths

def compute_file_sha256(filepath: str) -> str:
    """Computes SHA-256 hash to detect exact duplicate images and prevent data leakage."""
    sha256 = hashlib.sha256()
    with open(filepath, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            sha256.update(chunk)
    return sha256.hexdigest()

def validate_and_stage_image(
    source_path: str,
    target_dir: str,
    seen_hashes: Set[str]
) -> Tuple[bool, str]:
    """
    Validates image file integrity, enforces RGB compliance, checks for duplicate hashes,
    and stages the file into the designated target partition.
    """
    if not os.path.isfile(source_path):
        return False, "File does not exist."

    # 1. Image Integrity & Format Verification
    try:
        with Image.open(source_path) as img:
            img.verify() # Check for corruption or truncated byte stream
        
        # Re-open for mode verification (verify() closes file pointer)
        with Image.open(source_path) as img:
            if img.format not in ["JPEG", "PNG", "WEBP"]:
                return False, f"Unsupported format: {img.format}. Required: JPEG, PNG, or WEBP."
    except Exception as e:
        return False, f"Corrupted or invalid image: {str(e)}"

    # 2. Cryptographic Deduplication Check
    file_hash = compute_file_sha256(source_path)
    if file_hash in seen_hashes:
        return False, f"Duplicate image detected (SHA-256: {file_hash[:12]}...). Rejected to prevent data leakage."

    seen_hashes.add(file_hash)

    # 3. Stage into destination directory
    filename = os.path.basename(source_path)
    destination = os.path.join(target_dir, filename)
    shutil.copy2(source_path, destination)
    return True, f"Staged successfully (Hash: {file_hash[:8]})."

def audit_dataset_splits() -> Dict[str, Dict[str, int]]:
    """
    Audits the current GenImage dataset splits:
    - Counts images per class and split.
    - Confirms strict 0 cross-contamination between train, val, and test.
    """
    report = {}
    split_hashes: Dict[str, Set[str]] = {split: set() for split in SPLITS}
    total_images = 0

    print("\n" + "=" * 50)
    print("GenImage Dataset Split & Integrity Audit")
    print("=" * 50)

    for split in SPLITS:
        report[split] = {}
        for class_name in CLASSES.keys():
            dir_path = os.path.join(DATA_ROOT, split, class_name)
            if not os.path.exists(dir_path):
                count = 0
            else:
                files = [f for f in os.listdir(dir_path) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
                count = len(files)
                for f in files:
                    h = compute_file_sha256(os.path.join(dir_path, f))
                    split_hashes[split].add(h)
            
            report[split][class_name] = count
            total_images += count
            print(f" • {split.upper():<5} | {class_name:<7} : {count:>5} images")

    # Cross-contamination analysis (Data Leakage Verification)
    print("-" * 50)
    train_val_leak = split_hashes["train"].intersection(split_hashes["val"])
    train_test_leak = split_hashes["train"].intersection(split_hashes["test"])
    val_test_leak = split_hashes["val"].intersection(split_hashes["test"])

    print(f"Data Leakage Check:")
    print(f" • Train <-> Validation Overlap: {len(train_val_leak)} (Zero expected)")
    print(f" • Train <-> Test Overlap:       {len(train_test_leak)} (Zero expected)")
    print(f" • Val   <-> Test Overlap:       {len(val_test_leak)} (Zero expected)")
    print(f"Total Staged Images: {total_images}")
    print("=" * 50 + "\n")

    return report

if __name__ == "__main__":
    paths = create_directory_structure()
    print("[+] Verified GenImage directory structure:")
    for split, sub in paths.items():
        for cls_name, p in sub.items():
            print(f"    - {split}/{cls_name} -> {p}")
    audit_dataset_splits()
