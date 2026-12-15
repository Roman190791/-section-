/* LUMIS 2040 // Модуль 2: Студія Контенту (Генератор + Редактор + Бібліотека) */
(function () {
  function initStudio() {
    var L = window.LumisCore;
    if (!L) return;

    var STYLES_KEY = 'lumis_2040_studio_styles_v1';
    var MEDIA_KEY = 'lumis_2040_studio_media_v1';

    var DEFAULT_STYLES = [
      { id: 'cyber', name: 'Cyber 2040', bg1: '#040b18', bg2: '#0b2239', accent: '#22d3ee', text: '#f1f5f9', grid: true, particles: true, scanline: true, watermark: '@aiproject231' },
      { id: 'gold', name: 'Gold Luxe', bg1: '#120d04', bg2: '#2d1f07', accent: '#f59e0b', text: '#fef3c7', grid: false, particles: true, scanline: false, watermark: '@aiproject231' },
      { id: 'matrix', name: 'Matrix Neon', bg1: '#021208', bg2: '#062c16', accent: '#10b981', text: '#ecfdf5', grid: true, particles: true, scanline: true, watermark: 'LUMIS 2040' }
    ];

    function getStyles() {
      var saved = L.lsGet(STYLES_KEY, null);
      return Array.isArray(saved) && saved.length ? saved : DEFAULT_STYLES.slice();
    }

    function getMedia() {
      var list = L.lsGet(MEDIA_KEY, []);
      return Array.isArray(list) ? list : [];
    }

    function saveMedia(list) {
      L.lsSet(MEDIA_KEY, list.slice(0, 18));
      L.emit('mediaUpdated', list);
    }

    var state = {
      mode: 'generator',
      aspect: '9:16',
      styleId: 'cyber',
      scene: 'core',
      topic: '',
      title: 'LUMIS 2040 // АІ-АГЕНТ',
      subtitle: 'Автономний пошук, генерація медіа та публікація в один тап.',
      watermark: '@aiproject231',
      accent: '#22d3ee',
      bg1: '#040b18',
      bg2: '#0b2239',
      grid: true,
      particles: true,
      scanline: true,
      postText: '',
      filter: 'all',
      lastBlob: null,
      lastBlobType: 'image/png',
      lastDataUrl: '',
      recording: false
    };

    var container = document.getElementById('mod-studio-root');
    if (!container) return;

    container.innerHTML =
      '<div class="mode-bar">' +
        '<button class="mode-pill active" data-st-mode="generator">Генератор</button>' +
        '<button class="mode-pill" data-st-mode="editor">Редактор</button>' +
        '<button class="mode-pill" data-st-mode="library">Бібліотека (<span id="st-lib-count">0</span>)</button>' +
      '</div>' +

      '<div id="st-view-generator" class="st-view">' +
        '<div class="studio-grid">' +
          '<div class="card">' +
            '<div class="card-title">Пошуковик тем і Генератор 2040</div>' +
            '<div class="row" style="margin-bottom:10px">' +
              '<input id="st-topic" class="inp" placeholder="Введи тему (напр. Нейроінтерфейси, Космос, Біткоїн)..." />' +
              '<button id="st-btn-search" class="btn btn-cyan">Знайти і зібрати</button>' +
            '</div>' +
            '<div class="row" style="margin-bottom:10px">' +
              '<select id="st-aspect" class="inp" style="flex:1">' +
                '<option value="9:16">9:16 Shorts / Сторіс (450×800)</option>' +
                '<option value="16:9">16:9 Пост / Банер (800×450)</option>' +
              '</select>' +
              '<select id="st-style-select" class="inp" style="flex:1"></select>' +
              '<select id="st-scene-select" class="inp" style="flex:1">' +
                '<option value="core">Сцена: Кібер-Ядро</option>' +
                '<option value="wave">Сцена: Нейро-Хвиля</option>' +
                '<option value="matrix">Сцена: Матриця-Код</option>' +
                '<option value="space">Сцена: Космос-Орбіта</option>' +
              '</select>' +
            '</div>' +
            '<textarea id="st-post-text" class="inp" rows="4" placeholder="Тут з\'явиться згенерований текст поста з фактами..."></textarea>' +
            '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
              '<button id="st-btn-png" class="btn btn-emerald">Картинка (PNG)</button>' +
              '<button id="st-btn-vid" class="btn btn-amber">Відео 10с (WebM)</button>' +
              '<button id="st-btn-to-pult" class="btn btn-outline">В Пульт TG →</button>' +
            '</div>' +
            '<div id="st-gen-status" class="muted" style="margin-top:8px;font-size:12px">Готовий до генерації.</div>' +
          '</div>' +
          '<div class="card" style="display:flex;flex-direction:column;align-items:center">' +
            '<div class="card-title" style="width:100%">Прев\'ю медіа</div>' +
            '<canvas id="st-canvas" width="450" height="800" class="preview-canvas"></canvas>' +
            '<video id="st-video-preview" controls playsinline class="preview-canvas" style="display:none;margin-top:8px"></video>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div id="st-view-editor" class="st-view" style="display:none">' +
        '<div class="studio-grid">' +
          '<div class="card">' +
            '<div class="card-title">Цех Візуалізації (Власні стилі)</div>' +
            '<label class="lbl">Заголовок на кадрі</label>' +
            '<input id="ed-title" class="inp" value="' + L.esc(state.title) + '" />' +
            '<label class="lbl" style="margin-top:8px">Підзаголовок / Факт</label>' +
            '<textarea id="ed-subtitle" class="inp" rows="3">' + L.esc(state.subtitle) + '</textarea>' +
            '<div class="row" style="margin-top:8px">' +
              '<div style="flex:1"><label class="lbl">Водяний знак</label><input id="ed-watermark" class="inp" value="' + L.esc(state.watermark) + '" /></div>' +
              '<div><label class="lbl">Акцент</label><input id="ed-accent" type="color" class="inp" style="height:40px;width:64px;padding:3px" value="' + state.accent + '" /></div>' +
            '</div>' +
            '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
              '<label class="chk"><input id="ed-grid" type="checkbox" checked /> Сітка</label>' +
              '<label class="chk"><input id="ed-particles" type="checkbox" checked /> Частинки</label>' +
              '<label class="chk"><input id="ed-scanline" type="checkbox" checked /> Сканлайн</label>' +
            '</div>' +
            '<div class="row" style="margin-top:12px;flex-wrap:wrap">' +
              '<input id="ed-style-name" class="inp" placeholder="Назва стилю (напр. Мій неон)" style="flex:1;min-width:140px" />' +
              '<button id="ed-save-style" class="btn btn-cyan">Зберегти стиль у базу</button>' +
            '</div>' +
            '<div class="row" style="margin-top:10px;flex-wrap:wrap">' +
              '<button id="ed-save-png" class="btn btn-emerald">Зберегти PNG в Бібліотеку</button>' +
              '<button id="ed-save-vid" class="btn btn-amber">Записати 10с Відео</button>' +
            '</div>' +
          '</div>' +
          '<div class="card" style="display:flex;flex-direction:column;align-items:center">' +
            '<div class="card-title" style="width:100%">Живий полотно-редактор</div>' +
            '<canvas id="ed-canvas-mirror" width="450" height="800" class="preview-canvas"></canvas>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div id="st-view-library" class="st-view" style="display:none">' +
        '<div class="row" style="margin-bottom:12px;flex-wrap:wrap">' +
          '<button class="mode-pill active" data-lib-filter="all">Всі</button>' +
          '<button class="mode-pill" data-lib-filter="image">Картинки</button>' +
          '<button class="mode-pill" data-lib-filter="video">Відео 10с</button>' +
        '</div>' +
        '<div id="st-lib-grid" class="lib-grid"></div>' +
      '</div>';

    var canvas = document.getElementById('st-canvas');
    var mirror = document.getElementById('ed-canvas-mirror');
    var vidPreview = document.getElementById('st-video-preview');

    function populateStyleSelect() {
      var sel = document.getElementById('st-style-select');
      if (!sel) return;
      var styles = getStyles();
      sel.innerHTML = styles.map(function (s) {
        return '<option value="' + L.esc(s.id) + '">' + L.esc(s.name) + '</option>';
      }).join('');
      sel.value = state.styleId;
    }

    function applyStylePreset(id) {
      var found = getStyles().find(function (s) { return s.id === id; });
      if (!found) return;
      state.styleId = found.id;
      state.bg1 = found.bg1;
      state.bg2 = found.bg2;
      state.accent = found.accent;
      state.grid = !!found.grid;
      state.particles = !!found.particles;
      state.scanline = !!found.scanline;
      state.watermark = found.watermark || '@aiproject231';
      var edAcc = document.getElementById('ed-accent');
      var edWm = document.getElementById('ed-watermark');
      var edG = document.getElementById('ed-grid');
      var edP = document.getElementById('ed-particles');
      var edS = document.getElementById('ed-scanline');
      if (edAcc) edAcc.value = state.accent;
      if (edWm) edWm.value = state.watermark;
      if (edG) edG.checked = state.grid;
      if (edP) edP.checked = state.particles;
      if (edS) edS.checked = state.scanline;
      drawFrame(0);
    }

    function wrapLines(ctx, text, maxW) {
      var words = String(text || '').split(/\s+/);
      var lines = [];
      var cur = '';
      for (var i = 0; i < words.length; i++) {
        var test = cur ? cur + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = words[i];
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    }

    function drawToCanvas(targetCanvas, t) {
      if (!targetCanvas) return;
      var isShorts = state.aspect === '9:16';
      var W = isShorts ? 450 : 800;
      var H = isShorts ? 800 : 450;
      if (targetCanvas.width !== W || targetCanvas.height !== H) {
        targetCanvas.width = W;
        targetCanvas.height = H;
      }
      var ctx = targetCanvas.getContext('2d');
      var grd = ctx.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, state.bg1);
      grd.addColorStop(1, state.bg2);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      if (state.grid) {
        ctx.strokeStyle = state.accent + '22';
        ctx.lineWidth = 1;
        var step = 36;
        for (var x = (t * 20) % step; x < W; x += step) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (var y = (t * 20) % step; y < H; y += step) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
      }

      if (state.particles) {
        ctx.fillStyle = state.accent + '66';
        for (var p = 0; p < 24; p++) {
          var px = ((p * 97 + t * 45) % W);
          var py = ((p * 61 + Math.sin(t * 2 + p) * 28 + H) % H);
          ctx.beginPath();
          ctx.arc(px, py, (p % 3) + 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      var cx = W / 2;
      var cy = isShorts ? H * 0.27 : H * 0.30;
      var rad = isShorts ? 68 : 54;
      ctx.save();
      if (state.scene === 'wave') {
        // Нейро-Хвиля: світловий горизонт + еквалайзер
        ctx.fillStyle = state.accent + '33';
        ctx.beginPath(); ctx.arc(cx, cy, rad * 1.15, Math.PI, 0); ctx.fill();
        var bars = 18;
        for (var b = 0; b < bars; b++) {
          var bh = 14 + Math.abs(Math.sin(t * 5 + b * 0.5)) * (isShorts ? 68 : 48);
          var bx = (W * 0.14) + b * ((W * 0.72) / bars);
          ctx.fillStyle = b % 2 === 0 ? state.accent : '#ffffff88';
          ctx.fillRect(bx, cy + 20 - bh, 8, bh);
        }
      } else if (state.scene === 'matrix') {
        // Матриця-Код: цифрові стовпці + радар
        ctx.font = '700 13px monospace';
        ctx.fillStyle = state.accent + '88';
        var chars = '01LUMIS2040AI';
        for (var c = 0; c < 14; c++) {
          var mx = (c + 0.5) * (W / 14);
          var my = ((t * 110 + c * 73) % (cy + 80));
          ctx.fillText(chars[(c + Math.floor(t * 6)) % chars.length], mx, my);
        }
        ctx.strokeStyle = state.accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - rad, cy - rad * 0.7, rad * 2, rad * 1.4);
      } else if (state.scene === 'space') {
        // Космос-Орбіта: планета з кільцем + супутник
        var pGrd = ctx.createRadialGradient(cx - 18, cy - 18, 6, cx, cy, rad);
        pGrd.addColorStop(0, '#ffffff');
        pGrd.addColorStop(0.4, state.accent);
        pGrd.addColorStop(1, '#020617');
        ctx.fillStyle = pGrd;
        ctx.beginPath(); ctx.arc(cx, cy, rad * 0.78, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = state.accent + 'aa';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rad * 1.35, rad * 0.32, -0.25, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Кібер-Ядро: орбітальні дуги + гексагон
        ctx.strokeStyle = state.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + Math.sin(t * 4) * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = state.accent + '66';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.72, t * 1.5, t * 1.5 + Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.restore();

      // Header badge
      ctx.fillStyle = state.accent;
      ctx.font = '700 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LUMIS 2040 // STUDIO', cx, isShorts ? 54 : 36);

      // Title
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 ' + (isShorts ? 28 : 26) + 'px Inter, sans-serif';
      var tLines = wrapLines(ctx, state.title.toUpperCase(), W - 56).slice(0, 3);
      var ty = isShorts ? H * 0.45 : H * 0.54;
      for (var i = 0; i < tLines.length; i++) {
        ctx.fillText(tLines[i], cx, ty + i * 34);
      }

      // Subtitle
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '400 ' + (isShorts ? 17 : 16) + 'px Inter, sans-serif';
      var sLines = wrapLines(ctx, state.subtitle, W - 64).slice(0, isShorts ? 6 : 3);
      var sy = ty + tLines.length * 34 + 20;
      for (var j = 0; j < sLines.length; j++) {
        ctx.fillText(sLines[j], cx, sy + j * 24);
      }

      if (state.scanline) {
        var scanY = ((t * 140) % H);
        ctx.fillStyle = state.accent + '33';
        ctx.fillRect(0, scanY, W, 3);
      }

      // Footer watermark
      ctx.fillStyle = state.accent;
      ctx.font = '600 14px Inter, sans-serif';
      ctx.fillText(state.watermark || '@aiproject231', cx, H - 24);
    }

    function drawFrame(t) {
      drawToCanvas(canvas, t);
      if (state.mode === 'editor') drawToCanvas(mirror, t);
    }

    function exportPng(saveToLib) {
      drawToCanvas(canvas, 0.5);
      canvas.toBlob(function (blob) {
        if (!blob) return;
        state.lastBlob = blob;
        state.lastBlobType = 'image/png';
        var reader = new FileReader();
        reader.onload = function () {
          state.lastDataUrl = reader.result;
          L.setPendingMedia({
            id: 'm_' + Date.now(),
            kind: 'image',
            aspect: state.aspect,
            title: state.title,
            caption: state.postText || (state.title + '\n\n' + state.subtitle),
            dataUrl: state.lastDataUrl,
            blob: blob,
            mime: 'image/png',
            ts: Date.now()
          });
          if (saveToLib) {
            var list = getMedia();
            list.unshift({
              id: 'm_' + Date.now(),
              kind: 'image',
              aspect: state.aspect,
              title: state.title,
              caption: state.postText || state.subtitle,
              dataUrl: state.lastDataUrl,
              ts: Date.now()
            });
            saveMedia(list);
            renderLibrary();
          }
          document.getElementById('st-gen-status').textContent = 'Картинка PNG готова! Можна кидати в Пульт TG.';
          L.showToast('Картинку згенеровано');
        };
        reader.readAsDataURL(blob);
      }, 'image/png');
    }

    function record10sVideo(saveToLib) {
      if (state.recording) return;
      if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
        L.showToast('Запис відео не підтримується в цьому браузері');
        return;
      }
      state.recording = true;
      document.getElementById('st-gen-status').textContent = 'Записую 10-секундне відео...';
      var stream = canvas.captureStream(24);
      var mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
      var chunks = [];
      var rec = new MediaRecorder(stream, { mimeType: mime });
      rec.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      rec.onstop = function () {
        state.recording = false;
        var blob = new Blob(chunks, { type: 'video/webm' });
        state.lastBlob = blob;
        state.lastBlobType = 'video/webm';
        var url = URL.createObjectURL(blob);
        vidPreview.src = url;
        vidPreview.style.display = 'block';

        var reader = new FileReader();
        reader.onload = function () {
          var dataUrl = reader.result;
          L.setPendingMedia({
            id: 'v_' + Date.now(),
            kind: 'video',
            aspect: state.aspect,
            title: state.title,
            caption: state.postText || (state.title + '\n\n' + state.subtitle),
            dataUrl: dataUrl,
            blob: blob,
            mime: 'video/webm',
            ts: Date.now()
          });
          if (saveToLib) {
            var list = getMedia();
            list.unshift({
              id: 'v_' + Date.now(),
              kind: 'video',
              aspect: state.aspect,
              title: state.title,
              caption: state.postText || state.subtitle,
              dataUrl: dataUrl,
              ts: Date.now()
            });
            saveMedia(list);
            renderLibrary();
          }
          document.getElementById('st-gen-status').textContent = 'Відео 10с (.webm) готове!';
          L.showToast('10-секундне відео записано');
        };
        reader.readAsDataURL(blob);
      };

      var start = performance.now();
      rec.start();
      function anim() {
        var elapsed = (performance.now() - start) / 1000;
        drawToCanvas(canvas, elapsed);
        if (elapsed < 10.0) {
          requestAnimationFrame(anim);
        } else {
          rec.stop();
        }
      }
      requestAnimationFrame(anim);
    }

    async function searchTopicAndBuild(topicRaw) {
      var topic = String(topicRaw || '').trim();
      if (!topic) {
        L.showToast('Введи тему для пошуку');
        return;
      }
      state.topic = topic;
      var lowT = topic.toLowerCase();
      if (/(космос|планет|зірк|місяц|марс|галакт)/i.test(lowT)) state.scene = 'space';
      else if (/(код|бот|матриц|хакер|кібер|програм|нейро)/i.test(lowT)) state.scene = 'matrix';
      else if (/(крипт|бітко|фінанс|музик|хвил|енерг|звук)/i.test(lowT)) state.scene = 'wave';
      else {
        var scenes = ['core', 'wave', 'matrix', 'space'];
        state.scene = scenes[Math.floor(Math.random() * scenes.length)];
      }
      var scSel = document.getElementById('st-scene-select');
      if (scSel) scSel.value = state.scene;
      document.getElementById('st-gen-status').textContent = 'Шукаю факти про "' + topic + '"...';
      var fact = await L.searchWikiFact(topic);
      state.title = topic.toUpperCase();
      state.subtitle = fact ? fact.slice(0, 180) : ('Огляд теми: ' + topic + '. Адаптовано модулем LUMIS 2040.');
      state.postText = '⚡ ' + topic + '\n\n' + (fact || 'Актуальний розбір та ключові тези по темі.') + '\n\n#lumis2040 ' + state.watermark;

      document.getElementById('st-post-text').value = state.postText;
      document.getElementById('ed-title').value = state.title;
      document.getElementById('ed-subtitle').value = state.subtitle;
      vidPreview.style.display = 'none';
      exportPng(true);
    }

    function renderLibrary() {
      var list = getMedia();
      var cnt = document.getElementById('st-lib-count');
      if (cnt) cnt.textContent = String(list.length);
      var grid = document.getElementById('st-lib-grid');
      if (!grid) return;

      var filtered = list.filter(function (m) {
        return state.filter === 'all' || m.kind === state.filter;
      });

      if (!filtered.length) {
        grid.innerHTML = '<div class="muted" style="padding:20px;text-align:center">Бібліотека поки порожня. Згенеруй картинку або 4с відео.</div>';
        return;
      }

      grid.innerHTML = filtered.map(function (m) {
        var mediaEl = m.kind === 'video'
          ? '<video src="' + m.dataUrl + '" controls playsinline class="lib-thumb"></video>'
          : '<img src="' + m.dataUrl + '" alt="' + L.esc(m.title) + '" class="lib-thumb" />';
        return '<div class="lib-card">' +
          mediaEl +
          '<div class="lib-meta">' +
            '<span class="badge">' + (m.kind === 'video' ? 'Відео 10с' : 'PNG') + ' · ' + L.esc(m.aspect || '9:16') + '</span>' +
            '<div class="lib-title">' + L.esc(m.title) + '</div>' +
            '<div class="row" style="margin-top:8px">' +
              '<button class="btn btn-cyan btn-sm" data-lib-send="' + L.esc(m.id) + '">В Пульт</button>' +
              '<a class="btn btn-outline btn-sm" href="' + m.dataUrl + '" download="lumis_' + L.esc(m.id) + (m.kind === 'video' ? '.webm' : '.png') + '">Скачати</a>' +
              '<button class="btn btn-danger btn-sm" data-lib-del="' + L.esc(m.id) + '">✕</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    // Event wiring
    container.querySelectorAll('[data-st-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.getAttribute('data-st-mode');
        container.querySelectorAll('[data-st-mode]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        ['generator', 'editor', 'library'].forEach(function (v) {
          var el = document.getElementById('st-view-' + v);
          if (el) el.style.display = (v === state.mode) ? 'block' : 'none';
        });
        if (state.mode === 'editor') drawFrame(0.5);
        if (state.mode === 'library') renderLibrary();
      });
    });

    container.querySelectorAll('[data-lib-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filter = btn.getAttribute('data-lib-filter');
        container.querySelectorAll('[data-lib-filter]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderLibrary();
      });
    });

    document.getElementById('st-btn-search').addEventListener('click', function () {
      searchTopicAndBuild(document.getElementById('st-topic').value);
    });
    document.getElementById('st-aspect').addEventListener('change', function (e) {
      state.aspect = e.target.value;
      drawFrame(0.5);
    });
    document.getElementById('st-style-select').addEventListener('change', function (e) {
      applyStylePreset(e.target.value);
    });
    document.getElementById('st-scene-select').addEventListener('change', function (e) {
      state.scene = e.target.value;
      drawFrame(0.5);
    });
    document.getElementById('st-post-text').addEventListener('input', function (e) {
      state.postText = e.target.value;
    });
    document.getElementById('st-btn-png').addEventListener('click', function () { exportPng(true); });
    document.getElementById('st-btn-vid').addEventListener('click', function () { record10sVideo(true); });
    document.getElementById('st-btn-to-pult').addEventListener('click', function () {
      if (!state.lastDataUrl) {
        exportPng(true);
      }
      L.switchModule('pult', 'publish');
    });

    // Editor live bindings
    ['ed-title', 'ed-subtitle', 'ed-watermark', 'ed-accent', 'ed-grid', 'ed-particles', 'ed-scanline'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        state.title = document.getElementById('ed-title').value;
        state.subtitle = document.getElementById('ed-subtitle').value;
        state.watermark = document.getElementById('ed-watermark').value;
        state.accent = document.getElementById('ed-accent').value;
        state.grid = document.getElementById('ed-grid').checked;
        state.particles = document.getElementById('ed-particles').checked;
        state.scanline = document.getElementById('ed-scanline').checked;
        drawFrame(0.5);
      });
    });

    document.getElementById('ed-save-style').addEventListener('click', function () {
      var name = document.getElementById('ed-style-name').value.trim() || ('Стиль ' + (getStyles().length + 1));
      var styles = getStyles();
      var newId = 'st_' + Date.now();
      styles.push({
        id: newId,
        name: name,
        bg1: state.bg1,
        bg2: state.bg2,
        accent: state.accent,
        grid: state.grid,
        particles: state.particles,
        scanline: state.scanline,
        watermark: state.watermark
      });
      L.lsSet(STYLES_KEY, styles);
      state.styleId = newId;
      populateStyleSelect();
      L.showToast('Стиль "' + name + '" збережено в базу');
    });

    document.getElementById('ed-save-png').addEventListener('click', function () { exportPng(true); });
    document.getElementById('ed-save-vid').addEventListener('click', function () { record10sVideo(true); });

    document.getElementById('st-lib-grid').addEventListener('click', function (e) {
      var sendId = e.target.getAttribute('data-lib-send');
      var delId = e.target.getAttribute('data-lib-del');
      if (sendId) {
        var item = getMedia().find(function (m) { return m.id === sendId; });
        if (item) {
          L.setPendingMedia(item);
          L.switchModule('pult', 'publish');
          L.showToast('Передано в Пульт TG');
        }
      } else if (delId) {
        var next = getMedia().filter(function (m) { return m.id !== delId; });
        saveMedia(next);
        renderLibrary();
      }
    });

    // External API for voice commands from Ядро
    L.on('generateTopicMedia', function (payload) {
      if (payload && payload.topic) {
        document.getElementById('st-topic').value = payload.topic;
        searchTopicAndBuild(payload.topic);
      }
    });

    populateStyleSelect();
    applyStylePreset('cyber');
    renderLibrary();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStudio);
  } else {
    initStudio();
  }
})();
