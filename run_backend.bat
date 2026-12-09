@echo off
title CyberSleuth AI - Backend API (FastAPI)
cd /d "%~dp0"
echo ====================================================
echo Starting CyberSleuth AI Backend on 0.0.0.0:8000
echo Local access: http://127.0.0.1:8000
echo API Docs:     http://127.0.0.1:8000/docs
echo ====================================================

set "VENV_PYTHON=%~dp0.venv\Scripts\python.exe"

if exist "%VENV_PYTHON%" (
    echo Using virtual environment: %VENV_PYTHON%
    "%VENV_PYTHON%" -m uvicorn app.main:app --app-dir "%~dp0backend" --host 0.0.0.0 --port 8000 --reload
) else (
    echo WARNING: .venv not found, falling back to system Python.
    echo Please run: python -m venv .venv ^&^& .venv\Scripts\pip install -r backend\requirements.txt
    python -m uvicorn app.main:app --app-dir "%~dp0backend" --host 0.0.0.0 --port 8000 --reload
)
pause
