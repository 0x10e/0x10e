/*
 * What the other scripts share.
 */
window.site = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  demos: {}, // what a section does by itself during autoplay, see autoplay.js
  // The year of a date, unless it is this year; toLocaleDateString leaves out undefined.
  yearIfOld: (date) => (new Date(date).getFullYear() === new Date().getFullYear() ? undefined : 'numeric'),
  number: (v) => Number(v).toLocaleString('en-US'),
};
