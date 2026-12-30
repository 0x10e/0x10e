/*
 * Project list, used by both layouts and by the terminal command `projects`.
 * assets/projects.json is written by scripts/card.mjs, so versions and downloads follow the
 * releases on GitHub. If the file cannot be loaded, the section stays hidden.
 */
window._projects = fetch('assets/projects.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : []))
  .catch(() => []);

(async () => {
  const section = document.getElementById('projects');
  const list = document.getElementById('projectList');
  const heading = document.getElementById('projectsTitle');
  const projects = await window._projects;
  if (!section || !list || !projects.length) return;

  const add = (parent, tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };

  function render() {
    const en = document.documentElement.lang === 'en';
    heading.textContent = en ? 'Projects' : 'Projeler';
    list.replaceChildren();
    for (const p of projects) {
      const row = add(list, 'a', 'project-row');
      row.href = p.url;
      row.target = '_blank';
      row.rel = 'noopener noreferrer';
      const icon = add(row, 'img', 'project-icon');
      icon.src = p.icon ? `assets/img/projects/${p.icon}` : 'assets/img/logo.png';
      icon.alt = '';
      add(row, 'span', 'project-name', p.name);
      add(row, 'span', 'project-title', en ? p.title.en : p.title.tr);
      const meta = add(row, 'span', 'project-meta');
      add(meta, 'b', '', p.version);
      meta.append(`${p.downloads.toLocaleString(en ? 'en-US' : 'tr-TR')} ${en ? 'downloads' : 'indirme'}`);
    }
  }

  render();
  section.hidden = false;
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
