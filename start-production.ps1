# Micraft Lead Intelligence Platform — Production Start Script
# Runs backend API on port 8000 and Next.js frontend production server on port 3000

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "🚀 Launching Micraft Lead Intelligence Platform (Production Mode)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

$ROOT_DIR = $PSScriptRoot

# 1. Start FastAPI Backend in background process
Write-Host "[1/2] Starting FastAPI Backend on http://localhost:8000..." -ForegroundColor Green
$backendProc = Start-Process -FilePath "$ROOT_DIR\backend\.venv\Scripts\python.exe" -ArgumentList "-m uvicorn app.main:app --host 0.0.0.0 --port 8000" -WorkingDirectory "$ROOT_DIR\backend" -PassThru -NoNewWindow

Start-Sleep -Seconds 3

# 2. Start Next.js Frontend Standalone Server
Write-Host "[2/2] Starting Next.js Standalone Frontend on http://localhost:3000..." -ForegroundColor Green
$env:PORT = "3000"
$env:HOSTNAME = "0.0.0.0"
$env:NODE_ENV = "production"

Write-Host "`n✅ Platform Live at:" -ForegroundColor Yellow
Write-Host " 👉 Frontend UI:  http://localhost:3000" -ForegroundColor White
Write-Host " 👉 Backend API:  http://localhost:8000" -ForegroundColor White
Write-Host " 👉 API Documentation: http://localhost:8000/docs" -ForegroundColor White
Write-Host "`nPress Ctrl+C to terminate application services.`n" -ForegroundColor Gray

Write-Host "Starting Next.js Production Server..." -ForegroundColor Green
Set-Location -Path "$ROOT_DIR\frontend"
& npm start
