# CyberSleuth AI
### AI-Powered Cybersecurity and Digital Forensics Platform

CyberSleuth AI is a modular digital forensics and threat detection platform built with **Python (FastAPI)** and **React (Vite + Tailwind CSS)**.

---

## 🚀 Quick Start Guide (Windows 11)

### Option A: One-Click Launch (Easiest)
Simply double-click `run_all.bat`. This will open two console windows:
1. **Backend API** at `http://127.0.0.1:8000` (Swagger docs at `/docs`)
2. **Frontend UI** at `http://localhost:5173`

---

### Option B: Manual Launch

#### 1. Start the Backend API
Open a PowerShell or Command Prompt terminal in the project root:
```powershell
$env:PYTHONPATH="backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

#### 2. Start the Frontend Dashboard
Open a second PowerShell or Command Prompt terminal in `frontend`:
```powershell
cd frontend
npm run dev
```
Dashboard URL: [http://localhost:5173](http://localhost:5173)

---

## 🛡️ Six Core Modules

1. **Digital File Forensics**: Computes cryptographic SHA-256, MD5, and SHA-1 checksums, inspects magic byte headers (MZ, ELF, PDF, ZIP), and detects extension spoofing.
2. **Phishing Email Detection**: Analyzes text for psychological pressure tactics, urgency indicators, deceptive credential links, and sender address anomalies.
3. **Malicious URL Detection**: Inspects Shannon entropy, bare IP address hosts, excessive subdomain nesting, and suspicious top-level domains (.xyz, .top, .buzz).
4. **AI Image Detection**: Scans EXIF metadata for camera sensor hardware tags and checks parameter chunks for AI generation signatures (Stable Diffusion, Midjourney, DALL-E).
5. **Deepfake Video Detection (Prototype)**: Frame extraction heuristic inspecting facial boundary blending and blinking anomalies.
6. **Synthetic Audio Analysis (Prototype)**: Acoustic frequency and pitch variance scanner inspecting audio recordings for synthetic speech markers.

---


