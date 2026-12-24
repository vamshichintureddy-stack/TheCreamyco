@echo off
cd /d "%~dp0"
echo Saving a copy of the website data...
call npm run backup
echo.
pause
