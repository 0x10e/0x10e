/*
 * One full-screen panel per project, from assets/projects.json. That file is written by
 * scripts/card.mjs. Version, downloads and date are then read live from GitHub's public API, so a new
 * release shows at once; if that fails the numbers from the file stay.
 * SCENES holds the moving part of each project; a project without one gets turning hexagons.
 */
site.projects = fetch('assets/projects.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : [])).catch(() => []);

(() => {
  const el = (tag, className = '', text = '') => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  // Animated images load only when their panel is close, and stay still with reduced motion.
  // A recording that also lives in the repository of its app comes from there, so it is always the newest;
  // the copy next to this page is the fallback.
  const image = (className, file, still, w, h, live) => {
    const img = el('img', className);
    img.alt = '';
    img.width = w;
    img.height = h;
    const local = `assets/scenes/${site.reduced && still ? still : file}`;
    img.dataset.src = live && !site.reduced ? `https://raw.githubusercontent.com/0x10e/${live}` : local;
    if (live) img.addEventListener('error', () => { img.src = local; }, { once: true });
    return img;
  };

  const SCENES = {
    rustproof(scene) {
      ['antrenman', 'hareket', 'kutuphane'].forEach((name, i) => scene.append(image('phone', `rustproof-${i + 1}.webp`, `rustproof-${i + 1}-still.webp`, 440, 903, `Rustproof/HEAD/docs/${name}.webp`)));
    },

    'android-lab'(scene) {
      scene.append(image('window', 'android-lab.webp', 'android-lab-still.webp', 960, 462));
    },

    // The slider is the app's own idea: it takes the colour out of the whole panel and puts it back.
    onyxcolor(scene) {
      const HUES = [348, 326, 300, 276, 254, 234, 216, 200, 178, 154, 128, 70, 44, 24];
      const bands = el('div', 'bands');
      const strips = HUES.map(() => el('i'));
      bands.append(...strips);
      const shot = image('window', 'onyxcolor.webp', null, 1530, 1020);
      const box = el('div', 'vibrance');
      const label = el('label');
      const caption = el('span');
      const output = el('output');
      const slider = el('input');
      Object.assign(slider, { type: 'range', min: 0, max: 300, value: 0, id: 'vibrance' });
      label.htmlFor = 'vibrance';
      label.append(caption, output);
      box.append(label, slider);
      scene.append(bands, shot, box);
      const paint = () => {
        const v = slider.valueAsNumber / 300;
        const light = innerWidth <= 820 ? 3 : 13; // on phones the text lies on the yellow bands too
        strips.forEach((s, i) => { s.style.background = `hsl(${HUES[i]} ${(v * 84).toFixed(1)}% ${(25 + v * (i > 7 ? light : 17)).toFixed(1)}%)`; });
        shot.style.filter = `saturate(${(v * 1.4).toFixed(2)})`;
        output.textContent = site.lang === 'en' ? `${slider.value}%` : `%${slider.value}`;
        slider.style.setProperty('--fill', `${v * 100}%`);
      };
      const translate = () => { caption.textContent = site.t('Doygunluğu değiştir', 'Change the saturation'); paint(); };
      document.addEventListener('language', translate);
      translate();
      let own = !site.reduced; // moves by itself until someone takes the slider
      if (site.reduced) { slider.value = 240; paint(); }
      for (const type of ['pointerdown', 'keydown', 'input']) slider.addEventListener(type, () => { own = false; paint(); });
      return (time) => {
        if (!own) return;
        slider.value = Math.round(150 - 150 * Math.cos(time * 0.8));
        paint();
      };
    },

    // Whole packets reach the phone and leave it in pieces: that is how the app gets past the filter.
    onyxdpi(scene) {
      const canvas = el('canvas');
      const ctx = canvas.getContext('2d');
      const phone = image('phone', 'onyxdpi-1.webp', null, 331, 650);
      scene.append(canvas, phone, image('phone', 'onyxdpi-2.webp', null, 331, 650));
      const packets = Array.from({ length: 34 }, (_, i) => ({ lane: i % 9, at: (i * 0.381) % 1, speed: 0.07 + ((i * 7) % 5) * 0.012 }));
      const drawPackets = (time) => {
        const w = scene.clientWidth;
        const h = scene.clientHeight;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        ctx.clearRect(0, 0, w, h);
        const narrow = w <= 820;
        const gate = phone.offsetLeft + phone.offsetWidth * 0.5;
        const size = narrow ? 5 : 8;
        for (const p of packets) {
          const x = ((p.at + time * p.speed) % 1) * (w + 260) - 130;
          const y = narrow ? h * (0.64 + p.lane * 0.036) : h * (0.1 + p.lane * 0.1);
          if (x < gate) {
            ctx.fillStyle = 'rgb(255 255 255 / .12)';
            ctx.fillRect(x - size * 7, y - size, size * 14, size * 2);
          } else {
            ctx.fillStyle = '#2bd987';
            const spread = Math.min(1, (x - gate) / (w * 0.22));
            for (let q = 0; q < 5; q++) {
              const cx = x + (q - 2) * size * (2.4 + spread * 2);
              const cy = y + Math.sin(q * 2.4 + p.at * 9) * spread * size * 4;
              ctx.beginPath();
              for (let k = 0; k < 6; k++) ctx.lineTo(cx + size * 1.1 * Math.sin((k * Math.PI) / 3 + time), cy - size * 1.1 * Math.cos((k * Math.PI) / 3 + time));
              ctx.fill();
            }
          }
        }
      };
      if (site.reduced) addEventListener('load', () => drawPackets(3));
      return drawPackets;
    },
  };

  // GitHub answers 60 questions per hour and address. An answer counts as new for one minute; after that
  // it is only used when GitHub does not answer.
  async function releasesOf(project) {
    const key = `0x10e_releases_${project.id}`;
    let kept = null;
    try { kept = JSON.parse(sessionStorage.getItem(key)); } catch { /* storage can be blocked */ }
    if (kept && Date.now() - kept.at < 6e4) return kept.all;
    const response = await fetch(project.url.replace('https://github.com/', 'https://api.github.com/repos/') + '/releases?per_page=100', { cache: 'no-cache' }).catch(() => null);
    if (!response?.ok) {
      if (kept) return kept.all;
      throw new Error('no answer from GitHub');
    }
    const all = (await response.json()).map(({ tag_name, published_at, html_url, body, draft, prerelease, assets }) => ({ tag_name, published_at, html_url, body, draft, prerelease, assets: assets.map(({ download_count }) => ({ download_count })) }));
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), all })); } catch { /* storage can be full */ }
    return all;
  }

  function panel(project, index) {
    const section = el('section', 'panel');
    if (!index) section.id = 'projects';
    section.dataset.project = project.id;
    section.style.setProperty('--bg', project.panel?.background ?? '#2b2e36');
    section.style.setProperty('--fg', project.panel?.text ?? '#ffffff');
    const layer = el('div', 'layer');
    const copy = el('div', 'copy');
    const title = el('h2', '', project.name);
    title.id = `project-${project.id}`;
    section.setAttribute('aria-labelledby', title.id);
    const lead = el('p', 'lead');
    const text = el('p', 'text');
    const facts = el('dl', 'facts');
    const actions = el('p', 'actions');
    const download = el('a', 'cut');
    download.href = `${project.url}/releases/latest`;
    const source = el('a');
    source.href = project.url;
    for (const a of [download, source]) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    actions.append(download, source);
    copy.append(title, lead, text, facts, actions);

    const scene = el('div', `scene scene-${project.id}`);
    const animate = SCENES[project.id]?.(scene);
    if (!SCENES[project.id]) for (let i = 7; i > 0; i--) { const ring = el('i', 'ring'); ring.style.setProperty('--i', i); scene.append(ring); }

    const translate = () => {
      lead.textContent = project.title[site.lang];
      text.textContent = project.text?.[site.lang] ?? '';
      download.textContent = site.t(`${project.version} sürümünü indir`, `Download ${project.version}`);
      source.textContent = site.t('Kaynak kodu', 'Source code');
      const released = new Date(project.released).toLocaleDateString(site.lang === 'en' ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short' });
      facts.replaceChildren(...[
        [site.number(project.downloads), site.t('indirme', 'downloads')],
        [site.number(project.commits), site.t('commit', 'commits')],
        [released, site.t('son sürüm', 'last release')],
      ].map(([value, name]) => { const row = el('div'); row.append(el('dt', '', name), el('dd', '', value)); return row; }));
    };
    document.addEventListener('language', translate);
    translate();
    const refresh = () => releasesOf(project)
      .then((all) => {
        const releases = all.filter((r) => !r.draft);
        const latest = releases.find((r) => !r.prerelease);
        // Never go back to an older release than the one in projects.json.
        if (!latest || latest.published_at < project.released) return;
        project.releases = releases;
        project.version = latest.tag_name;
        project.released = latest.published_at;
        project.downloads = Math.max(project.downloads, releases.flatMap((r) => r.assets).reduce((sum, a) => sum + a.download_count, 0));
        translate();
        document.dispatchEvent(new Event('releases'));
      }).catch(() => { });
    refresh();
    // A page that stays open looks again when the visitor comes back to it, and every ten minutes.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
    setInterval(() => { if (!document.hidden) refresh(); }, 6e5);
    layer.append(scene, copy);
    section.append(layer);
    return { section, scene, animate };
  }

  site.panels = site.projects.then((list) => {
    const panels = list.map(panel);
    document.querySelector('.hero').after(...panels.map((p) => p.section));
    // The exercise strip follows its app.
    const rustproof = panels.find((p) => p.section.dataset.project === 'rustproof');
    const moves = document.getElementById('moves');
    moves.hidden = !rustproof;
    rustproof?.section.after(moves);
    document.getElementById('movesImage').dataset.src = `assets/scenes/moves${site.reduced ? '-still' : ''}.webp`;
    if (!panels.length) document.getElementById('toProjects').hidden = true;

    addEventListener('pointermove', (e) => {
      if (site.reduced || e.pointerType !== 'mouse') return;
      for (const { section, scene } of panels) {
        if (section.dataset.off !== undefined) continue;
        scene.style.setProperty('--px', (e.clientX / innerWidth - 0.5) * 2);
        scene.style.setProperty('--py', (e.clientY / innerHeight - 0.5) * 2);
      }
    }, { passive: true });
    return panels;
  });
  site.loadScene = (section) => {
    for (const img of section.querySelectorAll('img[data-src]')) { img.src = img.dataset.src; delete img.dataset.src; }
  };
})();
