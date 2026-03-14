@echo off
echo ========================================
echo AI Co-Pilot for CSC Operators
echo Quick Start Script
echo ========================================
echo.

echo [1/4] Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed!
    echo Please install Python 3.8 or higher from python.org
    pause
    exit /b 1
)
echo.

echo [2/4] Checking Node.js installation...
node --version
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from nodejs.org
    pause
    exit /b 1
)
echo.

echo [3/4] Setting up Backend...
cd backend
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing Python dependencies...
pip install -r requirements.txt

echo Starting Backend Server...
start cmd /k "cd /d %CD% && venv\Scripts\activate && python main.py"

cd ..
echo.

echo [4/4] Setting up Frontend...
cd frontend

if not exist node_modules (
    echo Installing Node.js dependencies...
    call npm install
)

echo Starting Frontend Server...
start cmd /k "cd /d %CD% && npm start"

cd ..
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Backend running at: http://localhost:8000
echo Frontend running at: http://localhost:3000
echo.
echo Login credentials:
echo Username: operator
echo Password: demo123
echo.
echo Press any key to exit...
pause > nul
