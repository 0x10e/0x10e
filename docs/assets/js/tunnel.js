/*
 * The first screen: filled hexagons that keep coming toward the viewer, each turned a little more
 * than the one inside it. The pointer bends the tunnel, the bass of the music widens the twist.
 * The innermost hexagon stays still and holds the name.
 */
(() => {
  const canvas = document.getElementById('tunnel');
  const ctx = canvas.getContext('2d');
  const COLOURS = ['#c4201a', '#111215', '#3f74e8', '#f3f5f8', '#0a6b4b', '#2bd987', '#111215'];
  const GROWTH = 1.17; // below 1 / cos(30°) corners would cut through the next hexagon
  let width = 0;
  let height = 0;
  let core = 0;
  let travel = 0;
  let twist = 0;
  let before = 0;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    core = Math.min(width * 0.53, height * 0.36, 400);
    canvas.parentElement.style.setProperty('--core', `${core}px`);
    draw();
  }

  function hexagon(x, y, r, turn) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = turn + (i * Math.PI) / 3;
      ctx.lineTo(x + r * Math.sin(a), y - r * Math.cos(a));
    }
    ctx.fill();
  }

  function draw() {
    const reach = Math.hypot(width, height) / 2 / 0.866 + 120;
    const count = Math.ceil(Math.log(reach / core) / Math.log(GROWTH)) + 1;
    const phase = travel % 1;
    const step = Math.floor(travel);
    for (let i = count; i >= 0; i--) {
      const depth = i + phase;
      const r = core * GROWTH ** depth;
      const turn = Math.sin(twist - depth * 0.24) * depth * (0.055 + (site.bass || 0) * 0.05);
      ctx.fillStyle = COLOURS[(((i - step) % COLOURS.length) + COLOURS.length) % COLOURS.length];
      hexagon(width / 2 + lean.x * depth * 5, height / 2 + lean.y * depth * 5, r, turn);
    }
    ctx.fillStyle = '#111215';
    hexagon(width / 2, height / 2, core * 1.004, 0);
  }

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    if (document.hidden || site.heroCovered) return;
    const bass = site.bass || 0;
    travel += dt * (0.32 + bass * 1.6);
    twist += dt * (0.45 + bass * 1.2);
    lean.x += (lean.tx - lean.x) * 0.05;
    lean.y += (lean.ty - lean.y) * 0.05;
    draw();
  }

  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    lean.tx = (e.clientX / innerWidth - 0.5) * 2;
    lean.ty = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });
  resize();
  if (!site.reduced) requestAnimationFrame(tick);

  // The name runs through random hex digits and settles letter by letter, like in the README.
  const name = document.getElementById('name');
  const target = [...'0x10e'];
  const tints = ['#e5484d', '#e0703a', '#6c96f2', '#2bd987', '#f3f5f8'];
  function decode() {
    if (site.reduced) return;
    clearInterval(decode.timer);
    name.replaceChildren(...target.map((letter) => { const i = document.createElement('i'); i.textContent = letter; return i; }));
    const letters = [...name.children];
    letters.forEach((el) => { el.style.width = `${el.getBoundingClientRect().width}px`; });
    let frame = 0;
    decode.timer = setInterval(() => {
      letters.forEach((el, k) => {
        const settled = frame >= 6 + k * 4;
        el.textContent = settled ? target[k] : '0123456789abcdef'[(Math.random() * 16) | 0];
        el.style.color = settled ? '' : tints[(frame + k) % tints.length];
      });
      if (frame++ > 6 + target.length * 4) { clearInterval(decode.timer); name.textContent = '0x10e'; }
    }, 60);
  }
  document.fonts.ready.then(decode);
  name.addEventListener('pointerenter', decode);
})();
