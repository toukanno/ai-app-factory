const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('imgApi', {
  chooseDir: () => ipcRenderer.invoke('img:chooseDir'),
  save: (dir, name, data) => ipcRenderer.invoke('img:save', { dir, name, data })
});
