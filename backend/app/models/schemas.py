from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime

class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

class FileAnalysisResponse(BaseModel):
    analysis_id: str
    filename: str
    file_size_bytes: int
    file_size_formatted: str
    mime_type: str
    extension: str
    sha256: str
    md5: str
    sha1: str
    magic_signature: str
    is_executable: bool
    risk_level: RiskLevel
    risk_score: int = Field(ge=0, le=100)
    risk_factors: List[str]
    timestamp: str

    # Extended Static File Forensics & Risk Triage
    verdict: Optional[str] = None
    hashes: Optional[Dict[str, str]] = None
    file_identity: Optional[Dict[str, Any]] = None
    entropy: Optional[Dict[str, Any]] = None
    triggered_flags: Optional[List[Dict[str, Any]]] = []
    active_content: Optional[List[Dict[str, str]]] = []
    extracted_iocs: Optional[Dict[str, List[str]]] = None
    metadata: Optional[Dict[str, Any]] = None

class EmailAnalysisRequest(BaseModel):
    email_text: str = Field(..., min_length=5, description="Raw email text or content to analyze")
    subject: Optional[str] = None
    sender: Optional[str] = None

class EmailAnalysisResponse(BaseModel):
    analysis_id: str
    subject: Optional[str]
    sender: Optional[str]
    risk_level: RiskLevel
    risk_score: int = Field(ge=0, le=100)
    urgency_detected: bool
    suspicious_keywords: List[str]
    extracted_urls: List[str]
    threat_indicators: List[str]
    recommendations: List[str]
    timestamp: str

    # Extended SOC Phishing Forensics
    ensemble_scores: Optional[Dict[str, Any]] = None
    token_risk_spans: Optional[List[Dict[str, Any]]] = []
    sender_forensics: Optional[Dict[str, Any]] = None
    link_forensics: Optional[List[Dict[str, Any]]] = []
    root_causes: Optional[List[Dict[str, Any]]] = []
    defensive_actions: Optional[List[Dict[str, Any]]] = []

class URLAnalysisRequest(BaseModel):
    url: str = Field(..., min_length=3, description="URL or domain to analyze")

class URLAnalysisResponse(BaseModel):
    analysis_id: str
    url: str
    domain: str
    is_ip_address: bool
    has_https: bool
    entropy: float
    suspicious_tld: bool
    tld: str
    risk_level: RiskLevel
    risk_score: int = Field(ge=0, le=100)
    threat_indicators: List[str]
    recommendations: List[str]
    timestamp: str

    # Advanced SOC Threat Intelligence & XAI Additions
    severity_tier: Optional[str] = "SAFE"
    vector_subscores: Optional[Dict[str, Any]] = None
    lexical_analysis: Optional[Dict[str, Any]] = None
    network_intelligence: Optional[Dict[str, Any]] = None
    content_behavioral_analysis: Optional[Dict[str, Any]] = None
    xai_feature_contributions: Optional[List[Dict[str, Any]]] = []
    remediation: Optional[Dict[str, Any]] = None


class URLBatchAnalysisRequest(BaseModel):
    urls: List[str] = Field(..., min_length=1, max_length=50, description="List of URLs to analyze in batch")


class URLBatchAnalysisResponse(BaseModel):
    batch_id: str
    total_analyzed: int
    malicious_count: int
    suspicious_count: int
    safe_count: int
    results: List[URLAnalysisResponse]
    timestamp: str

class HistoryItem(BaseModel):
    id: str
    module: str
    target_name: str
    risk_level: RiskLevel
    risk_score: int
    summary: str
    timestamp: str

class VideoFrameMetric(BaseModel):
    frame_index: int
    timestamp_sec: float
    ai_probability: float
    verdict: str
    laplacian_variance: float
    optical_flow_jitter: Optional[float] = 0.0

class VideoAnalysisResponse(BaseModel):
    analysis_id: str
    filename: str
    video_format: str
    duration_seconds: float
    total_frames: int
    fps: float
    resolution: str
    frames_analyzed: int
    ai_percentage: float
    real_percentage: float
    overall_confidence: float
    verdict: str
    temporal_jitter_score: float
    risk_level: RiskLevel
    risk_score: int
    timeline: List[VideoFrameMetric]
    threat_indicators: List[str]
    timestamp: str

    # Extended Forensic Enhancements
    rppg_pulse_detected: Optional[bool] = False
    rppg_confidence: Optional[float] = 0.0
    facial_boundary_coherence: Optional[float] = 0.0
    temporal_physics_score: Optional[float] = 0.0
    blink_rate_cpm: Optional[float] = 0.0
    anomaly_frames: Optional[List[Dict[str, Any]]] = []
    forensic_summary: Optional[Dict[str, Any]] = None
    biometric_verification: Optional[Dict[str, Any]] = None

class AudioTimeSegmentMetric(BaseModel):
    segment_index: int
    timestamp_sec: float
    spoof_probability: float
    verdict: str
    spectral_flatness: float
    pitch_variance: float

class AudioAnalysisResponse(BaseModel):
    analysis_id: str
    filename: str
    audio_format: str
    duration_seconds: float
    sample_rate: int
    segments_analyzed: int
    spoof_percentage: float
    bonafide_percentage: float
    overall_confidence: float
    verdict: str
    spectral_uniformity: float
    risk_level: RiskLevel
    risk_score: int
    timeline: List[AudioTimeSegmentMetric]
    threat_indicators: List[str]
    model_architecture: str
    timestamp: str

    # Extended Acoustic & Speech Forensics Command Center
    mel_spectrogram_base64: Optional[str] = None
    risk_curve: Optional[Dict[str, Any]] = None
    biometric_pillars: Optional[Dict[str, Any]] = None
    forensic_contradiction_cards: Optional[List[Dict[str, Any]]] = []
    forensic_certificate: Optional[Dict[str, Any]] = None

