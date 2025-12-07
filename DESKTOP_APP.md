# Twitcher Desktop App - Setup Instructions

## What I've Built

A complete **Electron desktop application** with:

✅ **GUI Settings Panel** - Easy configuration for Twitch credentials and port
✅ **Integrated Server** - Start/stop server from the app
✅ **System Tray** - Runs in background with tray icon
✅ **Live Status** - Real-time server status indicator
✅ **Overlay Preview** - Test overlay before using in OBS
✅ **Auto-save Config** - Settings saved to user data folder
✅ **Build Scripts** - Create installers for Windows/Mac/Linux

## Installation

1. **Install Electron dependencies:**
   ```powershell
   npm install
   ```

2. **Run the app in development:**
   ```powershell
   npm run electron
   ```

## Building Desktop App

### Windows Installer (.exe)
```powershell
npm run build:win
```
Creates an installer in `dist/` folder

### Mac App (.dmg)
```powershell
npm run build:mac
```

### Linux AppImage
```powershell
npm run build:linux
```

## App Features

### Main Window
- **Settings Form** with fields for:
  - Twitch Username
  - OAuth Token (with link to generator)
  - Channel to monitor
  - WebSocket port
- **Server Controls** - Start/Stop buttons
- **Status Indicator** - Green dot when running
- **Overlay URL** - Copy button for OBS
- **Preview Button** - Opens overlay in new window

### System Tray
- **Always accessible** from system tray
- Quick access to:
  - Show/hide main window
  - Start/stop server
  - Quit application

### Configuration Storage
- Settings saved to: `%APPDATA%/twitcher-websocket-relay/config.json`
- Persistent across app restarts
- No need for `.env` file

## Icon Setup

The app expects icons in the `assets/` folder:

- **Windows**: `icon.ico` (256x256 px)
- **Mac**: `icon.icns` (512x512 px)
- **Linux**: `icon.png` (512x512 px)

You can create icons using:
- [iConvert Icons](https://iconverticons.com/online/)
- [Electron Icon Maker](https://www.electron.build/icons)

## Distribution

### For End Users

Users just need to:
1. **Download** the installer for their OS
2. **Install** the application
3. **Open** Twitcher from desktop/start menu
4. **Configure** Twitch credentials
5. **Start** the server
6. **Add** overlay URL to OBS

No Node.js or technical knowledge required!

### Package Contents

The built app includes:
- All dependencies bundled
- Server code
- Overlay files
- Settings UI
- Auto-updater (optional)

## Development vs Production

**Development mode:**
```powershell
npm run electron
```
- Hot reload
- DevTools enabled
- Uses local files

**Production build:**
```powershell
npm run build:win
```
- Optimized bundle
- Code signing (optional)
- Auto-updates (optional)
- Smaller file size

## Next Steps

1. **Add app icon** to `assets/` folder
2. **Test the app**: `npm run electron`
3. **Build installer**: `npm run build:win`
4. **Distribute** the installer to users

## Customization

All user settings are in the GUI, but you can customize:
- App name in `package.json`
- Window size in `main.js`
- UI colors in `settings.css`
- Default port/values in `main.js`

---

Your Twitcher app is now a full desktop application! 🚀
