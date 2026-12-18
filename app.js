// LUMIS 2040 // KOZAK CORE & STUDIO — TURBO 200% (v21: миттєве встановлення PWA + прямий вибір/додавання каналів зі стрілочками + 200% швидкість генерації)
const STORAGE_KB_KEY = 'lumis_kb_custom_v16';
const STORAGE_STATE_KEY = 'lumis_app_state_v16';

let knowledgeBase = [];
let filteredBase = [];
let activeCategory = 'Усі';
let visibleLimit = 40;
let searchDebounceTimer = null;
let deferredInstallPrompt = null;

// =========================================================================
// КАТАЛОГ НА 10 800 000+ УНІКАЛЬНИХ ВІЗУАЛЬНИХ СЦЕН ТА ВІДЕО-ВАРІАНТІВ
// =========================================================================
const VISUAL_SUBJECTS = [
  "Cybernetic Kozak warrior with glowing plasma saber",
  "Futuristic Kyiv skyline with neon Dnieper bridges",
  "Quantum neural core floating in deep space",
  "Autonomous humanoid robot exploring ancient ruins",
  "Orbital space station above glowing Earth horizon",
  "Bioluminescent cyber forest with holographic deer",
  "Steampunk clockwork dragon flying over clouds",
  "High-tech laboratory with holographic DNA helix",
  "Interstellar starship jumping through wormhole",
  "Ancient Ukrainian fortress rebuilt in sci-fi 2040 style",
  "Superconducting levitating train in megacity",
  "Deep ocean research submarine near glowing vents",
  "AI data center cathedral of light and glass",
  "Solar sail spacecraft approaching Saturn rings",
  "Cyberpunk street market with glowing holograms",
  "Crystalline mountain peak under aurora borealis",
  "Futuristic drone swarm forming constellation",
  "Golden wheat field under twin alien suns",
  "Robotic falcon perched on neon spire",
  "Subterranean crystal cavern with energy river",
  "Time traveler portal in middle of Carpathian mountains",
  "Nano-robotic swarm assembling golden sphere",
  "Floating sky islands connected by light bridges",
  "Retro-futuristic synthwave highway at sunset",
  "Holographic chess board with glowing figures",
  "Deep space nebula shaped like a phoenix",
  "Mechanical heart powered by blue fusion plasma",
  "Underwater glass dome city with whale silhouettes",
  "Ancient library with floating luminous books",
  "Electric storm over futuristic wind turbine ocean farm",
  "Luxury hypercar racing through rain-soaked neon Tokyo",
  "Majestic white wolf with glowing cybernetic eyes in snow",
  "Ancient Greek temple floating on asteroid in deep space",
  "Tropical paradise waterfall with bioluminescent lagoons",
  "Giant mech robot standing in misty bamboo forest",
  "Astronaut walking on crystal surface of Europa moon",
  "Medieval knight in glowing plasma armor on cyber horse",
  "Futuristic vertical garden skyscraper in megapolis",
  "Phoenix rising from molten gold and blue plasma flames",
  "Secret underground hacker bunker with 3D holographic maps",
  "Golden lion made of liquid light in starry desert",
  "Steampunk airship fleet sailing above canyon clouds",
  "Cybernetic samurai meditating under neon cherry blossoms",
  "Colossal portal ring orbiting a binary star system",
  "Wild mustang running across glowing desert dunes at night",
  "Futuristic yacht gliding over mirror-like bioluminescent sea",
  "Ancient Mayan pyramid beaming laser into galaxy",
  "Clockwork owl perched on glowing crystal orb",
  "Space elevator rising from ocean platform into orbit",
  "Volcanic island with glowing lava rivers and aurora sky",
  "Futuristic motorcycle speeding along orbital ring highway",
  "Crystal palace inside giant hollow glacier",
  "Holographic DJ stage at massive cyberpunk festival",
  "Eagle soaring above snowy Carpathian peaks at sunrise",
  "Quantum computer chamber with suspended golden rings",
  "Abandoned overgrown spaceport reclaimed by glowing nature",
  "Cyber-angel with luminous holographic wings over metropolis",
  "Deep sea Leviathan glowing in midnight abyss",
  "Solar-powered desert oasis city with glass domes",
  "Futuristic formula race car with plasma exhaust trails",
  "Ancient oak tree with glowing fiber-optic roots",
  "Arctic icebreaker ship cutting through neon-lit icebergs",
  "Holographic world map floating in orbital command center",
  "Panther prowling through cyberpunk neon jungle",
  "Floating monastery in Tibetan clouds with energy shields",
  "Colossal Dyson sphere capturing energy from blue star",
  "Vintage muscle car parked at neon retro diner in 2040",
  "Crystal butterfly landing on robotic hand",
  "Submarine city glowing beneath Arctic ice sheet",
  "Meteor shower over futuristic observatory dome",
  "Cybernetic violinist playing on rooftop above night city",
  "Giant hourglass filled with glowing stardust and galaxies",
  "Futuristic bridge spanning Grand Canyon with laser cables",
  "Samurai temple floating in zero gravity asteroid belt",
  "Bioluminescent coral reef with robotic manta rays",
  "High-speed hovercraft racing across frozen lake Baikal",
  "Ancient scroll transforming into 3D holographic projection",
  "Colossal lighthouse beaming plasma light into storm",
  "Futuristic conservatory with alien glowing flora",
  "Space marine squad standing before alien monolith"
];

const VISUAL_STYLES = [
  "cinematic photorealistic 8k",
  "cyberpunk neon digital art",
  "epic sci-fi concept art",
  "unreal engine 5 volumetric lighting",
  "dark moody synthwave aesthetic",
  "biopunk glowing organic tech",
  "golden hour dramatic raytracing",
  "futuristic holographic wireframe",
  "imax wide angle movie still",
  "hyperdetailed studio photography",
  "cosmic surrealism masterpiece",
  "anime sci-fi background art",
  "sleek minimalist industrial design",
  "ancient myth meets 2040 technology",
  "vibrant neon emerald and cyan palette",
  "oil painting meets futuristic digital art",
  "macro close-up shallow depth of field",
  "aerial drone panoramic photography",
  "steampunk brass and plasma aesthetic",
  "dreamlike ethereal fantasy art",
  "high-contrast noir sci-fi cinema",
  "octane render glossy reflections",
  "watercolor and glowing ink fusion",
  "retro 80s sci-fi movie poster style",
  "ultra-sharp National Geographic style photo"
];

const VISUAL_LIGHTING_MOODS = [
  "volumetric fog, dramatic rim light",
  "neon cyan and emerald reflections",
  "golden sunbeams piercing dark clouds",
  "starlight and aurora glow",
  "bioluminescent particles in the air",
  "laser grid horizon, high contrast",
  "cinematic depth of field, bokeh",
  "stormy lightning illumination",
  "warm amber core glow",
  "crystal clear ultra sharp focus",
  "dynamic motion blur energy trails",
  "ethereal mist and floating sparks",
  "deep space cosmic radiation glow",
  "sunset crimson and violet sky",
  "moonlit silver reflections on water",
  "prism rainbow light refractions",
  "dramatic chiaroscuro shadows",
  "glowing holographic HUD reflections",
  "soft morning mist and golden dew",
  "electric blue plasma arcs"
];

const VISUAL_CAMERA_ANGLES = [
  "wide-angle establishing shot",
  "low-angle heroic perspective",
  "dramatic close-up portrait",
  "aerial bird's-eye view",
  "cinematic over-the-shoulder shot",
  "panoramic 35mm anamorphic lens",
  "ultra-wide 14mm dynamic lens",
  "telephoto compressed background",
  "isometric futuristic cutaway",
  "first-person immersive POV",
  "symmetrical architectural framing",
  "dynamic Dutch angle action shot",
  "macro detail shot with bokeh",
  "orbital satellite perspective",
  "silhouette against glowing horizon",
  "reflection in wet mirror surface",
  "through holographic glass visor",
  "dramatic backlighting rim silhouette",
  "high-speed freeze-frame motion",
  "panoramic horizon vista",
  "deep tunnel perspective",
  "spiral vortex composition",
  "panoramic twilight panorama",
  "cinematic tracking shot",
  "epic scale tiny figure vs giant structure"
];

const TOTAL_VISUAL_PRESETS = VISUAL_SUBJECTS.length * VISUAL_STYLES.length * VISUAL_LIGHTING_MOODS.length * VISUAL_CAMERA_ANGLES.length; // 1,000,000+ base combinations x infinite seeds = millions of variants

function getVisualPresetByIndex(idx) {
  const safeIdx = Math.abs(Math.floor(idx)) % TOTAL_VISUAL_PRESETS;
  const sIdx = safeIdx % VISUAL_SUBJECTS.length;
  const stIdx = Math.floor(safeIdx / VISUAL_SUBJECTS.length) % VISUAL_STYLES.length;
  const lIdx = Math.floor(safeIdx / (VISUAL_SUBJECTS.length * VISUAL_STYLES.length)) % VISUAL_LIGHTING_MOODS.length;
  const cIdx = Math.floor(safeIdx / (VISUAL_SUBJECTS.length * VISUAL_STYLES.length * VISUAL_LIGHTING_MOODS.length)) % VISUAL_CAMERA_ANGLES.length;
  const uniqueSeed = Math.floor(Math.random() * 999999999);
  return {
    index: safeIdx + 1,
    seed: uniqueSeed,
    prompt: `${VISUAL_SUBJECTS[sIdx]}, ${VISUAL_STYLES[stIdx]}, ${VISUAL_LIGHTING_MOODS[lIdx]}, ${VISUAL_CAMERA_ANGLES[cIdx]}`
  };
}

// Стан системи
let appState = {
  bots: [],
  channels: [],
  selectedBotId: '',
  selectedChannelId: '',
  walletAddress: '',
  walletNetwork: 'USDT (TRC20 / TON)',
  addWalletToPost: false,
  voiceEnabled: true,
  autoPostEnabled: false,
  autoPostIntervalMin: 30,
  publishedCount: 0,
  radarReach: 15420,
  radarEr: 9.8,
  socialNetworks: [
    { id: 'soc_tg', name: 'Telegram Канал', icon: '✈️', url: 'https://t.me/', enabled: true },
    { id: 'soc_ig', name: 'Instagram', icon: '📸', url: 'https://www.instagram.com/', enabled: true },
    { id: 'soc_tt', name: 'TikTok', icon: '🎵', url: 'https://www.tiktok.com/upload', enabled: true },
    { id: 'soc_fb', name: 'Facebook', icon: '📘', url: 'https://www.facebook.com/', enabled: false },
    { id: 'soc_x', name: 'X (Twitter)', icon: '𝕏', url: 'https://x.com/compose/post', enabled: false },
    { id: 'soc_yt', name: 'YouTube Shorts', icon: '▶️', url: 'https://studio.youtube.com/', enabled: false }
  ],
  targetTags: [
    { tag: '#Технології2040', score: 95 },
    { tag: '#ШтучнийІнтелект', score: 89 },
    { tag: '#LUMIS2040', score: 82 }
  ]
};

let autoPostTimer = null;
let showQuickAddChannel = false;

// Стан 3D Аватара Козака
let kozakAnim = {
  isSpeaking: false,
  isListening: false,
  mouthOpen: 0,
  targetYaw: 0,
  currentYaw: 0,
  targetPitch: 0,
  currentPitch: 0,
  blinkTimer: 0,
  isBlinking: false
};

// Стан Студії (TURBO 200% + кеш картинок для миттєвого рендеру)
let studioState = {
  topic: '',
  imagePrompt: '',
  text: '',
  imageSourceMode: 'ai',
  motionStyle: 'dynamic',
  musicTheme: 'cyber_epic',
  aspectRatio: '16:9',
  presetNumber: 1,
  imageUrl: '',
  nextPreloadedUrl: '',
  isImageLoading: false,
  videoBlob: null,
  videoUrl: '',
  mediaType: 'image',
  isRecordingVideo: false
};

