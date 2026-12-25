@echo off
echo ==============================================
echo Starting E-Cycle Express Backend API (Port 5000)
echo ==============================================
cd /d %~dp0backend
npm run start
pause
