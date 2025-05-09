@echo off
title Study Mania
mode con: cols=120 lines=30
color 0B

:: Center the window
powershell -command "$H=get-host;$W=$H.ui.rawui;$B=$W.buffersize;$B.width=120;$B.height=9000;$W.buffersize=$B;$W=$W.windowsize;$W.width=120;$W.height=30;$H.ui.rawui.windowsize=$W"

echo Starting Study Mania...
echo.

echo Please wait while we prepare your study environment...
timeout /t 3 /nobreak > nul

echo Launching Backend...
start cmd /k "cd server && npm install && npm run start"

timeout /t 2 > nul

echo Launching Frontend...
start cmd /k "cd client && npm install && npm run dev"

echo.
echo All systems starting... Opening your browser at http://localhost:3000
timeout /t 1 > nul
start http://localhost:3000
