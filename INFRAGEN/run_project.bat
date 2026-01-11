@echo off
cd /d %~dp0

echo ====================================
echo Starting INFRAGEN Full Stack System
echo ====================================

REM --- Start Backend ---
echo Starting Backend...
start cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload"

REM --- Start Frontend ---
echo Starting Frontend...
start cmd /k "cd frontend && npm run dev"

REM --- Wait for servers to boot ---
echo Waiting for servers to start...
timeout /t 6 > nul

REM --- Open Browser ---
start http://localhost:5173
start http://localhost:8000/docs

echo ====================================
echo INFRAGEN is READY 🚀
echo ====================================
