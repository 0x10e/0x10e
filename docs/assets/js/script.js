const DISCORD_ID = '558968680160034817';
let discordDisplayName = '0x10e';
let discordUsername = '0x10e_';
let discordSnapshot = null;
let discordLiveData = null;

document.addEventListener('DOMContentLoaded', () => {
  document.addEventListener('selectstart', (e) => e.preventDefault());
  document.addEventListener('dragstart', (e) => e.preventDefault());
  initBackgroundVideo();
  initMatrixEntryCurtain();
  initDecodeTitle();
  initCustomCursor();
  initConstellationDnaCanvas();
  initLanyardActivity();
  initButtonAudioFeedback();
  initInteractiveTerminal();
  initKonamiEasterEgg();
  initSceneParallax();
  initCardGlare();
  initCardBeat();
  initExternalLinkConfirm();
  initBottomEqualizerVisualizer();
  initVisitorCounter();
  initStoredTheme();
  initLanguageSystem();
  renderDiscordBanner();
  initTypewriterBio();
  initMusicSwitcher();
  initTabTitleTypewriter();
  initDiscordHandleCopy();
  initCustomContextMenu();
});
/* ── Visitor Counter ──────────────────────────────────────────── */
function initVisitorCounter() {
  const numEl = document.getElementById('visitorCount');
  if (!numEl) return;

  // Taban ziyaretçi sayısı
  const BASE_COUNT = 0;
  const STORAGE_KEY = '0x10e_local_visits';

  let localHits = 0;
  try {
    localHits = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
    // Her sayfaya girişte sadece kullanıcının kendi tarayıcısında ufak artış sağlar
    localHits += 1;
    localStorage.setItem(STORAGE_KEY, localHits.toString());
  } catch (_) {
    localHits = 1;
  }

  const total = BASE_COUNT + localHits;

  numEl.classList.remove('loading');
  numEl.textContent = total.toLocaleString('en-US');
}
function initBackgroundVideo() {
  const video = document.getElementById('siteBackground');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const syncPlayback = () => {
    if (reducedMotion.matches || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => { });
  };
  reducedMotion.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  syncPlayback();
}

function initMatrixEntryCurtain() {
  const curtain = document.getElementById('entryCurtain');
  if (!curtain) return;
  function enterSite() {
    if (curtain.classList.contains('fading')) return;
    // Trigger smooth curtain fade-out animation
    curtain.classList.add('fading');
    document.body.classList.remove('site-locked');
    document.body.classList.add('site-entered');

    // Remove curtain element from layout after smooth 0.8s transition
    setTimeout(() => {
      curtain.style.display = 'none';
    }, 820);

    playUiClickSound(660, 'sine', 0.08);

    // Start title decode immediately with the simultaneous illumination
    triggerDecodeAnimation();
    playLocalMusic();
  }
  curtain.addEventListener('click', enterSite);
  window.addEventListener('keydown', (e) => {
    if (!curtain.classList.contains('fading') && curtain.style.display !== 'none' && (e.key === 'Enter' || e.key === ' ')) {
      enterSite();
    }
  });
}

