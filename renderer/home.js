"use strict";
const showcases = [
  [271590, 'Grand Theft Auto V', 'Los Santos sokaklarında üç farklı karakterin hikâyesini keşfet.'],
  [1888930, 'The Last of Us Part I', 'Joel ve Ellie’nin hayatta kalma yolculuğuna katıl.'],
  [1817070, 'Marvel’s Spider-Man Remastered', 'New York üzerinde ağlarınla süzül.'],
  [1174180, 'Red Dead Redemption 2', 'Vahşi Batı’da Arthur Morgan’ın hikâyesini yaşa.'],
  [1222140, 'Detroit: Become Human', 'Seçimlerinle Detroit’teki üç karakterin hikâyesini şekillendir.']
];
const HERO_DURATION = 12000;
let heroIndex = 0, heroTimer, heroStarted = 0;
const byId = id => document.getElementById(id);
function viewInStore(name) {
  switchTab('discover');
  byId('searchInput').value = name;
  runSearch();
}
function showHero(index) {
  heroIndex = (index + showcases.length) % showcases.length;
  const [id, title, description] = showcases[heroIndex];
  byId('heroArt').style.backgroundImage = `url('art/${id}.jpg')`;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    byId('heroArt').animate([{opacity: .25}, {opacity: 1}], {duration: 1100, easing: 'ease-in-out'});
  }
  byId('heroTitle').textContent = title;
  byId('heroDescription').textContent = description;
  byId('heroStore').onclick = () => viewInStore(title);
  byId('heroDots').replaceChildren(...showcases.map((item, i) => {
    const b = document.createElement('button');
    b.className = i === heroIndex ? 'dot active' : 'dot';
    b.setAttribute('aria-label', item[1]);
    b.setAttribute('aria-current', String(i === heroIndex));
    b.onclick = () => showHero(i);
    return b;
  }));
  restartHeroTimer();
}
function restartHeroTimer() {
  clearTimeout(heroTimer);
  heroStarted = performance.now();
  const next = showcases[(heroIndex + 1) % showcases.length][1];
  byId('heroCountdown').textContent = 'Sıradaki · ' + next;
  const bar = byId('heroProgress');
  bar.style.animation = 'none';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    bar.style.animation = 'hero-fill ' + HERO_DURATION + 'ms linear forwards';
  }));
  heroTimer = setTimeout(() => showHero(heroIndex + 1), HERO_DURATION);
}
byId('heroPrev').onclick = () => showHero(heroIndex - 1);
byId('heroNext').onclick = () => showHero(heroIndex + 1);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(heroTimer);
  else restartHeroTimer();
});
document.addEventListener('click', e => {
  if (e.target.closest('.tab[data-tab="home"]')) restartHeroTimer();
});
function showcaseCard(id, name) {
  const button = document.createElement('button'); button.className = 'showcase-card';
  const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy';
  img.src = 'quorix-cover://app-' + id + '/portrait';
  img.onerror = () => { img.onerror = null; img.src = 'quorix-cover://app-' + id; };
  const label = document.createElement('span'); label.textContent = name;
  button.dataset.gameId = id; button.dataset.gameName = name;
  button.append(img, label); button.onclick = () => viewInStore(name);
  return button;
}
window.refreshHome = async () => {
  try {
    const games = await window.rat.recommendations();
    byId('recommendRail').replaceChildren(...games.map(g => showcaseCard(g.appId, g.name)));
    if (!games.length) byId('recommendRail').textContent = 'Önerilecek yeni oyun bulunamadı.';
  } catch { byId('recommendRail').textContent = 'Öneriler yüklenemedi.'; }
  try {
    const recent = (await window.rat.getLibrary()).sort((a,b) => (b.addedAt || 0) - (a.addedAt || 0)).slice(0,5);
    byId('recentSection').hidden = !recent.length;
    byId('homeRecent').replaceChildren(...recent.map(g => {
      const card = showcaseCard(g.appId,g.name);
      card.onclick = () => { libraryPage = 1; switchTab('library'); };
      return card;
    }));
  } catch { byId('recentSection').hidden = true; }
};
function slideRecommendations(direction) {
  const rail = byId('recommendRail');
  rail.scrollBy({left: direction * rail.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
byId('recPrev').onclick = () => slideRecommendations(-1);
byId('recNext').onclick = () => slideRecommendations(1);
byId('popPrev').onclick = () => byId('homePopular').scrollBy({ left: -byId('homePopular').clientWidth, behavior: 'smooth' });
byId('popNext').onclick = () => byId('homePopular').scrollBy({ left: byId('homePopular').clientWidth, behavior: 'smooth' });
byId('homePopular').replaceChildren(...showcases.map(([id,name]) => showcaseCard(id,name)));
window.rat.featured('all', 1).then(result => {
  if (result.items?.length) byId('homePopular').replaceChildren(...result.items.map(g => showcaseCard(g.appId, g.name)));
}).catch(() => {});
byId('homeGenres').replaceChildren(...['RPG','Aksiyon','Nişancı','Yarış','Spor','Hayatta Kalma','Korku','Macera','Strateji','Simülasyon','Bağımsız','Bulmaca'].sort((a,b) => a.localeCompare(b,'tr')).map(category => {
  const button = document.createElement('button');
  button.className = 'cat-btn'; button.textContent = category;
  button.onclick = () => {
    switchTab('discover');
    [...document.querySelectorAll('#categoryBar .cat-btn')].find(b => b.dataset.cat === category)?.click();
  };
  return button;
}));
for (const category of ['Macera', 'Aksiyon', 'RPG']) {
  const section = document.createElement('section'); section.className = 'home-section';
  const header = document.createElement('div'); header.className = 'home-section-title';
  const title = document.createElement('h2'); title.textContent = category + ' oyunları';
  const controls = document.createElement('div'); controls.className = 'rail-controls';
  const rail = document.createElement('div'); rail.className = 'recommend-rail';
  for (const [label, direction] of [['‹', -1], ['›', 1]]) {
    const button = document.createElement('button'); button.textContent = label;
    button.setAttribute('aria-label', category + (direction < 0 ? ' önceki' : ' sonraki'));
    button.onclick = () => rail.scrollBy({ left: direction * rail.clientWidth, behavior: 'smooth' });
    controls.append(button);
  }
  header.append(title, controls); section.append(header, rail); byId('homeShelves').append(section);
  window.rat.featured(category, 1).then(result => rail.replaceChildren(...result.items.map(g => showcaseCard(g.appId,g.name)))).catch(() => { section.hidden = true; });
}
showHero(0);
window.refreshHome();
window.rat.onWindowState(maximized => {
  const button = byId('winMax');
  button.querySelector('use').setAttribute('href', maximized ? '#i-restore' : '#i-max');
  button.title = maximized ? 'Geri yükle' : 'Büyüt';
});
let updateCheckRunning = false;
window.checkForUpdates = async () => {
  if (updateCheckRunning) return 'Kontrol sürüyor.';
  updateCheckRunning = true;
  try {
  const release = await window.rat.checkRelease();
  if (!release) return null;
  notify(`${release.title} · ${release.notes} (v${release.version})`, 'success', 'release');
  if (release.downloadUrl) {
    const action=document.createElement('button'); action.className='release-action'; action.textContent='Güncelleyin';
    action.onclick=() => window.rat.openRelease();
    notices.get('release')?.node.append(action);
  }
  await window.rat.acknowledgeRelease();
  return 'Yeni sürüm bulundu.';
  } catch { return null; }
  finally { updateCheckRunning = false; }
};
window.checkForUpdates();
setInterval(() => window.checkForUpdates(), 15 * 60 * 1000);
