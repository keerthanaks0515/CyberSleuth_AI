from app.models.schemas import FileAnalysisResponse
from app.services.forensic_analyzer import analyze_file_static


def analyze_file(filename: str, content: bytes, mime_type: str = "") -> FileAnalysisResponse:
    """Delegate static file forensics analysis to the upgraded forensic_analyzer engine."""
    return analyze_file_static(filename=filename, content=content, mime_type=mime_type)
