"""
CyberSleuth AI - Static File Forensics & Risk Triage Engine
===========================================================
Performs 100% static, zero-execution forensic analysis on uploaded files:
  1. Cryptographic Hashes & File Identity (MD5, SHA-1, SHA-256, Magic Bytes, Mismatch, RTLO)
  2. Byte-Level & Obfuscation Metrics (Shannon Entropy 0-8, PE Section Entropy, ASCII/Unicode IOCs)
  3. Format-Specific Active Content Inspection (PDF tags, Office VBA/DDE, PE anomalies)
  4. Metadata & Timestamp Forensics (Author/Creator/Producer, creation vs. modification anomalies)
  5. Weighted Heuristic Risk Scoring (0-100) with plain-English explainability
"""

import hashlib
import io
import math
import os
import re
import struct
import uuid
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from app.core import config
from app.models.schemas import FileAnalysisResponse, RiskLevel

# Optional static analysis libraries (graceful pure-Python fallbacks included)
try:
    import magic as _libmagic  # type: ignore
except Exception:
    _libmagic = None

try:
    import pefile as _pefile  # type: ignore
except Exception:
    _pefile = None

try:
    from pypdf import PdfReader as _PdfReader  # type: ignore
except Exception:
    _PdfReader = None

try:
    from oletools.olevba import VBA_Parser as _VBA_Parser  # type: ignore
except Exception:
    _VBA_Parser = None

try:
    import exifread as _exifread  # type: ignore
except Exception:
    _exifread = None

try:
    from PIL import Image as _PILImage  # type: ignore
except Exception:
    _PILImage = None


# ---------------------------------------------------------------------------
# Constants & Signature Tables
# ---------------------------------------------------------------------------

