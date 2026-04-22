const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const fs = require('fs/promises');
const path = require('path');

let mainWindow = null;
let currentFile = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 740,
    backgroundColor: '#18181b',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile('index.html');
  buildMenu();
}

function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            currentFile = null;
            mainWindow.webContents.send('file:load', { path: null, content: '' });
          }
        },
        {
          label: 'Open…',
          accelerator: 'CmdOrCtrl+O',
          click: () => openFile()
        },
        {
          label: 'Save',
          accelerator: 'CmdOrCtrl+S',
          click: () => mainWindow.webContents.send('file:request-save', { saveAs: false })
        },
        {
          label: 'Save As…',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => mainWindow.webContents.send('file:request-save', { saveAs: true })
        },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    { role: 'editMenu' },
    { role: 'viewMenu' }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function openFile() {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [{ name: 'Markdown', extensions: ['md', 'markdown', 'txt'] }]
  });
  if (result.canceled || !result.filePaths[0]) return;
  const filePath = result.filePaths[0];
  const content = await fs.readFile(filePath, 'utf8');
  currentFile = filePath;
  mainWindow.webContents.send('file:load', { path: filePath, content });
}

ipcMain.handle('file:save', async (_event, { content, saveAs }) => {
  let target = currentFile;
  if (!target || saveAs) {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: target || 'untitled.md',
      filters: [{ name: 'Markdown', extensions: ['md'] }]
    });
    if (result.canceled || !result.filePath) return { ok: false };
    target = result.filePath;
  }
  await fs.writeFile(target, content, 'utf8');
  currentFile = target;
  return { ok: true, path: target };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
