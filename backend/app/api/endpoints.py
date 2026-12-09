from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status, Depends
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.models.schemas import (
    FileAnalysisResponse,
    EmailAnalysisRequest,
    EmailAnalysisResponse,
    URLAnalysisRequest,
    URLAnalysisResponse,
    URLBatchAnalysisRequest,
    URLBatchAnalysisResponse,
    VideoAnalysisResponse,
    AudioAnalysisResponse,
    HistoryItem,
    RiskLevel
)
from app.services.forensics import analyze_file
from app.services.email_detector import analyze_email_text
from app.services.url_detector import analyze_url
from app.services.media_detector import analyze_image_forensics
from app.services.video_detector import analyze_video_deepfake
from app.services.audio_detector import analyze_audio_deepfake
from app.core import config
from app.db import get_db

router = APIRouter(prefix="/api")

# In-memory report cache for fast report-by-ID lookup (not persisted across restarts)
ANALYSIS_REPORTS: Dict[str, Dict[str, Any]] = {}

def record_history(item_id: str, module: str, target: str, risk_level: RiskLevel, risk_score: int, summary: str, full_report: Dict[str, Any]):
    """Records an analysis event into SQLite and the in-memory report cache."""
    import json
    from datetime import datetime
    from app.db import SessionLocal
    from app.models.database_models import AnalysisRecord

    timestamp = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    # Persist to SQLite
    try:
        db = SessionLocal()
        record = AnalysisRecord(
            id=item_id,
            module=module,
            target_name=target,
            risk_level=risk_level.value if hasattr(risk_level, "value") else str(risk_level),
            risk_score=risk_score,
            summary=summary,
            full_report_json=json.dumps(full_report, default=str),
            timestamp=timestamp
        )
        db.add(record)
        db.commit()
        db.close()
    except Exception as e:
        print(f"DB write warning: {e}")

    # Keep report in memory for fast lookup
    ANALYSIS_REPORTS[item_id] = full_report

    # Also write the latest analysis to disk for quick inspection
    try:
        import os
        log_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "data"))
        os.makedirs(log_dir, exist_ok=True)
        with open(os.path.join(log_dir, "last_analysis.json"), "w") as f:
            json.dump(full_report, f, indent=2, default=str)
    except Exception:
        pass

