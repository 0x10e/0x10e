/*
 * Mouse interaction for both layouts. Small on purpose: nothing here changes what is
 * readable, it only adds a sense of depth and light.
 *  - A soft halo follows the cursor.
 *  - Card layout: the card tilts a few degrees toward the cursor and a light moves across it.
 *  - Page layout: link rows light up under the cursor, following it along the row.
 *  - Card layout: the link buttons lean toward the cursor when it is close.
 * Skipped for touch input and for reduced motion.
 */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  if (reduced.matches || !fine.matches) return;

  const mode = document.documentElement.dataset.mode;
  const root = document.documentElement;
  const card = document.getElementById('unifiedCard');

  // Halo
  const halo = document.createElement('div');
  halo.className = 'cursor-halo';
  halo.setAttribute('aria-hidden', 'true');
  document.body.appendChild(halo);

  const target = { x: innerWidth / 2, y: innerHeight / 2 };
  const pos = { x: target.x, y: target.y };
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  let seen = false;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    target.x = e.clientX;
    target.y = e.clientY;
    if (!seen) { seen = true; halo.classList.add('on'); }

    const nx = e.clientX / innerWidth - 0.5;
    const ny = e.clientY / innerHeight - 0.5;
    tilt.tx = nx * 6; // degrees
    tilt.ty = ny * 5;

    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--sx', `${e.clientX - r.left}px`);
      card.style.setProperty('--sy', `${e.clientY - r.top}px`);
    }

    // Page layout: a light inside the link row under the cursor.
    const row = e.target.closest && e.target.closest('.uc-social-row .icon-nav-btn');
    if (row && mode === 'page') {
      const r = row.getBoundingClientRect();
      row.style.setProperty('--rx', `${e.clientX - r.left}px`);
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => { halo.classList.remove('on'); tilt.tx = 0; tilt.ty = 0; });
  document.addEventListener('pointerenter', () => { if (seen) halo.classList.add('on'); });

  // Over something clickable the halo tightens.
  document.addEventListener('pointerover', (e) => {
    halo.classList.toggle('tight', Boolean(e.target.closest && e.target.closest('a, button, [role="button"], input')));
  });

  const buttons = mode === 'card' ? [...document.querySelectorAll('.uc-social-row .icon-nav-btn')] : [];

  function frame() {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    pos.x += (target.x - pos.x) * 0.18;
    pos.y += (target.y - pos.y) * 0.18;
    halo.style.transform = `translate3d(${(pos.x - 160).toFixed(1)}px, ${(pos.y - 160).toFixed(1)}px, 0)`;

    if (card && mode === 'card') {
      tilt.x += (tilt.tx - tilt.x) * 0.08;
      tilt.y += (tilt.ty - tilt.y) * 0.08;
      card.style.setProperty('--ry', `${tilt.x.toFixed(2)}deg`);
      card.style.setProperty('--rx', `${(-tilt.y).toFixed(2)}deg`);
    }

    // Buttons lean toward the cursor when it is within 70px.
    for (const button of buttons) {
      const r = button.getBoundingClientRect();
      const dx = target.x - (r.left + r.width / 2);
      const dy = target.y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      const pull = d < 70 ? (1 - d / 70) * 5 : 0;
      button.style.translate = pull ? `${((dx / d) * pull).toFixed(1)}px ${((dy / d) * pull).toFixed(1)}px` : '';
    }
  }
  requestAnimationFrame(frame);
})();
