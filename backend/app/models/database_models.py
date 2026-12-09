"""
CyberSleuth AI - SQLAlchemy ORM Table Definitions
Stores every forensic analysis event so history survives backend restarts.
"""
from sqlalchemy import Column, String, Integer, Text, DateTime
from sqlalchemy.sql import func
from app.db import Base


class AnalysisRecord(Base):
    """Persistent record of a completed forensic analysis scan."""
    __tablename__ = "analysis_records"

    id = Column(String(16), primary_key=True, index=True)
    module = Column(String(64), nullable=False)
    target_name = Column(String(256), nullable=False)
    risk_level = Column(String(16), nullable=False)   # LOW / MEDIUM / HIGH
    risk_score = Column(Integer, nullable=False, default=0)
    summary = Column(Text, nullable=False, default="")
    full_report_json = Column(Text, nullable=True)    # Full JSON blob of the analysis result
    timestamp = Column(String(32), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
