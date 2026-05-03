# Inicio rapido del Portafolio Santiago Sanabria

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   PORTAFOLIO - INICIO" -ForegroundColor White
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Verify Node.js
try {
    $nodeVersion = node --version 2>$null
    Write-Host "[OK] Node.js detectado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js no esta instalado." -ForegroundColor Red
    Write-Host "Por favor instala Node.js desde: https://nodejs.org/es" -ForegroundColor Yellow
    Write-Host "Elige la version LTS (recomendada)." -ForegroundColor Yellow
    Start-Process "https://nodejs.org/es"
    pause
    exit 1
}

Write-Host ""

# Verify dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependencias..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Fallo la instalacion" -ForegroundColor Red
        pause
        exit 1
    }
    Write-Host "[OK] Dependencias instaladas." -ForegroundColor Green
} else {
    Write-Host "[OK] Dependencias ya instaladas." -ForegroundColor Green
}

Write-Host ""

# Create .env if not exists
if (-not (Test-Path ".env")) {
    Write-Host "Creando archivo .env desde ejemplo..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "[IMPORTANTE] Edita el archivo .env y agrega tu RESEND_API_KEY" -ForegroundColor Magenta
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   INICIANDO SERVIDOR..." -ForegroundColor White
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "El portafolio estara disponible en:" -ForegroundColor Green
Write-Host "  http://localhost:3000" -ForegroundColor Cyan
Write-Host "  Panel admin: http://localhost:3000/admin" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona Ctrl+C para detener el servidor" -ForegroundColor Yellow
Write-Host ""

npm start
