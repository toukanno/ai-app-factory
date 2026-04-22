const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mdApi', {
  save: (content, saveAs) => ipcRenderer.invoke('file:save', { content, saveAs }),
  onLoad: (cb) => ipcRenderer.on('file:load', (_e, data) => cb(data)),
  onSaveRequest: (cb) => ipcRenderer.on('file:request-save', (_e, data) => cb(data))
});
