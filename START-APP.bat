@echo off
title Cyber Cafe Management System - Launcher
echo ================================================
echo   Cyber Cafe Management System
echo   Starting Backend and Frontend...
echo ================================================
echo.

:: Start Backend in a new window
echo [1/2] Starting Spring Boot Backend...
start "Cyber Cafe Backend" cmd /k "cd /d C:\Users\Admin\Documents\Cyber_Cafe_Management_System_FullStack\backend && mvn spring-boot:run"

:: Wait 20 seconds for backend to initialize
echo Waiting 20 seconds for backend to start...
timeout /t 20 /nobreak

:: Start Frontend in a new window
echo [2/2] Starting React Frontend...
start "Cyber Cafe Frontend" cmd /k "cd /d C:\Users\Admin\Documents\Cyber_Cafe_Management_System_FullStack\frontend && npm run dev"

:: Wait 5 seconds then open browser
timeout /t 5 /nobreak
echo Opening browser...
start http://localhost:3000

echo.
echo ================================================
echo   Both servers are running!
echo   Backend  : http://localhost:8080
echo   Frontend : http://localhost:3000
echo   Swagger  : http://localhost:8080/swagger-ui/index.html
echo ================================================
echo.
echo Close this window anytime. The servers keep running in their own windows.
pause
