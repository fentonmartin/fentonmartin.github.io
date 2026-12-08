// Inline theme bootstrap. Runs before paint so there is no flash of the wrong theme.
// Kept as a string so astro.config.mjs can hash the exact same bytes for the CSP.
export const THEME_COLORS = { dark: '#0b0d10', light: '#9aa3b0' };

export const themeScript = `(function () {
  var t = 'dark';
  try {
    t = localStorage.getItem('fen-theme');
    if (t !== 'light' && t !== 'dark') {
      t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
  } catch (e) { t = 'dark'; }
  document.documentElement.classList.add(t);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', t === 'light' ? '${THEME_COLORS.light}' : '${THEME_COLORS.dark}');
})();`;
