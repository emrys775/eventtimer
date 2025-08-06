const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Keep a global reference of the window object to prevent it from being garbage collected
let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    fullscreen: false, // Set to true for fullscreen mode
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    backgroundColor: '#000000' // Black background
  });

  // Load the index.html file
  mainWindow.loadFile('index.html');

  // Hide the menu bar for a cleaner look
  mainWindow.setMenuBarVisibility(false);

  // Open DevTools in development mode
  // mainWindow.webContents.openDevTools();

  // Handle window close event
  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

// Create window when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();
  
  // Handle IPC messages from renderer process
  ipcMain.on('toggle-fullscreen', (event, shouldBeFullscreen) => {
    if (mainWindow) {
      mainWindow.setFullScreen(shouldBeFullscreen);
    }
  });
});

// Quit when all windows are closed
app.on('window-all-closed', function () {
  // On macOS applications keep their menu bar active until the user quits explicitly
  // with Cmd + Q. For this app, we'll exit for all platforms when closed.
  app.quit();
});

app.on('activate', function () {
  // On macOS it's common to re-create a window when the dock icon is clicked
  if (mainWindow === null) createWindow();
});