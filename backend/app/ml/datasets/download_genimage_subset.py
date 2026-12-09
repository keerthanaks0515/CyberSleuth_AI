"""
CyberSleuth AI - Automated GenImage Subset Downloader & Stager
Downloads a manageable real-world benchmark subset from NeurIPS GenImage (via Hugging Face Tiny-GenImage),
extracts authentic Real (ImageNet) and AI-generated image pairs, and stages them into:
data/genimage_subset/train, val, test with SHA-256 deduplication.
"""

import os
import io
import hashlib
import requests
import pyarrow.parquet as pq
import pandas as pd
from PIL import Image
from tqdm import tqdm
from typing import Set

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
TARGET_ROOT = os.path.join(BASE_DIR, "data", "genimage_subset")
PARQUET_URL = "https://huggingface.co/datasets/TheKernel01/Tiny-GenImage/resolve/main/data/train-00000-of-00014.parquet"
TEMP_PARQUET = os.path.join(BASE_DIR, "data", "temp_chunk.parquet")

def download_file(url: str, dest_path: str):
    """Downloads a remote file with streaming progress bar."""
    print(f"[*] Downloading GenImage benchmark chunk (455 MB)...")
    print(f"    Source: {url}")
    print(f"    Destination: {dest_path}")
    
    response = requests.get(url, stream=True, timeout=60)
    response.raise_for_status()
    total_size = int(response.headers.get("content-length", 0))

    with open(dest_path, "wb") as f, tqdm(
        total=total_size, unit="B", unit_scale=True, desc="Downloading"
    ) as bar:
        for chunk in response.iter_content(chunk_size=1024 * 1024):
            if chunk:
                f.write(chunk)
                bar.update(len(chunk))
    print(f"[+] Download complete: {dest_path}")

def extract_and_stage_subset(
    parquet_path: str,
    target_real_count: int = 500,
    target_ai_count: int = 500
):
    """
    Reads the parquet file, extracts authentic and AI images, performs SHA-256 deduplication,
    and splits them into 70% Train, 15% Validation, and 15% Isolated Test.
    """
    print(f"\n[*] Reading Parquet archive: {parquet_path}")
    table = pq.read_table(parquet_path)
    df = table.to_pandas()
    print(f"[+] Loaded {len(df)} rows from parquet chunk.")
    print(f"    Columns found: {list(df.columns)}")

    # Detect image column and label column
    label_col = "label" if "label" in df.columns else "target"
    img_col = "image" if "image" in df.columns else "img"

    # Separate candidates
    real_candidates = df[df[label_col] == 0]
    ai_candidates = df[df[label_col] == 1]
    print(f"    Available in chunk -> Real: {len(real_candidates)}, AI: {len(ai_candidates)}")

    limit_real = min(target_real_count, len(real_candidates))
    limit_ai = min(target_ai_count, len(ai_candidates))
    target_per_class = min(limit_real, limit_ai)

    print(f"[*] Curating balanced subset: {target_per_class} Real + {target_per_class} AI images.")

    # Calculate 70% / 15% / 15% split boundaries
    train_n = int(target_per_class * 0.70)
    val_n = int(target_per_class * 0.15)
    test_n = target_per_class - train_n - val_n

    print(f"    Split breakdown per class: Train={train_n}, Val={val_n}, Test={test_n}")

    seen_hashes: Set[str] = set()

    for cls_name, cls_label, candidates in [
        ("0_real", 0, real_candidates),
        ("1_ai", 1, ai_candidates)
    ]:
        saved_count = 0
        pbar = tqdm(total=target_per_class, desc=f"Staging {cls_name}")

        for _, row in candidates.iterrows():
            if saved_count >= target_per_class:
                break

            # Extract raw image bytes
            img_data = row[img_col]
            if isinstance(img_data, dict) and "bytes" in img_data:
                raw_bytes = img_data["bytes"]
            elif isinstance(img_data, bytes):
                raw_bytes = img_data
            else:
                continue

            # Verify image integrity with Pillow
            try:
                img = Image.open(io.BytesIO(raw_bytes))
                img = img.convert("RGB")
            except Exception:
                continue

            # Compute SHA-256 for strict zero-leakage deduplication
            img_hash = hashlib.sha256(raw_bytes).hexdigest()
            if img_hash in seen_hashes:
                continue
            seen_hashes.add(img_hash)

            # Assign split partition
            if saved_count < train_n:
                split = "train"
            elif saved_count < (train_n + val_n):
                split = "val"
            else:
                split = "test"

            save_dir = os.path.join(TARGET_ROOT, split, cls_name)
            os.makedirs(save_dir, exist_ok=True)
            save_path = os.path.join(save_dir, f"{split}_{cls_name}_{saved_count:04d}_{img_hash[:8]}.jpg")
            img.save(save_path, "JPEG", quality=95)

            saved_count += 1
            pbar.update(1)

        pbar.close()

    print(f"\n[+] Successfully staged balanced dataset into: {TARGET_ROOT}")

def main():
    os.makedirs(os.path.join(BASE_DIR, "data"), exist_ok=True)
    
    if not os.path.exists(TEMP_PARQUET):
        download_file(PARQUET_URL, TEMP_PARQUET)
    else:
        print(f"[*] Found existing parquet chunk at {TEMP_PARQUET}")

    try:
        # Extract 500 Real + 500 AI = 1,000 balanced benchmark images
        extract_and_stage_subset(TEMP_PARQUET, target_real_count=500, target_ai_count=500)
    finally:
        # Clean up temporary 455MB parquet to conserve disk space
        if os.path.exists(TEMP_PARQUET):
            print(f"[*] Cleaning up temporary archive {TEMP_PARQUET}...")
            os.remove(TEMP_PARQUET)
            print("[+] Clean-up complete.")

if __name__ == "__main__":
    main()