function initDecodeTitle() {
  const titleEl = document.getElementById('decodeTitle');
  if (!titleEl) return;
  titleEl.addEventListener('mouseenter', triggerDecodeAnimation);
}
function triggerDecodeAnimation() {
  const titleEl = document.getElementById('decodeTitle');
  if (!titleEl) return;
  const targetText = titleEl.getAttribute('data-original') || '0x10e';
  const chars = '0123456789!@#$%^&*<>~§±ΩΨ∑_';
  let iteration = 0;
  clearInterval(titleEl.decodeInterval);
  titleEl.decodeInterval = setInterval(() => {
    titleEl.innerText = targetText
      .split('')
      .map((letter, index) => {
        if (letter === ' ') return ' ';
        if (index < iteration) return targetText[index];
        return chars[Math.floor(Math.random() * chars.length)];
      })
      .join('');
    if (iteration >= targetText.length) {
      clearInterval(titleEl.decodeInterval);
      titleEl.innerText = targetText;
    }
    iteration += 1 / 3;
  }, 35);
}
function initConstellationDnaCanvas() {
  const canvas = document.getElementById('dna-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initNodes();
  });
  const mouse = { x: null, y: null, radius: 130 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });
  class Node {
    constructor(x, y, isDna = false, strand = 1, angle = 0, initialY = 0) {
      this.isDna = isDna;
      this.strand = strand;
      this.angle = angle;
      this.dnaSpeed = 0.0032;
      this.dnaAmplitude = 75;
      this.initialY = initialY;
      if (this.isDna) {
        this.y = initialY;
        const offset = Math.sin(this.angle) * this.dnaAmplitude * (this.strand === 1 ? 1 : -1);
        this.x = (width / 2) + offset;
        this.targetX = this.x;
        this.targetY = this.y;
      } else {
        this.x = x || Math.random() * width;
        this.y = y || Math.random() * height;
      }
      this.vx = 0;
      this.vy = 0;
      this.radius = this.isDna ? 2.2 : (Math.random() * 1.5 + 0.8);
    }
    update() {
      if (this.isDna) {
        this.angle += this.dnaSpeed;
        const offset = Math.sin(this.angle) * this.dnaAmplitude * (this.strand === 1 ? 1 : -1);
        this.targetX = (width / 2) + offset;
        this.targetY = this.initialY;
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.vx -= (dx / dist) * force * 3.5;
            this.vy -= (dy / dist) * force * 3.5;
          }
        }
        this.vx += (this.targetX - this.x) * 0.045;
        this.vy += (this.targetY - this.y) * 0.045;
        this.vx *= 0.88;
        this.vy *= 0.88;
        this.x += this.vx;
        this.y += this.vy;
        const m = 10;
        if (this.x < m) { this.x = m; this.vx *= -0.5; }
        else if (this.x > width - m) { this.x = width - m; this.vx *= -0.5; }
        if (this.y < m) { this.y = m; this.vy *= -0.5; }
        else if (this.y > height - m) { this.y = height - m; this.vy *= -0.5; }
      } else {
        this.wobblePhase += this.wobbleSpeed || 0.02;
        const driftX = Math.cos(this.wobblePhase) * 0.18;
        const driftY = Math.sin(this.wobblePhase) * 0.18;
        this.x += (this.vx || 0) + driftX;
        this.y += (this.vy || 0) + driftY;
        const pad = 15;
        if (this.x < -pad) this.x = width + pad;
        else if (this.x > width + pad) this.x = -pad;
        if (this.y < -pad) this.y = height + pad;
        else if (this.y > height + pad) this.y = -pad;
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            this.vx -= (dx / dist) * force * 0.8;
            this.vy -= (dy / dist) * force * 0.8;
          }
        }
        // Physical shockwave ripple push on click
        for (let r of dnaRipples) {
          const dx = this.x - r.x;
          const dy = this.y - r.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (Math.abs(dist - r.radius) < 55) {
            const push = (1 - Math.abs(dist - r.radius) / 55) * 1.45;
            this.vx += (dx / dist) * push;
            this.vy += (dy / dist) * push;
          }
        }
        this.vx += ((this.baseVx || 0.2) - this.vx) * 0.03;
        this.vy += ((this.baseVy || 0.2) - this.vy) * 0.03;
      }
    }
    draw(bassBoost = 0) {
      ctx.beginPath();
      const r = this.radius + (this.isDna ? bassBoost * 0.9 : bassBoost * 0.45);
      ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
      const a = this.isDna ? Math.min(1, 0.9 + bassBoost * 0.1) : Math.min(0.85, 0.5 + bassBoost * 0.28);
      ctx.fillStyle = this.isDna ? `rgba(255, 255, 255, ${a.toFixed(2)})` : `rgba(215, 220, 232, ${a.toFixed(2)})`;
      ctx.fill();
    }
  }
  const dnaRipples = [];
  const meteors = [];
  let nextMeteorAt = performance.now() + 5000 + Math.random() * 6000;
  let nodes = [];
  function initNodes() {
    nodes = [];
    const dnaSteps = 28;
    const stepHeight = height / dnaSteps;
    for (let i = 0; i <= dnaSteps; i++) {
      const y = i * stepHeight;
      const angle = (i / dnaSteps) * Math.PI * 5;
      nodes.push(new Node(0, y, true, 1, angle, y));
      nodes.push(new Node(0, y, true, 2, angle + Math.PI, y));
    }
    const ambientCount = Math.min(Math.floor((width * height) / 11000), 80);
    for (let i = 0; i < ambientCount; i++) {
      const amb = new Node();
      amb.baseVx = (Math.random() - 0.5) * 0.45;
      amb.baseVy = (Math.random() - 0.5) * 0.45;
      if (Math.abs(amb.baseVx) < 0.12) amb.baseVx = amb.baseVx < 0 ? -0.2 : 0.2;
      if (Math.abs(amb.baseVy) < 0.12) amb.baseVy = amb.baseVy < 0 ? -0.2 : 0.2;
      amb.vx = amb.baseVx;
      amb.vy = amb.baseVy;
      amb.wobblePhase = Math.random() * Math.PI * 2;
      amb.wobbleSpeed = 0.015 + Math.random() * 0.02;
      nodes.push(amb);
    }
  }
  initNodes();
  const CONNECTION_DIST = 115;
  const MOUSE_CONNECTION_DIST = 145;
  function render() {
    if (document.hidden) {
      requestAnimationFrame(render);
      return;
    }
    ctx.clearRect(0, 0, width, height);
    const preset = window._bgPreset || 'dna';
    if (preset === 'mist') {
      requestAnimationFrame(render);
      return;
    }

    const bass = window._bassLevel || 0;

    for (let i = 0; i < nodes.length; i++) {
      const nodeA = nodes[i];
      if (preset === 'stars' && nodeA.isDna) continue;
      nodeA.update();
      nodeA.draw(bass);
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeB = nodes[j];
        if (preset === 'stars' && nodeB.isDna) continue;
        const dx = nodeA.x - nodeB.x;
        const dy = nodeA.y - nodeB.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * (0.34 + bass * 0.24);
          ctx.beginPath();
          ctx.moveTo(nodeA.x, nodeA.y);
          ctx.lineTo(nodeB.x, nodeB.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.7, alpha).toFixed(3)})`;
          ctx.lineWidth = 1.05 + bass * 0.45;
          ctx.stroke();
        }
      }
      if (mouse.x !== null && mouse.y !== null) {
        const dx = nodeA.x - mouse.x;
        const dy = nodeA.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_CONNECTION_DIST) {
          const alpha = (1 - dist / MOUSE_CONNECTION_DIST) * 0.45;
          ctx.beginPath();
          ctx.moveTo(nodeA.x, nodeA.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    // Draw & update DNA shockwave ripples
    for (let rIdx = dnaRipples.length - 1; rIdx >= 0; rIdx--) {
      const r = dnaRipples[rIdx];
      r.radius += 7.5;
      r.alpha *= 0.94;
      if (r.alpha < 0.02 || r.radius > r.maxRadius) {
        dnaRipples.splice(rIdx, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Periodic shooting star / meteor effect (every ~10-15s)
    const now = performance.now();
    if (now >= nextMeteorAt) {
      nextMeteorAt = now + 10000 + Math.random() * 5000;
      const fromLeft = Math.random() > 0.35;
      meteors.push({
        x: fromLeft ? Math.random() * width * 0.65 : width * 0.35 + Math.random() * width * 0.65,
        y: -20,
        vx: (fromLeft ? 1 : -1) * (8 + Math.random() * 5),
        vy: 5 + Math.random() * 3.5,
        len: 75 + Math.random() * 55,
        alpha: 0.9
      });
    }
    for (let mIdx = meteors.length - 1; mIdx >= 0; mIdx--) {
      const m = meteors[mIdx];
      m.x += m.vx;
      m.y += m.vy;
      m.alpha -= 0.014;
      if (m.alpha <= 0 || m.y > height + 60 || m.x < -120 || m.x > width + 120) {
        meteors.splice(mIdx, 1);
        continue;
      }
      const mag = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / mag) * m.len;
      const ty = m.y - (m.vy / mag) * m.len;
      const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha.toFixed(2)})`);
      grad.addColorStop(0.35, `rgba(180, 235, 255, ${(m.alpha * 0.55).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    requestAnimationFrame(render);
  }
  render();

  // Click on the background to trigger a DNA ripple
  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, .unified-card, .gh-edge-handle, .gh-split-drawer, .mem-edge-handle, .mem-drawer, .mem-lightbox, .music-player-wrap, .lang-toggle-wrap, .bg-preset-btn, .confirm-modal-box, .interactive-terminal, .entry-curtain, .discord-activity-pill, #discordPill')) {
      return;
    }
    const clickX = e.clientX;
    const clickY = e.clientY;

    dnaRipples.push({
      x: clickX,
      y: clickY,
      radius: 10,
      maxRadius: 260,
      alpha: 0.45
    });
  });
}
function initLanyardActivity() {
  const statusDot = document.getElementById('userStatusDot');
  const actStateEl = document.getElementById('actState');
  let heartbeatTimer = null;
  let reconnectTimer = null;
  let socket = null;

  function applyLanyardData(data) {
    if (data?.discord_user?.id !== DISCORD_ID) return;
    actStateEl.hidden = false;
    document.getElementById('discordFallback').hidden = true;
    applyDiscordIdentity(data.discord_user);
    discordLiveData = data;
    const status = data.discord_status || 'offline';
    statusDot.className = `user-status-dot ${status}`;
    const miniStatus = document.getElementById('ucMiniStatus');
    if (miniStatus) miniStatus.className = `user-status-dot ${status}`;
    const entryStatus = document.getElementById('entryStatusDot');
    if (entryStatus) entryStatus.className = `user-status-dot ${status}`;
    const dcSubcard = document.getElementById('ucDiscordSubcard');
    if (dcSubcard) {
      dcSubcard.classList.remove('status-online', 'status-dnd', 'status-idle', 'status-offline');
      dcSubcard.classList.add(`status-${status}`);
    }

    updateDiscordPresence(data);
  }

  fetch('assets/discord/profile.json', { signal: AbortSignal.timeout(6000) })
    .then((response) => response.ok ? response.json() : null)
    .then((profile) => {
      if (profile?.user?.id !== DISCORD_ID) return;
      discordSnapshot = profile;
      applyDiscordIdentity(discordLiveData?.discord_user || profile.user);
    })
    .catch(() => { });

  fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`, { signal: AbortSignal.timeout(6000) })
    .then((response) => response.json())
    .then((result) => {
      if (!result.success || result.data?.discord_user?.id !== DISCORD_ID) return;
      applyLanyardData(result.data);
    })
    .catch(() => { });

  connectSocket();

  function connectSocket() {
    if (socket) {
      try { socket.close(); } catch (_) { }
    }
    clearInterval(heartbeatTimer);
    clearTimeout(reconnectTimer);

    try {
      socket = new WebSocket('wss://api.lanyard.rest/socket');

      socket.onopen = () => {
        // Socket opened; Hello (op: 1) packet will arrive first from Lanyard
      };

      socket.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          // op 1 = Hello (provides heartbeat_interval in ms)
          if (msg.op === 1) {
            const interval = msg.d && msg.d.heartbeat_interval ? msg.d.heartbeat_interval : 30000;
            clearInterval(heartbeatTimer);
            heartbeatTimer = setInterval(() => {
              if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ op: 3 }));
              }
            }, interval);

            // Now subscribe
            socket.send(JSON.stringify({
              op: 2,
              d: { subscribe_to_id: DISCORD_ID }
            }));
          } else if (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE') {
            applyLanyardData(msg.d);
          }
        } catch (parseErr) {
          console.warn('Lanyard socket message parse error:', parseErr);
        }
      };

      socket.onclose = () => {
        clearInterval(heartbeatTimer);
        reconnectTimer = setTimeout(connectSocket, 5000);
      };

      socket.onerror = () => {
        try { socket.close(); } catch (_) { }
      };
    } catch (err) {
      console.warn('Lanyard socket connection skipped:', err);
      reconnectTimer = setTimeout(connectSocket, 10000);
    }
  }

}
function extractDominantColor(imgUrl, callback) {
  const img = new Image();
  img.crossOrigin = 'Anonymous';
  img.src = imgUrl;
  img.onload = () => {
    try {
      const c = document.createElement('canvas');
      const ctx = c.getContext('2d');
      c.width = 12;
      c.height = 12;
      ctx.drawImage(img, 0, 0, 12, 12);
      const data = ctx.getImageData(0, 0, 12, 12).data;
      let r = 0, g = 0, b = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        const br = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (br > 35 && br < 225) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
      }
      if (count > 0) {
        callback({
          r: Math.round(r / count),
          g: Math.round(g / count),
          b: Math.round(b / count)
        });
      } else {
        callback({ r: 56, g: 189, b: 248 });
      }
    } catch (e) {
      callback({ r: 88, g: 101, b: 242 });
    }
  };
  img.onerror = () => {
    callback({ r: 88, g: 101, b: 242 });
  };
}
const SITE_THEMES = ['matrix', 'bloodmoon', 'synthwave', 'ocean', 'gold'];

