/*
 * The site plays by itself: it walks through the sections, and the ones with something to do show it
 * (site.demos). It starts after 40 seconds without any input, or with the button at the top. Any input
 * ends it; after the button, moving the mouse alone does not. Music never starts by itself.
 * Also here: clicking an empty spot throws a few shapes.
 */
(() => {
  const IDLE = 40000;
  const STAY = 6500; // how long a section stays
  const DEMO = 1700; // time between two steps of a demo
  const button = document.getElementById('autoButton');
  const note = document.getElementById('autoNote');
  let idle = 0;
  let timers = [];
  let byButton = false;
  let running = null; // the demo of the section on screen
  site.auto = false;

  function endDemo() {
    running?.stop?.();
    running = null;
  }
  function visit(k) {
    endDemo();
    timers.forEach(clearTimeout);
    timers = [];
    const { items, goTo } = site.deck;
    const target = k >= items.length ? -1 : k;
    const travel = target < 0 ? 2600 : 1700;
    goTo(target, travel);
    const demo = site.demos[items[target]?.id];
    let stay = STAY;
    if (demo) {
      const steps = 5;
      stay = 900 + steps * DEMO + 600;
      for (let i = 0; i < steps; i++) timers.push(setTimeout(() => { running = demo; demo(i); }, travel + 900 + i * DEMO));
    }
    timers.push(setTimeout(() => visit(target + 1), travel + stay));
  }

  function set(on, fromButton = false) {
    if (on === site.auto || (on && !site.deck?.open)) return;
    site.auto = on;
    byButton = fromButton;
    timers.forEach(clearTimeout);
    timers = [];
    label();
    if (on) visit(site.deck.current + 1);
    else { endDemo(); site.deck.stop(); wait(); }
  }
  function wait() {
    clearTimeout(idle);
    if (!site.reduced) idle = setTimeout(() => { if (document.hidden || document.getElementById('terminal').open) wait(); else set(true); }, IDLE);
  }

  function label() {
    button.dataset.tr = site.auto ? 'Durdur' : 'Oynat';
    button.dataset.en = site.auto ? 'Stop' : 'Autoplay';
    button.textContent = button.dataset[site.lang];
    button.setAttribute('aria-pressed', String(site.auto));
    note.hidden = !site.auto;
    note.textContent = byButton ? site.t('Kendi kendine oynuyor. Durdurmak için tıkla.', 'Playing by itself. Click to stop.') : site.t('Kendi kendine oynuyor. Durdurmak için fareyi oynat.', 'Playing by itself. Move the mouse to stop.');
  }

  button.addEventListener('click', (e) => { if (e.isTrusted || !site.auto) set(!site.auto, true); });
  site.autoplay = (on) => set(on, true);
  let moved = null;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    // Browsers also send this when the page moves below a resting mouse.
    if (moved && Math.hypot(e.screenX - moved.x, e.screenY - moved.y) < 4) return;
    const first = !moved;
    moved = { x: e.screenX, y: e.screenY };
    if (site.auto && !byButton && !first) set(false);
    if (!site.auto) wait();
  }, { passive: true });
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    addEventListener(type, (e) => {
      if (site.auto && !e.target.closest?.('#autoButton')) set(false);
      if (!site.auto) wait();
    }, { passive: true });
  }
  document.addEventListener('language', label);
  document.addEventListener('deck', () => { button.hidden = !site.deck.open; wait(); });
  addEventListener('resize', () => { if (site.deck) button.hidden = !site.deck.open; });
  label();

  // ── shapes on click ──
  const SHAPES = ['circle(50%)', 'polygon(50% 0, 100% 100%, 0 100%)', 'inset(8%)', 'polygon(50% 0, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)', 'polygon(35% 0, 65% 0, 65% 35%, 100% 35%, 100% 65%, 65% 65%, 65% 100%, 35% 100%, 35% 65%, 0 65%, 0 35%, 35% 35%)'];
  const COLOURS = ['#c4201a', '#2bd987', '#3f74e8', '#f3f5f8', '#f2b705', '#111215'];
  addEventListener('click', (e) => {
    if (site.reduced || !e.isTrusted || e.target.closest('button, a, input, dialog, .player, #comb')) return;
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('i');
      const size = 14 + Math.random() * 26;
      el.className = 'spark';
      el.style.cssText = `left:${e.clientX - size / 2}px;top:${e.clientY - size / 2}px;width:${size}px;height:${size}px;background:${COLOURS[i % COLOURS.length]};clip-path:${SHAPES[i % SHAPES.length]}`;
      document.body.append(el);
      const a = (i / 12) * Math.PI * 2 + Math.random() * 0.5;
      const d = 90 + Math.random() * 130;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d;
      el.animate([{ transform: 'scale(0)' }, { transform: `translate(${x}px, ${y}px) rotate(${Math.random() * 360}deg)`, offset: 0.55 }, { transform: `translate(${x * 1.15}px, ${y + 90}px) rotate(${Math.random() * 720}deg) scale(0)` }], { duration: 900, easing: 'cubic-bezier(.2, .8, .4, 1)' }).onfinish = () => el.remove();
    }
  });
})();
