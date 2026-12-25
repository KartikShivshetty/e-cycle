@echo off
echo ==============================================
echo E-Cycle: Initializing Database & Seed Data
echo ==============================================

set MYSQL_PATH="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

if not exist %MYSQL_PATH% (
    echo [ERROR] MySQL binary not found at default path. Checking PATH...
    set MYSQL_PATH=mysql
)

echo Applying database schema...
%MYSQL_PATH% --host=127.0.0.1 --port=3306 --user=root --password=1234 -e "source c:/E-Cycle/database/schema.sql;"
if %errorlevel% neq 0 (
    echo [ERROR] Failed to execute schema.sql. Please verify your MySQL server is running.
    pause
    exit /b %errorlevel%
)

echo Applying Bengaluru demo seed data...
%MYSQL_PATH% --host=127.0.0.1 --port=3306 --user=root --password=1234 -e "source c:/E-Cycle/database/seed.sql;"
if %errorlevel% neq 0 (
    echo [ERROR] Failed to execute seed.sql.
    pause
    exit /b %errorlevel%
)

echo.
echo [SUCCESS] Database ecycle_db initialized and seeded successfully!
pause
