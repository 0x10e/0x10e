/*
 * How a section opens. Every effect gets the size of the screen and the progress p (0 to 1) and
 * returns the shape that is already visible as an SVG path, plus optionally
 *   scale     size of the content while opening
 *   lens      [name, strength, x, y, w, h]: a distortion of the content, see LENSES
 *   filter    an extra CSS filter
 * At p = 1 deck.js removes all of it, so every effect has to end on the plain, full section.
 */
site.effects = (() => {
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => x * x * (3 - 2 * x);
  const out = (x) => 1 - (1 - x) ** 3;
  const f = (v) => v.toFixed(1);
  const rect = (x, y, w, h) => (w > 0 && h > 0 ? `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z` : '');
  const circle = (x, y, r) => (r > 0 ? `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2 * r)} 0z` : '');
  // The shape between a circle and a square; cover() is the size at which it fills the screen.
  const squircle = (x, y, r) => `M${Array.from({ length: 48 }, (_, i) => {
    const a = (i * Math.PI) / 24;
    const edge = r * (Math.sin(a) ** 4 + Math.cos(a) ** 4) ** -0.25;
    return `${f(x + edge * Math.sin(a))} ${f(y - edge * Math.cos(a))}`;
  }).join('L')}z`;
  const cover = (w, h) => ((w / 2) ** 4 + (h / 2) ** 4) ** 0.25 + 4;
  const around = (w, h, r) => [w / 2 - r, h / 2 - r, r * 2, r * 2];

  const EFFECTS = {
    // out of an app icon: a squircle with a fisheye lens
    squircle({ w, h, p }) {
      const r = cover(w, h) * ease(p);
      return { path: squircle(w / 2, h / 2, r), scale: 0.5 + ease(p) * 0.5, lens: ['fisheye', 0.85 * (1 - ease(p) ** 2.5), ...around(w, h, r)] };
    },
    // the plate of Rustproof: 18 slices fill up like the sets of a workout
    plate({ w, h, p }) {
      const r = Math.hypot(w, h) / 2 + 4;
      const slices = 18;
      let path = '';
      for (let i = 0; i < slices; i++) {
        const t = out(clamp((p - (i / slices) * 0.7) / 0.3));
        if (!t) continue;
        const a = (i / slices) * Math.PI * 2;
        const b = a + (Math.PI * 2) / slices + 0.004;
        const rr = r * t * 1.03;
        path += `M${f(w / 2)} ${f(h / 2)}L${f(w / 2 + rr * Math.sin(a))} ${f(h / 2 - rr * Math.cos(a))}L${f(w / 2 + rr * Math.sin(b))} ${f(h / 2 - rr * Math.cos(b))}z`;
      }
      return { path, scale: 0.85 + 0.15 * out(p) };
    },
    // building blocks that are laid out like the parts of a screen
    tiles({ w, h, p }) {
      const size = Math.max(64, w / 14);
      const cols = Math.ceil(w / size);
      const rows = Math.ceil(h / size);
      let path = '';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const t = out(clamp((p - ((x + y) / (cols + rows - 2)) * 0.6) / 0.4));
          const s = (size + 1) * t;
          path += rect(x * size + (size - s) / 2, y * size + (size - s) / 2, s, s);
        }
      }
      return { path, scale: 1.12 - 0.12 * out(p) };
    },
    // the colour bands of OnyxColor drop in from both sides and fill with colour
    bands({ w, h, p }) {
      const count = 14;
      let path = '';
      for (let i = 0; i < count; i++) {
        const t = ease(clamp((p - (i / count) * 0.45) / 0.55));
        path += rect((i * w) / count, i % 2 ? h * (1 - t) : 0, w / count + 1, h * t);
      }
      return { path, filter: `saturate(${f(p * p)}) contrast(${(2 - p).toFixed(2)})` };
    },
    // the packets of OnyxDPI: torn into rows that find their place again
    packets({ w, h, p }) {
      const rows = 12;
      let path = '';
      for (let i = 0; i < rows; i++) {
        const t = ease(clamp((p - ((i * 5) % rows) / rows * 0.4) / 0.6));
        const long = w * t;
        const gap = w * 0.09 * (1 - t);
        const y = (i * h) / rows;
        const piece = t ? Math.min(w - long, w * 0.12) : 0;
        const left = i % 2 === 0;
        path += rect(left ? 0 : w - long, y, long, h / rows + 1) + rect(left ? long + gap : w - long - gap - piece, y, piece, h / rows + 1);
      }
      return { path, lens: ['rows', (1 - ease(p)) * 0.9, 0, 0, w, h] };
    },
    // a blind with one slat for every release
    slats({ w, h, p }) {
      const count = 7;
      let path = '';
      for (let i = 0; i < count; i++) path += rect(0, (i * h) / count, w, (h / count + 1) * ease(clamp((p - (i / count) * 0.4) / 0.6)));
      return { path, scale: 1.06 - 0.06 * p };
    },
    // cells that grow from the middle, like the commits inside
    cells({ w, h, p }) {
      const size = Math.max(80, w / 12);
      const far = Math.hypot(w, h) / 2 + size;
      let path = '';
      for (let y = size / 2; y < h + size / 2; y += size) {
        for (let x = size / 2; x < w + size / 2; x += size) {
          const t = out(clamp((p - (Math.hypot(x - w / 2, y - h / 2) / far) * 0.6) / 0.4));
          if (t) path += squircle(x, y, size * 0.6 * t); // larger than its cell, so the gaps close
        }
      }
      return { path, scale: 0.9 + 0.1 * out(p) };
    },
    // three lights, red, green and blue, that run into each other
    lights({ w, h, p }) {
      const r = Math.hypot(w, h) * ease(p) ** 1.5 * 0.95;
      const away = Math.min(w, h) * 0.3;
      return { path: [0, 1, 2].map((i) => { const a = (i * 2 * Math.PI) / 3 + p * 1.5; return circle(w / 2 + away * Math.sin(a), h / 2 - away * Math.cos(a), r * (0.75 + i * 0.125)); }).join(''), scale: 0.8 + 0.2 * ease(p) };
    },
    // a drop falls into water
    ripple({ w, h, p }) {
      const r = (Math.hypot(w, h) / 2 + 4) * ease(p);
      return { path: circle(w / 2, h / 2, r), scale: 0.75 + 0.25 * ease(p), lens: ['ripple', (1 - p) ** 0.7, ...around(w, h, r * 1.05)] };
    },
    // a squircle whose content unwinds while it grows
    swirl({ w, h, p }) {
      return { path: squircle(w / 2, h / 2, cover(w, h) * ease(p)), scale: 0.6 + 0.4 * ease(p), lens: ['swirl', 1 - ease(p), ...around(w, h, Math.hypot(w, h) / 2)] };
    },
  };

  /*
   * A lens is an SVG filter that reads every pixel from somewhere else. How far away is drawn into a
   * small image once: red holds the horizontal part, green the vertical part, grey means "stay".
   * Each function gets a point of the lens (-1 to 1) and returns the shift in the same units; reach is
   * the largest shift it returns. Safari does not run this kind of filter on page content reliably;
   * there the shapes open without a lens.
   */
  const seeds = Array.from({ length: 12 }, (_, i) => Math.sin((i + 1) * 78.233) * 43758.5453 % 1);
  const LENSES = {
    fisheye: { reach: 0.25, shift: (x, y, d) => { const s = d < 1 ? d - 1 : 0; return [x * s, y * s]; } }, // shows d² at d
    ripple: { reach: 0.07, shift: (x, y, d) => { const s = d < 1 && d ? (Math.sin(d * Math.PI * 7) * 0.07 * (1 - d) ** 0.4) / d : 0; return [x * s, y * s]; } },
    swirl: { reach: 0.6, shift: (x, y, d) => { const a = d < 1 ? (1 - d) ** 2 * 2.4 : 0; return [(x * Math.cos(a) - y * Math.sin(a) - x), (x * Math.sin(a) + y * Math.cos(a) - y)]; } },
    rows: { reach: 0.3, shift: (x, y) => [seeds[Math.min(11, Math.floor((y + 1) * 6))] * 0.3, 0] },
  };
  const SIZE = 256;
  const supported = !/^((?!chrome|chromium|android).)*safari/i.test(navigator.userAgent);
  const filters = {};
  const holder = document.createElement('div');
  if (supported) {
    const byte = (v) => Math.round(127.5 + Math.min(1, Math.max(-1, v)) * 127.5);
    holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(LENSES).map(([name, { reach, shift }]) => {
      const canvas = document.createElement('canvas');
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext('2d');
      const map = ctx.createImageData(SIZE, SIZE);
      for (let at = 0; at < SIZE * SIZE; at++) {
        const x = (at % SIZE + 0.5) / SIZE * 2 - 1;
        const y = (Math.floor(at / SIZE) + 0.5) / SIZE * 2 - 1;
        const [sx, sy] = shift(x, y, Math.hypot(x, y));
        map.data.set([byte(sx / reach), byte(sy / reach), 0, 255], at * 4);
      }
      ctx.putImageData(map, 0, 0);
      return `<filter id="lens-${name}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${canvas.toDataURL()}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    }).join('')}</svg>`;
    document.body.append(holder.firstChild);
    for (const name of Object.keys(LENSES)) filters[name] = document.getElementById(`lens-${name}`);
  }
  const set = (el, values) => { for (const [name, value] of Object.entries(values)) el.setAttribute(name, value.toFixed(1)); };

  // Everything is measured on the screen, but the filter works before the content is scaled.
  function lens(w, h, scale, [name, strength, x, y, lw, lh]) {
    const filter = filters[name];
    if (!filter || strength < 0.004) return '';
    const local = (v, size) => size / 2 + (v - size / 2) / scale;
    const box = { x: local(x, w), y: local(y, h), width: lw / scale, height: lh / scale };
    const left = Math.max(box.x, local(0, w));
    const top = Math.max(box.y, local(0, h));
    set(filter, { x: left, y: top, width: Math.min(box.x + box.width, local(w, w)) - left, height: Math.min(box.y + box.height, local(h, h)) - top });
    set(filter.children[0], box);
    set(filter.children[1], { scale: box.width * LENSES[name].reach * strength });
    return `url(#lens-${name})`;
  }

  return {
    names: Object.keys(EFFECTS),
    ease,
    apply(name, section, layer, w, h, p) {
      const e = EFFECTS[name]({ w, h, p });
      const scale = e.scale ?? 1;
      section.style.clipPath = `path('${e.path || 'M0 0z'}')`;
      layer.style.transform = scale === 1 ? '' : `scale(${scale.toFixed(4)})`;
      layer.style.filter = [e.lens && lens(w, h, scale, e.lens), e.filter].filter(Boolean).join(' ');
    },
    clear(section, layer) {
      section.style.clipPath = '';
      layer.style.filter = '';
      layer.style.transform = '';
    },
  };
})();