function applySiteTheme(mode) {
  document.body.classList.remove(...SITE_THEMES.map((name) => `theme-${name}`));
  if (SITE_THEMES.includes(mode)) document.body.classList.add(`theme-${mode}`);
}

function initInteractiveTerminal() {
  const toggleBtn = document.getElementById('terminalToggleBtn');
  const terminalCard = document.getElementById('terminalCard');
  const termClose = document.getElementById('termClose');
  const termBody = document.getElementById('terminalBody');
  const termInput = document.getElementById('termInput');
  if (!toggleBtn || !terminalCard) return;
  function toggleTerminal(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    terminalCard.classList.toggle('hidden');
    if (!terminalCard.classList.contains('hidden') && termInput) {
      setTimeout(() => termInput.focus(), 150);
    }
  }
  toggleBtn.addEventListener('click', toggleTerminal);
  if (termClose) {
    termClose.addEventListener('click', (e) => {
      e.stopPropagation();
      terminalCard.classList.add('hidden');
    });
  }
  const commands = {
    help: () => {
      const lang = typeof currentLang !== 'undefined' ? currentLang : 'tr';
      return [...I18N[lang].commandsHelp];
    },
    theme: (args) => {
      const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
      const input = (args[0] || '').toLowerCase();
      const list = `${SITE_THEMES.join(', ')}, void`;
      if (!input) {
        return isEn
          ? [`Available themes: ${list}`, 'Usage: theme <name>  (e.g.: theme matrix)']
          : [`Mevcut temalar: ${list}`, 'Kullanım: theme <isim>  (Örn: theme matrix)'];
      }
      const mode = { crimson: 'bloodmoon', violet: 'synthwave', default: 'void', reset: 'void' }[input] || input;
      if (mode !== 'void' && !SITE_THEMES.includes(mode)) {
        return [isEn ? `Unknown theme: '${input}'. Valid: ${list}` : `Bilinmeyen tema: '${input}'. Geçerli olanlar: ${list}`];
      }
      applySiteTheme(mode);
      try {
        if (mode === 'void') localStorage.removeItem('0x10e_theme');
        else localStorage.setItem('0x10e_theme', mode);
      } catch (_) { }
      return [isEn ? `[OK] Theme set to "${mode}".` : `[OK] Tema "${mode}" olarak ayarlandı.`];
    },
    lang: (args) => {
      const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
      const target = (args[0] || '').toLowerCase();
      if (!target) {
        return isEn ? [
          `Current Language: ${currentLang.toUpperCase()}`,
          'Usage: lang <en|tr>  (e.g.: lang tr)'
        ] : [
          `Geçerli Dil: ${currentLang.toUpperCase()}`,
          'Kullanım: lang <en|tr>  (Örn: lang en)'
        ];
      }
      if (target === 'tr' || target === 'turkish' || target === 'turkce') {
        applyLanguage('tr');
        return ['[OK] Dil Türkçe (TR) olarak ayarlandı.'];
      } else if (target === 'en' || target === 'english' || target === 'eng') {
        applyLanguage('en');
        return ['[OK] Language switched to English (EN).'];
      } else {
        return isEn ? [
          `Invalid language code: '${target}'. Supported: 'en', 'tr'`,
          'Usage: lang en  or  lang tr'
        ] : [
          `Geçersiz dil kodu: '${target}'. Desteklenenler: 'tr', 'en'`,
          'Kullanım: lang tr  veya  lang en'
        ];
      }
    },
    whoami: () => [discordDisplayName, `Discord: @${discordUsername} (${DISCORD_ID})`],
    ls: () => ['about.txt    skills.json    socials.lnk    projects.md    constellation.map'],
    dir: () => ['about.txt    skills.json    socials.lnk    projects.md    constellation.map'],
    stars: () => {
      const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
      return [
        isEn ? 'Constellation Projects:' : 'Takımyıldızı Projeleri:',
        '  [1] GitHub: https://github.com/0x10e/0x10e',
        '  [2] Discord Profile: ID 558968680160034817',
        '  [3] guns.lol: https://guns.lol/3fes',
        '  [4] YouTube: https://www.youtube.com/@Efes57'
      ];
    },
    cat: (args) => {
      const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
      const file = args[0] ? args[0].toLowerCase() : '';
      if (!file) return [isEn ? 'Error: Specify a filename. Example: cat about.txt' : 'Hata: Bir dosya adı belirtin. Örnek: cat about.txt'];
      if (file === 'about.txt') {
        const lang = typeof currentLang !== 'undefined' ? currentLang : 'tr';
        return I18N[lang].catAbout;
      }
      if (file === 'socials.lnk') {
        return [
          isEn ? 'Social Links & Profiles:' : 'Bağlantılar & Profiller:',
          '  - Discord: https://discord.com/users/558968680160034817',
                    '  - guns.lol: https://guns.lol/3fes',
          '  - YouTube: https://www.youtube.com/@Efes57',
          '  - GitHub: https://github.com/0x10e'
        ];
      }
      if (file === 'skills.json') {
        const lang = typeof currentLang !== 'undefined' ? currentLang : 'tr';
        return [I18N[lang].catSkills];
      }
      if (file === 'projects.md' || file === 'constellation.map') {
        return isEn ? [
          '# Projects & Constellations',
          '- 0x10e/0x10e (Personal Hub)',
          '- Discord / YouTube',
        ] : [
          '# Projeler & Yıldızlar',
          '- 0x10e/0x10e (Kişisel Alan)',
          '- Discord / YouTube',
        ];
      }
      return [isEn ? `cat: ${file}: No such file found.` : `cat: ${file}: Böyle bir dosya bulunamadı.`];
    },
    skills: () => {
      const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
      return [
        isEn ? 'Technical Skills:' : 'Yetenekler:',
        '  > JavaScript · HTML · CSS',
      ];
    },
    clear: () => {
      termBody.innerHTML = '';
      return [];
    },
    repo: () => {
      window.open('https://github.com/0x10e/0x10e', '_blank', 'noopener,noreferrer');
      const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
      return [isEn ? 'Opening GitHub repository in a new tab...' : 'GitHub deposu yeni sekmede açılıyor...'];
    },
    date: () => [new Date().toString()],
    music: (args) => {
      const audio = document.getElementById('localMusic');
      const isTr = currentLang === 'tr';
      if (!audio.hasAttribute('src')) return [isTr ? 'Henüz müzik eklenmedi.' : 'No tracks have been added.'];
      if (['pause', 'stop'].includes((args[0] || '').toLowerCase())) audio.pause();
      else playLocalMusic();
      return [document.getElementById('mpTrackName').textContent + ' · ' + document.querySelector('.mp-track-artist').textContent];
    },
    copy: (args) => {
      const isEn = typeof currentLang !== 'undefined' && currentLang === 'en';
      const what = (args[0] || '').toLowerCase();
      if (what === 'discord' || !what) {
        copyDiscordHandle();
        return [isEn ? `[OK] Copied @${discordUsername}.` : `[OK] @${discordUsername} panoya kopyalandı.`];
      }
      return [isEn ? 'Usage: copy discord' : 'Kullanım: copy discord'];
    },
    exit: () => {
      terminalCard.classList.add('hidden');
      return [];
    }
  };
  if (termInput) {
    const cmdHistory = [];
    let histIdx = -1;
    termInput.addEventListener('keydown', (e) => {
      // Mekanik klavye tıklama sesi (BackSpace, Enter veya normal tuşlarda)
      if (!e.ctrlKey && !e.altKey && !e.metaKey && e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt') {
        playMechanicalKeySound(e.key);
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdHistory.length === 0) return;
        histIdx = histIdx === -1 ? cmdHistory.length - 1 : Math.max(0, histIdx - 1);
        termInput.value = cmdHistory[histIdx];
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (histIdx === -1) return;
        histIdx += 1;
        if (histIdx >= cmdHistory.length) {
          histIdx = -1;
          termInput.value = '';
        } else {
          termInput.value = cmdHistory[histIdx];
        }
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const val = termInput.value.trim().toLowerCase();
        if (!val) return;
        const match = Object.keys(commands).find((c) => c.startsWith(val));
        if (match) termInput.value = match;
        return;
      }

      if (e.key === 'Enter') {
        const raw = termInput.value.trim();
        termInput.value = '';
        histIdx = -1;
        if (!raw) return;
        cmdHistory.push(raw);
        appendLine(`${discordDisplayName}@root:~$ ${raw}`, 'cmd');
        const parts = raw.split(' ');
        const cmd = parts[0].toLowerCase();
        const args = parts.slice(1);
        if (commands[cmd]) {
          const lines = commands[cmd](args);
          lines.forEach(l => appendLine(l, 'output'));
        } else {
          const lang = typeof currentLang !== 'undefined' ? currentLang : 'tr';
          appendLine(I18N[lang].terminal.notFound.replace('{cmd}', cmd), 'error');
        }
        termBody.scrollTop = termBody.scrollHeight;
      }
    });
  }
  function appendLine(text, type = 'output') {
    const div = document.createElement('div');
    div.className = `term-line ${type}`;
    div.textContent = text;
    termBody.appendChild(div);
  }
}
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}
function playUiClickSound() {
  // UI click & hover sounds disabled
}

