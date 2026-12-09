"""
================================================================================
CyberSleuth AI - Production Deepfake Audio Detection Training Pipeline
================================================================================
Architecture: Pre-trained WavLM / Wav2Vec2 + Attentive Statistics Pooling (ASP)
Task:         Binary Audio Anti-Spoofing (0 = Bonafide / Real, 1 = Spoofed / AI)
Loss:         Binary Cross Entropy with Logits (BCEWithLogitsLoss)
Optimizer:    AdamW with Differential Learning Rates + Cosine Warmup Schedule
Evaluation:   Equal Error Rate (EER) and Area Under ROC Curve (ROC-AUC)

Requirements:
    pip install torch torchaudio transformers scikit-learn scipy pandas numpy soundfile
================================================================================
"""

import os
import math
import random
import argparse
from typing import Dict, Any, Tuple, Optional, List

import numpy as np
import pandas as pd
import scipy.signal
from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import roc_curve, roc_auc_score

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import Dataset, DataLoader

# Optional imports with graceful fallbacks
try:
    from torch.cuda.amp import autocast, GradScaler
except ImportError:
    from torch.amp import autocast, GradScaler

try:
    import soundfile as sf
except ImportError:
    sf = None

try:
    import torchaudio
    import torchaudio.transforms as T
except ImportError:
    torchaudio = None
    T = None

try:
    from transformers import (
        AutoConfig,
        AutoModel,
        WavLMModel,
        Wav2Vec2Model,
        get_cosine_schedule_with_warmup
    )
except ImportError:
    AutoConfig = AutoModel = WavLMModel = Wav2Vec2Model = get_cosine_schedule_with_warmup = None

# Set deterministic random seeds
SEED = 42
random.seed(SEED)
np.random.seed(SEED)
torch.manual_seed(SEED)
if torch.cuda.is_available():
    torch.cuda.manual_seed_all(SEED)


# ==============================================================================
# 1. MODEL ARCHITECTURE: ATTENTIVE STATISTICS POOLING + BACKBONE
# ==============================================================================

