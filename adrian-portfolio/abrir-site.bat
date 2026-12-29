@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale o Node.js em https://nodejs.org para usar este atalho. & pause & exit /b)
start "" http://localhost:5050
node servidor.js
pause
