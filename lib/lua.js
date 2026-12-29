const fs = require('fs');
const path = require('path');
const { net } = require('electron');

const STEAMTOOLS_API = 'https://steamtools.games/api/generate';

// GitHub ManifestHub adayları — branch otomatik denenecek
const GITHUB_REPOS = [
  { repo: 'steamtools-games/ManifestHub3', branches: ['main', 'master'] },
  { repo: 'steamtools-games/ManifestHub', branches: ['main', 'master'] },
  { repo: 'ManifestHub/ManifestHub', branches: ['main', 'master'] }
];

function fetchNet(url, options = {}, ms = 20000) {
  return new Promise((resolve, reject) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    net.fetch(url, { ...options, signal: ctrl.signal })
      .then(resolve)
      .catch(reject)
      .finally(() => clearTimeout(t));
  });
}

// ---------- 1) steamtools.games API ----------
async function fetchFromSteamtoolsApi(appId, branch = 'public') {
  const res = await fetchNet(STEAMTOOLS_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/plain, */*',
      'Origin': 'https://steamtools.games',
      'Referer': 'https://steamtools.games/'
    },
    body: JSON.stringify({ appId: String(appId), branch })
  });

  if (!res.ok) throw new Error(`steamtools.games API ${res.status}`);

  const json = await res.json();
  if (!json || json.code !== 0) {
    throw new Error(`API hata: ${json?.message || 'bilinmeyen'}`);
  }

  const data = json.data || {};
  const luaUrl = data.luaUrl;
  const keyVdfUrl = data.keyVdfUrl;

  if (!luaUrl) throw Object.assign(new Error('Kaynak bu oyun için Lua dosyası sağlamadı'), { code: 'LUA_NOT_FOUND' });

  const luaRes = await fetchNet(luaUrl);
  if (!luaRes.ok) throw Object.assign(new Error(`Lua indirilemedi (${luaRes.status})`), { code: luaRes.status === 404 ? 'LUA_NOT_FOUND' : 'LUA_FETCH_FAILED' });
  const content = await luaRes.text();

  if (!content || !content.includes('addappid')) {
    throw new Error('lua içeriği geçersiz');
  }

  let keyVdf = null;
  if (keyVdfUrl) {
    try {
      const kv = await fetchNet(keyVdfUrl);
      if (kv.ok) keyVdf = await kv.text();
    } catch { /* opsiyonel */ }
  }

  return {
    content,
    keyVdf,
    source: 'steamtools.games',
    gameName: data.gameName,
    gameImage: data.gameImage
  };
}

// ---------- 2) GitHub ManifestHub yedek ----------
async function fetchFromGitHub(appId) {
  let lastErr = null;

  for (const { repo, branches } of GITHUB_REPOS) {
    for (const branch of branches) {
      const url = `https://raw.githubusercontent.com/${repo}/${branch}/${appId}/${appId}.lua`;
      try {
        const res = await fetchNet(url);
        if (!res.ok) {
          lastErr = new Error(`GitHub ${res.status}`);
          continue;
        }
        const content = await res.text();
        if (!content || !content.includes('addappid')) {
          lastErr = new Error('GitHub lua geçersiz');
          continue;
        }

        // Manifest dosyasını da çekmeyi dene (varsa)
        let manifest = null;
        try {
          const manifestUrl = `https://raw.githubusercontent.com/${repo}/${branch}/${appId}/${appId}.manifest`;
          const mres = await fetchNet(manifestUrl);
          if (mres.ok) {
            const buf = Buffer.from(await mres.arrayBuffer());
            manifest = { name: `${appId}.manifest`, buffer: buf };
          }
        } catch { /* manifest opsiyonel */ }

        return {
          content,
          keyVdf: null,
          manifest,
          source: `github:${repo}@${branch}`
        };
      } catch (err) {
        lastErr = err;
      }
    }
  }

  throw lastErr || new Error('GitHub kaynağında bulunamadı');
}

// ---------- Yardımcılar ----------
function luaDir(steamPath) {
  return path.join(steamPath, 'config', 'lua');
}

function stplugDir(steamPath) {
  return path.join(steamPath, 'config', 'stplug-in');
}

function depotCacheDir(steamPath) {
  return path.join(steamPath, 'config', 'depotcache');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function writeLua(appId, content, steamPath) {
  const d1 = luaDir(steamPath);
  ensureDir(d1);
  const f1 = path.join(d1, `${appId}.lua`);
  fs.writeFileSync(f1, content, 'utf8');

  const d2 = stplugDir(steamPath);
  ensureDir(d2);
  const f2 = path.join(d2, `${appId}.lua`);
  fs.writeFileSync(f2, content, 'utf8');

  return f2;
}

function writeKeyVdf(keyVdf, steamPath) {
  if (!keyVdf) return null;
  const dir = path.join(steamPath, 'config');
  ensureDir(dir);
  const file = path.join(dir, 'key.vdf');
  fs.writeFileSync(file, keyVdf, 'utf8');
  return file;
}

function writeManifest(manifest, appId, steamPath) {
  if (!manifest || !manifest.buffer) return null;
  const dir = depotCacheDir(steamPath);
  ensureDir(dir);
  const file = path.join(dir, manifest.name || `${appId}.manifest`);
  fs.writeFileSync(file, manifest.buffer);
  return file;
}

function remove(appId, steamPath) {
  const f1 = path.join(luaDir(steamPath), `${appId}.lua`);
  const f2 = path.join(stplugDir(steamPath), `${appId}.lua`);
  if (fs.existsSync(f1)) fs.unlinkSync(f1);
  if (fs.existsSync(f2)) fs.unlinkSync(f2);
}

// ---------- Ana install: önce API, sonra GitHub ----------
async function install(appId, steamPath, onProgress) {
  const attempts = [
    { name: 'steamtools.games API', fn: () => fetchFromSteamtoolsApi(appId) },
    { name: 'GitHub ManifestHub', fn: () => fetchFromGitHub(appId) }
  ];

  let lastErr = null;

  for (const attempt of attempts) {
    try {
      if (onProgress) onProgress(`${attempt.name} deneniyor...`);
      const res = await attempt.fn();

      const luaFile = writeLua(appId, res.content, steamPath);
      const keyVdfFile = writeKeyVdf(res.keyVdf, steamPath);
      const manifestFile = res.manifest ? writeManifest(res.manifest, appId, steamPath) : null;

      return {
        luaFile,
        keyVdfFile,
        manifestFile,
        source: res.source,
        gameName: res.gameName,
        gameImage: res.gameImage
      };
    } catch (err) {
      lastErr = err;
      if (onProgress) onProgress(`${attempt.name} başarısız`);
    }
  }

  const e = new Error(`Lua işlemi başarısız (${lastErr?.message || 'bilinmeyen'})`);
  e.code = lastErr?.code || 'LUA_FETCH_FAILED';
  throw e;
}

function installFromContent(appId, content, steamPath) {
  if (!content || !content.includes('addappid')) {
    throw new Error('geçersiz lua içeriği (addappid satırı yok)');
  }
  const luaFile = writeLua(appId, content, steamPath);
  return { luaFile };
}

module.exports = { install, installFromContent, remove };