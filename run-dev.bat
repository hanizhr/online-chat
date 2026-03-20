@echo off
set BASEDIR=%~dp0

cd /d "%BASEDIR%root"
start /b npm run dev

cd /d "%BASEDIR%static"
start /b npm run dev

timeout /t 5 >nul

start http://localhost:5173

pause
