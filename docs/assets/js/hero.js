/*
 * The first screen: the icons of the apps in columns that glide past each other next to the name, as in
 * the header of the README. The bass of the music makes them faster.
 */
// The outline of |x|⁴ + |y|⁴ = 1, between a circle and a square. Used by the commits and the packets.
site.squircle = (() => {
  const OUTLINE = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const r = (Math.sin(a) ** 4 + Math.cos(a) ** 4) ** -0.25;
    return [r * Math.sin(a), -r * Math.cos(a)];
  });
  return (ctx, x, y, r) => {
    ctx.beginPath();
    for (const [a, b] of OUTLINE) ctx.lineTo(x + a * r, y + b * r);
    ctx.fill();
  };
})();

site.projects.then((projects) => {
  const shelf = document.getElementById('shelf');
  const icons = projects.filter((p) => p.icon).map((p) => `assets/img/projects/${p.icon}`);
  if (!icons.length) return;
  const moves = [];
  shelf.append(...[0, 1, 2].map((side) => {
    const column = document.createElement('div');
    // Every column starts with another icon. Two equal halves, so moving by one half loops.
    const own = icons.map((_, i) => icons[(i + side * 2 + (side > 1 ? 1 : 0)) % icons.length]);
    const half = Array.from({ length: Math.ceil(8 / own.length) }, () => own).flat();
    column.append(...[...half, ...half].map((src) => Object.assign(new Image(200, 200), { src, alt: '' })));
    if (!site.reduced) {
      const way = ['translateY(0)', 'translateY(-50%)'];
      moves.push(column.animate({ transform: side % 2 ? way.reverse() : way }, { duration: half.length * 9000, iterations: Infinity }));
    }
    return column;
  }));
  if (site.reduced) return;
  (function tick() {
    requestAnimationFrame(tick);
    for (const m of moves) {
      if (site.heroCovered) { if (m.playState === 'running') m.pause(); continue; }
      if (m.playState === 'paused') m.play();
      m.playbackRate = 1 + (site.bass || 0) * 7;
    }
  })();
});
