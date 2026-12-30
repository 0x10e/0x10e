/*
 * Discord name, picture and live status: the status text if one is set, then the music or game. The picture comes from assets/discord/profile.json, which
 * the publishing workflow refreshes; the live status comes from Lanyard (api.lanyard.rest).
 */
(() => {
  const ID = '558968680160034817';
  const presence = document.getElementById('presence');
  let live = null;

  fetch('assets/discord/profile.json').then((r) => r.json()).then((profile) => {
    if (profile.avatarImage) document.getElementById('avatar').src = `assets/discord/${profile.avatarImage}`;
    if (profile.user?.username) document.getElementById('handle').textContent = profile.user.username;
  }).catch(() => { });

  function show() {
    const status = live?.discord_status ?? 'offline';
    const names = { online: ['Çevrimiçi', 'Online'], idle: ['Boşta', 'Idle'], dnd: ['Rahatsız etmeyin', 'Do not disturb'], offline: ['Çevrimdışı', 'Offline'] };
    const game = live?.activities?.find((a) => a.type === 0);
    presence.dataset.status = status;
    const own = live?.activities?.find((a) => a.type === 4);
    const now = live?.listening_to_spotify && live.spotify
      ? site.t(`${live.spotify.artist}, ${live.spotify.song} dinliyor`, `Listening to ${live.spotify.song} by ${live.spotify.artist}`)
      : game ? site.t(`${game.name} oynuyor`, `Playing ${game.name}`)
        : '';
    const lines = [];
    if (own?.state || own?.emoji) {
      const line = document.createElement('b');
      if (own.emoji?.id) {
        const img = document.createElement('img');
        img.src = `https://cdn.discordapp.com/emojis/${own.emoji.id}.webp?size=48${own.emoji.animated ? '&animated=true' : ''}`;
        img.alt = own.emoji.name;
        line.append(img, ' ');
      } else if (own.emoji) line.append(`${own.emoji.name} `);
      line.append(own.state ?? '');
      lines.push(line);
    }
    if (now) lines.push(now);
    lines.push(site.t(...(names[status] ?? names.offline)));
    presence.replaceChildren(...lines.map((text) => {
      const line = document.createElement('span');
      line.append(text);
      return line;
    }));
  }

  let retry = 2000;
  function connect() {
    const socket = new WebSocket('wss://api.lanyard.rest/socket');
    let beat = 0;
    socket.addEventListener('message', (event) => {
      const { op, d } = JSON.parse(event.data);
      if (op === 1) {
        socket.send(JSON.stringify({ op: 2, d: { subscribe_to_id: ID } }));
        beat = setInterval(() => socket.send(JSON.stringify({ op: 3 })), d.heartbeat_interval);
      } else if (op === 0) {
        retry = 2000;
        live = d;
        show();
      }
    });
    socket.addEventListener('close', () => {
      clearInterval(beat);
      setTimeout(connect, retry);
      retry = Math.min(60000, retry * 2);
    });
  }
  document.addEventListener('language', show);
  show();
  connect();
})();
