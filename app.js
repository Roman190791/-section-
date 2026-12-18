// LUMIS 2040 // STUDIO — Єдине швидке ядро (v16)
const STORAGE_KB_KEY = 'lumis_kb_custom_v16';
const STORAGE_STATE_KEY = 'lumis_app_state_v16';

let knowledgeBase = [];
let filteredBase = [];
let activeCategory = 'Усі';
let visibleLimit = 40;
let searchDebounceTimer = null;

// Стан системи (окремі боти, окремі канали, гаманець, активний пост)
let appState = {
  bots: [],
  channels: [],
  selectedBotId: '',
  selectedChannelId: '',
  walletAddress: '',
  walletNetwork: 'USDT (TRC20 / TON)',
  addWalletToPost: false
};

// Стан Студії (одне вікно прев'ю, підтримка фото з інтернету + 10с відео WebM)
let studioState = {
  topic: '',
  text: '',
  imageSourceMode: 'auto', // 'auto' (пошук реального фото + AI fallback), 'ai' (AI арт), 'wiki' (тільки реальні фото з мережі)
  aspectRatio: '16:9',
  imageUrl: '',
  videoBlob: null,
  videoUrl: '',
  mediaType: 'image', // 'image' | 'video'
  isRecordingVideo: false
};

document.addEventListener('DOMContentLoaded', async () => {
  loadAppState();
  initNavigation();
  await loadKnowledgeBase();
  initSearchInput();
  if (knowledgeBase.length > 0) {
    generateStudioContent(knowledgeBase[0], false);
  }
  renderAllModules();
});

// Тост-сповіщення
function showToast(msg) {
  const el = document.getElementById('toastBox');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2800);
}

// 1. Навігація без перезавантажень
function initNavigation() {
  const buttons = document.querySelectorAll('.nav-item');
  const screens = document.querySelectorAll('.module-screen');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      screens.forEach(s => s.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-target');
      const targetScreen = document.getElementById(targetId);
      if (targetScreen) targetScreen.classList.add('active');

      if (targetId === 'screen-console') renderConsole();
    });
  });
}

// 2. Завантаження бази знань (2300+ записів + користувацькі)
async function loadKnowledgeBase() {
  let fileData = [];
  try {
    const res = await fetch('knowledge.json?v=16');
    if (res.ok) {
      const parsed = await res.json();
      fileData = Array.isArray(parsed) ? parsed : (parsed.items || []);
    }
  } catch (e) {
    console.warn('Не вдалося завантажити knowledge.json:', e);
  }

  let localData = [];
  try {
    const saved = localStorage.getItem(STORAGE_KB_KEY);
    if (saved) localData = JSON.parse(saved);
  } catch (e) {}

  const seen = new Set();
  const combined = [];

  [...localData.slice().reverse(), ...fileData].forEach((item, index) => {
    const topic = String(item.topic || item.title || item.q || 'Запис').trim();
    const fact = String(item.fact || item.text || item.content || item.a || '').trim();
    if (!fact) return;
    const key = topic.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);

    combined.push({
      id: index,
      topic,
      fact,
      category: item.category || 'Загальне',
      source: item.source || 'База'
    });
  });

  knowledgeBase = combined;
  updateCounter();
  renderCategoryPills();
  applyKnowledgeFilter();
}

function updateCounter() {
  const counter = document.getElementById('kbCounter');
  if (counter) counter.textContent = `БАЗА: ${knowledgeBase.length}`;
}

function renderCategoryPills() {
  const container = document.getElementById('kbCategoryPills');
  if (!container) return;

  const categories = ['Усі', 'Розмовник', 'Словник', 'Космос та Астрофізика', 'Штучний Інтелект та Майбутнє', 'Фізика та Енергетика', 'Біологія та Медицина', 'Економіка, Стратегія та Фінанси', 'Історія та Цивілізації', 'Мережа'];
  container.innerHTML = categories.map(cat => `
    <button class="pill ${activeCategory === cat ? 'active' : ''}" onclick="selectCategory('${escapeAttr(cat)}')">
      ${escapeHtml(cat)}
    </button>
  `).join('');
}

