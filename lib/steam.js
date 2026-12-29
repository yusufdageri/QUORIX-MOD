const { entries } = require('./catalog');
const { prepareQuery, localMatches } = require('./search');
const PAGE_SIZE = 25;

async function storeJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Steam API ${res.status}`);
    return await res.json();
  } finally { clearTimeout(timeout); }
}
async function search(term) {
  const input = String(term || '').trim().slice(0, 100);
  if (!input) return [];
  if (/^\d+$/.test(input)) {
    const data = await storeJson(`https://store.steampowered.com/api/appdetails?appids=${input}&l=turkish&filters=basic`);
    const app = data[input];
    return app?.success && app.data?.type === 'game' ? [{ appId: +input, name: app.data.name, image: app.data.header_image }] : [];
  }
  if (input.length < 2) return [];
  const q = prepareQuery(input);
  const local = localMatches(input);
  const queries = [...new Set([q.corrected, q.expanded, q.original])].filter(Boolean);
  const responses = await Promise.allSettled(queries.map(async term => {
    const params = new URLSearchParams({ term, l:'turkish', cc:'TR' });
    const data = await storeJson(`https://store.steampowered.com/api/storesearch/?${params}`);
    return (data.items || []).filter(x => x.id && (!x.type || x.type === 'app')).map(x => ({
      appId:x.id, name:x.name, image:`https://cdn.cloudflare.steamstatic.com/steam/apps/${x.id}/header.jpg`
    }));
  }));
  if (!local.length && responses.every(r => r.status === 'rejected')) throw new Error('Steam bağlantısı kurulamadı');
  const seen = new Set();
  return [...local, ...responses.flatMap(r => r.status === 'fulfilled' ? r.value : [])]
    .filter(g => !seen.has(g.appId) && seen.add(g.appId)).slice(0, 80);
}
async function featured(category, page = 1) {
  const all = entries(category);
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  page = Number.isSafeInteger(page) ? Math.min(pages, Math.max(1, page)) : 1;
  return { items:all.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE), total:all.length, page, pageSize:PAGE_SIZE, totalPages:pages };
}
async function details(appId) {
  if (!/^\d+$/.test(String(appId))) throw new Error('Geçersiz App ID');
  const data = await storeJson('https://store.steampowered.com/api/appdetails?appids=' + appId + '&l=turkish&cc=TR');
  const app = data[appId];
  if (!app?.success || !app.data) throw new Error('Oyun bilgileri alınamadı');
  const d = app.data;
  return { appId: Number(appId), name: d.name, image: d.header_image,
    description: String(d.short_description || '').replace(/<[^>]*>/g, ''),
    developers: d.developers || [], publishers: d.publishers || [],
    genres: (d.genres || []).map(g => g.description), release: d.release_date?.date || '' };
}
module.exports = { search, featured, details };
