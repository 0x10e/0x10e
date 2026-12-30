/*
 * Music from assets/audio/tracks.json, in random order. Nothing plays until the visitor asks for it.
 * While it plays, site.bass (0 to 1) drives the tunnel and the play button.
 */
(async () => {
  const $ = (id) => document.getElementById(id);
  const audio = $('audio');
  const player = $('player');
  const queue = $('queue');
  const tracks = await fetch('assets/audio/tracks.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  if (!tracks.length) return;
  for (let i = tracks.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tracks[i], tracks[j]] = [tracks[j], tracks[i]]; }
  let current = 0;
  let analyser = null;
  let bins = null;
  let floor = 0;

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
  }

  function load(index, start = true) {
    current = (index + tracks.length) % tracks.length;
    audio.src = `assets/audio/${encodeURIComponent(tracks[current].file)}`;
    $('trackTitle').textContent = tracks[current].title;
    $('trackArtist').textContent = tracks[current].artist || '';
    [...queue.children].forEach((b, i) => b.setAttribute('aria-current', String(i === current)));
    if (start) play();
  }
  function play() {
    listen();
    player.classList.add('is-open');
    return audio.play().catch(() => { });
  }
  function showQueue(show) { queue.hidden = !show; $('track').setAttribute('aria-expanded', String(show)); }

  function label() {
    $('play').setAttribute('aria-label', audio.paused ? site.t('Müziği çal', 'Play music') : site.t('Duraklat', 'Pause'));
    $('previous').setAttribute('aria-label', site.t('Önceki parça', 'Previous track'));
    $('next').setAttribute('aria-label', site.t('Sonraki parça', 'Next track'));
    $('volume').setAttribute('aria-label', site.t('Ses seviyesi', 'Volume'));
    $('seek').setAttribute('aria-label', site.t('Parçada ilerle', 'Seek in track'));
  }

  queue.append(...tracks.map((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t.title;
    const artist = document.createElement('span');
    artist.textContent = t.artist || '';
    b.append(artist);
    b.addEventListener('click', () => { load(i); showQueue(false); });
    return b;
  }));
  $('play').addEventListener('click', () => (audio.paused ? play() : audio.pause()));
  $('previous').addEventListener('click', () => load(current - 1));
  $('next').addEventListener('click', () => load(current + 1));
  $('track').addEventListener('click', () => showQueue(queue.hidden));
  document.addEventListener('pointerdown', (e) => { if (!player.contains(e.target)) showQueue(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showQueue(false); });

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
  });
  audio.addEventListener('ended', () => load(current + 1));
  for (const type of ['play', 'pause']) audio.addEventListener(type, () => { player.classList.toggle('is-playing', !audio.paused); label(); });
  document.addEventListener('language', label);

  site.music = { tracks, play, pause: () => audio.pause(), load, get current() { return current; }, get playing() { return !audio.paused; } };
  load(0, false);
  label();
  player.hidden = false;
})();
