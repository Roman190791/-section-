const STORAGE_KEY = 'lumis_2040_kb_v2';

let knowledgeBase = [];
let isFetching = false;

const kbListEl = document.getElementById('kbList');
const kbCounterEl = document.getElementById('kbCounter');
const kbSearchInput = document.getElementById('kbSearchInput');
const navButtons = document.querySelectorAll('.nav-item');
const screens = document.querySelectorAll('.module-screen');

// Ініціалізація бази: беремо збережене + підтягуємо knowledge.json з репозиторію
async function initKB() {
  try {
    const savedRaw = localStorage.getItem(STORAGE_KEY);
    if (savedRaw) {
      knowledgeBase = JSON.parse(savedRaw);
    }

    // Підвантажуємо knowledge.json із твого репозиторію
    const res = await fetch('./knowledge.json?t=' + Date.now());
    if (res.ok) {
      const jsonData = await res.json();
      const items = Array.isArray(jsonData) ? jsonData : (jsonData.items || jsonData.knowledge || []);
      
      items.forEach((entry, idx) => {
        const topic = entry.topic || entry.question || entry.title || 'Без теми';
        const fact = entry.fact || entry.answer || entry.text || '';
        const category = entry.category || 'База';
        
        const exists = knowledgeBase.some(k => k.topic === topic && k.fact === fact);
        if (!exists && fact) {
          knowledgeBase.push({
            id: entry.id || `json-${idx}`,
            topic,
            fact,
            category,
            source: 'knowledge.json'
          });
        }
      });
      saveKB();
    }
  } catch (e) {
    console.warn('Не вдалося прочитати knowledge.json напряму:', e);
  }

  updateCounter();
  renderKB();
}

function saveKB() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(knowledgeBase));
  updateCounter();
}

function updateCounter() {
  if (kbCounterEl) kbCounterEl.textContent = `БАЗА: ${knowledgeBase.length}`;
}

// Перемикання вкладок
navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-target');
    navButtons.forEach(b => b.classList.remove('active'));
    screens.forEach(s => s.classList.remove('active'));

    btn.classList.add('active');
    const targetScreen = document.getElementById(targetId);
    if (targetScreen) targetScreen.classList.add('active');
  });
});

