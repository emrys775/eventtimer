# Countdown Timer - Installation Guide

## Quick Installation (Windows)

1. Double-click the `install_and_run.bat` file
2. Follow the on-screen instructions
3. Choose one of the following options:
   - Option 1: Run in development mode
   - Option 2: Build an installer package
   - Option 3: Create a portable version (no installation required)

## Manual Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or later)
- npm (comes with Node.js)

### Steps

1. Open a command prompt (cmd) or PowerShell window
2. Navigate to the application folder:
   ```
   cd "path\to\countdown-timer"
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Start the application in development mode:
   ```
   npm start
   ```
   
## Building an Installer

To create a standalone Windows installer:

1. Open a command prompt in the application folder
2. Run:
   ```
   npm run build
   ```
3. The installer will be created in the `dist` folder
4. Run the `.exe` file to install the application

## Creating a Portable Version

To create a portable version that doesn't require installation:

1. Open a command prompt in the application folder
2. Run:
   ```
   npm run export-portable
   ```
3. The portable executable will be created in the `dist` folder
4. Copy the `.exe` file to any location and run it directly

## Troubleshooting

### "'node' is not recognized as an internal or external command"

- Make sure Node.js is installed correctly
- Restart your computer after installing Node.js
- Check if Node.js is in your PATH environment variable

### "Error: Cannot find module 'electron'"

- Make sure you ran `npm install` successfully
- Try running `npm install electron --save-dev` manually

### Black screen or application not starting

- Check if your graphics drivers are up to date
- Try running in windowed mode by changing `fullscreen: false` in main.js

## System Requirements

- Windows 10 or later
- 4GB RAM
- 100MB free disk space
- Display resolution: 1024x768 or higher

## Contact

If you encounter any issues not covered in this guide, please contact support.