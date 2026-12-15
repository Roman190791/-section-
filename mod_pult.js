/* LUMIS 2040 // Модуль 3: Пульт (Огляд + Публікація + Спільнота) */
(function () {
  function initPult() {
    var L = window.LumisCore;
    if (!L) return;

    var CFG_KEY = 'lumis_2040_pult_cfg_v1';
    var ANALYTICS_KEY = 'lumis_2040_pult_analytics_v1';
    var QUEUE_KEY = 'lumis_2040_pult_queue_v1';

    var DEFAULT_CHANNELS = [
      { id: 'ch1', name: 'AI Project 231', target: '@aiproject231' },
      { id: 'ch2', name: 'Loomis45 Бот', target: '@Loomis45' },
      { id: 'ch3', name: 'Alldersbot', target: '@Alldersbot' }
    ];

    function getCfg() {
      var cfg = L.lsGet(CFG_KEY, null);
      if (!cfg || typeof cfg !== 'object') {
        cfg = {
          token: '',
          target: '@aiproject231',
          wallet: '0xba2cea1519d3ee7ded08629cb94a0ec7585b1a1b',
          channels: DEFAULT_CHANNELS.slice()
        };
      }
      if (!Array.isArray(cfg.channels) || !cfg.channels.length) cfg.channels = DEFAULT_CHANNELS.slice();
      return cfg;
    }

    function saveCfg(cfg) {
      L.lsSet(CFG_KEY, cfg);
    }

    function getAnalytics() {
      var a = L.lsGet(ANALYTICS_KEY, null);
      if (!a || typeof a !== 'object') {
        a = { totalSent: 0, daily: [0, 0, 0, 0, 0, 0, 0], topics: [] };
      }
      if (!Array.isArray(a.daily) || a.daily.length !== 7) a.daily = [0, 0, 0, 0, 0, 0, 0];
      if (!Array.isArray(a.topics)) a.topics = [];
      return a;
    }

    function recordPostSuccess(topic, target, kind) {
      var a = getAnalytics();
      a.totalSent += 1;
      a.daily[6] = (a.daily[6] || 0) + 1;
      var cleanTopic = String(topic || 'Пост без теми').slice(0, 48);
      var existing = a.topics.find(function (t) { return t.title === cleanTopic; });
      if (existing) {
        existing.count += 1;
        existing.ts = Date.now();
      } else {
        a.topics.unshift({ title: cleanTopic, count: 1, kind: kind || 'text', ts: Date.now() });
      }
      a.topics = a.topics.slice(0, 8);
      L.lsSet(ANALYTICS_KEY, a);

      // Закріплення досвіду в Базі знань
      L.learnFact(
        'Публікація: ' + cleanTopic,
        'Відправлено ' + (kind === 'video' ? 'відео' : kind === 'image' ? 'картинку' : 'текст') + ' у ' + target + ' (' + new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }) + ').',
        'Авто-досвід'
      );
      renderOverview();
    }

    function normalizeTarget(raw) {
      var s = String(raw || '').trim();
      if (!s) return '';
      var m = s.match(/(?:https?:\/\/)?t\.me\/(?!\+)([A-Za-z0-9_]+)/i);
      if (m) return '@' + m[1];
      return s;
    }

    function dataUrlToBlob(dataUrl) {
      var parts = dataUrl.split(',');
      var mime = parts[0].match(/:(.*?);/)[1];
      var bstr = atob(parts[1]);
      var n = bstr.length;
      var u8 = new Uint8Array(n);
      while (n--) u8[n] = bstr.charCodeAt(n);
      return new Blob([u8], { type: mime });
    }

    var state = {
      mode: 'overview',
      attachMedia: true,
      autoTimer: null
    };

    var container = document.getElementById('mod-pult-root');
    if (!container) return;

    var cfg0 = getCfg();
    container.innerHTML =
      '<div class="mode-bar">' +
        '<button class="mode-pill active" data-pu-mode="overview">Огляд</button>' +
        '<button class="mode-pill" data-pu-mode="publish">Публікація</button>' +
        '<button class="mode-pill" data-pu-mode="community">Спільнота</button>' +
      '</div>' +

      '<div id="pu-view-overview" class="pu-view">' +
        '<div class="kpi-row">' +
          '<div class="kpi-box"><div class="kpi-lbl">Відправлено в TG</div><div id="pu-kpi-sent" class="kpi-val">0</div></div>' +
          '<div class="kpi-box"><div class="kpi-lbl">Медіа в Студії</div><div id="pu-kpi-media" class="kpi-val">0</div></div>' +
          '<div class="kpi-box"><div class="kpi-lbl">База знань</div><div id="pu-kpi-kb" class="kpi-val">0</div></div>' +
        '</div>' +
        '<div class="studio-grid" style="margin-top:12px">' +
          '<div class="card">' +
            '<div class="card-title">Активність публікацій (7 днів)</div>' +
            '<div id="pu-chart-box" style="width:100%;height:160px"></div>' +
            '<div class="card-title" style="margin-top:14px">Найпопулярніші теми</div>' +
            '<div id="pu-top-topics" class="muted" style="font-size:13px">Поки немає відправлених постів.</div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-title">Донат-шлюз (без ПІБ)</div>' +
            '<label class="lbl">Крипто-гаманець (BEP20 / ERC20 / TON)</label>' +
            '<input id="pu-wallet" class="inp" value="' + L.esc(cfg0.wallet) + '" />' +
            '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
              '<button class="btn btn-outline btn-sm" data-donate="0.01 Вхід">$0.01 Вхід</button>' +
              '<button class="btn btn-cyan btn-sm" data-donate="0.10 Доступ">$0.10 Доступ</button>' +
              '<button class="btn btn-amber btn-sm" data-donate="5 Реклама">$5 Реклама</button>' +
            '</div>' +
            '<textarea id="pu-donate-preview" class="inp" rows="3" style="margin-top:10px" placeholder="Натисни пресет, щоб сформувати донат-блок..."></textarea>' +
            '<button id="pu-donate-inject" class="btn btn-emerald" style="margin-top:8px;width:100%">Додати в Публікацію</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div id="pu-view-publish" class="pu-view" style="display:none">' +
        '<div class="studio-grid">' +
          '<div class="card">' +
            '<div class="card-title">Відправка в Telegram</div>' +
            '<label class="lbl">Канал або Чат (@username або ID)</label>' +
            '<div class="row" style="margin-bottom:8px">' +
              '<select id="pu-ch-select" class="inp" style="flex:1"></select>' +
              '<input id="pu-target" class="inp" style="flex:1" value="' + L.esc(cfg0.target) + '" placeholder="@aiproject231" />' +
            '</div>' +
            '<div id="pu-media-badge" class="media-attach-box">Медіа зі Студії не вибрано (буде текстовий пост).</div>' +
            '<label class="chk" style="margin:8px 0;display:flex"><input id="pu-use-media" type="checkbox" checked /> Прикріпити вибране медіа (картинка / 4с відео)</label>' +
            '<textarea id="pu-post-body" class="inp" rows="5" placeholder="Текст поста або підпис до картинки/відео..."></textarea>' +
            '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
              '<button id="pu-btn-send-now" class="btn btn-emerald">Надіслати зараз в TG</button>' +
              '<button id="pu-btn-add-queue" class="btn btn-cyan">+ В чергу</button>' +
            '</div>' +
            '<div id="pu-send-status" class="muted" style="margin-top:8px;font-size:12px">Готовий до відправки.</div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-title">Черга автопостингу</div>' +
            '<div class="row" style="margin-bottom:10px">' +
              '<input id="pu-interval" type="number" class="inp" value="300" style="width:90px" />' +
              '<span class="muted" style="font-size:12px">сек</span>' +
              '<button id="pu-btn-queue-toggle" class="btn btn-amber">Старт Черги</button>' +
            '</div>' +
            '<div id="pu-queue-list" class="muted" style="font-size:13px">Черга порожня.</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div id="pu-view-community" class="pu-view" style="display:none">' +
        '<div class="studio-grid">' +
          '<div class="card">' +
            '<div class="card-title">Налаштування Telegram-бота</div>' +
            '<label class="lbl">Bot Token (від @BotFather)</label>' +
            '<input id="pu-token" type="password" class="inp" value="' + L.esc(cfg0.token) + '" placeholder="7095675418:AA..." />' +
            '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
              '<button id="pu-save-token" class="btn btn-emerald">Зберегти Token</button>' +
              '<button id="pu-check-bot" class="btn btn-amber">Перевірити бота (getMe)</button>' +
            '</div>' +
            '<div class="card-title" style="margin-top:14px">Додати канал у список</div>' +
            '<div class="row">' +
              '<input id="pu-new-ch-name" class="inp" placeholder="Назва" />' +
              '<input id="pu-new-ch-url" class="inp" placeholder="@channel або t.me/..." />' +
              '<button id="pu-add-ch" class="btn btn-cyan">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="card">' +
            '<div class="card-title">Спільнота: вхідні повідомлення (getUpdates)</div>' +
            '<button id="pu-fetch-updates" class="btn btn-cyan" style="margin-bottom:10px">Оновити повідомлення</button>' +
            '<div id="pu-updates-feed" class="muted" style="font-size:13px;max-height:260px;overflow-y:auto">Натисни «Оновити повідомлення», щоб побачити активність бота.</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    function renderOverview() {
      var a = getAnalytics();
      var mediaList = L.lsGet('lumis_2040_studio_media_v1', []);
      var kbCount = L.getKbCount ? L.getKbCount() : 0;

      var sEl = document.getElementById('pu-kpi-sent');
      var mEl = document.getElementById('pu-kpi-media');
      var kEl = document.getElementById('pu-kpi-kb');
      if (sEl) sEl.textContent = String(a.totalSent || 0);
      if (mEl) mEl.textContent = String(Array.isArray(mediaList) ? mediaList.length : 0);
      if (kEl) kEl.textContent = String(kbCount);

      // SVG Line chart (YouTube Studio style)
      var chartBox = document.getElementById('pu-chart-box');
      if (chartBox) {
        var vals = a.daily;
        var maxV = Math.max.apply(null, vals.concat([4]));
        var W = 320, H = 130, pad = 16;
        var pts = vals.map(function (v, idx) {
          var x = pad + (idx / 6) * (W - pad * 2);
          var y = (H - pad) - (v / maxV) * (H - pad * 2);
          return x.toFixed(1) + ',' + y.toFixed(1);
        }).join(' ');
        chartBox.innerHTML =
          '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:100%;overflow:visible">' +
            '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="rgba(148,163,184,0.25)" stroke-width="1" />' +
            '<polyline fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' + pts + '" />' +
          '</svg>';
      }

      var topBox = document.getElementById('pu-top-topics');
      if (topBox) {
        if (!a.topics.length) {
          topBox.innerHTML = 'Поки немає відправлених постів.';
        } else {
          topBox.innerHTML = a.topics.map(function (t) {
            return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(148,163,184,0.12)">' +
              '<span>' + L.esc(t.title) + '</span>' +
              '<span class="badge">' + t.count + '</span>' +
            '</div>';
          }).join('');
        }
      }
    }

    function renderChannels() {
      var cfg = getCfg();
      var sel = document.getElementById('pu-ch-select');
      if (!sel) return;
      sel.innerHTML = cfg.channels.map(function (c) {
        return '<option value="' + L.esc(c.target) + '">' + L.esc(c.name) + ' (' + L.esc(c.target) + ')</option>';
      }).join('');
    }

    function getActiveMedia() {
      var m = L.getPendingMedia ? L.getPendingMedia() : null;
      if (!m) {
        var list = L.lsGet('lumis_2040_studio_media_v1', []);
        if (Array.isArray(list) && list.length) {
          m = list[0];
          if (L.setPendingMedia) L.setPendingMedia(m);
        }
      }
      return m;
    }

    function renderPendingMedia() {
      var box = document.getElementById('pu-media-badge');
      var body = document.getElementById('pu-post-body');
      var m = getActiveMedia();
      if (!box) return;
      if (!m) {
        box.innerHTML = 'Медіа зі Студії не вибрано (відправиться тільки текст).';
        return;
      }
      box.innerHTML = '<span>Прикріплено: <b>' + L.esc(m.title) + '</b> (' + (m.kind === 'video' ? 'Відео 4с' : 'PNG') + ')</span>';
      if (body && !body.value.trim() && m.caption) {
        body.value = m.caption;
      }
    }

    function renderQueue() {
      var q = L.lsGet(QUEUE_KEY, []);
      var box = document.getElementById('pu-queue-list');
      if (!box) return;
      if (!Array.isArray(q) || !q.length) {
        box.innerHTML = 'Черга порожня.';
        return;
      }
      box.innerHTML = q.map(function (item, i) {
        return '<div style="padding:8px;border:1px solid rgba(34,211,238,0.15);border-radius:8px;margin-bottom:6px;display:flex;justify-content:space-between;gap:8px;align-items:center">' +
          '<div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + L.esc(item.target) + ': ' + L.esc(item.text.slice(0, 48)) + '</div>' +
          '<button class="btn btn-danger btn-sm" data-q-del="' + i + '">✕</button>' +
        '</div>';
      }).join('');
    }

    async function sendToTelegram(targetRaw, text, mediaObj) {
      var cfg = getCfg();
      var token = (document.getElementById('pu-token').value || cfg.token || '').trim();
      var target = normalizeTarget(targetRaw || cfg.target);
      var statusEl = document.getElementById('pu-send-status');

      if (!token) {
        if (statusEl) statusEl.textContent = 'Помилка: введи Bot Token у режимі «Спільнота».';
        L.showToast('Спочатку додай Bot Token');
        return false;
      }
      if (!target) {
        if (statusEl) statusEl.textContent = 'Помилка: вкажи @канал або chat_id.';
        return false;
      }

      if (statusEl) statusEl.textContent = 'Відправляю в ' + target + '...';
      try {
        var res;
        if (mediaObj && state.attachMedia && mediaObj.dataUrl) {
          var fd = new FormData();
          fd.append('chat_id', target);
          if (text) fd.append('caption', text.slice(0, 1024));
          var blob = mediaObj.blob || dataUrlToBlob(mediaObj.dataUrl);
          if (mediaObj.kind === 'video') {
            fd.append('video', blob, 'lumis_2040.webm');
            res = await fetch('https://api.telegram.org/bot' + token + '/sendVideo', { method: 'POST', body: fd });
          } else {
            fd.append('photo', blob, 'lumis_2040.png');
            res = await fetch('https://api.telegram.org/bot' + token + '/sendPhoto', { method: 'POST', body: fd });
          }
        } else {
          res = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: target, text: text || 'LUMIS 2040 // Тестове повідомлення' })
          });
        }
        var data = await res.json();
        if (data && data.ok) {
          if (statusEl) statusEl.textContent = 'Успішно доставлено в ' + target + '!';
          L.showToast('Відправлено в Telegram');
          recordPostSuccess(mediaObj ? mediaObj.title : (text || '').slice(0, 40), target, mediaObj && state.attachMedia ? mediaObj.kind : 'text');
          return true;
        } else {
          var errMsg = (data && data.description) ? data.description : 'Помилка Telegram API';
          if (statusEl) statusEl.textContent = 'Помилка TG: ' + errMsg;
          L.showToast('TG помилка: ' + errMsg);
          return false;
        }
      } catch (e) {
        if (statusEl) statusEl.textContent = 'Помилка мережі при зверненні до Telegram.';
        return false;
      }
    }

    // Mode switching
    container.querySelectorAll('[data-pu-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.getAttribute('data-pu-mode');
        container.querySelectorAll('[data-pu-mode]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        ['overview', 'publish', 'community'].forEach(function (v) {
          var el = document.getElementById('pu-view-' + v);
          if (el) el.style.display = (v === state.mode) ? 'block' : 'none';
        });
        if (state.mode === 'overview') renderOverview();
        if (state.mode === 'publish') { renderPendingMedia(); renderQueue(); }
      });
    });

    // Donate presets
    container.querySelectorAll('[data-donate]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var preset = btn.getAttribute('data-donate');
        var wallet = document.getElementById('pu-wallet').value.trim();
        var cfg = getCfg();
        cfg.wallet = wallet;
        saveCfg(cfg);
        document.getElementById('pu-donate-preview').value =
          '💎 Підтримка / ' + preset + '\nГаманець (BEP20/ERC20): `' + wallet + '`\nБез посередників, анонімно.';
      });
    });

    document.getElementById('pu-donate-inject').addEventListener('click', function () {
      var dText = document.getElementById('pu-donate-preview').value.trim();
      if (!dText) return;
      var body = document.getElementById('pu-post-body');
      body.value = (body.value ? body.value + '\n\n' : '') + dText;
      L.switchModule('pult', 'publish');
    });

    document.getElementById('pu-ch-select').addEventListener('change', function (e) {
      document.getElementById('pu-target').value = e.target.value;
    });

    document.getElementById('pu-use-media').addEventListener('change', function (e) {
      state.attachMedia = e.target.checked;
    });

    document.getElementById('pu-btn-send-now').addEventListener('click', function () {
      var target = document.getElementById('pu-target').value;
      var text = document.getElementById('pu-post-body').value;
      var media = getActiveMedia();
      sendToTelegram(target, text, media);
    });

    document.getElementById('pu-btn-add-queue').addEventListener('click', function () {
      var target = normalizeTarget(document.getElementById('pu-target').value);
      var text = document.getElementById('pu-post-body').value.trim();
      if (!target || !text) {
        L.showToast('Вкажи канал і текст');
        return;
      }
      var q = L.lsGet(QUEUE_KEY, []);
      q.push({ target: target, text: text });
      L.lsSet(QUEUE_KEY, q);
      renderQueue();
      L.showToast('Додано в чергу');
    });

    document.getElementById('pu-queue-list').addEventListener('click', function (e) {
      var idx = e.target.getAttribute('data-q-del');
      if (idx !== null) {
        var q = L.lsGet(QUEUE_KEY, []);
        q.splice(Number(idx), 1);
        L.lsSet(QUEUE_KEY, q);
        renderQueue();
      }
    });

    document.getElementById('pu-btn-queue-toggle').addEventListener('click', function () {
      var btn = document.getElementById('pu-btn-queue-toggle');
      if (state.autoTimer) {
        clearInterval(state.autoTimer);
        state.autoTimer = null;
        btn.textContent = 'Старт Черги';
        L.showToast('Чергу зупинено');
        return;
      }
      var sec = Math.max(10, Number(document.getElementById('pu-interval').value) || 300);
      btn.textContent = 'Зупинити Чергу';
      L.showToast('Черга запущена (' + sec + 'с)');
      state.autoTimer = setInterval(async function () {
        var q = L.lsGet(QUEUE_KEY, []);
        if (!q.length) return;
        var next = q.shift();
        L.lsSet(QUEUE_KEY, q);
        renderQueue();
        await sendToTelegram(next.target, next.text, null);
      }, sec * 1000);
    });

    document.getElementById('pu-save-token').addEventListener('click', function () {
      var cfg = getCfg();
      cfg.token = document.getElementById('pu-token').value.trim();
      cfg.target = normalizeTarget(document.getElementById('pu-target').value);
      saveCfg(cfg);
      L.showToast('Налаштування бота збережено');
    });

    document.getElementById('pu-add-ch').addEventListener('click', function () {
      var name = document.getElementById('pu-new-ch-name').value.trim();
      var url = normalizeTarget(document.getElementById('pu-new-ch-url').value);
      if (!name || !url) return;
      var cfg = getCfg();
      cfg.channels.push({ id: 'ch_' + Date.now(), name: name, target: url });
      saveCfg(cfg);
      renderChannels();
      document.getElementById('pu-new-ch-name').value = '';
      document.getElementById('pu-new-ch-url').value = '';
      L.showToast('Канал додано');
    });

    document.getElementById('pu-check-bot').addEventListener('click', async function () {
      var token = document.getElementById('pu-token').value.trim();
      if (!token) { L.showToast('Введи Bot Token'); return; }
      try {
        var r = await fetch('https://api.telegram.org/bot' + token + '/getMe');
        var d = await r.json();
        L.showToast(d.ok ? ('Бот онлайн: @' + d.result.username) : ('Помилка: ' + d.description));
      } catch (e) {
        L.showToast('Помилка перевірки бота');
      }
    });

    document.getElementById('pu-fetch-updates').addEventListener('click', async function () {
      var token = document.getElementById('pu-token').value.trim();
      var feed = document.getElementById('pu-updates-feed');
      if (!token) { feed.textContent = 'Спочатку введи Bot Token зліва.'; return; }
      feed.textContent = 'Завантажую...';
      try {
        var r = await fetch('https://api.telegram.org/bot' + token + '/getUpdates?limit=15');
        var d = await r.json();
        if (!d.ok) { feed.textContent = 'Помилка: ' + d.description; return; }
        if (!d.result.length) { feed.textContent = 'Нових повідомлень немає.'; return; }
        feed.innerHTML = d.result.slice().reverse().map(function (u) {
          var msg = u.message || u.channel_post || {};
          var from = (msg.from && msg.from.username) ? '@' + msg.from.username : (msg.chat && msg.chat.title ? msg.chat.title : 'Користувач');
          return '<div style="padding:8px;border-bottom:1px solid rgba(148,163,184,0.15)">' +
            '<b style="color:#22d3ee">' + L.esc(from) + ':</b> ' + L.esc(msg.text || msg.caption || '[Медіа]') +
          '</div>';
        }).join('');
      } catch (e) {
        feed.textContent = 'Не вдалося завантажити оновлення.';
      }
    });

    L.on('moduleSwitched', function (info) {
      if (info && info.mod === 'pult') {
        if (info.subMode) {
          var b = container.querySelector('[data-pu-mode="' + info.subMode + '"]');
          if (b) b.click();
        }
        renderOverview();
        renderPendingMedia();
      }
    });
    L.on('mediaUpdated', renderOverview);
    L.on('kbUpdated', renderOverview);

    renderChannels();
    renderOverview();
    renderQueue();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPult);
  } else {
    initPult();
  }
})();
