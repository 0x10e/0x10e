/*
 * Scrolling opens the sections one on top of the other, each with its own effect (effects.js). When
 * the scrolling stops in the middle of an effect, the page finishes it, so a section is always either
 * open or closed. With reduced motion, or on very low windows where a section would not fit, they are
 * ordinary sections below each other.
 * Loads after the scripts that fill the sections, because it waits for their promises.
 */
Promise.all([site.panels, site.year]).then(([projects]) => {
  document.documentElement.classList.add('is-ready');
  const $ = (id) => document.getElementById(id);
  const deck = $('deck');
  const stage = $('stage');
  const hero = stage.querySelector('.hero');
  const EFFECT = { rustproof: 'hexagon', moves: 'plate', 'android-lab': 'tiles', onyxcolor: 'bands', onyxdpi: 'packets', releases: 'slats', year: 'honeycomb', guess: 'lights', letters: 'ripple', contact: 'swirl' };
  const items = [...stage.querySelectorAll(':scope > .panel, :scope > .sheet:not([hidden])')].map((section, k) => {
    const id = section.dataset.project ?? section.id;
    return { id, section, layer: section.querySelector('.layer'), effect: EFFECT[id] ?? site.effects.names[k % site.effects.names.length] };
  });
  const { ease } = site.effects;
  const STEP = 1.3; // screens of scrolling per section
  const GROW = 0.85; // the part of a step in which the section opens
  const fits = matchMedia('(min-height: 600px)');
  let open = false;
  let current = -1; // index of the section on screen, -1 for the first screen

  const start = (k) => k * STEP + 0.02;
  // Where section k is completely open and the next one has not started; k = -1 is the top.
  const place = (k) => (k < 0 ? 0 : deck.offsetTop + (start(k) + GROW + 0.04) * stage.offsetHeight);

  function layout() {
    open = !site.reduced && fits.matches;
    document.documentElement.classList.toggle('is-deck', open);
    deck.style.height = open ? `${(items.length * STEP + 1) * stage.offsetHeight}px` : '';
    if (!open) {
      hero.style.transform = '';
      for (const { section, layer } of items) { site.effects.clear(section, layer); delete section.dataset.off; }
    }
    update();
  }

  function mark(k) {
    if (k === current) return;
    current = k;
    [...rail.children].forEach((b, i) => (i === k + 1 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    document.dispatchEvent(new Event('section'));
  }

  function update() {
    if (!open) {
      site.heroCovered = hero.getBoundingClientRect().bottom < 0;
      mark(items.findLastIndex(({ section }) => section.getBoundingClientRect().top < innerHeight / 2));
      return;
    }
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const at = -deck.getBoundingClientRect().top / h;
    const progress = items.map((_, k) => Math.min(1, Math.max(0, (at - start(k)) / GROW)));
    site.heroCovered = progress[0] === 1;
    hero.style.transform = progress[0] && progress[0] < 1 ? `scale(${1 + ease(progress[0]) * 0.5})` : '';

    items.forEach((item, k) => {
      const p = progress[k];
      const { section, layer } = item;
      if (at > start(k) - 1.2) site.loadScene(section);
      if (p === 0 || progress[k + 1] === 1) { section.dataset.off = ''; site.effects.clear(section, layer); return; }
      delete section.dataset.off;
      if (p < 1) { site.effects.apply(item.effect, section, layer, w, h, p); return; }
      site.effects.clear(section, layer);
      const next = progress[k + 1] || 0;
      if (next) layer.style.transform = `scale(${1 + ease(next) * 0.25})`;
    });
    mark(progress.findLastIndex((p) => p > 0.5));
  }

  // ── moving there ──
  let gliding = 0;
  function glide(y, ms) {
    cancelAnimationFrame(gliding);
    const from = scrollY;
    const begin = performance.now();
    if (Math.abs(y - from) < 1) { gliding = 0; return; }
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - begin) / ms));
      scrollTo(0, from + (y - from) * ease(t));
      gliding = t < 1 ? requestAnimationFrame(step) : 0;
    };
    gliding = requestAnimationFrame(step);
  }
  const goTo = (k, ms = 1100) => {
    const target = Math.max(-1, Math.min(items.length - 1, k));
    if (open) glide(place(target), ms);
    else (items[target]?.section ?? hero).scrollIntoView({ behavior: site.reduced ? 'auto' : 'smooth' });
  };

  // Finish an effect that was left in the middle, in the direction of the last scroll.
  let last = scrollY;
  let direction = 1;
  let touching = false;
  let settling = 0;
  function settle() {
    if (!open || gliding || touching) return;
    const at = (scrollY - deck.offsetTop) / stage.offsetHeight;
    const k = Math.floor((at - 0.02) / STEP);
    const p = (at - start(k)) / GROW;
    if (k < 0 || k >= items.length || p <= 0 || p >= 1) return;
    const forward = direction > 0 ? p > 0.12 : p > 0.88;
    glide(forward ? place(k) : k ? place(k - 1) : 0, 350 + 650 * (forward ? 1 - p : p));
  }
  const later = () => { clearTimeout(settling); settling = setTimeout(settle, 160); };
  addEventListener('scroll', () => {
    if (scrollY !== last) direction = scrollY - last;
    last = scrollY;
    update();
    later();
  }, { passive: true });
  const stop = () => { cancelAnimationFrame(gliding); gliding = 0; later(); };
  addEventListener('wheel', stop, { passive: true });
  addEventListener('touchstart', () => { touching = true; stop(); }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) addEventListener(type, (e) => { touching = e.touches.length > 0; later(); }, { passive: true });

  // ── the list of sections at the edge, and the keyboard ──
  const rail = $('rail');
  const nameOf = (item) => (item ? projects.find((p) => p.section === item.section)?.section.querySelector('h2').textContent ?? {
    moves: site.t('Hareketler', 'Exercises'), releases: site.t('Son sürümler', 'Latest releases'), year: site.t('Commitler', 'Commits'), guess: site.t('Renk oyunu', 'Colour game'), letters: site.t('Adın', 'Your name'), contact: site.t('Bana ulaş', 'Find me'),
  }[item.id] ?? item.id : site.t('Başlangıç', 'Start'));
  rail.append(...[null, ...items].map((item, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(document.createElement('span'));
    button.addEventListener('click', () => goTo(i - 1));
    return button;
  }));
  const label = () => {
    rail.setAttribute('aria-label', site.t('Bölümler', 'Sections'));
    [...rail.children].forEach((b, i) => { b.firstChild.textContent = nameOf(items[i - 1]); });
  };
  document.addEventListener('language', label);
  label();

  addEventListener('keydown', (e) => {
    if (!open || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input, dialog, .player')) return;
    const next = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey && !e.target.closest('button, a'));
    const previous = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey && !e.target.closest('button, a'));
    if (!next && !previous) return;
    e.preventDefault();
    if (!e.repeat) goTo(current + (next ? 1 : -1));
  });
  $('toProjects').addEventListener('click', (e) => { e.preventDefault(); goTo(0); });
  // Focusing something in a closed section with the Tab key opens that section.
  items.forEach(({ section }, k) => section.addEventListener('focusin', () => { if (open && section.dataset.off !== undefined) goTo(k); }));

  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    for (const { section, animate } of projects) {
      if (!animate || section.dataset.off !== undefined) continue;
      const box = section.getBoundingClientRect();
      if (box.bottom > 0 && box.top < innerHeight) animate(now / 1000);
    }
  }
  if (!site.reduced) requestAnimationFrame(tick);

  // Outside the deck the scenes load when they come near the screen.
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting && !open) site.loadScene(e.target);
  }, { rootMargin: '600px' });
  items.forEach(({ section }) => near.observe(section));

  site.deck = { items, goTo, stop, get open() { return open; }, get current() { return current; } };
  addEventListener('resize', layout);
  layout();
  document.dispatchEvent(new Event('deck'));
});
