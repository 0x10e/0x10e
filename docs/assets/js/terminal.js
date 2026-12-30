/*
 * Terminal. Every command is one entry in COMMANDS, and `help` is generated from it.
 * Tab completes, the arrows walk the history, Ctrl+L clears, Esc closes, Ctrl+` opens.
 */
(() => {
  const dialog = document.getElementById('terminal');
  const out = document.getElementById('terminalOut');
  const input = document.getElementById('terminalInput');
  const { t } = site;

  function print(text, kind = '') {
    const line = document.createElement('div');
    line.className = kind;
    line.textContent = text;
    out.append(line);
    out.scrollTop = out.scrollHeight;
  }
  function link(label, url) {
    const line = document.createElement('div');
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = url.replace(/^https:\/\/(www\.)?/, '');
    line.append(label.padEnd(12), a);
    out.append(line);
  }

  const COMMANDS = {
    help: [['komutları listeler', 'lists the commands'], () => {
      for (const [name, [about]] of Object.entries(COMMANDS)) print(`${name.padEnd(12)}${t(...about)}`);
    }],
    about: [['kısa tanıtım', 'a short introduction'], () => {
      print(t('Android ve Windows için uygulamalar, Discord botları ve otomasyon.', 'Apps for Android and Windows, Discord bots and automation.'));
      print(`0x10e = ${0x10e}`);
    }],
    projects: [['projeler ve sürümleri', 'projects and versions'], async () => {
      const list = await site.projects;
      if (!list.length) return print(t('Projeler yüklenemedi. Sayfayı yenile.', 'Could not load the projects. Reload the page.'), 'err');
      for (const p of list) { print(`${p.name} ${p.version}, ${site.number(p.downloads)} ${t('indirme', 'downloads')}`); link('', p.url); }
    }],
    links: [['bağlantılar', 'links'], () => { for (const a of document.querySelectorAll('.links a')) link(a.querySelector('b').textContent, a.href); }],
    music: [['music play, pause, next, prev, list ya da numara', 'music play, pause, next, prev, list or a number'], ([what = 'play']) => {
      const m = site.music;
      if (!m) return print(t('Müzik listesi boş.', 'The music list is empty.'), 'err');
      if (what === 'list') return m.tracks.forEach((x, i) => print(`${String(i + 1).padStart(2)}  ${x.title}, ${x.artist}`));
      if (what === 'pause') m.pause();
      else if (what === 'play') m.play();
      else if (what === 'next') m.load(m.current + 1);
      else if (what === 'prev') m.load(m.current - 1);
      else if (m.tracks[what - 1]) m.load(what - 1);
      else return print(t(`1 ile ${m.tracks.length} arası bir numara yaz.`, `Type a number from 1 to ${m.tracks.length}.`), 'err');
      print(`${m.tracks[m.current].title}, ${m.tracks[m.current].artist}`);
    }],
    auto: [['siteyi kendi kendine oynatır', 'lets the site play by itself'], () => { dialog.close(); site.autoplay?.(true); }],
    lang: [['lang tr ya da lang en', 'lang tr or lang en'], ([code]) => {
      if (code !== 'tr' && code !== 'en') return print(t('lang tr ya da lang en yaz.', 'Type lang tr or lang en.'), 'err');
      site.setLanguage(code);
      print(t('Dil: Türkçe', 'Language: English'));
    }],
    copy: [['Discord adını kopyalar', 'copies the Discord name'], async () => {
      const name = document.getElementById('handle').textContent;
      try { await navigator.clipboard.writeText(name); print(t(`${name} kopyalandı`, `Copied ${name}`)); } catch { print(name); }
    }],
    repo: [['bu sitenin kaynak kodu', 'the source code of this site'], () => link('', 'https://github.com/0x10e/0x10e')],
    date: [['tarih ve saat', 'date and time'], () => print(new Date().toLocaleString(site.lang))],
    clear: [['ekranı temizler', 'clears the screen'], () => out.replaceChildren()],
    exit: [['terminali kapatır', 'closes the terminal'], () => dialog.close()],
  };

  let history = [];
  try { history = JSON.parse(localStorage.getItem('0x10e_term_history') || '[]').slice(-50); } catch { /* storage can be blocked */ }
  let at = history.length;

  async function run(line) {
    const [name, ...args] = line.trim().split(/\s+/);
    if (!name) return;
    history.push(line);
    at = history.length;
    try { localStorage.setItem('0x10e_term_history', JSON.stringify(history.slice(-50))); } catch { /* storage can be blocked */ }
    print(`$ ${line}`, 'cmd');
    const command = Object.hasOwn(COMMANDS, name.toLowerCase()) && COMMANDS[name.toLowerCase()];
    if (!command) return print(t(`${name} diye bir komut yok. Listeyi görmek için help yaz.`, `There is no command ${name}. Type help for the list.`), 'err');
    await command[1](args);
    out.scrollTop = out.scrollHeight;
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { run(input.value); input.value = ''; }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.min(history.length, Math.max(0, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[at] ?? '';
    } else if (e.key === 'Tab' && input.value) {
      const found = Object.keys(COMMANDS).find((name) => name.startsWith(input.value.toLowerCase()));
      if (found) { e.preventDefault(); input.value = found; }
    } else if (e.ctrlKey && e.key === 'l') { e.preventDefault(); out.replaceChildren(); }
  });

  function open() {
    if (dialog.open) return dialog.close();
    if (!out.childElementCount) print(t('Komutlar için help yaz.', 'Type help for the commands.'));
    dialog.showModal();
    input.focus();
  }
  document.getElementById('terminalButton').addEventListener('click', open);
  document.getElementById('terminalClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === '`') { e.preventDefault(); open(); } });
  const label = () => document.getElementById('terminalClose').setAttribute('aria-label', t('Terminali kapat', 'Close the terminal'));
  document.addEventListener('language', label);
  label();
})();