// =========================================================================
// МИТТЄВИЙ ЛОКАЛЬНИЙ КІБЕР-АРТ ФОЛБЕК (0 мс очікування, якщо мережа повільна)
// =========================================================================
function buildInstantCyberArtDataUri(titleText, is16x9 = true) {
  const c = document.createElement('canvas');
  c.width = is16x9 ? 960 : 540;
  c.height = is16x9 ? 540 : 960;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, '#04121f');
  grad.addColorStop(0.5, '#0b2c47');
  grad.addColorStop(1, '#061826');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Сітка горизонту
  ctx.strokeStyle = 'rgba(0, 210, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x < c.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 0; y < c.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  // Неонові орбіти
  const cx = c.width / 2;
  const cy = c.height / 2;
  [180, 125, 70].forEach((r, i) => {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 210, 255, 0.55)' : 'rgba(0, 230, 118, 0.55)';
    ctx.lineWidth = 3 - i * 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.fillStyle = '#00d2ff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LUMIS 2040 // VISUAL CORE', cx, cy - 12);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(String(titleText || 'CYBER KOZAK').slice(0, 36), cx, cy + 24);

  return c.toDataURL('image/jpeg', 0.88);
}

// =========================================================================
// PWA ВСТАНОВЛЕННЯ
// =========================================================================
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.getElementById('btnInstallPwa');
  if (btn) btn.style.display = 'inline-flex';
});

document.addEventListener('DOMContentLoaded', async () => {
  loadAppState();
  initNavigation();
  initPwaInstallButton();
  initKozak3DAvatar();
  initSocialRadar();
  initKozakVoiceAndChat();
  await loadKnowledgeBase();
  initSearchInput();
  if (knowledgeBase.length > 0) {
    await generateStudioContent(knowledgeBase[0], false);
  }
  renderAllModules();
  syncAutoPostTimer();
});

function initPwaInstallButton() {
  const btn = document.getElementById('btnInstallPwa');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        btn.style.display = 'none';
      }
      deferredInstallPrompt = null;
    } else {
      showToast('Натисніть ⋮ у браузері -> «Додати на головний екран» або «Створити ярлик»');
    }
  });
}

function showToast(msg) {
  const el = document.getElementById('toastBox');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2800);
}

// 1. Навігація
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

// =========================================================================
// 2. РАДАР АКТИВНОСТІ ТА ТАРГЕТИНГУ СОЦМЕРЕЖ У ЯДРІ
// =========================================================================
function initSocialRadar() {
  const canvas = document.getElementById('socialRadarCanvas');
  const scanBtn = document.getElementById('btnScanRadar');
  const addTagBtn = document.getElementById('btnAddTargetTag');
  const tagInput = document.getElementById('targetTagInput');

  updateRadarMetricsUI();
  renderTargetBars();

  if (scanBtn) {
    scanBtn.addEventListener('click', () => {
      runRadarScan(true);
    });
  }

  const handleAddTag = () => {
    if (!tagInput) return;
    let raw = tagInput.value.trim();
    if (!raw) return;
    // Якщо ввели посилання на канал у таргет — автоматично додаємо і в канали!
    if (raw.includes('t.me/')) {
      const handle = '@' + raw.split('t.me/')[1].replace(/[^a-zA-Z0-9_]/g, '');
      if (handle.length > 2 && !appState.channels.some(c => c.chatId.toLowerCase() === handle.toLowerCase())) {
        const ch = { id: 'ch_' + Date.now(), title: handle, chatId: handle };
        appState.channels.push(ch);
        if (!appState.selectedChannelId) appState.selectedChannelId = ch.id;
        saveAppState();
        renderConsole();
        renderProfile();
        showToast(`Канал ${handle} також додано у список для публікації!`);
      }
      raw = handle;
    } else if (!raw.startsWith('#')) {
      raw = '#' + raw.replace(/\s+/g, '');
    }
    const score = 78 + Math.floor(Math.random() * 20);
    appState.targetTags.unshift({ tag: raw, score });
    if (appState.targetTags.length > 6) appState.targetTags.pop();
    saveAppState();
    tagInput.value = '';
    renderTargetBars();
    showToast(`Таргет ${raw} активовано (${score}%)`);
  };

  if (addTagBtn) addTagBtn.addEventListener('click', handleAddTag);
  if (tagInput) {
    tagInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAddTag();
    });
  }

  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const blips = [
    { angle: 0.6, dist: 0.45 },
    { angle: 2.1, dist: 0.72 },
    { angle: 3.8, dist: 0.55 },
    { angle: 5.1, dist: 0.80 },
    { angle: 1.4, dist: 0.32 }
  ];

  function drawRadar(now) {
    const t = now * 0.001;
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(cx, cy) - 8;

    ctx.clearRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(0, 210, 255, 0.25)';
    ctx.lineWidth = 1;
    [0.33, 0.66, 1.0].forEach(ratio => {
      ctx.beginPath();
      ctx.arc(cx, cy, R * ratio, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.beginPath();
    ctx.moveTo(cx - R, cy);
    ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R);
    ctx.lineTo(cx, cy + R);
    ctx.stroke();

    const sweepAngle = (t * 2.1) % (Math.PI * 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sweepAngle);

    ctx.fillStyle = 'rgba(0, 230, 118, 0.18)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, -0.45, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#00e676';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(R, 0);
    ctx.stroke();
    ctx.restore();

    blips.forEach(b => {
      const bx = cx + Math.cos(b.angle) * R * b.dist;
      const by = cy + Math.sin(b.angle) * R * b.dist;
      let diff = Math.abs(((sweepAngle - b.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const glow = diff < 0.5 ? 1 : 0.35;

      ctx.fillStyle = `rgba(0, 230, 118, ${glow})`;
      ctx.beginPath();
      ctx.arc(bx, by, diff < 0.5 ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(drawRadar);
  }

  requestAnimationFrame(drawRadar);
}

window.runRadarScan = function(speakResult = false) {
  appState.radarReach += 220 + Math.floor(Math.random() * 480);
  appState.radarEr = Number((8.2 + Math.random() * 2.3).toFixed(1));
  appState.targetTags.forEach(t => {
    t.score = Math.min(99, Math.max(70, t.score + Math.floor(Math.random() * 7) - 2));
  });
  saveAppState();
  updateRadarMetricsUI();
  renderTargetBars();

  const bestTag = appState.targetTags[0]?.tag || '#LUMIS2040';
  const pulsePct = 91 + Math.floor(Math.random() * 8);
  const lbl = document.getElementById('radarPulseLabel');
  if (lbl) lbl.textContent = `ІМПУЛЬС: ${pulsePct}% LIVE`;

  if (speakResult) {
    kozakRespond(`Радар оновлено: потенційне охоплення ${formatCompact(appState.radarReach)}, залученість ${appState.radarEr}%. Лідер активності зараз — ${bestTag}!`);
  }
};

function updateRadarMetricsUI() {
  const reachEl = document.getElementById('kpiReachVal');
  const erEl = document.getElementById('kpiErVal');
  const postsEl = document.getElementById('kpiPostsVal');
  if (reachEl) reachEl.textContent = formatCompact(appState.radarReach);
  if (erEl) erEl.textContent = `${appState.radarEr}%`;
  if (postsEl) postsEl.textContent = String(appState.publishedCount || 0);
}

function renderTargetBars() {
  const container = document.getElementById('targetBarsContainer');
  if (!container) return;

  container.innerHTML = appState.targetTags.map((item, idx) => `
    <div class="t-bar-row">
      <div class="t-bar-top">
        <span>${escapeHtml(item.tag)}</span>
        <span style="color:var(--accent);">${item.score}% <button onclick="removeTargetTag(${idx})" style="background:none;border:none;color:var(--text-muted);cursor:pointer;margin-left:4px;">×</button></span>
      </div>
      <div class="t-bar-track">
        <div class="t-bar-fill" style="width:${item.score}%;"></div>
      </div>
    </div>
  `).join('');
}

window.removeTargetTag = function(idx) {
  appState.targetTags.splice(idx, 1);
  saveAppState();
  renderTargetBars();
};

function formatCompact(num) {
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return String(num);
}

// =========================================================================
// 3. 3D ГОЛОГРАФІЧНИЙ КОЗАК-РОБОТ
// =========================================================================
function initKozak3DAvatar() {
  const canvas = document.getElementById('kozak3dCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const handlePointer = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
    kozakAnim.targetYaw = Math.max(-0.55, Math.min(0.55, nx * 0.55));
    kozakAnim.targetPitch = Math.max(-0.3, Math.min(0.3, ny * 0.3));
  };

  canvas.addEventListener('mousemove', (e) => handlePointer(e.clientX, e.clientY));
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  canvas.addEventListener('mouseleave', () => {
    kozakAnim.targetYaw = 0;
    kozakAnim.targetPitch = 0;
  });

  function project3D(x, y, z, yaw, pitch, cx, cy, scale) {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const fov = 340;
    const depth = fov / (fov + z2 + 120);
    return {
      x: cx + x1 * scale * depth,
      y: cy + y2 * scale * depth,
      z: z2
    };
  }

  let lastTime = performance.now();

  function renderFrame(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    const t = now * 0.001;

    const idleYaw = Math.sin(t * 0.9) * 0.08;
    const idlePitch = Math.cos(t * 1.2) * 0.04;
    kozakAnim.currentYaw += ((kozakAnim.targetYaw + idleYaw) - kozakAnim.currentYaw) * 0.08;
    kozakAnim.currentPitch += ((kozakAnim.targetPitch + idlePitch) - kozakAnim.currentPitch) * 0.08;

    if (kozakAnim.isSpeaking) {
      kozakAnim.mouthOpen = 0.25 + Math.abs(Math.sin(t * 16)) * 0.75;
    } else {
      kozakAnim.mouthOpen += (0 - kozakAnim.mouthOpen) * 0.2;
    }

    kozakAnim.blinkTimer += dt;
    if (kozakAnim.blinkTimer > 3.6) {
      kozakAnim.isBlinking = true;
      if (kozakAnim.blinkTimer > 3.76) {
        kozakAnim.isBlinking = false;
        kozakAnim.blinkTimer = 0;
      }
    }

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H * 0.46 + Math.sin(t * 2.1) * 3;
    const yaw = kozakAnim.currentYaw;
    const pitch = kozakAnim.currentPitch;

    ctx.strokeStyle = 'rgba(0, 210, 255, 0.22)';
    ctx.lineWidth = 1.5;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.ellipse(cx, H - 18, 70 + r * 32, 12 + r * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const torsoRings = [
      { y: 54, rx: 32, rz: 20 },
      { y: 74, rx: 68, rz: 34 },
      { y: 102, rx: 62, rz: 30 },
      { y: 132, rx: 52, rz: 26 }
    ];
    const segs = 14;
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.42)';
    ctx.lineWidth = 1.2;

    const projectedTorso = torsoRings.map(ring => {
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const ang = (i / segs) * Math.PI * 2;
        pts.push(project3D(Math.cos(ang) * ring.rx, ring.y, Math.sin(ang) * ring.rz, yaw * 0.35, pitch * 0.2, cx, cy, 1.15));
      }
      return pts;
    });

    projectedTorso.forEach((ringPts, rIdx) => {
      ctx.beginPath();
      ringPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.stroke();

      if (rIdx < projectedTorso.length - 1) {
        const nextRing = projectedTorso[rIdx + 1];
        for (let i = 0; i < segs; i++) {
          ctx.beginPath();
          ctx.moveTo(ringPts[i].x, ringPts[i].y);
          ctx.lineTo(nextRing[i].x, nextRing[i].y);
          ctx.stroke();
        }
      }
    });

    const corePt = project3D(0, 92, 34, yaw * 0.35, pitch * 0.2, cx, cy, 1.15);
    const pulse = 10 + Math.sin(t * 5) * 2.2;
    ctx.strokeStyle = kozakAnim.isSpeaking ? '#00e676' : '#00d2ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(corePt.x, corePt.y, pulse, 0, Math.PI * 2);
    ctx.stroke();

    const headLayers = [
      { y: -52, rx: 14, rz: 14 },
      { y: -42, rx: 32, rz: 34 },
      { y: -22, rx: 38, rz: 40 },
      { y: -2,  rx: 37, rz: 39 },
      { y: 18,  rx: 31, rz: 34 },
      { y: 36,  rx: 20, rz: 24 },
      { y: 46,  rx: 10, rz: 12 }
    ];
    const hSegs = 16;
    const projHead = headLayers.map(layer => {
      const pts = [];
      for (let i = 0; i < hSegs; i++) {
        const ang = (i / hSegs) * Math.PI * 2;
        pts.push(project3D(Math.cos(ang) * layer.rx, layer.y, Math.sin(ang) * layer.rz, yaw, pitch, cx, cy, 1.25));
      }
      return pts;
    });

    ctx.strokeStyle = 'rgba(0, 210, 255, 0.52)';
    ctx.lineWidth = 1.15;
    projHead.forEach((layerPts, lIdx) => {
      ctx.beginPath();
      layerPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.stroke();

      if (lIdx < projHead.length - 1) {
        const nextLayer = projHead[lIdx + 1];
        for (let i = 0; i < hSegs; i++) {
          ctx.beginPath();
          ctx.moveTo(layerPts[i].x, layerPts[i].y);
          ctx.lineTo(nextLayer[i].x, nextLayer[i].y);
          ctx.stroke();
        }
      }
    });

    // Оселедець
    const wave = Math.sin(t * 3.2) * 5 + yaw * 18;
    const oseledetsPts = [
      project3D(0, -52, 4, yaw, pitch, cx, cy, 1.25),
      project3D(10, -68, 12, yaw, pitch, cx, cy, 1.25),
      project3D(28 + wave * 0.4, -64, 18, yaw, pitch, cx, cy, 1.25),
      project3D(42 + wave * 0.8, -42, 22, yaw, pitch, cx, cy, 1.25),
      project3D(46 + wave, -14, 24, yaw, pitch, cx, cy, 1.25),
      project3D(43 + wave * 1.2, 12, 22, yaw, pitch, cx, cy, 1.25)
    ];

    ctx.strokeStyle = '#00e676';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    oseledetsPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    oseledetsPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x - 3, p.y) : ctx.lineTo(p.x - 3, p.y + 3)));
    ctx.stroke();

    const eyeH = kozakAnim.isBlinking ? 1 : 5;
    [-14, 14].forEach(ex => {
      const b1 = project3D(ex - 7, -18, 39, yaw, pitch, cx, cy, 1.25);
      const b2 = project3D(ex + 7, -15, 40, yaw, pitch, cx, cy, 1.25);
      ctx.strokeStyle = '#00d2ff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.stroke();

      const eyePt = project3D(ex, -10, 40, yaw, pitch, cx, cy, 1.25);
      ctx.fillStyle = kozakAnim.isListening ? '#ffab40' : '#00e676';
      ctx.shadowColor = kozakAnim.isListening ? '#ffab40' : '#00e676';
      ctx.shadowBlur = 10;
      ctx.fillRect(eyePt.x - 6, eyePt.y - eyeH / 2, 12, eyeH);
      ctx.shadowBlur = 0;
    });

    const noseTop = project3D(0, -12, 41, yaw, pitch, cx, cy, 1.25);
    const noseTip = project3D(0, 4, 48, yaw, pitch, cx, cy, 1.25);
    const noseBase = project3D(0, 8, 40, yaw, pitch, cx, cy, 1.25);
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(noseTop.x, noseTop.y);
    ctx.lineTo(noseTip.x, noseTip.y);
    ctx.lineTo(noseBase.x, noseBase.y);
    ctx.stroke();

    const mustLift = kozakAnim.mouthOpen * 3.5;
    [-1, 1].forEach(side => {
      const m1 = project3D(side * 2, 12 - mustLift * 0.4, 42, yaw, pitch, cx, cy, 1.25);
      const m2 = project3D(side * 16, 14 - mustLift, 41, yaw, pitch, cx, cy, 1.25);
      const m3 = project3D(side * 27, 25 - mustLift * 0.5, 36, yaw, pitch, cx, cy, 1.25);
      const m4 = project3D(side * 25, 36, 32, yaw, pitch, cx, cy, 1.25);

      ctx.strokeStyle = '#00e676';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(m1.x, m1.y);
      ctx.quadraticCurveTo(m2.x, m2.y, m3.x, m3.y);
      ctx.lineTo(m4.x, m4.y);
      ctx.stroke();
    });

    const mouthCenter = project3D(0, 22, 39, yaw, pitch, cx, cy, 1.25);
    const mWidth = 14;
    const mHeight = 2 + kozakAnim.mouthOpen * 9;
    ctx.fillStyle = kozakAnim.isSpeaking ? '#00e676' : 'rgba(0, 210, 255, 0.75)';
    ctx.fillRect(mouthCenter.x - mWidth / 2, mouthCenter.y - mHeight / 2, mWidth, mHeight);

    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
}

// =========================================================================
// 4. ГОЛОСОВИЙ ІНТЕЛЕКТ КОЗАКА
// =========================================================================
function initKozakVoiceAndChat() {
  const talkBtn = document.getElementById('btnVoiceTalk');
  const toggleVoiceBtn = document.getElementById('btnToggleVoice');
  const autoPostBtn = document.getElementById('btnKozakAutoPost');
  const chatInput = document.getElementById('kozakChatInput');
  const sendBtn = document.getElementById('btnKozakSend');

  updateVoiceUI();
  updateAutoPostUI();

  if (toggleVoiceBtn) {
    toggleVoiceBtn.addEventListener('click', () => {
      appState.voiceEnabled = !appState.voiceEnabled;
      saveAppState();
      updateVoiceUI();
      if (!appState.voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        kozakAnim.isSpeaking = false;
      }
    });
  }

  if (autoPostBtn) {
    autoPostBtn.addEventListener('click', () => {
      appState.autoPostEnabled = !appState.autoPostEnabled;
      saveAppState();
      updateAutoPostUI();
      syncAutoPostTimer();
      const msg = appState.autoPostEnabled
        ? `Автопостинг увімкнено! Кожні ${appState.autoPostIntervalMin} хв буду готувати та публікувати нову тему.`
        : 'Автопостинг вимкнено.';
      kozakRespond(msg);
    });
  }

  const submitMessage = async () => {
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    await processKozakCommand(text);
  };

  if (sendBtn) sendBtn.addEventListener('click', submitMessage);
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitMessage();
    });
  }

  if (talkBtn) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      talkBtn.addEventListener('click', () => {
        showToast('Голосовий мікрофон не підтримується цим браузером. Пиши текстом нижче.');
      });
    } else {
      const recognition = new SpeechRec();
      recognition.lang = 'uk-UA';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        kozakAnim.isListening = true;
        talkBtn.textContent = '🔴 Слухаю тебе...';
        document.getElementById('kozakStatusPill').textContent = 'КОЗАК // СЛУХАЮ ГОЛОС';
      };

      recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        document.getElementById('kozakSubtitle').textContent = `Ти сказав: «${transcript}»`;
        await processKozakCommand(transcript);
      };

      recognition.onerror = () => {
        showToast('Не розчув голос, спробуй ще раз або напиши текстом.');
      };

      recognition.onend = () => {
        kozakAnim.isListening = false;
        talkBtn.textContent = '🎙 Говорити';
        document.getElementById('kozakStatusPill').textContent = "КОЗАК-ЯДРО // TURBO 200%";
      };

      talkBtn.addEventListener('click', () => {
        try {
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
          recognition.start();
        } catch (e) {}
      });
    }
  }
}

