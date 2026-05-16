const { app, BrowserWindow, ipcMain, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const db = require('./db');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      webviewTag: true,
      contextIsolation: false,
      nodeIntegration: true,
    },
  });

  // and load the index.html of the app.
  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);

  // Open the DevTools.
  mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  ipcMain.handle('db:addHistory', (e, url, title) => db.addHistory(url, title));
  ipcMain.handle('db:getHistory', () => db.getHistory());
  ipcMain.handle('db:addBookmark', (e, url, title) => db.addBookmark(url, title));
  ipcMain.handle('db:removeBookmark', (e, url) => db.removeBookmark(url));
  ipcMain.handle('db:getBookmarks', () => db.getBookmarks());
  ipcMain.handle('db:isBookmarked', (e, url) => db.isBookmarked(url));

  ipcMain.handle('downloads:get', () => db.getDownloads());
  ipcMain.handle('downloads:open-path', (e, targetPath) => shell.showItemInFolder(targetPath));

  // CORS Proxies
  ipcMain.handle('fetch:quote', async () => {
    try {
      const response = await fetch('https://zenquotes.io/api/random');
      const data = await response.json();
      return { ok: true, data };
    } catch (err) { return { ok: false }; }
  });

  ipcMain.handle('fetch:location', async () => {
    try {
      const response = await fetch('https://get.geojs.io/v1/ip/geo.json', {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
      });
      const data = await response.json();
      return { ok: true, data: { latitude: parseFloat(data.latitude), longitude: parseFloat(data.longitude) } };
    } catch (err) { return { ok: false }; }
  });

  ipcMain.handle('fetch:weather', async (e, lat, lon) => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
      const response = await fetch(url);
      const data = await response.json();
      return { ok: true, data };
    } catch (err) { return { ok: false }; }
  });

  // HOMEPAGE WIDGET HANDLERS
  ipcMain.handle('db:getMostVisited', () => {
    return db.getMostVisited();
  });

  ipcMain.handle('fetch:rss', async (e, feedUrl) => {
    try {
      const res = await fetch(feedUrl);
      const xml = await res.text();
      const items = [];
      const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
      for (const match of itemMatches) {
        const block = match[1];
        const title = block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>|<title>(.*?)<\/title>/)?.[1] || block.match(/<title>(.*?)<\/title>/)?.[1] || '';
        const link = block.match(/<link>(.*?)<\/link>/)?.[1] || block.match(/<guid>(.*?)<\/guid>/)?.[1] || '';
        const pubDate = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || '';
        if (title && link) items.push({ title: title.trim(), link: link.trim(), pubDate });
        if (items.length >= 6) break;
      }
      return { ok: true, items };
    } catch (err) {
      return { ok: false, items: [] };
    }
  });

  ipcMain.handle('fetch:wikipedia', async () => {
    try {
      const today = new Date();
      const y = today.getFullYear();
      const m = String(today.getMonth() + 1).padStart(2, '0');
      const d = String(today.getDate()).padStart(2, '0');
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/feed/featured/${y}/${m}/${d}`,
        { headers: { 'Accept': 'application/json' } }
      );
      const data = await res.json();
      const article = data.tfa;
      return {
        ok: true,
        title: article.title,
        extract: article.extract,
        thumbnail: article.thumbnail?.source || null,
        url: article.content_urls?.desktop?.page || ''
      };
    } catch {
      return { ok: false };
    }
  });

  // Settings & Core DB Handlers
  const settingsPath = path.join(app.getPath('userData'), 'settings.json');
  const defaultSettings = {
    homepage: 'https://www.google.com',
    searchEngine: 'google',
    theme: 'System',
    newTabBehavior: 'blank',
    customNewTabUrl: ''
  };

  ipcMain.handle('settings:get', () => {
    try {
      if (fs.existsSync(settingsPath)) {
        return { ...defaultSettings, ...JSON.parse(fs.readFileSync(settingsPath, 'utf8')) };
      }
    } catch(e) { console.error('Error reading settings', e); }
    return defaultSettings;
  });

  ipcMain.handle('settings:set', (e, settings) => {
    try {
      fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
      return true;
    } catch(e) { console.error('Error writing settings', e); return false; }
  });

  ipcMain.handle('db:clearHistory', () => db.clearHistory());
  ipcMain.handle('db:clearBookmarks', () => db.clearBookmarks());

  const activeDownloads = new Map();
  ipcMain.on('downloads:cancel', (e, id) => {
    const item = activeDownloads.get(id);
    if (item) item.cancel();
  });
  ipcMain.on('downloads:pause', (e, id) => {
    const item = activeDownloads.get(id);
    if (item) item.pause();
  });
  ipcMain.on('downloads:resume', (e, id) => {
    const item = activeDownloads.get(id);
    if (item && item.canResume()) item.resume();
  });

  session.defaultSession.on('will-download', (event, item, webContents) => {
    const filename = item.getFilename();
    const url = item.getURL();
    
    // Create DB record with size 0 initially
    const dbId = db.addDownload(filename, '', url, 'progressing', 0, 0);
    activeDownloads.set(dbId, item);

    let lastDbUpdate = 0;
    const sendProgress = (stateLabel) => {
      const size = item.getTotalBytes();
      const received = item.getReceivedBytes();
      const windows = BrowserWindow.getAllWindows();
      const currentPath = item.getSavePath() || '';

      if (windows.length > 0) {
        windows[0].webContents.send('download-progress', {
          id: dbId,
          filename,
          path: currentPath,
          url,
          state: stateLabel,
          size,
          received
        });
      }
      
      const now = Date.now();
      if (now - lastDbUpdate > 500 || stateLabel !== 'progressing') {
        db.updateDownload(dbId, stateLabel, received, currentPath, size);
        lastDbUpdate = now;
      }
    };

    let lastSendUpdate = 0;
    item.on('updated', (event, state) => {
      const now = Date.now();
      if (now - lastSendUpdate > 150) {
        sendProgress(item.isPaused() ? 'paused' : 'progressing');
        lastSendUpdate = now;
      }
    });

    item.once('done', (event, state) => {
      sendProgress(state); // 'completed', 'cancelled', 'interrupted'
      activeDownloads.delete(dbId);
    });

    sendProgress('progressing');
  });

  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

  // Global hotkeys mapped directly to IPC to safely capture key events out of Webviews
  app.on('web-contents-created', (event, contents) => {
    contents.on('before-input-event', (e, input) => {
      if (input.type !== 'keyDown') return;

      const isCtrl = input.control || input.meta;
      const isShift = input.shift;
      const isAlt = input.alt;
      const key = input.key.toLowerCase();
      
      let action = null;

      if (isCtrl && !isShift && !isAlt) {
        if (key === 't') action = 'new-tab';
        else if (key === 'w') action = 'close-tab';
        else if (key === 'l') action = 'focus-address';
        else if (key === 'r') action = 'reload';
        else if (key === 'tab') action = 'next-tab';
        else if (key === '=' || key === '+') action = 'zoom-in';
        else if (key === '-') action = 'zoom-out';
        else if (key === '0') action = 'zoom-reset';
      } else if (isCtrl && isShift && !isAlt) {
        if (key === 'r') action = 'hard-reload';
        else if (key === 'tab') action = 'prev-tab';
        else if (key === 'i') action = 'dev-tools-webview';
        else if (key === 'j') action = 'dev-tools-main';
      } else if (isAlt && !isCtrl && !isShift) {
        if (key === 'arrowleft') action = 'go-back';
        else if (key === 'arrowright') action = 'go-forward';
      } else if (!isCtrl && !isShift && !isAlt) {
        if (key === 'f5') action = 'reload';
      }

      if (action) {
        if (action === 'dev-tools-main') {
          BrowserWindow.getAllWindows()[0]?.webContents.openDevTools({ mode: 'detach' });
        } else {
          // Route all actions cleanly to App.jsx for context execution
          BrowserWindow.getAllWindows()[0]?.webContents.send('shortcut', action);
        }
        e.preventDefault();
      }
    });

    // Enforce pinch-to-zoom mapping (Trackpad gesture)
    if (contents.getType() === 'webview') {
      contents.on('zoom-changed', (e, zoomDirection) => {
        const action = zoomDirection === 'in' ? 'zoom-in' : 'zoom-out';
        BrowserWindow.getAllWindows()[0]?.webContents.send('shortcut', action);
      });
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
