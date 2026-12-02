@echo off
chcp 65001 >nul
title NovaMart - servidor local
rem Levanta el frontend de NovaMart en http://localhost:5173
rem Busca, en orden: Node.js en el PATH, Node.js en C:\Program Files\nodejs, Bun en %USERPROFILE%\.bun
cd /d "%~dp0frontend"
set COREPACK_ENABLE_DOWNLOAD_PROMPT=0

if exist "C:\Program Files\nodejs\node.exe" set "PATH=C:\Program Files\nodejs;%PATH%"
where node >nul 2>nul
if not errorlevel 1 goto USAR_NODE

if exist "%USERPROFILE%\.bun\bin\bun.exe" goto USAR_BUN

echo.
echo [X] No se encontro Node.js ni Bun en esta PC.
echo     Instala Node.js LTS desde https://nodejs.org y volve a abrir este archivo.
echo.
pause
exit /b 1

:USAR_NODE
echo [1/3] Usando Node.js
node -v
echo.
echo [2/3] Instalando dependencias...
call corepack pnpm install
if errorlevel 1 goto ERROR
echo.
echo [3/3] Iniciando NovaMart. Se abre el navegador solo.
echo      Para detenerlo: cerra esta ventana o presiona Ctrl+C.
echo.
call corepack pnpm dev --open
pause
exit /b 0

:USAR_BUN
set "BUN=%USERPROFILE%\.bun\bin\bun.exe"
echo [1/3] No hay Node.js: usando Bun
"%BUN%" --version
echo.
echo [2/3] Instalando dependencias con Bun...
"%BUN%" install
if errorlevel 1 goto ERROR
echo.
echo [3/3] Iniciando NovaMart. Se abre el navegador solo.
echo      Para detenerlo: cerra esta ventana o presiona Ctrl+C.
echo.
"%BUN%" x --bun vite --open
pause
exit /b 0

:ERROR
echo.
echo [X] Fallo la instalacion. Copia el error de arriba y pasaselo a Claude.
pause
exit /b 1
