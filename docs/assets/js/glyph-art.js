/*
 * Background art for the "page" layout: a mark drawn as a grid of hex characters.
 *
 * Sound
 *   The mark is split into three zones that follow different parts of the music: the core
 *   follows the bass, the middle ring the mids (rhythm, vocals), the outer ring the highs
 *   (hats, cymbals). Each zone is its own canvas, so brightness changes cost a CSS filter
 *   and not a redraw.
 * Mouse
 *   A light follows the cursor and brightens the mark under it; a click sends a ripple
 *   through the mark. Characters never change, so the shape stays readable.
 * Three effects
 *   rain   faint hex characters fall through the empty space, faster with the mids
 *   sweep  a bright band passes over the mark from top to bottom every few seconds
 *   pulse  every strong bass hit sends a ring out from the centre
 * The mark is random on each visit: the 0x mark (an x inside a hexagon) or the NoLyric star.
 * Technique from unslop (Damir Sokolovsky, CC BY 4.0), references/effects.md:
 * pixels are read once, the loop only redraws changed cells, and it pauses when the
 * page is hidden.
 */
(() => {
  const base = document.getElementById('glyphArt');
  if (!base || document.documentElement.dataset.mode !== 'page') return;

  // Same symbols as the name decode effect on the title.
  const SCRAMBLE = '0123456789!@#$%^&*<>~§±ΩΨ∑_';
  const HEAVY = ['8', '@', '#', '%', '&']; // the bright front edge of a bass wave
  const scramble = () => SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
  // ?art=star or ?art=hex forces one mark; otherwise it is random.
  const forced = new URLSearchParams(location.search).get('art');
  const useStar = forced === 'star' ? true : forced === 'hex' ? false : Math.random() < 0.5;

  // The star is drawn finer and with a longer ramp of characters, so its surfaces read as shaded
  // and not only as an outline.
  const CHARS = useStar ? ['.', ':', '-', '=', '+', '1', 'x', '0', 'e', '8'] : ['.', ':', '1', '0', 'x', 'e'];
  const CELL_W = useStar ? 6 : 9;
  const CELL_H = useStar ? 10 : 15;
  const FONT = useStar ? 9 : 12;
  const FPS = 24;
  const LIGHT_RADIUS = 52; // px around the cursor: small, so only a few characters glitch
  const RIPPLE_SPEED = 640; // px per second
  const RIPPLE_LIFE = 1.1; // seconds
  const SWEEP_EVERY = 7000; // ms
  const SWEEP_TIME = 2200; // ms for one pass
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Three stacked canvases: 0 core (bass), 1 middle ring (mids), 2 outer ring (highs).
  const layers = [base];
  for (let i = 1; i < 3; i++) {
    const clone = document.createElement('canvas');
    clone.className = base.className;
    clone.setAttribute('aria-hidden', 'true');
    base.after(clone);
    layers.push(clone);
  }
  const ctxs = layers.map((c) => c.getContext('2d'));

  let grid = [];
  let cells = [];
  let cols = 0;
  let rows = 0;
  let ratio = 1;
  let timer = 0;
  let star = null;
  let hot = new Map();
  // Colour of the characters follows the site theme (matrix, bloodmoon, synthwave, ocean, gold).
  const themeColour = () => getComputedStyle(document.body).getPropertyValue('--theme-rgb').trim() || '238, 240, 245';
  let colour = themeColour();
  const THRESHOLD_BASS = 0.45;
  let waves = [];
  let chunks = []; // blocks of the mark that flash together on a bass hit
  let waveCells = new Set();
  const prevLevel = [0, 0, 0];
  let lowBass = 0; // lowest bass level since the last hit: a new hit has to rise clearly above it
  let recentHits = 0; // decays; the more hits in a row, the longer the pause before the next effect
  const lastWave = [0, 0, 0];
  let bursts = new Map(); // idx -> steps left: symbols that flash in on strong bass, mids and highs
  let zoneCells = [[], [], []];
  let zoneMap = new Uint8Array(0); // layer of every grid position
  let settling = new Map(); // cells the cursor left: they keep glitching for a few steps, then decode back
  let drops = [];
  let rainCells = new Set();
  let centre = { x: 0, y: 0, r: 1 };
  let lastPulse = 0;
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
  let lastMotion = { x: 0, y: 0, level: 0 };
  const DEPTH = [90, 40, 0]; // px toward the viewer per zone: the core is nearest
  const startedAt = performance.now();
  const mouse = { x: -9999, y: -9999, on: false };
  const ripples = [];

  // Smoothed levels per zone, plus the adaptive state used to read the analyser.
  const level = [0, 0, 0];
  const peaks = [0.05, 0.05, 0.05];
  const slow = [0, 0, 0];
  const steps = [0, 0, 0]; // how many characters each zone is lifted by the music (0..2)

  // The canvases are tilted in 3D, so their bounding rect no longer matches the layout. Use the untransformed box.
  const layoutBox = () => ({ left: base.offsetLeft, top: base.offsetTop, width: base.offsetWidth, height: base.offsetHeight });

  function hexagon(g, r, turn) {
    for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](r * Math.sin(turn + i * Math.PI / 3), -r * Math.cos(turn + i * Math.PI / 3));
    g.closePath();
  }

  // 0x mark: a hexagon (0x means hex) with an x inside.
  function drawHex(width, height) {
    const src = document.createElement('canvas');
    src.width = width;
    src.height = height;
    const g = src.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, width, height);
    const size = Math.min(width * 0.62, height * 0.62);
    g.translate(width * 0.54, height * 0.5);
    g.scale(size / 200, size / 200);
    g.lineCap = 'butt';
    g.lineJoin = 'miter';
    const strokeMark = (alpha, lineWidth) => {
      g.strokeStyle = `rgba(255,255,255,${alpha})`;
      g.lineWidth = lineWidth;
      g.beginPath();
      hexagon(g, 100, 0);
      g.moveTo(-36, -42); g.lineTo(36, 42);
      g.moveTo(36, -42); g.lineTo(-36, 42);
      g.stroke();
    };
    // Depth: three dimmer copies behind and below give a clean extruded edge.
    for (let d = 7; d >= 2; d -= 2.5) {
      g.save();
      g.translate(d, d * 1.2);
      strokeMark(0.16 + (1 - d / 7) * 0.2, 12);
      g.restore();
    }
    strokeMark(1, 12);
    return src;
  }

  // NoLyric star: the render only has a bright outline, so the shape is rebuilt as a solid.
  // The outline is the wall; whatever the border cannot reach is the inside. The inside is lit like a
  // bevel (light from the top left), the outline is the brightest rim, and a dimmer extrusion trails
  // below and to the right.
  function drawStar(width, height) {
    const ww = Math.round(width / 2);
    const hh = Math.round(height / 2);
    const work = document.createElement('canvas');
    work.width = ww;
    work.height = hh;
    const g = work.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000';
    g.fillRect(0, 0, ww, hh);
    const scale = Math.max(ww / star.naturalWidth, hh / star.naturalHeight) * 0.9;
    const w = star.naturalWidth * scale;
    const h = star.naturalHeight * scale;
    g.drawImage(star, (ww - w) / 2 + ww * 0.04, (hh - h) / 2, w, h);
    const px = g.getImageData(0, 0, ww, hh).data;
    const N = ww * hh;

    const rim = new Uint8Array(N);
    for (let i = 0; i < N; i++) rim[i] = px[i * 4] > 150 ? 1 : 0;
    const wall = rim.slice(); // thickened so the outline has no gaps
    for (let y = 1; y < hh - 1; y++) {
      for (let x = 1; x < ww - 1; x++) {
        const i = y * ww + x;
        if (rim[i]) { wall[i - 1] = 1; wall[i + 1] = 1; wall[i - ww] = 1; wall[i + ww] = 1; }
      }
    }

    // Flood from the border through everything that is not wall: that is the outside.
    const outside = new Uint8Array(N);
    const queue = new Int32Array(N);
    let head = 0;
    let tail = 0;
    const push = (i) => { if (!outside[i] && !wall[i]) { outside[i] = 1; queue[tail++] = i; } };
    for (let x = 0; x < ww; x++) { push(x); push((hh - 1) * ww + x); }
    for (let y = 0; y < hh; y++) { push(y * ww); push(y * ww + ww - 1); }
    while (head < tail) {
      const i = queue[head++];
      const x = i % ww;
      if (x > 0) push(i - 1);
      if (x < ww - 1) push(i + 1);
      if (i >= ww) push(i - ww);
      if (i < N - ww) push(i + ww);
    }

    // Soft mask for the bevel: box blur twice.
    let soft = new Float32Array(N);
    for (let i = 0; i < N; i++) soft[i] = outside[i] ? 0 : 1;
    const blur = (src, radius) => {
      const tmp = new Float32Array(N);
      const out = new Float32Array(N);
      for (let y = 0; y < hh; y++) {
        let sum = 0;
        for (let x = -radius; x <= radius; x++) sum += src[y * ww + Math.min(ww - 1, Math.max(0, x))];
        for (let x = 0; x < ww; x++) {
          tmp[y * ww + x] = sum / (radius * 2 + 1);
          sum += src[y * ww + Math.min(ww - 1, x + radius + 1)] - src[y * ww + Math.max(0, x - radius)];
        }
      }
      for (let x = 0; x < ww; x++) {
        let sum = 0;
        for (let y = -radius; y <= radius; y++) sum += tmp[Math.min(hh - 1, Math.max(0, y)) * ww + x];
        for (let y = 0; y < hh; y++) {
          out[y * ww + x] = sum / (radius * 2 + 1);
          sum += tmp[Math.min(hh - 1, y + radius + 1) * ww + x] - tmp[Math.max(0, y - radius) * ww + x];
        }
      }
      return out;
    };
    soft = blur(blur(soft, 5), 5);

    const out = g.createImageData(ww, hh);
    for (let y = 1; y < hh - 1; y++) {
      for (let x = 1; x < ww - 1; x++) {
        const i = y * ww + x;
        let v = 0;
        if (!outside[i]) {
          if (rim[i]) v = 1;
          else {
            const gx = soft[i + 1] - soft[i - 1];
            const gy = soft[i + ww] - soft[i - ww];
            v = Math.max(0.22, Math.min(0.85, 0.5 + (gx + gy) * 9));
          }
        } else {
          // Extrusion: dimmer where the inside is a few steps up and to the left.
          for (let d = 2; d <= 14; d += 2) {
            const sx = x - d;
            const sy = Math.round(y - d * 1.2);
            if (sx > 0 && sy > 0 && !outside[sy * ww + sx]) { v = Math.max(v, 0.3 - d * 0.014); break; }
          }
        }
        const k = i * 4;
        out.data[k] = out.data[k + 1] = out.data[k + 2] = Math.round(v * 255);
        out.data[k + 3] = 255;
      }
    }
    g.putImageData(out, 0, 0);

    const src = document.createElement('canvas');
    src.width = width;
    src.height = height;
    const sg = src.getContext('2d');
    sg.imageSmoothingEnabled = true;
    sg.drawImage(work, 0, 0, width, height);
    return src;
  }

  const shape = (raw) => raw;

  // Which zone a cell belongs to, by its distance from the middle of the mark.
  function zoneOf(x, y) {
    const d = Math.hypot((x + 0.5) * CELL_W - centre.x, (y + 0.5) * CELL_H - centre.y) / centre.r;
    return d < 0.42 ? 0 : d < 0.78 ? 1 : 2;
  }

  function sample() {
    const box = layoutBox();
    if (!box.width || !box.height || (useStar && !star)) return false;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of layers) {
      c.width = Math.round(box.width * ratio);
      c.height = Math.round(box.height * ratio);
    }
    cols = Math.floor(box.width / CELL_W);
    rows = Math.floor(box.height / CELL_H);
    centre = { x: box.width * 0.54, y: box.height * 0.5, r: Math.min(box.width, box.height) * 0.39 };

    const w = Math.round(box.width);
    const h = Math.round(box.height);
    const mark = useStar ? drawStar(w, h) : drawHex(w, h);

    // Each cell takes the brightest pixel under it, so thin lines (the star outline) survive.
    const pixels = mark.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    const peak = new Float32Array(cols * rows);
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        let top = 0;
        const x0 = cx * CELL_W;
        const y0 = cy * CELL_H;
        for (let y = y0; y < y0 + CELL_H && y < h; y++) {
          let i = (y * w + x0) * 4;
          for (let x = x0; x < x0 + CELL_W && x < w; x++, i += 4) if (pixels[i] > top) top = pixels[i];
        }
        peak[cy * cols + cx] = top / 255;
      }
    }

    grid = new Array(cols * rows).fill(null);
    cells = [];
    zoneCells = [[], [], []];
    zoneMap = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) zoneMap[y * cols + x] = zoneOf(x, y);
    hot = new Map();
    settling = new Map();
    bursts = new Map();
    waves = [];
    chunks = [];
    waveCells = new Set();
    rainCells = new Set();
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const light = shape(peak[y * cols + x]);
        if (light < 0.06) continue;
        // Both marks are layered by depth: bright edges at the front, shaded faces in the middle, the extrusion at the back.
        zoneMap[y * cols + x] = light > 0.62 ? 0 : light > 0.3 ? 1 : 2;
        // Neighbouring cells of the same brightness get different characters, so a bright area reads as
        // a mix (e 0 x 8 1 :) and not as a wall of one letter. The variation is fixed per position.
        const hash = (x * 73856093 ^ y * 19349663) >>> 0;
        const spread = [-3, -2, -2, -1, -1, -1, 0, 0, 0, 0][hash % 10];
        const base = Math.max(0, Math.min(CHARS.length - 1, Math.floor(light * CHARS.length) + (light > 0.35 ? spread : 0)));
        const cell = { idx: y * cols + x, x, y, light, zone: zoneMap[y * cols + x], base, pick: base };
        grid[cell.idx] = cell;
        cells.push(cell);
        zoneCells[cell.zone].push(cell);
      }
    }

    // Rain: one drop for roughly every 14 columns.
    drops = Array.from({ length: Math.max(6, Math.round(cols / 14)) }, () => newDrop(true));
    return true;
  }

  function newDrop(scatter) {
    return {
      x: Math.floor(Math.random() * cols),
      y: scatter ? Math.random() * rows : -Math.random() * 10,
      speed: 4 + Math.random() * 6, // rows per second
      len: 5 + Math.floor(Math.random() * 6),
    };
  }

  function put(x, y, char, alpha, scale = 1) {
    const ctx = ctxs[zoneMap[y * cols + x]];
    const px = x * CELL_W * ratio;
    const py = y * CELL_H * ratio;
    ctx.clearRect(px, py, CELL_W * ratio, CELL_H * ratio);
    if (!char) return;
    ctx.fillStyle = `rgba(${colour}, ${Math.min(1, alpha).toFixed(2)})`;
    if (scale !== 1) ctx.font = `${scale > 1.1 ? 700 : 500} ${Math.round(FONT * scale * ratio)}px "Geist Mono", ui-monospace, monospace`;
    ctx.fillText(char, px + (CELL_W * ratio) / 2, py + (CELL_H * ratio) / 2);
    if (scale !== 1) ctx.font = `500 ${Math.round(FONT * ratio)}px "Geist Mono", ui-monospace, monospace`;
  }

  function paintBase(cell) {
    const lift = cell.light > 0.45 ? steps[cell.zone] : 0;
    put(cell.x, cell.y, CHARS[Math.min(CHARS.length - 1, cell.pick + lift)], Math.min(1, 0.2 + cell.light * 0.8 + lift * 0.1));
  }

  function restore(idx) {
    const cell = grid[idx];
    const x = idx % cols;
    if (cell) paintBase(cell);
    else put(x, (idx - x) / cols, '', 0);
  }

  // Bass from the detector in script.js; mids and highs from the player's analyser.
  function spawnChunks(count, scale = 1) {
    const pool = zoneCells[0].length > 40 ? zoneCells[0].concat(zoneCells[1]) : cells;
    if (!pool.length) return;
    for (let k = 0; k < count; k++) {
      const at = pool[(Math.random() * pool.length) | 0];
      chunks.push({ x0: at.x - 3, y0: at.y - 2, w: Math.round((6 + Math.random() * 9) * scale), h: Math.round((4 + Math.random() * 6) * scale), ttl: 3 + ((Math.random() * 2) | 0) });
    }
  }

  // A bass hit is not always the same. What happens depends on how strong it is, and which of
  // several looks it takes is random: a ring from the centre, a cross, a turning wedge, or only blocks.
  function spawnBass(power, now) {
    const busy = waves.filter((w) => w.z === 0).length >= 2;
    if (busy && chunks.length > 12) return; // hits in quick succession do not stack up
    const pool = power > 0.8 ? ['ring', 'ring', 'cross', 'wedge', 'ring'] : power > 0.6 ? ['ring', 'cross', 'wedge', 'chunks'] : ['chunks', 'chunks', 'cross'];
    const kind = pool[(Math.random() * pool.length) | 0];
    const jitter = centre.r * 0.18;
    if (kind !== 'chunks' && !busy) {
      waves.push({
        z: 0, kind, power, t0: now,
        ox: centre.x + (Math.random() - 0.5) * 2 * jitter,
        oy: centre.y + (Math.random() - 0.5) * 2 * jitter,
        thick: 12 + power * 28,
        speed: 420 + power * 340,
        ang0: Math.random() * Math.PI * 2,
        dir: Math.random() < 0.5 ? 1 : -1,
      });
    }
    spawnChunks(Math.min(Math.round(1 + power * power * 9), Math.max(0, 16 - chunks.length)), 0.6 + power * 0.8);
  }

  function bassHit(now) {
    lowBass = Math.min(lowBass + 0.004, level[0]);
    recentHits *= 0.985;
    const cooldown = 380 + recentHits * 110;
    if (level[0] > THRESHOLD_BASS && level[0] > lowBass + 0.2 && now - lastWave[0] > cooldown) {
      lowBass = level[0];
      recentHits = Math.min(4, recentHits + 1);
      return true;
    }
    return false;
  }

  function readBands() {
    const audio = document.getElementById('localMusic');
    const analyser = window._musicAnalyser;
    const playing = audio && !audio.paused && analyser;
    const target = [0, 0, 0];
    if (playing) {
      if (!readBands.data || readBands.data.length !== analyser.frequencyBinCount) readBands.data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(readBands.data);
      const binHz = analyser.context.sampleRate / analyser.fftSize;
      const range = (lo, hi) => {
        let sum = 0;
        let n = 0;
        for (let i = Math.max(1, Math.floor(lo / binHz)); i <= Math.floor(hi / binHz) && i < readBands.data.length; i++) { sum += readBands.data[i]; n++; }
        return n ? sum / n / 255 : 0;
      };
      const raw = [0, range(180, 2200), range(3000, 12000)];
      for (const i of [1, 2]) {
        peaks[i] = Math.max(raw[i], peaks[i] * 0.996, 0.04);
        const norm = raw[i] / peaks[i];
        slow[i] += (norm - slow[i]) * 0.06;
        // Mostly what rises above the recent average, so the zone follows the rhythm and not the loudness.
        // Highs only count when they stand well above the recent average (a real hit, not constant hiss).
        const lift = i === 2 ? 0.3 : 0;
        target[i] = Math.max(0, Math.min(1, (norm - slow[i] - lift) * (i === 2 ? 3 : 2.4) + (i === 2 ? 0 : norm * 0.25)));
      }
      target[0] = Math.min(1, window._beat || 0);
    }
    for (let i = 0; i < 3; i++) level[i] += (target[i] - level[i]) * (target[i] > level[i] ? 0.6 : 0.14);
  }

  // Strength (0..1) per cell of the mark for the mouse light, click ripples, the sweep and the pulse rings.
  function touched(now, dt) {
    const next = new Map();
    next.mouse = new Set(); // cells under the cursor: only these glitch
    const add = (idx, strength) => {
      if (strength > (next.get(idx) || 0)) next.set(idx, strength);
    };
    const box = layoutBox();

    // Ring from a point: only cells of the mark are lit.
    const ring = (cx, cy, radius, width, gain) => {
      const reach = radius + width;
      const x0 = Math.max(0, Math.floor((cx - reach) / CELL_W));
      const x1 = Math.min(cols - 1, Math.ceil((cx + reach) / CELL_W));
      const y0 = Math.max(0, Math.floor((cy - reach) / CELL_H));
      const y1 = Math.min(rows - 1, Math.ceil((cy + reach) / CELL_H));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const idx = y * cols + x;
          if (!grid[idx]) continue;
          const edge = Math.abs(Math.hypot((x + 0.5) * CELL_W - cx, (y + 0.5) * CELL_H - cy) - radius);
          if (edge < width) add(idx, (1 - edge / width) * gain);
        }
      }
    };

    if (mouse.on) {
      const mx = mouse.x - box.left;
      const my = mouse.y - box.top;
      const x0 = Math.max(0, Math.floor((mx - LIGHT_RADIUS) / CELL_W));
      const x1 = Math.min(cols - 1, Math.ceil((mx + LIGHT_RADIUS) / CELL_W));
      const y0 = Math.max(0, Math.floor((my - LIGHT_RADIUS) / CELL_H));
      const y1 = Math.min(rows - 1, Math.ceil((my + LIGHT_RADIUS) / CELL_H));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot((x + 0.5) * CELL_W - mx, (y + 0.5) * CELL_H - my);
          if (d < LIGHT_RADIUS && grid[y * cols + x]) { add(y * cols + x, Math.pow(1 - d / LIGHT_RADIUS, 1.2)); next.mouse.add(y * cols + x); }
        }
      }
    }

    // Click ripples (screen coordinates) and bass pulses (canvas coordinates, flagged local).
    for (let r = ripples.length - 1; r >= 0; r--) {
      const ripple = ripples[r];
      const age = (now - ripple.t0) / 1000;
      if (age > RIPPLE_LIFE) { ripples.splice(r, 1); continue; }
      const fade = 1 - age / RIPPLE_LIFE;
      const cx = ripple.local ? ripple.x : ripple.x - box.left;
      const cy = ripple.local ? ripple.y : ripple.y - box.top;
      ring(cx, cy, age * RIPPLE_SPEED * (ripple.local ? 0.8 : 1), 36, fade * (ripple.local ? 0.8 : 1));
    }

    // Sweep: a band from the top to the bottom of the mark.
    const phase = ((now - startedAt) % SWEEP_EVERY) / SWEEP_TIME;
    if (phase < 1) {
      const bandY = (centre.y - centre.r * 1.1) + phase * centre.r * 2.2;
      const y0 = Math.max(0, Math.floor((bandY - 50) / CELL_H));
      const y1 = Math.min(rows - 1, Math.ceil((bandY + 50) / CELL_H));
      for (let y = y0; y <= y1; y++) {
        const strength = 1 - Math.abs((y + 0.5) * CELL_H - bandY) / 50;
        if (strength <= 0) continue;
        for (let x = 0; x < cols; x++) if (grid[y * cols + x]) add(y * cols + x, strength * 0.7);
      }
    }
    return next;
  }

  // Rain: restore what the drops painted last step, move them, paint them again.
  function rain(dt) {
    for (const idx of rainCells) if (!hot.has(idx)) restore(idx);
    rainCells = new Set();
    const speedUp = 1 + level[1] * 1.6;
    for (const drop of drops) {
      drop.y += drop.speed * speedUp * dt;
      if (drop.y - drop.len > rows) Object.assign(drop, newDrop(false));
      for (let t = 0; t < drop.len; t++) {
        const y = Math.floor(drop.y) - t;
        if (y < 0 || y >= rows) continue;
        const idx = y * cols + drop.x;
        if (grid[idx] || hot.has(idx) || settling.has(idx)) continue;
        const alpha = (t === 0 ? 0.3 : 0.2 * (1 - t / drop.len)) * (0.8 + level[1] * 0.6);
        put(drop.x, y, CHARS[(drop.x + y + t) % 4 + 2], alpha);
        rainCells.add(idx);
      }
    }
  }

  function run() {
    clearInterval(timer);
    if (!sample() || !cells.length) return;
    for (const ctx of ctxs) {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.font = `500 ${Math.round(FONT * ratio)}px "Geist Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    }
    for (const cell of cells) paintBase(cell);
    if (reduced.matches) return;

    let before = performance.now();
    timer = setInterval(() => {
      if (document.hidden) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;

      // Each zone brightens with its own part of the music; the whole mark swells with the bass.
      readBands();
      for (let z = 0; z < 3; z++) {
        const step = level[z] < 0.25 ? 0 : level[z] < 0.55 ? 1 : 2;
        if (step === steps[z]) continue;
        steps[z] = step;
        for (const cell of cells) if (cell.zone === z && !hot.has(cell.idx) && !settling.has(cell.idx)) paintBase(cell);
      }
            parallax.x += (parallax.tx - parallax.x) * 0.08;
      parallax.y += (parallax.ty - parallax.y) * 0.08;
      // Motion blur: how fast the tilt and the swell are changing sets a small blur.
      const motion = Math.hypot(parallax.x - lastMotion.x, parallax.y - lastMotion.y) * 60 + Math.abs(level[0] - lastMotion.level) * 3;
      lastMotion = { x: parallax.x, y: parallax.y, level: level[0] };
      const blurPx = Math.min(2.2, motion).toFixed(2);
      layers.forEach((c, i) => {
        // The bass makes the mark grow from its centre; the core grows most, the outer ring least.
        const swell = (1 + level[0] * [0.14, 0.1, 0.06][i]).toFixed(4);
        c.style.transformOrigin = `${((centre.x / base.offsetWidth) * 100).toFixed(1)}% ${((centre.y / base.offsetHeight) * 100).toFixed(1)}%`;
        c.style.transform = `perspective(800px) rotateY(${(parallax.x * 22).toFixed(2)}deg) rotateX(${(-parallax.y * 18).toFixed(2)}deg) translateZ(${DEPTH[i]}px) scale(${swell})`;
        c.style.filter = `brightness(${(0.85 + level[i] * (i === 0 ? 2.2 : 1.6)).toFixed(3)}) blur(${blurPx}px)`;
      });

      // Pulse: a strong bass hit sends a ring out from the centre.
      if (level[0] > 0.7 && now - lastPulse > 450) {
        lastPulse = now;
        ripples.push({ x: centre.x, y: centre.y, t0: now, local: true });
      }

      // Mouse, ripples, sweep and pulses. Only cells of the mark react, a small patch under the
      // cursor: they glitch like the name does when you hover it, then decode back after a few steps.
      const next = touched(now, dt);
      for (const idx of hot.keys()) {
        if (next.has(idx)) continue;
        const gone = grid[idx];
        if (gone && gone.glitch) settling.set(idx, 2);
        else restore(idx);
      }
      for (const [idx, strength] of next) {
        settling.delete(idx);
        const cell = grid[idx];
        const x = idx % cols;
        const y = (idx - x) / cols;
        if (cell) {
          if (strength > 0.2 && next.mouse.has(idx)) {
            if (!cell.glitch) cell.glitch = scramble();
            else if (Math.random() < 0.02) cell.glitch = scramble();
            put(x, y, cell.glitch, Math.min(1, 0.55 + cell.light * 0.45), 1 + strength * 0.2);
          } else {
            cell.glitch = null;
            put(x, y, CHARS[cell.pick], Math.min(1, 0.4 + cell.light * 0.6 + strength * 0.4), 1);
          }
        } else {
          restore(idx);
        }
      }
      for (const [idx, left] of settling) {
        const cell = grid[idx];
        const x = idx % cols;
        const y = (idx - x) / cols;
        if (left <= 0) { if (cell) cell.glitch = null; restore(idx); settling.delete(idx); continue; }
        settling.set(idx, left - 1);
        if (cell && cell.glitch && left > 1) put(x, y, cell.glitch, 0.3 + cell.light * 0.6, 1);
        else { if (cell) cell.glitch = null; restore(idx); }
      }
      hot = next;

      rain(dt);

      // Waves: on a strong hit a clear band of distortion runs through the mark.
      //   bass  -> a ring from the centre outwards
      //   highs -> a band from the top downwards
      //   mids  -> a band from one side across
      const W = cols * CELL_W;
      const H = rows * CELL_H;
      const THRESHOLD = [0.45, 0.65, 0.8];
      const COOLDOWN = [380, 800, 1200];
      for (let z = 0; z < 3; z++) {
        const fire = z === 0 ? bassHit(now) : (level[z] > THRESHOLD[z] && prevLevel[z] <= THRESHOLD[z] && now - lastWave[z] > COOLDOWN[z]);
        if (fire) {
          lastWave[z] = now;
          if (z === 0) spawnBass(Math.min(1, level[0]), now);
          else waves.push({ z, t0: now, flip: Math.random() < 0.5 });
        }
        prevLevel[z] = level[z];
      }
      const band = new Map(); // idx -> 0 front edge, 1 body, 2 afterglow
      for (let w = waves.length - 1; w >= 0; w--) {
        const wave = waves[w];
        const age = (now - wave.t0) / 1000;
        const finished = wave.z === 0
          ? (wave.kind === 'wedge' ? age * wave.speed / 200 > Math.PI * 1.1 : age * wave.speed > centre.r * 1.7)
          : wave.z === 2 ? age * 1100 > H + 60 : age * 1000 > W + 60;
        if (finished) { waves.splice(w, 1); continue; }
        for (const cell of cells) {
          const px = (cell.x + 0.5) * CELL_W;
          const py = (cell.y + 0.5) * CELL_H;
          let inside;
          let lv = 1;
          if (wave.z === 0) {
            const dx = px - wave.ox;
            const dy = py - wave.oy;
            const reach = age * wave.speed;
            if (wave.kind === 'ring') {
              // The ring has a bright front edge, a body of random symbols and a calmer afterglow behind it.
              const d = Math.hypot(dx, dy) - reach;
              inside = Math.abs(d) < wave.thick;
              lv = d > wave.thick * 0.3 ? 0 : d < -wave.thick * 0.3 ? 2 : 1;
            }
            else if (wave.kind === 'cross') inside = (Math.abs(dy) < wave.thick * 0.7 && Math.abs(dx) < reach) || (Math.abs(dx) < wave.thick * 0.7 && Math.abs(dy) < reach);
            else {
              const turn = wave.ang0 + wave.dir * age * wave.speed / 200;
              let diff = Math.atan2(dy, dx) - turn;
              diff = Math.atan2(Math.sin(diff), Math.cos(diff));
              inside = Math.abs(diff) < 0.22 + wave.power * 0.2 && Math.hypot(dx, dy) < centre.r * 1.4;
            }
          }
          else if (wave.z === 2) inside = Math.abs(py - (age * 1100 - 30)) < 14;
          else inside = Math.abs(px - (wave.flip ? W - age * 1000 : age * 1000)) < 14;
          if (inside && (!band.has(cell.idx) || lv < band.get(cell.idx))) band.set(cell.idx, lv);
        }
      }
      for (let c = chunks.length - 1; c >= 0; c--) {
        const chunk = chunks[c];
        if (--chunk.ttl < 0) { chunks.splice(c, 1); continue; }
        for (let y = Math.max(0, chunk.y0); y < Math.min(rows, chunk.y0 + chunk.h); y++) {
          for (let x = Math.max(0, chunk.x0); x < Math.min(cols, chunk.x0 + chunk.w); x++) if (grid[y * cols + x] && !band.has(y * cols + x)) band.set(y * cols + x, 1);
        }
      }
      for (const idx of waveCells.keys()) {
        const cell = grid[idx];
        if (!band.has(idx) && cell && !hot.has(idx) && !settling.has(idx)) paintBase(cell);
      }
      for (const [idx, lv] of band) {
        const cell = grid[idx];
        if (hot.has(idx) || settling.has(idx)) continue;
        if (lv === 0) put(cell.x, cell.y, HEAVY[(Math.random() * HEAVY.length) | 0], 1, 1.25);
        else if (lv === 2) put(cell.x, cell.y, CHARS[Math.min(CHARS.length - 1, cell.base + 1)], 0.95, 1);
        else if (Math.random() < 0.85) put(cell.x, cell.y, scramble(), 0.85 + cell.light * 0.15, 1);
      }
      waveCells = band;

      // Bass: a share of the cells change character on every step, more with the beat, pushed towards brighter ones.
      const count = Math.ceil(cells.length * (0.012 + level[0] * 0.26));
      for (let n = 0; n < count; n++) {
        const cell = cells[(Math.random() * cells.length) | 0];
        if (hot.has(cell.idx) || settling.has(cell.idx) || waveCells.has(cell.idx)) continue;
        const shift = Math.random() < 0.5 ? -1 : (Math.random() < 0.5 ? 0 : 1) + Math.round(level[0] * 2);
        cell.pick = Math.max(0, Math.min(CHARS.length - 1, cell.base + shift));
        paintBase(cell);
      }
    }, 1000 / FPS);
  }

  // The canvases never take pointer events, so listen on the window.
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
    parallax.tx = e.clientX / innerWidth - 0.5;
    parallax.ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.on = false; });
  window.addEventListener('pointerdown', (e) => { ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now() }); }, { passive: true });

  new MutationObserver(() => {
    const next = themeColour();
    if (next === colour) return;
    colour = next;
    for (const ctx of ctxs) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    for (const cell of cells) paintBase(cell);
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // For testing by hand: _glyphWave(0, power) bass hit (power 0..1), _glyphWave(1) mids, _glyphWave(2) highs.
  window._glyphWave = (z = 0, power = 0.5 + Math.random() * 0.5) => { if (z === 0) spawnBass(power, performance.now()); else waves.push({ z, t0: performance.now(), flip: Math.random() < 0.5 }); };

  // Small screens: the mark sits behind the text, so it fades out as the page scrolls.
  const scene = document.querySelector('.scene-center');
  scene?.addEventListener('scroll', () => {
    const faded = innerWidth < 900 ? String(0.55 * Math.max(0, 1 - scene.scrollTop / 200)) : '';
    for (const c of layers) c.style.opacity = faded;
  }, { passive: true });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(run, 200);
  });

  const start = () => (document.fonts && document.fonts.load
    ? document.fonts.load('500 12px "Geist Mono"').catch(() => { }).then(run)
    : run());

  if (useStar) {
    star = new Image();
    star.addEventListener('load', start);
    star.addEventListener('error', () => { star = null; });
    star.src = 'assets/img/bg-3d.jpg';
  } else {
    start();
  }
})();
