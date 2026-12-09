/*
 * Entry screen.
 *  - "Hoşgeldin Ziyaretçi" decodes out of random symbols when the page opens and again on hover.
 *  - Under it, the visitor number from visitors.js.
 *  - A custom cursor (a dot and a ring) replaces the pointer while this screen is up; the ring grows
 *    over the button and is pulled a little towards it.
 */
(() => {
  const curtain = document.getElementById('entryCurtain');
  const welcome = document.getElementById('entryWelcome');
  const count = document.getElementById('entryCount');
  const hint = document.querySelector('.entry-hint');
  if (!curtain || !welcome) return;

  const lang = () => (typeof currentLang !== 'undefined' && currentLang === 'en' ? 'en' : 'tr');
  const TEXT = { tr: 'Hoşgeldin\nZiyaretçi', en: 'Welcome,\nVisitor' };
  const SYMBOLS = '0123456789!@#$%^&*<>~§±ΩΨ∑_';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;

  function decode() {
    const target = TEXT[lang()];
    welcome.textContent = target;
    if (reduced.matches) return;
    clearInterval(timer);
    let step = 0;
    const total = target.length * 4;
    timer = setInterval(() => {
      step++;
      const settled = Math.floor(step / 4);
      welcome.textContent = [...target].map((ch, i) => (i < settled || ch === ' ' || ch === '\n' ? ch : SYMBOLS[(Math.random() * SYMBOLS.length) | 0])).join('');
      if (step >= total) { clearInterval(timer); welcome.textContent = target; }
    }, 34);
  }
  setTimeout(decode, 300);
  curtain.addEventListener('pointerenter', decode);

  // Visitor number
  if (count && window.siteVisitors) {
    window.siteVisitors.then(({ count: n, shared }) => {
      if (!shared) return; // never claim a visitor number the counter did not give
      const formatted = n.toLocaleString(lang() === 'en' ? 'en-US' : 'tr-TR');
      count.textContent = lang() === 'en' ? `You are visitor #${formatted}` : `${formatted}. ziyaretçisin`;
      count.classList.add('is-ready');
    });
  }

  // Custom cursor
  if (matchMedia('(pointer: fine)').matches) {
    const ring = document.createElement('div');
    const dot = document.createElement('div');
    ring.className = 'entry-ring';
    dot.className = 'entry-dot';
    document.body.append(ring, dot);
    curtain.classList.add('has-cursor');

    const target = { x: innerWidth / 2, y: innerHeight * 0.7 };
    const pos = { x: target.x, y: target.y };
    let visible = false;
    let alive = true;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) { visible = true; ring.classList.add('on'); dot.classList.add('on'); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { visible = false; ring.classList.remove('on'); dot.classList.remove('on'); });

    function frame() {
      if (!alive) return;
      requestAnimationFrame(frame);
      if (curtain.style.display === 'none' || curtain.classList.contains('fading')) {
        alive = false;
        ring.remove();
        dot.remove();
        return;
      }
      let x = target.x;
      let y = target.y;
      let over = false;
      if (hint) {
        const r = hint.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.hypot(x - cx, y - cy);
        if (d < 110) { x += (cx - x) * 0.22; y += (cy - y) * 0.22; }
        over = x > r.left && x < r.right && y > r.top && y < r.bottom;
      }
      pos.x += (x - pos.x) * 0.2;
      pos.y += (y - pos.y) * 0.2;
      ring.style.transform = `translate3d(${(pos.x - 20).toFixed(1)}px, ${(pos.y - 20).toFixed(1)}px, 0) scale(${over ? 1.7 : 1})`;
      ring.classList.toggle('over', over);
      dot.style.transform = `translate3d(${(target.x - 3).toFixed(1)}px, ${(target.y - 3).toFixed(1)}px, 0)`;
    }
    requestAnimationFrame(frame);
  }
})();
