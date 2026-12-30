/*
 * Visitor counter shared by everyone who opens the site.
 * Uses the free Abacus counter service (abacus.jasoncameron.dev), namespace 0x10e-github-io.
 * One visit is counted per browser per day (a repeat visit the same day only reads the number).
 * The service sees the visitor's IP address, like any server would. If it cannot be reached the
 * site falls back to the count kept in this browser.
 *
 * window.siteVisitors resolves to { count, shared }.
 */
(() => {
  const BASE = 'https://abacus.jasoncameron.dev';
  const NAMESPACE = '0x10e-github-io';
  const KEY = 'visits';
  const DAY_KEY = '0x10e_visit_day';

  const today = new Date().toISOString().slice(0, 10);
  let counted = '';
  try { counted = localStorage.getItem(DAY_KEY) || ''; } catch (_) { }
  const hit = counted !== today && location.hostname === '0x10e.github.io'; // local copies only read the number

  const local = () => {
    try { return parseInt(localStorage.getItem('0x10e_local_visits') || '1', 10) || 1; } catch (_) { return 1; }
  };

  window.siteVisitors = fetch(`${BASE}/${hit ? 'hit' : 'get'}/${NAMESPACE}/${KEY}`, { signal: AbortSignal.timeout(6000) })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then((data) => {
      if (hit) { try { localStorage.setItem(DAY_KEY, today); } catch (_) { } }
      const count = Number(data.value);
      if (!Number.isFinite(count)) throw new Error('bad value');
      return { count, shared: true };
    })
    .catch(() => ({ count: local(), shared: false }));

  // The counter in the profile shows the same number.
  window.siteVisitors.then(({ count }) => {
    const el = document.getElementById('visitorCount');
    if (el) el.textContent = site.number(count);
  });
})();