window.selectCategory = function(cat) {
  activeCategory = cat;
  visibleLimit = 40;
  renderCategoryPills();
  applyKnowledgeFilter();
};

function applyKnowledgeFilter() {
  const input = document.getElementById('kbSearchInput');
  const q = input ? input.value.trim().toLowerCase() : '';

  filteredBase = knowledgeBase.filter(item => {
    const matchCat = activeCategory === 'Усі' || item.category === activeCategory || item.source === activeCategory;
    if (!matchCat) return false;
    if (!q) return true;
    return item.topic.toLowerCase().includes(q) || item.fact.toLowerCase().includes(q);
  });

  renderKnowledgeList();
}

// 3. Віртуалізований рендер списку (нуль підвисань при 2500+ записах)
function renderKnowledgeList() {
  const listEl = document.getElementById('kbList');
  const labelEl = document.getElementById('kbFilteredLabel');
  const loadMoreBtn = document.getElementById('kbLoadMoreBtn');
  if (!listEl) return;

  const slice = filteredBase.slice(0, visibleLimit);
  if (labelEl) labelEl.textContent = `Показано: ${slice.length} із ${filteredBase.length}`;

  if (!slice.length) {
    listEl.innerHTML = `
      <div class="kb-item">
        <div class="kb-fact" style="color:var(--text-muted)">
          За цим запитом нічого не знайдено. Натисни <b>Enter</b> у рядку пошуку, щоб автоматично знайти та додати тему з інтернету.
        </div>
      </div>`;
    if (loadMoreBtn) loadMoreBtn.style.display = 'none';
    return;
  }

  listEl.innerHTML = slice.map(item => `
    <div class="kb-item">
      <div class="kb-item-header">
        <div class="kb-topic">${escapeHtml(item.topic)}</div>
        <span class="kb-tag">${escapeHtml(item.category)}</span>
      </div>
      <div class="kb-fact">${escapeHtml(item.fact)}</div>
      <div style="margin-top:4px; display:flex; justify-content:flex-end;">
        <button class="btn btn-soft" style="padding:5px 11px; font-size:12px;" onclick="sendToStudioById(${item.id})">
          У Студію →
        </button>
      </div>
    </div>
  `).join('');

  if (loadMoreBtn) {
    loadMoreBtn.style.display = filteredBase.length > visibleLimit ? 'block' : 'none';
    loadMoreBtn.onclick = () => {
      visibleLimit += 50;
      renderKnowledgeList();
    };
  }
}

// 4. Пошук з debounce (без лагів) + автопарсинг по Enter
function initSearchInput() {
  const input = document.getElementById('kbSearchInput');
  if (!input) return;

  input.addEventListener('input', () => {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      visibleLimit = 40;
      applyKnowledgeFilter();
    }, 160);
  });

  input.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
      const query = input.value.trim();
      if (!query) return;
      input.disabled = true;
      const prev = input.placeholder;
      input.placeholder = `Пошук у мережі: "${query}"...`;

      const added = await fetchKnowledgeFromWeb(query);
      input.disabled = false;
      input.placeholder = prev;
      if (added) {
        input.value = '';
        activeCategory = 'Усі';
        renderCategoryPills();
        applyKnowledgeFilter();
        showToast(`Додано в базу: ${added.topic}`);
      } else {
        showToast('Не вдалося знайти статтю за цим запитом.');
      }
      input.focus();
    }
  });
}

