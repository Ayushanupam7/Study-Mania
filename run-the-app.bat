


@echo off
title Study Mania - Learning Management System
mode con: cols=120 lines=30
color 0B

:: Center the window
powershell -command "$H=get-host;$W=$H.ui.rawui;$B=$W.buffersize;$B.width=120;$B.height=9000;$W.buffersize=$B;$W=$W.windowsize;$W.width=120;$W.height=30;$H.ui.rawui.windowsize=$W"

echo ===================================================
echo           WELCOME TO STUDY MANIA v3.0.0
echo ===================================================
echo.

echo Please wait while we prepare your study environment...
timeout /t 3 /nobreak > nul

:: Check if Node.js is installed
node --version > nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH.
    echo Please install Node.js and try again.
    pause
    exit /b 1
)

:: Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo Installing dependencies...
    npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ERROR: Failed to install dependencies.
        pause
        exit /b 1
    )
)

echo Launching Backend...
start cmd /k "title Study Mania - Backend Server && color 0A && npm run dev"

timeout /t 2 > nul

echo Launching Frontend...
start cmd /k "title Study Mania - Frontend Server && color 0E && npm run build && npm run start"

echo.
echo All systems starting... Opening your browser at http://localhost:3000
timeout /t 5 > nul
start http://localhost:3000

echo.
echo Study Mania is now running!
echo Backend: http://localhost:3000/api
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit this window (servers will continue running)...
pause > nul
