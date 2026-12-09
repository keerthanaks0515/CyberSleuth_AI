@echo off
title CyberSleuth AI - Launcher
cd /d "%~dp0"
echo ====================================================
echo Launching CyberSleuth AI (Backend + Frontend)...
echo ====================================================
start "CyberSleuth AI Backend" cmd /k run_backend.bat
start "CyberSleuth AI Frontend" cmd /k run_frontend.bat
echo Both services are starting!
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