async function fetchKnowledgeFromWeb(query) {
  try {
    const res = await fetch(`https://uk.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.extract && data.type !== 'disambiguation') {
        return addKnowledgeItem(data.title || query, data.extract, 'Мережа', 'Мережа');
      }
    }
  } catch (e) {}

  try {
    const sRes = await fetch(`https://uk.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`);
    if (sRes.ok) {
      const sData = await sRes.json();
      const hit = sData?.query?.search?.[0];
      if (hit) {
        const clean = hit.snippet.replace(/<[^>]*>?/gm, '');
        return addKnowledgeItem(hit.title, clean + '...', 'Мережа', 'Мережа');
      }
    }
  } catch (e) {}
  return null;
}

function addKnowledgeItem(topic, fact, category = 'Мережа', source = 'Мережа') {
  const newItem = {
    id: Date.now(),
    topic,
    fact,
    category,
    source
  };
  knowledgeBase.unshift(newItem);

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KB_KEY) || '[]');
    saved.push(newItem);
    localStorage.setItem(STORAGE_KB_KEY, JSON.stringify(saved));
  } catch (e) {}

  updateCounter();
  return newItem;
}

window.sendToStudioById = function(id) {
  const item = knowledgeBase.find(x => x.id === id);
  if (!item) return;
  generateStudioContent(item, true);
  document.querySelector('[data-target="screen-studio"]')?.click();
};

