@echo off
cd /d "%~dp0"
title RandomChooser
echo ========================================
echo    RandomChooser - Local Server
echo ========================================
echo.
where node >nul 2>&1
if errorlevel 1 (
    echo [Error] Node.js not found
    pause
    exit /b 1
)
echo Starting server...
echo Open in browser: http://127.0.0.1:8080/
echo Close this window to stop.
echo.
start "" http://127.0.0.1:8080/
node server.js 8080