class AttentiveStatisticsPooling(nn.Module):
    """
    Attentive Statistics Pooling (ASP) layer.
    Computes attention-weighted mean and attention-weighted standard deviation
    across temporal sequence frames, capturing both global context and fine-grained
    generative artifacts (e.g. vocoder buzzing, phase incoherence).
    """
    def __init__(self, in_features: int, bottleneck_dim: int = 128):
        super().__init__()
        self.attention = nn.Sequential(
            nn.Linear(in_features, bottleneck_dim),
            nn.Tanh(),
            nn.Linear(bottleneck_dim, 1, bias=False)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Args:
            x: Tensor of shape [batch_size, time_steps, in_features]
        Returns:
            pooled: Tensor of shape [batch_size, 2 * in_features] (concatenated mean & std)
        """
        # Calculate scalar attention energy per frame: [B, T, 1]
        energy = self.attention(x)
        weights = F.softmax(energy, dim=1)  # [B, T, 1]

        # Weighted mean: sum_t(alpha_t * x_t) -> [B, in_features]
        mean = torch.sum(weights * x, dim=1)

        # Weighted standard deviation: sqrt(sum_t(alpha_t * (x_t - mean)^2))
        residuals = x - mean.unsqueeze(1)
        variance = torch.sum(weights * (residuals ** 2), dim=1)
        std = torch.sqrt(torch.clamp(variance, min=1e-8))

        # Concatenate mean and std: [B, 2 * in_features]
        return torch.cat([mean, std], dim=-1)


class DeepfakeAudioClassifier(nn.Module):
    """
    Production-ready Audio Anti-Spoofing Model.
    Extracts raw waveform representations using a foundation speech model
    (WavLM or Wav2Vec2), aggregates temporal frames with Attentive Statistics
    Pooling, and projects through a multi-layer classification head.
    """
    def __init__(
        self,
        backbone_name: str = "microsoft/wavlm-base-plus",
        pooling_bottleneck: int = 128,
        head_hidden_dim: int = 256,
        dropout_p: float = 0.3
    ):
        super().__init__()
        self.backbone_name = backbone_name

        # Load HuggingFace speech foundation model
        self.config = AutoConfig.from_pretrained(backbone_name)
        self.backbone = AutoModel.from_pretrained(backbone_name, config=self.config)

        # Feature dimension from WavLM / Wav2Vec2 (typically 768 for base models)
        hidden_size = self.config.hidden_size

        # Attentive Statistics Pooling aggregates frames into a single fixed vector
        self.asp = AttentiveStatisticsPooling(hidden_size, bottleneck_dim=pooling_bottleneck)

        # Classification Head
        self.head = nn.Sequential(
            nn.Linear(hidden_size * 2, head_hidden_dim),
            nn.BatchNorm1d(head_hidden_dim),
            nn.GELU(),
            nn.Dropout(p=dropout_p),
            nn.Linear(head_hidden_dim, head_hidden_dim // 2),
            nn.BatchNorm1d(head_hidden_dim // 2),
            nn.GELU(),
            nn.Dropout(p=dropout_p),
            nn.Linear(head_hidden_dim // 2, 1)  # Output single raw logit
        )

    def freeze_feature_encoder(self, freeze: bool = True):
        """
        Freezes or unfreezes the low-level 1D-convolutional feature encoder.
        WavLM / Wav2Vec2 convolutional layers extract generic raw audio features;
        freezing them for the first epochs prevents destroying pre-trained filters.
        """
        if hasattr(self.backbone, "feature_extractor"):
            for param in self.backbone.feature_extractor.parameters():
                param.requires_grad = not freeze
        elif hasattr(self.backbone, "feature_encoder"):
            for param in self.backbone.feature_encoder.parameters():
                param.requires_grad = not freeze

    def forward(self, input_values: torch.Tensor, attention_mask: Optional[torch.Tensor] = None) -> torch.Tensor:
        """
        Args:
            input_values: [batch_size, num_samples] (16 kHz raw waveforms)
            attention_mask: Optional [batch_size, num_samples]
        Returns:
            logits: [batch_size] (unbounded logits; sigmoid(logit) = spoof probability)
        """
        outputs = self.backbone(input_values, attention_mask=attention_mask)
        # last_hidden_state: [batch_size, seq_len, hidden_size]
        features = outputs.last_hidden_state

        # Apply Attentive Statistics Pooling: [batch_size, 2 * hidden_size]
        pooled = self.asp(features)

        # Classification logit: [batch_size, 1] -> [batch_size]
        logits = self.head(pooled).squeeze(-1)
        return logits


# ==============================================================================
# 2. DATA AUGMENTATION & PIPELINE
# ==============================================================================

class AudioDataAugmenter:
    """
    On-the-fly audio augmentations simulating real-world telecommunication & lossy compression:
    - Additive Gaussian / environmental noise
    - Random gain / volume shifts
    - Simulated 8-bit quantization & bandpass/lowpass filtering (codec simulation)
    """
    def __init__(
        self,
        noise_p: float = 0.5,
        noise_snr_range: Tuple[float, float] = (15.0, 30.0),
        gain_p: float = 0.5,
        gain_db_range: Tuple[float, float] = (-6.0, 6.0),
        codec_sim_p: float = 0.4
    ):
        self.noise_p = noise_p
        self.noise_snr_range = noise_snr_range
        self.gain_p = gain_p
        self.gain_db_range = gain_db_range
        self.codec_sim_p = codec_sim_p

    def __call__(self, waveform: torch.Tensor) -> torch.Tensor:
        """
        Args:
            waveform: Tensor of shape [1, samples] in range [-1.0, 1.0]
        """
        # 1. Gain adjustment
        if random.random() < self.gain_p:
            gain_db = random.uniform(*self.gain_db_range)
            gain_linear = 10.0 ** (gain_db / 20.0)
            waveform = waveform * gain_linear

        # 2. Additive White Gaussian Noise (SNR based)
        if random.random() < self.noise_p:
            signal_power = torch.mean(waveform ** 2)
            if signal_power > 1e-8:
                snr_db = random.uniform(*self.noise_snr_range)
                snr_linear = 10.0 ** (snr_db / 10.0)
                noise_power = signal_power / snr_linear
                noise = torch.randn_like(waveform) * torch.sqrt(noise_power)
                waveform = waveform + noise

        # 3. Simulated Codec / Bit Depth Quantization & Lowpass Filter
        if random.random() < self.codec_sim_p:
            # Simulate 8-bit lossy quantization (A-law / Mu-law approximation)
            levels = random.choice([128.0, 256.0, 512.0])
            waveform = torch.round(waveform * levels) / levels

            # Simulated bandpass/lowpass artifact via simple moving average filter
            kernel_size = random.choice([3, 5])
            kernel = torch.ones(1, 1, kernel_size, device=waveform.device) / kernel_size
            waveform = F.conv1d(waveform.unsqueeze(0), kernel, padding=kernel_size // 2).squeeze(0)

        # Ensure amplitude remains bounded within [-1.0, 1.0]
        return torch.clamp(waveform, -1.0, 1.0)


class DeepfakeAudioDataset(Dataset):
    """
    PyTorch Dataset reading audio manifests with strict 16 kHz resampling,
    fixed 4-second (64,000 samples) windowing, and optional online data augmentation.
    """
    def __init__(
        self,
        df: pd.DataFrame,
        target_sample_rate: int = 16000,
        target_duration_sec: float = 4.0,
        is_training: bool = False,
        augmenter: Optional[AudioDataAugmenter] = None
    ):
        """
        Args:
            df: DataFrame containing ['file_path', 'speaker_id', 'label']
            target_sample_rate: Expected sample rate (default: 16 kHz)
            target_duration_sec: Fixed duration window (default: 4.0 seconds = 64,000 samples)
            is_training: Whether to use random cropping and data augmentation
            augmenter: AudioDataAugmenter instance
        """
        self.df = df.reset_index(drop=True)
        self.target_sample_rate = target_sample_rate
        self.target_samples = int(target_sample_rate * target_duration_sec)
        self.is_training = is_training
        self.augmenter = augmenter if is_training else None

    def __len__(self) -> int:
        return len(self.df)

    def _load_and_resample(self, path: str) -> torch.Tensor:
        """Loads audio file from disk, converts to mono, and resamples to target_sample_rate."""
        waveform = None
        sample_rate = self.target_sample_rate

        # 1. Attempt loading via torchaudio
        if torchaudio is not None:
            try:
                waveform, sample_rate = torchaudio.load(path)
            except Exception:
                waveform = None

        # 2. Fallback loading via soundfile
        if waveform is None and sf is not None:
            try:
                data, sample_rate = sf.read(path, dtype="float32")
                waveform = torch.from_numpy(data)
                if waveform.ndim == 1:
                    waveform = waveform.unsqueeze(0)
                else:
                    waveform = waveform.t()
            except Exception:
                waveform = None

        # 3. Fallback loading via scipy.io.wavfile
        if waveform is None:
            import scipy.io.wavfile as wavfile
            sample_rate, data = wavfile.read(path)
            if data.dtype == np.int16:
                data = data.astype(np.float32) / 32768.0
            elif data.dtype == np.int32:
                data = data.astype(np.float32) / 2147483648.0
            waveform = torch.from_numpy(data.astype(np.float32))
            if waveform.ndim == 1:
                waveform = waveform.unsqueeze(0)
            else:
                waveform = waveform.t()

        # Convert multi-channel audio to mono
        if waveform.shape[0] > 1:
            waveform = torch.mean(waveform, dim=0, keepdim=True)

        # Resample on-the-fly to target_sample_rate
        if sample_rate != self.target_sample_rate:
            if T is not None:
                resampler = T.Resample(orig_freq=sample_rate, new_freq=self.target_sample_rate)
                waveform = resampler(waveform)
            else:
                np_arr = waveform.squeeze(0).numpy()
                gcd = math.gcd(sample_rate, self.target_sample_rate)
                up = self.target_sample_rate // gcd
                down = sample_rate // gcd
                resampled = scipy.signal.resample_poly(np_arr, up, down)
                waveform = torch.from_numpy(resampled.astype(np.float32)).unsqueeze(0)

        return waveform

    def _pad_or_crop(self, waveform: torch.Tensor) -> torch.Tensor:
        """Ensures all waveforms have exactly `self.target_samples` length."""
        num_samples = waveform.shape[-1]

        if num_samples > self.target_samples:
            # Waveform is longer: randomly crop during training, center crop during evaluation
            if self.is_training:
                start = random.randint(0, num_samples - self.target_samples)
            else:
                start = (num_samples - self.target_samples) // 2
            waveform = waveform[:, start:start + self.target_samples]
        elif num_samples < self.target_samples:
            # Waveform is shorter: repeat wrap-around or zero-pad
            repeat_count = math.ceil(self.target_samples / max(1, num_samples))
            repeated = waveform.repeat(1, repeat_count)
            waveform = repeated[:, :self.target_samples]

        return waveform

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        row = self.df.iloc[idx]
        file_path = row["file_path"]
        label = float(row["label"])  # 0.0 = Real / Bonafide, 1.0 = Spoofed / AI

        waveform = self._load_and_resample(file_path)
        waveform = self._pad_or_crop(waveform)

        # Apply online data augmentations during training
        if self.augmenter is not None:
            waveform = self.augmenter(waveform)

        # Shape: [target_samples] (flatten mono channel dimension)
        waveform = waveform.squeeze(0)
        return waveform, torch.tensor(label, dtype=torch.float32)


# ==============================================================================
# 3. EVALUATION METRICS: EQUAL ERROR RATE (EER) & ROC-AUC
# ==============================================================================

def compute_eer(y_true: np.ndarray, y_scores: np.ndarray) -> Tuple[float, float]:
    """
    Computes the Equal Error Rate (EER) and operating threshold using ROC curve.
    EER is the industry standard metric for biometric and anti-spoofing tasks where
    False Positive Rate (FPR) equals False Negative Rate (FNR).
    """
    fpr, tpr, thresholds = roc_curve(y_true, y_scores, pos_label=1)
    fnr = 1.0 - tpr

    # Find the threshold index where absolute difference |FPR - FNR| is minimal
    idx = int(np.nanargmin(np.abs(fpr - fnr)))
    eer = float((fpr[idx] + fnr[idx]) / 2.0)
    threshold = float(thresholds[idx])
    return eer, threshold


def evaluate_model(
    model: nn.Module,
    dataloader: DataLoader,
    device: torch.device
) -> Dict[str, float]:
    """
    Evaluates the model across the validation dataloader and returns EER, ROC-AUC, and Loss.
    """
    model.eval()
    all_targets = []
    all_scores = []
    total_loss = 0.0
    criterion = nn.BCEWithLogitsLoss()

    with torch.no_grad():
        for waveforms, labels in dataloader:
            waveforms = waveforms.to(device)
            labels = labels.to(device)

            with autocast(enabled=(device.type == "cuda")):
                logits = model(waveforms)
                loss = criterion(logits, labels)

            total_loss += loss.item() * waveforms.size(0)
            scores = torch.sigmoid(logits).cpu().numpy()

            all_scores.extend(scores)
            all_targets.extend(labels.cpu().numpy())

    all_targets = np.array(all_targets)
    all_scores = np.array(all_scores)

    avg_loss = total_loss / max(1, len(all_targets))
    eer, eer_threshold = compute_eer(all_targets, all_scores)

    try:
        roc_auc = float(roc_auc_score(all_targets, all_scores))
    except ValueError:
        roc_auc = 0.5  # Fallback if only one class exists in batch

    return {
        "val_loss": avg_loss,
        "eer": eer * 100.0,            # Percentage (e.g. 3.25%)
        "roc_auc": roc_auc * 100.0,    # Percentage (e.g. 98.4%)
        "eer_threshold": eer_threshold
    }


# ==============================================================================
# 4. TRAINING PIPELINE WITH DIFFERENTIAL LR & MIXED PRECISION
# ==============================================================================

def train_audio_anti_spoofing(
    manifest_csv: str,
    output_dir: str = "checkpoints",
    backbone_name: str = "microsoft/wavlm-base-plus",
    batch_size: int = 8,
    num_epochs: int = 10,
    lr_backbone: float = 1e-5,
    lr_head: float = 1e-4,
    freeze_encoder_epochs: int = 2,
    weight_decay: float = 1e-4,
    warmup_ratio: float = 0.1,
    max_grad_norm: float = 1.0,
    pos_weight: Optional[float] = None
):
    """
    Full training orchestration for deepfake audio classifier.
    """
    os.makedirs(output_dir, exist_ok=True)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[*] Training on device: {device} | Architecture: {backbone_name}")

    # 1. Read manifest CSV and apply GroupShuffleSplit by speaker_id
    df = pd.read_csv(manifest_csv)
    required_cols = {"file_path", "speaker_id", "label"}
    if not required_cols.issubset(df.columns):
        raise ValueError(f"Manifest CSV must contain columns: {required_cols}. Found: {df.columns.tolist()}")

    print(f"[*] Loaded manifest with {len(df)} total audio clips from {df['speaker_id'].nunique()} unique speakers.")
    print(f"[*] Class distribution: {df['label'].value_counts().to_dict()} (0=Real, 1=Spoofed)")

    # Group-aware split: strictly separates speakers to eliminate biometric leakage
    gss = GroupShuffleSplit(n_splits=1, test_size=0.20, random_state=SEED)
    train_idx, val_idx = next(gss.split(df, groups=df["speaker_id"]))

    train_df = df.iloc[train_idx].copy()
    val_df = df.iloc[val_idx].copy()

    # Verify zero speaker leakage between splits
    overlap = set(train_df["speaker_id"]).intersection(set(val_df["speaker_id"]))
    assert len(overlap) == 0, f"Critical: Speaker leakage detected! Overlapping speakers: {overlap}"
    print(f"[+] Verified 0 speaker overlap! Train set: {len(train_df)} clips | Val set: {len(val_df)} clips.")

    # 2. Setup Datasets and DataLoaders
    augmenter = AudioDataAugmenter()
    train_dataset = DeepfakeAudioDataset(train_df, is_training=True, augmenter=augmenter)
    val_dataset = DeepfakeAudioDataset(val_df, is_training=False)

    train_loader = DataLoader(
        train_dataset,
        batch_size=batch_size,
        shuffle=True,
        num_workers=0,  # 0 for Windows safety, increase on Linux
        pin_memory=(device.type == "cuda")
    )
    val_loader = DataLoader(
        val_dataset,
        batch_size=batch_size,
        shuffle=False,
        num_workers=0,
        pin_memory=(device.type == "cuda")
    )

    # 3. Instantiate Model
    model = DeepfakeAudioClassifier(backbone_name=backbone_name).to(device)

    # Freeze convolutional feature encoder initially
    if freeze_encoder_epochs > 0:
        model.freeze_feature_encoder(freeze=True)
        print(f"[*] Convolutional feature encoder FROZEN for the first {freeze_encoder_epochs} epochs.")

    # 4. Loss Function (with optional class imbalance weighting)
    pos_weight_tensor = None
    if pos_weight is not None:
        pos_weight_tensor = torch.tensor([pos_weight], device=device)
    criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weight_tensor)

    # 5. Differential Learning Rate Optimizer
    backbone_params = list(model.backbone.parameters())
    head_params = list(model.asp.parameters()) + list(model.head.parameters())

    optimizer = torch.optim.AdamW([
        {"params": backbone_params, "lr": lr_backbone, "weight_decay": weight_decay},
        {"params": head_params, "lr": lr_head, "weight_decay": weight_decay}
    ])

    total_training_steps = len(train_loader) * num_epochs
    warmup_steps = int(total_training_steps * warmup_ratio)
    scheduler = get_cosine_schedule_with_warmup(
        optimizer,
        num_warmup_steps=warmup_steps,
        num_training_steps=total_training_steps
    )

    # Mixed-precision scaler
    scaler = GradScaler(enabled=(device.type == "cuda"))

    best_val_eer = float("inf")
    best_checkpoint_path = os.path.join(output_dir, "best_model.pt")

    print(f"[*] Total training steps: {total_training_steps} (Warmup steps: {warmup_steps})")
    print("=" * 70)

    # 6. Training Loop
    for epoch in range(1, num_epochs + 1):
        model.train()

        # Unfreeze feature encoder after warmup epochs if configured
        if epoch == freeze_encoder_epochs + 1:
            model.freeze_feature_encoder(freeze=False)
            print(f"[!] Epoch {epoch}: Unfreezing convolutional feature encoder for full fine-tuning.")

        running_train_loss = 0.0

        for batch_idx, (waveforms, labels) in enumerate(train_loader, 1):
            waveforms = waveforms.to(device)
            labels = labels.to(device)

            optimizer.zero_grad()

            with autocast(enabled=(device.type == "cuda")):
                logits = model(waveforms)
                loss = criterion(logits, labels)

            scaler.scale(loss).backward()
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=max_grad_norm)

            scaler.step(optimizer)
            scaler.update()
            scheduler.step()

            running_train_loss += loss.item() * waveforms.size(0)

        epoch_train_loss = running_train_loss / max(1, len(train_dataset))

        # Evaluate on validation set
        val_metrics = evaluate_model(model, val_loader, device)

        current_eer = val_metrics["eer"]
        current_auc = val_metrics["roc_auc"]
        current_val_loss = val_metrics["val_loss"]

        print(
            f"Epoch [{epoch:02d}/{num_epochs:02d}] | "
            f"Train Loss: {epoch_train_loss:.4f} | "
            f"Val Loss: {current_val_loss:.4f} | "
            f"Val EER: {current_eer:.2f}% | "
            f"Val ROC-AUC: {current_auc:.2f}%"
        )

        # Checkpoint: Save model when Equal Error Rate improves (lower is better)
        if current_eer < best_val_eer:
            best_val_eer = current_eer
            torch.save({
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "val_eer": current_eer,
                "val_roc_auc": current_auc,
                "val_threshold": val_metrics["eer_threshold"],
                "backbone_name": backbone_name,
                "config": {
                    "sample_rate": 16000,
                    "target_samples": 64000
                }
            }, best_checkpoint_path)
            print(f"    --> [★] Saved improved checkpoint! Best Val EER: {best_val_eer:.2f}% -> {best_checkpoint_path}")

    print("=" * 70)
    print(f"[+] Training finished successfully. Best Validation EER: {best_val_eer:.2f}%")
    print(f"[+] Saved production weights to: {best_checkpoint_path}")
    return best_checkpoint_path


# ==============================================================================
# 5. STANDALONE PRODUCTION INFERENCE FUNCTION
# ==============================================================================

def predict_audio(
    file_path: str,
    model_path: str,
    device: Optional[str] = None
) -> Dict[str, Any]:
    """
    Standalone production inference function.
    Reads an arbitrary audio file, resamples to 16 kHz mono, chunks into
    4.0-second sliding windows if long, and outputs the spoof probability (0–100%).

    Args:
        file_path: Path to target audio file (.wav, .mp3, .m4a, .flac)
        model_path: Path to trained PyTorch checkpoint (best_model.pt)
        device: 'cuda' or 'cpu' (defaults to CUDA if available)
    Returns:
        Dictionary containing spoof probability, bonafide probability, and forensic verdict.
    """
    if device is None:
        device_obj = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    else:
        device_obj = torch.device(device)

    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Audio file not found at: {file_path}")
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Checkpoint not found at: {model_path}")

    # 1. Load checkpoint
    checkpoint = torch.load(model_path, map_location=device_obj)
    backbone_name = checkpoint.get("backbone_name", "microsoft/wavlm-base-plus")

    # 2. Instantiate and load model
    model = DeepfakeAudioClassifier(backbone_name=backbone_name).to(device_obj)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    # 3. Load audio file and resample to 16 kHz mono
    waveform = None
    target_sr = 16000

    if torchaudio is not None:
        try:
            waveform, sample_rate = torchaudio.load(file_path)
        except Exception:
            waveform = None

    if waveform is None and sf is not None:
        try:
            data, sample_rate = sf.read(file_path, dtype="float32")
            waveform = torch.from_numpy(data)
            if waveform.ndim == 1:
                waveform = waveform.unsqueeze(0)
            else:
                waveform = waveform.t()
        except Exception:
            waveform = None

    if waveform is None:
        import scipy.io.wavfile as wavfile
        sample_rate, data = wavfile.read(file_path)
        if data.dtype == np.int16:
            data = data.astype(np.float32) / 32768.0
        elif data.dtype == np.int32:
            data = data.astype(np.float32) / 2147483648.0
        waveform = torch.from_numpy(data.astype(np.float32))
        if waveform.ndim == 1:
            waveform = waveform.unsqueeze(0)
        else:
            waveform = waveform.t()

    if waveform.shape[0] > 1:
        waveform = torch.mean(waveform, dim=0, keepdim=True)

    if sample_rate != target_sr:
        if T is not None:
            resampler = T.Resample(orig_freq=sample_rate, new_freq=target_sr)
            waveform = resampler(waveform)
        else:
            np_arr = waveform.squeeze(0).numpy()
            gcd = math.gcd(sample_rate, target_sr)
            up = target_sr // gcd
            down = sample_rate // gcd
            resampled = scipy.signal.resample_poly(np_arr, up, down)
            waveform = torch.from_numpy(resampled.astype(np.float32)).unsqueeze(0)

    total_samples = waveform.shape[-1]
    duration_sec = total_samples / target_sr
    window_samples = target_sr * 4  # 64,000 samples = 4 seconds

    # 4. Multi-window inference for longer audio files
    chunks: List[torch.Tensor] = []
    if total_samples <= window_samples:
        # Zero-pad or repeat if shorter than 4.0s
        repeat_count = math.ceil(window_samples / max(1, total_samples))
        chunk = waveform.repeat(1, repeat_count)[:, :window_samples]
        chunks.append(chunk.squeeze(0))
    else:
        # Overlapping 4.0-second sliding windows with 50% hop
        hop_samples = window_samples // 2
        for start in range(0, total_samples - window_samples + 1, hop_samples):
            chunks.append(waveform[:, start:start + window_samples].squeeze(0))

        # Include the final window if remainder exists
        if (total_samples - window_samples) % hop_samples != 0:
            chunks.append(waveform[:, -window_samples:].squeeze(0))

    # Stack chunks into batch: [num_windows, 64000]
    batch_tensors = torch.stack(chunks, dim=0).to(device_obj)

    with torch.no_grad():
        with autocast(enabled=(device_obj.type == "cuda")):
            logits = model(batch_tensors)
            probabilities = torch.sigmoid(logits).cpu().numpy()

    # Average spoof probability across all analyzed time windows
    mean_spoof_prob = float(np.mean(probabilities)) * 100.0
    peak_spoof_prob = float(np.max(probabilities)) * 100.0
    bonafide_prob = 100.0 - mean_spoof_prob

    # Calibrated decision based on learned threshold or standard 50%
    threshold = checkpoint.get("val_threshold", 0.50) * 100.0
    verdict = "AI_GENERATED_SPOOF" if mean_spoof_prob >= threshold else "BONAFIDE_AUTHENTIC"

    return {
        "file_path": file_path,
        "duration_seconds": round(duration_sec, 2),
        "windows_evaluated": len(chunks),
        "spoof_probability": round(mean_spoof_prob, 2),
        "bonafide_probability": round(bonafide_prob, 2),
        "peak_window_spoof_probability": round(peak_spoof_prob, 2),
        "verdict": verdict,
        "classification_threshold": round(threshold, 2),
        "backbone_architecture": backbone_name
    }


# ==============================================================================
# CLI ENTRYPOINT
# ==============================================================================

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CyberSleuth AI - Deepfake Audio Classifier Trainer & Predictor")
    parser.add_argument("--mode", type=str, choices=["train", "predict"], default="train", help="Execution mode")
    parser.add_argument("--manifest", type=str, default="data/audio_manifest.csv", help="Path to manifest CSV")
    parser.add_argument("--output_dir", type=str, default="backend/app/ml/models/audio", help="Output directory")
    parser.add_argument("--backbone", type=str, default="microsoft/wavlm-base-plus", help="HuggingFace model name")
    parser.add_argument("--epochs", type=int, default=10, help="Number of training epochs")
    parser.add_argument("--batch_size", type=int, default=8, help="Batch size")
    parser.add_argument("--audio_file", type=str, default=None, help="Audio file for predict mode")
    parser.add_argument("--model_path", type=str, default=None, help="Checkpoint file for predict mode")

    args = parser.parse_args()

    if args.mode == "train":
        if not os.path.exists(args.manifest):
            # Generate sample manifest template for user guidance
            os.makedirs(os.path.dirname(args.manifest) or ".", exist_ok=True)
            sample_df = pd.DataFrame([
                {"file_path": "data/audio/sample_real_01.wav", "speaker_id": "SPK_001", "label": 0},
                {"file_path": "data/audio/sample_real_02.wav", "speaker_id": "SPK_001", "label": 0},
                {"file_path": "data/audio/sample_fake_01.wav", "speaker_id": "SPK_002", "label": 1},
                {"file_path": "data/audio/sample_fake_02.wav", "speaker_id": "SPK_003", "label": 1},
            ])
            sample_df.to_csv(args.manifest, index=False)
            print(f"[!] Manifest not found. Created template manifest at: {args.manifest}")
            print("[!] Populate the manifest with your dataset audio paths and re-run.")
        else:
            train_audio_anti_spoofing(
                manifest_csv=args.manifest,
                output_dir=args.output_dir,
                backbone_name=args.backbone,
                batch_size=args.batch_size,
                num_epochs=args.epochs
            )
    elif args.mode == "predict":
        if args.audio_file is None or args.model_path is None:
            print("Error: --audio_file and --model_path are required for predict mode.")
        else:
            result = predict_audio(args.audio_file, args.model_path)
            print("\n" + "=" * 50)
            print(f"File:        {result['file_path']} ({result['duration_seconds']}s)")
            print(f"Verdict:     {result['verdict']}")
            print(f"Spoof Prob:  {result['spoof_probability']}%")
            print(f"Real Prob:   {result['bonafide_probability']}%")
            print("=" * 50)