// =========================================================================
// 5. МОДУЛЬ «2. СТУДІЯ» — Автогенерація фото з інтернету + 10с відео WebM
// =========================================================================
async function resolveWebImageUrl(topic, mode = 'auto') {
  const cleanTopic = topic.replace(/\(.*?\)/g, '').replace(/#/g, '').trim();
  const is16x9 = studioState.aspectRatio === '16:9';
  const w = is16x9 ? 1024 : 720;
  const h = is16x9 ? 576 : 1280;

  // Якщо режим 'auto' або 'wiki', спочатку пробуємо знайти реальне зображення через Wikipedia / Wikimedia API
  if (mode === 'auto' || mode === 'wiki') {
    try {
      const wikiRes = await fetch(`https://uk.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanTopic)}&gsrlimit=3&prop=pageimages&pithumbsize=1000&format=json&origin=*`);
      if (wikiRes.ok) {
        const wData = await wikiRes.json();
        const pages = wData?.query?.pages ? Object.values(wData.query.pages) : [];
        const withImg = pages.find(p => p.thumbnail && p.thumbnail.source);
        if (withImg) {
          return withImg.thumbnail.source;
        }
      }
    } catch (e) {}
  }

  // Надійний безкоштовний AI-генератор зображень з інтернету за темою (працює без ключів)
  const seed = Math.floor(Math.random() * 9999999);
  const prompt = encodeURIComponent(`${cleanTopic}, futuristic neon cybernetic concept art, ultra detailed, cinematic lighting, 8k`);
  return `https://image.pollinations.ai/prompt/${prompt}?width=${w}&height=${h}&seed=${seed}&nologo=true`;
}

window.generateStudioContent = async function(item, notify = true) {
  const selected = item || knowledgeBase[Math.floor(Math.random() * knowledgeBase.length)] || {
    topic: 'Технології майбутнього 2040',
    fact: 'Автономні системи та нейромережі відкривають нову еру цифрової творчості.'
  };

  if (studioState.videoUrl) {
    URL.revokeObjectURL(studioState.videoUrl);
    studioState.videoUrl = '';
    studioState.videoBlob = null;
  }

  const shortTitle = selected.topic.replace(/\s*\(.*?·\s*#\d+\)/, '');
  studioState.topic = shortTitle;
  studioState.text = `⚡ ${shortTitle}\n\n${selected.fact}\n\n#LUMIS2040 #Технології`;
  studioState.mediaType = 'image';
  studioState.imageUrl = await resolveWebImageUrl(shortTitle, studioState.imageSourceMode);

  renderStudio();
  renderConsole();
  if (notify) showToast('Контент та зображення з інтернету згенеровано');
};

window.refreshStudioImage = async function() {
  const topic = studioState.topic || 'Futuristic Cybernetic Core';
  if (studioState.videoUrl) {
    URL.revokeObjectURL(studioState.videoUrl);
    studioState.videoUrl = '';
    studioState.videoBlob = null;
  }
  studioState.mediaType = 'image';
  showToast('Оновлення зображення з мережі...');
  studioState.imageUrl = await resolveWebImageUrl(topic, studioState.imageSourceMode);
  renderStudio();
  renderConsole();
};

// Генератор 10-секундного відео (WebM) з ефектом руху камери, хвилі та кібер-HUD
window.generate10SecVideo = async function() {
  if (studioState.isRecordingVideo) return;
  studioState.isRecordingVideo = true;
  renderStudio();

  const progWrap = document.getElementById('videoProgressWrap');
  const progFill = document.getElementById('videoProgressFill');
  if (progWrap) progWrap.style.display = 'block';

  try {
    const is16x9 = studioState.aspectRatio === '16:9';
    const width = is16x9 ? 960 : 540;
    const height = is16x9 ? 540 : 960;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Завантажуємо поточне зображення з інтернету через CORS для рендеру у відео
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const imgLoaded = await new Promise((resolve) => {
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = studioState.imageUrl;
      setTimeout(() => resolve(false), 6000);
    });

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2500000 });
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const durationMs = 10000; // Рівно 10 секунд
    const startTime = performance.now();
    recorder.start();

    await new Promise((resolve) => {
      function drawFrame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        if (progFill) progFill.style.width = `${Math.round(progress * 100)}%`;

        // Фон
        ctx.fillStyle = '#061019';
        ctx.fillRect(0, 0, width, height);

        // Плавний кінематографічний зум та панорамування фото з інтернету
        if (imgLoaded && img.naturalWidth > 0) {
          const scale = 1.0 + progress * 0.14;
          const imgRatio = img.naturalWidth / img.naturalHeight;
          const canvasRatio = width / height;
          let drawW, drawH;
          if (imgRatio > canvasRatio) {
            drawH = height * scale;
            drawW = drawH * imgRatio;
          } else {
            drawW = width * scale;
            drawH = drawW / imgRatio;
          }
          const offsetX = (width - drawW) / 2 + Math.sin(progress * Math.PI * 2) * 14;
          const offsetY = (height - drawH) / 2;
          ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

          // Легке затемнення для читабельності HUD
          const grad = ctx.createLinearGradient(0, height * 0.45, 0, height);
          grad.addColorStop(0, 'rgba(6,16,25,0.1)');
          grad.addColorStop(1, 'rgba(6,16,25,0.88)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        } else {
          // Резервна багатошарова кібер-хвиля, якщо фото заблоковано CORS
          for (let i = 0; i < 28; i++) {
            const x = (width / 28) * i;
            const y = height / 2 + Math.sin(progress * 12 + i * 0.4) * 90;
            ctx.fillStyle = 'rgba(0, 210, 255, 0.35)';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Неонова рамка та аудіо-хвиля знизу
        ctx.strokeStyle = 'rgba(0, 210, 255, 0.65)';
        ctx.lineWidth = 3;
        ctx.strokeRect(14, 14, width - 28, height - 28);

        // Заголовок теми у кадрі
        ctx.fillStyle = '#00d2ff';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('LUMIS 2040 // LIVE STREAM', 28, 44);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        const titleText = (studioState.topic || 'LUMIS 2040').slice(0, 42);
        ctx.fillText(titleText, 28, height - 54);

        // Прогрес-лінія часу внизу кадру
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(28, height - 32, width - 56, 5);
        ctx.fillStyle = '#00e676';
        ctx.fillRect(28, height - 32, (width - 56) * progress, 5);

        if (elapsed < durationMs) {
          requestAnimationFrame(drawFrame);
        } else {
          recorder.stop();
        }
      }

      recorder.onstop = () => resolve();
      requestAnimationFrame(drawFrame);
    });

    const blob = new Blob(chunks, { type: 'video/webm' });
    if (studioState.videoUrl) URL.revokeObjectURL(studioState.videoUrl);
    studioState.videoBlob = blob;
    studioState.videoUrl = URL.createObjectURL(blob);
    studioState.mediaType = 'video';
    showToast('10-секундне відео (WebM) готове!');
  } catch (err) {
    console.error(err);
    showToast('Помилка запису відео у цьому браузері.');
  } finally {
    studioState.isRecordingVideo = false;
    renderStudio();
    renderConsole();
  }
};

function renderStudio() {
  const container = document.getElementById('studioContainer');
  if (!container) return;

  const isVideo = studioState.mediaType === 'video' && studioState.videoUrl;

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Студія: Автогенератор Фото та 10с Відео</div>
        <span class="kb-tag">${isVideo ? 'Формат: Відео 10с (WebM)' : 'Формат: Фото з інтернету'}</span>
      </div>

      <div class="grid-2">
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Джерело зображень з інтернету</label>
          <select onchange="studioState.imageSourceMode = this.value; refreshStudioImage();">
            <option value="auto" ${studioState.imageSourceMode === 'auto' ? 'selected' : ''}>Авто (Реальні фото + AI-арт)</option>
            <option value="ai" ${studioState.imageSourceMode === 'ai' ? 'selected' : ''}>Тільки AI-генерація з мережі</option>
            <option value="wiki" ${studioState.imageSourceMode === 'wiki' ? 'selected' : ''}>Реальні фото з енциклопедії</option>
          </select>
        </div>
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Пропорції кадру</label>
          <select onchange="studioState.aspectRatio = this.value; refreshStudioImage();">
            <option value="16:9" ${studioState.aspectRatio === '16:9' ? 'selected' : ''}>16:9 (Горизонтальний пост)</option>
            <option value="9:16" ${studioState.aspectRatio === '9:16' ? 'selected' : ''}>9:16 (Stories / Reels / Shorts)</option>
          </select>
        </div>
      </div>

      <div class="btn-row">
        <button class="btn btn-primary" onclick="generateStudioContent(null, true)" ${studioState.isRecordingVideo ? 'disabled' : ''}>
          Випадкова тема
        </button>
        <button class="btn" onclick="refreshStudioImage()" ${studioState.isRecordingVideo ? 'disabled' : ''}>
          Нове фото з інтернету
        </button>
        <button class="btn btn-soft" onclick="generate10SecVideo()" ${studioState.isRecordingVideo ? 'disabled' : ''}>
          ${studioState.isRecordingVideo ? 'Запис відео 10с...' : 'Зробити відео 10с'}
        </button>
      </div>

      <div class="progress-bar-wrap" id="videoProgressWrap" style="display:${studioState.isRecordingVideo ? 'block' : 'none'};">
        <div class="progress-bar-fill" id="videoProgressFill"></div>
      </div>

      <!-- Єдине вікно прев'ю (без дублювання) -->
      <div class="media-stage">
        ${isVideo
          ? `<video src="${studioState.videoUrl}" controls autoplay loop playsinline></video>`
          : `<img src="${studioState.imageUrl}" alt="Зображення з інтернету" onerror="this.src='icon-512.png'">`
        }
      </div>

      <div>
        <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Текст публікації (можна редагувати)</label>
        <textarea rows="5" oninput="studioState.text = this.value;">${escapeHtml(studioState.text)}</textarea>
      </div>

      <div class="btn-row">
        <button class="btn btn-primary" style="flex:1;" onclick="document.querySelector('[data-target=\\'screen-console\\']').click()">
          Передати в Пульт для публікації →
        </button>
        ${isVideo ? `<a class="btn" href="${studioState.videoUrl}" download="lumis_10s.webm">Скачати WebM</a>` : ''}
      </div>
    </div>
  `;
}

// =========================================================================
// 6. МОДУЛЬ «3. ПУЛЬТ» — Вибір бота, вибір каналу та публікація
// =========================================================================
function renderConsole() {
  const container = document.getElementById('consoleContainer');
  if (!container) return;

  const isVideo = studioState.mediaType === 'video' && studioState.videoBlob;

  const botOptions = appState.bots.length
    ? appState.bots.map(b => `<option value="${b.id}" ${appState.selectedBotId === b.id ? 'selected' : ''}>${escapeHtml(b.name)}</option>`).join('')
    : `<option value="">-- Немає доданих ботів (додай у Профілі) --</option>`;

  const channelOptions = appState.channels.length
    ? appState.channels.map(c => `<option value="${c.id}" ${appState.selectedChannelId === c.id ? 'selected' : ''}>${escapeHtml(c.title)} (${escapeHtml(c.chatId)})</option>`).join('')
    : `<option value="">-- Немає доданих каналів --</option>`;

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Пульт відправки в Telegram</div>
        <span class="kb-tag">${isVideo ? 'Медіа: Відео 10с' : 'Медіа: Зображення'}</span>
      </div>

      <div class="grid-2">
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Оберіть Бота (API)</label>
          <select onchange="appState.selectedBotId = this.value; saveAppState();">
            ${botOptions}
          </select>
        </div>
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Оберіть Канал</label>
          <select onchange="appState.selectedChannelId = this.value; saveAppState();">
            ${channelOptions}
          </select>
        </div>
      </div>

      <div style="background:var(--bg-input); border:1px solid var(--border); border-radius:10px; padding:12px;">
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">Попередній перегляд поста:</div>
        ${isVideo
          ? `<video src="${studioState.videoUrl}" controls playsinline style="width:100%; max-height:240px; border-radius:8px; margin-bottom:8px;"></video>`
          : (studioState.imageUrl ? `<img src="${studioState.imageUrl}" style="width:100%; max-height:240px; object-fit:cover; border-radius:8px; margin-bottom:8px;">` : '')
        }
        <div style="white-space:pre-wrap; font-size:13.5px; line-height:1.45;">${escapeHtml(studioState.text)}</div>
      </div>

      <button class="btn btn-primary" onclick="publishToTelegram()" style="width:100%;">
        Опублікувати зараз
      </button>
      <div id="publishStatus" style="font-size:13px; color:var(--accent);"></div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Швидке додавання Каналу</div>
        <button class="btn btn-soft" style="padding:5px 10px; font-size:12px;" onclick="document.querySelector('[data-target=\\'screen-profile\\']').click()">Керувати ботами →</button>
      </div>
      <div class="grid-2">
        <input type="text" id="quickChanTitle" placeholder="Назва каналу (напр. Мій Новинний)">
        <input type="text" id="quickChanId" placeholder="@username або -1001234567890">
      </div>
      <button class="btn" onclick="addChannelFromInputs('quickChanTitle', 'quickChanId')">+ Додати канал</button>
    </div>
  `;
}

window.publishToTelegram = async function() {
  const statusEl = document.getElementById('publishStatus');
  const bot = appState.bots.find(b => b.id === appState.selectedBotId) || appState.bots[0];
  const channel = appState.channels.find(c => c.id === appState.selectedChannelId) || appState.channels[0];

  if (!bot) {
    statusEl.textContent = 'Помилка: спочатку додайте API-токен бота у розділі «4. Профіль».';
    return;
  }
  if (!channel) {
    statusEl.textContent = 'Помилка: додайте хоча б один канал для публікації.';
    return;
  }

  let caption = studioState.text || '';
  if (appState.addWalletToPost && appState.walletAddress) {
    caption += `\n\n💎 Підтримка (${appState.walletNetwork}): ${appState.walletAddress}`;
  }

  statusEl.textContent = `Відправка через бота "${bot.name}" у канал "${channel.title}"...`;

  try {
    const isVideo = studioState.mediaType === 'video' && studioState.videoBlob;
    let res;

    if (isVideo) {
      const fd = new FormData();
      fd.append('chat_id', channel.chatId);
      fd.append('caption', caption);
      fd.append('video', studioState.videoBlob, 'lumis_10s.webm');
      res = await fetch(`https://api.telegram.org/bot${bot.token}/sendVideo`, {
        method: 'POST',
        body: fd
      });
    } else {
      res = await fetch(`https://api.telegram.org/bot${bot.token}/sendPhoto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: channel.chatId,
          photo: studioState.imageUrl,
          caption
        })
      });
    }

    const data = await res.json();
    if (data.ok) {
      statusEl.style.color = 'var(--success)';
      statusEl.textContent = `Успішно опубліковано в ${channel.title}!`;
      showToast('Пост опубліковано в Telegram!');
    } else {
      statusEl.style.color = 'var(--danger)';
      statusEl.textContent = `Відповідь Telegram: ${data.description}`;
    }
  } catch (e) {
    statusEl.style.color = 'var(--danger)';
    statusEl.textContent = 'Помилка мережі при з’єднанні з Telegram API.';
  }
};

// =========================================================================
// 7. МОДУЛЬ «4. ПРОФІЛЬ» — Окреме керування Ботами (API) та Каналами
// =========================================================================
function renderProfile() {
  const container = document.getElementById('profileContainer');
  if (!container) return;

  const botsHtml = appState.bots.length
    ? appState.bots.map(b => `
        <div class="entity-row">
          <div class="entity-info">
            <div class="entity-name">${escapeHtml(b.name)}</div>
            <div class="entity-sub">${escapeHtml(maskToken(b.token))}</div>
          </div>
          <button class="btn btn-danger" onclick="removeBot('${b.id}')">Видалити</button>
        </div>
      `).join('')
    : `<div style="font-size:13px; color:var(--text-muted);">Поки немає жодного доданого бота.</div>`;

  const channelsHtml = appState.channels.length
    ? appState.channels.map(c => `
        <div class="entity-row">
          <div class="entity-info">
            <div class="entity-name">${escapeHtml(c.title)}</div>
            <div class="entity-sub">${escapeHtml(c.chatId)}</div>
          </div>
          <button class="btn btn-danger" onclick="removeChannel('${c.id}')">Видалити</button>
        </div>
      `).join('')
    : `<div style="font-size:13px; color:var(--text-muted);">Поки немає жодного доданого каналу.</div>`;

  container.innerHTML = `
    <!-- Блок 1: Окреме додавання Бота (API) -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">Боти Telegram (API-токени)</div>
        <span class="kb-tag">Всього: ${appState.bots.length}</span>
      </div>
      <div class="grid-2">
        <input type="text" id="newBotName" placeholder="Назва бота (напр. Main Poster Bot)">
        <input type="password" id="newBotToken" placeholder="API Token від @BotFather (123456:ABC...)">
      </div>
      <button class="btn btn-primary" onclick="addBot()">+ Додати бота (API)</button>
      <div class="entity-list">${botsHtml}</div>
    </div>

    <!-- Блок 2: Окреме додавання Каналів -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">Канали та групи для публікації</div>
        <span class="kb-tag">Всього: ${appState.channels.length}</span>
      </div>
      <div class="grid-2">
        <input type="text" id="profChanTitle" placeholder="Назва каналу">
        <input type="text" id="profChanId" placeholder="@username або -100...">
      </div>
      <button class="btn btn-soft" onclick="addChannelFromInputs('profChanTitle', 'profChanId')">+ Додати канал</button>
      <div class="entity-list">${channelsHtml}</div>
    </div>

    <!-- Блок 3: Резервна копія бази знань -->
    <div class="card">
      <div class="card-header">
        <div class="card-title">База знань та експорт</div>
        <span class="kb-tag">${knowledgeBase.length} записів</span>
      </div>
      <button class="btn" onclick="exportKnowledgeJson()">Завантажити повний knowledge.json</button>
    </div>
  `;
}

window.addBot = function() {
  const nameEl = document.getElementById('newBotName');
  const tokenEl = document.getElementById('newBotToken');
  const name = nameEl.value.trim() || `Bot #${appState.bots.length + 1}`;
  const token = tokenEl.value.trim();

  if (!token || !token.includes(':')) {
    showToast('Введіть коректний API Token формату 123456:ABC...');
    return;
  }

  const newBot = { id: 'bot_' + Date.now(), name, token };
  appState.bots.push(newBot);
  if (!appState.selectedBotId) appState.selectedBotId = newBot.id;
  saveAppState();

  nameEl.value = '';
  tokenEl.value = '';
  renderProfile();
  renderConsole();
  showToast(`Бота "${name}" додано!`);
};

window.removeBot = function(id) {
  appState.bots = appState.bots.filter(b => b.id !== id);
  if (appState.selectedBotId === id) {
    appState.selectedBotId = appState.bots[0]?.id || '';
  }
  saveAppState();
  renderProfile();
  renderConsole();
  showToast('Бота видалено');
};

window.addChannelFromInputs = function(titleInputId, chatInputId) {
  const titleEl = document.getElementById(titleInputId);
  const chatEl = document.getElementById(chatInputId);
  const chatId = chatEl.value.trim();
  const title = titleEl.value.trim() || chatId;

  if (!chatId) {
    showToast('Вкажіть @username або числовий ID каналу (-100...)');
    return;
  }

  const newChan = { id: 'ch_' + Date.now(), title, chatId };
  appState.channels.push(newChan);
  if (!appState.selectedChannelId) appState.selectedChannelId = newChan.id;
  saveAppState();

  titleEl.value = '';
  chatEl.value = '';
  renderProfile();
  renderConsole();
  showToast(`Канал "${title}" додано!`);
};

window.removeChannel = function(id) {
  appState.channels = appState.channels.filter(c => c.id !== id);
  if (appState.selectedChannelId === id) {
    appState.selectedChannelId = appState.channels[0]?.id || '';
  }
  saveAppState();
  renderProfile();
  renderConsole();
  showToast('Канал видалено');
};

window.exportKnowledgeJson = function() {
  const blob = new Blob([JSON.stringify(knowledgeBase, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'knowledge.json';
  a.click();
};

// =========================================================================
// 8. МОДУЛЬ «5. ГАМАНЕЦЬ»
// =========================================================================
function renderWallet() {
  const container = document.getElementById('walletContainer');
  if (!container) return;

  container.innerHTML = `
    <div class="card">
      <div class="card-title">Крипто-гаманець та реквізити</div>
      <div>
        <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Мережа / Валюта</label>
        <input type="text" id="walletNetInput" value="${escapeHtml(appState.walletNetwork)}" placeholder="USDT TRC20 / TON / ETH">
      </div>
      <div>
        <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Адреса гаманця</label>
        <input type="text" id="walletAddrInput" value="${escapeHtml(appState.walletAddress)}" placeholder="0x... або UQ...">
      </div>
      <label style="display:flex; align-items:center; gap:8px; font-size:13.5px; cursor:pointer;">
        <input type="checkbox" id="walletAutoSign" ${appState.addWalletToPost ? 'checked' : ''}>
        <span>Автоматично додавати реквізити у підпис поста</span>
      </label>
      <button class="btn btn-primary" onclick="saveWalletSettings()">Зберегти реквізити</button>
    </div>
  `;
}

window.saveWalletSettings = function() {
  appState.walletNetwork = document.getElementById('walletNetInput').value.trim();
  appState.walletAddress = document.getElementById('walletAddrInput').value.trim();
  appState.addWalletToPost = document.getElementById('walletAutoSign').checked;
  saveAppState();
  showToast('Реквізити гаманця збережено');
};

function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) appState = { ...appState, ...JSON.parse(raw) };
  } catch (e) {}
}

function saveAppState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(appState));
  } catch (e) {}
}

function renderAllModules() {
  renderStudio();
  renderConsole();
  renderProfile();
  renderWallet();
}

function maskToken(token) {
  if (!token || token.length < 12) return '***';
  return token.slice(0, 6) + '••••••••' + token.slice(-4);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return String(str || '').replace(/'/g, "\\'");
}