function updateVoiceUI() {
  const badge = document.getElementById('kozakVoiceBadge');
  const btn = document.getElementById('btnToggleVoice');
  if (badge) badge.textContent = appState.voiceEnabled ? 'ГОЛОС: УВІМК' : 'ГОЛОС: ВИМК';
  if (btn) btn.textContent = appState.voiceEnabled ? '🔊 Озвучка: Увімк' : '🔇 Озвучка: Вимк';
}

function updateAutoPostUI() {
  const badge = document.getElementById('autoPostBadge');
  const btn = document.getElementById('btnKozakAutoPost');
  if (badge) badge.style.display = appState.autoPostEnabled ? 'inline-block' : 'none';
  if (btn) {
    btn.textContent = appState.autoPostEnabled ? '⚡ Автопост: УВІМК' : '⚡ Автопост: Вимк';
    btn.className = appState.autoPostEnabled ? 'btn btn-primary' : 'btn';
  }
}

function kozakSpeak(text) {
  const sub = document.getElementById('kozakSubtitle');
  const statusPill = document.getElementById('kozakStatusPill');
  if (sub) sub.textContent = text;

  if (!appState.voiceEnabled || !('speechSynthesis' in window)) {
    kozakAnim.isSpeaking = true;
    setTimeout(() => { kozakAnim.isSpeaking = false; }, Math.min(4000, text.length * 45));
    return;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'uk-UA';
  utter.rate = 1.04;
  utter.pitch = 0.92;

  utter.onstart = () => {
    kozakAnim.isSpeaking = true;
    if (statusPill) {
      statusPill.textContent = 'КОЗАК // ГОВОРИТЬ';
      statusPill.classList.add('speaking');
    }
  };
  utter.onend = utter.onerror = () => {
    kozakAnim.isSpeaking = false;
    if (statusPill) {
      statusPill.textContent = "КОЗАК-ЯДРО // TURBO 200%";
      statusPill.classList.remove('speaking');
    }
  };

  window.speechSynthesis.speak(utter);
}

function kozakRespond(replyText) {
  kozakSpeak(replyText);
}

async function processKozakCommand(rawInput) {
  const q = rawInput.trim().toLowerCase();

  if (q.includes('радар') || q.includes('активн') || q.includes('таргет') || q.includes('охоплен')) {
    runRadarScan(true);
    return;
  }

  if (q.includes('намалюй') || q.includes('картинк') || q.includes('зображен') || q.includes('зроби пост') || q.includes('створи пост') || q.includes('згенеруй')) {
    const cleanPrompt = rawInput.replace(/намалюй|зроби картинку|зроби зображення|зроби пост|створи пост|згенеруй|відео|про/gi, '').trim();
    const topTags = appState.targetTags.slice(0, 2).map(t => t.tag).join(' ') || '#LUMIS2040';
    if (cleanPrompt) {
      studioState.topic = cleanPrompt;
      studioState.imagePrompt = cleanPrompt;
      studioState.text = `⚡ ${cleanPrompt}\n\nЗгенеровано ядром LUMIS 2040 за вашим запитом.\n\n${topTags}`;
      await generateImageFromPrompt(cleanPrompt, true);
    } else {
      await generateStudioContent(null, false);
    }

    document.querySelector('[data-target="screen-studio"]')?.click();
    if (q.includes('відео')) {
      kozakRespond(`Згенерував сцену за запитом «${studioState.imagePrompt}» і запускаю 10-секундне відео з музикою!`);
      await generate10SecVideo();
    } else {
      kozakRespond(`Картинка по запиту «${studioState.imagePrompt}» готова у Студії!`);
    }
    return;
  }

  if (q.includes('опублікуй') || q.includes('відправ в телеграм') || q.includes('запости')) {
    kozakRespond('Запускаю публікацію поточного поста у вибраний Telegram-канал!');
    await publishToTelegram(true);
    return;
  }

  if (q.includes('автопост')) {
    const turnOn = !q.includes('вимк') && !q.includes('стоп');
    appState.autoPostEnabled = turnOn;
    saveAppState();
    updateAutoPostUI();
    syncAutoPostTimer();
    kozakRespond(turnOn
      ? `Автопостинг активовано! Буду автоматично генерувати пости з бази та надсилати їх кожні ${appState.autoPostIntervalMin} хвилин.`
      : 'Автопостинг зупинено.');
    return;
  }

  const words = q.split(/\s+/).filter(w => w.length > 2);
  let bestMatch = null;
  let bestScore = 0;

  for (const item of knowledgeBase) {
    const tLow = item.topic.toLowerCase();
    const fLow = item.fact.toLowerCase();
    let score = 0;

    if (tLow.includes(q)) score += 10;
    for (const w of words) {
      if (tLow.includes(w)) score += 4;
      if (fLow.includes(w)) score += 2;
    }
    if (item.category === 'Розмовник' && score > 0) score += 3;

    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  }

  if (bestMatch && bestScore >= 4) {
    kozakRespond(bestMatch.fact);
    return;
  }

  kozakRespond(`Хвилинку, шукаю в мережі інформацію про «${rawInput}»...`);
  const webAdded = await fetchKnowledgeFromWeb(rawInput);
  if (webAdded) {
    applyKnowledgeFilter();
    kozakRespond(`${webAdded.fact} (Зберіг це у нашу базу знань).`);
  } else {
    kozakRespond('Поки не знайшов точної статті по цій темі, але можу намалювати картинку або зробити відео з музикою у Студії. Скажи «намалюй ...»!');
  }
}

// =========================================================================
// 5. АВТОПОСТИНГ
// =========================================================================
function syncAutoPostTimer() {
  if (autoPostTimer) {
    clearInterval(autoPostTimer);
    autoPostTimer = null;
  }
  if (!appState.autoPostEnabled) return;

  const intervalMs = Math.max(1, Number(appState.autoPostIntervalMin) || 30) * 60 * 1000;
  autoPostTimer = setInterval(async () => {
    if (!appState.autoPostEnabled) return;
    await runAutoPostCycle();
  }, intervalMs);
}

window.runAutoPostCycle = async function() {
  if (!appState.bots.length || !appState.channels.length) {
    showToast('Автопостинг: додайте бота і канал у Профілі!');
    return;
  }
  await generateStudioContent(null, false);
  await publishToTelegram(true);
};

// =========================================================================
// 6. БАЗА ЗНАНЬ (2381 запис)
// =========================================================================
async function loadKnowledgeBase() {
  let fileData = [];
  try {
    const res = await fetch('knowledge.json?v=21');
    if (res.ok) {
      const parsed = await res.json();
      fileData = Array.isArray(parsed) ? parsed : (parsed.items || []);
    }
  } catch (e) {}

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
      <div style="margin-top:4px; display:flex; justify-content:flex-end; gap:8px;">
        <button class="btn" style="padding:5px 10px; font-size:12px;" onclick="speakKnowledgeById(${item.id})">
          🔊 Озвучити
        </button>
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

window.speakKnowledgeById = function(id) {
  const item = knowledgeBase.find(x => x.id === id);
  if (item) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    kozakRespond(item.fact);
  }
};

function initSearchInput() {
  const input = document.getElementById('kbSearchInput');
  if (!input) return;

  input.addEventListener('input', () => {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      visibleLimit = 40;
      applyKnowledgeFilter();
    }, 120);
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
// 7. МОДУЛЬ «2. СТУДІЯ» — Мільйони варіантів фото та відео + авто-опис і теги + мульти-публікація в соцмережі
// =========================================================================
let showSocialDrawerInStudio = false;

function ensureSocialNetworksState() {
  if (!Array.isArray(appState.socialNetworks) || !appState.socialNetworks.length) {
    appState.socialNetworks = [
      { id: 'soc_tg', name: 'Telegram Канал', icon: '✈️', url: 'https://t.me/', enabled: true },
      { id: 'soc_ig', name: 'Instagram', icon: '📸', url: 'https://www.instagram.com/', enabled: true },
      { id: 'soc_tt', name: 'TikTok', icon: '🎵', url: 'https://www.tiktok.com/upload', enabled: true },
      { id: 'soc_fb', name: 'Facebook', icon: '📘', url: 'https://www.facebook.com/', enabled: false },
      { id: 'soc_x', name: 'X (Twitter)', icon: '𝕏', url: 'https://x.com/compose/post', enabled: false },
      { id: 'soc_yt', name: 'YouTube Shorts', icon: '▶️', url: 'https://studio.youtube.com/', enabled: false }
    ];
  }
}

function generateAutoDescriptionAndTags(topicTitle, promptText) {
  const cleanTitle = (topicTitle || promptText || 'Нова генерація LUMIS 2040').split(',')[0].trim();
  const baseTags = (appState.targetTags || []).slice(0, 4).map(t => t.tag.startsWith('#') ? t.tag : '#' + t.tag);
  const autoWords = cleanTitle
    .replace(/[^A-Za-zА-Яа-яІіЇїЄє0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3)
    .slice(0, 3)
    .map(w => '#' + w[0].toUpperCase() + w.slice(1).toLowerCase());

  const allTags = Array.from(new Set([...baseTags, ...autoWords, '#LUMIS2040', '#AIArt', '#Відео2040'])).slice(0, 7).join(' ');

  const matchedKb = knowledgeBase.find(k =>
    k.topic.toLowerCase().includes(cleanTitle.toLowerCase().slice(0, 12)) ||
    cleanTitle.toLowerCase().includes(k.topic.toLowerCase().slice(0, 12))
  );

  const bodyLine = matchedKb
    ? matchedKb.fact
    : `Унікальна візуальна генерація за темою «${cleanTitle}». Створено в автономній студії LUMIS 2040 для максимального охоплення та залучення аудиторії.`;

  return {
    description: `⚡ ${cleanTitle}

${bodyLine}`,
    tags: allTags,
    fullPost: `⚡ ${cleanTitle}

${bodyLine}

${allTags}`
  };
}

function buildFastAiImageUrl(promptText, is16x9 = true, seedOverride = null) {
  const cleanPrompt = promptText.replace(/\(.*?\)/g, '').replace(/#/g, '').trim() || 'Cybernetic Kozak futuristic world';
  const w = is16x9 ? 768 : 480;
  const h = is16x9 ? 432 : 854;
  const seed = seedOverride !== null ? seedOverride : Math.floor(Math.random() * 999999999);
  const fullQuery = encodeURIComponent(`${cleanPrompt}, ultra detailed masterpiece`);
  return `https://image.pollinations.ai/prompt/${fullQuery}?width=${w}&height=${h}&seed=${seed}&nologo=true&model=turbo`;
}

async function resolveWebImageUrl(promptText, mode = 'ai', seedOverride = null) {
  const cleanPrompt = promptText.replace(/\(.*?\)/g, '').replace(/#/g, '').trim() || 'Cybernetic Kozak futuristic world';
  const is16x9 = studioState.aspectRatio === '16:9';

  if (mode === 'wiki') {
    try {
      const wikiRes = await fetch(`https://uk.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanPrompt)}&gsrlimit=6&prop=pageimages&pithumbsize=900&format=json&origin=*`);
      if (wikiRes.ok) {
        const wData = await wikiRes.json();
        const pages = wData?.query?.pages ? Object.values(wData.query.pages) : [];
        const withImg = pages.filter(p => p.thumbnail && p.thumbnail.source);
        if (withImg.length) {
          const pick = withImg[Math.floor(Math.random() * withImg.length)];
          return pick.thumbnail.source;
        }
      }
    } catch (e) {}
  }

  return buildFastAiImageUrl(cleanPrompt, is16x9, seedOverride);
}

function preloadNextSceneInBackground() {
  const randomIdx = Math.floor(Math.random() * TOTAL_VISUAL_PRESETS);
  const preset = getVisualPresetByIndex(randomIdx);
  const url = buildFastAiImageUrl(preset.prompt, studioState.aspectRatio === '16:9', preset.seed);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    studioState.nextPreloadedUrl = url;
    studioState.nextPreloadedPrompt = preset.prompt;
    studioState.nextPreloadedTitle = preset.prompt.split(',')[0];
  };
  img.src = url;
}

window.generateImageFromPrompt = async function(customPrompt, notify = true) {
  const inputEl = document.getElementById('studioPromptInput');
  const rawInput = (customPrompt || (inputEl ? inputEl.value : studioState.imagePrompt) || '').trim();
  const randomPreset = getVisualPresetByIndex(Math.floor(Math.random() * TOTAL_VISUAL_PRESETS));
  const promptText = rawInput || randomPreset.prompt;

  if (studioState.videoUrl) {
    URL.revokeObjectURL(studioState.videoUrl);
    studioState.videoUrl = '';
    studioState.videoBlob = null;
  }

  const shortTitle = promptText.split(',')[0].slice(0, 56);
  const postPack = generateAutoDescriptionAndTags(shortTitle, promptText);

  studioState.imagePrompt = promptText;
  studioState.topic = shortTitle;
  studioState.postDescription = postPack.description;
  studioState.postTags = postPack.tags;
  studioState.text = postPack.fullPost;
  studioState.mediaType = 'image';
  studioState.isImageLoading = true;

  if (!studioState.imageUrl) {
    studioState.imageUrl = buildInstantCyberArtDataUri(studioState.topic, studioState.aspectRatio === '16:9');
  }
  renderStudio();
  renderConsole();

  const targetUrl = await resolveWebImageUrl(promptText, studioState.imageSourceMode);
  const loader = new Image();
  loader.crossOrigin = 'anonymous';
  loader.onload = () => {
    studioState.imageUrl = targetUrl;
    studioState.isImageLoading = false;
    renderStudio();
    renderConsole();
    preloadNextSceneInBackground();
  };
  loader.onerror = () => {
    studioState.imageUrl = buildInstantCyberArtDataUri(studioState.topic, studioState.aspectRatio === '16:9');
    studioState.isImageLoading = false;
    renderStudio();
    renderConsole();
  };
  loader.src = targetUrl;

  if (notify) showToast('Згенеровано нове фото + опис і теги!');
};

window.pickRandomVisualPreset = async function() {
  const randomIdx = Math.floor(Math.random() * TOTAL_VISUAL_PRESETS);
  const preset = getVisualPresetByIndex(randomIdx);
  const shortTitle = preset.prompt.split(',')[0];
  const postPack = generateAutoDescriptionAndTags(shortTitle, preset.prompt);

  if (studioState.nextPreloadedUrl && studioState.imageSourceMode === 'ai') {
    if (studioState.videoUrl) {
      URL.revokeObjectURL(studioState.videoUrl);
      studioState.videoUrl = '';
      studioState.videoBlob = null;
    }
    const pTitle = studioState.nextPreloadedTitle || shortTitle;
    const pPack = generateAutoDescriptionAndTags(pTitle, studioState.nextPreloadedPrompt);
    studioState.imageUrl = studioState.nextPreloadedUrl;
    studioState.imagePrompt = studioState.nextPreloadedPrompt;
    studioState.topic = pTitle;
    studioState.postDescription = pPack.description;
    studioState.postTags = pPack.tags;
    studioState.text = pPack.fullPost;
    studioState.mediaType = 'image';
    studioState.isImageLoading = false;
    studioState.nextPreloadedUrl = '';
    renderStudio();
    renderConsole();
    showToast('Миттєво створено нову сцену + опис і теги!');
    preloadNextSceneInBackground();
    return;
  }

  studioState.presetNumber = preset.index;
  studioState.imagePrompt = preset.prompt;
  studioState.topic = shortTitle;
  studioState.postDescription = postPack.description;
  studioState.postTags = postPack.tags;
  studioState.text = postPack.fullPost;
  await generateImageFromPrompt(preset.prompt, true);
};

window.generateStudioContent = async function(item, notify = true) {
  const selected = item || knowledgeBase[Math.floor(Math.random() * knowledgeBase.length)] || {
    topic: 'Технології майбутнього 2040',
    fact: 'Автономні системи та нейромережі відкривають нову еру цифрової творчості.'
  };

  const shortTitle = selected.topic.replace(/\s*\(.*?·\s*#\d+\)/, '').replace(/^Розмовний патерн #\d+:\s*/i, '');
  const randomStyle = VISUAL_STYLES[Math.floor(Math.random() * VISUAL_STYLES.length)];
  const randomMood = VISUAL_LIGHTING_MOODS[Math.floor(Math.random() * VISUAL_LIGHTING_MOODS.length)];
  const topTags = appState.targetTags.slice(0, 4).map(t => t.tag).join(' ') || '#LUMIS2040 #Технології #AI';

  studioState.topic = shortTitle;
  studioState.imagePrompt = `${shortTitle}, ${randomStyle}, ${randomMood}`;
  studioState.postDescription = `⚡ ${shortTitle}

${selected.fact}`;
  studioState.postTags = topTags;
  studioState.text = `${studioState.postDescription}

${studioState.postTags}`;
  await generateImageFromPrompt(studioState.imagePrompt, notify);
};

function syncStudioTextFromParts() {
  const descEl = document.getElementById('studioDescInput');
  const tagsEl = document.getElementById('studioTagsInput');
  if (descEl) studioState.postDescription = descEl.value;
  if (tagsEl) studioState.postTags = tagsEl.value;
  studioState.text = `${(studioState.postDescription || '').trim()}

${(studioState.postTags || '').trim()}`.trim();
}

// =========================================================================
// ВБУДОВАНИЙ WEB AUDIO СИНТЕЗАТОР МУЗИКИ (4 РІЗНІ ЖАНРИ + РАНДОМІЗАЦІЯ НОТ)
// =========================================================================
function createVideoSoundtrack(theme, durationSec = 10) {
  if (theme === 'silent') return null;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const audioCtx = new AudioCtx();
  const dest = audioCtx.createMediaStreamDestination();
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 64;

  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.35, audioCtx.currentTime + 0.6);
  masterGain.gain.setValueAtTime(0.35, audioCtx.currentTime + durationSec - 1.0);
  masterGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationSec);

  masterGain.connect(analyser);
  analyser.connect(dest);

  const now = audioCtx.currentTime;
  const seedShift = Math.floor(Math.random() * 5);

  const bassBanks = {
    kozak_drive: [110, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 98.0],
    deep_space: [65.41, 73.42, 82.41, 65.41, 55.0, 65.41],
    neon_pulse: [98.0, 116.54, 130.81, 146.83, 130.81, 98.0, 87.31, 98.0],
    cyber_epic: [82.41, 82.41, 98.0, 110.0, 73.42, 82.41, 110.0, 98.0]
  };
  const bassNotes = bassBanks[theme] || bassBanks.cyber_epic;

  const stepDur = durationSec / bassNotes.length;
  bassNotes.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const filt = audioCtx.createBiquadFilter();
    const g = audioCtx.createGain();

    osc.type = theme === 'deep_space' ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + i * stepDur);

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(theme === 'deep_space' ? 280 : 520, now + i * stepDur);

    g.gain.setValueAtTime(0.001, now + i * stepDur);
    g.gain.linearRampToValueAtTime(0.28, now + i * stepDur + 0.14);
    g.gain.exponentialRampToValueAtTime(0.04, now + (i + 1) * stepDur);

    osc.connect(filt);
    filt.connect(g);
    g.connect(masterGain);

    osc.start(now + i * stepDur);
    osc.stop(now + (i + 1) * stepDur + 0.05);
  });

  const scaleBanks = {
    kozak_drive: [220, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    deep_space: [261.63, 329.63, 392.0, 493.88, 587.33, 659.25],
    neon_pulse: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33],
    cyber_epic: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25]
  };
  const scale = scaleBanks[theme] || scaleBanks.cyber_epic;

  const noteInterval = theme === 'deep_space' ? 0.5 : 0.25;
  const totalNotes = Math.floor(durationSec / noteInterval);

  for (let n = 0; n < totalNotes; n++) {
    const t0 = now + n * noteInterval;
    const freq = scale[(n * 3 + seedShift + (n % 5)) % scale.length];

    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = theme === 'kozak_drive' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.16, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + noteInterval * 0.92);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(t0);
    osc.stop(t0 + noteInterval);
  }

  if (theme !== 'deep_space') {
    const beatStep = 0.5;
    const beats = Math.floor(durationSec / beatStep);
    for (let b = 0; b < beats; b++) {
      const tb = now + b * beatStep;
      const kickOsc = audioCtx.createOscillator();
      const kickGain = audioCtx.createGain();

      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(140, tb);
      kickOsc.frequency.exponentialRampToValueAtTime(36, tb + 0.18);

      kickGain.gain.setValueAtTime(0.38, tb);
      kickGain.gain.exponentialRampToValueAtTime(0.001, tb + 0.22);

      kickOsc.connect(kickGain);
      kickGain.connect(masterGain);
      kickOsc.start(tb);
      kickOsc.stop(tb + 0.24);
    }
  }

  return { audioCtx, stream: dest.stream, analyser };
}

function loadCorsImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
    setTimeout(() => resolve(null), 5000);
  });
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

window.generate10SecVideo = async function() {
  if (studioState.isRecordingVideo) return;
  studioState.isRecordingVideo = true;
  renderStudio();

  const progWrap = document.getElementById('videoProgressWrap');
  const progFill = document.getElementById('videoProgressFill');
  if (progWrap) progWrap.style.display = 'block';

  let soundEngine = null;

  try {
    const is16x9 = studioState.aspectRatio === '16:9';
    const width = is16x9 ? 854 : 480;
    const height = is16x9 ? 480 : 854;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Генеруємо 3 різні кадри для кожного відео-ролика, щоб кожне відео було унікальним з мільйонів варіантів
    const varPreset2 = getVisualPresetByIndex(Math.floor(Math.random() * TOTAL_VISUAL_PRESETS));
    const varPreset3 = getVisualPresetByIndex(Math.floor(Math.random() * TOTAL_VISUAL_PRESETS));

    const baseTopic = studioState.imagePrompt || studioState.topic || varPreset2.prompt;
    const scene2Url = buildFastAiImageUrl(`${baseTopic}, ${varPreset2.prompt.split(',').slice(1).join(',')}`, is16x9, varPreset2.seed);
    const scene3Url = buildFastAiImageUrl(`${baseTopic}, ${varPreset3.prompt.split(',').slice(1).join(',')}`, is16x9, varPreset3.seed);

    const [img1, img2, img3] = await Promise.all([
      loadCorsImage(studioState.imageUrl),
      loadCorsImage(scene2Url),
      loadCorsImage(scene3Url)
    ]);

    // Якщо опис або теги ще порожні — формуємо їх автоматично одразу під відео
    if (!studioState.postDescription || !studioState.postTags) {
      const pack = generateAutoDescriptionAndTags(studioState.topic, studioState.imagePrompt);
      studioState.postDescription = pack.description;
      studioState.postTags = pack.tags;
      studioState.text = pack.fullPost;
    }

    const rawLines = (studioState.postDescription || studioState.text || studioState.topic)
      .replace(/#[A-Za-zА-Яа-яІіЇїЄє0-9_]+/g, '')
      .split(/\n+/)
      .map(s => s.trim())
      .filter(Boolean);

    const act1Title = (studioState.topic || rawLines[0] || 'LUMIS 2040').slice(0, 52);
    const act2Fact = (rawLines[1] || rawLines[0] || 'Інтелектуальний синтез майбутнього та технологій.').slice(0, 140);
    const act3Outro = 'LUMIS 2040 // ПІДПИСУЙСЯ НА КАНАЛ';

    const motionPool = ['dynamic', 'zoom', 'pulse', 'orbit', 'kaleidoscope_pan'];
    const activeMotion = studioState.motionStyle === 'random_mix'
      ? motionPool[Math.floor(Math.random() * motionPool.length)]
      : studioState.motionStyle;

    const palettePool = [
      { primary: '#00d2ff', secondary: '#00e676' },
      { primary: '#ff2a85', secondary: '#00f0ff' },
      { primary: '#ffd700', secondary: '#00e676' },
      { primary: '#a855f7', secondary: '#38bdf8' }
    ];
    const activePalette = palettePool[Math.floor(Math.random() * palettePool.length)];

    soundEngine = createVideoSoundtrack(studioState.musicTheme, 10);
    const freqData = soundEngine ? new Uint8Array(soundEngine.analyser.frequencyBinCount) : null;

    const videoStream = canvas.captureStream(30);
    const combinedTracks = [...videoStream.getVideoTracks()];
    if (soundEngine && soundEngine.stream) {
      combinedTracks.push(...soundEngine.stream.getAudioTracks());
    }
    const mixedStream = new MediaStream(combinedTracks);

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : '');

    const recorder = mimeType
      ? new MediaRecorder(mixedStream, { mimeType, videoBitsPerSecond: 2800000 })
      : new MediaRecorder(mixedStream);

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 56,
      vy: -22 - Math.random() * 50,
      alpha: 0.35 + Math.random() * 0.65,
      hue: Math.random() > 0.4 ? activePalette.primary : activePalette.secondary
    }));

    const durationMs = 10000;
    const startTime = performance.now();
    recorder.start();

    await new Promise((resolve) => {
      function drawFrame(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const t = elapsed * 0.001;
        if (progFill) progFill.style.width = `${Math.round(progress * 100)}%`;

        let audioEnergy = 0.25 + Math.abs(Math.sin(t * 4)) * 0.2;
        if (soundEngine && freqData) {
          soundEngine.analyser.getByteFrequencyData(freqData);
          let sum = 0;
          for (let k = 0; k < 12; k++) sum += freqData[k];
          audioEnergy = Math.min(1, (sum / (12 * 255)) * 1.6);
        }

        ctx.fillStyle = '#050d16';
        ctx.fillRect(0, 0, width, height);

        // 3-актна зміна сцен (0..3.5с Кадр 1 -> 3.5..7.2с Кадр 2 -> 7.2..10с Кадр 3)
        let activeImg = img1;
        let blendAlpha = 1;
        if (progress >= 0.72 && img3 && img3.naturalWidth > 0) {
          activeImg = img3;
          blendAlpha = Math.min(1, (progress - 0.72) / 0.07);
        } else if (progress >= 0.35 && img2 && img2.naturalWidth > 0) {
          activeImg = img2;
          blendAlpha = Math.min(1, (progress - 0.35) / 0.07);
        }

        if (activeImg && activeImg.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = blendAlpha;

          let scale = 1.13 + audioEnergy * 0.05;
          let shiftX = 0;
          let shiftY = 0;
          let angle = 0;

          if (activeMotion === 'dynamic') {
            scale += Math.sin(t * 1.1) * 0.05 + progress * 0.08;
            shiftX = Math.sin(t * 0.95) * 28;
            shiftY = Math.cos(t * 0.75) * 16;
            angle = Math.sin(t * 0.6) * 0.018;
          } else if (activeMotion === 'zoom') {
            scale += progress * 0.26;
            shiftY = -progress * 20;
          } else if (activeMotion === 'pulse') {
            scale += audioEnergy * 0.12;
            shiftX = Math.sin(t * 1.6) * 15;
          } else if (activeMotion === 'orbit') {
            scale += 0.09;
            shiftX = Math.cos(progress * Math.PI * 2) * 34;
            shiftY = Math.sin(progress * Math.PI * 2) * 20;
            angle = Math.cos(progress * Math.PI * 2) * 0.024;
          } else {
            scale += 0.10 + Math.cos(t * 1.3) * 0.04;
            shiftX = Math.cos(t * 0.85) * 30;
            shiftY = Math.sin(t * 1.1) * 18;
            angle = Math.sin(t * 0.9) * 0.02;
          }

          ctx.translate(width / 2 + shiftX, height / 2 + shiftY);
          ctx.rotate(angle);

          const imgRatio = activeImg.naturalWidth / activeImg.naturalHeight;
          const canvasRatio = width / height;
          let drawW, drawH;
          if (imgRatio > canvasRatio) {
            drawH = height * scale;
            drawW = drawH * imgRatio;
          } else {
            drawW = width * scale;
            drawH = drawW / imgRatio;
          }

          ctx.drawImage(activeImg, -drawW / 2, -drawH / 2, drawW, drawH);

          const sweepX = -width * 0.8 + ((t * 0.42) % 1.8) * width * 1.4;
          const glare = ctx.createLinearGradient(sweepX - 120, -height / 2, sweepX + 120, height / 2);
          glare.addColorStop(0, 'rgba(0, 210, 255, 0)');
          glare.addColorStop(0.5, `rgba(0, 210, 255, ${0.13 + audioEnergy * 0.12})`);
          glare.addColorStop(1, 'rgba(0, 210, 255, 0)');
          ctx.fillStyle = glare;
          ctx.fillRect(-width, -height, width * 2, height * 2);

          ctx.restore();
        }

        particles.forEach(p => {
          const speedBoost = 1 + audioEnergy * 0.85;
          const px = ((p.x + p.vx * t * speedBoost) % width + width) % width;
          const py = ((p.y + p.vy * t * speedBoost) % height + height) % height;
          ctx.globalAlpha = p.alpha * (0.6 + audioEnergy * 0.4);
          ctx.fillStyle = p.hue;
          ctx.beginPath();
          ctx.arc(px, py, p.r * (0.9 + audioEnergy * 0.4), 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        const grad = ctx.createLinearGradient(0, height * 0.42, 0, height);
        grad.addColorStop(0, 'rgba(5, 13, 22, 0.05)');
        grad.addColorStop(0.65, 'rgba(5, 13, 22, 0.72)');
        grad.addColorStop(1, 'rgba(5, 13, 22, 0.94)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        const bars = 30;
        const barW = (width - 56) / bars;
        for (let b = 0; b < bars; b++) {
          let val = 0.25 + Math.abs(Math.sin(t * 7 + b * 0.4)) * 0.5;
          if (freqData && freqData[b % freqData.length] !== undefined) {
            val = Math.max(0.12, freqData[b % freqData.length] / 255);
          }
          const amp = 6 + val * 30;
          ctx.fillStyle = b % 2 === 0 ? activePalette.primary : activePalette.secondary;
          ctx.fillRect(28 + b * barW, height - 20 - amp, barW - 3, amp);
        }

        ctx.fillStyle = activePalette.primary;
        ctx.font = 'bold 14px sans-serif';
        const actLabel = progress < 0.35 ? 'АКТ I // ТЕМА' : (progress < 0.72 ? 'АКТ II // СУТЬ' : 'АКТ III // LUMIS 2040');
        ctx.fillText(`LUMIS 2040 // ${actLabel}`, 24, 34);

        if (progress < 0.35) {
          const fadeIn = Math.min(1, progress / 0.12);
          ctx.save();
          ctx.globalAlpha = fadeIn;
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 24px sans-serif';
          const lines = wrapCanvasText(ctx, act1Title, width - 52);
          lines.forEach((ln, idx) => {
            ctx.fillText(ln, 26, height - 105 + idx * 28);
          });
          ctx.restore();
        } else if (progress < 0.72) {
          const localP = (progress - 0.35) / 0.37;
          const fadeIn = Math.min(1, localP / 0.15);
          ctx.save();
          ctx.globalAlpha = fadeIn;
          ctx.fillStyle = activePalette.secondary;
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText(act1Title.slice(0, 44), 26, height - 125);

          ctx.fillStyle = '#e6f1fa';
          ctx.font = '17px sans-serif';
          const factLines = wrapCanvasText(ctx, act2Fact, width - 52);
          factLines.forEach((ln, idx) => {
            ctx.fillText(ln, 26, height - 98 + idx * 22);
          });
          ctx.restore();
        } else {
          const localP = (progress - 0.72) / 0.28;
          ctx.save();
          ctx.globalAlpha = Math.min(1, localP * 2);
          ctx.fillStyle = activePalette.primary;
          ctx.font = 'bold 22px sans-serif';
          ctx.fillText(act3Outro, 26, height - 88);
          ctx.fillStyle = '#ffffff';
          ctx.font = '15px sans-serif';
          ctx.fillText(act1Title.slice(0, 48), 26, height - 62);
          ctx.restore();
        }

        ctx.strokeStyle = activePalette.primary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(10, 10, width - 20, height - 20);

        if (elapsed < durationMs) {
          requestAnimationFrame(drawFrame);
        } else {
          recorder.stop();
        }
      }

      recorder.onstop = () => resolve();
      requestAnimationFrame(drawFrame);
    });

    if (soundEngine && soundEngine.audioCtx) {
      soundEngine.audioCtx.close().catch(() => {});
    }

    const blob = new Blob(chunks, { type: 'video/webm' });
    if (studioState.videoUrl) URL.revokeObjectURL(studioState.videoUrl);
    studioState.videoBlob = blob;
    studioState.videoUrl = URL.createObjectURL(blob);
    studioState.mediaType = 'video';
    showToast('Унікальне 10с відео з 3 сценами, музикою та тегами готове!');
  } catch (err) {
    showToast('Помилка запису відео у цьому браузері.');
  } finally {
    studioState.isRecordingVideo = false;
    renderStudio();
    renderConsole();
  }
};

window.toggleStudioSocialDrawer = function() {
  showSocialDrawerInStudio = !showSocialDrawerInStudio;
  renderStudio();
};

window.toggleSocialNetworkSelection = function(socId) {
  ensureSocialNetworksState();
  const item = appState.socialNetworks.find(s => s.id === socId);
  if (item) {
    item.enabled = !item.enabled;
    saveAppState();
    renderStudio();
    renderConsole();
  }
};

window.addCustomSocialNetwork = function(nameInputId, urlInputId) {
  ensureSocialNetworksState();
  const nameEl = document.getElementById(nameInputId);
  const urlEl = document.getElementById(urlInputId);
  const name = (nameEl ? nameEl.value : '').trim();
  let url = (urlEl ? urlEl.value : '').trim();
  if (!name) {
    showToast('Введіть назву соціальної мережі!');
    return;
  }
  if (!url) url = 'https://';
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  appState.socialNetworks.push({
    id: 'soc_' + Date.now(),
    name,
    icon: '🌐',
    url,
    enabled: true
  });
  saveAppState();
  if (nameEl) nameEl.value = '';
  if (urlEl) urlEl.value = '';
  renderStudio();
  renderConsole();
  showToast(`Соцмережу «${name}» додано та вибрано!`);
};

window.publishToSelectedSocialNetworks = async function() {
  ensureSocialNetworksState();
  syncStudioTextFromParts();
  const selected = appState.socialNetworks.filter(s => s.enabled);
  const statusEl = document.getElementById('studioSocialPublishStatus') || document.getElementById('publishStatus');

  if (!selected.length) {
    showSocialDrawerInStudio = true;
    renderStudio();
    showToast('Оберіть або додайте хоча б одну соцмережу!');
    return;
  }

  const caption = buildFinalCaption();

  // 1. Копіюємо опис + теги у буфер обміну
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(caption);
    }
  } catch (e) {}

  // 2. Зберігаємо готове фото або 10с відео на пристрій для швидкої вставки
  const mediaLabel = await triggerMediaDownload();

  // 3. Якщо обраний Telegram Канал і є збережений канал у списку — відкриваємо пряме посилання на канал
  const activeChan = appState.channels.find(c => c.id === appState.selectedChannelId) || appState.channels[0];

  selected.forEach((soc, idx) => {
    let targetUrl = soc.url;
    if (soc.id === 'soc_tg' && activeChan) {
      targetUrl = getChannelOpenUrl(activeChan.chatId);
    } else if (soc.id === 'soc_x') {
      targetUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(caption.slice(0, 270))}`;
    }
    setTimeout(() => {
      window.open(targetUrl, '_blank', 'noopener');
    }, idx * 250);
  });

  appState.publishedCount = (appState.publishedCount || 0) + selected.length;
  appState.radarReach += selected.length * (420 + Math.floor(Math.random() * 310));
  saveAppState();
  updateRadarMetricsUI();

  const namesList = selected.map(s => s.name).join(', ');
  if (statusEl) {
    statusEl.style.color = 'var(--success)';
    statusEl.textContent = `✅ Запущено публікацію у всі вибрані мережі (${namesList})! Опис і теги скопійовано в буфер${mediaLabel ? `, а ${mediaLabel} збережено` : ''}.`;
  }
  showToast(`Відкрито ${selected.length} соцмереж для миттєвої публікації!`);
};

function renderStudio() {
  const container = document.getElementById('studioContainer');
  if (!container) return;

  ensureSocialNetworksState();
  const isVideo = studioState.mediaType === 'video' && studioState.videoUrl;
  const selectedSocials = appState.socialNetworks.filter(s => s.enabled);

  // Розділяємо text на опис і теги, якщо ще не заповнені окремо
  if (!studioState.postDescription && studioState.text) {
    const parts = studioState.text.split(/\n\n(?=#)/);
    studioState.postDescription = parts[0] || studioState.text;
    studioState.postTags = parts[1] || (appState.targetTags.slice(0, 4).map(t => t.tag).join(' ') || '#LUMIS2040 #AI');
  }

  const socialCheckboxesHtml = appState.socialNetworks.map(soc => `
    <label style="display:flex; align-items:center; gap:8px; background:var(--bg-input); border:1px solid ${soc.enabled ? 'var(--accent)' : 'var(--border)'}; border-radius:9px; padding:8px 10px; cursor:pointer; font-size:13px;">
      <input type="checkbox" ${soc.enabled ? 'checked' : ''} onchange="toggleSocialNetworkSelection('${soc.id}')" style="width:16px; height:16px; accent-color:var(--accent);">
      <span>${soc.icon} ${escapeHtml(soc.name)}</span>
    </label>
  `).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Студія TURBO (1 000 000+ сцен і відео-комбінацій)</div>
        <span class="kb-tag">${isVideo ? 'Відео 10с + Музика' : 'Фото AI / Будь-яка тема'}</span>
      </div>

      <div>
        <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">
          Будь-яка тема чи запит (або залиште порожнім для випадкової з мільйонів варіацій):
        </label>
        <div style="display:flex; gap:8px;">
          <input type="text" id="studioPromptInput" value="${escapeHtml(studioState.imagePrompt)}" placeholder="Введіть будь-що: космос, авто, природа, кіберпанк, бізнес, містика..." onkeydown="if(event.key==='Enter') generateImageFromPrompt(this.value, true)">
          <button class="btn btn-primary" onclick="generateImageFromPrompt(null, true)" ${studioState.isRecordingVideo ? 'disabled' : ''}>
            Згенерувати
          </button>
        </div>
      </div>

      <div class="grid-2">
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Музика у відео</label>
          <select onchange="studioState.musicTheme = this.value;">
            <option value="cyber_epic" ${studioState.musicTheme === 'cyber_epic' ? 'selected' : ''}>🎵 Кібер-Епік (Синтезатор + Біт)</option>
            <option value="kozak_drive" ${studioState.musicTheme === 'kozak_drive' ? 'selected' : ''}>⚔️ Козацький Драйв (Епічний ритм)</option>
            <option value="neon_pulse" ${studioState.musicTheme === 'neon_pulse' ? 'selected' : ''}>⚡ Неоновий Імпульс (Драйв-синт)</option>
            <option value="deep_space" ${studioState.musicTheme === 'deep_space' ? 'selected' : ''}>🌌 Глибокий Космос (Ембієнт)</option>
            <option value="silent" ${studioState.musicTheme === 'silent' ? 'selected' : ''}>🔇 Без звуку</option>
          </select>
        </div>
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Режим анімації (3 унікальні сцени)</label>
          <select onchange="studioState.motionStyle = this.value;">
            <option value="random_mix" ${studioState.motionStyle === 'random_mix' ? 'selected' : ''}>🎲 Авто-мікс руху (мільйони комбінацій)</option>
            <option value="dynamic" ${studioState.motionStyle === 'dynamic' ? 'selected' : ''}>3D-Паралакс + Іскри + Зміна сцен</option>
            <option value="zoom" ${studioState.motionStyle === 'zoom' ? 'selected' : ''}>Плавний кіно-наїзд (Cinema Zoom)</option>
            <option value="pulse" ${studioState.motionStyle === 'pulse' ? 'selected' : ''}>Пульсація в такт басам</option>
            <option value="orbit" ${studioState.motionStyle === 'orbit' ? 'selected' : ''}>Орбітальний обліт камери</option>
          </select>
        </div>
      </div>

      <div class="grid-2">
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Формат кадру</label>
          <select onchange="studioState.aspectRatio = this.value; generateImageFromPrompt(null, true);">
            <option value="16:9" ${studioState.aspectRatio === '16:9' ? 'selected' : ''}>16:9 (Горизонтальний пост)</option>
            <option value="9:16" ${studioState.aspectRatio === '9:16' ? 'selected' : ''}>9:16 (Stories / Reels / Shorts)</option>
          </select>
        </div>
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Джерело картинок</label>
          <select onchange="studioState.imageSourceMode = this.value; generateImageFromPrompt(null, true);">
            <option value="ai" ${studioState.imageSourceMode === 'ai' ? 'selected' : ''}>AI Генерація (Мільйони світів)</option>
            <option value="wiki" ${studioState.imageSourceMode === 'wiki' ? 'selected' : ''}>Реальні фото з енциклопедії</option>
          </select>
        </div>
      </div>

      <div class="btn-row">
        <button class="btn btn-soft" onclick="pickRandomVisualPreset()" ${studioState.isRecordingVideo ? 'disabled' : ''}>
          🎲 Випадкова сцена (1M+ варіантів)
        </button>
        <button class="btn" onclick="generateStudioContent(null, true)" ${studioState.isRecordingVideo ? 'disabled' : ''}>
          📚 Тема зі знань
        </button>
        <button class="btn btn-primary" onclick="generate10SecVideo()" ${studioState.isRecordingVideo ? 'disabled' : ''}>
          ${studioState.isRecordingVideo ? '⏳ Запис сюжету (10с)...' : '🎬 Зробити відео 10с зі звуком'}
        </button>
      </div>

      <div class="progress-bar-wrap" id="videoProgressWrap" style="display:${studioState.isRecordingVideo ? 'block' : 'none'};">
        <div class="progress-bar-fill" id="videoProgressFill"></div>
      </div>

      <div class="media-stage">
        ${studioState.isImageLoading ? `<div class="img-loader-overlay">⚡ Промальовка унікальної сцени...</div>` : ''}
        ${isVideo
          ? `<video src="${studioState.videoUrl}" controls autoplay loop playsinline></video>`
          : `<img src="${studioState.imageUrl}" alt="Згенерована картинка">`
        }
      </div>

      <!-- ОПИС ТА ТЕГИ ОДРАЗУ ПІД ГЕНЕРАЦІЄЮ -->
      <div style="display:flex; flex-direction:column; gap:8px; background:rgba(15, 29, 46, 0.7); border:1px solid var(--border); border-radius:11px; padding:12px;">
        <div>
          <label style="font-size:12px; color:var(--accent); font-weight:700; display:block; margin-bottom:4px;">📝 Опис публікації (генерується автоматично під фото/відео):</label>
          <textarea id="studioDescInput" rows="3" oninput="syncStudioTextFromParts()">${escapeHtml(studioState.postDescription || '')}</textarea>
        </div>

        <div>
          <label style="font-size:12px; color:var(--accent); font-weight:700; display:block; margin-bottom:4px;">🏷 Хештеги для охоплення:</label>
          <input type="text" id="studioTagsInput" value="${escapeHtml(studioState.postTags || '')}" oninput="syncStudioTextFromParts()" placeholder="#LUMIS2040 #AIArt #Відео...">
        </div>

        <!-- КНОПКИ ПУБЛІКАЦІЇ ТА ВИБОРУ СОЦІАЛЬНИХ МЕРЕЖ ОДРАЗУ ВНИЗУ -->
        <div class="btn-row" style="margin-top:4px;">
          <button class="btn btn-primary" style="flex:2; padding:12px; font-size:14.5px;" onclick="publishToSelectedSocialNetworks()">
            🚀 Опублікувати в обрані соцмережі (${selectedSocials.length})
          </button>
          <button class="btn btn-soft" style="flex:1; padding:12px;" onclick="toggleStudioSocialDrawer()">
            🌐 Соцмережі (${selectedSocials.length}) ${showSocialDrawerInStudio ? '▲' : '▼'}
          </button>
        </div>

        ${showSocialDrawerInStudio ? `
          <div class="add-channel-drawer" style="margin-top:4px;">
            <div style="font-size:13px; font-weight:700; color:var(--accent);">Оберіть соціальні мережі для одночасної публікації:</div>
            <div class="grid-2">
              ${socialCheckboxesHtml}
            </div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">Додати свою соціальну мережу або сторінку:</div>
            <div class="grid-2">
              <input type="text" id="newSocialName" placeholder="Назва (напр. Threads, LinkedIn)">
              <input type="text" id="newSocialUrl" placeholder="Посилання (напр. https://threads.net)">
            </div>
            <button class="btn btn-primary" onclick="addCustomSocialNetwork('newSocialName', 'newSocialUrl')">
              + Додати соцмережу в список
            </button>
          </div>
        ` : ''}

        <div id="studioSocialPublishStatus" style="font-size:13px; font-weight:600; color:var(--accent);"></div>

        <div class="btn-row" style="margin-top:2px;">
          <button class="btn" style="flex:1;" onclick="document.querySelector('[data-target=\'screen-console\']').click()">
            Відкрити Пульт каналів →
          </button>
          ${isVideo ? `<a class="btn" href="${studioState.videoUrl}" download="lumis_music_10s.webm">Скачати WebM</a>` : ''}
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 8. МОДУЛЬ «3. ПУЛЬТ» — Розділені режими: Прямо в канал / Мульти-соцмережі / Через API-бота
// =========================================================================
if (!appState.publishMode) {
  appState.publishMode = 'direct_channel';
}

window.setPublishMode = function(mode) {
  appState.publishMode = mode;
  saveAppState();
  renderConsole();
};

function renderConsole() {
  const container = document.getElementById('consoleContainer');
  if (!container) return;

  ensureSocialNetworksState();
  const isVideo = studioState.mediaType === 'video' && studioState.videoBlob;
  const isDirectMode = (appState.publishMode || 'direct_channel') === 'direct_channel';
  const selectedSocials = appState.socialNetworks.filter(s => s.enabled);

  const botOptions = appState.bots.length
    ? appState.bots.map(b => `<option value="${b.id}" ${appState.selectedBotId === b.id ? 'selected' : ''}>🤖 ${escapeHtml(b.name)}</option>`).join('')
    : `<option value="">-- Оберіть або додайте бота в Профілі --</option>`;

  const channelOptions = appState.channels.length
    ? appState.channels.map(c => `<option value="${c.id}" ${appState.selectedChannelId === c.id ? 'selected' : ''}>📢 ${escapeHtml(c.title)} (${escapeHtml(c.chatId)})</option>`).join('')
    : `<option value="">-- Список каналів порожній (натисніть + Додати канал) --</option>`;

  const socialCheckboxesHtml = appState.socialNetworks.map(soc => `
    <label style="display:flex; align-items:center; gap:8px; background:var(--bg-input); border:1px solid ${soc.enabled ? 'var(--accent)' : 'var(--border)'}; border-radius:9px; padding:8px 10px; cursor:pointer; font-size:13px;">
      <input type="checkbox" ${soc.enabled ? 'checked' : ''} onchange="toggleSocialNetworkSelection('${soc.id}')" style="width:16px; height:16px; accent-color:var(--accent);">
      <span>${soc.icon} ${escapeHtml(soc.name)}</span>
    </label>
  `).join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Пульт публікації в Канали та Соцмережі</div>
        <span class="kb-tag">${isVideo ? 'Медіа: Відео 10с + Музика' : 'Медіа: Картинка AI'}</span>
      </div>

      <div>
        <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:6px;">Режим відправки інформації:</label>
        <div class="btn-row" style="width:100%;">
          <button class="btn ${isDirectMode ? 'btn-primary' : 'btn-soft'}" style="flex:1; padding:10px;" onclick="setPublishMode('direct_channel')">
            📢 Прямо в живий канал / соцмережі (без API-бота)
          </button>
          <button class="btn ${!isDirectMode ? 'btn-primary' : 'btn-soft'}" style="flex:1; padding:10px;" onclick="setPublishMode('via_bot')">
            🤖 Через API-бота (автопост)
          </button>
        </div>
      </div>

      <div>
        <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Оберіть живий канал зі списку (натисніть на стрілочку):</label>
        <div class="channel-bar">
          <select id="consoleChannelSelect" onchange="appState.selectedChannelId = this.value; saveAppState();">
            ${channelOptions}
          </select>
          <button class="btn btn-primary" onclick="toggleQuickAddChannel()">+ Додати канал</button>
        </div>
      </div>

      ${showQuickAddChannel ? `
        <div class="add-channel-drawer">
          <div style="font-size:13px; font-weight:700; color:var(--accent);">Новий живий Telegram-канал або група:</div>
          <div class="grid-2">
            <input type="text" id="quickChanTitle" placeholder="Назва каналу (напр. AI Project)">
            <input type="text" id="quickChanId" placeholder="@aiproject231 або https://t.me/aiproject231">
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" style="flex:1;" onclick="addChannelFromInputs('quickChanTitle', 'quickChanId', true)">Зберегти канал у список</button>
            <button class="btn" onclick="toggleQuickAddChannel()">Закрити</button>
          </div>
        </div>
      ` : ''}

      ${isDirectMode ? `
        <div style="background:rgba(56, 189, 248, 0.08); border:1px solid rgba(56, 189, 248, 0.3); border-radius:10px; padding:11px; font-size:12.5px; color:var(--text-main); line-height:1.45;">
          <b>Режим живого каналу та соцмереж (без API-бота):</b> токен бота не потрібен. Виберіть соцмережі нижче, і публікація одразу відкриється в усіх вибраних мережах із готовим описом, тегами та збереженим файлом.
        </div>

        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:6px;">Соціальні мережі для одночасної публікації (${selectedSocials.length} обрано):</label>
          <div class="grid-2">
            ${socialCheckboxesHtml}
          </div>
          <div class="grid-2" style="margin-top:8px;">
            <input type="text" id="consoleNewSocialName" placeholder="Нова соцмережа (напр. Threads)">
            <div style="display:flex; gap:6px;">
              <input type="text" id="consoleNewSocialUrl" placeholder="https://...">
              <button class="btn btn-soft" onclick="addCustomSocialNetwork('consoleNewSocialName', 'consoleNewSocialUrl')">+ Додати</button>
            </div>
          </div>
        </div>
      ` : `
        <div>
          <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Оберіть API-бота зі списку (для фонового автопостингу):</label>
          <div class="channel-bar">
            <select onchange="appState.selectedBotId = this.value; saveAppState();">
              ${botOptions}
            </select>
            <button class="btn btn-soft" onclick="document.querySelector('[data-target=\'screen-profile\']').click()">+ Бот</button>
          </div>
        </div>

        <div class="grid-2" style="align-items:center;">
          <div>
            <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:4px;">Інтервал автопостингу</label>
            <select onchange="appState.autoPostIntervalMin = Number(this.value); saveAppState(); syncAutoPostTimer();">
              <option value="5" ${appState.autoPostIntervalMin === 5 ? 'selected' : ''}>Кожні 5 хвилин</option>
              <option value="15" ${appState.autoPostIntervalMin === 15 ? 'selected' : ''}>Кожні 15 хвилин</option>
              <option value="30" ${appState.autoPostIntervalMin === 30 ? 'selected' : ''}>Кожні 30 хвилин</option>
              <option value="60" ${appState.autoPostIntervalMin === 60 ? 'selected' : ''}>Щогодини (60 хв)</option>
            </select>
          </div>
          <div style="padding-top:18px;">
            <button class="btn ${appState.autoPostEnabled ? 'btn-primary' : 'btn-soft'}" style="width:100%;" onclick="appState.autoPostEnabled = !appState.autoPostEnabled; saveAppState(); updateAutoPostUI(); syncAutoPostTimer(); renderConsole();">
              ${appState.autoPostEnabled ? '⚡ Автопостинг: АКТИВНИЙ' : '▶ Запустити автопостинг'}
            </button>
          </div>
        </div>
      `}

      <div style="background:var(--bg-input); border:1px solid var(--border); border-radius:10px; padding:12px;">
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">Попередній перегляд поста (опис + теги):</div>
        ${isVideo
          ? `<video src="${studioState.videoUrl}" controls playsinline style="width:100%; max-height:240px; border-radius:8px; margin-bottom:8px;"></video>`
          : (studioState.imageUrl ? `<img src="${studioState.imageUrl}" style="width:100%; max-height:240px; object-fit:cover; border-radius:8px; margin-bottom:8px;">` : '')
        }
        <div style="white-space:pre-wrap; font-size:13.5px; line-height:1.45;">${escapeHtml(studioState.text)}</div>
      </div>

      ${isDirectMode ? `
        <div class="btn-row" style="width:100%;">
          <button class="btn btn-primary" id="btnPublishDirect" onclick="publishDirectToChannel()" style="flex:1; padding:13px; font-size:14.5px;">
            📢 В живий канал Telegram
          </button>
          <button class="btn btn-primary" onclick="publishToSelectedSocialNetworks()" style="flex:1; padding:13px; font-size:14.5px;">
            🌐 В усі соцмережі (${selectedSocials.length})
          </button>
        </div>
      ` : `
        <button class="btn btn-primary" id="btnPublishNow" onclick="publishToTelegram(false)" style="width:100%; padding:13px; font-size:15px;">
          🤖 Відправити через API-бота зараз
        </button>
      `}
      <div id="publishStatus" style="font-size:13.5px; font-weight:600; color:var(--accent);"></div>
    </div>
  `;
}

window.toggleQuickAddChannel = function() {
  showQuickAddChannel = !showQuickAddChannel;
  renderConsole();
};

function normalizeChatId(raw) {
  let val = String(raw || '').trim();
  if (val.includes('t.me/')) {
    const slug = val.split('t.me/')[1].split('/')[0].split('?')[0].trim();
    if (slug && !slug.startsWith('+')) {
      return '@' + slug.replace(/^@+/, '');
    }
  }
  if (!val.startsWith('@') && !val.startsWith('-') && !/^\d+$/.test(val)) {
    return '@' + val;
  }
  return val;
}

function getChannelOpenUrl(rawChatId) {
  const val = String(rawChatId || '').trim();
  if (val.startsWith('http://') || val.startsWith('https://')) {
    return val;
  }
  if (val.includes('t.me/')) {
    return 'https://' + val.replace(/^https?:\/\//, '');
  }
  const clean = val.replace(/^@+/, '');
  if (clean && !clean.startsWith('-')) {
    return `https://t.me/${clean}`;
  }
  return 'https://t.me/';
}

function buildFinalCaption() {
  syncStudioTextFromParts();
  let caption = (studioState.text || '').trim();
  if (appState.addWalletToPost && appState.walletAddress) {
    caption += `

💎 Підтримка (${appState.walletNetwork}): ${appState.walletAddress}`;
  }
  if (caption.length > 1020) caption = caption.slice(0, 1017) + '...';
  return caption;
}

async function triggerMediaDownload() {
  const isVideo = studioState.mediaType === 'video' && studioState.videoBlob;
  if (isVideo && studioState.videoUrl) {
    const a = document.createElement('a');
    a.href = studioState.videoUrl;
    a.download = `lumis_video_10s_${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return 'відео (WebM)';
  }
  if (studioState.imageUrl) {
    try {
      const resp = await fetch(studioState.imageUrl);
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = `lumis_art_${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
      return 'зображення';
    } catch (e) {
      const a = document.createElement('a');
      a.href = studioState.imageUrl;
      a.target = '_blank';
      a.download = `lumis_art_${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return 'зображення';
    }
  }
  return null;
}

window.copyPostAndDownloadMedia = async function() {
  const statusEl = document.getElementById('publishStatus');
  const caption = buildFinalCaption();
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(caption);
    }
  } catch (e) {}
  const mediaLabel = await triggerMediaDownload();
  if (statusEl) {
    statusEl.style.color = 'var(--success)';
    statusEl.textContent = `📋 Опис і теги скопійовано в буфер${mediaLabel ? ` і ${mediaLabel} збережено на пристрій` : ''}!`;
  }
  showToast('Опис і теги скопійовано + медіа збережено!');
};

window.publishDirectToChannel = async function() {
  const statusEl = document.getElementById('publishStatus');
  const channel = appState.channels.find(c => c.id === appState.selectedChannelId) || appState.channels[0];

  if (!channel) {
    showQuickAddChannel = true;
    renderConsole();
    showToast('Додайте канал у випадаючий список вище!');
    return;
  }

  const caption = buildFinalCaption();
  const channelUrl = getChannelOpenUrl(channel.chatId);

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(caption);
    }
  } catch (e) {}

  const isVideo = studioState.mediaType === 'video' && studioState.videoBlob;
  let sharedNatively = false;

  if (navigator.share) {
    try {
      let shareFile = null;
      if (isVideo && studioState.videoBlob) {
        shareFile = new File([studioState.videoBlob], 'lumis_video_10s.webm', { type: 'video/webm' });
      } else if (studioState.imageUrl) {
        const resp = await fetch(studioState.imageUrl);
        const blob = await resp.blob();
        shareFile = new File([blob], 'lumis_art.jpg', { type: blob.type || 'image/jpeg' });
      }

      if (shareFile && navigator.canShare && navigator.canShare({ files: [shareFile] })) {
        await navigator.share({
          title: channel.title,
          text: caption,
          files: [shareFile]
        });
        sharedNatively = true;
      }
    } catch (err) {}
  }

  if (!sharedNatively) {
    const mediaLabel = await triggerMediaDownload();
    window.open(channelUrl, '_blank', 'noopener');

    if (statusEl) {
      statusEl.style.color = 'var(--success)';
      statusEl.textContent = `✅ Канал «${channel.title}» відкрито! Опис і теги вже в буфері обміну${mediaLabel ? `, а ${mediaLabel} збережено у Завантаження` : ''}.`;
    }
  } else if (statusEl) {
    statusEl.style.color = 'var(--success)';
    statusEl.textContent = `✅ Пост передано в Telegram для каналу «${channel.title}»!`;
  }

  appState.publishedCount = (appState.publishedCount || 0) + 1;
  appState.radarReach += 340 + Math.floor(Math.random() * 260);
  saveAppState();
  updateRadarMetricsUI();
  showToast(`Готово для каналу ${channel.title}!`);
};

window.publishToTelegram = async function(silent = false) {
  if (!silent && (appState.publishMode || 'direct_channel') === 'direct_channel') {
    return publishDirectToChannel();
  }

  const statusEl = document.getElementById('publishStatus');
  const pubBtn = document.getElementById('btnPublishNow');
  const bot = appState.bots.find(b => b.id === appState.selectedBotId) || appState.bots[0];
  const channel = appState.channels.find(c => c.id === appState.selectedChannelId) || appState.channels[0];

  if (!bot) {
    if (statusEl) {
      statusEl.style.color = 'var(--warning)';
      statusEl.textContent = 'Для режиму API-бота додайте токен у «4. Профіль» або перемкніться вище на «Прямо в живий канал / соцмережі».';
    }
    showToast('Додайте API-бота або оберіть режим без бота!');
    return;
  }
  if (!channel) {
    showQuickAddChannel = true;
    renderConsole();
    showToast('Додайте канал у випадаючий список вище!');
    return;
  }

  const caption = buildFinalCaption();
  const targetChatId = normalizeChatId(channel.chatId);
  if (pubBtn) pubBtn.disabled = true;
  if (statusEl) {
    statusEl.style.color = 'var(--accent)';
    statusEl.textContent = `Відправка через бота у канал ${channel.title} (${targetChatId})...`;
  }

  try {
    const isVideo = studioState.mediaType === 'video' && studioState.videoBlob;
    let data = null;

    if (isVideo) {
      const fd = new FormData();
      fd.append('chat_id', targetChatId);
      fd.append('caption', caption);
      fd.append('video', studioState.videoBlob, 'lumis_music_10s.webm');
      const res = await fetch(`https://api.telegram.org/bot${bot.token}/sendVideo`, {
        method: 'POST',
        body: fd
      });
      data = await res.json();
    } else if (studioState.imageUrl && !studioState.imageUrl.startsWith('data:')) {
      const res = await fetch(`https://api.telegram.org/bot${bot.token}/sendPhoto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: targetChatId,
          photo: studioState.imageUrl,
          caption
        })
      });
      data = await res.json();

      if (!data.ok) {
        try {
          const imgResp = await fetch(studioState.imageUrl);
          if (imgResp.ok) {
            const imgBlob = await imgResp.blob();
            const fd = new FormData();
            fd.append('chat_id', targetChatId);
            fd.append('caption', caption);
            fd.append('photo', imgBlob, 'lumis_art.jpg');
            const retryRes = await fetch(`https://api.telegram.org/bot${bot.token}/sendPhoto`, {
              method: 'POST',
              body: fd
            });
            data = await retryRes.json();
          }
        } catch (e) {}
      }
    } else {
      const resp = await fetch(studioState.imageUrl);
      const blob = await resp.blob();
      const fd = new FormData();
      fd.append('chat_id', targetChatId);
      fd.append('caption', caption);
      fd.append('photo', blob, 'lumis_card.jpg');
      const res = await fetch(`https://api.telegram.org/bot${bot.token}/sendPhoto`, {
        method: 'POST',
        body: fd
      });
      data = await res.json();
    }

    if (data && data.ok) {
      appState.publishedCount = (appState.publishedCount || 0) + 1;
      appState.radarReach += 340 + Math.floor(Math.random() * 260);
      saveAppState();
      updateRadarMetricsUI();

      if (statusEl) {
        statusEl.style.color = 'var(--success)';
        statusEl.textContent = `✅ Успішно закинуто через бота в канал «${channel.title}»!`;
      }
      if (!silent) showToast(`Опубліковано в ${channel.title}!`);
    } else {
      const errDesc = data?.description || 'Невідома помилка Telegram';
      if (statusEl) {
        statusEl.style.color = 'var(--danger)';
        statusEl.textContent = `❌ Помилка Telegram: ${errDesc} (перевірте, чи бот доданий адміністратором у канал ${targetChatId})`;
      }
    }
  } catch (e) {
    if (statusEl) {
      statusEl.style.color = 'var(--danger)';
      statusEl.textContent = '❌ Помилка мережі при з’єднанні з Telegram API.';
    }
  } finally {
    if (pubBtn) pubBtn.disabled = false;
  }
};

