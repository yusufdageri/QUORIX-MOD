const { app, BrowserWindow, ipcMain, dialog, shell, Menu, protocol, net } = require('electron');
protocol.registerSchemesAsPrivileged([{ scheme: 'quorix-cover', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const path = require('path');
const fs = require('fs');
const steam = require('./lib/steam');
const lua = require('./lib/lua');

if (process.platform === 'win32') app.setAppUserModelId('com.quorix.mod');
let win;
let settings = { steamPath: 'C:\\Program Files (x86)\\Steam' };
let library = [];
let addQueue = Promise.resolve();

const userData = () => app.getPath('userData');
const settingsFile = () => path.join(userData(), 'settings.json');
const libraryFile = () => path.join(userData(), 'library.json');

function loadJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return fallback; }
}
function saveJson(file, data) {
  try { fs.mkdirSync(path.dirname(file), { recursive: true }); } catch {}
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}
function loadState() {
  settings = loadJson(settingsFile(), settings);
  library = loadJson(libraryFile(), []);
}
function upsertLibrary(entry) {
  const idx = library.findIndex(g => String(g.appId) === String(entry.appId));
  const item = { ...entry, addedAt: Date.now() };
  if (idx >= 0) library[idx] = item;
  else library.push(item);
  saveJson(libraryFile(), library);
  return item;
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 950, minHeight: 650,
    backgroundColor: '#0F1117',
    title: 'QUORIX MOD',
    icon: path.join(__dirname, process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    frame: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  const sendWindowState = () => { if (win && !win.isDestroyed()) win.webContents.send('win:state', win.isMaximized()); };
  win.on('maximize', sendWindowState);
  win.on('unmaximize', sendWindowState);
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  protocol.handle('quorix-cover', async request => {
    const url = new URL(request.url);
    const id = url.hostname.startsWith('app-') ? url.hostname.slice(4) : '';
    if (!/^\d{1,10}$/.test(id)) return new Response('', { status: 400 });
    const variants = { '/': 'header.jpg', '/portrait': 'library_600x900.jpg', '/large': 'capsule_616x353.jpg' };
    const image = variants[url.pathname || '/'];
    if (!image) return new Response('', { status: 400 });
    const dir = path.join(userData(), 'cover-cache');
    const file = path.join(dir, id + '-' + image);
    try {
      const stat = await fs.promises.stat(file).catch(() => null);
      if (stat && Date.now() - stat.mtimeMs < 7 * 86400000) {
        return new Response(await fs.promises.readFile(file), { headers: { 'Content-Type': 'image/jpeg' } });
      }
      const response = await net.fetch('https://cdn.cloudflare.steamstatic.com/steam/apps/' + id + '/' + image);
      if (!response.ok) return new Response('', { status: 404 });
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > 2000000) return new Response('', { status: 413 });
      await fs.promises.mkdir(dir, { recursive: true });
      await fs.promises.writeFile(file, bytes).catch(() => {});
      return new Response(bytes, { headers: { 'Content-Type': 'image/jpeg' } });
    } catch { return new Response('', { status: 503 }); }
  });
  loadState();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Window controls
ipcMain.handle('win:minimize', () => { if (win) win.minimize(); });
ipcMain.handle('win:maximize', () => {
  if (!win) return;
  if (win.isMaximized()) win.unmaximize();
  else win.maximize();
});
ipcMain.handle('win:close', () => { if (win) win.close(); });

// A publisher can host release.json at updateFeedUrl to announce newer versions.
const releaseSeenFile = () => path.join(userData(), 'release-seen.json');
let pendingRelease = null;
let releaseStatus = 'Kontrol edilmedi.';
function validVersion(v) { return typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v); }
function compareVersion(a,b) {
  const x=a.split('.').map(Number), y=b.split('.').map(Number);
  for (let i=0;i<3;i++) if (x[i]!==y[i]) return x[i]-y[i];
  return 0;
}
function httpsUrl(value) {
  try { const u=new URL(value); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
}
function githubReleaseFeed() {
  const repo = require('./package.json').repository?.url || '';
  const match = repo.match(/^https:\/\/github\.com\/([a-z\d-]+)\/([a-z\d_.-]+?)(?:\.git)?\/?$/i);
  if (!match || match[1].toUpperCase() === 'KULLANICI') return null;
  return 'https://api.github.com/repos/' + match[1] + '/' + match[2] + '/releases/latest';
}
ipcMain.handle('release:check', async () => {
  const local=loadJson(path.join(__dirname, 'release.json'), null);
  if (!local || !validVersion(local.version)) return null;
  const seen=loadJson(releaseSeenFile(), null);
  const feed=httpsUrl(settings.updateFeedUrl || local.updateFeedUrl) || githubReleaseFeed();
  if (!feed) { releaseStatus='Önce HTTPS sürüm adresini kaydet.'; return null; }
  let release;
  try {
    const res=await net.fetch(feed,{signal:AbortSignal.timeout(8000), cache:'no-store', headers: { Accept: 'application/json' }});
    if (!res.ok) { releaseStatus=`Sunucu yanıtı: HTTP ${res.status}`; return null; }
    let remote=await res.json();
    if (feed.startsWith('https://api.github.com/repos/') && feed.endsWith('/releases/latest')) {
      remote = { version: String(remote.tag_name || '').replace(/^v/i, ''),
        notes: remote.name || 'Yeni sürüm yayımlandı.', downloadUrl: remote.html_url };
    }
    if (!validVersion(remote.version)) { releaseStatus='Sürüm JSON dosyası geçersiz.'; return null; }
    if (compareVersion(remote.version,app.getVersion())<=0) { releaseStatus='Yeni sürüm bulunamadı.'; return null; }
    release=remote;
  } catch { releaseStatus='Sunucuya ulaşılamadı veya JSON okunamadı.'; return null; }
  if (seen && validVersion(seen.version) && compareVersion(release.version,seen.version)<=0) { releaseStatus='Yeni sürüm daha önce duyuruldu.'; return null; }
  releaseStatus=`Yeni sürüm bulundu: ${release.version}`;
  pendingRelease={version:release.version,title:'GÜNCELLEME GELDİ',notes:String(release.notes || '').slice(0,300),downloadUrl:httpsUrl(release.downloadUrl)};
  return pendingRelease;
});
ipcMain.handle('release:status', () => releaseStatus);
ipcMain.handle('release:ack', () => {
  if (pendingRelease) saveJson(releaseSeenFile(),{version:pendingRelease.version});
});
ipcMain.handle('release:open', async () => {
  if (!pendingRelease?.downloadUrl) return false;
  await shell.openExternal(pendingRelease.downloadUrl); return true;
});
ipcMain.handle('home:recommendations', () => {
  const {entries, sections} = require('./lib/catalog');
  const owned = new Set(library.map(g=>Number(g.appId)));
  const weights = Object.entries(sections).map(([category, ids]) => ({category, score:ids.filter(id=>owned.has(id)).length}));
  const scores = new Map();
  for (const {category,score} of weights) for (const g of entries(category)) scores.set(g.appId,(scores.get(g.appId)||0)+score);
  return entries().filter(g=>!owned.has(g.appId)).sort((a,b)=>(scores.get(b.appId)||0)-(scores.get(a.appId)||0)).slice(0,20);
});
// Steam
ipcMain.handle('steam:search', async (_e, term) => await steam.search(term));
ipcMain.handle('steam:featured', async (_e, cat, page) => await steam.featured(cat, page));
ipcMain.handle('steam:details', (_e, id) => steam.details(id));

ipcMain.handle('settings:get', () => settings);
ipcMain.handle('settings:set', (_e, next) => {
  settings = { ...settings, ...(next || {}) };
  saveJson(settingsFile(), settings);
  return settings;
});
ipcMain.handle('settings:browse', async () => {
  const res = await dialog.showOpenDialog(win, {
    title: 'Steam klasörünü seç',
    properties: ['openDirectory']
  });
  if (res.canceled || !res.filePaths.length) return null;
  settings.steamPath = res.filePaths[0];
  saveJson(settingsFile(), settings);
  return settings.steamPath;
});

ipcMain.handle('library:get', () => library);
ipcMain.handle('catalog:genres', () => {
  const { sections } = require('./lib/catalog');
  const map = {};
  for (const [genre, ids] of Object.entries(sections)) for (const id of ids) (map[id] ||= []).push(genre);
  return map;
});
ipcMain.handle('cache:clear', async () => {
  const dir = path.join(userData(), 'cover-cache');
  const files = await fs.promises.readdir(dir).catch(() => []);
  let removed = 0;
  for (const file of files) if (/^\d{1,10}-(header|library_600x900|capsule_616x353)\.jpg$/.test(file)) {
    await fs.promises.unlink(path.join(dir, file)); removed++;
  }
  return removed;
});

ipcMain.handle('game:add', async (_e, payload) => {
  const operation = addQueue.then(async () => {
    const { appId, name, image } = payload || {};
    if (!/^\d+$/.test(String(appId || ''))) return { ok: false, error: 'Geçersiz App ID' };
    if (library.some(g => String(g.appId) === String(appId))) return { ok: false, error: 'Oyun zaten kütüphanede' };
    if (!fs.existsSync(settings.steamPath)) return { ok: false, error: "Steam yolu bulunamadı — Ayarlar'dan seç" };
    try {
      const result = await lua.install(appId, settings.steamPath);
      upsertLibrary({ appId, name: name || `App ${appId}`, image: image || '', bypassApplied: false });
      return { ok: true, ...result, appId, name };
    } catch (err) {
      return { ok: false, error: err.message, code: err.code };
    }
  });
  addQueue = operation.catch(() => {});
  return operation;
});

ipcMain.handle('game:remove', async (_e, appId) => {
  if (!/^\d+$/.test(String(appId || ''))) return { ok: false, error: 'Geçersiz App ID' };
  try {
    lua.remove(appId, settings.steamPath);
    library = library.filter(g => String(g.appId) !== String(appId));
    saveJson(libraryFile(), library);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('steam:open', async (_e, appId) => {
  if (appId != null && !/^\d+$/.test(String(appId))) return { ok: false, error: 'Geçersiz App ID' };
  const url = appId ? `steam://rungameid/${appId}` : 'steam://open/main';
  try {
    await shell.openExternal(url);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('steam:restart', async () => {
  try {
    const { exec } = require('child_process');
    exec('taskkill /IM steam.exe /F', () => {
      setTimeout(() => shell.openExternal('steam://open/main').catch(() => {}), 2000);
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('steam:repair', async () => {
  try {
    if (!fs.existsSync(settings.steamPath)) return { ok: false, error: 'Steam yolu bulunamadı' };
    const cfg = path.join(settings.steamPath, 'config');
    const luaDir = path.join(cfg, 'lua');
    const stplugDir = path.join(cfg, 'stplug-in');
    for (const d of [luaDir, stplugDir]) {
      if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
    }
    let rewritten = 0, unchanged = 0, missing = 0;
    const errors = [];
    for (const g of library) {
      if (!/^\d+$/.test(String(g.appId))) continue;
      try {
        const src = path.join(luaDir, `${g.appId}.lua`);
        const dest = path.join(stplugDir, `${g.appId}.lua`);
        if (!fs.existsSync(src)) { missing++; continue; }
        const content = fs.readFileSync(src);
        if (!content.length) { errors.push(String(g.appId)); continue; }
        if (fs.existsSync(dest)) {
          if (content.equals(fs.readFileSync(dest))) { unchanged++; continue; }
          const backup = dest + '.backup-' + Date.now();
          fs.copyFileSync(dest, backup, fs.constants.COPYFILE_EXCL);
        }
        fs.writeFileSync(dest, content);
        rewritten++;
      } catch { errors.push(String(g.appId)); }
    }
    return { ok: true, rewritten, unchanged, missing, errors };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

// ---------- Bypass ----------
ipcMain.handle('bypass:check', (_e, appId) => {
  const g = library.find(x => String(x.appId) === String(appId));
  return { ok: true, bypassApplied: false };
});

ipcMain.handle('bypass:apply', async (_e, appId) => {
  try {
    const g = library.find(x => String(x.appId) === String(appId));
    if (!g) return { ok: false, error: 'Oyun kütüphanede yok' };
    return { ok: false, error: 'Bu özellik henüz uygulanmadı.' };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});
