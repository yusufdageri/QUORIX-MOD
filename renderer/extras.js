(() => {
  const tr = [
    'Ana sayfa','Mağaza','Kütüphane','Ayarlar','Tümü','Aksiyon','Bağımsız','Bulmaca','Hayatta Kalma','Korku','Macera','Nişancı','RPG','Simülasyon','Spor','Strateji','Yarış',
    'Öne Çıkanlar','Arama sonuçları','Oyun koleksiyonu','Önerilen oyunlar','Popüler oyunlar','Son eklenenler','Türlere göz at','Mağazada incele','Sıradaki',
    'Kütüphaneye ekle','Kütüphanede','Kapat','Geliştirici','Yayıncı','Türler','Çıkış','Steam Kurulum Yolu','Bakım Araçları','Klasör Seç',
    'Steam’i Yeniden Başlat','Altyapıyı Yeniden Kur','Görünüm ve dil','Tema','Koyu','Açık','Renk paleti','Mavi','Mor','Turkuaz','Dil',
    'Arama filtreleri','Tüm oyunlar','Kütüphanemde','Ada göre A–Z','Ada göre Z–A','Kütüphane istatistikleri','Toplam oyun','Tür dağılımı',
    'Kapak önbelleğini temizle','Oyun adı veya App ID ara...','Ara','Steam’de aç','Kaldır','Oyun ara','Kütüphaneye git','Oyun bilgileri yükleniyor…','Oyun bilgileri yüklenemedi.'
  ];
  const translations = {
    en: ['Home','Store','Library','Settings','All','Action','Indie','Puzzle','Survival','Horror','Adventure','Shooter','RPG','Simulation','Sports','Strategy','Racing',
      'Featured','Search results','Game collection','Recommended games','Popular games','Recently added','Browse genres','View in store','Next',
      'Add to library','In library','Close','Developer','Publisher','Genres','Release','Steam installation path','Maintenance tools','Choose folder',
      'Restart Steam','Repair local records','Appearance and language','Theme','Dark','Light','Color palette','Blue','Purple','Teal','Language',
      'Search filters','All games','In my library','Name A–Z','Name Z–A','Library statistics','Total games','Genre distribution',
      'Clear cover cache','Search game name or App ID...','Search','Open in Steam','Remove','Search games','Go to library','Loading game information…','Game information unavailable.'],
    ru: ['Главная','Магазин','Библиотека','Настройки','Все','Экшен','Инди','Головоломки','Выживание','Ужасы','Приключения','Шутер','RPG','Симуляторы','Спорт','Стратегии','Гонки',
      'Избранное','Результаты поиска','Коллекция игр','Рекомендации','Популярные игры','Недавно добавленные','Обзор жанров','В магазине','Далее',
      'Добавить в библиотеку','В библиотеке','Закрыть','Разработчик','Издатель','Жанры','Выход','Путь Steam','Обслуживание','Выбрать папку',
      'Перезапустить Steam','Восстановить записи','Оформление и язык','Тема','Тёмная','Светлая','Палитра','Синяя','Фиолетовая','Бирюзовая','Язык',
      'Фильтры поиска','Все игры','В моей библиотеке','По имени А–Я','По имени Я–А','Статистика библиотеки','Всего игр','Жанры',
      'Очистить кеш обложек','Поиск игры или App ID...','Поиск','Открыть в Steam','Удалить','Поиск игр','В библиотеку','Загрузка информации…','Информация недоступна.'],
    ar: ['الرئيسية','المتجر','المكتبة','الإعدادات','الكل','أكشن','مستقلة','ألغاز','بقاء','رعب','مغامرات','تصويب','RPG','محاكاة','رياضة','استراتيجية','سباق',
      'ألعاب مميزة','نتائج البحث','مجموعة الألعاب','ألعاب مقترحة','ألعاب شائعة','أضيفت مؤخراً','تصفح الأنواع','عرض في المتجر','التالي',
      'أضف إلى المكتبة','في المكتبة','إغلاق','المطور','الناشر','الأنواع','الإصدار','مسار تثبيت Steam','أدوات الصيانة','اختيار مجلد',
      'إعادة تشغيل Steam','إصلاح السجلات','المظهر واللغة','السمة','داكن','فاتح','لوحة الألوان','أزرق','بنفسجي','فيروزي','اللغة',
      'مرشحات البحث','كل الألعاب','في مكتبتي','الاسم تصاعدياً','الاسم تنازلياً','إحصاءات المكتبة','مجموع الألعاب','توزيع الأنواع',
      'مسح ذاكرة الأغلفة','ابحث باسم اللعبة أو App ID...','بحث','فتح في Steam','إزالة','البحث عن ألعاب','الذهاب للمكتبة','جار تحميل المعلومات…','المعلومات غير متاحة.']
  };
  let lang = 'tr', genres = {}, filter = 'all', order = 'az';
  const phrases = {
    "Steam kurulum yolunu ve bakım araçlarını yönet.": ["Manage your Steam path and maintenance tools.", "Управляйте путём Steam и обслуживанием.", "أدر مسار Steam وأدوات الصيانة."],
    "Steam'in kurulu olduğu klasörü seç veya yolunu gir.": ["Choose the Steam folder or enter its path.", "Выберите папку Steam или введите путь.", "اختر مجلد Steam أو أدخل المسار."],
    "Eklediğin Steam oyunlarına buradan ulaşabilirsin.": ["Access your added Steam games here.", "Здесь находятся добавленные игры Steam.", "يمكنك الوصول إلى ألعاب Steam المضافة هنا."],
    "Henüz kütüphanen boş...": ["Your library is empty...", "Библиотека пуста...", "مكتبتك فارغة..."],
    "Mağazaya git": ["Go to store", "В магазин", "الذهاب إلى المتجر"],
    "Kurulum dizini": ["Installation directory", "Каталог установки", "مجلد التثبيت"],
    "Steam'i yeniden başlat veya altyapıyı onar.": ["Restart Steam or repair local records.", "Перезапустите Steam или восстановите записи.", "أعد تشغيل Steam أو أصلح السجلات المحلية."],
    "Steam'i Yeniden Başlat": ["Restart Steam", "Перезапустить Steam", "إعادة تشغيل Steam"],
    "ÖNE ÇIKAN OYUN": ["FEATURED GAME", "ИГРА В ПОДБОРКЕ", "لعبة مميزة"],
    "SENİN İÇİN": ["FOR YOU", "ДЛЯ ВАС", "من أجلك"],
    "KOLEKSİYON": ["COLLECTION", "КОЛЛЕКЦИЯ", "المجموعة"],
    "TERCİHLER": ["PREFERENCES", "ПРЕДПОЧТЕНИЯ", "التفضيلات"],
    "OYUNLARIN": ["YOUR GAMES", "ВАШИ ИГРЫ", "ألعابك"]
  };
  const attributes = new WeakMap();
  const originals = new WeakMap();
  function translate(root = document.body) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (node.parentElement?.closest('script,style,input,textarea')) continue;
      const old = originals.get(node);
      const source = old && node.nodeValue === old.output ? old.source : node.nodeValue;
      const key = source.trim(), index = tr.indexOf(key);
      if (index < 0 && !phrases[key]) continue;
      const value = phrases[key]?.[['en','ru','ar'].indexOf(lang)] || translations[lang]?.[index] || key;
      const output = source.replace(key, value);
      originals.set(node, { source, output });
      if (node.nodeValue !== output) node.nodeValue = output;
    }
    for (const el of root.querySelectorAll?.('[placeholder], [title], [aria-label]') || []) {
      let saved = attributes.get(el);
      if (!saved) { saved = {}; attributes.set(el, saved); }
      for (const attr of ['placeholder','title','aria-label']) {
        if (!el.hasAttribute(attr)) continue;
        const current = el.getAttribute(attr);
        const previous = saved[attr];
        const source = previous && current === previous.output ? previous.source : current;
        const index = tr.indexOf(source);
        const output = translations[lang]?.[index] || phrases[source]?.[['en','ru','ar'].indexOf(lang)] || source;
        saved[attr] = { source, output };
        if (current !== output) el.setAttribute(attr, output);
      }
    }
  }
  function appearance(settings) {
    lang = translations[settings.language] ? settings.language : 'tr';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = settings.theme || 'dark';
    document.documentElement.dataset.palette = settings.palette || 'blue';
    translate();
  }
  const panel = document.createElement('article'); panel.className = 'extra-panel';
  const h = document.createElement('h2'); h.textContent = 'Görünüm ve dil'; panel.append(h);
  const fields = [
    ['Tema','theme',[['dark','Koyu'],['light','Açık']]],
    ['Renk paleti','palette',[['blue','Mavi'],['purple','Mor'],['teal','Turkuaz']]],
    ['Dil','language',[['tr','Türkçe'],['en','English'],['ru','Русский'],['ar','العربية']]]
  ];
  const selects = {};
  for (const [label, key, values] of fields) {
    const l = document.createElement('label'); l.textContent = label;
    const select = document.createElement('select');
    for (const [value, name] of values) { const o = new Option(name, value); select.add(o); }
    selects[key] = select; l.append(select); panel.append(l);
    select.onchange = async () => {
      const settings = await window.rat.setSettings({ [key]: select.value });
      appearance(settings);
    };
  }
  const clear = document.createElement('button'); clear.className = 'secondary-btn'; clear.textContent = 'Kapak önbelleğini temizle';
  clear.onclick = async () => { try { const n = await window.rat.clearCoverCache(); notify(n + ' kapak silindi.'); } catch { notify('Önbellek temizlenemedi.', 'error'); } };
  panel.append(clear); document.querySelector('.settings-grid').append(panel);
  window.rat.getSettings().then(s => {
    for (const key of Object.keys(selects)) if (s[key]) selects[key].value = s[key];
    appearance(s);
  });
  window.rat.genres().then(g => { genres = g; });
  const stats = document.createElement('section'); stats.className = 'extra-panel';
  const heading = document.createElement('h2'); heading.textContent = 'Kütüphane istatistikleri';
  const list = document.createElement('div'); list.className = 'stat-list'; stats.append(heading, list);
  document.querySelector('#tab-library .section-heading').before(stats);
  async function updateStats() {
    const games = await window.rat.getLibrary();
    list.replaceChildren();
    const counts = {};
    for (const game of games) for (const g of genres[game.appId] || []) counts[g] = (counts[g] || 0) + 1;
    const total = document.createElement('div');
    total.className = 'stat-total';
    total.textContent = games.length + ' oyun';
    list.append(total);
    const chart = document.createElement('div'); chart.className = 'stat-chart';
    for (const [genre, count] of Object.entries(counts).sort((a,b) => b[1]-a[1])) {
      const row = document.createElement('div'); row.className = 'stat-row';
      const label = document.createElement('span'); label.textContent = genre;
      const track = document.createElement('div'); track.className = 'stat-track';
      const fill = document.createElement('div'); fill.style.width = Math.min(100, count / Math.max(1, games.length) * 100) + '%';
      const value = document.createElement('strong'); value.textContent = count;
      track.append(fill); row.append(label, track, value); chart.append(row);
    }
    if (!Object.keys(counts).length) {
      const note = document.createElement('p'); note.textContent = 'Tür bilgisi bulunan kayıt yok.'; chart.append(note);
    }
    list.append(chart);
    translate(list);
  }
  window.addEventListener('quorix-library-changed', updateStats);
  window.rat.genres().then(g => { genres = g; updateStats(); });
  let scheduled = false;
  const pending = new Set();
  new MutationObserver(records => {
    if (lang === 'tr') return;
    for (const record of records) {
      if (record.type === 'characterData') pending.add(record.target.parentElement);
      for (const node of record.addedNodes) pending.add(node.nodeType === 1 ? node : node.parentElement);
    }
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      for (const root of pending) if (root?.isConnected) translate(root);
      pending.clear();
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
