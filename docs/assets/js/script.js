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
  initCardThrow();
  initPlayerDock();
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
// Arka plan her açılışta rastgele; sağ tık menüsünden de değiştirilir.
const BACKGROUNDS = ['bg-3d', 'anarky'];

function initBackgroundVideo() {
  const video = document.getElementById('siteBackground');
  const symbol = document.getElementById('anarkyBackground');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let chosen = null;
  const syncPlayback = () => {
    if (chosen === 'anarky' || reducedMotion.matches || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => { });
  };
  window.setBackground = (name) => {
    chosen = name;
    try { localStorage.setItem('0x10e_bg', name); } catch (_) { }
    const isSymbol = name === 'anarky';
    video.toggleAttribute('hidden', isSymbol);
    symbol.toggleAttribute('hidden', !isSymbol);
    video.dataset.src = isSymbol ? '' : `assets/img/${name}.mp4`;
    video.removeAttribute('src');
    if (!isSymbol) video.poster = `assets/img/${name}.jpg`;
    video.load();
    syncPlayback();
  };
  window.nextBackground = () => window.setBackground(BACKGROUNDS[(BACKGROUNDS.indexOf(chosen) + 1) % BACKGROUNDS.length]);
  let last = null;
  try { last = localStorage.getItem('0x10e_bg'); } catch (_) { }
  const choices = BACKGROUNDS.filter((name) => name !== last);
  window.setBackground(choices[Math.floor(Math.random() * choices.length)]);
  reducedMotion.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  initBeatSpin(symbol, reducedMotion);
}