@router.post("/forensics/file", response_model=FileAnalysisResponse)
@router.post("/analyze-file", response_model=FileAnalysisResponse)
async def analyze_uploaded_file(file: UploadFile = File(...)):
    """Upload and inspect a suspicious file statically (zero execution), compute cryptographic hashes, entropy, IOCs, and assess risk."""
    content = await file.read()
    
    if len(content) > config.MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed upload size of {config.MAX_UPLOAD_SIZE_MB}MB"
        )
    
    try:
        result = await run_in_threadpool(analyze_file, file.filename or "unknown_file", content, file.content_type or "")
        summary = f"Verdict: {result.verdict or result.risk_level} | Entropy: {result.entropy.get('overall', 0) if result.entropy else 'N/A'} | Magic: {result.magic_signature}"
        record_history(
            item_id=result.analysis_id,
            module="File Forensics",
            target=result.filename,
            risk_level=result.risk_level,
            risk_score=result.risk_score,
            summary=summary,
            full_report=result.model_dump()
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/detect/email", response_model=EmailAnalysisResponse)
async def analyze_email(payload: EmailAnalysisRequest):
    """Analyze email content for phishing patterns, urgent triggers, and deceptive links."""
    result = await run_in_threadpool(analyze_email_text, payload.email_text, payload.subject, payload.sender)
    target = payload.subject or (payload.email_text[:35] + "...")
    summary = f"Phishing Score: {result.risk_score}/100 | Triggers: {len(result.threat_indicators)}"
    record_history(
        item_id=result.analysis_id,
        module="Phishing Email",
        target=target,
        risk_level=result.risk_level,
        risk_score=result.risk_score,
        summary=summary,
        full_report=result.model_dump()
    )
    return result

@router.post("/detect/url", response_model=URLAnalysisResponse)
async def analyze_url_endpoint(payload: URLAnalysisRequest):
    """Analyze URL for malicious domain indicators, IP hosts, and entropy anomalies."""
    result = await run_in_threadpool(analyze_url, payload.url)
    summary = f"Domain: {result.domain} | Entropy: {result.entropy} | Threats: {len(result.threat_indicators)}"
    record_history(
        item_id=result.analysis_id,
        module="Malicious URL",
        target=result.url,
        risk_level=result.risk_level,
        risk_score=result.risk_score,
        summary=summary,
        full_report=result.model_dump()
    )
    return result

@router.post("/detect/url/batch", response_model=URLBatchAnalysisResponse)
async def analyze_url_batch_endpoint(payload: URLBatchAnalysisRequest):
    """Batch analyze multiple URLs for SOC triage."""
    import uuid, asyncio
    from datetime import datetime

    async def _one(raw_u: str):
        cleaned = raw_u.strip()
        if not cleaned:
            return None
        return await run_in_threadpool(analyze_url, cleaned)

    all_results = await asyncio.gather(*[_one(u) for u in payload.urls[:50]])
    results = [r for r in all_results if r is not None]

    malicious = sum(1 for r in results if r.risk_level == RiskLevel.HIGH)
    suspicious = sum(1 for r in results if r.risk_level == RiskLevel.MEDIUM)
    safe       = sum(1 for r in results if r.risk_level == RiskLevel.LOW)

    return URLBatchAnalysisResponse(
        batch_id=str(uuid.uuid4())[:8],
        total_analyzed=len(results),
        malicious_count=malicious,
        suspicious_count=suspicious,
        safe_count=safe,
        results=results,
        timestamp=datetime.utcnow().isoformat() + "Z"
    )

@router.post("/detect/image")
async def analyze_image_endpoint(file: UploadFile = File(...)):
    """Upload and inspect image file for EXIF metadata integrity and AI manipulation indicators."""
    content = await file.read()
    if len(content) > config.MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds maximum upload limit of {config.MAX_UPLOAD_SIZE_MB}MB"
        )
    result = await run_in_threadpool(analyze_image_forensics, file.filename, content)
    summary = f"Format: {result['format']} | AI Suspected: {result['ai_manipulation_suspected']}"
    record_history(
        item_id=result["analysis_id"],
        module="AI Image Analysis",
        target=result["filename"],
        risk_level=result["risk_level"],
        risk_score=result["risk_score"],
        summary=summary,
        full_report=result
    )
    return result

@router.post("/detect/video", response_model=VideoAnalysisResponse)
async def analyze_video_endpoint(file: UploadFile = File(...)):
    """
    Deconstructs and inspects full-length video across its timeline:
    Uniformly samples frames across entire duration, executes CNN inference,
    evaluates inter-frame temporal jitter, and calculates AI vs Real percentages.
    """
    content = await file.read()
    if len(content) > config.MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Video exceeds maximum upload limit of {config.MAX_UPLOAD_SIZE_MB}MB"
        )
    result = await run_in_threadpool(analyze_video_deepfake, file.filename, content)
    summary = f"Verdict: {result.verdict} | AI: {result.ai_percentage}% | Real: {result.real_percentage}%"
    record_history(
        item_id=result.analysis_id,
        module="Deepfake Video Forensics",
        target=result.filename,
        risk_level=result.risk_level,
        risk_score=result.risk_score,
        summary=summary,
        full_report=result.model_dump()
    )
    return result

@router.post("/detect/audio", response_model=AudioAnalysisResponse)
async def analyze_audio_endpoint(file: UploadFile = File(...)):
    """
    Analyzes audio files (.wav, .flac, .mp3, .m4a) for AI voice cloning and deepfakes:
    1. Pre-trained Wav2Vec2/WavLM + Attentive Statistics Pooling neural classifier.
    2. Spectral flatness (Wiener entropy) vocoder artifact detection.
    3. Vocal fold pitch micro-tremor variance analysis.
    4. Timeline-based sliding window decomposition.
    """
    content = await file.read()
    if len(content) > config.MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Audio exceeds maximum upload limit of {config.MAX_UPLOAD_SIZE_MB}MB"
        )
    try:
        result = await run_in_threadpool(analyze_audio_deepfake, file.filename, content)
        summary = f"Verdict: {result.verdict} | AI Spoof: {result.spoof_percentage}% | Bonafide: {result.bonafide_percentage}%"
        record_history(
            item_id=result.analysis_id,
            module="Audio Anti-Spoofing & Voice Clone Detection",
            target=result.filename,
            risk_level=result.risk_level,
            risk_score=result.risk_score,
            summary=summary,
            full_report=result.model_dump()
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Audio Analysis Error: {str(e)}"
        )

