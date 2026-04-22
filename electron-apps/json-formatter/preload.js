const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('jsonApi', {
  open: () => ipcRenderer.invoke('json:open'),
  save: (content, suggestedName) => ipcRenderer.invoke('json:save', { content, suggestedName })
});
