/*
 * A small game: which circle has this hex colour? Ten rounds; only the first try of a round scores.
 * The right colour floods the section. Later rounds have more circles with closer colours, and the
 * end shows the score with all ten colours.
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const section = $('guess');
  const flood = $('flood');
  const choices = $('choices');
  const ROUNDS = 10;
  let now = [47, 95, 202];
  let answer = null;
  let found = []; // the colours so far, { colour, first: right at the first try }
  let missed = false;
  let busy = false;
  let best = 0;
  try { best = Number(localStorage.getItem('0x10e_guess_score')) || 0; } catch { /* storage can be blocked */ }

  const code = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  const css = (c) => `rgb(${c.join(' ')})`;
  const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const ink = (c) => (0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]) > 0.19 ? '#111215' : '#ffffff');
  const points = () => found.filter((f) => f.first).length;
  const over = () => found.length === ROUNDS;

  function words() {
    if (over()) {
      const p = points();
      $('guessTitle').textContent = site.t(`${ROUNDS} renkte ${p} doğru`, `${p} out of ${ROUNDS}`);
      $('guessText').textContent = p === ROUNDS ? site.t('Hepsini ilk denemede bildin.', 'You got every one at the first try.')
        : p >= 7 ? site.t('Renk kodlarını okuyabiliyorsun.', 'You can read colour codes.')
          : p >= 4 ? site.t('Fena değil. İlk iki haneye bakarak kırmızıyı tahmin etmek işe yarar.', 'Not bad. It helps to judge the red from the first two digits.')
            : site.t('Zor oyun. Büyük haneler o rengin çok olduğunu söyler.', 'It is a hard game. High digits mean a lot of that colour.');
      $('score').textContent = site.t(`En iyi sonucun ${best}`, `Your best is ${best}`);
      return;
    }
    $('guessTitle').textContent = `${site.t('Hangisi', 'Which one is')} ${code(answer)}?`;
    $('guessText').textContent = site.t('İlk iki hane kırmızı, sonraki ikisi yeşil, son ikisi mavi. 00 hiç yok, FF tamamı demek.', 'The first two digits are red, the next two green, the last two blue. 00 means none, FF means full.');
    $('score').textContent = site.t(`${found.length + 1}. renk, toplam ${ROUNDS}. Doğru: ${points()}`, `Colour ${found.length + 1} of ${ROUNDS}. Right: ${points()}`);
    [...choices.children].forEach((b, i) => { if (!b.disabled) b.setAttribute('aria-label', site.t(`${i + 1}. renk`, `Colour ${i + 1}`)); });
  }

  function round() {
    section.classList.remove('is-over');
    missed = false;
    const count = 3 + Math.floor(found.length / 3);
    let apart = 170 - found.length * 10;
    const options = [];
    for (let tries = 0; options.length < count; tries++) {
      const c = Array.from({ length: 3 }, () => Math.floor(Math.random() * 256));
      if (tries % 200 === 199) apart *= 0.9; // no room left for another colour this far away
      if (distance(c, now) > 80 && options.every((o) => distance(o, c) > apart)) options.push(c);
    }
    answer = options[Math.floor(Math.random() * count)];
    choices.replaceChildren(...options.map((c) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.setProperty('--c', css(c));
      button.style.setProperty('--t', ink(c));
      button.addEventListener('click', () => pick(button, c));
      return button;
    }));
    words();
  }

  function finish() {
    section.classList.add('is-over');
    if (!site.auto && points() > best) { best = points(); try { localStorage.setItem('0x10e_guess_score', String(best)); } catch { /* storage can be blocked */ } }
    const strip = document.createElement('ul');
    strip.append(...found.map(({ colour, first }) => {
      const li = document.createElement('li');
      li.style.setProperty('--c', css(colour));
      li.style.setProperty('--t', ink(colour));
      li.className = first ? 'is-right' : '';
      li.textContent = code(colour);
      return li;
    }));
    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'cut again';
    again.dataset.tr = 'Yeniden oyna';
    again.dataset.en = 'Play again';
    again.textContent = site.t('Yeniden oyna', 'Play again');
    again.addEventListener('click', () => { found = []; round(); choices.firstChild.focus({ preventScroll: true }); });
    choices.replaceChildren(strip, again);
    words();
  }

  function pick(button, c) {
    if (busy) return;
    if (c !== answer) { // a wrong one shows its own code, so the next guess is easier
      missed = true;
      button.disabled = true;
      button.textContent = code(c);
      button.setAttribute('aria-label', code(c));
      return;
    }
    busy = true;
    found.push({ colour: c, first: !missed });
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
      if (over()) finish(); else round();
      if (keyboard) choices.querySelector('button').focus({ preventScroll: true });
    }, site.reduced ? 0 : 700);
  }

  // Autoplay: mostly right, sometimes a wrong one first.
  site.demos.guess = () => {
    if (over()) { choices.querySelector('.again').click(); return; }
    const open = [...choices.children].filter((b) => !b.disabled);
    const right = open.find((b) => b.style.getPropertyValue('--c') === css(answer));
    (Math.random() < 0.3 && !missed ? open.find((b) => b !== right) : right).click();
  };
  document.addEventListener('language', words);
  round();
})();