/* ⌨️ Mekanik Klavye (Mechanical Keyboard Switch) Ses Simülatörü */
let lastKeySoundTime = 0;
function playMechanicalKeySound(key = '') {
  try {
    const now = performance.now();
    // Flood koruması (tuşa basılı tutunca aşırı gürültüyü engeller)
    if (now - lastKeySoundTime < 35) return;
    lastKeySoundTime = now;

    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Tuşa göre hafif akustik frekans çeşitliliği (doğal click/thock)
    const isEnter = key === 'Enter';
    const isSpace = key === ' ';
    const isBackspace = key === 'Backspace';

    let baseFreq = 480;
    if (isEnter) baseFreq = 340;
    else if (isSpace) baseFreq = 310;
    else if (isBackspace) baseFreq = 420;
    else baseFreq = 460 + Math.random() * 80;

    // 1. Switch Click (Tık - keskin yüksek klik)
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(baseFreq * 2.8, t);
    clickOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.1, t + 0.012);
    clickGain.gain.setValueAtTime(0.035, t);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(t);
    clickOsc.stop(t + 0.02);

    // 2. Switch Bottom-out / Housing Thock (Tok vuruntu)
    const thockOsc = ctx.createOscillator();
    const thockGain = ctx.createGain();
    thockOsc.type = 'sine';
    thockOsc.frequency.setValueAtTime(baseFreq, t + 0.004);
    thockOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, t + 0.045);
    thockGain.gain.setValueAtTime(0.04, t + 0.004);
    thockGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    thockOsc.connect(thockGain);
    thockGain.connect(ctx.destination);
    thockOsc.start(t + 0.004);
    thockOsc.stop(t + 0.055);
  } catch (_) { }
}
function initButtonAudioFeedback() {
  // UI click & hover audio feedback disabled
}
function initKonamiEasterEgg() {
  const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let position = 0;
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    const expected = konamiSequence[position].toLowerCase();
    if (key === expected) {
      position++;
      if (position === konamiSequence.length) {
        triggerConfetti();
        position = 0;
      }
    } else {
      position = 0;
    }
  });
  function triggerConfetti() {
    playUiClickSound(880, 'sine', 0.2);
    for (let i = 0; i < 65; i++) {
      const el = document.createElement('div');
      el.style.position = 'fixed';
      el.style.zIndex = '999999';
      el.style.width = `${Math.random() * 8 + 4}px`;
      el.style.height = `${Math.random() * 8 + 4}px`;
      el.style.backgroundColor = ['#5865F2', '#ffd700', '#ff0000', '#00ff66', '#38bdf8', '#ffffff'][Math.floor(Math.random() * 6)];
      el.style.top = '-10px';
      el.style.left = `${Math.random() * 100}vw`;
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      el.style.pointerEvents = 'none';
      el.style.opacity = '1';
      el.style.transition = 'transform 2.5s cubic-bezier(0.25, 1, 0.5, 1), opacity 2.5s ease';
      document.body.appendChild(el);
      requestAnimationFrame(() => {
        const destX = (Math.random() - 0.5) * 350;
        const destY = window.innerHeight + 50;
        el.style.transform = `translate(${destX}px, ${destY}px) rotate(${Math.random() * 720}deg)`;
        el.style.opacity = '0';
      });
      setTimeout(() => el.remove(), 2600);
    }
  }
}
let isMusicPlaying = false;

