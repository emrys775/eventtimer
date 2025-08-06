@echo off
echo Installing Countdown Timer Application...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Node.js is not installed. Please install Node.js from https://nodejs.org/
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

REM Install dependencies
echo Installing dependencies...
npm install
if %ERRORLEVEL% neq 0 (
    echo Failed to install dependencies.
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

echo.
echo Dependencies installed successfully!
echo.

REM Ask if user wants to run in development mode or build for installation
echo Choose an option:
echo 1. Run in development mode
echo 2. Build installation package
echo 3. Create portable version (no installation required)
echo.

set /p option="Enter option (1, 2, or 3): "

if "%option%"=="1" (
    echo.
    echo Starting Countdown Timer in development mode...
    npm start
) else if "%option%"=="2" (
    echo.
    echo Building Countdown Timer installation package...
    npm run build
    echo.
    echo Build completed! You can find the installer in the dist folder.
    echo.
    echo Press any key to exit...
    pause >nul
) else if "%option%"=="3" (
    echo.
    echo Creating portable version of Countdown Timer...
    npm run export-portable
    echo.
    echo Portable version created! You can find it in the dist folder.
    echo.
    echo Press any key to exit...
    pause >nul
) else (
    echo.
    echo Invalid option selected.
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)