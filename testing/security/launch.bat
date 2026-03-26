@echo off
:: RRLMS Security & Compliance Testing — one-click launcher
:: Double-click this file to open the Security Testing GUI in your browser.
::
:: Requirements:
::   - Node.js 18+ must be installed
::   - The RRLMS backend must be running (start-local-testing.bat or npm run api)
::
:: The GUI will open automatically at http://localhost:7734

title RRLMS Security Testing

cd /d "%~dp0..\.."

echo.
echo  Checking Node.js...
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo  ERROR: Node.js is not installed or not on PATH.
    echo  Download from: https://nodejs.org
    pause
    exit /b 1
)

echo  Starting security test server...
echo  The browser will open automatically.
echo  Press Ctrl+C in this window to stop.
echo.

node testing/security/launch.mjs

pause
