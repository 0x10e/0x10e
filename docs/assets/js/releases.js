/*
 * The newest releases of all projects as a list. The open one takes the colour of its project and shows the first points of the
 * release notes. Filled from the versions in projects.json, then from GitHub once that has answered
 * (projects.js fetches it).
 */
site.projects.then((projects) => {
  const list = document.getElementById('releaseList');
  const SHOWN = 6;
  if (!projects.length) { document.getElementById('releases').hidden = true; return; }

  // The notes are Markdown: take the first list, or the first paragraph when there is none. Some are in
  // Turkish and English; only the English part is shown, and nothing when there is none.
  function points(body) {
    const english = (body ?? '').split(/^\s*(?:#+\s*|\*\*)English\b.*$/im)[1];
    if (english === undefined && /[ğışĞİŞ]/.test(body ?? '')) return [];
    const lines = (english ?? body ?? '').replace(/\r|\uFEFF/g, '').split('\n').map((l) => l.trim());
    const clean = (l) => l.replace(/^[-*]\s+/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|`|__/g, '');
    const found = lines.filter((l) => /^[-*]\s+/.test(l)).slice(0, 3).map(clean);
    const text = found.length ? found : lines.filter((l) => l && !/^(#|\*\*|\d+\.)/.test(l)).slice(0, 1).map(clean);
    return text.map((l) => (l.length > 170 ? `${l.slice(0, l.lastIndexOf(' ', 165))}…` : l));
  }

  function open(band) {
    for (const b of list.children) {
      b.classList.toggle('is-open', b === band);
      b.querySelector('button').setAttribute('aria-expanded', String(b === band));
    }
  }

  function render() {
    const all = projects.flatMap((p) => (p.releases ?? [{ tag_name: p.version, published_at: p.released, html_url: `${p.url}/releases/latest`, body: '' }]).map((r) => ({ p, r })));
    all.sort((a, b) => (a.r.published_at < b.r.published_at ? 1 : -1));
    // At most two of the same app, so one busy day does not fill the list.
    const count = new Map();
    const chosen = all.filter(({ p }) => { count.set(p, (count.get(p) ?? 0) + 1); return count.get(p) <= 2; }).slice(0, SHOWN);
    list.replaceChildren(...chosen.map(({ p, r }) => {
      const band = document.createElement('article');
      band.className = 'release';
      band.style.setProperty('--bg', p.panel?.background === '#3a3a3a' ? '#2f5fca' : p.panel?.background ?? '#2b2e36');
      band.style.setProperty('--fg', p.panel?.text ?? '#ffffff');
      const button = document.createElement('button');
      button.type = 'button';
      const date = new Date(r.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: site.yearIfOld(r.published_at) });
      for (const text of [p.name, r.tag_name, date]) { const span = document.createElement('span'); span.textContent = text; button.append(span); }
      const notes = document.createElement('div');
      notes.className = 'notes';
      const inner = document.createElement('div');
      const ul = document.createElement('ul');
      ul.append(...points(r.body).map((text) => { const li = document.createElement('li'); li.textContent = text; return li; }));
      const link = document.createElement('a');
      link.href = r.html_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open on GitHub';
      inner.append(ul, link);
      notes.append(inner);
      band.append(button, notes);
      button.addEventListener('click', () => open(band.classList.contains('is-open') ? null : band));
      return band;
    }));
    open(list.firstChild);
  }
  site.demos.releases = (step) => open(list.children[(step + 1) % list.children.length]);
  document.addEventListener('releases', render);
  render();
});
