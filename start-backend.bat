@echo off
cd /d "%~dp0"
.venv\Scripts\python.exe -m uvicorn Server.app.api.main:app --reload --port 8000
pause