// Alttaki dalga: çalan sesin frekanslarını tema renginde, yuvarlak çubuklarla çizer.
function initBottomEqualizerVisualizer() {
  const canvas = document.getElementById('bottomVisualizerCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const height = 64, step = 9, barWidth = 5;
  let width = 0, levels = [], bins = null, color = '255, 255, 255', frame = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    levels = new Array(Math.ceil(width / step)).fill(0);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(now) {
    requestAnimationFrame(draw);
    if (document.hidden) return;
    if (frame++ % 30 === 0) color = getComputedStyle(document.body).getPropertyValue('--theme-rgb').trim() || '255, 255, 255';

    const analyser = window._musicAnalyser;
    if (analyser && isMusicPlaying) {
      bins = bins || new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(bins);
    }
    const rawBass = isMusicPlaying && bins ? (bins[1] + bins[2] + bins[3] + bins[4]) / 1020 : 0;
    window._bassLevel = (window._bassLevel || 0) + (rawBass * 0.45 - (window._bassLevel || 0)) * 0.22;

    ctx.clearRect(0, 0, width, height);
    const fill = ctx.createLinearGradient(0, height, 0, 0);
    fill.addColorStop(0, `rgba(${color}, 0.15)`);
    fill.addColorStop(1, `rgba(${color}, 0.95)`);
    ctx.fillStyle = fill;
    ctx.shadowColor = `rgba(${color}, 0.8)`;
    ctx.shadowBlur = isMusicPlaying ? 8 : 0;
    ctx.beginPath();
    const half = (levels.length - 1) / 2;
    levels.forEach((level, i) => {
      // İki kenardan ortaya: bas uçlarda, tiz oynatıcının arkasında.
      const edge = 1 - Math.abs(i - half) / half;
      let target = 0.03 + 0.03 * Math.sin(now * 0.0015 + i * 0.25);
      if (isMusicPlaying && bins) target = Math.max(target, Math.pow(bins[1 + Math.floor(edge * 70)] / 255, 2.2));
      levels[i] += (target - level) * (target > level ? 0.45 : 0.12);
      const barHeight = Math.max(3, levels[i] * (height - 10));
      ctx.roundRect(i * step, height - barHeight, barWidth, barHeight, [barWidth / 2, barWidth / 2, 0, 0]);
    });
    ctx.fill();
  }
  requestAnimationFrame(draw);
}

function playLocalMusic() {
  const audio = document.getElementById('localMusic');
  if (audio.hasAttribute('src')) audio.play().catch(() => { });
}

function toggleBackgroundMusic() {
  const audio = document.getElementById('localMusic');
  if (audio.paused) playLocalMusic();
  else audio.pause();
}

function updateMusicLabels() {
  const audio = document.getElementById('localMusic');
  const isTr = currentLang === 'tr';
  const isMuted = audio.muted || audio.volume === 0;
  document.getElementById('musicPrev').setAttribute('aria-label', isTr ? 'Önceki parça' : 'Previous track');
  document.getElementById('musicNext').setAttribute('aria-label', isTr ? 'Sonraki parça' : 'Next track');
  document.getElementById('musicListBtn').setAttribute('aria-label', isTr ? 'Parça listesi' : 'Track list');
  document.getElementById('musicPlay').setAttribute('aria-label', isMusicPlaying ? (isTr ? 'Duraklat' : 'Pause') : (isTr ? 'Oynat' : 'Play'));
  document.getElementById('musicMute').setAttribute('aria-label', isMuted ? (isTr ? 'Sesi aç' : 'Unmute') : (isTr ? 'Sesi kapat' : 'Mute'));
  document.getElementById('musicSeek').setAttribute('aria-label', isTr ? 'Parçada ilerle' : 'Seek in track');
  document.getElementById('musicVolume').setAttribute('aria-label', isTr ? 'Ses seviyesi' : 'Volume');
}

function initMusicControls(audio) {
  const player = document.getElementById('musicPlayerWrap');
  const seek = document.getElementById('musicSeek');
  const volume = document.getElementById('musicVolume');
  const time = document.getElementById('musicTime');
  const play = document.getElementById('musicPlay');

  function formatTime(value) {
    const seconds = Math.floor(value);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function updateTimeline() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const elapsed = Math.min(duration, audio.currentTime);
    seek.disabled = duration === 0 || Boolean(audio.error);
    seek.max = duration || 1;
    seek.value = elapsed;
    seek.style.setProperty('--music-fill', `${duration ? elapsed / duration * 100 : 0}%`);
    const label = `${formatTime(elapsed)} / ${formatTime(duration)}`;
    seek.setAttribute('aria-valuetext', label);
    time.textContent = label;
  }

  function updatePlayback() {
    isMusicPlaying = !audio.paused && !audio.ended && !audio.error;
    play.disabled = Boolean(audio.error);
    player.classList.toggle('is-playing', isMusicPlaying);
    updateMusicLabels();
  }

  function updateVolume() {
    const value = audio.muted ? 0 : Math.round(audio.volume * 100);
    volume.value = value;
    volume.style.setProperty('--music-fill', `${value}%`);
    player.classList.toggle('is-muted', value === 0);
    updateMusicLabels();
  }

  play.addEventListener('click', toggleBackgroundMusic);
  document.getElementById('musicMute').addEventListener('click', () => {
    if (audio.volume === 0) {
      audio.volume = 0.35;
      audio.muted = false;
    } else audio.muted = !audio.muted;
  });
  seek.addEventListener('input', () => { audio.currentTime = seek.valueAsNumber; });
  volume.addEventListener('input', () => {
    audio.volume = volume.valueAsNumber / 100;
    audio.muted = false;
  });
  for (const event of ['timeupdate', 'loadedmetadata', 'durationchange', 'error']) audio.addEventListener(event, updateTimeline);
  for (const event of ['playing', 'pause', 'ended', 'error']) audio.addEventListener(event, updatePlayback);
  audio.addEventListener('volumechange', updateVolume);
  updateTimeline();
  updateVolume();
}

// Listedeki ilk parça her girişte çalar ve bitince başa döner.
function initTrackList(audio, tracks) {
  const list = document.getElementById('musicList');
  const listButton = document.getElementById('musicListBtn');
  let current = 0;

  function load(index, autoplay) {
    current = (index + tracks.length) % tracks.length;
    document.getElementById('mpTrackName').textContent = tracks[current].title;
    document.querySelector('.mp-track-artist').textContent = tracks[current].artist || '';
    audio.src = 'assets/audio/' + encodeURIComponent(tracks[current].file);
    [...list.children].forEach((item, i) => item.setAttribute('aria-current', String(i === current)));
    if (autoplay) playLocalMusic();
  }

  function showList(open) {
    list.hidden = !open;
    listButton.setAttribute('aria-expanded', String(open));
  }

  list.replaceChildren(...tracks.map((track, i) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = track.title;
    item.addEventListener('click', () => { load(i, true); showList(false); });
    return item;
  }));
  listButton.addEventListener('click', () => showList(list.hidden));
  document.getElementById('mpTrackName').addEventListener('click', () => showList(list.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showList(false); });
  document.getElementById('musicPrev').addEventListener('click', () => load(current - 1, true));
  document.getElementById('musicNext').addEventListener('click', () => load(current + 1, true));
  audio.addEventListener('ended', () => load(current === 0 ? 0 : current + 1, true));
  load(current, false);
}

async function initMusicSwitcher() {
  const audio = document.getElementById('localMusic');
  try {
    const response = await fetch('assets/audio/tracks.json', { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return;
    const catalog = await response.json();
    if (!Array.isArray(catalog)) return;
    const tracks = [...new Map(catalog.filter((track) => typeof track?.title === 'string' && track.title.trim() &&
      typeof track.file === 'string' && /^[^/\\?#]+\.(mp3|m4a|ogg|wav)$/i.test(track.file))
      .map((track) => [track.file, track])).values()];
    if (!tracks.length) return;
    audio.volume = 0.35;
    initMusicControls(audio);
    initTrackList(audio, tracks);
    document.getElementById('musicPlayerWrap').hidden = false;
    document.querySelector('[data-ctx="toggle-music"]').hidden = false;
    if (document.body.classList.contains('site-entered')) playLocalMusic();
  } catch (_) { }
}

function initCustomCursor() {
  const navDockEl = document.querySelector('.horizontal-nav');
  const navButtons = navDockEl ? Array.from(navDockEl.querySelectorAll('.icon-nav-btn')) : [];
  let hoveredNavBtn = null;

  function findNavButtonAt(x, y) {
    if (!navDockEl) return null;
    const dockRect = navDockEl.getBoundingClientRect();
    if (x < dockRect.left || x > dockRect.right || y < dockRect.top || y > dockRect.bottom) return null;
    let closest = null;
    let closestDist = Infinity;
    for (const btn of navButtons) {
      const r = btn.getBoundingClientRect();
      if (x >= r.left && x <= r.right) return btn;
      const cx = r.left + r.width / 2;
      const d = Math.abs(x - cx);
      if (d < closestDist) { closestDist = d; closest = btn; }
    }
    return closest;
  }

  function updateNavHover(x, y) {
    const btn = findNavButtonAt(x, y);
    if (btn === hoveredNavBtn) return;
    if (hoveredNavBtn) hoveredNavBtn.classList.remove('is-hover');
    hoveredNavBtn = btn;
    if (btn) {
      btn.classList.add('is-hover');
      document.body.classList.add('cursor-hover');
    } else if (!document.querySelector('a:hover, button:hover, .discord-activity-pill:hover, #decodeTitle:hover')) {
      document.body.classList.remove('cursor-hover');
    }
  }

  if (navDockEl) {
    window.addEventListener('mousemove', (e) => updateNavHover(e.clientX, e.clientY), { passive: true });
    document.addEventListener('mouseleave', () => updateNavHover(-1, -1));
    navDockEl.addEventListener('click', (e) => {
      if (e.target.closest('.icon-nav-btn')) return;
      const btn = findNavButtonAt(e.clientX, e.clientY);
      if (btn) btn.click();
    });
  }

  window.addEventListener('click', (e) => {
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
}

function initSceneParallax() {
  const backdrop = document.querySelector('.background-backdrop');
  if (!backdrop) return;
  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  window.addEventListener('pointermove', (e) => {
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;
    targetX = normX * 7;
    targetY = normY * 7;
  }, { passive: true });
  window.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });
  function animate() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    backdrop.style.transform = `translate3d(${(-currentX * 0.55).toFixed(2)}px, ${(-currentY * 0.55).toFixed(2)}px, 0)`;
    requestAnimationFrame(animate);
  }
  animate();
}
function initCardGlare() {
  const card = document.getElementById('unifiedCard');
  const glare = document.getElementById('ucGlare');
  if (!card || !glare) return;

  // Kart fareye göre eğilir ve ona doğru kayar; üzerindeyken etki güçlenir.
  // --mx/--my (-0.5…0.5) kartın içindeki katmanları da oynatır.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    const over = card.contains(event.target);
    const power = over ? 1.5 : 1;
    card.style.transform = `perspective(900px) translate3d(${(x * 26).toFixed(1)}px, ${(y * 20).toFixed(1)}px, 0) rotateX(${(-y * 14 * power).toFixed(2)}deg) rotateY(${(x * 18 * power).toFixed(2)}deg)`;
    card.style.setProperty('--mx', x.toFixed(3));
    card.style.setProperty('--my', y.toFixed(3));
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    card.style.transform = '';
    card.style.removeProperty('--mx');
    card.style.removeProperty('--my');
  });

  // Tıklanan noktadan halka yayılır.
  card.addEventListener('pointerdown', (event) => {
    if (reducedMotion.matches) return;
    const rect = card.getBoundingClientRect();
    const zoom = card.currentCSSZoom || 1;
    const wave = document.createElement('span');
    wave.className = 'card-wave';
    wave.style.left = `${(event.clientX - rect.left) / zoom}px`;
    wave.style.top = `${(event.clientY - rect.top) / zoom}px`;
    wave.addEventListener('animationend', () => wave.remove());
    card.appendChild(wave);
  });
  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    const zoom = card.currentCSSZoom || 1;
    card.style.setProperty('--px', `${(event.clientX - rect.left) / zoom}px`);
    card.style.setProperty('--py', `${(event.clientY - rect.top) / zoom}px`);
    glare.style.setProperty('--glare-tx', `${(event.clientX - rect.left) / zoom}px`);
    glare.style.setProperty('--glare-ty', `${(event.clientY - rect.top) / zoom}px`);
  }, { passive: true });
}

