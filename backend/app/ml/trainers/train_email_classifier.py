"""
CyberSleuth AI - Phishing Email ML Pipeline & Model Comparison Trainer
Trains multiple classification algorithms using TF-IDF and benchmarks performance.
"""

import os
import json
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
DATA_PATH = os.path.join(BASE_DIR, "data", "email_dataset.csv")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
os.makedirs(MODELS_DIR, exist_ok=True)

def train_and_evaluate_email_models():
    print(f"[*] Loading dataset from: {DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    X = df["text"]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.3, random_state=42, stratify=y
    )

    algorithms = {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.1),
        "Logistic Regression": LogisticRegression(C=1.0, max_iter=200, random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=50, random_state=42)
    }

    metrics_comparison = {}
    best_f1 = -1.0
    best_pipeline = None
    best_model_name = ""

    for name, clf in algorithms.items():
        print(f"[*] Training: {name}...")
        pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=1500, stop_words="english")),
            ("classifier", clf)
        ])

        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)
        
        # Calculate evaluation probabilities for ROC-AUC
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

        if f1 > best_f1:
            best_f1 = f1
            best_pipeline = pipeline
            best_model_name = name

    # Persist the champion model pipeline
    model_save_path = os.path.join(MODELS_DIR, "email_classifier.joblib")
    joblib.dump(best_pipeline, model_save_path)
    print(f"\n[+] Saved best model ({best_model_name}) to: {model_save_path}")

    # Persist metrics comparison for frontend dashboard display
    metrics_save_path = os.path.join(MODELS_DIR, "email_model_metrics.json")
    with open(metrics_save_path, "w") as f:
        json.dump({
            "champion_model": best_model_name,
            "algorithms": metrics_comparison
        }, f, indent=2)
    print(f"[+] Saved model comparison metrics to: {metrics_save_path}")

    return best_model_name, metrics_comparison

if __name__ == "__main__":
    train_and_evaluate_email_models()
