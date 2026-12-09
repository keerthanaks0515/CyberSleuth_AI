"""
Generates 2 safe, inert dummy test files for testing CyberSleuth AI's
Static File Forensics & Risk Triage Engine:
  1. test_samples/benign_report.pdf  -> Clean PDF with normal metadata & low entropy
  2. test_samples/suspicious_invoice.pdf -> Simulated suspicious file with disguised MZ header,
     high-entropy random padding (>7.2), and inert IOC strings (no real malware/execution)
"""

import os
import random

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "test_samples")
os.makedirs(OUT_DIR, exist_ok=True)


def create_benign_pdf():
    path = os.path.join(OUT_DIR, "benign_report.pdf")
    content = (
        b"%PDF-1.4\n"
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >> endobj\n"
        b"4 0 obj << /Author (CyberSleuth Analyst) /Creator (LibreOffice Writer) "
        b"/Producer (PDFium) /CreationDate (D:20261201100000Z) /ModDate (D:20261201100500Z) >> endobj\n"
        b"%%EOF\n"
    )
    with open(path, "wb") as f:
        f.write(content)
    print(f"Created benign sample: {path} ({len(content)} bytes)")


def create_suspicious_disguised_file():
    path = os.path.join(OUT_DIR, "suspicious_invoice.pdf")
    rng = random.Random(42)
    high_entropy_padding = bytes(rng.getrandbits(8) for _ in range(8192))

    # Inert simulated MZ header + static IOC strings + high-entropy padding
    header = b"MZ\x90\x00" + b"\x00" * 56 + b"\x40\x00\x00\x00" + b"PE\x00\x00"
    inert_iocs = (
        b"\nVirtualAlloc\x00WriteProcessMemory\x00CreateRemoteThread\x00"
        b"powershell.exe -nop -w hidden -enc SQBuAHYAbwBrAGUALQBFAHgAcAByAGUAcwBzAGkAbwBuAA==\x00"
        b"http://198.51.100.42/payload/update.bin\x00"
        b"198.51.100.42\x00"
    )
    with open(path, "wb") as f:
        f.write(header + inert_iocs + high_entropy_padding)
    print(f"Created suspicious sample: {path} ({os.path.getsize(path)} bytes)")


if __name__ == "__main__":
    create_benign_pdf()
    create_suspicious_disguised_file()