// Kart, çalan şarkının bas sesine göre parlar (--beat: 0–1).
function initCardBeat() {
  const card = document.getElementById('unifiedCard');
  const audio = document.getElementById('localMusic');
  if (!card || !audio || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let analyser = null, bins = null, average = 0, level = 0, frame = 0;

  async function connect() {
    if (analyser) return true;
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') await ctx.resume().catch(() => { });
    // Askıdaki bir bağlama yönlendirmek müziği susturur; yalnızca çalışırken bağlan.
    if (ctx.state !== 'running' || analyser) return Boolean(analyser);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.6;
    bins = new Uint8Array(analyser.frequencyBinCount);
    ctx.createMediaElementSource(audio).connect(analyser);
    window._musicAnalyser = analyser;
    analyser.connect(ctx.destination);
    return true;
  }

  function draw() {
    let target = 0;
    if (!audio.paused) {
      analyser.getByteFrequencyData(bins);
      const bass = (bins[1] + bins[2] + bins[3] + bins[4]) / 1020;
      average += (bass - average) * 0.04;
      target = Math.min(1, Math.max(0, (bass - average) * 4 + bass * 0.25));
    }
    level += (target - level) * (target > level ? 0.5 : 0.12);
    card.style.setProperty('--beat', level.toFixed(3));
    frame = !audio.paused || level > 0.005 ? requestAnimationFrame(draw) : 0;
  }

  audio.addEventListener('playing', async () => {
    if (await connect() && !frame) draw();
  });
}

function initExternalLinkConfirm() {
  const modal = document.getElementById('redirectModal');
  const targetUrlEl = document.getElementById('confirmTargetUrl');
  const targetHostEl = document.getElementById('confirmTargetHost');
  const proceedBtn = document.getElementById('confirmProceedBtn');
  const cancelBtn = document.getElementById('confirmCancelBtn');
  if (!modal || !targetUrlEl || !proceedBtn || !cancelBtn) return;

  let pendingHref = '';

  // Intercept all external link clicks explicitly
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="http://"], a[href^="https://"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (href) {
      e.preventDefault();
      e.stopPropagation();

      // Trigger dynamic spring pulse on the clicked icon button
      link.classList.remove('btn-clicked');
      void link.offsetWidth;
      link.classList.add('btn-clicked');
      setTimeout(() => link.classList.remove('btn-clicked'), 480);

      pendingHref = href;
      targetUrlEl.textContent = href;
      try {
        const urlObj = new URL(href);
        if (targetHostEl) targetHostEl.textContent = urlObj.hostname.replace('www.', '');
      } catch (_) {
        if (targetHostEl) targetHostEl.textContent = 'external';
      }
      modal.classList.remove('hidden');
    }
  }, true);

  proceedBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (pendingHref) {
      window.open(pendingHref, '_blank', 'noopener,noreferrer');
      pendingHref = '';
    }
    modal.classList.add('hidden');
  });

  cancelBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    pendingHref = '';
    modal.classList.add('hidden');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      pendingHref = '';
      modal.classList.add('hidden');
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        pendingHref = '';
        modal.classList.add('hidden');
      } else if (e.key === 'Enter') {
        if (pendingHref) {
          window.open(pendingHref, '_blank', 'noopener,noreferrer');
          pendingHref = '';
        }
        modal.classList.add('hidden');
      }
    }
  });
}

/* ── Bilingual System (TR / EN Language Engine) ────────────────────────────── */
const I18N = {
  tr: {
    visitorLabel: 'bu tarayıcıda',
    navTitles: {
      discordMain: 'Discord Profili',
      gunslol: 'guns.lol/3fes',
      youtube: 'YouTube: @Efes57',
      github: 'GitHub',
      terminal: 'Terminali Aç / Kapat',
      discordBackup: 'Discord (Yedek Profil)',
      langToggle: 'Dili Değiştir / Switch to English'
    },
    terminal: {
      hint: "yardım için 'help'",
      placeholder: 'komut yaz...',
      welcome2: "İpucu: 'help' yazarak mevcut komutları görebilirsiniz.",
      notFound: "Komut bulunamadı: '{cmd}'. Yardım için 'help' yazın."
    },
    commandsHelp: [
      'Kullanılabilir Komutlar:',
      '  whoami       - Profil kimliği ve bio',
      '  ls / dir     - Dizindeki dosyaları listele',
      '  cat [dosya]  - Dosya içeriğini oku (örn: cat about.txt)',
      '  stars        - Takımyıldızı projelerini listele',
      '  skills       - Yazılım & teknik yetenekler',
      '  theme [mod]  - Siber temayı değiştir (matrix, bloodmoon, synthwave, ocean, gold, void)',
      '  clear        - Terminal ekranını temizle',
      '  lang [dil]   - Dili değiştir (en / tr)',
      '  repo         - GitHub kaynak koduna git',
      '  date         - Sistem tarih ve saati',
      '  exit         - Terminali kapat'
    ],
    catAbout: [
      '0x10e resmi kişisel sayfası.',
      'Etkileşimli terminal, dinamik Lanyard Discord durumu ve DNA parçacık ağı.'
    ],
    catSkills: '{ "site": ["HTML", "CSS", "JavaScript", "GitHub Pages"] }',
    confirmCancel: 'iptal',
    confirmProceed: 'devam et ↗'
  },
  en: {
    visitorLabel: 'this browser',
    navTitles: {
      discordMain: 'Discord Profile',
      gunslol: 'guns.lol/3fes',
      youtube: 'YouTube: @Efes57',
      github: 'GitHub Profile',
      terminal: 'Toggle Terminal Interface',
      discordBackup: 'Discord (Backup Profile)',
      langToggle: 'Switch Language / Türkçe yap'
    },
    terminal: {
      hint: "type 'help' for commands",
      placeholder: 'type a command...',
      welcome2: "Tip: Type 'help' to see available commands.",
      notFound: "Command not found: '{cmd}'. Type 'help' for available commands."
    },
    commandsHelp: [
      'Available Commands:',
      '  whoami       - Profile identity and bio',
      '  ls / dir     - List files in current directory',
      '  cat [file]   - Display file contents (e.g. cat about.txt)',
      '  stars        - List constellation projects',
      '  skills       - Software engineering skills',
      '  theme [mode] - Switch cyber theme (matrix, bloodmoon, synthwave, ocean, gold, void)',
      '  clear        - Clear terminal screen',
      '  lang [code]  - Switch language (en / tr)',
      '  repo         - Open GitHub repository',
      '  date         - System date and time',
      '  exit         - Close terminal interface'
    ],
    catAbout: [
      '0x10e official personal website.',
      'Interactive terminal, real-time Lanyard Discord status, and DNA particle network.'
    ],
    catSkills: '{ "site": ["HTML", "CSS", "JavaScript", "GitHub Pages"] }',
    confirmCancel: 'cancel',
    confirmProceed: 'continue ↗'
  }
};

let currentLang = 'en';

