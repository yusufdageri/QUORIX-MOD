"use strict";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const state = { results: [], library: [], page: 1, totalPages: 1, activeCat: "all", mode: "featured" };
let searchTimer;
let libraryPage = 1;
let searchPage = 1;
let searchController;
let searchSequence = 0;

$("#winMin")?.addEventListener("click", () => window.rat.minimize());
$("#winMax")?.addEventListener("click", () => window.rat.maximize());
$("#winClose")?.addEventListener("click", () => window.rat.closeWindow());

const notices = new Map();
const pendingGames = new Set();
const unavailableGames = new Set();
const missingImages = new Set();
let noticeId = 0;
function notify(message, type = "success", key = `notice-${++noticeId}`) {
  const stack = $("#toastStack");
  if (!stack) return;
  let notice = notices.get(key);
  if (!notice) {
    const node = element("div", "stack-notice");
    const symbol = icon(type === "error" ? "alert" : "check");
    const label = element("span", "notice-label");
    const close = element("button", "notice-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Bildirimi kapat");
    close.addEventListener("click", () => {
      clearTimeout(notice?.timer); node.remove(); notices.delete(key);
    });
    node.append(symbol, label, close);
    stack.append(node);
    notice = { node, symbol, label, timer: null };
    notices.set(key, notice);
  }
  clearTimeout(notice.timer);
  notice.node.className = `stack-notice ${type}`;
  notice.symbol.replaceWith(notice.symbol = icon(type === "error" ? "alert" : "check"));
  notice.label.textContent = message;
  const dismiss = () => { notice.node.remove(); notices.delete(key); };
  if (type !== "pending" && key !== "release") notice.timer = setTimeout(dismiss, type === "error" ? 8000 : 4500);
  while (notices.size > 6) {
    const oldest = [...notices].find(([k,v]) => k !== key && !v.node.classList.contains("pending"));
    if (!oldest) break;
    clearTimeout(oldest[1].timer); oldest[1].node.remove(); notices.delete(oldest[0]);
  }
}

function switchTab(name) {
  if (!["home", "discover", "library", "settings"].includes(name)) return;
  $$(".tab").forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  $$(".panel").forEach((panel) => {
    const active = panel.id === `tab-${name}`;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  if (name === "library") renderLibrary();
  if (name === "home") window.refreshHome?.();
}
$$(".tab").forEach((tab) => tab.addEventListener("click", () => switchTab(tab.dataset.tab)));
$$("[data-go]").forEach((button) => button.addEventListener("click", () => switchTab(button.dataset.go)));
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    switchTab("discover");
    $("#searchInput")?.focus();
  }
});

function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "icon");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
}
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadLibrary() {
  try { state.library = (await window.rat.getLibrary()).sort((a,b) => (b.addedAt || 0) - (a.addedAt || 0)); }
  catch { state.library = []; }
  updateCount();
  window.dispatchEvent(new Event('quorix-library-changed'));
}
function updateCount() {
  const el = $("#libCount");
  if (el) el.textContent = String(state.library.length);
}
function hasGame(id) {
  return state.library.some((g) => String(g.appId) === String(id));
}

async function addGame(game) {
  const id = String(game.appId), key = `game-${id}`;
  if (pendingGames.has(id) || hasGame(id)) return false;
  pendingGames.add(id);
  refreshAddButtons();
  notify(`${game.name} ekleniyor…`, "pending", key);
  try {
    const res = await window.rat.addGame({ appId: game.appId, name: game.name, image: game.image });
    if (!res.ok) {
      if (res.code === "LUA_NOT_FOUND") {
        unavailableGames.add(id);
        $$(".game-card").filter(card => card.dataset.appId === id).forEach(card => { card.hidden = true; });
      }
      notify(`${game.name} eklenemedi. ${res.error || "Bilinmeyen hata"}`, "error", key);
      return false;
    }
    await loadLibrary();
    renderLibrary();
    notify(`${game.name} kütüphaneye eklendi.`, "success", key);
    return true;
  } catch (err) {
    notify(`${game.name} eklenemedi. ${err.message || "Bağlantı hatası"}`, "error", key);
    return false;
  } finally {
    pendingGames.delete(id);
    refreshAddButtons();
  }
}

