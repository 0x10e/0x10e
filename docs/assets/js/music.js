/*
 * Music from assets/audio/tracks.json, in random order. The player starts closed and nothing plays
 * until the visitor asks for it: the hexagon opens and closes the panel without touching the music,
 * the cross in the panel stops the music and closes it.
 * While music plays, site.bass (0 to 1) drives the tunnel and the hexagon.
 */
(async () => {
  const $ = (id) => document.getElementById(id);
  const audio = $('audio');
  const player = $('player');
  const panel = $('playerPanel');
  const toggle = $('playerToggle');
  const queue = $('queue');
  const canvas = $('spectrum');
  const ctx = canvas.getContext('2d');
  const COLOURS = ['#c4201a', '#0a6b4b', '#2f5fca', '#7a2bb0', '#b03a0c'];
  const BARS = 60;
  const tracks = await fetch('assets/audio/tracks.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  if (!tracks.length) return;
  for (let i = tracks.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tracks[i], tracks[j]] = [tracks[j], tracks[i]]; }
  let current = 0;
  let analyser = null;
  let bins = null;
  let floor = 0;
  const levels = new Array(BARS).fill(0);

  function listen() { // the analyser may only be created after a click
    if (analyser) return;
    const context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.6;
    bins = new Uint8Array(analyser.frequencyBinCount);
    context.createMediaElementSource(audio).connect(analyser).connect(context.destination);
    requestAnimationFrame(measure);
  }
  function measure() {
    requestAnimationFrame(measure);
    let level = 0;
    if (!audio.paused) {
      analyser.getByteFrequencyData(bins);
      const low = (bins[1] + bins[2] + bins[3]) / 765; // about 40 to 150 Hz
      floor += (low - floor) * 0.02; // the usual level of this song; only what rises above it is a beat
      level = Math.min(1, Math.max(0, (low - floor) * 3.2));
    }
    site.bass = Math.max(level, (site.bass || 0) * 0.9);
    player.style.setProperty('--bass', site.reduced ? 0 : site.bass.toFixed(3));
    if (!panel.hidden && !site.reduced) drawSpectrum();
  }

  // Bars stand on the edge of a hexagon: low notes at the top, mirrored left and right.
  function drawSpectrum() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < BARS; i++) {
      const place = Math.min(i, BARS - i) / (BARS / 2);
      const value = bins && !audio.paused ? bins[Math.round(2 + 150 * place ** 1.7)] / 255 : 0;
      levels[i] += (value - levels[i]) * 0.35;
      const a = ((i + 0.5) / BARS) * Math.PI * 2;
      const side = (a % (Math.PI / 3)) - Math.PI / 6;
      const edge = 57 / Math.cos(side);
      const r = edge + 4 + levels[i] ** 1.6 * 62;
      ctx.moveTo(w / 2 + edge * Math.sin(a), h / 2 - edge * Math.cos(a));
      ctx.lineTo(w / 2 + r * Math.sin(a), h / 2 - r * Math.cos(a));
    }
    ctx.stroke();
  }

  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function load(index, start = true) {
    current = (index + tracks.length) % tracks.length;
    audio.src = `assets/audio/${encodeURIComponent(tracks[current].file)}`;
    $('trackTitle').textContent = tracks[current].title;
    $('trackArtist').textContent = tracks[current].artist || '';
    $('elapsed').textContent = '0:00';
    $('length').textContent = '';
    $('seek').value = 0;
    $('seek').style.setProperty('--fill', '0%');
    $('cover').style.setProperty('--track', COLOURS[current % COLOURS.length]);
    [...queue.children].forEach((b, i) => b.setAttribute('aria-current', String(i === current)));
    if (start) play();
  }
  function play() {
    listen();
    return audio.play().catch(() => { });
  }
  function show(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    label();
    if (open) drawSpectrum();
  }
  function showQueue(open) { queue.hidden = !open; $('queueButton').setAttribute('aria-expanded', String(open)); }

  function label() {
    const names = {
      playerToggle: panel.hidden ? ['Müzik çaları aç', 'Open the music player'] : ['Müzik çaları küçült', 'Minimise the music player'],
      playerClose: ['Müziği durdur ve kapat', 'Stop the music and close'],
      play: audio.paused ? ['Çal', 'Play'] : ['Duraklat', 'Pause'],
      previous: ['Önceki parça', 'Previous track'],
      next: ['Sonraki parça', 'Next track'],
      queueButton: ['Parça listesi', 'Track list'],
      volume: ['Ses seviyesi', 'Volume'],
      seek: ['Parçada ilerle', 'Seek in track'],
    };
    for (const [id, text] of Object.entries(names)) {
      $(id).setAttribute('aria-label', site.t(...text));
      if ($(id).type === 'button') $(id).title = site.t(...text);
    }
  }

  queue.append(...tracks.map((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t.title;
    const artist = document.createElement('span');
    artist.textContent = t.artist || '';
    b.append(artist);
    b.addEventListener('click', () => load(i));
    return b;
  }));
  toggle.addEventListener('click', () => show(panel.hidden));
  $('playerClose').addEventListener('click', () => { audio.pause(); show(false); toggle.focus(); });
  $('play').addEventListener('click', () => (audio.paused ? play() : audio.pause()));
  $('previous').addEventListener('click', () => load(current - 1));
  $('next').addEventListener('click', () => load(current + 1));
  $('queueButton').addEventListener('click', () => showQueue(queue.hidden));
  player.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { show(false); toggle.focus(); } });

  const volume = $('volume');
  const seek = $('seek');
  const setVolume = () => { audio.volume = volume.valueAsNumber / 100; volume.style.setProperty('--fill', `${volume.value}%`); };
  volume.addEventListener('input', setVolume);
  setVolume();
  seek.addEventListener('input', () => { audio.currentTime = seek.valueAsNumber; });
  audio.addEventListener('timeupdate', () => {
    if (!Number.isFinite(audio.duration)) return;
    seek.max = audio.duration;
    seek.value = audio.currentTime;
    seek.style.setProperty('--fill', `${(audio.currentTime / audio.duration) * 100}%`);
    $('elapsed').textContent = clock(audio.currentTime);
    $('length').textContent = clock(audio.duration);
  });
  audio.addEventListener('ended', () => load(current + 1));
  for (const type of ['play', 'pause']) audio.addEventListener(type, () => { player.classList.toggle('is-playing', !audio.paused); label(); });
  document.addEventListener('language', label);

  site.music = { tracks, play, pause: () => audio.pause(), load, get current() { return current; }, get playing() { return !audio.paused; } };
  load(0, false);
  label();
  player.hidden = false;
})();
