/*
 * How a section opens. deck.js says which section uses which effect, and removes everything again at
 * the end, so every effect has to end on the plain, full section.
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
   * The bending is done by SVG filters that read every pixel from somewhere else. How far away is drawn
   * into a small image once: red holds the horizontal part, green the vertical part, grey means "stay".
   * Safari does not run this kind of filter on page content reliably; there the effects work without it.
   */
  const SIZE = 256;
  const supported = !/^((?!chrome|chromium|android).)*safari/i.test(navigator.userAgent);
  const set = (el, values) => { for (const [name, value] of Object.entries(values)) el.setAttribute(name, value.toFixed(1)); };

  // shift(x, y) gets a place from -1 to 1 and returns the way to the pixel shown there, at most reach long.
  // The result puts the image on box and the filter on area; a way of 1 is then `unit` pixels long.
  function bender(id, reach, shift) {
    if (!supported) return () => '';
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    const map = ctx.createImageData(SIZE, SIZE);
    const byte = (v) => Math.round(127.5 + Math.min(1, Math.max(-1, v / reach)) * 127.5);
    for (let at = 0; at < SIZE * SIZE; at++) {
      const [dx, dy] = shift((at % SIZE + 0.5) / SIZE * 2 - 1, (Math.floor(at / SIZE) + 0.5) / SIZE * 2 - 1);
      map.data.set([byte(dx), byte(dy), 0, 255], at * 4);
    }
    ctx.putImageData(map, 0, 0);
    const holder = document.createElement('div');
    holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${canvas.toDataURL()}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
    document.body.append(holder.firstChild);
    const filter = document.getElementById(id);
    return (box, area, unit) => {
      if (Math.abs(unit) < 1) return '';
      set(filter, area);
      set(filter.children[0], box);
      set(filter.children[1], { scale: 2 * reach * unit });
      return `url(#${id})`;
    };
  }

  const fisheye = bender('fisheye', 0.25, (x, y) => {
    const shift = Math.min(0, Math.hypot(x, y) - 1); // shows d² at the distance d
    return [x * shift, y * shift];
  });
  const arch = bender('arch', 1, (x) => [0, -x * x]); // the sides hang lower than the middle
  const twist = (x, y) => {
    const angle = 2.6 * Math.max(0, 1 - Math.hypot(x, y)) ** 1.5;
    return [x * Math.cos(angle) - y * Math.sin(angle) - x, x * Math.sin(angle) + y * Math.cos(angle) - y];
  };
  const whirl = [bender('whirl-out', 0.5, twist), bender('whirl-in', 0.5, twist)];

  // A section as a glass ball in the middle of the screen; at e = 1 it is the plain, full section.
  function ball(section, layer, w, h, e) {
    const r = cover(w, h) * e;
    const scale = 0.5 + e * 0.5;
    section.clipPath = `path('${squircle(w / 2, h / 2, r)}')`;
    layer.transform = `scale(${scale.toFixed(4)})`;
    // Everything is measured on the screen, but the filter works before the content is scaled.
    const local = (v, size) => size / 2 + (v - size / 2) / scale;
    const R = r * 1.2; // the corners reach 1.19 r
    const box = { x: local(w / 2 - R, w), y: local(h / 2 - R, h), width: (R * 2) / scale, height: (R * 2) / scale };
    const x = Math.max(box.x, local(0, w));
    const y = Math.max(box.y, local(0, h));
    const area = { x, y, width: Math.min(box.x + box.width, local(w, w)) - x, height: Math.min(box.y + box.height, local(h, h)) - y };
    layer.filter = fisheye(box, area, (box.width / 2) * 0.85 * (1 - e ** 2.5));
  }

  /*
   * Each effect moves the section that opens (next) and the one below it (last). e goes from 0 to 1.
   * In all of them the page itself bends.
   */
  const EFFECTS = {
    // the next section grows out of the middle as a glass ball
    fisheye({ w, h, e, next, layer, last }) {
      ball(next, layer, w, h, e);
      last.transform = `scale(${1 + e * 0.25})`;
    },
    // the other way round: the last section shrinks into a glass ball and is gone
    swallow({ w, h, e, next, last, lastLayer }) {
      last.zIndex = 1;
      ball(last, lastLayer, w, h, 1 - e);
      next.transform = `scale(${1.25 - e * 0.25})`;
    },
    // pulled up by the middle like a cloth, the sides follow later
    pull({ w, h, e, next, layer, last }) {
      const bend = h * e * (1 - e);
      const edge = Array.from({ length: 49 }, (_, i) => `${f((w * i) / 48)} ${f(bend * (i / 24 - 1) ** 2)}`).join('L');
      next.transform = `translateY(${f((1 - e) * h)}px)`;
      next.clipPath = `path('M${edge}L${w} ${h}L0 ${h}z')`;
      const screen = { x: 0, y: 0, width: w, height: h };
      layer.filter = arch(screen, screen, bend);
      last.transform = `translateY(${f(e * e * h * -0.3)}px)`; // never above the hanging sides
    },
    // the last section is stirred until it has become the next one
    whirl({ w, h, e, next, layer, last, lastLayer }) {
      const r = Math.hypot(w, h) / 2;
      const box = { x: w / 2 - r, y: h / 2 - r, width: r * 2, height: r * 2 };
      const screen = { x: 0, y: 0, width: w, height: h };
      lastLayer.filter = whirl[0](box, screen, r * e);
      layer.filter = whirl[1](box, screen, r * (e - 1));
      next.opacity = ease(Math.min(1, Math.max(0, (e - 0.42) / 0.16)));
      last.transform = `scale(${1 + e * 0.2})`;
      next.transform = `scale(${1.2 - e * 0.2})`;
    },
  };

  return {
    names: Object.keys(EFFECTS),
    ease,
    // w and h are the size of the screen, p is the progress from 0 to 1. The first screen has no layer.
    apply(name, { section, layer }, last, w, h, p) {
      EFFECTS[name]({ w, h, e: ease(p), next: section.style, layer: layer.style, last: last.section.style, lastLayer: (last.layer ?? last.section).style });
    },
    clear(...elements) {
      for (const { style } of elements) for (const name of ['clipPath', 'filter', 'transform', 'opacity', 'zIndex']) if (style[name]) style[name] = '';
    },
  };
})();
