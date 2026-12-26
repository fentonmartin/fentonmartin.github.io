// Card interactions: flip, theme toggle and full-screen QR.
import { THEME_COLORS } from './theme.js';

const root = document.documentElement;
const themeBtns = document.querySelectorAll('[data-theme-toggle]');
const fs = document.getElementById('qr-fs');
const fsClose = document.getElementById('qr-fs-close');
const fullBtns = document.querySelectorAll('[data-qr-full]');
const themeMeta = document.querySelector('meta[name="theme-color"]');
let lastFocus = null;
let lock = null;

// ---- flip front <-> back (each card has its own flipper; corner buttons flip with the card) ----
// The face turned away is inert: not focusable, not read by screen readers.
document.querySelectorAll('.flipper').forEach((flipper) => {
  const front = flipper.querySelector('.front');
  const back = flipper.querySelector('.back');
  const btns = flipper.querySelectorAll('[data-flip]');
  const setFlipped = (on) => {
    flipper.classList.toggle('is-flipped', on);
    btns.forEach((b) => b.setAttribute('aria-expanded', on ? 'true' : 'false'));
    front.inert = on;
    back.inert = !on;
    front.setAttribute('aria-hidden', on ? 'true' : 'false');
    back.setAttribute('aria-hidden', on ? 'false' : 'true');
    const target = (on ? back : front).querySelector('[data-flip]');
    if (target && document.activeElement && document.activeElement.hasAttribute('data-flip')) target.focus();
  };
  btns.forEach((b) => b.addEventListener('click', () => setFlipped(!flipper.classList.contains('is-flipped'))));
});

// ---- theme (both faces) ----
const syncTheme = () => {
  const light = root.classList.contains('light');
  themeBtns.forEach((b) => b.setAttribute('aria-pressed', light ? 'true' : 'false'));
  if (themeMeta) themeMeta.setAttribute('content', light ? THEME_COLORS.light : THEME_COLORS.dark);
};
themeBtns.forEach((b) => {
  b.addEventListener('click', () => {
    const next = root.classList.contains('light') ? 'dark' : 'light';
    root.classList.remove('dark', 'light');
    root.classList.add(next);
    try { localStorage.setItem('fen-theme', next); } catch {}
    syncTheme();
  });
});
syncTheme();

// ---- full-screen QR ----
if (fs && fsClose) {
  const openFs = () => {
    lastFocus = document.activeElement;
    fs.hidden = false;
    root.classList.add('fs-open');
    fsClose.focus();
    try {
      if (fs.requestFullscreen) fs.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      else if (fs.webkitRequestFullscreen) fs.webkitRequestFullscreen();
    } catch {}
    try {
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {});
    } catch {}
  };
  const closeFs = () => {
    if (fs.hidden) return;
    fs.hidden = true;
    root.classList.remove('fs-open');
    try {
      const fe = document.fullscreenElement || document.webkitFullscreenElement;
      if (fe) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } catch {}
    try { if (lock) { lock.release(); lock = null; } } catch {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  fullBtns.forEach((b) => b.addEventListener('click', openFs));
  fsClose.addEventListener('click', (e) => { e.stopPropagation(); closeFs(); });
  fs.addEventListener('click', closeFs);
  document.addEventListener('keydown', (e) => {
    if (fs.hidden) return;
    if (e.key === 'Escape') closeFs();
    else if (e.key === 'Tab') { e.preventDefault(); fsClose.focus(); }
  });
  const onFsChange = () => {
    if (!(document.fullscreenElement || document.webkitFullscreenElement)) closeFs();
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
}

// ---- second screen: arrow buttons ----
const linksEl = document.getElementById('links');
const scroller = document.querySelector('.pages');
document.querySelectorAll('[data-scroll]').forEach((b) => {
  b.addEventListener('click', () => {
    linksEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// ---- categories -> links (same card, slides sideways; browser Back returns to categories) ----
const views = [...document.querySelectorAll('[data-view]')];
if (views.length) {
  const show = (id) => {
    const target = views.some((v) => v.dataset.view === id) ? id : 'home';
    views.forEach((v) => {
      const on = v.dataset.view === target;
      v.classList.toggle('is-active', on);
      v.classList.toggle('is-left', !on && v.dataset.view === 'home');
      v.inert = !on;
      v.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    return target;
  };
  // Too many links for the screen: let that list scroll inside the card instead of growing the card.
  const fit = () => document.querySelectorAll('.view .links-body').forEach((b) => {
    b.classList.remove('is-scroll');
    if (b.scrollHeight > window.innerHeight - 360) b.classList.add('is-scroll');
  });
  fit();
  window.addEventListener('resize', fit);
  document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
    history.pushState({ v: 1 }, '', '#' + b.dataset.open);
    show(b.dataset.open);
  }));
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => {
    if (history.state && history.state.v) history.back();
    else { history.replaceState(null, '', location.pathname); show('home'); }
  }));
  window.addEventListener('popstate', () => show(location.hash.slice(1)));
  // Opened with #category: jump straight to the links screen.
  if (location.hash.length > 1 && show(location.hash.slice(1)) !== 'home' && linksEl && scroller) scroller.scrollTop = linksEl.offsetTop;
}

// ---- PWA: service worker makes the card installable and usable offline ----
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