// Відображення списку
function renderKB(filterQuery = '') {
  const q = filterQuery.trim().toLowerCase();
  const filtered = q
    ? knowledgeBase.filter(item =>
        (item.topic || '').toLowerCase().includes(q) ||
        (item.fact || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      )
    : knowledgeBase;

  kbListEl.innerHTML = '';

  if (filtered.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'kb-item';
    emptyCard.innerHTML = `
      <div class="kb-topic">У базі немає запису за запитом «${escapeHTML(filterQuery)}»</div>
      <div class="kb-fact" style="color: var(--text-muted);">
        Натисніть <b>Enter</b> — система сама знайде інформацію в пошуковику та збереже в базу.
      </div>
    `;
    kbListEl.appendChild(emptyCard);
    return;
  }

  filtered.forEach(item => {
    const card = document.createElement('article');
    card.className = 'kb-item';
    card.innerHTML = `
      <div class="kb-item-header">
        <div class="kb-topic">${escapeHTML(item.topic)}</div>
        <span class="kb-tag">${escapeHTML(item.category)}</span>
      </div>
      <div class="kb-fact">${escapeHTML(item.fact)}</div>
    `;
    kbListEl.appendChild(card);
  });
}

// Автономний пошук і генерація запису по Enter
async function autoDiscoverAndSave(query) {
  const cleanQuery = query.trim();
  if (!cleanQuery || isFetching) return;

  isFetching = true;
  const originalPlaceholder = kbSearchInput.placeholder;
  kbSearchInput.value = '';
  kbSearchInput.placeholder = `⏳ Шукаю в мережі: "${cleanQuery}"...`;
  kbSearchInput.disabled = true;

  try {
    const searchUrl = `https://uk.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&format=json&origin=*&srlimit=3`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();

    const hits = searchData?.query?.search || [];
    if (hits.length === 0) {
      showSystemNotice(`За запитом «${cleanQuery}» нічого не знайдено.`);
      return;
    }

    let chosenTitle = hits[0].title;
    for (const hit of hits) {
      const exists = knowledgeBase.some(item =>
        item.topic.toLowerCase().includes(hit.title.toLowerCase())
      );
      if (!exists) {
        chosenTitle = hit.title;
        break;
      }
    }

    const summaryUrl = `https://uk.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(chosenTitle)}`;
    const summaryRes = await fetch(summaryUrl);
    const summaryData = await summaryRes.json();

    if (!summaryData || !summaryData.extract) {
      showSystemNotice(`Не вдалося отримати опис для «${chosenTitle}».`);
      return;
    }

    const sentences = summaryData.extract.split(/(?<=[.!?])\s+/);
    const conciseFact = sentences.slice(0, 3).join(' ');
    const topicKeywords = `${cleanQuery.toLowerCase()}, ${chosenTitle.toLowerCase()}`;
    const category = summaryData.description
      ? capitalizeFirst(summaryData.description.split(',')[0].slice(0, 22))
      : 'Автопошук';

    knowledgeBase.unshift({
      id: 'auto-' + Date.now(),
      topic: topicKeywords,
      fact: conciseFact,
      category: category,
      source: 'Мережа'
    });

    saveKB();
    renderKB();
  } catch (err) {
    showSystemNotice('Помилка з’єднання з пошуковиком.');
  } finally {
    isFetching = false;
    kbSearchInput.disabled = false;
    kbSearchInput.placeholder = originalPlaceholder;
    kbSearchInput.focus();
  }
}

// Фонове автодоповнення бази новими фактами за існуючими темами
async function runBackgroundExpansion() {
  if (isFetching || knowledgeBase.length === 0) return;

  const randomItem = knowledgeBase[Math.floor(Math.random() * knowledgeBase.length)];
  const keywords = (randomItem.topic || '').split(',').map(s => s.trim()).filter(Boolean);
  const seedWord = keywords[Math.floor(Math.random() * keywords.length)];
  if (!seedWord) return;

  try {
    const searchUrl = `https://uk.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(seedWord)}&format=json&origin=*&srlimit=5`;
    const res = await fetch(searchUrl);
    const data = await res.json();
    const hits = data?.query?.search || [];

    const freshHit = hits.find(hit =>
      !knowledgeBase.some(item => (item.topic || '').toLowerCase().includes(hit.title.toLowerCase()))
    );

    if (freshHit) {
      const summaryUrl = `https://uk.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(freshHit.title)}`;
      const sumRes = await fetch(summaryUrl);
      const sumData = await sumRes.json();

      if (sumData && sumData.extract) {
        const sentences = sumData.extract.split(/(?<=[.!?])\s+/);
        const conciseFact = sentences.slice(0, 2).join(' ');

        knowledgeBase.unshift({
          id: 'bg-' + Date.now(),
          topic: `${seedWord.toLowerCase()}, ${freshHit.title.toLowerCase()}`,
          fact: conciseFact,
          category: 'Дослідник',
          source: 'Авто-ШІ'
        });
        saveKB();
        if (!kbSearchInput.value.trim()) renderKB();
      }
    }
  } catch (e) {}
}

function showSystemNotice(text) {
  const notice = document.createElement('div');
  notice.className = 'kb-item';
  notice.style.borderColor = 'var(--accent)';
  notice.innerHTML = `<div class="kb-fact" style="color: var(--accent);">${escapeHTML(text)}</div>`;
  kbListEl.prepend(notice);
  setTimeout(() => notice.remove(), 4500);
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function capitalizeFirst(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

kbSearchInput.addEventListener('input', (e) => renderKB(e.target.value));
kbSearchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    autoDiscoverAndSave(kbSearchInput.value);
  }
});

initKB();
setTimeout(runBackgroundExpansion, 10000);
setInterval(runBackgroundExpansion, 60000);
