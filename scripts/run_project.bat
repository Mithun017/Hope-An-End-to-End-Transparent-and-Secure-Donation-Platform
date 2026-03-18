@echo off
echo ========================================
echo   Hope Donation Platform Startup
echo ========================================
echo.

REM Save root directory
set ROOT_DIR=%~dp0..

echo.
echo ========================================
echo   Starting Backend Server...
echo ========================================
echo.

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ERROR: Python not found. Please install Python 3.11+
    pause
    exit /b 1
)

REM Install Python dependencies
cd /d "%ROOT_DIR%\backend"
echo Installing Python dependencies...
pip install -r requirements.txt --quiet

REM Copy .env.example to .env if .env doesn't exist (if it still exists in some form)
if not exist ".env" (
    echo ERROR: .env file is missing in backend directory.
    echo Please create it based on your requirements.
    echo.
    pause
    exit /b 1
)

REM Start backend in new window
echo Starting FastAPI backend on port 8000...
start cmd /k "title Hope Backend && echo Backend server starting... && cd /d "%ROOT_DIR%\backend" && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

cd /d "%ROOT_DIR%"

echo.
echo ========================================
echo   Starting Frontend Server...
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ERROR: Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)

cd /d "%ROOT_DIR%\frontend"

REM Install Node dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing Node dependencies...
    call npm install
)

REM Start frontend in new window
echo Starting React frontend on port 5173...
start cmd /k "title Hope Frontend && echo Frontend server starting... && cd /d "%ROOT_DIR%\frontend" && npm run dev"

cd /d "%ROOT_DIR%"

REM Wait for servers to start then open browser
echo.
echo Waiting for servers to start...
timeout /t 5 /nobreak >nul
echo Opening browser...
start http://localhost:5173

echo.
echo ========================================
echo   Servers Started!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:8000/docs
echo.
echo ========================================
echo   Manual Cloud Deployment Note
echo ========================================
echo.
echo Terraform has been removed. 
echo Please configure your AWS environment manually.
echo.

:done
cd /d "%ROOT_DIR%"
echo.
echo Press any key to exit this window...
pause >nul
