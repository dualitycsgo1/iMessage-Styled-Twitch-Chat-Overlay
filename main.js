const { app, BrowserWindow, ipcMain, Menu, Tray } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let settingsWindow;
let tray;
let serverProcess = null;

// Path to config file
const configPath = path.join(app.getPath('userData'), 'config.json');

// Default configuration
const defaultConfig = {
  TWITCH_USERNAME: '',
  TWITCH_OAUTH_TOKEN: '',
  TWITCH_CHANNEL: '',
  WS_PORT: '9999'
};

// ============================================
// Configuration Management
// ============================================

function loadConfig() {
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf8');
      return { ...defaultConfig, ...JSON.parse(data) };
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
  return defaultConfig;
}

function saveConfig(config) {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving config:', error);
    return false;
  }
}

// ============================================
// Server Management
// ============================================

function startServer() {
  if (serverProcess) {
    console.log('Server already running');
    return;
  }

  const config = loadConfig();
  
  // Validate configuration
  if (!config.TWITCH_USERNAME || !config.TWITCH_OAUTH_TOKEN || !config.TWITCH_CHANNEL) {
    console.error('Missing required configuration');
    if (mainWindow) {
      mainWindow.webContents.send('server-status', { 
        running: false, 
        error: 'Missing required credentials. Please configure your settings.' 
      });
    }
    return;
  }
  
  // Set environment variables
  process.env.TWITCH_USERNAME = config.TWITCH_USERNAME;
  process.env.TWITCH_OAUTH_TOKEN = config.TWITCH_OAUTH_TOKEN;
  process.env.TWITCH_CHANNEL = config.TWITCH_CHANNEL;
  process.env.WS_PORT = config.WS_PORT;

  try {
    // Load and start the server
    const serverModule = require('./server.js');
    serverProcess = { active: true };
    
    if (mainWindow) {
      mainWindow.webContents.send('server-status', { running: true });
    }
    
    console.log('Server started');
  } catch (error) {
    console.error('Failed to start server:', error);
    serverProcess = null;
    if (mainWindow) {
      mainWindow.webContents.send('server-status', { running: false, error: error.message });
    }
  }
}

function stopServer() {
  if (!serverProcess) {
    return;
  }

  // Gracefully stop the server
  process.emit('SIGINT');
  serverProcess = null;
  
  if (mainWindow) {
    mainWindow.webContents.send('server-status', { running: false });
  }
  
  console.log('Server stopped');
}

// ============================================
// Window Management
// ============================================

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 500,
    height: 400,
    minWidth: 400,
    minHeight: 350,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, 'assets/icon.png')
  });

  mainWindow.loadFile('settings.html');

  mainWindow.on('close', (e) => {
    // Stop server when closing
    stopServer();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    // Quit the entire app when main window is closed
    app.quit();
  });

  // Remove menu bar
  mainWindow.setMenuBarVisibility(false);
}

function createSettingsWindow() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 500,
    height: 400,
    parent: mainWindow,
    modal: true,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  settingsWindow.loadFile('settings.html');

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });

  settingsWindow.setMenuBarVisibility(false);
}

function createTray() {
  tray = new Tray(path.join(__dirname, 'assets/icon.png'));
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show App',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
        } else {
          createMainWindow();
        }
      }
    },
    {
      label: 'Start Server',
      click: startServer
    },
    {
      label: 'Stop Server',
      click: stopServer
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        stopServer();
        app.quit();
      }
    }
  ]);

  tray.setToolTip('Twitcher Chat Overlay');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      mainWindow.show();
    } else {
      createMainWindow();
    }
  });
}

// ============================================
// IPC Handlers
// ============================================

ipcMain.handle('get-config', () => {
  return loadConfig();
});

ipcMain.handle('save-config', (event, config) => {
  const success = saveConfig(config);
  if (success) {
    // Restart server with new config
    if (serverProcess) {
      stopServer();
      setTimeout(() => startServer(), 500);
    }
  }
  return success;
});

ipcMain.handle('start-server', () => {
  startServer();
  return { success: true };
});

ipcMain.handle('stop-server', () => {
  stopServer();
  return { success: true };
});

ipcMain.handle('get-server-status', () => {
  return { running: serverProcess !== null };
});

ipcMain.handle('open-overlay', () => {
  const overlayWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    webPreferences: {
      nodeIntegration: false
    }
  });

  overlayWindow.loadFile('imessage-overlay.html');
  
  return { success: true };
});

ipcMain.handle('get-overlay-url', () => {
  return `file:///${path.join(__dirname, 'imessage-overlay.html').replace(/\\/g, '/')}`;
});

// ============================================
// App Lifecycle
// ============================================

app.whenReady().then(() => {
  createMainWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // Quit app when all windows are closed (on all platforms)
  stopServer();
  app.quit();
});

app.on('before-quit', () => {
  stopServer();
});
