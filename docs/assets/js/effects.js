/*
 * How one section turns into the next. deck.js says which section uses which effect.
 * In the fisheye the next page grows out of the middle. In the others the pages stay where they are:
 * the colour behind them changes, and every phone, window, row and line of text leaves or comes by itself.
 */
site.effects = (() => {
  const ease = (x) => x * x * (3 - 2 * x);
  const f = (v) => v.toFixed(1);
  // The shape between a circle and a square.
  const squircle = (x, y, r) => `M${Array.from({ length: 96 }, (_, i) => {
    const a = (i * Math.PI) / 48;
    const edge = r * (Math.sin(a) ** 4 + Math.cos(a) ** 4) ** -0.25;
    return `${f(x + edge * Math.sin(a))} ${f(y - edge * Math.cos(a))}`;
  }).join('L')}z`;
  // The size at which it covers the whole screen.
  const cover = (w, h) => ((w / 2) ** 4 + (h / 2) ** 4) ** 0.25 + 4;

  /*
   * The lens is an SVG filter that reads every pixel from somewhere else. How far away is drawn into a
   * small image once: red holds the horizontal part, green the vertical part, grey means "stay".
   * Safari does not run this kind of filter on page content reliably; there the shape opens without it.
   */
  const SIZE = 256;
  const REACH = 0.25; // the largest shift, as a part of the lens
  const supported = !/^((?!chrome|chromium|android).)*safari/i.test(navigator.userAgent);
  let filter = null;
  if (supported) {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    const map = ctx.createImageData(SIZE, SIZE);
    const byte = (v) => Math.round(127.5 + Math.min(1, Math.max(-1, v / REACH)) * 127.5);
    for (let at = 0; at < SIZE * SIZE; at++) {
      const x = (at % SIZE + 0.5) / SIZE * 2 - 1;
      const y = (Math.floor(at / SIZE) + 0.5) / SIZE * 2 - 1;
      const shift = Math.min(0, Math.hypot(x, y) - 1); // shows d² at the distance d
      map.data.set([byte(x * shift), byte(y * shift), 0, 255], at * 4);
    }
    ctx.putImageData(map, 0, 0);
    const holder = document.createElement('div');
    holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fisheye" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${canvas.toDataURL()}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    document.body.append(holder.firstChild);
    filter = document.getElementById('fisheye');
  }
  const set = (el, values) => { for (const [name, value] of Object.entries(values)) el.setAttribute(name, value.toFixed(1)); };

  // Everything is measured on the screen, but the filter works before the content is scaled.
  function lens(w, h, scale, strength, r) {
    if (!filter || strength < 0.004) return '';
    const local = (v, size) => size / 2 + (v - size / 2) / scale;
    const box = { x: local(w / 2 - r, w), y: local(h / 2 - r, h), width: (r * 2) / scale, height: (r * 2) / scale };
    const left = Math.max(box.x, local(0, w));
    const top = Math.max(box.y, local(0, h));
    set(filter, { x: left, y: top, width: Math.min(box.x + box.width, local(w, w)) - left, height: Math.min(box.y + box.height, local(h, h)) - top });
    set(filter.children[0], box);
    set(filter.children[1], { scale: box.width * REACH * strength });
    return 'url(#fisheye)';
  }

  function fisheye(next, layer, last, w, h, e) {
    const r = cover(w, h) * e;
    const scale = 0.5 + e * 0.5;
    next.style.clipPath = `path('${squircle(w / 2, h / 2, r)}')`;
    layer.style.transform = `scale(${scale.toFixed(4)})`;
    layer.style.filter = lens(w, h, scale, 0.85 * (1 - e ** 2.5), r * 1.2); // the corners reach 1.19 r
    last.style.transform = `scale(${1 + e * 0.25})`;
  }

  /*
   * The other effects are paused animations. Their time is set by the scrolling: 0 is the last section,
   * 1 the next one. They are added to the transforms of the style sheet and leave nothing behind.
   */
  let running = [];
  const IN = 'cubic-bezier(.5, 0, .9, .5)';
  const OUT = 'cubic-bezier(.16, 1, .3, 1)';
  function play(el, frames, from, to, easing = 'linear') {
    const add = 'transform' in frames;
    const animation = el.animate(frames, { delay: from * 1000, duration: (to - from) * 1000, fill: 'both', easing, composite: add ? 'add' : 'replace' });
    animation.pause();
    running.push(animation);
  }
  const each = (list, work) => list.forEach((el, i) => work(el, i, Math.min(1, i / Math.max(1, list.length - 1))));
  const leave = (el, transform, from, to) => play(el, { transform: ['none', transform] }, from, to, IN);
  const arrive = (el, transform, from, to) => play(el, { transform: [transform, 'none'] }, from, to, OUT);

  // Text rolls out of its own line upwards, and in from below.
  const WHOLE = 'inset(-20% -10%)';
  const rollOut = (el, from, to) => { leave(el, 'translateY(-125%)', from, to); play(el, { clipPath: [WHOLE, 'inset(105% -10% -20%)'] }, from, to, IN); };
  const rollIn = (el, from, to) => { arrive(el, 'translateY(125%)', from, to); play(el, { clipPath: ['inset(-20% -10% 105%)', WHOLE] }, from, to, OUT); };
  const fade = (el, a, b, from, to) => play(el, { opacity: [a, b] }, from, to);

  // The colour behind both: the last section takes the colour of the next one, which is see-through meanwhile.
  // Two strong colours go through the hues (oklch) and get lighter on the way, or red to green would be brown.
  function colour(next, last, from, to) {
    const [a, b] = [last.el, next.el].map((el) => getComputedStyle(el).backgroundColor);
    const strong = [a, b].every((c) => { const rgb = c.match(/[\d.]+/g).slice(0, 3); return Math.max(...rgb) - Math.min(...rgb) > 60; });
    const between = [0.25, 0.5, 0.75].map((t) => {
      const mix = `color-mix(in ${strong ? 'oklch' : 'oklab'}, ${b} ${t * 100}%, ${a})`;
      return strong ? `oklch(from ${mix} calc(l + ${(0.14 * Math.sin(t * Math.PI)).toFixed(3)}) c h)` : mix;
    });
    play(last.el, { backgroundColor: [a, ...between, b] }, from, to);
    play(next.el, { backgroundColor: ['transparent', 'transparent'] }, 0, 2);
    for (const el of next.back) fade(el, 0, 1, from, to);
    for (const el of last.back) fade(el, 1, 0, from, to);
  }

  const EFFECTS = {
    // The camera goes up: near things pass faster than far ones, and the next ones stand up from lying flat.
    rise(next, last) {
      colour(next, last, 0.26, 0.5);
      each(last.lines, (el, i, at) => leave(el, 'translateY(-105vh)', at * 0.08, 0.38 + at * 0.1));
      each(last.things, (el, i) => leave(el, `perspective(1600px) translateY(${i % 2 ? -150 : -115}vh) rotateX(24deg)`, i % 2 ? 0 : 0.05, i % 2 ? 0.46 : 0.54));
      each(next.things, (el, i) => arrive(el, `perspective(1600px) translateY(${i % 2 ? 130 : 95}vh) rotateX(-62deg)`, 0.36 + i * 0.06, 0.94 + Math.min(0.06, i * 0.03)));
      each(next.lines, (el, i, at) => arrive(el, 'translateY(100vh)', 0.4 + at * 0.08, 0.86 + at * 0.12));
    },
    // The window turns around and has the next app on its back. The text changes in its place.
    turn(next, last) {
      colour(next, last, 0.34, 0.64);
      each(last.things, (el) => { leave(el, 'perspective(1800px) rotateY(94deg)', 0, 0.48); fade(el, 1, 0, 0.45, 0.47); });
      each(next.things, (el) => { arrive(el, 'perspective(1800px) rotateY(-90deg)', 0.47, 1); fade(el, 0, 1, 0.47, 0.49); });
      each(last.lines, (el, i, at) => rollOut(el, at * 0.16, 0.3 + at * 0.16));
      each(next.lines, (el, i, at) => rollIn(el, 0.42 + at * 0.16, 0.84 + at * 0.16));
    },
    // The light goes out, everything sinks back, and the next things land from the front one by one.
    land(next, last) {
      colour(next, last, 0.15, 0.5);
      each(last.things, (el, i) => { leave(el, 'translateY(12vh) scale(.55)', i * 0.05, 0.5 + i * 0.05); fade(el, 1, 0, 0.2 + i * 0.05, 0.45 + i * 0.05); });
      each(last.lines, (el, i, at) => rollOut(el, at * 0.1, 0.24 + at * 0.1));
      each(next.lines, (el, i, at) => rollIn(el, 0.36 + at * 0.1, 0.8 + at * 0.1));
      each(next.things, (el, i, at) => { arrive(el, 'translateY(26vh) scale(1.3)', 0.36 + at * 0.24, 0.76 + at * 0.24); fade(el, 0, 1, 0.36 + at * 0.24, 0.46 + at * 0.24); });
    },
    // The rows shrink to one column of squares, and the squares of the next section go on from there (year.js).
    squares(next, last) {
      colour(next, last, 0.36, 0.52);
      each(last.lines, (el, i, at) => rollOut(el, at * 0.12, 0.28 + at * 0.12));
      each(last.things, (el, i, at) => {
        play(el, { clipPath: ['inset(0% 0% 0% 0% round 28px)', 'inset(calc(50% - 22px) calc(100% - 76px) calc(50% - 22px) 32px round 14px)'] }, at * 0.1, 0.38 + at * 0.1, 'cubic-bezier(.7, 0, .2, 1)');
        for (const inside of el.children) fade(inside, 1, 0, at * 0.14, 0.14 + at * 0.14);
        fade(el, 1, 0, 0.47 + at * 0.03, 0.52 + at * 0.03);
      });
      each(next.lines, (el, i, at) => rollIn(el, 0.46 + at * 0.16, 0.84 + at * 0.16));
      each(next.things, (el, i, at) => { arrive(el, 'translateY(30vh)', 0.4 + at * 0.2, 0.8 + at * 0.2); });
    },
  };
  const parts = (el) => ({
    el,
    lines: [...el.querySelectorAll('.copy > *, .vibrance, .layer > h2, .legend, .comb-text, .languages, .core > *')],
    things: [...el.querySelectorAll('.phone, .window, .ring, .release, .shelf')],
    back: [...el.querySelectorAll('.bands, .scene canvas')],
  });

  return {
    names: ['fisheye', ...Object.keys(EFFECTS)],
    ease,
    // Called once before a section starts to open; last is the section below it.
    begin(name, { section }, last) { EFFECTS[name]?.(parts(section), parts(last)); },
    // w and h are the size of the screen, p is the progress from 0 to 1.
    apply(name, { section, layer }, last, w, h, p) {
      if (name === 'fisheye') fisheye(section, layer, last, w, h, ease(p));
      else for (const animation of running) animation.currentTime = p * 1000;
    },
    clear(...elements) {
      for (const animation of running) animation.cancel();
      running = [];
      for (const { style } of elements) for (const name of ['clipPath', 'filter', 'transform']) if (style[name]) style[name] = '';
    },
  };
})();