async function removeGame(id) {
  const res = await window.rat.removeGame(id);
  if (!res.ok) { notify(res.error || "Kaldırılamadı", "error"); return; }
  await loadLibrary();
  renderLibrary();
  refreshAddButtons();
  notify("Kaldırıldı");
}

function createCard(game, inLibrary = false, index = 0) {
  const card = element("article", "game-card");
  card.dataset.appId = game.appId;
  card.dataset.gameName = game.name;
  card.style.setProperty("--card-delay", `${Math.min(index, 12) * 25}ms`);

  const cover = element("div", "cover");
  const fallback = element("div", "cover-fallback", (game.name || "?").slice(0, 2).toUpperCase());
  const image = document.createElement("img");
  image.alt = `${game.name} kapak görseli`;
  image.loading = "lazy";
  image.referrerPolicy = "no-referrer";
  const headerUrl = 'quorix-cover://app-' + game.appId;
  const largeUrl = 'quorix-cover://app-' + game.appId + '/large';
  const sources = inLibrary ? [largeUrl, headerUrl] : [headerUrl];
  let sourceIndex = 0;
  image.addEventListener("error", () => {
    if (++sourceIndex < sources.length) { image.src = sources[sourceIndex]; return; }
    missingImages.add(String(game.appId));
    image.remove();
    if (!inLibrary) card.hidden = true;
  });
  image.src = sources[0];
  if (!inLibrary && missingImages.has(String(game.appId))) card.hidden = true;

  cover.append(fallback, image);
  card.append(cover);

  if (!inLibrary) {
    const add = element("button", "add-btn");
    add.type = "button";
    add.dataset.appId = game.appId;
    add.setAttribute("aria-label", `${game.name} kütüphaneye ekle`);
    updateAddButton(add, hasGame(game.appId));
    add.addEventListener("click", async () => {
      if (hasGame(game.appId)) { switchTab("library"); return; }
      await addGame(game);
    });
    cover.append(add);
  }

  const info = element("div", "card-info");
  const details = element("div", "card-details");
  details.append(
    element("button", "card-title detail-link", game.name),
    element("div", "card-id", `App ID · ${game.appId}`)
  );
  info.append(details);
  card.append(info);

  if (inLibrary) {
    const footer = element("div", "card-footer");
    const store = element("button", "secondary-btn", "Steam'de aç");
    store.type = "button";
    store.addEventListener("click", async () => {
      const res = await window.rat.openSteam(game.appId);
      if (!res.ok) notify("Steam açılamadı: " + res.error, "error");
    });

    const remove = element("button", "remove-btn");
    remove.type = "button";
    remove.title = "Kütüphaneden kaldır";
    remove.setAttribute("aria-label", `${game.name} kaldır`);
    remove.append(icon("trash"));
    remove.addEventListener("click", () => removeGame(game.appId));

    footer.append(store, remove);
    card.append(footer);
  }

  return card;
}

