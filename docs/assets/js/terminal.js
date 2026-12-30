/*
 * Interactive terminal, rebuilt.
 * - Commands are registered once with a description, so `help` is generated from them.
 * - Tab completes (press again to cycle), arrows walk a history that survives reloads,
 *   Ctrl+L clears, Ctrl+C cancels the line, Esc closes, Ctrl+` opens and closes.
 * - Everything is bilingual through t(tr, en).
 * Uses globals from script.js: currentLang, I18N, discordDisplayName, discordUsername,
 * DISCORD_ID, SITE_THEMES, applySiteTheme, applyLanguage, copyDiscordHandle,
 * playLocalMusic, playMechanicalKeySound.
 */
(() => {
  const card = document.getElementById('terminalCard');
  const out = document.getElementById('terminalBody');
  const input = document.getElementById('termInput');
  const openBtn = document.getElementById('terminalToggleBtn');
  const closeBtn = document.getElementById('termClose');
  if (!card || !out || !input) return;

  const t = (tr, en) => (typeof currentLang !== 'undefined' && currentLang === 'en' ? en : tr);
  const HISTORY_KEY = '0x10e_term_history';
  const MODE = document.documentElement.dataset.mode;

  const LINKS = [
    ['Discord', 'https://discord.com/users/558968680160034817'],
    ['YouTube', 'https://www.youtube.com/@Efes57'],
    ['GitHub', 'https://github.com/0x10e'],
    ['Steam', 'https://steamcommunity.com/profiles/76561199049609011/'],
  ];

  // ── Output ──
  function print(text, kind = 'out') {
    const line = document.createElement('div');
    line.className = `term-line ${kind}`;
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
    return line;
  }
  function printLink(label, url) {
    const line = document.createElement('div');
    line.className = 'term-line out';
    const name = document.createElement('span');
    name.className = 'dim';
    name.textContent = `${label.padEnd(9)}`;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = url.replace(/^https:\/\/(www\.)?/, '');
    line.append(name, a);
    out.appendChild(line);
  }
  const lines = (list, kind) => list.forEach((l) => print(l, kind));

  // ── Commands ──
  const commands = {};
  const cmd = (name, tr, en, run, aliases = []) => {
    commands[name] = { tr, en, run };
    aliases.forEach((alias) => { commands[alias] = { hidden: true, run }; });
  };

  cmd('help', 'komutları listeler', 'list the commands', () => {
    const width = Math.max(...Object.keys(commands).filter((n) => !commands[n].hidden).map((n) => n.length)) + 2;
    print(t('Komutlar', 'Commands'), 'head');
    for (const name of Object.keys(commands)) {
      if (commands[name].hidden) continue;
      print(`  ${name.padEnd(width)}${t(commands[name].tr, commands[name].en)}`);
    }
    print(t('Tab tamamlar, ↑ ↓ geçmiş, Ctrl+L temizler.', 'Tab completes, ↑ ↓ history, Ctrl+L clears.'), 'dim');
  }, ['?']);

  cmd('about', 'kısa tanıtım', 'a short intro', () => {
    print(discordDisplayName, 'head');
    print(`@${discordUsername}`, 'dim');
    print(t('Discord botları, otomasyon ve web.', 'Discord bots, automation and the web.'));
    print(`0x10e = ${0x10e}`, 'dim');
  }, ['whoami']);

  cmd('links', 'bağlantılar', 'links', () => LINKS.forEach(([name, url]) => printLink(name, url)), ['socials']);

  cmd('projects', 'projeler, sürümler ve indirmeler', 'projects, versions and downloads', async () => {
    const list = await window._projects;
    if (!list || !list.length) return print(t('Projeler yüklenemedi. Sayfayı yenile.', 'Could not load the projects. Reload the page.'), 'err');
    list.forEach((p) => {
      print(`${p.name}  ${p.version}  ${p.downloads} ${t('indirme', 'downloads')}`, 'head');
      printLink('', p.url);
    });
  }, ['projeler']);

  cmd('ls', 'dosyaları listeler', 'list files', () => print('about.txt   links.txt   skills.json'), ['dir']);

  cmd('cat', 'dosya gösterir: cat <dosya>', 'show a file: cat <file>', (args) => {
    const file = (args[0] || '').toLowerCase();
    if (!file) return print(t('Kullanım: cat <dosya>', 'Usage: cat <file>'), 'err');
    if (file === 'about.txt') return commands.about.run([]);
    if (file === 'links.txt') return commands.links.run([]);
    if (file === 'skills.json') return commands.skills.run([]);
    print(`cat: ${file}: ${t('böyle bir dosya yok', 'no such file')}`, 'err');
  });

  cmd('skills', 'yetenekler', 'skills', () => {
    print(t('Yetenekler', 'Skills'), 'head');
    print('  JavaScript · Luau · C#');
    print('  HTML · CSS');
  });

  cmd('music', 'müzik: music [play|pause|next|prev|list|numara]', 'music: music [play|pause|next|prev|list|number]', (args) => {
    const audio = document.getElementById('localMusic');
    if (!audio || !audio.hasAttribute('src')) return print(t('Henüz müzik yok.', 'No tracks yet.'), 'err');
    const what = (args[0] || '').toLowerCase();
    const items = [...document.querySelectorAll('#musicList button')];
    const now = () => print(`${document.getElementById('mpTrackName').textContent} · ${document.querySelector('.mp-track-artist').textContent}`, 'dim');
    if (what === 'list' || what === 'liste') {
      items.forEach((item, i) => print(`  [${i + 1}] ${item.querySelector('.music-item-text').firstChild.textContent}${item.getAttribute('aria-current') === 'true' ? '  ◄' : ''}`));
      return;
    }
    if (['pause', 'stop', 'dur'].includes(what)) audio.pause();
    else if (what === 'next' || what === 'sonraki') document.getElementById('musicNext').click();
    else if (what === 'prev' || what === 'onceki') document.getElementById('musicPrev').click();
    else if (/^\d+$/.test(what)) {
      if (!items[what - 1]) return print(t(`1 ile ${items.length} arası bir numara yaz.`, `Pick a number from 1 to ${items.length}.`), 'err');
      items[what - 1].click();
    } else if (!what || what === 'play' || what === 'cal') playLocalMusic();
    else return print(t('Kullanım: music [play|pause|next|prev|list|numara]', 'Usage: music [play|pause|next|prev|list|number]'), 'err');
    now();
  });

  cmd('theme', 'renk teması: theme <isim>', 'colour theme: theme <name>', (args) => {
    const list = `${SITE_THEMES.join(', ')}, void`;
    const name = (args[0] || '').toLowerCase();
    if (!name) { print(`${t('Temalar', 'Themes')}: ${list}`); return; }
    const mode = { crimson: 'bloodmoon', violet: 'synthwave', default: 'void', reset: 'void' }[name] || name;
    if (mode !== 'void' && !SITE_THEMES.includes(mode)) return print(`${t('Bilinmeyen tema', 'Unknown theme')}: ${name}`, 'err');
    applySiteTheme(mode);
    try { mode === 'void' ? localStorage.removeItem('0x10e_theme') : localStorage.setItem('0x10e_theme', mode); } catch (_) { }
    print(`${t('Tema', 'Theme')}: ${mode}`, 'ok');
  });

  cmd('lang', 'dil: lang <tr|en>', 'language: lang <tr|en>', (args) => {
    const code = (args[0] || '').toLowerCase();
    if (code === 'tr') { applyLanguage('tr'); print('Dil: Türkçe', 'ok'); }
    else if (code === 'en') { applyLanguage('en'); print('Language: English', 'ok'); }
    else print(`${t('Geçerli dil', 'Current language')}: ${currentLang.toUpperCase()}  (lang <tr|en>)`);
  });

  cmd('mode', 'görünüm: mode <page|card>', 'layout: mode <page|card>', (args) => {
    const name = (args[0] || '').toLowerCase();
    if (name !== 'page' && name !== 'card') return print(`${t('Şu an', 'Now')}: ${MODE}  (mode <page|card>)`);
    print(t('Yeniden yükleniyor...', 'Reloading...'), 'dim');
    const url = new URL(location.href);
    url.searchParams.set('mode', name);
    setTimeout(() => location.assign(url), 250);
  }, ['layout']);

  cmd('art', 'sayfa görünümünde sembol: art <star|hex>', 'symbol in the page layout: art <star|hex>', (args) => {
    const name = (args[0] || '').toLowerCase();
    if (name !== 'star' && name !== 'hex') return print('art <star|hex>');
    const url = new URL(location.href);
    url.searchParams.set('mode', 'page');
    url.searchParams.set('art', name);
    print(t('Yeniden yükleniyor...', 'Reloading...'), 'dim');
    setTimeout(() => location.assign(url), 250);
  });

  cmd('tag', 'Discord sunucu etiketi', 'Discord server tag', () => {
    const el = document.getElementById('dcTag');
    print(el ? el.querySelector('.dc-tag-text').textContent : '-', 'head');
    print(t('Discord sunucu etiketi', 'Discord server tag'), 'dim');
  });

  cmd('copy', 'Discord kullanıcı adını kopyalar', 'copy the Discord handle', () => {
    copyDiscordHandle();
    print(`@${discordUsername} ${t('kopyalandı', 'copied')}`, 'ok');
  });

  cmd('repo', 'GitHub deposunu açar', 'open the GitHub repository', () => {
    window.open('https://github.com/0x10e/0x10e', '_blank', 'noopener,noreferrer');
    print(t('Yeni sekmede açılıyor...', 'Opening in a new tab...'), 'dim');
  });

  cmd('echo', 'yazıyı yazdırır', 'print text', (args) => print(args.join(' ')));
  cmd('date', 'tarih ve saat', 'date and time', () => print(new Date().toString()));
  cmd('history', 'komut geçmişi', 'command history', () => history.forEach((h, i) => print(`  ${String(i + 1).padStart(3)}  ${h}`)));
  cmd('clear', 'ekranı temizler', 'clear the screen', () => { out.textContent = ''; }, ['cls']);
  cmd('exit', 'terminali kapatır', 'close the terminal', () => close(), ['quit']);

  // ── State ──
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]').slice(-50); } catch (_) { }
  let cursor = -1;
  let completions = [];
  let completionAt = -1;

  function open() {
    card.classList.remove('hidden');
    setTimeout(() => input.focus(), 120);
  }
  function close() { card.classList.add('hidden'); }
  function toggle(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    card.classList.contains('hidden') ? open() : close();
  }

  function run(raw) {
    const parts = raw.trim().split(/\s+/);
    const name = parts[0].toLowerCase();
    print(`${discordDisplayName}@root:~$ ${raw}`, 'cmd');
    const found = commands[name];
    if (!found) return print(`${name}: ${t('komut bulunamadı. `help` yaz.', 'command not found. Type `help`.')}`, 'err');
    try { found.run(parts.slice(1)); } catch (error) { print(String(error), 'err'); }
  }

  input.addEventListener('keydown', (e) => {
    if (!e.ctrlKey && !e.altKey && !e.metaKey && e.key.length <= 9 && typeof playMechanicalKeySound === 'function') playMechanicalKeySound(e.key);
    if (e.key !== 'Tab') completionAt = -1;

    if (e.key === 'Enter') {
      const raw = input.value.trim();
      input.value = '';
      cursor = -1;
      if (!raw) return;
      history.push(raw);
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-50))); } catch (_) { }
      run(raw);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      cursor = cursor === -1 ? history.length - 1 : Math.max(0, cursor - 1);
      input.value = history[cursor];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cursor === -1) return;
      cursor += 1;
      input.value = cursor >= history.length ? (cursor = -1, '') : history[cursor];
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (completionAt === -1) {
        const head = input.value.trim().toLowerCase();
        completions = Object.keys(commands).filter((n) => !commands[n].hidden && n.startsWith(head));
        if (!completions.length) return;
        completionAt = 0;
      } else {
        completionAt = (completionAt + 1) % completions.length;
      }
      input.value = completions[completionAt];
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      out.textContent = '';
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      if (input.value) print(`${discordDisplayName}@root:~$ ${input.value}^C`, 'cmd');
      input.value = '';
    } else if (e.key === 'Escape') {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === '`') toggle(e);
  });
  card.addEventListener('click', (e) => { if (!e.target.closest('a')) input.focus(); });
  if (openBtn) openBtn.addEventListener('click', toggle);
  if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); close(); });
})();
