// LUMIS 2040 — Окремий модуль: Канали, Боти та Автопостінг (GitHub-плагін)
window.addEventListener('DOMContentLoaded', () => {
  const L = window.LumisCore;
  if (!L) return;

  const LS_SMM = 'lumis_mod_smm_v1';
  const defaultState = {
    botToken: '',
    chatId: '',
    intervalSec: 300,
    targets: [
      { name: 'Loomis45 Бот', url: 'https://t.me/Loomis45' },
      { name: 'Alldersbot', url: 'https://t.me/Alldersbot' },
      { name: 'Закритий TG-канал', url: 'https://t.me/+ZTFBqyFqR8A4OTMy' }
    ],
    queue: [
      '🚀 LUMIS 2040 — автономний ШІ-агент. Підключайся до бота: https://t.me/Alldersbot'
    ],
    logs: []
  };
  let smm = L.lsGet(LS_SMM, defaultState);
  let autoTimer = null;

  const html = `
    <div class="grid-2">
      <div style="display:grid;gap:10px;align-content:start">
        <div style="font-size:14px;font-weight:800;color:var(--cyan)">Управління каналами та ботами (Telegram API)</div>
        <input id="smm-token" class="input" placeholder="Bot Token (від @BotFather)" value="${L.esc(smm.botToken)}" />
        <input id="smm-chat" class="input" placeholder="Chat ID або @channel_username" value="${L.esc(smm.chatId)}" />
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button id="btn-smm-save" type="button" class="btn btn-mint btn-sm">Зберегти налаштування</button>
          <button id="btn-smm-gen" type="button" class="btn btn-gold btn-sm">Згенерувати пост</button>
        </div>
        <textarea id="smm-post-text" class="input" style="min-height:85px" placeholder="Текст поста для каналу / бота...">${L.esc(smm.queue[0] || '')}</textarea>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button id="btn-smm-send" type="button" class="btn btn-cyan btn-sm">Надіслати зараз</button>
          <button id="btn-smm-queue" type="button" class="btn btn-sm">+ В чергу автопосту</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding-top:6px;border-top:1px solid #1a354d">
          <input id="smm-int" type="number" min="10" value="${smm.intervalSec || 300}" class="input" style="max-width:95px" />
          <button id="btn-smm-auto" type="button" class="btn btn-mint btn-sm">Старт Автопостінг</button>
          <span id="smm-auto-st" style="font-size:11px;color:#9fc5d9">Зупинено</span>
        </div>
      </div>

      <div style="display:grid;gap:10px;align-content:start">
        <div style="font-size:14px;font-weight:800;color:var(--mint)">Підключені канали, боти та черга</div>
        <div style="display:flex;gap:6px">
          <input id="smm-new-name" class="input" placeholder="Назва" />
          <input id="smm-new-url" class="input" placeholder="https://t.me/..." />
          <button id="btn-smm-add-target" type="button" class="btn btn-cyan btn-sm">+</button>
        </div>
        <div id="smm-targets" style="display:grid;gap:6px"></div>
        <div style="font-size:12px;font-weight:700;color:var(--gold)">Черга автопостінгу (<span id="smm-q-cnt">0</span>)</div>
        <div id="smm-queue-list" style="display:grid;gap:5px;max-height:120px;overflow-y:auto"></div>
        <div id="smm-log" style="padding:8px;border-radius:8px;border:1px solid #1b3850;background:#050e1a;font-size:11px;color:#9fc5d9;max-height:90px;overflow-y:auto">Журнал готовий.</div>
      </div>
    </div>
  `;

  function save() { L.lsSet(LS_SMM, smm); }
  function log(msg) {
    smm.logs.unshift(`[${new Date().toLocaleTimeString('uk-UA')}] ${msg}`);
    smm.logs = smm.logs.slice(0, 20);
    save();
    const el = document.getElementById('smm-log');
    if (el) el.innerHTML = smm.logs.map(x => `<div>${L.esc(x)}</div>`).join('');
  }

  async function sendTgPost(text) {
    const token = smm.botToken.trim(), chat = smm.chatId.trim();
    if (!token || !chat) { log('Не вказано Bot Token або Chat ID'); L.showToast('Вкажи Token і Chat ID'); return false; }
    try {
      const r = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: false })
      });
      const d = await r.json();
      if (d.ok) { log('Надіслано в Telegram!'); L.showToast('Пост надіслано'); return true; }
      log('Помилка TG: ' + (d.description || r.status));
    } catch (e) { log('Помилка мережі при відправці'); }
    return false;
  }

  function renderSmm() {
    const tBox = document.getElementById('smm-targets');
    if (tBox) tBox.innerHTML = smm.targets.map((t, i) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border:1px solid #1b3850;border-radius:8px;background:#050e1a;font-size:12px">
        <a href="${L.esc(t.url)}" target="_blank" rel="noopener" style="color:var(--cyan);text-decoration:none;font-weight:600">${L.esc(t.name)}</a>
        <button type="button" data-del-tg="${i}" class="btn btn-danger btn-sm" style="padding:2px 6px">×</button>
      </div>`).join('');
    document.getElementById('smm-q-cnt').textContent = smm.queue.length;
    const qBox = document.getElementById('smm-queue-list');
    if (qBox) qBox.innerHTML = smm.queue.map((q, i) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 8px;border:1px solid #1b3850;border-radius:7px;background:#06111e;font-size:11px">
        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${L.esc(q)}</span>
        <button type="button" data-del-q="${i}" class="btn btn-danger btn-sm" style="padding:2px 6px">×</button>
      </div>`).join('');
  }

  function toggleAuto(forceState) {
    const st = document.getElementById('smm-auto-st');
    const btn = document.getElementById('btn-smm-auto');
    if (autoTimer && forceState !== true) {
      clearInterval(autoTimer); autoTimer = null;
      if (st) st.textContent = 'Зупинено';
      if (btn) btn.textContent = 'Старт Автопостінг';
      log('Автопостінг зупинено');
      return false;
    }
    if (autoTimer) clearInterval(autoTimer);
    const sec = Math.max(10, Number(document.getElementById('smm-int').value) || 300);
    smm.intervalSec = sec; save();
    if (st) st.textContent = `Активний (кожні ${sec}с)`;
    if (btn) btn.textContent = 'Стоп Автопостінг';
    log(`Автопостінг запущено (${sec}с)`);
    autoTimer = setInterval(() => {
      if (!smm.queue.length) return;
      const next = smm.queue.shift();
      smm.queue.push(next);
      save(); renderSmm();
      sendTgPost(next);
    }, sec * 1000);
    return true;
  }

  L.addModuleTab('smm', '4. Боти та Автопост', html, () => {
    renderSmm();
    document.getElementById('btn-smm-save').addEventListener('click', () => {
      smm.botToken = document.getElementById('smm-token').value.trim();
      smm.chatId = document.getElementById('smm-chat').value.trim();
      save(); L.showToast('Збережено'); log('Налаштування бота оновлено');
    });
    document.getElementById('btn-smm-gen').addEventListener('click', () => {
      const variants = [
        '⚡ LUMIS 2040 працює автономно! Підписуйся на канал і тестуй бота: https://t.me/Alldersbot',
        '🤖 Нові функції вже в боті @Loomis45. Переходь і забирай доступ: https://t.me/Loomis45',
        '🚀 Приєднуйся до закритої спільноти LUMIS 2040: https://t.me/+ZTFBqyFqR8A4OTMy'
      ];
      document.getElementById('smm-post-text').value = variants[Math.floor(Math.random() * variants.length)];
    });
    document.getElementById('btn-smm-send').addEventListener('click', () => sendTgPost(document.getElementById('smm-post-text').value.trim()));
    document.getElementById('btn-smm-queue').addEventListener('click', () => {
      const t = document.getElementById('smm-post-text').value.trim();
      if (!t) return;
      smm.queue.push(t); save(); renderSmm(); L.showToast('Додано в чергу');
    });
    document.getElementById('btn-smm-add-target').addEventListener('click', () => {
      const n = document.getElementById('smm-new-name').value.trim();
      const u = document.getElementById('smm-new-url').value.trim();
      if (!n || !u) return;
      smm.targets.push({ name: n, url: u }); save(); renderSmm();
      document.getElementById('smm-new-name').value = ''; document.getElementById('smm-new-url').value = '';
    });
    document.getElementById('smm-targets').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-del-tg]');
      if (!b) return;
      smm.targets.splice(Number(b.dataset.delTg), 1); save(); renderSmm();
    });
    document.getElementById('smm-queue-list').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-del-q]');
      if (!b) return;
      smm.queue.splice(Number(b.dataset.delQ), 1); save(); renderSmm();
    });
    document.getElementById('btn-smm-auto').addEventListener('click', () => toggleAuto());
  });

  L.registerCommand(/відкрий канал|відкрий бот|автопост|smm/, (q, low) => {
    if (/запусти автопост/.test(low)) { toggleAuto(true); return 'Автопостінг у Telegram запущено.'; }
    if (/зупини автопост/.test(low)) { if (autoTimer) toggleAuto(false); return 'Автопостінг зупинено.'; }
    L.switchTab('smm');
    return 'Відкриваю модуль управління каналами, ботами та автопостінгом.';
  });
});
