@echo off
setlocal

cd /d "%~dp0"

set "BACKEND_PORT=3001"
set "FRONTEND_PORT=5173"
set "LOCAL_AUTH_MODE=fake-user"
set "LOCAL_DEV_USER_NAME=Admin User"
set "LOCAL_DEV_USER_EMAIL=admin-1@rrlms.local"
set "LOCAL_DEV_USER_TOKEN=local-dev-admin-token"

if not exist "%CD%\.venv\Scripts\python.exe" (
    echo Python virtual environment not found at .venv\Scripts\python.exe
    echo Create it and install backend dependencies before starting local testing.
    echo Example:
    echo   py -m venv .venv
    echo   .venv\Scripts\pip install -r requirements.txt
    exit /b 1
)

call :verify_venv_python
if errorlevel 1 exit /b 1

where npm >nul 2>nul
if errorlevel 1 (
    echo npm was not found on PATH.
    echo Install Node.js and ensure npm is available before starting local testing.
    exit /b 1
)

if not exist "%CD%\node_modules" (
    echo Frontend dependencies are missing.
    echo Run npm install and then rerun this script.
    exit /b 1
)

call :prepare_backend_port
if errorlevel 1 exit /b 1

call :prepare_frontend_port
if errorlevel 1 exit /b 1

set "API_AUTH_ENV=set RRLMS_LOCAL_DEV_AUTH_MODE=%LOCAL_AUTH_MODE% && set RRLMS_LOCAL_DEV_USER_NAME=%LOCAL_DEV_USER_NAME% && set RRLMS_LOCAL_DEV_USER_EMAIL=%LOCAL_DEV_USER_EMAIL% && set RRLMS_LOCAL_DEV_USER_TOKEN=%LOCAL_DEV_USER_TOKEN% && set RRLMS_SYSTEM_ACTOR_NAME=RRLMS System && set RRLMS_SYSTEM_ACTOR_EMAIL=system@rrlms.local && set RRLMS_SYSTEM_ACTOR_ROLE=ADMIN && "

if /I "%LOCAL_AUTH_MODE%"=="fake-user" (
    set "API_AUTH_ENV=%API_AUTH_ENV%set RRLMS_USE_DATABRICKS_USER_AUTH=true && "
) else (
    set "API_AUTH_ENV=%API_AUTH_ENV%set RRLMS_USE_DATABRICKS_USER_AUTH=false && "
)

start "RRLMS API" cmd /k "cd /d ""%CD%"" && set RRLMS_DATA_BACKEND=sqlite && set RRLMS_ENABLE_DEV_SEED=true && %API_AUTH_ENV%set RRLMS_CORS_ORIGIN=http://localhost:%FRONTEND_PORT% && set RRLMS_APP_BASE_URL=http://localhost:%BACKEND_PORT% && set RRLMS_API_PORT=%BACKEND_PORT% && set RRLMS_SERVE_FRONTEND=false && ""%CD%\.venv\Scripts\python.exe"" scripts\bootstrap_runtime.py && ""%CD%\.venv\Scripts\python.exe"" -m backend.app.main"

start "RRLMS Frontend" cmd /k "cd /d ""%CD%"" && set RRLMS_API_PROXY_TARGET=http://localhost:%BACKEND_PORT% && npm run dev -- --port %FRONTEND_PORT%"

echo Local testing windows started.
echo Local auth mode: %LOCAL_AUTH_MODE%
if /I "%LOCAL_AUTH_MODE%"=="fake-user" (
    echo Fake local user: %LOCAL_DEV_USER_NAME% ^<%LOCAL_DEV_USER_EMAIL%^>
) else (
    echo Access checks bypassed through the explicit local system actor.
)
echo Frontend: http://localhost:%FRONTEND_PORT%
echo API health: http://localhost:%BACKEND_PORT%/api/health
echo Change LOCAL_AUTH_MODE at the top of this file to switch between bypass and fake-user modes.

