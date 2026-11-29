@echo off
cd /d "%~dp0"
echo Starting Level 04 Roast Fish (SuperSonic Audio Engine)...
start "" "http://127.0.0.1:4104/"
node server.cjs
pause
