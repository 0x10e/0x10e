/*
 * A name as a picture: every letter becomes one ring. The number of the letter (its Unicode code
 * point) picks the colour, the thickness and the speed, so the same name always gives the same picture.
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const section = $('letters');
  const canvas = $('rings');
  const input = $('lettersInput');
  const ctx = canvas.getContext('2d');
  let rings = [];
  let changed = 0;

  // 137.5° is the golden angle: neighbouring numbers get colours that are far apart.
  const hue = (n) => (n * 137.508) % 360;
  const colour = (n) => `hsl(${hue(n).toFixed(0)} ${70 + (n % 4) * 8}% ${46 + (n % 5) * 6}%)`;

  function read() {
    const codes = [...input.value].filter((c) => c.trim()).map((c) => c.codePointAt(0));
    const total = codes.reduce((sum, n) => sum + 5 + (n % 7), 0) || 1;
    rings = codes.map((n) => ({ n, size: (5 + (n % 7)) / total }));
    section.style.setProperty('--bg', `hsl(${hue(codes[0] ?? 48).toFixed(0)} 55% 14%)`);
    $('codes').replaceChildren(...[...input.value].filter((c) => c.trim()).map((c) => {
      const li = document.createElement('li');
      const letter = document.createElement('b');
      const n = c.codePointAt(0);
      letter.textContent = c;
      li.style.setProperty('--c', colour(n));
      li.append(letter, `0x${n.toString(16).toUpperCase()}`);
      return li;
    }));
    $('lettersSave').disabled = !codes.length;
    changed = performance.now();
  }

  // Rings from the outside in; each is a slightly bent circle, turning at its own speed.
  function paint(c, x, y, radius, time, grow) {
    let outer = 1;
    rings.forEach(({ n, size }, k) => {
      const r = radius * outer * Math.min(1, Math.max(0, grow * 1.6 - k * 0.09)) ** 0.5;
      const waves = 2 + (n % 5);
      const bend = 0.012 + (n % 3) * 0.012;
      const turn = time * (0.12 + (n % 6) * 0.05) * (k % 2 ? 1 : -1);
      c.fillStyle = colour(n);
      c.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const rr = r * (1 + bend * Math.sin(a * waves + turn * waves));
        c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
      }
      c.fill();
      outer -= size * 0.94;
    });
  }

  function draw(now) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const narrow = w <= 820;
    const pulse = 1 + (site.bass || 0) * 0.05;
    paint(ctx, narrow ? w / 2 : w * 0.83, narrow ? h * 0.79 : h / 2, (narrow ? Math.min(w * 0.62, h * 0.3) : Math.min(w * 0.31, h * 0.6)) * pulse, now / 1000, site.reduced ? 1 : Math.min(1, (now - changed) / 700));
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden || section.dataset.off !== undefined) return;
    const box = section.getBoundingClientRect();
    if (box.bottom > 0 && box.top < innerHeight) draw(now);
  }

  input.addEventListener('input', () => { read(); if (site.reduced) draw(0); });
  $('lettersSave').addEventListener('click', () => {
    const picture = document.createElement('canvas');
    picture.width = 1600;
    picture.height = 1600;
    const c = picture.getContext('2d');
    c.fillStyle = `hsl(${hue(rings[0].n).toFixed(0)}, 55%, 14%)`;
    c.fillRect(0, 0, 1600, 1600);
    paint(c, 800, 800, 700, 0, 1);
    picture.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${input.value.replace(/[^\p{L}\p{N}]+/gu, '-') || '0x10e'}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  });
  const label = () => input.setAttribute('aria-label', site.t('Adın', 'Your name'));
  document.addEventListener('language', label);
  label();

  const NAMES = ['Rustproof', 'Android Lab', 'OnyxColor', 'OnyxDPI', '0x10e'];
  let typed = null; // what the visitor had written before autoplay
  site.demos.letters = (step) => { typed ??= input.value; input.value = NAMES[step % NAMES.length]; read(); };
  site.demos.letters.stop = () => { if (typed !== null) { input.value = typed; typed = null; read(); } };

  read();
  if (site.reduced) { new ResizeObserver(() => draw(0)).observe(canvas); } else requestAnimationFrame(tick);
})();
