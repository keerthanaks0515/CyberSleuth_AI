"""
CyberSleuth AI - Malicious URL Feature Extraction & Ensemble Classifier Trainer
Extracts 16 structural/lexical features and trains a voting ensemble model.
"""

import os
import re
import math
import json
import joblib
import pandas as pd
import numpy as np
from urllib.parse import urlparse
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
DATA_PATH = os.path.join(BASE_DIR, "data", "url_dataset.csv")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

HIGH_RISK_TLDS = {
    ".xyz", ".top", ".buzz", ".work", ".tk", ".ml", ".ga", ".cf", ".gq",
    ".cc", ".country", ".kim", ".cricket", ".party", ".science"
}

def calculate_shannon_entropy(data: str) -> float:
    if not data:
        return 0.0
    entropy = 0.0
    length = len(data)
    freq = {}
    for char in data:
        freq[char] = freq.get(char, 0) + 1
    for count in freq.values():
        p_x = count / length
        if p_x > 0:
            entropy += - p_x * math.log2(p_x)
    return round(entropy, 3)

def extract_url_features(url_str: str) -> list:
    """Extracts a 16-dimensional numeric feature vector from a raw URL."""
    url = url_str.strip()
    if not (url.startswith("http://") or url.startswith("https://")):
        parsed = urlparse("https://" + url)
        has_https = 0
    else:
        parsed = urlparse(url)
        has_https = 1 if url.startswith("https://") else 0

    domain = parsed.netloc or parsed.path.split("/")[0]
    if ":" in domain:
        domain = domain.split(":")[0]

    domain_lower = domain.lower()
    is_ip = 1 if bool(re.match(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", domain)) else 0

    url_len = len(url)
    dom_len = len(domain)
    num_digits = sum(c.isdigit() for c in url)
    digit_ratio = round(num_digits / max(1, url_len), 3)

    suspicious_tld = 1 if any(domain_lower.endswith(t) for t in HIGH_RISK_TLDS) else 0
    subdomains = len(domain.split(".")) if domain else 1

    return [
        url_len,
        dom_len,
        is_ip,
        url.count("."),
        url.count("-"),
        url.count("@"),
        url.count("?"),
        url.count("%"),
        url.count("="),
        url.count("/"),
        num_digits,
        digit_ratio,
        calculate_shannon_entropy(domain_lower),
        has_https,
        suspicious_tld,
        subdomains
    ]

FEATURE_NAMES = [
    "url_length", "domain_length", "is_ip_address", "count_dots", "count_hyphens",
    "count_at", "count_question", "count_percent", "count_equal", "count_slash",
    "count_digits", "digit_ratio", "domain_entropy", "has_https", "suspicious_tld", "subdomain_depth"
]

def train_and_evaluate_url_ensemble():
    print(f"[*] Loading URL dataset from: {DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    
    # Feature extraction matrix
    X_features = np.array([extract_url_features(u) for u in df["url"]])
    y = df["label"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X_features, y, test_size=0.3, random_state=42, stratify=y
    )

    rf_model = RandomForestClassifier(n_estimators=50, max_depth=6, random_state=42)
    lr_model = LogisticRegression(max_iter=300, random_state=42)

    # Hybrid Ensemble: Soft Voting Classifier
    ensemble_clf = VotingClassifier(
        estimators=[('rf', rf_model), ('lr', lr_model)],
        voting='soft'
    )

    models = {
        "Random Forest": rf_model,
        "Logistic Regression": lr_model,
        "Hybrid Voting Ensemble": ensemble_clf
    }

    metrics_comparison = {}
    best_pipeline = None
    best_f1 = -1.0
    best_name = ""

    for name, clf in models.items():
        print(f"[*] Training: {name}...")
        pipeline = Pipeline([
            ("scaler", StandardScaler()),
            ("classifier", clf)
        ])

        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)
        
        try:
            y_proba = pipeline.predict_proba(X_test)[:, 1]
            roc_auc = round(float(roc_auc_score(y_test, y_proba)), 4)
        except Exception:
            roc_auc = 0.0

        acc = round(float(accuracy_score(y_test, y_pred)), 4)
        prec = round(float(precision_score(y_test, y_pred, zero_division=0)), 4)
        rec = round(float(recall_score(y_test, y_pred, zero_division=0)), 4)
        f1 = round(float(f1_score(y_test, y_pred, zero_division=0)), 4)

        metrics_comparison[name] = {
            "accuracy": acc,
            "precision": prec,
            "recall": rec,
            "f1_score": f1,
            "roc_auc": roc_auc,
            "status": "Trained & Evaluated"
        }
        print(f"    --> {name}: Accuracy={acc}, Precision={prec}, Recall={rec}, F1={f1}, ROC-AUC={roc_auc}")

        if f1 >= best_f1:
            best_f1 = f1
            best_pipeline = pipeline
            best_name = name

    # Save champion ensemble pipeline
    save_path = os.path.join(MODELS_DIR, "url_ensemble.joblib")
    joblib.dump(best_pipeline, save_path)
    print(f"\n[+] Saved champion URL ensemble to: {save_path}")

    # Save metrics
    metrics_path = os.path.join(MODELS_DIR, "url_model_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump({
            "champion_model": best_name,
            "features": FEATURE_NAMES,
            "algorithms": metrics_comparison
        }, f, indent=2)
    print(f"[+] Saved URL model comparison metrics to: {metrics_path}")

    return best_name, metrics_comparison

if __name__ == "__main__":
    train_and_evaluate_url_ensemble()
