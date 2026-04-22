const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('launcher', {
  list: () => ipcRenderer.invoke('shortcuts:list'),
  save: (data) => ipcRenderer.invoke('shortcuts:save', data),
  pickFile: () => ipcRenderer.invoke('shortcuts:pickFile'),
  launch: (sc) => ipcRenderer.invoke('shortcuts:launch', sc)
});