function applyLanguage(lang) {
  currentLang = lang;
  try {
    localStorage.setItem('0x10e_lang', lang);
  } catch (_) { }

  document.documentElement.lang = lang;

  // 2. Entry curtain text
  const entryPrompt = document.querySelector('.entry-prompt');
  if (entryPrompt) {
    entryPrompt.textContent = discordDisplayName;
  }

  // 3. Visitor counter label
  const visitorLabel = document.querySelector('.visitor-counter-label');
  if (visitorLabel) {
    visitorLabel.textContent = I18N[lang].visitorLabel;
  }

  // 4. Nav buttons, Discord & Music player tooltips
  const isTr = lang === 'tr';
  const discordBtns = document.querySelectorAll('.btn-discord');
  if (discordBtns[0]) discordBtns[0].title = I18N[lang].navTitles.discordMain;
  if (discordBtns[1]) discordBtns[1].title = I18N[lang].navTitles.discordBackup;
  const btnGithub = document.querySelector('.btn-github');
  if (btnGithub) btnGithub.title = I18N[lang].navTitles.github;
  const btnTerminal = document.getElementById('terminalToggleBtn');
  if (btnTerminal) btnTerminal.title = I18N[lang].navTitles.terminal;

  const handleEl = document.getElementById('ucHandle');
  if (handleEl) handleEl.title = isTr ? 'Kopyalamak için tıkla' : 'Click to copy';

  const langToggleBtn = document.getElementById('langToggleBtn');
  if (langToggleBtn) {
    langToggleBtn.title = I18N[lang].navTitles.langToggle;
    langToggleBtn.setAttribute('aria-label', I18N[lang].navTitles.langToggle);
    langToggleBtn.querySelectorAll('.lang-opt').forEach((opt) => {
      opt.classList.toggle('active', opt.getAttribute('data-lang-opt') === lang);
    });
  }

  document.getElementById('discordFallback').textContent = isTr ? 'Discord profilini aç' : 'Open Discord profile';
  updateMusicLabels();
  document.querySelector('.entry-hint').textContent = isTr ? '• GİRİŞ İÇİN TIKLA •' : '• CLICK TO ENTER •';

  // 5. Terminal header, hint, welcome lines & placeholder
  const termTitle = document.querySelector('.terminal-title');
  if (termTitle) termTitle.textContent = `${discordDisplayName}@system:~ (bash)`;
  const termHint = document.querySelector('.terminal-hint');
  if (termHint) termHint.textContent = I18N[lang].terminal.hint;
  const termWelcome1 = document.getElementById('termWelcome1');
  if (termWelcome1) termWelcome1.textContent = `${discordDisplayName} Interactive Shell v1.2.0`;
  const termWelcome2 = document.getElementById('termWelcome2');
  if (termWelcome2) termWelcome2.textContent = I18N[lang].terminal.welcome2;
  const termInput = document.getElementById('termInput');
  if (termInput) termInput.placeholder = I18N[lang].terminal.placeholder;

  if (discordLiveData) updateDiscordPresence(discordLiveData);

  // 7. Redirect modal buttons
  const confirmCancel = document.getElementById('confirmCancelBtn');
  if (confirmCancel) confirmCancel.textContent = I18N[lang].confirmCancel;
  const confirmProceed = document.getElementById('confirmProceedBtn');
  if (confirmProceed) confirmProceed.textContent = I18N[lang].confirmProceed;

  const ctxMap = isTr ? {
    ctxCopyDiscord: 'Discord Kopyala',
    ctxToggleMusic: 'Müziği Durdur / Başlat',
    ctxToggleTerminal: 'Terminal',
  } : {
    ctxCopyDiscord: 'Copy Discord',
    ctxToggleMusic: 'Play / Pause Music',
    ctxToggleTerminal: 'Terminal',
  };
  Object.entries(ctxMap).forEach(([id, txt]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  });

  // 10. Re-render typewriter phrases for new language
  if (typeof restartTypewriterBio === 'function') {
    restartTypewriterBio();
  }
}

function initLanguageSystem() {
  // Öncelik Sırası: Kayıtlı tercih (localStorage) → Tarayıcı dili (navigator.language) → Varsayılan (EN)
  try { currentLang = localStorage.getItem('0x10e_lang') === 'en' ? 'en' : 'tr'; }
  catch (_) { currentLang = 'tr'; }
  document.getElementById('langToggleBtn').addEventListener('click', () => applyLanguage(currentLang === 'tr' ? 'en' : 'tr'));
  applyLanguage(currentLang);
}

/* ── Stored Theme Initializer ── */
function initStoredTheme() {
  try {
    const saved = localStorage.getItem('0x10e_theme');
    if (SITE_THEMES.includes(saved)) {
      applySiteTheme(saved);
    }
  } catch (_) { }
}

/* ── Typewriter Bio ─────────────────────────────────────────── */
let restartTypewriterBio = null;

function initTypewriterBio() {
  const el = document.getElementById('twText');
  if (!el) return;

  const phrasesMap = {
    tr: [
      'Kişisel profil',
      'Discord & Otomasyon',
      'JavaScript & Web',
      'GitHub & Discord'
    ],
    en: [
      'Kişisel profil',
      'Discord & Otomasyon',
      'JavaScript & Web',
      'GitHub & Discord'
    ]
  };

  function getPhrases() {
    const lang = (typeof currentLang !== 'undefined' && phrasesMap[currentLang]) ? currentLang : 'tr';
    return phrasesMap[lang];
  }

  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let pauseTimer = null;

  restartTypewriterBio = () => {
    clearTimeout(pauseTimer);
    phraseIdx = 0;
    charIdx = 0;
    isDeleting = false;
    el.textContent = '';
    tick();
  };

  function tick() {
    const list = getPhrases();
    const current = list[phraseIdx % list.length];
    if (isDeleting) {
      charIdx--;
      el.textContent = current.slice(0, charIdx);
      if (charIdx <= 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % list.length;
        pauseTimer = setTimeout(tick, 420);
        return;
      }
      pauseTimer = setTimeout(tick, 42);
    } else {
      charIdx++;
      el.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        isDeleting = true;
        pauseTimer = setTimeout(tick, 1800);
        return;
      }
      pauseTimer = setTimeout(tick, 78);
    }
  }

  // Start after site enter animation
  const startDelay = document.body.classList.contains('site-entered') ? 500 : 1800;
  setTimeout(tick, startDelay);
}

/* ── Cursor Trail ───────────────────────────────────────────── */
function initCursorTrail() {
  // Trail color follows Spotify accent or defaults to white
  let trailColor = 'rgba(255, 255, 255, 0.6)';
  let lastX = -999, lastY = -999;
  let frameCount = 0;

  // Trail color follows active THEME, then Spotify, then defaults to white
  function getTrailColor() {
    const body = document.body;
    if (body.classList.contains('theme-matrix')) return 'rgba(34, 197, 94, 0.75)';
    if (body.classList.contains('theme-bloodmoon')) return 'rgba(220, 38, 38, 0.75)';
    if (body.classList.contains('theme-synthwave')) return 'rgba(168, 85, 247, 0.75)';
    if (body.classList.contains('theme-ocean')) return 'rgba(56, 189, 248, 0.75)';
    if (body.classList.contains('theme-gold')) return 'rgba(250, 204, 21, 0.75)';
    return 'rgba(255, 255, 255, 0.5)';
  }

  window.addEventListener('mousemove', (e) => {
    frameCount++;
    // Spawn a trail dot every 4 frames for lightweight performance
    if (frameCount % 4 !== 0) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 6) return; // skip if barely moved

    lastX = e.clientX;
    lastY = e.clientY;

    trailColor = getTrailColor();

    const dot = document.createElement('div');
    dot.className = 'cursor-trail-dot';
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
    dot.style.background = trailColor;
    dot.style.boxShadow = `0 0 6px ${trailColor}`;
    // Vary size slightly based on speed
    const speedScale = Math.min(1.8, 0.6 + dist * 0.04);
    dot.style.width = `${Math.round(5 * speedScale)}px`;
    dot.style.height = `${Math.round(5 * speedScale)}px`;
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 560);
  }, { passive: true });
}

function discordCdnImage(folder, hash, size) {
  if (typeof hash !== 'string' || !/^(a_)?[0-9a-f]{32}$/i.test(hash)) return '';
  const ext = hash.startsWith('a_') ? 'gif' : 'png';
  return `https://cdn.discordapp.com/${folder}/${DISCORD_ID}/${hash}.${ext}?size=${size}`;
}