function updateAddButton(button, added) {
  button.classList.toggle("added", added);
  button.disabled = pendingGames.has(String(button.dataset.appId));
  button.replaceChildren(icon(added ? "check" : "plus"));
  button.title = added ? "Kütüphanede" : "Kütüphaneye ekle";
}
function refreshAddButtons() {
  $$(".add-btn").forEach((b) => updateAddButton(b, hasGame(b.dataset.appId)));
}
function renderLibrary() {
  const grid = $("#libGrid");
  if (!grid) return;
  const pages = Math.max(1, Math.ceil(state.library.length / 25));
  libraryPage = Math.min(libraryPage, pages);
  const start = (libraryPage - 1) * 25;
  grid.replaceChildren(...state.library.slice(start, start + 25).map((g, i) => createCard(g, true, i)));
  renderPagination(pages, libraryPage, p => { libraryPage = p; renderLibrary(); }, "#libPagination");
  const empty = $("#libEmpty");
  if (empty) empty.hidden = state.library.length > 0;
  updateCount();
}
function renderResults(games, totalCount) {
  const grid = $("#grid");
  if (!grid) return;
  grid.replaceChildren(...games.filter(g => !unavailableGames.has(String(g.appId)) && !missingImages.has(String(g.appId))).map((g, i) => createCard(g, false, i)));
  const rc = $("#resultCount");
  if (rc) rc.textContent = `${totalCount ?? games.length} oyun`;
  const empty = $("#empty");
  if (empty) {
    empty.hidden = games.length > 0;
    const h3 = empty.querySelector("h3");
    const p = empty.querySelector("p");
    if (games.length === 0) {
      if (h3) h3.textContent = "Sonuç bulunamadı";
      if (p) p.textContent = "Farklı bir oyun adı veya App ID dene.";
    } else {
      if (h3) h3.textContent = "Bir oyun keşfet";
      if (p) p.textContent = "Başlamak için arama çubuğuna bir oyun adı veya App ID yaz.";
    }
  }
}

function renderPagination(totalPages, currentPage, go = p => loadFeatured(state.activeCat, p), selector = "#pagination") {
  const pag = $(selector);
  if (!pag) return;
  pag.replaceChildren();
  if (totalPages <= 1) return;

  const prev = element("button", "page-btn", "‹");
  prev.type = "button";
  prev.disabled = currentPage === 1;
  prev.addEventListener("click", () => go(currentPage - 1));
  pag.append(prev);

  const firstPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  for (let i = firstPage; i <= Math.min(totalPages, firstPage + 4); i++) {
    const b = element("button", "page-btn", String(i));
    b.type = "button";
    if (i === currentPage) b.classList.add("active");
    b.addEventListener("click", () => go(i));
    pag.append(b);
  }

  const next = element("button", "page-btn", "›");
  next.type = "button";
  next.disabled = currentPage === totalPages;
  next.addEventListener("click", () => go(currentPage + 1));
  pag.append(next);
}

function showLoading() {
  const loading = element("div", "loading");
  loading.append(element("span", "spinner"), element("span", "", "Oyunlar yükleniyor…"));
  const grid = $("#grid");
  if (grid) grid.replaceChildren(loading);
  const empty = $("#empty");
  if (empty) empty.hidden = true;
  const rc = $("#resultCount");
  if (rc) rc.textContent = "Aranıyor";
  const pag = $("#pagination");
  if (pag) pag.replaceChildren();
}

async function runSearch() {
  const input = $("#searchInput");
  if (!input) return;
  const query = input.value.trim();
  const seq = ++searchSequence;
  searchController?.abort();
  if (!query) { state.mode = "featured"; loadFeatured(state.activeCat, 1); return; }
  searchController = new AbortController();
  showLoading();
  const title = $("#resultsTitle");
  if (title) title.textContent = "Arama sonuçları";
  try {
    const found = await window.rat.search(query);
    const games = window.filterSearchGames ? window.filterSearchGames(found) : found;
    if (seq !== searchSequence) return;
    state.results = games;
    state.mode = "search";
    searchPage = 1;
    const showPage = p => {
      searchPage = p;
      renderResults(games.slice((p - 1) * 25, p * 25), games.length);
      renderPagination(Math.ceil(games.length / 25), p, showPage);
    };
    showPage(1);
  } catch (err) {
    if (err.name === "AbortError" || seq !== searchSequence) return;
    renderResults([]);
    notify("Arama başarısız: " + err.message, "error");
  }
}

