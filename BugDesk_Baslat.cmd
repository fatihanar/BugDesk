@echo off
cd /d "%~dp0"
powershell -NoProfile -Command "try { $r=Invoke-WebRequest -UseBasicParsing http://127.0.0.1:4173/ -TimeoutSec 2; if($r.Content -notmatch 'BugDesk'){exit 1}; exit 0 } catch {exit 1}"
if errorlevel 1 (
  start "BugDesk yerel sunucu" cmd /k "npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort"
  timeout /t 3 /nobreak >nul
)
start "" "http://127.0.0.1:4173/"