function cachedDiscordImage(imageName) {
  return /^profile-(avatar|banner)-(a_)?[a-f0-9]{32}\.(png|gif)$/i.test(imageName)
    ? `assets/discord/${imageName}`
    : '';
}

function renderDiscordBanner(bannerHash) {
  const mainBanner = document.getElementById('pillBannerSlice');
  const cached = cachedDiscordImage(discordSnapshot?.bannerImage);
  const live = discordCdnImage('banners', bannerHash, 1024);
  const bannerUrl = cached && (!live || bannerHash === discordSnapshot.user.banner)
    ? cached
    : live || mainBanner.dataset.banner;
  const image = bannerUrl ? `url("${bannerUrl}")` : '';
  mainBanner.style.backgroundImage = image ? `linear-gradient(#08090d63, #08090d9e), ${image}` : '';
  mainBanner.classList.toggle('has-banner', Boolean(image));
}

function discordPresenceLabel(status) {
  const labels = currentLang === 'tr'
    ? { online: 'Çevrimiçi', idle: 'Boşta', dnd: 'Rahatsız Etmeyin', offline: 'Çevrimdışı' }
    : { online: 'Online', idle: 'Idle', dnd: 'Do Not Disturb', offline: 'Offline' };
  return labels[status] || labels.offline;
}

function getDiscordActivity(data) {
  const activities = data.activities?.filter((activity) => activity.id !== 'spotify:1') || [];
  const custom = activities.find((activity) => activity.type === 4 && (activity.state || activity.emoji));
  const active = activities.find((activity) => activity.type !== 4 && activity.name);
  return { active, custom };
}

function updateDiscordPresence(data) {
  const status = data.discord_status || 'offline';
  const state = document.getElementById('actState');
  state.dataset.status = status;
  state.textContent = discordPresenceLabel(status);

  const { active, custom } = getDiscordActivity(data);
  const detail = document.getElementById('discordActivity');
  const song = data.listening_to_spotify && data.spotify
    ? `Spotify · ${data.spotify.song} — ${data.spotify.artist}` : '';
  const activity = active ? [active.name, active.details].filter(Boolean).join(' · ') : song;
  const text = [custom?.state, activity].filter(Boolean).join(' · ');
  const emoji = custom?.emoji;
  const emojiSlot = document.getElementById('discordActivityEmoji');
  const emojiId = /^[0-9]{17,20}$/.test(emoji?.id) ? emoji.id : '';
  const emojiName = typeof emoji?.name === 'string' ? emoji.name : '';
  if (emojiId) {
    const src = `https://cdn.discordapp.com/emojis/${emojiId}.webp?size=32${emoji.animated ? '&animated=true' : ''}`;
    if (emojiSlot.firstElementChild?.src !== src) {
      const image = document.createElement('img');
      image.src = src;
      image.alt = emojiName;
      emojiSlot.replaceChildren(image);
    }
  } else {
    emojiSlot.textContent = emojiName;
  }
  emojiSlot.hidden = !emojiId && !emojiName;
  document.getElementById('discordActivityText').textContent = text;
  detail.hidden = !text && emojiSlot.hidden;
}

function applyDiscordIdentity(user) {
  const snapshot = discordSnapshot?.user;
  const liveAvatar = discordCdnImage('avatars', user.avatar, 256);
  const cached = cachedDiscordImage(discordSnapshot?.avatarImage);
  const avatar = cached && (!liveAvatar || user.avatar === snapshot.avatar) ? cached : liveAvatar;
  if (avatar) {
    for (const id of ['discordAvatar', 'ucMiniAvatar', 'entryAvatar']) {
      document.getElementById(id).src = avatar;
    }
  }

  discordUsername = user.username || discordUsername;
  discordDisplayName = user.global_name || user.display_name || discordUsername;
  document.getElementById('pillUsername').textContent = discordDisplayName;
  document.getElementById('ucHandle').textContent = `@${discordUsername}`;
  document.querySelector('.entry-prompt').textContent = discordDisplayName;
  const title = document.getElementById('decodeTitle');
  if (title.dataset.original !== discordDisplayName) {
    title.dataset.original = discordDisplayName;
    title.setAttribute('aria-label', discordDisplayName);
    title.textContent = discordDisplayName;
  }
  document.querySelector('.terminal-title').textContent = `${discordDisplayName}@system:~ (bash)`;
  document.getElementById('termWelcome1').textContent = `${discordDisplayName} Interactive Shell v1.2.0`;
  renderDiscordBanner(user.banner);
}

let copyToastTimer = null;
function showCopyToast(msg) {
  const toast = document.getElementById('copyToast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(copyToastTimer);
  copyToastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function copyDiscordHandle() {
  const handleEl = document.getElementById('ucHandle');
  const raw = (handleEl ? handleEl.textContent : discordUsername).replace(/^@/, '').trim();
  const isTr = typeof currentLang === 'undefined' || currentLang === 'tr';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(raw).catch(() => { });
  }
  showCopyToast(isTr ? `Kopyalandı: ${raw} ✓` : `Copied: ${raw} ✓`);
  playUiClickSound(760, 'sine', 0.05);
}

function initDiscordHandleCopy() {
  const handleEl = document.getElementById('ucHandle');
  if (!handleEl) return;
  handleEl.title = (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'Click to copy' : 'Kopyalamak için tıkla';
  handleEl.addEventListener('click', (e) => {
    e.stopPropagation();
    copyDiscordHandle();
  });
}

/* ── Animated Browser Tab Title (Type / Erase Effect) ─────────── */
function initTabTitleTypewriter() {
  let fullTitle = discordDisplayName;
  let idx = fullTitle.length;
  let deleting = true;

  setInterval(() => {
    if (fullTitle !== discordDisplayName) {
      fullTitle = discordDisplayName;
      idx = fullTitle.length;
      deleting = true;
      document.title = fullTitle;
      return;
    }
    if (deleting) {
      idx--;
      if (idx <= 1) {
        idx = 1;
        deleting = false;
      }
    } else {
      idx++;
      if (idx >= fullTitle.length) {
        idx = fullTitle.length;
        deleting = true;
      }
    }
    document.title = fullTitle.slice(0, idx);
  }, 340);
}


/* ── Custom Glassmorphic Right-Click Context Menu ─────────────── */
function initCustomContextMenu() {
  const menu = document.getElementById('customCtxMenu');
  if (!menu) return;

  function hideMenu() {
    if (!menu.classList.contains('hidden')) {
      menu.classList.add('hidden');
      menu.setAttribute('aria-hidden', 'true');
    }
  }

  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (document.body.classList.contains('site-locked')) return;

    menu.classList.remove('hidden');
    menu.setAttribute('aria-hidden', 'false');

    const mw = menu.offsetWidth || 220;
    const mh = menu.offsetHeight || 260;
    const x = Math.min(e.clientX, window.innerWidth - mw - 12);
    const y = Math.min(e.clientY, window.innerHeight - mh - 12);
    menu.style.left = `${Math.max(10, x)}px`;
    menu.style.top = `${Math.max(10, y)}px`;
    playUiClickSound(660, 'sine', 0.035);
  });

  menu.addEventListener('click', (e) => {
    const item = e.target.closest('.ctx-item');
    if (!item) return;
    e.stopPropagation();
    const action = item.getAttribute('data-ctx');
    hideMenu();

    if (action === 'copy-discord') {
      copyDiscordHandle();
    } else if (action === 'toggle-music') {
      toggleBackgroundMusic();
    } else if (action === 'toggle-terminal') {
      const termBtn = document.getElementById('terminalToggleBtn');
      if (termBtn) termBtn.click();
    }
  });

  menu.addEventListener('mouseleave', () => {
    setTimeout(() => {
      if (!menu.matches(':hover')) hideMenu();
    }, 160);
  });

  window.addEventListener('pointermove', (e) => {
    if (menu.classList.contains('hidden')) return;
    const r = menu.getBoundingClientRect();
    const pad = 42;
    if (
      e.clientX < r.left - pad ||
      e.clientX > r.right + pad ||
      e.clientY < r.top - pad ||
      e.clientY > r.bottom + pad
    ) {
      hideMenu();
    }
  }, { passive: true });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#customCtxMenu')) hideMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideMenu();
  });
  window.addEventListener('resize', hideMenu);
}