// =========================================================================
// 9. МОДУЛЬ «4. ПРОФІЛЬ» — Окреме керування Ботами (API) та Каналами
// =========================================================================
function renderProfile() {
  const container = document.getElementById('profileContainer');
  if (!container) return;

  const botsHtml = appState.bots.length
    ? appState.bots.map(b => `
        <div class="entity-row">
          <div class="entity-info">
            <div class="entity-name">🤖 ${escapeHtml(b.name)}</div>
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
            <div class="entity-name">📢 ${escapeHtml(c.title)}</div>
            <div class="entity-sub">${escapeHtml(c.chatId)}</div>
          </div>
          <button class="btn btn-danger" onclick="removeChannel('${c.id}')">Видалити</button>
        </div>
      `).join('')
    : `<div style="font-size:13px; color:var(--text-muted);">Поки немає жодного доданого каналу.</div>`;

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Боти Telegram (API-токени)</div>
        <span class="kb-tag">Всього: ${appState.bots.length}</span>
      </div>
      <div class="grid-2">
        <input type="text" id="newBotName" placeholder="Назва бота (напр. Kozak Poster Bot)">
        <input type="password" id="newBotToken" placeholder="API Token від @BotFather (123456:ABC...)">
      </div>
      <button class="btn btn-primary" onclick="addBot()">+ Додати бота (API)</button>
      <div class="entity-list">${botsHtml}</div>
    </div>

    <div class="card">
      <div class="card-header">
        <div class="card-title">Канали та групи для публікації</div>
        <span class="kb-tag">Всього: ${appState.channels.length}</span>
      </div>
      <div class="grid-2">
        <input type="text" id="profChanTitle" placeholder="Назва каналу">
        <input type="text" id="profChanId" placeholder="@aiproject231 або https://t.me/... або -100...">
      </div>
      <button class="btn btn-soft" onclick="addChannelFromInputs('profChanTitle', 'profChanId', false)">+ Додати канал</button>
      <div class="entity-list">${channelsHtml}</div>
    </div>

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
  appState.selectedBotId = newBot.id;
  saveAppState();

  nameEl.value = '';
  tokenEl.value = '';
  renderProfile();
  renderConsole();
  showToast(`Бота "${name}" додано та вибрано активним!`);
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

window.addChannelFromInputs = function(titleInputId, chatInputId, closeDrawer = false) {
  const titleEl = document.getElementById(titleInputId);
  const chatEl = document.getElementById(chatInputId);
  const rawChat = chatEl ? chatEl.value.trim() : '';

  if (!rawChat) {
    showToast('Вкажіть @username, посилання t.me/... або числовий ID каналу (-100...)');
    return;
  }

  const chatId = normalizeChatId(rawChat);
  const title = (titleEl && titleEl.value.trim()) ? titleEl.value.trim() : chatId;

  const newChan = { id: 'ch_' + Date.now(), title, chatId };
  appState.channels.push(newChan);
  appState.selectedChannelId = newChan.id;
  if (closeDrawer) showQuickAddChannel = false;
  saveAppState();

  if (titleEl) titleEl.value = '';
  if (chatEl) chatEl.value = '';
  renderProfile();
  renderConsole();
  showToast(`Канал "${title}" (${chatId}) додано та вибрано!`);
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
// 10. МОДУЛЬ «5. ГАМАНЕЦЬ»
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
