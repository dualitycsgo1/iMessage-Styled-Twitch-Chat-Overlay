const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  startServer: () => ipcRenderer.invoke('start-server'),
  stopServer: () => ipcRenderer.invoke('stop-server'),
  getServerStatus: () => ipcRenderer.invoke('get-server-status'),
  openOverlay: () => ipcRenderer.invoke('open-overlay'),
  getOverlayUrl: () => ipcRenderer.invoke('get-overlay-url'),
  onServerStatus: (callback) => ipcRenderer.on('server-status', (event, data) => callback(data))
});
