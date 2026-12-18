@echo off
cd /d "%~dp0"

set PHP=
for %%D in (C D E F) do if exist "%%D:\xampp\php\php.exe" if not defined PHP set "PHP=%%D:\xampp\php\php.exe"
if not defined PHP where php >nul 2>nul && set "PHP=php"
if not defined PHP (
  echo PHP not found. Install XAMPP or add PHP to PATH.
  pause
  exit /b
)
echo Using PHP: %PHP%

start "PHP server" cmd /k ""%PHP%" -S 127.0.0.1:8000 -t backend"
start "React server" cmd /k "npm run dev"
timeout /t 5 >nul
start http://localhost:5173