const searchForm = $("#searchForm");
if (searchForm) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    clearTimeout(searchTimer);
    runSearch();
  });
}
const searchInput = $("#searchInput");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    ++searchSequence;
    searchController?.abort();
    const q = searchInput.value.trim();
    if (!q) { loadFeatured(state.activeCat, 1); return; }
    if (q.length < 2 && !/^\d+$/.test(q)) { loadFeatured(state.activeCat, 1); return; }
    if (q.length >= 2 || /^\d+$/.test(q)) searchTimer = setTimeout(runSearch, 450);
  });
}

async function loadFeatured(cat, page = 1) {
  const seq = ++searchSequence;
  try {
    state.activeCat = cat || "all";
    state.page = page;
    state.mode = "featured";
    showLoading();
    const res = await window.rat.featured(cat === "all" ? null : cat, page);
    if (seq !== searchSequence) return;
    state.results = res.items || [];
    state.totalPages = res.totalPages || 1;
    const title = $("#resultsTitle");
    if (title) title.textContent = cat === "all" || !cat ? "Öne Çıkanlar" : cat;
    renderResults(state.results, res.total || state.results.length);
    renderPagination(state.totalPages, state.page);
  } catch (err) {
    if (seq !== searchSequence) return;
    renderResults([]);
    notify("Kategoriler yüklenemedi.", "error");
  }
}

const categoryBar = $("#categoryBar");
if (categoryBar) {
  categoryBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-btn");
    if (!btn) return;
    clearTimeout(searchTimer);
    if (searchInput) searchInput.value = "";
    $$(".cat-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
    loadFeatured(btn.dataset.cat, 1);
  });
}

async function loadSettings() {
  try {
    const s = await window.rat.getSettings();
    const sp = $("#steamPath");
    if (sp && s.steamPath) sp.value = s.steamPath;
    const hint = $("#steamHint");
    if (hint) hint.textContent = s.steamPath ? `Steam yolu: ${s.steamPath}` : "Kurulum yolu seçilmedi.";
  } catch {}
}
const browseBtn = $("#browseBtn");
if (browseBtn) {
  browseBtn.addEventListener("click", async () => {
    try {
      const p = await window.rat.browseSteam();
      if (p) {
        const sp = $("#steamPath");
        if (sp) sp.value = p;
        const hint = $("#steamHint");
        if (hint) hint.textContent = `Steam yolu: ${p}`;
        notify("Steam yolu güncellendi.");
      }
    } catch { notify("Klasör seçilemedi.", "error"); }
  });
}
const steamPathInput = $("#steamPath");
if (steamPathInput) {
  steamPathInput.addEventListener("change", async () => {
    const val = steamPathInput.value.trim();
    if (val) {
      try {
        await window.rat.setSettings({ steamPath: val });
        notify("Steam yolu kaydedildi.");
      } catch {}
    }
  });
}
const restartSteamBtn = $("#restartSteamBtn");
if (restartSteamBtn) {
  restartSteamBtn.addEventListener("click", async () => {
    notify("Steam yeniden başlatılıyor...");
    const res = await window.rat.restartSteam();
    if (!res.ok) notify("Steam yeniden başlatılamadı: " + res.error, "error");
  });
}
const repairBtn = $("#repairBtn");
if (repairBtn) {
  repairBtn.addEventListener("click", async () => {
    if (!confirm("Mevcut yerel Lua kayıtları kontrol edilip eksik kopyalar yenilensin mi? Farklı dosyalar yedeklenir.")) return;
    repairBtn.disabled = true;
    try {
      const res = await window.rat.repairInfra();
      if (res.ok) notify(`Yenilenen: ${res.rewritten} · Aynı: ${res.unchanged} · Kaynak eksik: ${res.missing} · Hata: ${res.errors.length}`, res.errors.length ? "error" : "success");
      else notify("Onarılamadı: " + res.error, "error");
    } catch (err) { notify("Onarım hatası: " + err.message, "error"); }
    finally { repairBtn.disabled = false; }
  });
}

(async function init() {
  await loadSettings();
  await loadLibrary();
  renderLibrary();
  loadFeatured("all", 1);
})();
