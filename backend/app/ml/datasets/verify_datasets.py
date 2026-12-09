"""
CyberSleuth AI - Dataset Hygiene & Statistical Verification Suite
Validates schema integrity, class balance, and summary statistics across all benchmark datasets.
"""

import os
import pandas as pd

DATA_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "data"))

def verify_dataset(file_name: str, label_col: str = "label"):
    path = os.path.join(DATA_DIR, file_name)
    print(f"\n==========================================")
    print(f"Dataset Audit: {file_name}")
    print(f"Path: {path}")
    print(f"==========================================")
    
    if not os.path.exists(path):
        print(f"[!] ERROR: File not found: {path}")
        return False
        
    df = pd.read_csv(path)
    print(f"• Total Rows: {len(df)}")
    print(f"• Total Columns: {len(df.columns)} ({list(df.columns)})")
    
    # Missing values check
    missing = df.isnull().sum().sum()
    print(f"• Missing Values: {missing} {'(CLEAN)' if missing == 0 else '(WARNING: Contains NaNs)'}")
    
    # Class distribution
    if label_col in df.columns:
        counts = df[label_col].value_counts().to_dict()
        pct = (df[label_col].value_counts(normalize=True) * 100).to_dict()
        print(f"• Class Distribution:")
        print(f"   - Class 0 (Benign/Safe):    {counts.get(0, 0)} ({pct.get(0, 0):.1f}%)")
        print(f"   - Class 1 (Threat/Phish):   {counts.get(1, 0)} ({pct.get(1, 0):.1f}%)")
        
        is_balanced = abs(counts.get(0, 0) - counts.get(1, 0)) <= 2
        print(f"• Balance Check: {'BALANCED' if is_balanced else 'IMBALANCED'}")
    
    return True

if __name__ == "__main__":
    verify_dataset("email_dataset.csv")
    verify_dataset("url_dataset.csv")
    verify_dataset("file_features_dataset.csv")
