@echo off
rem Cai dependency va chay frontend (Vite) tai http://localhost:5173
cd /d "%~dp0"

call npm install
if errorlevel 1 (
  echo npm install that bai.
  pause
  exit /b 1
)

call npm run dev
pause
