const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs/promises');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 740,
    backgroundColor: '#18181b',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  win.loadFile('index.html');
}

ipcMain.handle('json:open', async () => {
  const r = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json', 'txt'] }]
  });
  if (r.canceled || !r.filePaths[0]) return null;
  const content = await fs.readFile(r.filePaths[0], 'utf8');
  return { path: r.filePaths[0], content };
});

ipcMain.handle('json:save', async (_e, { content, suggestedName }) => {
  const r = await dialog.showSaveDialog({
    defaultPath: suggestedName || 'data.json',
    filters: [{ name: 'JSON', extensions: ['json'] }]
  });
  if (r.canceled || !r.filePath) return { ok: false };
  await fs.writeFile(r.filePath, content, 'utf8');
  return { ok: true, path: r.filePath };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