# (magic_bytes, description, mime_type, is_executable, expected_extensions)
MAGIC_SIGNATURES: List[Tuple[bytes, str, str, bool, Tuple[str, ...]]] = [
    (b"MZ", "Windows Executable / DLL (PE/MZ)", "application/x-dosexec", True, (".exe", ".dll", ".sys", ".scr", ".ocx", ".cpl")),
    (b"\x7fELF", "Linux Executable (ELF)", "application/x-elf", True, (".elf", ".so", ".bin", "")),
    (b"%PDF", "PDF Document", "application/pdf", False, (".pdf",)),
    (b"\x89PNG\r\n\x1a\n", "PNG Image", "image/png", False, (".png",)),
    (b"\xff\xd8\xff", "JPEG Image", "image/jpeg", False, (".jpg", ".jpeg", ".jfif")),
    (b"GIF87a", "GIF Image (87a)", "image/gif", False, (".gif",)),
    (b"GIF89a", "GIF Image (89a)", "image/gif", False, (".gif",)),
    (b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1", "Microsoft OLE2 Compound Document", "application/x-ole-storage", False, (".doc", ".xls", ".ppt", ".msi", ".msg")),
    (b"PK\x03\x04", "ZIP Archive / OOXML Container", "application/zip", False, (".zip", ".docx", ".xlsx", ".pptx", ".docm", ".xlsm", ".pptm", ".jar", ".apk")),
    (b"Rar!\x1a\x07", "RAR Archive", "application/vnd.rar", False, (".rar",)),
    (b"\x1f\x8b", "GZIP Compressed Archive", "application/gzip", False, (".gz", ".tgz")),
    (b"7z\xbc\xaf\x27\x1c", "7-Zip Archive", "application/x-7z-compressed", False, (".7z",)),
    (b"ID3", "MP3 Audio", "audio/mpeg", False, (".mp3",)),
    (b"\xff\xfb", "MP3 Audio", "audio/mpeg", False, (".mp3",)),
    (b"RIFF", "RIFF Media Container (WAV/AVI/WEBP)", "application/octet-stream", False, (".wav", ".avi", ".webp")),
]

DANGEROUS_EXTENSIONS = {
    ".exe", ".bat", ".cmd", ".vbs", ".vbe", ".js", ".jse", ".ps1",
    ".scr", ".pif", ".jar", ".msi", ".dll", ".hta", ".wsf", ".cpl",
}

SUSPICIOUS_PE_SECTIONS = {
    ".upx", "upx0", "upx1", "upx2", ".aspack", ".adata", ".themida",
    ".vmp0", ".vmp1", ".mpress1", ".mpress2", ".petite", ".nsp0", ".nsp1",
}

HIGH_RISK_WIN_APIS = [
    "VirtualAlloc", "VirtualAllocEx", "WriteProcessMemory", "CreateRemoteThread",
    "NtCreateThreadEx", "ShellExecute", "ShellExecuteA", "ShellExecuteW",
    "WinExec", "URLDownloadToFile", "LoadLibraryA", "LoadLibraryW",
    "GetProcAddress", "SetWindowsHookEx", "CryptEncrypt", "IsDebuggerPresent",
]

PDF_ACTIVE_TAGS = [
    ("/JavaScript", "Embedded JavaScript action inside PDF"),
    ("/JS", "Abbreviated JavaScript stream inside PDF"),
    ("/OpenAction", "Automatic trigger executed when PDF is opened"),
    ("/AA", "Additional Actions trigger on page/document events"),
    ("/Launch", "External application launch action"),
    ("/EmbeddedFile", "Hidden or attached embedded payload file"),
    ("/URI", "External URI/hyperlink action"),
]

IPV4_RE = re.compile(r"\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b")
URL_RE = re.compile(r"https?://[A-Za-z0-9\-._~:/?#\[\]@!$&'()*+,;=%]{4,}", re.IGNORECASE)
BASE64_BLOB_RE = re.compile(r"\b[A-Za-z0-9+/]{52,}={0,2}\b")
POWERSHELL_RE = re.compile(
    r"(?i)(?:powershell(?:\.exe)?|pwsh|\s-(?:enc|encodedcommand|nop|noprofile|w\s+hidden|windowstyle\s+hidden)\b|invoke-expression|\biex\b|frombase64string|downloadstring)",
    re.IGNORECASE,
)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def format_file_size(size_bytes: int) -> str:
    if size_bytes < 1024:
        return f"{size_bytes} B"
    if size_bytes < 1024 * 1024:
        return f"{size_bytes / 1024:.2f} KB"
    return f"{size_bytes / (1024 * 1024):.2f} MB"


def calculate_shannon_entropy(data: bytes) -> float:
    """Compute byte-level Shannon entropy in [0.0, 8.0]."""
    if not data:
        return 0.0
    length = len(data)
    counts = Counter(data)
    entropy = 0.0
    for count in counts.values():
        p = count / length
        entropy -= p * math.log2(p)
    return round(entropy, 4)


def extract_printable_strings(data: bytes, min_len: int = 4, max_chars: int = 250000) -> List[str]:
    """Extract printable ASCII and UTF-16LE strings statically without executing anything."""
    ascii_strings = [
        m.decode("ascii", errors="ignore")
        for m in re.findall(rb"[\x20-\x7e]{%d,}" % min_len, data[:2_000_000])
    ]
    utf16_strings = [
        m.decode("utf-16-le", errors="ignore")
        for m in re.findall(rb"(?:[\x20-\x7e]\x00){%d,}" % min_len, data[:2_000_000])
    ]
    combined = ascii_strings + utf16_strings
    # Cap total string volume to keep regex scanning fast
    out: List[str] = []
    total = 0
    for s in combined:
        if total + len(s) > max_chars:
            break
        out.append(s)
        total += len(s)
    return out


def detect_magic_identity(content: bytes, claimed_mime: str = "") -> Dict[str, Any]:
    """Identify true file type using python-magic (if available) and magic-byte signatures."""
    magic_desc = "Unknown / Generic Binary Data"
    detected_mime = claimed_mime or "application/octet-stream"
    is_exec = False
    expected_exts: Tuple[str, ...] = ()
    magic_hex = content[:8].hex().upper() if content else ""

    for sig, desc, sig_mime, sig_exec, exts in MAGIC_SIGNATURES:
        if content.startswith(sig):
            magic_desc = desc
            detected_mime = sig_mime
            is_exec = sig_exec
            expected_exts = exts
            break

    # Refine ZIP into OOXML Office document when internal entries exist
    if content.startswith(b"PK\x03\x04"):
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as zf:
                names = set(zf.namelist())
                if any(n.startswith("word/") for n in names):
                    magic_desc = "Microsoft Word OOXML Document (.docx/.docm)"
                    detected_mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    expected_exts = (".docx", ".docm", ".zip")
                elif any(n.startswith("xl/") for n in names):
                    magic_desc = "Microsoft Excel OOXML Workbook (.xlsx/.xlsm)"
                    detected_mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    expected_exts = (".xlsx", ".xlsm", ".zip")
                elif any(n.startswith("ppt/") for n in names):
                    magic_desc = "Microsoft PowerPoint OOXML Presentation (.pptx/.pptm)"
                    detected_mime = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
                    expected_exts = (".pptx", ".pptm", ".zip")
        except Exception:
            pass

    # Refine with python-magic if installed
    libmagic_mime = None
    libmagic_desc = None
    if _libmagic is not None and content:
        try:
            libmagic_mime = _libmagic.from_buffer(content[:8192], mime=True)
            libmagic_desc = _libmagic.from_buffer(content[:8192], mime=False)
            if magic_desc == "Unknown / Generic Binary Data" and libmagic_desc:
                magic_desc = libmagic_desc
            if libmagic_mime and detected_mime == "application/octet-stream":
                detected_mime = libmagic_mime
        except Exception:
            pass

    return {
        "magic_description": magic_desc,
        "detected_mime": detected_mime,
        "libmagic_mime": libmagic_mime,
        "magic_hex": magic_hex,
        "is_executable_header": is_exec,
        "expected_extensions": list(expected_exts),
    }


def inspect_pe_executable(content: bytes) -> Dict[str, Any]:
    """Inspect PE/MZ headers, section entropies, digital signature presence, and compile timestamp."""
    pe_info: Dict[str, Any] = {
        "is_pe": False,
        "sections": [],
        "anomalous_sections": [],
        "has_digital_signature": False,
        "compile_timestamp": None,
        "timestamp_anomaly": None,
    }
    if not content.startswith(b"MZ") or len(content) < 64:
        return pe_info

    # Use pefile if installed, otherwise pure-Python struct fallback
    if _pefile is not None:
        try:
            pe = _pefile.PE(data=content, fast_load=False)
            pe_info["is_pe"] = True

            ts = pe.FILE_HEADER.TimeDateStamp
            if ts == 0:
                pe_info["compile_timestamp"] = "1970-01-01T00:00:00Z (Epoch Zero)"
                pe_info["timestamp_anomaly"] = "PE compile timestamp is zeroed out (common in packed/tampered binaries)."
            else:
                dt = datetime.fromtimestamp(ts, tz=timezone.utc)
                pe_info["compile_timestamp"] = dt.isoformat()
                if dt > datetime.now(timezone.utc):
                    pe_info["timestamp_anomaly"] = f"PE compile timestamp is in the future ({dt.date().isoformat()})."

            for sec in pe.sections:
                sec_name = sec.Name.decode("utf-8", errors="ignore").rstrip("\x00")
                sec_data = sec.get_data()
                sec_ent = calculate_shannon_entropy(sec_data)
                pe_info["sections"].append({
                    "name": sec_name,
                    "entropy": sec_ent,
                    "size": len(sec_data),
                })
                if sec_name.lower() in SUSPICIOUS_PE_SECTIONS:
                    pe_info["anomalous_sections"].append(f"Packer/obfuscator section '{sec_name}' detected")
                if sec_ent > 7.2:
                    pe_info["anomalous_sections"].append(f"High-entropy section '{sec_name}' ({sec_ent}/8.0)")

            sec_dir_idx = _pefile.DIRECTORY_ENTRY["IMAGE_DIRECTORY_ENTRY_SECURITY"]
            if len(pe.OPTIONAL_HEADER.DATA_DIRECTORY) > sec_dir_idx:
                sec_dir = pe.OPTIONAL_HEADER.DATA_DIRECTORY[sec_dir_idx]
                pe_info["has_digital_signature"] = sec_dir.VirtualAddress > 0 and sec_dir.Size > 0
            return pe_info
        except Exception:
            pass

    # Pure-Python PE fallback
    try:
        e_lfanew = struct.unpack_from("<I", content, 0x3C)[0]
        if e_lfanew + 24 <= len(content) and content[e_lfanew:e_lfanew + 4] == b"PE\x00\x00":
            pe_info["is_pe"] = True
            num_sections = struct.unpack_from("<H", content, e_lfanew + 6)[0]
            ts = struct.unpack_from("<I", content, e_lfanew + 8)[0]
            opt_hdr_size = struct.unpack_from("<H", content, e_lfanew + 20)[0]
            opt_offset = e_lfanew + 24

            if ts == 0:
                pe_info["compile_timestamp"] = "1970-01-01T00:00:00Z (Epoch Zero)"
                pe_info["timestamp_anomaly"] = "PE compile timestamp is zeroed out (common in packed/tampered binaries)."
            else:
                try:
                    dt = datetime.fromtimestamp(ts, tz=timezone.utc)
                    pe_info["compile_timestamp"] = dt.isoformat()
                    if dt > datetime.now(timezone.utc):
                        pe_info["timestamp_anomaly"] = f"PE compile timestamp is in the future ({dt.date().isoformat()})."
                except Exception:
                    pe_info["timestamp_anomaly"] = "Invalid PE compile timestamp."

            # Check Security Directory (index 4 in DataDirectory)
            if opt_hdr_size >= 96 and opt_offset + 2 <= len(content):
                magic_opt = struct.unpack_from("<H", content, opt_offset)[0]
                dd_offset = opt_offset + (96 if magic_opt == 0x10B else 112)
                sec_dd_offset = dd_offset + 4 * 8
                if sec_dd_offset + 8 <= len(content):
                    va, sz = struct.unpack_from("<II", content, sec_dd_offset)
                    pe_info["has_digital_signature"] = va > 0 and sz > 0

            sec_table_offset = opt_offset + opt_hdr_size
            for i in range(min(num_sections, 32)):
                off = sec_table_offset + i * 40
                if off + 40 > len(content):
                    break
                sec_name = content[off:off + 8].decode("utf-8", errors="ignore").rstrip("\x00")
                raw_size = struct.unpack_from("<I", content, off + 16)[0]
                raw_ptr = struct.unpack_from("<I", content, off + 20)[0]
                sec_data = content[raw_ptr:raw_ptr + raw_size] if raw_ptr + raw_size <= len(content) else b""
                sec_ent = calculate_shannon_entropy(sec_data)
                pe_info["sections"].append({
                    "name": sec_name,
                    "entropy": sec_ent,
                    "size": len(sec_data),
                })
                if sec_name.lower() in SUSPICIOUS_PE_SECTIONS:
                    pe_info["anomalous_sections"].append(f"Packer/obfuscator section '{sec_name}' detected")
                if sec_ent > 7.2:
                    pe_info["anomalous_sections"].append(f"High-entropy section '{sec_name}' ({sec_ent}/8.0)")
    except Exception:
        pass

    return pe_info


def inspect_pdf_content(content: bytes) -> Tuple[List[Dict[str, str]], Dict[str, Any]]:
    """Scan PDF raw structure and metadata without executing scripts."""
    findings: List[Dict[str, str]] = []
    meta: Dict[str, Any] = {}

    text_view = content.decode("latin-1", errors="ignore")
    for tag, desc in PDF_ACTIVE_TAGS:
        count = len(re.findall(re.escape(tag) + r"(?![A-Za-z0-9])", text_view))
        if count > 0:
            findings.append({
                "tag": tag,
                "count": str(count),
                "description": desc,
                "severity": "HIGH" if tag in ("/JavaScript", "/JS", "/Launch", "/OpenAction") else "MEDIUM",
            })

    # Extract metadata via pypdf if installed, else regex fallback
    if _PdfReader is not None:
        try:
            reader = _PdfReader(io.BytesIO(content))
            if reader.metadata:
                for k, v in reader.metadata.items():
                    clean_k = str(k).lstrip("/")
                    meta[clean_k.lower()] = str(v)
        except Exception:
            pass

    if not meta:
        for key in ("Author", "Creator", "Producer", "CreationDate", "ModDate"):
            m = re.search(rf"/{key}\s*\(([^)]{{1,120}})\)", text_view)
            if m:
                meta[key.lower()] = m.group(1).strip()

    return findings, meta


def inspect_office_content(content: bytes, filename: str) -> Tuple[List[Dict[str, str]], Dict[str, Any]]:
    """Inspect OOXML (.docx/.xlsm/.pptx) and OLE2 (.doc/.xls) for macros, DDE, external relationships, and metadata."""
    findings: List[Dict[str, str]] = []
    meta: Dict[str, Any] = {}

    # 1. oletools VBA parser if available
    if _VBA_Parser is not None:
        try:
            vba = _VBA_Parser(filename=filename, data=content)
            if vba.detect_vba_macros():
                findings.append({
                    "tag": "VBA_MACRO",
                    "count": "1",
                    "description": "Embedded VBA Macro project detected in Office document.",
                    "severity": "HIGH",
                })
                for (_, _, vba_filename, vba_code) in vba.extract_macros():
                    for kw in ("AutoOpen", "Document_Open", "Workbook_Open", "Shell", "CreateObject", "WScript"):
                        if kw.lower() in vba_code.lower():
                            findings.append({
                                "tag": kw,
                                "count": "1",
                                "description": f"Auto-execution / suspicious macro keyword '{kw}' found in {vba_filename}.",
                                "severity": "HIGH",
                            })
            vba.close()
        except Exception:
            pass

    # 2. Pure-Python OOXML ZIP inspection (vbaProject.bin, external relationships, DDE, core.xml)
    if content.startswith(b"PK\x03\x04"):
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as zf:
                names = zf.namelist()
                for n in names:
                    if n.lower().endswith("vbaproject.bin"):
                        if not any(f["tag"] == "VBA_MACRO" for f in findings):
                            findings.append({
                                "tag": "vbaProject.bin",
                                "count": "1",
                                "description": "Embedded VBA macro binary (vbaProject.bin) found inside OOXML archive.",
                                "severity": "HIGH",
                            })
                    if n.lower().endswith(".rels"):
                        rels_txt = zf.read(n).decode("utf-8", errors="ignore")
                        if 'TargetMode="External"' in rels_txt or "TargetMode='External'" in rels_txt:
                            findings.append({
                                "tag": "EXTERNAL_REL",
                                "count": "1",
                                "description": f"External template/relationship target referenced in {n} (potential template injection).",
                                "severity": "HIGH",
                            })
                    if n.lower().endswith(".xml"):
                        xml_txt = zf.read(n).decode("utf-8", errors="ignore")
                        if "DDEAUTO" in xml_txt or re.search(r"\bDDE\b", xml_txt):
                            findings.append({
                                "tag": "DDE_LINK",
                                "count": "1",
                                "description": f"Dynamic Data Exchange (DDE/DDEAUTO) command execution tag found in {n}.",
                                "severity": "HIGH",
                            })

                if "docProps/core.xml" in names:
                    core_xml = zf.read("docProps/core.xml")
                    root = ET.fromstring(core_xml)
                    for elem in root:
                        tag_name = elem.tag.split("}")[-1].lower()
                        if elem.text and elem.text.strip():
                            meta[tag_name] = elem.text.strip()
        except Exception:
            pass

    # 3. OLE2 raw fallback scan
    if content.startswith(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"):
        raw_txt = content.decode("latin-1", errors="ignore")
        for kw in ("AutoOpen", "Document_Open", "Workbook_Open", "DDEAUTO", "VBA"):
            if kw in raw_txt and not any(f["tag"] == kw for f in findings):
                findings.append({
                    "tag": kw,
                    "count": "1",
                    "description": f"OLE2 active content marker '{kw}' detected.",
                    "severity": "HIGH" if kw != "VBA" else "MEDIUM",
                })

    return findings, meta


def inspect_image_metadata(content: bytes) -> Dict[str, Any]:
    """Extract EXIF/image metadata via exifread or Pillow."""
    meta: Dict[str, Any] = {}
    if _exifread is not None:
        try:
            tags = _exifread.process_file(io.BytesIO(content), details=False)
            for k in ("Image Make", "Image Model", "Image Software", "EXIF DateTimeOriginal", "Image DateTime"):
                if k in tags:
                    meta[k.lower().replace(" ", "_")] = str(tags[k])
        except Exception:
            pass
    if not meta and _PILImage is not None:
        try:
            with _PILImage.open(io.BytesIO(content)) as img:
                exif = img.getexif()
                if exif:
                    if 271 in exif:
                        meta["camera_make"] = str(exif[271])
                    if 272 in exif:
                        meta["camera_model"] = str(exif[272])
                    if 305 in exif:
                        meta["software"] = str(exif[305])
                    if 306 in exif:
                        meta["datetime"] = str(exif[306])
        except Exception:
            pass
    return meta


def _parse_iso_dt(val: str) -> Optional[datetime]:
    if not val:
        return None
    val = val.strip()
    # Handle PDF D:YYYYMMDDHHmmSS format
    m = re.match(r"D:(\d{4})(\d{2})(\d{2})(\d{2})?(\d{2})?(\d{2})?", val)
    if m:
        try:
            return datetime(
                int(m.group(1)), int(m.group(2)), int(m.group(3)),
                int(m.group(4) or 0), int(m.group(5) or 0), int(m.group(6) or 0),
                tzinfo=timezone.utc,
            )
        except Exception:
            return None
    try:
        return datetime.fromisoformat(val.replace("Z", "+00:00"))
    except Exception:
        return None


# ---------------------------------------------------------------------------
# Main Static File Forensics Pipeline
# ---------------------------------------------------------------------------

def analyze_file_static(filename: str, content: bytes, mime_type: str = "") -> FileAnalysisResponse:
    """
    100% Static File Forensics & Risk Triage Pipeline.
    Processes bytes purely in memory without executing any payload.
    """
    if len(content) > config.MAX_UPLOAD_BYTES:
        raise ValueError(f"File size exceeds maximum allowed limit of {config.MAX_UPLOAD_SIZE_MB}MB")

    # 1. Cryptographic Hashes & Identity
    sha256 = hashlib.sha256(content).hexdigest()
    md5 = hashlib.md5(content).hexdigest()
    sha1 = hashlib.sha1(content).hexdigest()

    dot_idx = filename.rfind(".")
    claimed_ext = filename[dot_idx:].lower() if dot_idx != -1 else ""
    identity = detect_magic_identity(content, claimed_mime=mime_type)

    has_rtlo = "\u202e" in filename or "\u202d" in filename
    # Double extension check (e.g., invoice.pdf.exe)
    name_parts = [p for p in filename.split(".") if p]
    has_double_ext = len(name_parts) >= 3 and claimed_ext in DANGEROUS_EXTENSIONS

    expected_exts = identity["expected_extensions"]
    ext_mismatch = False
    if expected_exts and claimed_ext and claimed_ext not in expected_exts:
        # Ignore benign txt/log without magic signature, flag real signature mismatches
        ext_mismatch = True

    # 2. Byte-Level Entropy & IOCs
    overall_entropy = calculate_shannon_entropy(content)
    strings = extract_printable_strings(content)
    joined_strings = "\n".join(strings)

    ipv4_hits = sorted(set(IPV4_RE.findall(joined_strings)))[:15]
    url_hits = sorted(set(URL_RE.findall(joined_strings)))[:15]
    b64_hits = sorted(set(BASE64_BLOB_RE.findall(joined_strings)))[:10]
    ps_hits = sorted(set(POWERSHELL_RE.findall(joined_strings)))[:10]
    winapi_hits = [api for api in HIGH_RISK_WIN_APIS if api in joined_strings]

    # 3. Format-Specific Active Content & Metadata
    active_findings: List[Dict[str, str]] = []
    metadata: Dict[str, Any] = {}
    pe_info = inspect_pe_executable(content)

    if content.startswith(b"%PDF") or claimed_ext == ".pdf":
        pdf_findings, pdf_meta = inspect_pdf_content(content)
        active_findings.extend(pdf_findings)
        metadata.update(pdf_meta)

    if content.startswith(b"PK\x03\x04") or content.startswith(b"\xd0\xcf\x11\xe0") or claimed_ext in (".doc", ".docx", ".docm", ".xls", ".xlsm", ".ppt", ".pptm"):
        off_findings, off_meta = inspect_office_content(content, filename)
        active_findings.extend(off_findings)
        metadata.update(off_meta)

    if identity["detected_mime"].startswith("image/") or claimed_ext in (".jpg", ".jpeg", ".png"):
        metadata.update(inspect_image_metadata(content))

    if pe_info["is_pe"]:
        if pe_info["compile_timestamp"]:
            metadata["pe_compile_timestamp"] = pe_info["compile_timestamp"]
        metadata["pe_signed"] = pe_info["has_digital_signature"]
        for anom in pe_info["anomalous_sections"]:
            active_findings.append({
                "tag": "PE_ANOMALY",
                "count": "1",
                "description": anom,
                "severity": "HIGH",
            })

    # Timestamp consistency check
    created_dt = _parse_iso_dt(str(metadata.get("creationdate") or metadata.get("created") or ""))
    modified_dt = _parse_iso_dt(str(metadata.get("moddate") or metadata.get("modified") or ""))
    timestamp_mismatch = bool(created_dt and modified_dt and modified_dt < created_dt)

    # 4. Weighted Heuristic Scoring & Explainability
    triggered_flags: List[Dict[str, Any]] = []
    risk_score = 0

    def add_flag(severity: str, category: str, title: str, explanation: str, weight: int):
        nonlocal risk_score
        risk_score += weight
        triggered_flags.append({
            "severity": severity,
            "category": category,
            "title": title,
            "explanation": explanation,
            "weight": weight,
        })

    if has_rtlo:
        add_flag(
            "CRITICAL", "Identity Spoofing", "RTLO Unicode Spoofing Character (\\u202e)",
            "Filename contains a Right-to-Left Override character used to disguise executable extensions visually.",
            45,
        )

    if ext_mismatch:
        sev = "CRITICAL" if identity["is_executable_header"] else "HIGH"
        wt = 45 if identity["is_executable_header"] else 25
        add_flag(
            sev, "Signature Mismatch",
            f"Extension '{claimed_ext}' contradicts magic header ({identity['magic_description']})",
            f"The file claims to be '{claimed_ext}', but its binary magic bytes ({identity['magic_hex']}) identify it as {identity['magic_description']}.",
            wt,
        )

    if has_double_ext:
        add_flag(
            "HIGH", "Identity Spoofing", "Suspicious Double Extension",
            f"Filename '{filename}' uses multiple dots ending in dangerous extension '{claimed_ext}'.",
            25,
        )

    if identity["is_executable_header"] or claimed_ext in DANGEROUS_EXTENSIONS:
        add_flag(
            "HIGH", "Executable Payload", "Native Executable / Script Format",
            "File contains executable machine code or an active OS script extension capable of running commands.",
            30,
        )

    if overall_entropy > 7.2:
        add_flag(
            "HIGH", "Obfuscation & Packing", f"High Shannon Entropy ({overall_entropy:.2f} / 8.0)",
            "Overall byte entropy exceeds the 7.2 threshold, strongly indicating encrypted, packed, or obfuscated payloads.",
            25,
        )
    elif overall_entropy > 6.5 and identity["is_executable_header"]:
        add_flag(
            "MEDIUM", "Obfuscation & Packing", f"Elevated Executable Entropy ({overall_entropy:.2f} / 8.0)",
            "Executable exhibits elevated entropy consistent with compressed or partially obfuscated code sections.",
            12,
        )

    if pe_info["is_pe"] and not pe_info["has_digital_signature"]:
        add_flag(
            "MEDIUM", "PE Integrity", "Unsigned Windows PE Binary",
            "Windows executable lacks an Authenticode digital signature.",
            10,
        )

    if pe_info["timestamp_anomaly"]:
        add_flag("MEDIUM", "Metadata Anomaly", "Anomalous PE Compile Timestamp", pe_info["timestamp_anomaly"], 10)

    if active_findings:
        high_active = [f for f in active_findings if f["severity"] == "HIGH"]
        tags_str = ", ".join(f["tag"] for f in active_findings[:5])
        add_flag(
            "HIGH" if high_active else "MEDIUM",
            "Active Content",
            f"Active / Scriptable Content Detected ({tags_str})",
            f"Static inspection uncovered {len(active_findings)} active content marker(s): "
            + "; ".join(f["description"] for f in active_findings[:3]),
            25 if high_active else 15,
        )

    if ps_hits or b64_hits:
        add_flag(
            "HIGH", "Command Obfuscation",
            f"Obfuscated Command / Base64 Indicators ({len(ps_hits)} PS, {len(b64_hits)} Base64)",
            "Embedded PowerShell execution flags or long Base64-encoded payload blobs (>50 chars) were extracted.",
            20,
        )

    if winapi_hits:
        add_flag(
            "HIGH", "Suspicious APIs",
            f"High-Risk Windows API Imports/Strings ({', '.join(winapi_hits[:4])})",
            "Strings reference process injection or execution APIs commonly leveraged by malware loaders.",
            15,
        )

    if ipv4_hits or url_hits:
        add_flag(
            "MEDIUM", "Network IOCs",
            f"Embedded Network Indicators ({len(ipv4_hits)} IPs, {len(url_hits)} URLs)",
            "Hardcoded IPv4 addresses or external URLs found inside static file strings.",
            10,
        )

    if timestamp_mismatch:
        add_flag(
            "MEDIUM", "Metadata Anomaly", "Creation/Modification Timestamp Mismatch",
            "Internal document modification timestamp precedes the creation timestamp, suggesting metadata tampering.",
            10,
        )

    if len(content) == 0:
        add_flag("LOW", "File Integrity", "Zero-Byte Empty File", "Uploaded file contains 0 bytes.", 5)

    risk_score = max(0, min(100, risk_score))

    if risk_score >= 61:
        risk_level = RiskLevel.HIGH
        verdict = "High-Risk / Malicious Indicators"
    elif risk_score >= 26:
        risk_level = RiskLevel.MEDIUM
        verdict = "Suspicious"
    else:
        risk_level = RiskLevel.LOW
        verdict = "Safe / Low Risk"

    if not triggered_flags:
        triggered_flags.append({
            "severity": "SAFE",
            "category": "Static Triage",
            "title": "No Malicious Indicators Detected",
            "explanation": "File magic bytes match claimed extension, entropy is normal, and no active scripts or suspicious IOCs were found.",
            "weight": 0,
        })

    risk_factors = [f"[{f['severity']}] {f['title']}: {f['explanation']}" for f in triggered_flags]

    return FileAnalysisResponse(
        analysis_id=str(uuid.uuid4())[:8],
        filename=filename,
        file_size_bytes=len(content),
        file_size_formatted=format_file_size(len(content)),
        mime_type=identity["detected_mime"],
        extension=claimed_ext or "none",
        sha256=sha256,
        md5=md5,
        sha1=sha1,
        magic_signature=identity["magic_description"],
        is_executable=identity["is_executable_header"] or (claimed_ext in DANGEROUS_EXTENSIONS),
        risk_level=risk_level,
        risk_score=risk_score,
        risk_factors=risk_factors,
        timestamp=datetime.utcnow().isoformat() + "Z",
        verdict=verdict,
        hashes={"md5": md5, "sha1": sha1, "sha256": sha256},
        file_identity={
            "claimed_extension": claimed_ext or "none",
            "claimed_mime": mime_type or "application/octet-stream",
            "actual_mime": identity["detected_mime"],
            "magic_description": identity["magic_description"],
            "magic_hex": identity["magic_hex"],
            "extension_mismatch": ext_mismatch,
            "double_extension": has_double_ext,
            "rtlo_spoofing": has_rtlo,
            "mismatch_status": "FAIL" if (ext_mismatch or has_rtlo or has_double_ext) else "PASS",
        },
        entropy={
            "overall": overall_entropy,
            "threshold": 7.2,
            "is_high_entropy": overall_entropy > 7.2,
            "pe_sections": pe_info["sections"],
        },
        triggered_flags=triggered_flags,
        active_content=active_findings,
        extracted_iocs={
            "ipv4_addresses": ipv4_hits,
            "urls": url_hits,
            "base64_blobs": b64_hits,
            "powershell_patterns": ps_hits,
            "windows_apis": winapi_hits,
        },
        metadata=metadata,
    )
