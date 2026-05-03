@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (
  echo Usage: drag and drop one .srt file onto this script.
  pause
  exit /b 1
)
node "%~dp0src\cli.mjs" "%~1"
if errorlevel 1 (
  pause
  exit /b 1
)
echo.
echo OK - subtitle file updated: "%~1"
pause
