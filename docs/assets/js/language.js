/*
 * Turkish and English. Elements carry both texts in data-tr and data-en; scripts use site.t(tr, en)
 * and listen for the "language" event on document.
 */
window.site = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  lang: 'tr',
  demos: {}, // what a section does by itself during autoplay, see autoplay.js
  t: (tr, en) => (site.lang === 'en' ? en : tr),
  // The year of a date, unless it is this year; toLocaleDateString leaves out undefined.
  yearIfOld: (date) => (new Date(date).getFullYear() === new Date().getFullYear() ? undefined : 'numeric'),
  number: (v) => Number(v).toLocaleString(site.lang === 'en' ? 'en-US' : 'tr-TR'),
  setLanguage(lang) {
    site.lang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem('0x10e_lang', lang); } catch { /* storage can be blocked */ }
    for (const el of document.querySelectorAll('[data-tr]')) el.textContent = el.dataset[lang];
    const button = document.getElementById('languageButton');
    button.textContent = lang === 'en' ? 'Türkçe' : 'English';
    button.lang = lang === 'en' ? 'tr' : 'en';
    button.setAttribute('aria-label', lang === 'en' ? 'Türkçeye geç' : 'Switch to English');
    document.dispatchEvent(new Event('language'));
  },
};
document.getElementById('languageButton').addEventListener('click', () => site.setLanguage(site.lang === 'en' ? 'tr' : 'en'));
document.addEventListener('DOMContentLoaded', () => {
  let saved = null;
  try { saved = localStorage.getItem('0x10e_lang'); } catch { /* storage can be blocked */ }
  site.setLanguage(saved === 'en' ? 'en' : 'tr');
});