// Dönen A hiç dur-kalk yapmaz: tek yöne akar, bass ile yumuşakça hızlanıp yavaşlar.
// Hız arttıkça arkasında hareket izi (motion blur) belirir; müzik durunca düz konuma oturur.
function initBeatSpin(symbol, reducedMotion) {
  const letter = symbol.querySelector('.anarky-letter');
  const audio = document.getElementById('localMusic');
  const ghosts = Array.from({ length: 10 }, () => {
    const ghost = letter.cloneNode();
    ghost.setAttribute('class', 'anarky-ghost');
    ghost.setAttribute('opacity', '0');
    letter.before(ghost);
    return ghost;
  });
  let angle = 0, velocity = 0, before = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    // Süreye göre hesaplanır: kare atlasa da dönüş hızı değişmez.
    const dt = Math.min(0.05, Math.max(0, (now - before) / 1000));
    before = now;
    if (symbol.hasAttribute('hidden') || document.hidden || reducedMotion.matches) return;
    const playing = audio && !audio.paused;
    const target = playing ? 30 + Math.pow(window._beat || 0, 1.5) * 330 : 0; // derece/saniye
    velocity += (target - velocity) * (1 - Math.exp(-dt * (target > velocity ? 5 : 1.8)));
    angle = (angle + velocity * dt) % 360;
    if (!playing && velocity < 40) angle += ((angle > 180 ? 360 : 0) - angle) * (1 - Math.exp(-dt * 2.5));
    const speed = velocity * dt;
    letter.setAttribute('transform', `rotate(${angle.toFixed(2)})`);
    ghosts.forEach((ghost, i) => {
      ghost.setAttribute('transform', `rotate(${(angle - speed * (i + 1) * 0.4).toFixed(2)})`);
      ghost.setAttribute('opacity', (Math.min(0.4, Math.max(0, speed - 1) / 10) * (1 - i / ghosts.length)).toFixed(3));
    });
  }
  requestAnimationFrame(tick);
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

  // Ana iskeletin şekli ve yeri her açılışta değişir; bir öncekiyle aynısı gelmez.
  const shapes = ['dikey', 'yatay', 'capraz', 'yanlar'];
  let lastShape = null;
  try { lastShape = localStorage.getItem('0x10e_shape'); } catch (_) { }
  const choices = shapes.filter((name) => name !== lastShape);
  const baseShape = choices[Math.floor(Math.random() * choices.length)];
  let shape = baseShape;
  try { localStorage.setItem('0x10e_shape', shape); } catch (_) { }
  canvas.dataset.shape = shape;
  const place = Math.random(), flip = Math.random() < 0.5;
  let starTurn = 0;
  let swell = 0; // bas zarfının yumuşatılmış hali (0–1)

  // u (0–1) noktasında iskeletin omurgası ve ona dik yön.
  function spine(u, side) {
    if (shape === 'yatay') {
      return { x: u * width, y: height * (flip ? 0.12 + place * 0.1 : 0.78 + place * 0.1), nx: 0, ny: 1 };
    }
    if (shape === 'capraz') {
      const length = Math.hypot(width, height);
      return { x: u * width, y: (flip ? 1 - u : u) * height, nx: (flip ? 1 : -1) * height / length, ny: width / length };
    }
    if (shape === 'yildiz') {
      // Beş köşeli yıldız: yavaşça döner, vuruşta büyür.
      const outer = Math.min(width, height) * (0.46 + swell * 0.04);
      const edge = Math.min(9, Math.floor(u * 10)), t = u * 10 - edge;
      const corner = (i) => {
        const angle = starTurn - Math.PI / 2 + i * Math.PI / 5, radius = outer * (i % 2 ? 0.45 : 1);
        return [Math.cos(angle) * radius, Math.sin(angle) * radius];
      };
      const [ax, ay] = corner(edge), [bx, by] = corner(edge + 1);
      const length = Math.hypot(bx - ax, by - ay) || 1;
      return { x: width / 2 + ax + (bx - ax) * t, y: height / 2 + ay + (by - ay) * t, nx: -(by - ay) / length, ny: (bx - ax) / length };
    }
    let at = 0.18 + place * 0.64;
    if (shape === 'dikey' && flip) at = 0.5;
    if (shape === 'yanlar') at = side ? 0.9 : 0.1;
    return { x: width * at, y: u * height, nx: 1, ny: 0 };
  }
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });
  class Node {
    constructor(x, y, isDna = false, strand = 1, angle = 0, u = 0, side = 0) {
      this.isDna = isDna;
      this.strand = strand;
      this.angle = angle;
      this.dnaSpeed = 0.0032;
      this.dnaAmplitude = 75;
      this.u = u;
      this.side = side;
      if (this.isDna) {
        this.aim();
        this.x = this.targetX;
        this.y = this.targetY;
      } else {
        this.x = x || Math.random() * width;
        this.y = y || Math.random() * height;
      }
      this.vx = 0;
      this.vy = 0;
      this.radius = this.isDna ? 2.2 : (Math.random() * 1.5 + 0.8);
    }
    aim() {
      const base = spine(this.u, this.side);
      const amplitude = this.dnaAmplitude * ({ yanlar: 0.7, yildiz: 0.24 }[shape] || 1) * (1 + swell * 0.55);
      const offset = Math.sin(this.angle) * amplitude * (this.strand === 1 ? 1 : -1);
      this.targetX = base.x + base.nx * offset;
      this.targetY = base.y + base.ny * offset;
    }
    update() {
      if (this.isDna) {
        this.angle += this.dnaSpeed + swell * 0.012;
        this.aim();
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
        // Sıkı yay: hedefi gecikmeden izler, titremez.
        this.vx += (this.targetX - this.x) * 0.1;
        this.vy += (this.targetY - this.y) * 0.1;
        this.vx *= 0.76;
        this.vy *= 0.76;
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
  let nodes = [];
  function initNodes() {
    nodes = [];
    // Omurga uzunluğuna göre yaklaşık 32 px'te bir basamak.
    let length = height;
    if (shape === 'yatay') length = width;
    else if (shape === 'capraz') length = Math.hypot(width, height);
    else if (shape === 'yildiz') length = Math.min(width, height) * 3.2;
    const steps = Math.max(16, Math.min(shape === 'yildiz' ? 100 : 56, Math.round(length / (shape === 'yildiz' ? 22 : 32))));
    const turns = shape === 'yildiz' ? 10 : Math.max(2, Math.round(steps / 11));
    for (let side = 0; side < (shape === 'yanlar' ? 2 : 1); side++) {
      for (let i = 0; i < (shape === 'yildiz' ? steps : steps + 1); i++) {
        const u = i / steps;
        const angle = u * Math.PI * 2 * turns + side * Math.PI / 2;
        nodes.push(new Node(0, 0, true, 1, angle, u, side));
        nodes.push(new Node(0, 0, true, 2, angle + Math.PI, u, side));
      }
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
  // İplikler boyunca ışıklı çizgi ve üzerinde dolaşan parlama.
  function drawGlow(now) {
    const strands = new Map();
    for (const node of nodes) {
      if (!node.isDna) continue;
      const key = `${node.side}-${node.strand}`;
      if (!strands.has(key)) strands.set(key, []);
      strands.get(key).push(node);
    }
    ctx.save();
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 8 + swell * 22;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.28 + swell * 0.5).toFixed(3)})`;
    ctx.lineWidth = 1.2 + swell * 1.6;
    ctx.fillStyle = '#fff';
    for (const strand of strands.values()) {
      ctx.beginPath();
      strand.forEach((node, i) => ctx[i ? 'lineTo' : 'moveTo'](node.x, node.y));
      if (shape === 'yildiz') ctx.closePath();
      ctx.stroke();
      const head = Math.floor(now / 45) % strand.length;
      for (let tail = 0; tail < 5; tail++) {
        const node = strand[(head - tail + strand.length) % strand.length];
        ctx.beginPath();
        ctx.arc(node.x, node.y, (3.6 - tail * 0.6) * (1 + swell), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // "Dalga" stili: üst üste akan çizgiler, basla yükselir.
  function drawWaves(now) {
    ctx.save();
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 6 + swell * 18;
    for (let line = 0; line < 9; line++) {
      const base = height * (0.5 + (line - 4) * 0.085);
      const rise = 18 + swell * 90 * (1 - Math.abs(line - 4) / 6);
      ctx.beginPath();
      for (let x = 0; x <= width + 12; x += 12) {
        const y = base + Math.sin(x * 0.008 + now * 0.0011 + line * 0.7) * rise + Math.sin(x * 0.021 - now * 0.0017 + line) * rise * 0.35;
        ctx[x ? 'lineTo' : 'moveTo'](x, y);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.1 + swell * 0.35 + (line === 4 ? 0.2 : 0)).toFixed(3)})`;
      ctx.lineWidth = 1 + swell * 1.4;
      ctx.stroke();
    }
    ctx.restore();
    cutOutVideoStar();
  }

  // Arka plan videosundaki yıldızın silueti dalgalardan oyulur; yıldız önde görünür.
  // Parlak hatlar sınır sayılır, kenardan ulaşılamayan her yer yıldızın içidir.
  const MASK_W = 240, MASK_H = 135;
  const maskSource = document.createElement('canvas'), mask = document.createElement('canvas');
  maskSource.width = mask.width = MASK_W;
  maskSource.height = mask.height = MASK_H;
  const maskReader = maskSource.getContext('2d', { willReadFrequently: true }), maskWriter = mask.getContext('2d');
  const cells = new Uint8Array(MASK_W * MASK_H), queue = new Int32Array(MASK_W * MASK_H);
  function cutOutVideoStar() {
    const video = document.getElementById('siteBackground');
    if (!video || video.readyState < 2 || !video.dataset.src.includes('bg-3d')) return;
    maskReader.drawImage(video, 0, 0, MASK_W, MASK_H);
    const pixels = maskReader.getImageData(0, 0, MASK_W, MASK_H);
    const data = pixels.data;
    cells.fill(0);
    for (let i = 0; i < cells.length; i++) {
      if (data[i * 4] < 150) continue;
      // Hattaki küçük boşluklar kapansın diye bir piksel kalınlaştırılır.
      for (const j of [i, i - 1, i + 1, i - MASK_W, i + MASK_W]) if (j >= 0 && j < cells.length) cells[j] = 1;
    }
    let head = 0, tail = 0;
    const visit = (i) => { if (!cells[i]) { cells[i] = 2; queue[tail++] = i; } };
    for (let x = 0; x < MASK_W; x++) { visit(x); visit((MASK_H - 1) * MASK_W + x); }
    for (let y = 0; y < MASK_H; y++) { visit(y * MASK_W); visit(y * MASK_W + MASK_W - 1); }
    while (head < tail) {
      const i = queue[head++], x = i % MASK_W;
      if (x > 0) visit(i - 1);
      if (x < MASK_W - 1) visit(i + 1);
      if (i >= MASK_W) visit(i - MASK_W);
      if (i < cells.length - MASK_W) visit(i + MASK_W);
    }
    for (let i = 0; i < cells.length; i++) data[i * 4 + 3] = cells[i] === 2 ? 0 : 255;
    maskWriter.putImageData(pixels, 0, 0);
    // Videonun object-fit: cover yerleşimiyle aynı hizada çizilir.
    const scale = Math.max(width / video.videoWidth, height / video.videoHeight);
    const w = video.videoWidth * scale, h = video.videoHeight * scale;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(mask, (width - w) / 2, (height - h) / 2, w, h);
    ctx.restore();
  }

  function glowStroke(alpha, lineWidth) {
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(0.9, alpha)).toFixed(3)})`;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // "Spektrum": frekanslar profil kartının kenarlarından dışarı vurur (yalnızca kart açıkken).
  let spectrum = null;
  const profileOpen = () => !document.querySelector('.scene-center').classList.contains('is-thrown');

  // Köşeleri yuvarlak kart çevresinde d uzaklığındaki nokta ve dışa bakan yön.
  function outline(box, radius, d) {
    const w = box.width - radius * 2, h = box.height - radius * 2, arc = Math.PI * radius / 2;
    const parts = [
      [w / 2, (t) => [box.left + box.width / 2 - t, box.bottom, 0, 1]],
      [arc, (t) => corner(box.left + radius, box.bottom - radius, Math.PI / 2 + t / radius)],
      [h, (t) => [box.left, box.bottom - radius - t, -1, 0]],
      [arc, (t) => corner(box.left + radius, box.top + radius, Math.PI + t / radius)],
      [w, (t) => [box.left + radius + t, box.top, 0, -1]],
      [arc, (t) => corner(box.right - radius, box.top + radius, Math.PI * 1.5 + t / radius)],
      [h, (t) => [box.right, box.top + radius + t, 1, 0]],
      [arc, (t) => corner(box.right - radius, box.bottom - radius, t / radius)],
      [w / 2, (t) => [box.right - radius - t, box.bottom, 0, 1]],
    ];
    function corner(cx, cy, angle) {
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, Math.cos(angle), Math.sin(angle)];
    }
    for (const [length, at] of parts) {
      if (d <= length) return at(d);
      d -= length;
    }
    return parts[parts.length - 1][1](w / 2);
  }

  // Kartın dört köşesine görünmez işaret konur; eğilme, ölçek ve sürükleme aynen izlenir.
  let marks = null;
  function cardCorners(card) {
    if (!marks) {
      marks = [[0, 0], [100, 0], [100, 100], [0, 100]].map(([x, y]) => {
        const mark = document.createElement('i');
        mark.setAttribute('aria-hidden', 'true');
        mark.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:0;height:0;pointer-events:none`;
        card.appendChild(mark);
        return mark;
      });
    }
    return marks.map((mark) => mark.getBoundingClientRect());
  }

  function drawSpectrum(now) {
    if (!profileOpen()) return;
    const analyser = window._musicAnalyser;
    if (analyser) {
      spectrum = spectrum || new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(spectrum);
    }
    const card = document.getElementById('unifiedCard');
    const [tl, tr, br, bl] = cardCorners(card);
    const box = { left: 0, top: 0, width: card.offsetWidth, height: card.offsetHeight, right: card.offsetWidth, bottom: card.offsetHeight };
    // Kartın kendi ölçüsündeki bir noktayı ekrandaki yerine taşır.
    const onScreen = (x, y) => {
      const u = x / box.width, v = y / box.height;
      const topX = tl.x + (tr.x - tl.x) * u, topY = tl.y + (tr.y - tl.y) * u;
      const bottomX = bl.x + (br.x - bl.x) * u, bottomY = bl.y + (br.y - bl.y) * u;
      return [topX + (bottomX - topX) * v, topY + (bottomY - topY) * v];
    };
    const radius = 24;
    const total = 2 * (box.width + box.height) - 8 * radius + Math.PI * 2 * radius;
    const bars = Math.round(total / 11);
    ctx.save();
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 6 + swell * 16;
    ctx.beginPath();
    for (let i = 0; i < bars; i++) {
      // İki yarı simetrik; alttan (bas) üste (tiz).
      const side = i < bars / 2 ? i : bars - 1 - i;
      const bin = analyser ? Math.floor(2 * Math.pow(150, side / (bars / 2))) : 0;
      const value = spectrum && isMusicPlaying ? Math.pow(spectrum[bin] / 255, 2) : 0.04 + 0.03 * Math.sin(now * 0.002 + i * 0.3);
      const [x, y, nx, ny] = outline(box, radius, (i + 0.5) / bars * total);
      const length = 5 + value * 70 * (1 + swell * 0.4);
      ctx.moveTo(...onScreen(x + nx * 7, y + ny * 7));
      ctx.lineTo(...onScreen(x + nx * (7 + length), y + ny * (7 + length)));
    }
    ctx.lineCap = 'round';
    glowStroke(0.55 + swell * 0.4, 3.5);
    ctx.restore();
  }

  function render() {
    if (document.hidden || (document.body.classList.contains('is-throwing') && window._bgPreset !== 'spektrum')) {
      requestAnimationFrame(render);
      return;
    }
    ctx.clearRect(0, 0, width, height);
    const preset = window._bgPreset || 'iskelet';
    // Kart spektrumu görünürken alttaki dalga gizlenir.
    document.body.classList.toggle('card-spectrum', preset === 'spektrum' && profileOpen());

    const bass = window._bassLevel || 0;

    // Her vuruşta hızlı açılır, yumuşakça toplanır.
    const beat = window._beat || 0;
    swell += (beat - swell) * (beat > swell ? 0.35 : 0.1);
    const now = performance.now();
    starTurn += 0.0012 + swell * 0.006;
    // Yıldız aynı iskelet çizimini kendi şekliyle kullanır.
    const wanted = preset === 'yildiz' ? 'yildiz' : baseShape;
    if (shape !== wanted) {
      shape = canvas.dataset.shape = wanted;
      initNodes();
    }
    if (preset === 'dalga' || preset === 'spektrum') {
      (preset === 'dalga' ? drawWaves : drawSpectrum)(now);
      requestAnimationFrame(render);
      return;
    }

    for (let i = 0; i < nodes.length; i++) {
      const nodeA = nodes[i];
      nodeA.update();
      nodeA.draw(bass);
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeB = nodes[j];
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

    drawGlow(now);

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

  // Lanyard banner vermez; güncel kimlik ayrıca alınır, sayfa açıkken 15 dakikada bir yenilenir.
  // Erişilemezse son bilinen (yoksa depodaki) banner kalır.
  function refreshBanner() {
    if (document.hidden) return;
    fetch(`https://dcdn.dstn.to/profile/${DISCORD_ID}`, { signal: AbortSignal.timeout(6000) })
      .then((response) => response.json())
      .then((profile) => {
        const hash = profile?.user?.id === DISCORD_ID ? profile.user.banner : null;
        if (hash === liveBannerHash || !discordCdnImage('banners', hash, 1024)) return;
        liveBannerHash = hash;
        renderDiscordBanner();
      })
      .catch(() => { });
  }
  refreshBanner();
  setInterval(refreshBanner, 15 * 60 * 1000);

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
      const what = (args[0] || '').toLowerCase();
      const items = [...document.querySelectorAll('#musicList button')];
      const now = () => [document.getElementById('mpTrackName').textContent + ' · ' + document.querySelector('.mp-track-artist').textContent];
      if (what === 'list' || what === 'liste') {
        return items.map((item, i) => `  [${i + 1}] ${item.querySelector('.music-item-text').firstChild.textContent}${item.getAttribute('aria-current') === 'true' ? '  ◄' : ''}`);
      }
      if (['pause', 'stop', 'dur'].includes(what)) audio.pause();
      else if (what === 'next' || what === 'sonraki') document.getElementById('musicNext').click();
      else if (what === 'prev' || what === 'onceki') document.getElementById('musicPrev').click();
      else if (/^\d+$/.test(what)) {
        if (!items[what - 1]) return [isTr ? `1 ile ${items.length} arası bir numara yazın.` : `Pick a number from 1 to ${items.length}.`];
        items[what - 1].click();
      } else if (!what || what === 'play' || what === 'cal') playLocalMusic();
      else return [isTr ? 'Kullanım: music [play|pause|next|prev|list|numara]' : 'Usage: music [play|pause|next|prev|list|number]'];
      return now();
    },
    effect: (args) => {
      const isTr = currentLang === 'tr';
      const what = (args[0] || '').toLowerCase();
      const names = { iskelet: 'iskelet', skeleton: 'iskelet', yildiz: 'yildiz', 'yıldız': 'yildiz', star: 'yildiz', dalga: 'dalga', waves: 'dalga', spektrum: 'spektrum', spectrum: 'spektrum' };
      if (what === 'next' || what === 'sonraki') setBackgroundFx(FX_STYLES[(FX_STYLES.indexOf(window._bgPreset) + 1) % FX_STYLES.length]);
      else if (names[what]) setBackgroundFx(names[what]);
      else return [isTr ? `Aktif efekt: ${window._bgPreset}` : `Current effect: ${window._bgPreset}`,
        isTr ? 'Kullanım: effect <iskelet|yildiz|dalga|spektrum|next>' : 'Usage: effect <skeleton|star|waves|spectrum|next>'];
      return [isTr ? `[OK] Efekt: ${window._bgPreset}` : `[OK] Effect: ${window._bgPreset}`];
    },
    bg: (args) => {
      const isTr = currentLang === 'tr';
      const what = (args[0] || '').toLowerCase();
      const names = { nolyric: 'bg-3d', anarky: 'anarky' };
      if (what === 'next' || what === 'sonraki') window.nextBackground();
      else if (names[what]) window.setBackground(names[what]);
      else return [isTr ? 'Kullanım: bg <nolyric|anarky|next>' : 'Usage: bg <nolyric|anarky|next>'];
      return [isTr ? '[OK] Arka plan değişti.' : '[OK] Background changed.'];
    },
    player: (args) => {
      const isTr = currentLang === 'tr';
      const what = (args[0] || '').toLowerCase();
      const wrap = document.getElementById('musicPlayerWrap');
      const tab = document.getElementById('playerTab');
      const sides = { left: 'left', sol: 'left', right: 'right', sag: 'right', 'sağ': 'right', top: 'top', ust: 'top', 'üst': 'top', bottom: 'bottom', alt: 'bottom' };
      if (what === 'hide' || what === 'gizle') setThrown(wrap, tab, true);
      else if (what === 'show' || what === 'goster' || what === 'göster') setThrown(wrap, tab, false);
      else if (sides[what]) {
        setThrown(wrap, tab, false);
        wrap.dataset.dock = tab.dataset.dock = sides[what];
      } else return [isTr ? 'Kullanım: player <sol|sag|ust|alt|gizle|goster>' : 'Usage: player <left|right|top|bottom|hide|show>'];
      return [isTr ? '[OK] Oynatıcı güncellendi.' : '[OK] Player updated.'];
    },
    profile: (args) => {
      const isTr = currentLang === 'tr';
      const what = (args[0] || '').toLowerCase();
      const scene = document.querySelector('.scene-center');
      const tab = document.getElementById('profileTab');
      const sides = { left: 'left', sol: 'left', right: 'right', sag: 'right', 'sağ': 'right', hide: 'left', gizle: 'left' };
      if (what === 'show' || what === 'goster' || what === 'göster') setThrown(scene, tab, false);
      else if (sides[what]) {
        setThrown(scene, tab, false);
        scene.dataset.side = tab.dataset.side = sides[what];
        setThrown(scene, tab, true);
      } else return [isTr ? 'Kullanım: profile <sol|sag|goster>' : 'Usage: profile <left|right|show>'];
      return [isTr ? '[OK] Profil güncellendi.' : '[OK] Profile updated.'];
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
    if (document.hidden || document.body.classList.contains('is-throwing')) return;
    if (frame++ % 30 === 0) color = getComputedStyle(document.body).getPropertyValue('--theme-rgb').trim() || '255, 255, 255';

    const analyser = window._musicAnalyser;
    if (analyser && isMusicPlaying) {
      bins = bins || new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(bins);
    }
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
      if (isMusicPlaying && bins) {
        // Logaritmik ölçek: 40 Hz – 12 kHz. Bas çubukları vuruşta ayrıca sıçrar.
        const hzPerBin = analyser.context.sampleRate / analyser.fftSize;
        const from = Math.floor(40 * Math.pow(300, edge) / hzPerBin);
        const to = Math.max(from + 1, Math.ceil(40 * Math.pow(300, edge + 1 / half) / hzPerBin));
        let peak = 0;
        for (let bin = from; bin < to && bin < bins.length; bin++) peak = Math.max(peak, bins[bin]);
        const kick = edge < 0.25 ? 0.7 + (window._beat || 0) * 0.5 : 1;
        target = Math.max(target, Math.min(1, Math.pow(peak / 255, 2.2) * kick));
      }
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

// Tut-sürükle yardımcısı. Sürükleme başladıktan sonra bırakmak tıklama sayılmaz.
function makeDraggable(handle, { start, move, drop }) {
  let origin = null, dragging = false;

  // Bırakma her durumda işlenir; yoksa öğe yarı yolda asılı kalır.
  function finish(x, y, cancelled) {
    const { x: startX, y: startY, time } = origin;
    origin = null;
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove('is-throwing');
    drop(x - startX, y - startY, { clientX: x, clientY: y }, performance.now() - time, cancelled);
    const swallow = (click) => { click.stopPropagation(); click.preventDefault(); };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
  }

  handle.addEventListener('dragstart', (event) => event.preventDefault());
  handle.addEventListener('pointerdown', (event) => {
    const control = event.target.closest('input, button, a, [role="button"]');
    if (event.button !== 0 || (control && control !== handle)) return;
    if (origin) finish(origin.lastX, origin.lastY, true);
    origin = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, id: event.pointerId, time: performance.now() };
  });
  window.addEventListener('pointermove', (event) => {
    if (!origin || event.pointerId !== origin.id) return;
    // Düğme pencere dışında bırakıldıysa pointerup gelmeyebilir.
    if (event.isTrusted && event.pointerType === 'mouse' && event.buttons === 0) {
      finish(origin.lastX, origin.lastY, false);
      return;
    }
    origin.lastX = event.clientX;
    origin.lastY = event.clientY;
    const dx = event.clientX - origin.x, dy = event.clientY - origin.y;
    if (!dragging) {
      if (Math.hypot(dx, dy) < 4) return;
      dragging = true;
      try { handle.setPointerCapture(origin.id); } catch (_) { }
      document.body.classList.add('is-throwing');
      start();
    }
    move(dx, dy, event);
  }, { passive: true });
  window.addEventListener('pointerup', (event) => {
    if (origin && event.pointerId === origin.id) finish(event.clientX, event.clientY, false);
  });
  window.addEventListener('pointercancel', (event) => {
    if (origin && event.pointerId === origin.id) finish(origin.lastX, origin.lastY, true);
  });
  window.addEventListener('blur', () => { if (origin) finish(origin.lastX, origin.lastY, false); });
}

// Sürüklerken imleci yumuşatarak izler; ani olaylar sıçrama yaratmaz.
function createFollower(element) {
  let current = [0, 0, 0, 1], target = [0, 0, 0, 1], frame = 0;
  const paint = () => {
    element.style.translate = `${current[0]}px ${current[1]}px`;
    element.style.rotate = `${current[2]}deg`;
    element.style.scale = current[3].toFixed(3);
  };
  const step = () => {
    current = current.map((value, i) => value + (target[i] - value) * 0.35);
    paint();
    frame = requestAnimationFrame(step);
  };
  return {
    start(x = 0, y = 0, scale = 1) {
      cancelAnimationFrame(frame);
      current = [x, y, 0, scale];
      target = [x, y, 0, scale];
      paint();
      frame = requestAnimationFrame(step);
    },
    to(x, y, turn = 0, scale = 1) { target = [x, y, turn, scale]; },
    stop() { cancelAnimationFrame(frame); },
  };
}

// Öğe nerede duruyorsa oradan yeni yerine süzülür (atış, geri gelme, yarıda bırakma).
function glide(element, change) {
  const style = getComputedStyle(element);
  const from = {
    translate: style.translate === 'none' ? '0px 0px' : style.translate,
    rotate: style.rotate === 'none' ? '0deg' : style.rotate,
    scale: style.scale === 'none' ? '1' : style.scale,
    opacity: style.opacity,
  };
  element.getAnimations().filter((animation) => animation.id === 'glide').forEach((animation) => animation.cancel());
  change();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.animate([{ ...from, offset: 0 }], { id: 'glide', duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
}

const TUCKED = 0.12; // sekmenin içindeki boyut

// Kutu, sekmeye girer ve sekmeden çıkar: yerinden sekmenin ortasına olan uzaklık.
function tabVector(target, tab) {
  const animation = tab.style.animation;
  tab.style.animation = 'none';
  const home = target.getBoundingClientRect(), spot = tab.getBoundingClientRect();
  tab.style.animation = animation;
  return {
    x: spot.left + spot.width / 2 - home.left - home.width / 2,
    y: spot.top + spot.height / 2 - home.top - home.height / 2,
  };
}

function setThrown(target, tab, thrown) {
  glide(target, () => {
    target.classList.remove('is-dragging');
    target.classList.toggle('is-thrown', thrown);
    target.style.translate = target.style.rotate = target.style.scale = '';
    tab.hidden = !thrown;
    if (!thrown) return;
    const { x, y } = tabVector(target, tab);
    target.style.translate = `${x}px ${y}px`;
    target.style.scale = String(TUCKED);
  });
  target.inert = thrown;
  // Görüntü temiz kalsın: sekme 15 sn sonra yavaşça gizlenir.
  clearTimeout(tab.fadeTimer);
  delete tab.dataset.settled;
  tab.classList.remove('is-faded');
  if (thrown) {
    tab.fadeTimer = setTimeout(() => {
      tab.dataset.settled = 'true';
      tab.classList.add('is-faded');
    }, 15000);
  }
}

// Gizlenmiş sekme, imleç (ya da parmak) yanına gelince geri görünür.
for (const type of ['pointermove', 'pointerdown']) {
  window.addEventListener(type, (event) => {
    for (const tab of document.querySelectorAll('.dock-tab[data-settled]')) {
      const box = tab.getBoundingClientRect();
      const dx = Math.max(box.left - event.clientX, 0, event.clientX - box.right);
      const dy = Math.max(box.top - event.clientY, 0, event.clientY - box.bottom);
      tab.classList.toggle('is-faded', Math.hypot(dx, dy) > 120);
    }
  }, { passive: true });
}

// Profil kartı sola ya da sağa atılır; geri çağıran sekme o kenarda çıkar.
function initCardThrow() {
  const card = document.getElementById('unifiedCard');
  const scene = document.querySelector('.scene-center');
  const tab = document.getElementById('profileTab');
  if (!card || !scene || !tab) return;
  const follower = createFollower(scene);
  makeDraggable(card, {
    start: () => {
      scene.classList.add('is-dragging');
      follower.start();
    },
    move: (dx, dy) => follower.to(dx, dy * 0.35, dx * 0.012),
    drop: (dx, dy, event, elapsed, cancelled) => {
      follower.stop();
      const flick = Math.abs(dx) > 30 && Math.abs(dx) / elapsed > 0.5;
      const away = !cancelled && (Math.abs(dx) > 120 || flick);
      if (away) scene.dataset.side = tab.dataset.side = dx < 0 ? 'left' : 'right';
      setThrown(scene, tab, away);
    },
  });
  // Sekme tutulup içeri çekilir; kart sekmenin içinden büyüyerek yerine gelir. (Klavyeyle Enter da açar.)
  const inward = (dx) => Math.max(0, (tab.dataset.side === 'right' ? -1 : 1) * dx);
  let from = { x: 0, y: 0 };
  makeDraggable(tab, {
    start: () => {
      tab.classList.add('is-dragging');
      scene.classList.add('is-dragging');
      scene.classList.remove('is-thrown');
      scene.style.translate = scene.style.scale = '';
      from = tabVector(scene, tab);
      follower.start(from.x, from.y, TUCKED);
    },
    move: (dx) => {
      const progress = Math.min(1, inward(dx) / 220);
      follower.to(from.x * (1 - progress), from.y * (1 - progress), 0, TUCKED + (1 - TUCKED) * progress);
    },
    drop: (dx, dy, event, elapsed, cancelled) => {
      follower.stop();
      tab.classList.remove('is-dragging');
      setThrown(scene, tab, cancelled || inward(dx) < 60);
    },
  });
  tab.addEventListener('click', (event) => { if (event.detail === 0) setThrown(scene, tab, false); });
}

// Oynatıcı dört kenara yerleşir (yanlarda dikey); bulunduğu kenardan dışarı itilirse gizlenir.
function initPlayerDock() {
  const wrap = document.getElementById('musicPlayerWrap');
  const pill = document.querySelector('.music-player-pill');
  const tab = document.getElementById('playerTab');
  const hint = document.getElementById('dockHint');
  if (!wrap || !pill || !tab || !hint) return;
  // Geniş ekranda solda dikey başlar; telefonda karta binmesin diye altta.
  wrap.dataset.dock = tab.dataset.dock = window.innerWidth >= 700 ? 'left' : 'bottom';

  function zoneAt(x, y) {
    if (x < window.innerWidth * 0.22) return 'left';
    if (x > window.innerWidth * 0.78) return 'right';
    if (y < window.innerHeight * 0.3) return 'top';
    return y > window.innerHeight * 0.65 ? 'bottom' : null;
  }

  // Ne olacağını söyler: kenardan dışarı itme gizler, başka bölge oraya taşır.
  function intent(dx, dy, event) {
    const dock = wrap.dataset.dock;
    const outward = { left: -dx, right: dx, top: -dy, bottom: dy }[dock];
    const sideways = Math.abs(dock === 'left' || dock === 'right' ? dy : dx);
    const zone = zoneAt(event.clientX, event.clientY);
    if (outward > 45 && outward > sideways && (!zone || zone === dock)) return { hide: true };
    return { zone: zone && zone !== dock ? zone : null };
  }

  function moveTo(dock) {
    const before = pill.getBoundingClientRect();
    wrap.dataset.dock = tab.dataset.dock = dock;
    wrap.style.translate = wrap.style.scale = '';
    const after = pill.getBoundingClientRect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pill.animate([
      { translate: `${before.left + before.width / 2 - after.left - after.width / 2}px ${before.top + before.height / 2 - after.top - after.height / 2}px`, scale: 0.85, opacity: 0.6 },
      { translate: '0 0', scale: 1, opacity: 1 },
    ], { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  }

  const follower = createFollower(wrap);
  makeDraggable(pill, {
    start: () => {
      wrap.classList.add('is-dragging');
      follower.start();
    },
    move: (dx, dy, event) => {
      follower.to(dx, dy);
      const { zone } = intent(dx, dy, event);
      hint.hidden = !zone;
      if (zone) hint.dataset.dock = zone;
    },
    drop: (dx, dy, event, elapsed, cancelled) => {
      hint.hidden = true;
      follower.stop();
      for (const name of ['--rx', '--ry', '--press']) pill.style.removeProperty(name);
      const { hide, zone } = cancelled ? {} : intent(dx, dy, event);
      if (zone) {
        moveTo(zone);
        wrap.classList.remove('is-dragging');
        wrap.style.rotate = wrap.style.scale = '';
      } else setThrown(wrap, tab, Boolean(hide));
    },
  });
  // Gizli oynatıcının sekmesi çekilince oynatıcı sekmenin içinden büyüyerek eski yerine gelir.
  const pulled = (dx, dy) => Math.max(0, { left: dx, right: -dx, top: dy, bottom: -dy }[tab.dataset.dock]);
  let from = { x: 0, y: 0 };
  makeDraggable(tab, {
    start: () => {
      tab.classList.add('is-dragging');
      wrap.classList.add('is-dragging');
      wrap.classList.remove('is-thrown');
      wrap.style.translate = wrap.style.scale = '';
      from = tabVector(wrap, tab);
      follower.start(from.x, from.y, TUCKED);
    },
    move: (dx, dy) => {
      const progress = Math.min(1, pulled(dx, dy) / 160);
      follower.to(from.x * (1 - progress), from.y * (1 - progress), 0, TUCKED + (1 - TUCKED) * progress);
    },
    drop: (dx, dy, event, elapsed, cancelled) => {
      follower.stop();
      tab.classList.remove('is-dragging');
      setThrown(wrap, tab, cancelled || pulled(dx, dy) <= 50);
    },
  });
  tab.addEventListener('click', (event) => { if (event.detail === 0) setThrown(wrap, tab, false); });
}

function updateMusicLabels() {
  const audio = document.getElementById('localMusic');
  const isTr = currentLang === 'tr';
  const isMuted = audio.muted || audio.volume === 0;
  document.querySelector('#profileTab .dock-tab-text').textContent = isTr ? 'PROFİL' : 'PROFILE';
  document.querySelector('#playerTab .dock-tab-text').textContent = isTr ? 'OYNATICI' : 'PLAYER';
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
    seek.setAttribute('aria-valuetext', `${formatTime(elapsed)} / ${formatTime(duration)}`);
    time.textContent = formatTime(elapsed);
    player.style.setProperty('--progress', duration ? (elapsed / duration).toFixed(4) : '0');
    document.getElementById('musicDuration').textContent = formatTime(duration);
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

// Sıra her açılışta karışır; biten parçanın yerine sıradaki gelir.
function initTrackList(audio, tracks) {
  const list = document.getElementById('musicList');
  const listButton = document.getElementById('musicListBtn');
  const info = document.getElementById('mpInfo');
  let current = 0, pending = 0, tail = false, resume = false;

  // Yumuşak geçiş: ses ayarına dokunmadan ayrı bir kazanç düğümü kısılıp açılır.
  function fade(to, seconds) {
    const gain = window._musicFade;
    if (!gain) return;
    const t = gain.context.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(to, t + seconds);
  }

  function load(index, autoplay, direction = 1) {
    current = (index + tracks.length) % tracks.length;
    document.getElementById('mpTrackName').textContent = tracks[current].title;
    document.querySelector('.mp-track-artist').textContent = tracks[current].artist || '';
    [...list.children].forEach((item, i) => item.setAttribute('aria-current', String(i === current)));

    // Yazı ve plak geçiş animasyonunu baştan başlat.
    for (const element of [info, listButton]) {
      element.classList.remove('is-changing');
      element.style.setProperty('--dir', direction);
      void element.offsetWidth;
      element.classList.add('is-changing');
    }

    clearTimeout(pending);
    resume = autoplay;
    const start = () => {
      pending = 0;
      tail = false;
      audio.src = 'assets/audio/' + encodeURIComponent(tracks[current].file);
      if (resume) playLocalMusic();
    };
    if (autoplay && !audio.paused && window._musicFade) {
      fade(0, 0.3);
      pending = setTimeout(start, 300);
    } else start();
  }

  function showList(open) {
    list.hidden = !open;
    listButton.setAttribute('aria-expanded', String(open));
  }

  list.replaceChildren(...tracks.map((track, i) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.style.setProperty('--i', i);
    const title = document.createElement('span');
    title.className = 'music-item-text';
    title.textContent = track.title;
    const artist = document.createElement('small');
    artist.textContent = track.artist || '';
    title.append(artist);
    const bars = document.createElement('span');
    bars.className = 'music-bars';
    bars.setAttribute('aria-hidden', 'true');
    bars.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
    item.append(title, bars);
    item.addEventListener('click', () => { load(i, true, i < current ? -1 : 1); showList(false); });
    return item;
  }));
  listButton.addEventListener('click', () => showList(list.hidden));
  document.getElementById('mpTrackName').addEventListener('click', () => showList(list.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showList(false); });
  document.getElementById('musicPrev').addEventListener('click', () => load(current - 1, true, -1));
  document.getElementById('musicNext').addEventListener('click', () => load(current + 1, true, 1));
  // Geçiş beklerken biten eski parça bir şarkı atlatmasın; duraklatılırsa yeni parça kendiliğinden başlamasın.
  audio.addEventListener('ended', () => { if (!pending) load(current + 1, true); });
  audio.addEventListener('pause', () => { if (pending && !audio.ended) resume = false; });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#musicPlayerWrap')) showList(false); });
  audio.addEventListener('playing', () => { tail = false; fade(1, 0.6); });
  audio.addEventListener('timeupdate', () => {
    const left = audio.duration - audio.currentTime;
    if (!tail && !audio.paused && left < 1.5) { tail = true; fade(0, Math.max(0.1, left)); }
    else if (tail && left >= 1.5) { tail = false; fade(1, 0.2); }
  });
  load(current, false);
}

// Fare efektleri: eğilme, ışık takibi, tıklama dalgası, süre önizlemesi, tekerlekle ses.
function initPlayerPointerEffects(audio) {
  const pill = document.querySelector('.music-player-pill');
  const seek = document.getElementById('musicSeek');
  const tip = document.getElementById('musicSeekTip');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ana kart gibi imlecin olduğu yöne eğilir; basılıyken o nokta içeri gömülür.
  let pressed = false;
  function follow(event) {
    const rect = pill.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    pill.style.setProperty('--mx', `${x * 100}%`);
    pill.style.setProperty('--my', `${y * 100}%`);
    if (still) return;
    pill.style.setProperty('--rx', `${(0.5 - y) * (pressed ? 34 : 16)}deg`);
    pill.style.setProperty('--ry', `${(x - 0.5) * (pressed ? 24 : 12)}deg`);
    pill.style.setProperty('--press', pressed ? '0.97' : '1');
  }
  function flatten() {
    for (const name of ['--rx', '--ry', '--press']) pill.style.removeProperty(name);
  }
  pill.addEventListener('pointermove', (event) => {
    if (document.body.classList.contains('is-throwing')) flatten();
    else if (event.pointerType === 'mouse' || pressed) follow(event);
  }, { passive: true });
  pill.addEventListener('pointerleave', flatten);
  pill.addEventListener('pointerdown', (event) => {
    // Sürgüler sürüklenirken oynatıcı yerinden oynamasın.
    if (event.button !== 0 || event.target.closest('input')) return;
    pressed = true;
    follow(event);
  });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, (event) => {
      if (!pressed) return;
      pressed = false;
      if (event.pointerType === 'mouse' && pill.contains(event.target)) follow(event);
      else flatten();
    });
  }

  pill.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('.music-control');
    if (!button || still) return;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'music-ripple';
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    ripple.addEventListener('animationend', () => ripple.remove());
    button.append(ripple);
  });

  seek.addEventListener('pointermove', (event) => {
    if (seek.disabled) return;
    const rect = seek.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const seconds = Math.floor(ratio * (audio.duration || 0));
    tip.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    tip.style.left = `${seek.offsetLeft + ratio * seek.offsetWidth}px`;
    tip.classList.add('is-visible');
  });
  seek.addEventListener('pointerleave', () => tip.classList.remove('is-visible'));

  pill.addEventListener('wheel', (event) => {
    event.preventDefault();
    audio.volume = Math.min(1, Math.max(0, audio.volume - Math.sign(event.deltaY) * 0.05));
    audio.muted = false;
  }, { passive: false });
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
    for (let i = tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
    }
    audio.volume = 0.35;
    initMusicControls(audio);
    initTrackList(audio, tracks);
    initPlayerPointerEffects(audio);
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
    if (event.pointerType !== 'mouse' || reducedMotion.matches || document.body.classList.contains('is-throwing')) return;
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
  let analyser = null, bass = null, samples = null, average = 0, peak = 0, level = 0, frame = 0;

  async function connect() {
    if (analyser) return true;
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') await ctx.resume().catch(() => { });
    // Askıdaki bir bağlama yönlendirmek müziği susturur; yalnızca çalışırken bağlan.
    if (ctx.state !== 'running' || analyser) return Boolean(analyser);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.5;
    analyser.maxDecibels = -20;
    const source = ctx.createMediaElementSource(audio);
    source.connect(analyser);
    window._musicAnalyser = analyser;
    window._musicFade = ctx.createGain();
    analyser.connect(window._musicFade).connect(ctx.destination);
    // Bas ayrı ölçülür: 140 Hz altı süzülür, dalganın anlık gücüne bakılır (yalnızca ölçüm, sese karışmaz).
    const lowpass = [ctx.createBiquadFilter(), ctx.createBiquadFilter()];
    lowpass.forEach((filter) => { filter.type = 'lowpass'; filter.frequency.value = 140; });
    bass = ctx.createAnalyser();
    bass.fftSize = 1024;
    samples = new Float32Array(bass.fftSize);
    source.connect(lowpass[0]).connect(lowpass[1]).connect(bass);
    return true;
  }

  function draw() {
    let target = 0;
    if (!audio.paused) {
      bass.getFloatTimeDomainData(samples);
      const power = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      // Son tepeye göre ölçeklenir; böylece ses seviyesi ve parça farkı tepkiyi değiştirmez.
      peak = Math.max(power, peak * 0.995, 0.01);
      average += (power - average) * 0.05;
      const punch = Math.max(0, power - average) / Math.max(peak - average, peak * 0.25);
      target = Math.min(1, punch * 0.85 + (power / peak) ** 3 * 0.15);
    }
    // Vuruşta anında yüksel, sonra hızlı sön.
    level += (target - level) * (target > level ? 0.85 : 0.16);
    window._beat = level;
    window._bassLevel = level * 0.8;
    card.style.setProperty('--beat', level.toFixed(3));
    document.getElementById('musicPlayerWrap').style.setProperty('--beat', level.toFixed(3));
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
      '  music [..]   - Müzik: play, pause, next, prev, list, numara',
      '  effect [..]  - Efekt: iskelet, yildiz, dalga, spektrum, next',
      '  bg [..]      - Arka plan: nolyric, anarky, next',
      '  player [..]  - Oynatıcı: sol, sag, ust, alt, gizle, goster',
      '  profile [..] - Profil kartı: sol, sag, goster',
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
      '  music [..]   - Music: play, pause, next, prev, list, number',
      '  effect [..]  - Effect: skeleton, star, waves, spectrum, next',
      '  bg [..]      - Background: nolyric, anarky, next',
      '  player [..]  - Player: left, right, top, bottom, hide, show',
      '  profile [..] - Profile card: left, right, show',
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

let liveBannerHash = '';

function renderDiscordBanner(fallbackHash) {
  const bannerHash = liveBannerHash || fallbackHash;
  const mainBanner = document.getElementById('pillBannerSlice');
  const cached = cachedDiscordImage(discordSnapshot?.bannerImage);
  const live = discordCdnImage('banners', bannerHash, 1024);
  const bannerUrl = cached && (!live || bannerHash === discordSnapshot?.user.banner)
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
    for (const id of ['discordAvatar', 'ucMiniAvatar', 'entryAvatar', 'profileTabAvatar']) {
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
const FX_STYLES = ['iskelet', 'yildiz', 'dalga', 'spektrum'];

function setBackgroundFx(style) {
  window._bgPreset = FX_STYLES.includes(style) ? style : FX_STYLES[0];
  try { localStorage.setItem('0x10e_fx', window._bgPreset); } catch (_) { }
  updateFxLabel();
}

function updateFxLabel() {
  const names = currentLang === 'tr'
    ? { iskelet: 'İskelet', yildiz: 'Yıldız', dalga: 'Dalga', spektrum: 'Spektrum' }
    : { iskelet: 'Skeleton', yildiz: 'Star', dalga: 'Waves', spektrum: 'Spectrum' };
  const background = document.getElementById('ctxBg');
  if (background) background.textContent = currentLang === 'tr' ? 'Arka Planı Değiştir' : 'Change Background';
  const label = document.getElementById('ctxFx');
  if (label) label.textContent = `${currentLang === 'tr' ? 'Efekt' : 'Effect'}: ${names[window._bgPreset] || names.iskelet}`;
}

function initCustomContextMenu() {
  // Efekt stili her açılışta rastgele gelir; bir öncekiyle aynısı seçilmez.
  let last = null;
  try { last = localStorage.getItem('0x10e_fx'); } catch (_) { }
  const choices = FX_STYLES.filter((style) => style !== last);
  setBackgroundFx(choices[Math.floor(Math.random() * choices.length)]);
  document.addEventListener('contextmenu', updateFxLabel);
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
    } else if (action === 'next-bg') {
      window.nextBackground();
    } else if (action === 'next-fx') {
      setBackgroundFx(FX_STYLES[(FX_STYLES.indexOf(window._bgPreset) + 1) % FX_STYLES.length]);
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
