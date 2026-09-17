# Micraft Lead Intelligence Platform — Persistent Hot Reload Dev Server
# Starts FastAPI Backend with Uvicorn Auto-Reload and Next.js Frontend with Fast Refresh

Write-Host '============================================================' -ForegroundColor Cyan
Write-Host '  MICRAFT LEAD INTELLIGENCE — PERSISTENT DEV SERVER' -ForegroundColor Cyan
Write-Host '  Hot Reload / Fast Refresh / Auto-Reload Active' -ForegroundColor Cyan
Write-Host '============================================================' -ForegroundColor Cyan

$ROOT_DIR = if ($PSScriptRoot -and (Test-Path $PSScriptRoot)) { $PSScriptRoot } else { (Get-Location).Path }
$backendDir = Join-Path $ROOT_DIR 'backend'
$frontendDir = Join-Path $ROOT_DIR 'frontend'

# -- 1. Check Prerequisites ---------------------------------------------------
$pythonCmd = 'py.exe'
$pythonArgsPrefix = '-3.13'
$venvPython = Join-Path $backendDir '.venv\Scripts\python.exe'

if (Test-Path $venvPython) {
    $pythonCmd = $venvPython
    $pythonArgsPrefix = ''
    Write-Host '[*] Using backend virtual environment' -ForegroundColor DarkGray
} else {
    Write-Host '[*] Using Python 3.13 with installed platform dependencies.' -ForegroundColor DarkGray
}

$frontendNodeModules = Join-Path $frontendDir 'node_modules'
if (-not (Test-Path $frontendNodeModules)) {
    Write-Host '[!] Notice: frontend/node_modules not found. Installing frontend dependencies...' -ForegroundColor Yellow
    Push-Location $frontendDir
    npm install
    Pop-Location
}

# -- 2. Clean up any stale processes on ports 8000 or 3000 ---------------------
Write-Host '[*] Checking for stale ports (8000, 3000)...' -ForegroundColor DarkGray
try {
    $staleConnections = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 8000, 3000 }
    foreach ($conn in $staleConnections) {
        $pidToKill = $conn.OwningProcess
        if ($pidToKill -gt 0 -and $pidToKill -ne $PID) {
            Write-Host "    Terminating previous process on port $($conn.LocalPort) (PID: $pidToKill)..." -ForegroundColor Yellow
            Stop-Process -Id $pidToKill -Force -ErrorAction SilentlyContinue
        }
    }
} catch {
    # Non-blocking
}

# -- 3. Configure Hot-Reload Environment Variables -----------------------------
$env:NODE_ENV = 'development'
$env:PORT = '3000'
$env:HOSTNAME = '0.0.0.0'
$env:WATCHPACK_POLLING = 'true'
$env:CHOKIDAR_USEPOLLING = 'true'
$env:WATCHFILES_FORCE_POLLING = 'true'
$env:INTERNAL_API_URL = 'http://localhost:8000'
$env:NEXT_PUBLIC_API_URL = 'http://localhost:8000/api/v1'
$appDir = Join-Path $backendDir 'app'
$env:PYTHONPATH = $backendDir + ';' + $appDir

# -- 4. Start FastAPI Backend with Auto-Reload ---------------------------------
Write-Host '[1/2] Starting FastAPI Backend (Uvicorn Auto-Reload enabled)...' -ForegroundColor Green
$backendArgs = ($pythonArgsPrefix + ' -m uvicorn app.main:app --reload --reload-dir app --host 0.0.0.0 --port 8000').Trim()
$backendProc = Start-Process -FilePath $pythonCmd -ArgumentList $backendArgs -WorkingDirectory $backendDir -PassThru -NoNewWindow

Start-Sleep -Seconds 2

# -- 5. Start Next.js Frontend with Fast Refresh -------------------------------
Write-Host '[2/2] Starting Next.js App Router (Fast Refresh enabled)...' -ForegroundColor Green
$frontendProc = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c npm run dev' -WorkingDirectory $frontendDir -PassThru -NoNewWindow

Start-Sleep -Seconds 2

# -- 6. Display Operational Dashboard -----------------------------------------
Write-Host '============================================================' -ForegroundColor Green
Write-Host '  SERVICES ARE LIVE AND PERSISTENTLY WATCHING FOR CHANGES' -ForegroundColor Green
Write-Host '============================================================' -ForegroundColor Green
Write-Host '  [>] Frontend UI:          http://localhost:3000' -ForegroundColor White
Write-Host '  [>] Backend API:          http://localhost:8000' -ForegroundColor White
Write-Host '  [>] Interactive API Docs: http://localhost:8000/docs' -ForegroundColor White
Write-Host '  [>] WebSocket Pipeline:   ws://localhost:8000/ws/pipeline' -ForegroundColor White
Write-Host ' HOT RELOAD ACTIVE:' -ForegroundColor Cyan
Write-Host '  * Frontend edits to .tsx / .css reflect in browser within 1s (Fast Refresh)' -ForegroundColor DarkCyan
Write-Host '  * Backend edits to .py trigger auto-reload in uvicorn automatically' -ForegroundColor DarkCyan
Write-Host '  * NO manual restarts needed during development!' -ForegroundColor DarkCyan
Write-Host 'Press Ctrl+C in this terminal to terminate all dev services cleanly.' -ForegroundColor Gray

# -- 7. Process Monitor & Clean Termination -----------------------------------
try {
    while ($true) {
        Start-Sleep -Seconds 2
        if ($backendProc.HasExited) {
            Write-Host "[!] Backend process exited unexpectedly with code $($backendProc.ExitCode)." -ForegroundColor Red
            break
        }
        if ($frontendProc.HasExited) {
            Write-Host "[!] Frontend process exited unexpectedly with code $($frontendProc.ExitCode)." -ForegroundColor Red
            break
        }
    }
} finally {
    Write-Host '[*] Stopping development servers gracefully...' -ForegroundColor Yellow
    if ($backendProc -and -not $backendProc.HasExited) {
        Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue
    }
    if ($frontendProc -and -not $frontendProc.HasExited) {
        Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue
    }
    try {
        $leftovers = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 8000, 3000 }
        foreach ($conn in $leftovers) {
            if ($conn.OwningProcess -gt 0 -and $conn.OwningProcess -ne $PID) {
                Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
            }
        }
    } catch {}
    Write-Host '[OK] Dev servers stopped cleanly. Ready for next session.' -ForegroundColor Green
}
