@echo off
echo ====================================
echo Stopping INFRAGEN...
echo ====================================

REM Kill backend (python / uvicorn)
taskkill /F /IM python.exe > nul 2>&1

REM Kill frontend (node / vite)
taskkill /F /IM node.exe > nul 2>&1

echo ====================================
echo INFRAGEN stopped successfully.
echo ====================================

timeout /t 2 > nul
