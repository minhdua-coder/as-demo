@echo off
rem Build (cai dependency) va chay backend tai http://localhost:5000
cd /d "%~dp0backend"

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Da tao backend\.env tu .env.example. Hay dien DATABASE_URL va AZURE_STORAGE_CONNECTION_STRING that, roi chay lai file nay.
  notepad ".env"
  pause
  exit /b 1
)

call npm install
if errorlevel 1 (
  echo npm install that bai.
  pause
  exit /b 1
)

call npm start
pause
