/*
 * Scrolling opens the projects one after the other: each panel grows out of a hexagon in the middle
 * while the one behind it moves toward the viewer. With reduced motion, or on very low windows where
 * a panel would not fit, the panels are ordinary sections below each other.
 */
site.panels.then((panels) => {
  if (!panels.length) return;
  const deck = document.getElementById('deck');
  const stage = document.getElementById('stage');
  const hero = stage.querySelector('.hero');
  const STEP = 1.45; // screens of scrolling per project
  const GROW = 0.95; // the part of a step in which the hexagon opens
  const fits = matchMedia('(min-height: 600px)');
  let open = false;

  const start = (k) => k * STEP + 0.02;
  const ease = (x) => x * x * (3 - 2 * x);

  function layout() {
    open = !site.reduced && fits.matches;
    document.documentElement.classList.toggle('is-deck', open);
    deck.style.height = open ? `${(panels.length * STEP + 1) * stage.offsetHeight}px` : '';
    for (const { section } of panels) if (!open) { section.style.clipPath = ''; section.firstChild.style.transform = ''; delete section.dataset.off; }
    if (!open) hero.style.transform = '';
    update();
  }

  function update() {
    if (!open) {
      site.heroCovered = hero.getBoundingClientRect().bottom < 0;
      return;
    }
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const at = -deck.getBoundingClientRect().top / h;
    const full = Math.hypot(w, h) / 2 / 0.866;
    const progress = panels.map((_, k) => Math.min(1, Math.max(0, (at - start(k)) / GROW)));
    site.heroCovered = progress[0] === 1 || at > panels.length * STEP + 1;
    hero.style.transform = progress[0] && progress[0] < 1 ? `scale(${1 + ease(progress[0]) * 0.5})` : '';

    panels.forEach((item, k) => {
      const p = progress[k];
      const { section } = item;
      const covered = progress[k + 1] === 1;
      if (at > start(k) - 1.2) site.loadScene(item);
      if (p === 0 || covered) { section.dataset.off = ''; return; }
      delete section.dataset.off;
      const next = progress[k + 1] || 0;
      section.firstChild.style.transform = next ? `scale(${1 + ease(next) * 0.4})` : p < 1 ? `scale(${0.7 + ease(p) * 0.3})` : '';
      if (p === 1) { section.style.clipPath = ''; return; }
      const r = full * ease(p);
      const turn = (1 - ease(p)) * -1.4;
      section.style.clipPath = `polygon(${Array.from({ length: 6 }, (_, i) => {
        const a = turn + (i * Math.PI) / 3;
        return `${(w / 2 + r * Math.sin(a)).toFixed(1)}px ${(h / 2 - r * Math.cos(a)).toFixed(1)}px`;
      }).join(',')})`;
    });
  }

  const goTo = (k) => {
    if (open) scrollTo({ top: deck.offsetTop + (start(k) + GROW + 0.12) * stage.offsetHeight, behavior: 'smooth' });
    else panels[k].section.scrollIntoView({ behavior: site.reduced ? 'auto' : 'smooth' });
  };
  site.goToProject = goTo;
  document.getElementById('toProjects').addEventListener('click', (e) => { e.preventDefault(); goTo(0); });
  // Keyboard: focusing something in a closed panel opens that panel.
  panels.forEach(({ section }, k) => section.addEventListener('focusin', () => { if (open && section.dataset.off !== undefined) goTo(k); }));

  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    for (const { section, animate } of panels) {
      if (!animate || section.dataset.off !== undefined) continue;
      const box = section.getBoundingClientRect();
      if (box.bottom > 0 && box.top < innerHeight) animate(now / 1000);
    }
  }
  if (!site.reduced) requestAnimationFrame(tick);

  // Outside the deck the scenes load when they come near the screen.
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting && !open) site.loadScene(panels.find((p) => p.section === e.target));
  }, { rootMargin: '600px' });
  panels.forEach(({ section }) => near.observe(section));

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', layout);
  layout();
});
