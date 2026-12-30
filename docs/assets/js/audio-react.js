/*
 * Sound-reactive 0x mark in the top-right corner, used by both layouts.
 * Turns slowly at rest and speeds up with the bass (window._beat, set by the bass detector in
 * script.js). Time based, so a dropped frame does not change the speed.
 * Motion blur: copies of the mark trail behind it, further apart and brighter the faster it turns.
 */
(() => {
  const logo = document.querySelector('.spin-logo');
  const audio = document.getElementById('localMusic');
  const main = logo && logo.querySelector('g');
  if (!logo || !main) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const GHOSTS = 8;
  const ghosts = Array.from({ length: GHOSTS }, () => {
    const ghost = main.cloneNode(true);
    ghost.setAttribute('opacity', '0');
    main.before(ghost);
    return ghost;
  });

  let angle = 0;
  let velocity = 18;
  let before = performance.now();

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0, (now - before) / 1000));
    before = now;
    if (reduced.matches || document.hidden) return;
    const playing = audio && !audio.paused;
    const target = 18 + (playing ? Math.pow(window._beat || 0, 1.5) * 420 : 0); // degrees per second
    velocity += (target - velocity) * (1 - Math.exp(-dt * (target > velocity ? 8 : 2)));
    angle = (angle + velocity * dt) % 360;
    main.setAttribute('transform', `rotate(${angle.toFixed(2)})`);

    const lag = velocity * 0.011; // degrees between copies
    const strength = Math.min(0.5, Math.max(0, velocity - 60) / 520);
    ghosts.forEach((ghost, i) => {
      ghost.setAttribute('transform', `rotate(${(angle - lag * (i + 1)).toFixed(2)})`);
      ghost.setAttribute('opacity', (strength * (1 - i / GHOSTS)).toFixed(3));
    });
  }
  requestAnimationFrame(tick);
})();
