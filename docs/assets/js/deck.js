/*
 * Scrolling opens the sections one after the other: each grows out of a hexagon in the middle, seen
 * through a fisheye lens that flattens as the hexagon fills the screen, while the section behind it
 * moves toward the viewer. With reduced motion, or on very low windows where a section would not fit,
 * they are ordinary sections below each other.
 * Loads after projects.js and year.js, because it waits for their promises.
 */
Promise.all([site.panels, site.year]).then(([projects]) => {
  document.documentElement.classList.add('is-ready');
  const deck = document.getElementById('deck');
  const stage = document.getElementById('stage');
  const hero = stage.querySelector('.hero');
  const sheets = [...stage.querySelectorAll('.sheet:not([hidden])')].map((section) => ({ section }));
  const items = [...projects, ...sheets].map((item) => ({ ...item, layer: item.section.querySelector('.layer') }));
  const STEP = 1.35; // screens of scrolling per section
  const GROW = 0.9; // the part of a step in which the hexagon opens
  const fits = matchMedia('(min-height: 600px)');
  let open = false;

  const start = (k) => k * STEP + 0.02;
  const ease = (x) => x * x * (3 - 2 * x);
  const lens = makeLens();

  /*
   * The lens is an SVG filter that reads every pixel from closer to the centre: a point at distance d
   * (1 = rim) shows what is at d², so the middle is magnified and the rim is squeezed. The shift is
   * drawn into a small image once: red holds the horizontal part, green the vertical part.
   * Safari does not run this kind of filter on page content reliably; there the hexagon opens without it.
   */
  function makeLens() {
    if (/^((?!chrome|chromium|android).)*safari/i.test(navigator.userAgent)) return null;
    const SIZE = 256;
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    const map = ctx.createImageData(SIZE, SIZE);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const dx = (x + 0.5) / SIZE * 2 - 1;
        const dy = (y + 0.5) / SIZE * 2 - 1;
        const d = Math.hypot(dx, dy);
        const shift = d < 1 ? (d * d - d) * 4 / d : 0; // -1 to 1 once multiplied by the direction
        const at = (y * SIZE + x) * 4;
        map.data[at] = 127.5 + dx * shift * 127.5;
        map.data[at + 1] = 127.5 + dy * shift * 127.5;
        map.data[at + 3] = 255;
      }
    }
    ctx.putImageData(map, 0, 0);
    const holder = document.createElement('div');
    holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fisheye" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feImage href="${canvas.toDataURL()}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    document.body.append(holder.firstChild);
    const filter = document.getElementById('fisheye');
    const [image, displace] = filter.children;
    const set = (el, values) => { for (const [name, value] of Object.entries(values)) el.setAttribute(name, value.toFixed(1)); };
    return (layer, w, h, r, strength, scale) => {
      const x = Math.min(r, w / 2 / scale); // no need to work outside the screen
      const y = Math.min(r, h / 2 / scale);
      set(filter, { x: w / 2 - x, y: h / 2 - y, width: x * 2, height: y * 2 });
      set(image, { x: w / 2 - r, y: h / 2 - r, width: r * 2, height: r * 2 });
      set(displace, { scale: r * 0.5 * strength }); // 0.5 = twice the largest d - d²
      layer.style.filter = 'url(#fisheye)';
    };
  }

  function layout() {
    open = !site.reduced && fits.matches;
    document.documentElement.classList.toggle('is-deck', open);
    deck.style.height = open ? `${(items.length * STEP + 1) * stage.offsetHeight}px` : '';
    if (!open) {
      hero.style.transform = '';
      for (const { section, layer } of items) { section.style.clipPath = ''; layer.style.transform = ''; layer.style.filter = ''; delete section.dataset.off; }
    }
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
    const progress = items.map((_, k) => Math.min(1, Math.max(0, (at - start(k)) / GROW)));
    site.heroCovered = progress[0] === 1;
    hero.style.transform = progress[0] && progress[0] < 1 ? `scale(${1 + ease(progress[0]) * 0.5})` : '';

    items.forEach((item, k) => {
      const p = progress[k];
      const { section, layer } = item;
      if (item.scene && at > start(k) - 1.2) site.loadScene(item);
      if (p === 0 || progress[k + 1] === 1) { section.dataset.off = ''; layer.style.filter = ''; return; }
      delete section.dataset.off;
      const next = progress[k + 1] || 0;
      if (p === 1) {
        section.style.clipPath = '';
        layer.style.filter = '';
        layer.style.transform = next ? `scale(${1 + ease(next) * 0.4})` : '';
        return;
      }
      const r = full * ease(p);
      const scale = 0.5 + ease(p) * 0.5;
      const turn = (1 - ease(p)) * -1.4;
      layer.style.transform = `scale(${scale})`;
      lens?.(layer, layer.clientWidth, layer.clientHeight, r / scale, 0.85 * (1 - ease(p) ** 2.5), scale);
      section.style.clipPath = `polygon(${Array.from({ length: 6 }, (_, i) => {
        const a = turn + (i * Math.PI) / 3;
        return `${(w / 2 + r * Math.sin(a)).toFixed(1)}px ${(h / 2 - r * Math.cos(a)).toFixed(1)}px`;
      }).join(',')})`;
    });
  }

  const goTo = (k) => {
    if (open) scrollTo({ top: deck.offsetTop + (start(k) + GROW + 0.1) * stage.offsetHeight, behavior: 'smooth' });
    else items[k].section.scrollIntoView({ behavior: site.reduced ? 'auto' : 'smooth' });
  };
  document.getElementById('toProjects').addEventListener('click', (e) => { e.preventDefault(); goTo(0); });
  // Keyboard: focusing something in a closed section opens that section.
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
    for (const e of entries) if (e.isIntersecting && !open) site.loadScene(projects.find((p) => p.section === e.target));
  }, { rootMargin: '600px' });
  projects.forEach(({ section }) => near.observe(section));

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', layout);
  layout();
});
