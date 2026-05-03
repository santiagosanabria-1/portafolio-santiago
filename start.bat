@echo off
chcp 65001 >nul
echo ================================================
echo   PORTAFOLIO SANTIAGO SANABRIA - INICIO
echo ================================================
echo.

REM Verify Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js no esta instalado.
  echo.
  echo Por favor instala Node.js desde: https://nodejs.org/es
  echo Elige la version LTS (recomendada).
  echo.
  pause
  start https://nodejs.org/es
  exit /b 1
)

echo [OK] Node.js detectado:
node --version
echo.

REM Verify dependencies
if not exist "node_modules\" (
  echo Instalando dependencias...
  call npm install
  if %errorlevel% neq 0 (
    echo [ERROR] Fallo la instalacion de dependencias.
    pause
    exit /b 1
  )
  echo [OK] Dependencias instaladas.
) else (
  echo [OK] Dependencias ya instaladas.
)
echo.

REM Create .env if not exists
if not exist ".env" (
  echo Creando archivo .env desde ejemplo...
  copy .env.example .env >nul
  echo [IMPORTANTE] Edita el archivo .env y agrega tu RESEND_API_KEY
)
echo.

echo ================================================
echo   INICIANDO SERVIDOR...
echo ================================================
echo.
echo El portafolio estara disponible en:
echo   http://localhost:3000
echo   Panel admin: http://localhost:3000/admin
echo.
echo Presiona Ctrl+C para detener el servidor
echo.
call npm start
