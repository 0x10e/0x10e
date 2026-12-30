/*
 * A small game: which hexagon has this hex colour? The right colour floods the section. Every three
 * right answers add a hexagon, and the colours get closer to each other.
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const section = $('guess');
  const flood = $('flood');
  const choices = $('choices');
  let now = [47, 95, 202];
  let answer = null;
  let streak = 0;
  let best = 0;
  let busy = false;
  try { best = Number(localStorage.getItem('0x10e_guess_best')) || 0; } catch { /* storage can be blocked */ }

  const code = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  const css = (c) => `rgb(${c.join(' ')})`;
  const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const ink = (c) => (0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]) > 0.19 ? '#111215' : '#ffffff');

  function score() {
    $('score').textContent = streak || best
      ? site.t(`Üst üste ${streak} doğru, en iyisi ${best}`, `${streak} in a row, best ${best}`)
      : site.t('Bir altıgen seç.', 'Pick a hexagon.');
  }

  function round() {
    const count = Math.min(6, 3 + Math.floor(streak / 3));
    let apart = Math.max(70, 170 - streak * 9);
    const options = [];
    for (let tries = 0; options.length < count; tries++) {
      const c = Array.from({ length: 3 }, () => Math.floor(Math.random() * 256));
      if (tries % 200 === 199) apart *= 0.9; // no room left for another colour this far away
      if (distance(c, now) > 80 && options.every((o) => distance(o, c) > apart)) options.push(c);
    }
    answer = options[Math.floor(Math.random() * count)];
    $('guessCode').textContent = `${code(answer)}?`;
    choices.replaceChildren(...options.map((c, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.setProperty('--c', css(c));
      button.style.setProperty('--t', ink(c));
      button.setAttribute('aria-label', site.t(`${i + 1}. renk`, `Colour ${i + 1}`));
      button.addEventListener('click', () => pick(button, c));
      return button;
    }));
    score();
  }

  function pick(button, c) {
    if (busy) return;
    if (c !== answer) { // a wrong one shows its own code, so the next guess is easier
      button.disabled = true;
      button.textContent = code(c);
      button.setAttribute('aria-label', code(c));
      streak = 0;
      score();
      return;
    }
    streak++;
    if (streak > best) { best = streak; try { localStorage.setItem('0x10e_guess_best', String(best)); } catch { /* storage can be blocked */ } }
    busy = true;
    const from = button.getBoundingClientRect();
    const box = section.getBoundingClientRect();
    const keyboard = button.matches(':focus-visible');
    flood.style.setProperty('--x', `${from.left + from.width / 2 - box.left}px`);
    flood.style.setProperty('--y', `${from.top + from.height / 2 - box.top}px`);
    flood.style.background = css(c);
    flood.classList.add('is-on');
    setTimeout(() => {
      now = c;
      section.style.setProperty('--now', css(c));
      section.style.setProperty('--on', ink(c));
      flood.classList.remove('is-on');
      busy = false;
      round();
      if (keyboard) choices.firstChild.focus();
    }, site.reduced ? 0 : 700);
  }

  document.addEventListener('language', () => {
    score();
    [...choices.children].forEach((b, i) => { if (!b.disabled) b.setAttribute('aria-label', site.t(`${i + 1}. renk`, `Colour ${i + 1}`)); });
  });
  round();
})();
