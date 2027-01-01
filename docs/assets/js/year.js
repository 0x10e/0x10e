/*
 * The last 52 weeks: one squircle per commit, oldest on the left, in the colour of its
 * project. assets/activity.json is written by scripts/card.mjs; private repositories are left out.
 */
site.year = (async () => {
  const data = await fetch('assets/activity.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!data?.weeks) return;
  const $ = (id) => document.getElementById(id);
  const section = $('year');
  const canvas = $('comb');
  const ctx = canvas.getContext('2d');
  const REST = '#2a2e37';
  const series = data.projects.map((p) => ({ ...p, color: p.color ?? '#111215' }));
  const others = data.weeks.map((count, w) => Math.max(0, count - series.reduce((sum, s) => sum + s.weeks[w], 0)));
  series.push({ name: null, color: REST, weeks: others });
  const weekStart = (w) => new Date(Date.parse(data.until) - (data.weeks.length - w) * 7 * 864e5);

  const cells = [];
  data.weeks.forEach((_, week) => series.forEach((s, k) => { for (let i = 0; i < s.weeks[week]; i++) cells.push({ week, k }); }));
  if (!cells.length) return;
  section.hidden = false;

  let radius = 0;
  let width = 0;
  let height = 0;
  let picked = null; // the project chosen in the legend
  let hovered = null;
  let born = 0; // when the squircles start to appear
  let visible = false;

  function layout() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const room = height - 34; // the months stand below
    let rows = 1;
    for (radius = 60; radius > 3; radius -= 0.25) {
      rows = Math.floor(room / (radius * 2));
      if (rows > 0 && Math.ceil(cells.length / rows) * radius * 2 <= width) break;
    }
    cells.forEach((c, i) => {
      c.x = (Math.floor(i / rows) * 2 + 1) * radius;
      c.y = ((i % rows) * 2 + 1) * radius;
    });
    draw(performance.now());
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    const age = site.reduced ? 1e9 : now - born;
    for (const c of cells) {
      const grow = Math.min(1, Math.max(0, (age - (c.x / width) * 1100) / 450));
      if (!grow) continue;
      const r = radius * 0.88 * (1 - (1 - grow) ** 3);
      ctx.globalAlpha = picked === null || picked === c.k ? 1 : 0.16;
      ctx.fillStyle = series[c.k].color;
      site.squircle(ctx, c.x, c.y, r);
    }
    ctx.globalAlpha = 1;
    if (hovered) {
      ctx.fillStyle = '#f3f5f8';
      site.squircle(ctx, hovered.x, hovered.y, radius * 1.75);
      ctx.fillStyle = series[hovered.k].color;
      site.squircle(ctx, hovered.x, hovered.y, radius * 1.5);
    }
    ctx.fillStyle = '#111215';
    ctx.font = "500 15px 'Bricolage Grotesque', sans-serif";
    let month = -1;
    let last = -100;
    for (const c of cells) {
      const start = weekStart(c.week);
      if (start.getMonth() === month) continue;
      month = start.getMonth();
      if (c.x - last < 52 || c.x > width - 34) continue;
      last = c.x;
      ctx.fillText(start.toLocaleDateString(site.lang === 'en' ? 'en-GB' : 'tr-TR', { month: 'short' }), c.x - radius * 0.88, height - 6);
    }
  }

  function tick(now) {
    if (!visible) return;
    requestAnimationFrame(tick);
    if (section.dataset.off !== undefined) return; // not open yet, see deck.js
    born ||= now + 250;
    draw(now);
  }
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return;
    visible = entry.isIntersecting;
    if (!visible || site.reduced) return;
    requestAnimationFrame(tick);
  }, { threshold: 0.15 }).observe(canvas);

  const nameOf = (s) => s.name ?? site.t('Diğer depolar', 'Other repositories');
  function describe() {
    if (!hovered) { $('combText').textContent = site.t('Her kare bir commit. En eskisi solda.', 'Every square is one commit. The oldest are on the left.'); return; }
    const start = weekStart(hovered.week);
    const format = new Intl.DateTimeFormat(site.lang === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long' });
    $('combText').textContent = `${nameOf(series[hovered.k])}, ${format.formatRange(start, new Date(+start + 6 * 864e5))}`;
  }
  canvas.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const found = cells.find((c) => Math.hypot(c.x - x, c.y - y) < radius * 0.9) ?? null;
    if (found === hovered) return;
    hovered = found;
    describe();
    if (site.reduced) draw(0);
  });
  canvas.addEventListener('pointerleave', () => { hovered = null; describe(); if (site.reduced) draw(0); });

  function translate() {
    const total = site.number(cells.length);
    $('yearTitle').textContent = site.t(`Bir yılda ${total} commit`, `${total} commits in a year`);
    $('legend').replaceChildren(...series.map((s, k) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      const count = document.createElement('b');
      button.type = 'button';
      button.style.setProperty('--c', s.color);
      button.setAttribute('aria-pressed', String(picked === k));
      count.textContent = site.number(s.weeks.reduce((a, b) => a + b, 0));
      button.append(nameOf(s), count);
      button.addEventListener('click', () => {
        picked = picked === k ? null : k;
        [...$('legend').querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', String(picked === i)));
        if (site.reduced) draw(0);
      });
      item.append(button);
      return item;
    }));
    $('languages').replaceChildren(...data.languages.map((l) => {
      const item = document.createElement('li');
      const share = l.share.toLocaleString(site.lang === 'en' ? 'en-US' : 'tr-TR', { style: 'percent', maximumFractionDigits: 0 });
      item.style.setProperty('--share', Math.max(1, Math.round(l.share * 100)));
      item.textContent = `${l.name === 'Other' ? site.t('Diğer', 'Other') : l.name} ${share}`;
      return item;
    }));
    describe();
    draw(performance.now());
  }
  // Autoplay shows the projects one after the other.
  site.demos.year = (step) => { $('legend').querySelectorAll('button')[step % series.length].click(); };
  site.demos.year.stop = () => { if (picked !== null) $('legend').querySelectorAll('button')[picked].click(); };
  document.addEventListener('language', translate);
  new ResizeObserver(layout).observe(canvas);
  translate();
  layout();
  document.fonts.ready.then(() => draw(performance.now()));
})();