@router.get("/history", response_model=List[HistoryItem])
def get_analysis_history():
    """Retrieve all historical digital forensic analyses from the database (newest first)."""
    from app.db import SessionLocal
    from app.models.database_models import AnalysisRecord

    try:
        db = SessionLocal()
        records = db.query(AnalysisRecord).order_by(AnalysisRecord.created_at.desc()).limit(200).all()
        db.close()
        return [
            HistoryItem(
                id=r.id,
                module=r.module,
                target_name=r.target_name,
                risk_level=RiskLevel(r.risk_level),
                risk_score=r.risk_score,
                summary=r.summary,
                timestamp=r.timestamp
            )
            for r in records
        ]
    except Exception as e:
        print(f"DB read warning (history): {e}")
        return []

@router.get("/reports/{analysis_id}")
def get_report(analysis_id: str):
    """Retrieve a detailed forensic analysis report by ID."""
    import json
    # Check in-memory cache first (fast path)
    if analysis_id in ANALYSIS_REPORTS:
        return {
            "report_id": analysis_id,
            "platform": config.APP_NAME,
            "status": "Verified",
            "data": ANALYSIS_REPORTS[analysis_id]
        }
    # Fall back to database (survives restarts)
    try:
        from app.db import SessionLocal
        from app.models.database_models import AnalysisRecord
        db = SessionLocal()
        record = db.query(AnalysisRecord).filter(AnalysisRecord.id == analysis_id).first()
        db.close()
        if record and record.full_report_json:
            data = json.loads(record.full_report_json)
            ANALYSIS_REPORTS[analysis_id] = data  # Warm the cache
            return {
                "report_id": analysis_id,
                "platform": config.APP_NAME,
                "status": "Verified",
                "data": data
            }
    except Exception as e:
        print(f"DB report lookup warning: {e}")
    raise HTTPException(status_code=404, detail="Analysis report not found.")

@router.get("/ml/metrics/email")
def get_email_ml_metrics():
    """Retrieve algorithm comparison metrics and benchmark scores for Email detection."""
    import os, json
    metrics_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml", "models", "email_model_metrics.json"))
    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="Email ML benchmark metrics not generated yet.")
    with open(metrics_path, "r") as f:
        return json.load(f)

@router.get("/ml/metrics/url")
def get_url_ml_metrics():
    """Retrieve algorithm comparison metrics and feature specifications for URL detection."""
    import os, json
    metrics_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml", "models", "url_model_metrics.json"))
    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="URL ML benchmark metrics not generated yet.")
    with open(metrics_path, "r") as f:
        return json.load(f)

@router.get("/ml/metrics/image")
def get_image_ml_metrics():
    """Retrieve EfficientNet benchmark metrics and test evaluation for AI Image detection."""
    import os, json
    metrics_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml", "models", "image_model_metrics.json"))
    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="AI Image ML benchmark metrics not generated yet.")
    with open(metrics_path, "r") as f:
        return json.load(f)

@router.get("/ml/metrics/video")
def get_video_ml_metrics():
    """Retrieve EfficientNet + rPPG benchmark metrics for Deepfake Video detection."""
    import os, json
    metrics_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml", "models", "video_model_metrics.json"))
    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="Video ML benchmark metrics not found.")
    with open(metrics_path, "r") as f:
        return json.load(f)

@router.get("/ml/metrics/audio")
def get_audio_ml_metrics():
    """Retrieve acoustic ensemble and Wav2Vec2 benchmark metrics for Deepfake Audio detection."""
    import os, json
    metrics_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "ml", "models", "audio_model_metrics.json"))
    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="Audio ML benchmark metrics not found.")
    with open(metrics_path, "r") as f:
        return json.load(f)
