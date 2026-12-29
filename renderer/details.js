(() => {
  window.addEventListener('load', () => {
    const intro = document.querySelector('.intro-screen');
    requestAnimationFrame(() => requestAnimationFrame(() => intro?.classList.add('intro-start')));
  }, { once: true });
  const bar = document.getElementById('categoryBar');
  const categories = [...bar.querySelectorAll('[data-cat]')];
  categories.sort((a,b) => a.dataset.cat === 'all' ? -1 : b.dataset.cat === 'all' ? 1 : a.textContent.localeCompare(b.textContent, 'tr'));
  bar.append(...categories);
  document.addEventListener('pointerover', e => {
    const button = e.target.closest('.tab, .cat-btn');
    if (!button || button.contains(e.relatedTarget)) return;
    const rect = button.getBoundingClientRect();
    button.style.setProperty('--light-x', Math.max(0, Math.min(100, (e.clientX - rect.left) / rect.width * 100)) + '%');
    button.classList.remove('light-enter');
    requestAnimationFrame(() => button.classList.add('light-enter'));
  });
  document.addEventListener('pointerout', e => {
    const button = e.target.closest('.tab, .cat-btn');
    if (button && !button.contains(e.relatedTarget)) button.classList.remove('light-enter');
  });
  const dialog = document.createElement('dialog');
  dialog.className = 'game-detail';
  const close = document.createElement('button'); close.className = 'detail-close'; close.textContent = '×'; close.setAttribute('aria-label','Kapat');
  const art = document.createElement('img'); art.alt = '';
  const title = document.createElement('h2');
  const desc = document.createElement('p');
  const meta = document.createElement('div'); meta.className = 'detail-meta';
  const add = document.createElement('button'); add.className = 'primary-btn';
  dialog.append(close, art, title, desc, meta, add); document.body.append(dialog);
  close.onclick = () => dialog.close();
  let sequence = 0;
  async function open(id, name) {
    const current = ++sequence;
    title.textContent = name || 'Oyun'; desc.textContent = 'Oyun bilgileri yükleniyor…'; meta.replaceChildren();
    art.src = 'quorix-cover://app-' + id;
    const game = { appId: Number(id), name, image: art.src };
    const owned = hasGame(id);
    add.textContent = owned ? 'Kütüphanede' : 'Kütüphaneye ekle'; add.disabled = owned;
    add.onclick = async () => {
      add.disabled = true;
      const ok = await addGame(game);
      if (current !== sequence) return;
      add.textContent = ok ? 'Kütüphanede' : 'Kütüphaneye ekle'; add.disabled = ok;
    };
    if (!dialog.open) dialog.showModal();
    try {
      const d = await window.rat.details(id);
      if (current !== sequence) return;
      title.textContent = d.name; game.name = d.name;
      desc.textContent = d.description || 'Açıklama bulunamadı.';
      for (const [label, value] of [['Geliştirici',d.developers.join(', ')],['Yayıncı',d.publishers.join(', ')],['Türler',d.genres.join(', ')],['Çıkış',d.release]]) {
        if (!value) continue;
        const row = document.createElement('p'); row.textContent = label + ' · ' + value; meta.append(row);
      }
    } catch { if (current === sequence) desc.textContent = 'Steam bilgileri şu anda alınamıyor.'; }
  }
  document.addEventListener('click', e => {
    if (e.target.closest('.add-btn, .card-footer')) return;
    const card = e.target.closest('[data-game-id], .game-card');
    if (!card) return;
    e.preventDefault(); e.stopPropagation();
    open(card.dataset.gameId || card.dataset.appId, card.dataset.gameName);
  }, true);
})();
