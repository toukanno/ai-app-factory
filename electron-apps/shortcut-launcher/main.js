const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const fs = require('fs/promises');
const path = require('path');
const { exec } = require('child_process');

const storePath = path.join(app.getPath('userData'), 'shortcuts.json');

async function readStore() {
  try {
    const raw = await fs.readFile(storePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { shortcuts: [] };
  }
}

async function writeStore(data) {
  await fs.writeFile(storePath, JSON.stringify(data, null, 2), 'utf8');
}

function createWindow() {
  const win = new BrowserWindow({
    width: 760,
    height: 560,
    backgroundColor: '#18181b',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  win.loadFile('index.html');
}

ipcMain.handle('shortcuts:list', () => readStore());
ipcMain.handle('shortcuts:save', async (_e, data) => { await writeStore(data); return { ok: true }; });
ipcMain.handle('shortcuts:pickFile', async () => {
  const r = await dialog.showOpenDialog({ properties: ['openFile'] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('shortcuts:launch', async (_e, sc) => {
  if (sc.type === 'url') { await shell.openExternal(sc.target); return { ok: true }; }
  if (sc.type === 'file') { const err = await shell.openPath(sc.target); return { ok: !err, error: err }; }
  if (sc.type === 'command') {
    return new Promise((resolve) => {
      exec(sc.target, (err) => resolve({ ok: !err, error: err?.message }));
    });
  }
  return { ok: false, error: 'Unknown type' };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
