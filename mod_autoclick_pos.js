// LUMIS 2040 — Окремий модуль: Автоклік-сценарії та Донат-шлюз (GitHub-плагін)
window.addEventListener('DOMContentLoaded', () => {
  const L = window.LumisCore;
  if (!L) return;

  const LS_AC = 'lumis_mod_autoclick_v1';
  let ac = L.lsGet(LS_AC, { intervalMs: 2000, clicks: 0, wallet: '', script: "// Дія кожного циклу автокліку:\ncount++;\nreturn 'Клік #' + count + ' виконано';" });
  let acTimer = null;

  const html = `
    <div class="grid-2">
      <div style="display:grid;gap:10px;align-content:start">
        <div style="font-size:14px;font-weight:800;color:var(--gold)">Автоклік і Циклічна Автоматизація</div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <label style="font-size:12px;color:#9fc5d9">Інтервал (мс):</label>
          <input id="ac-int" type="number" min="200" step="100" value="${ac.intervalMs || 2000}" class="input" style="max-width:110px" />
          <span style="font-size:12px;color:var(--mint)">Циклів: <b id="ac-count">${ac.clicks || 0}</b></span>
        </div>
        <textarea id="ac-script" class="input" style="min-height:110px;font-family:monospace;font-size:12px">${L.esc(ac.script)}</textarea>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button id="btn-ac-toggle" type="button" class="btn btn-mint btn-sm">Старт Автоклік</button>
          <button id="btn-ac-step" type="button" class="btn btn-cyan btn-sm">1 Крок</button>
          <button id="btn-ac-reset" type="button" class="btn btn-danger btn-sm">Скинути лічильник</button>
        </div>
        <div id="ac-log" style="padding:8px;border-radius:8px;border:1px solid #1b3850;background:#050e1a;font-size:11px;color:#9fc5d9;max-height:100px;overflow-y:auto">Готовий до запуску.</div>
      </div>

      <div style="display:grid;gap:10px;align-content:start">
        <div style="font-size:14px;font-weight:800;color:var(--cyan)">Швидкий Донат-шлюз (без ПІБ)</div>
        <input id="ac-wallet" class="input" placeholder="Адреса криптогаманця (USDT / TON)" value="${L.esc(ac.wallet)}" />
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm ac-preset" data-amt="0.01">$0.01 Вхід</button>
          <button type="button" class="btn btn-sm ac-preset" data-amt="0.10">$0.10 Доступ</button>
          <button type="button" class="btn btn-gold btn-sm ac-preset" data-amt="5">$5 Реклама</button>
        </div>
        <div id="ac-post-out" style="padding:10px;border-radius:10px;border:1px solid #1b3850;background:#050e1a;font-size:12px;color:#cef8ff;white-space:pre-wrap">Натисни пресет, щоб сформувати донат-текст для каналу.</div>
        <button id="btn-ac-copy" type="button" class="btn btn-cyan btn-sm">Копіювати донат-пост</button>
      </div>
    </div>
  `;

  function runOneStep() {
    ac.script = document.getElementById('ac-script').value;
    ac.clicks = (ac.clicks || 0) + 1;
    let msg = '';
    try {
      const fn = new Function('count', 'L', ac.script);
      const out = fn(ac.clicks, L);
      msg = out !== undefined ? String(out) : `Крок #${ac.clicks}`;
    } catch (e) { msg = 'Помилка: ' + e.message; }
    L.lsSet(LS_AC, ac);
    const cnt = document.getElementById('ac-count');
    if (cnt) cnt.textContent = ac.clicks;
    const log = document.getElementById('ac-log');
    if (log) log.innerHTML = `<div>[${new Date().toLocaleTimeString('uk-UA')}] ${L.esc(msg)}</div>` + log.innerHTML;
  }

  function toggleAc(force) {
    const btn = document.getElementById('btn-ac-toggle');
    if (acTimer && force !== true) {
      clearInterval(acTimer); acTimer = null;
      if (btn) btn.textContent = 'Старт Автоклік';
      return false;
    }
    if (acTimer) clearInterval(acTimer);
    ac.intervalMs = Math.max(200, Number(document.getElementById('ac-int').value) || 2000);
    L.lsSet(LS_AC, ac);
    if (btn) btn.textContent = 'Стоп Автоклік';
    acTimer = setInterval(runOneStep, ac.intervalMs);
    return true;
  }

  L.addModuleTab('autoclick', '5. Автоклік і Шлюз', html, () => {
    document.getElementById('btn-ac-toggle').addEventListener('click', () => toggleAc());
    document.getElementById('btn-ac-step').addEventListener('click', runOneStep);
    document.getElementById('btn-ac-reset').addEventListener('click', () => {
      ac.clicks = 0; L.lsSet(LS_AC, ac); document.getElementById('ac-count').textContent = '0';
    });
    document.querySelectorAll('.ac-preset').forEach(b => {
      b.addEventListener('click', () => {
        ac.wallet = document.getElementById('ac-wallet').value.trim();
        L.lsSet(LS_AC, ac);
        const w = ac.wallet || 'ВКАЖИ_ГАМАНЕЦЬ';
        document.getElementById('ac-post-out').textContent =
          `💎 Підтримка LUMIS 2040 / Доступ: $${b.dataset.amt} USDT\n🔐 Анонімно на гаманець:\n${w}\n🤖 Бот: https://t.me/Alldersbot`;
      });
    });
    document.getElementById('btn-ac-copy').addEventListener('click', () => {
      const txt = document.getElementById('ac-post-out').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      L.showToast('Скопійовано!');
    });
  });

  L.registerCommand(/автоклік|запусти клік|зупини клік|шлюз/, (q, low) => {
    if (/запусти/.test(low)) { toggleAc(true); return 'Автоклік запущено.'; }
    if (/зупини/.test(low)) { if (acTimer) toggleAc(false); return 'Автоклік зупинено.'; }
    L.switchTab('autoclick');
    return 'Відкриваю модуль Автоклік і Шлюз.';
  });
});
