const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rat', {
  checkRelease: () => ipcRenderer.invoke('release:check'),
  releaseStatus: () => ipcRenderer.invoke('release:status'),
  openRelease: () => ipcRenderer.invoke('release:open'),
  acknowledgeRelease: () => ipcRenderer.invoke('release:ack'),
  recommendations: () => ipcRenderer.invoke('home:recommendations'),
  onWindowState: (cb) => { const fn = (_e, value) => cb(value); ipcRenderer.on('win:state', fn); return () => ipcRenderer.removeListener('win:state', fn); },
  search: (term) => ipcRenderer.invoke('steam:search', term),
  featured: (cat, page = 1) => ipcRenderer.invoke('steam:featured', cat, page),
  details: id => ipcRenderer.invoke('steam:details', id),
  minimize: () => ipcRenderer.invoke('win:minimize'),
  maximize: () => ipcRenderer.invoke('win:maximize'),
  closeWindow: () => ipcRenderer.invoke('win:close'),
  repairInfra: () => ipcRenderer.invoke('steam:repair'),
  applyBypass: (id) => ipcRenderer.invoke('bypass:apply', id),
  checkBypass: (id) => ipcRenderer.invoke('bypass:check', id),

  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (s) => ipcRenderer.invoke('settings:set', s),
  browseSteam: () => ipcRenderer.invoke('settings:browse'),

  getLibrary: () => ipcRenderer.invoke('library:get'),
  genres: () => ipcRenderer.invoke('catalog:genres'),
  clearCoverCache: () => ipcRenderer.invoke('cache:clear'),
  addGame: (payload) => ipcRenderer.invoke('game:add', payload),
  removeGame: (appId) => ipcRenderer.invoke('game:remove', appId),

  openSteam: (appId) => ipcRenderer.invoke('steam:open', appId),
  restartSteam: () => ipcRenderer.invoke('steam:restart'),

  onProgress: (cb) => {
    const listener = (_e, data) => cb(data);
    ipcRenderer.on('game:progress', listener);
    return () => ipcRenderer.removeListener('game:progress', listener);
  }
});