endlocal
exit /b 0

:verify_venv_python
"%CD%\.venv\Scripts\python.exe" --version >nul 2>nul
if errorlevel 1 (
    echo Python virtual environment exists, but .venv\Scripts\python.exe is not usable.
    echo Recreate the virtual environment and reinstall backend dependencies.
    echo Example:
    echo   python -m venv .venv
    echo   .venv\Scripts\python.exe -m pip install -r requirements.txt
    exit /b 1
)

"%CD%\.venv\Scripts\python.exe" -c "import databricks.sdk, fastapi, uvicorn, httpx" >nul 2>nul
if errorlevel 1 (
    echo Python virtual environment is missing required backend dependencies.
    echo Install them with:
    echo   .venv\Scripts\python.exe -m pip install -r requirements.txt
    exit /b 1
)

exit /b 0

:prepare_backend_port
for /f "usebackq delims=" %%P in (`powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$port = %BACKEND_PORT%;" ^
    "$conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1;" ^
    "if (-not $conn) { Write-Output $port; exit 0 }" ^
    "$proc = Get-CimInstance Win32_Process | Where-Object ProcessId -eq $conn.OwningProcess;" ^
    "$commandLine = [string]$proc.CommandLine;" ^
    "if ($commandLine -like '*backend.app.main*') {" ^
    "  Write-Host ('Stopping stale RRLMS API listener on port ' + $port + ' (PID ' + $proc.ProcessId + ')');" ^
    "  Stop-Process -Id $proc.ProcessId -Force;" ^
    "  Start-Sleep -Milliseconds 750;" ^
    "  Write-Output $port;" ^
    "  exit 0" ^
    "}" ^
    "for ($candidate = $port + 1; $candidate -le $port + 20; $candidate++) {" ^
    "  if (-not (Get-NetTCPConnection -LocalPort $candidate -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1)) {" ^
    "    Write-Host ('Port ' + $port + ' is in use by PID ' + $proc.ProcessId + '; using backend port ' + $candidate);" ^
    "    Write-Output $candidate;" ^
    "    exit 0" ^
    "  }" ^
    "}" ^
    "Write-Error ('No backend port available from ' + ($port + 1) + ' to ' + ($port + 20));" ^
    "exit 1"`) do set "BACKEND_PORT=%%P"

exit /b %ERRORLEVEL%

:prepare_frontend_port
for /f "usebackq delims=" %%P in (`powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$port = %FRONTEND_PORT%;" ^
    "$conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1;" ^
    "if (-not $conn) { Write-Output $port; exit 0 }" ^
    "$proc = Get-CimInstance Win32_Process | Where-Object ProcessId -eq $conn.OwningProcess;" ^
    "$commandLine = [string]$proc.CommandLine;" ^
    "if ($commandLine -like '*vite*') {" ^
    "  Write-Host ('Stopping stale RRLMS Frontend listener on port ' + $port + ' (PID ' + $proc.ProcessId + ')');" ^
    "  Stop-Process -Id $proc.ProcessId -Force;" ^
    "  Start-Sleep -Milliseconds 750;" ^
    "  Write-Output $port;" ^
    "  exit 0" ^
    "}" ^
    "for ($candidate = $port + 1; $candidate -le $port + 20; $candidate++) {" ^
    "  if (-not (Get-NetTCPConnection -LocalPort $candidate -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1)) {" ^
    "    Write-Host ('Port ' + $port + ' is in use by PID ' + $proc.ProcessId + '; using frontend port ' + $candidate);" ^
    "    Write-Output $candidate;" ^
    "    exit 0" ^
    "  }" ^
    "}" ^
    "Write-Error ('No frontend port available from ' + ($port + 1) + ' to ' + ($port + 20));" ^
    "exit 1"`) do set "FRONTEND_PORT=%%P"

exit /b %ERRORLEVEL%
