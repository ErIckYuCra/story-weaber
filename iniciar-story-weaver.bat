@echo off
setlocal
cd /d "%~dp0"

rem Si el servidor ya esta corriendo en el puerto 3000, solo abre el navegador.
netstat -ano | findstr ":3000" | findstr "LISTENING" >nul
if %errorlevel%==0 (
    start "" "http://localhost:3000"
) else (
    start "Story Weaver - servidor" cmd /k npm run dev
    timeout /t 6 /nobreak >nul
    start "" "http://localhost:3000"
)
