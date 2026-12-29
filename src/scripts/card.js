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
  btns.forEach((b) => b.addEventListener('click', () => {
    // On the links card, while a category is open, the QR button acts as Back (same spot, same button).
    if (b.closest('[data-cat-open]')) { document.dispatchEvent(new CustomEvent('cat-back')); return; }
    setFlipped(!flipper.classList.contains('is-flipped'));
  }));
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
  const fsImg = fs.querySelector('.qr-fs-img');
  const fsCap = fs.querySelector('.qr-fs-cap');
  const dflt = { src: fsImg.getAttribute('src'), alt: fsImg.getAttribute('alt'), cap: fsCap.textContent };
  const openFs = (e) => {
    // A QR button may name its own image and caption (QRIS card); otherwise the card's own QR is shown.
    const b = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget : null;
    fsImg.setAttribute('src', (b && b.dataset.fullSrc) || dflt.src);
    fsImg.setAttribute('alt', (b && b.dataset.fullCap) || dflt.alt);
    fsCap.textContent = (b && b.dataset.fullCap) || dflt.cap;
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
    document.getElementById(b.dataset.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    // QR button <-> Back button on the links card
    const card = document.querySelector('.links-card');
    const qrBtn = card && card.querySelector('.qr-top');
    if (card && qrBtn) {
      const open = target !== 'home';
      if (open) card.setAttribute('data-cat-open', ''); else card.removeAttribute('data-cat-open');
      qrBtn.setAttribute('aria-label', open ? 'Back to categories' : 'Show QR code');
      qrBtn.setAttribute('title', open ? 'Back' : 'QR code');
    }
    return target;
  };
  // Too many links for the screen: the list scrolls inside the card (title, Back and footer stay put).
  // Soft fades at the top/bottom edge show that there is more to scroll.
  const CHROME = 270; // card top row (buttons + title) + footer + page margins + the arrow below the card, in px
  const edges = (b) => {
    b.toggleAttribute('data-top', b.scrollTop > 2);
    b.toggleAttribute('data-bottom', b.scrollTop + b.clientHeight < b.scrollHeight - 2);
  };
  const fit = () => document.querySelectorAll('.view .links-body').forEach((b) => {
    b.classList.remove('is-scroll');
    b.removeAttribute('data-top'); b.removeAttribute('data-bottom');
    if (b.scrollHeight > window.innerHeight - CHROME) { b.classList.add('is-scroll'); edges(b); }
  });
  document.querySelectorAll('.view .links-body').forEach((b) => b.addEventListener('scroll', () => edges(b), { passive: true }));
  fit();
  window.addEventListener('resize', fit);
  document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
    history.pushState({ v: 1 }, '', '#' + b.dataset.open);
    show(b.dataset.open);
    const list = document.querySelector('.view.is-active .links-body');
    if (list) { list.scrollTop = 0; edges(list); }
  }));
  document.addEventListener('cat-back', () => {
    if (history.state && history.state.v) history.back();
    else { history.replaceState(null, '', location.pathname); show('home'); }
  });
  window.addEventListener('popstate', () => show(location.hash.slice(1)));
  // Opened with #category: jump straight to the links screen.
  if (location.hash.length > 1 && show(location.hash.slice(1)) !== 'home' && linksEl && scroller) scroller.scrollTop = linksEl.offsetTop;
}

// ---- company dialogs (Links > Brand & Business) ----
document.querySelectorAll('[data-company]').forEach((b) => b.addEventListener('click', () => {
  const d = [...document.querySelectorAll('[data-dialog]')].find((x) => x.dataset.dialog === b.dataset.company);
  if (d && !d.open) d.showModal();
}));
document.querySelectorAll('dialog[data-dialog]').forEach((d) => {
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-dialog-close]')) d.close(); }); // backdrop or X
});

// ---- press feedback: the bounce plays first, then the action runs (page change, link, flip) ----
// A real click is held back for POP_DELAY ms, the element pops, then the same click is replayed.
const POP_DELAY = 280;
const POP_SEL = '.icon-btn, .wa-send, .scroll-btn, .corner, .qr-tap';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pop = (el) => {
  el.classList.remove('is-pop');
  void el.offsetWidth; // restart the animation on rapid taps
  el.classList.add('is-pop');
  el.addEventListener('animationend', () => el.classList.remove('is-pop'), { once: true });
};
document.addEventListener('click', (e) => {
  const el = e.target.closest(POP_SEL);
  if (!el || !e.isTrusted || el.__replay || calm.matches) return;
  if (el.__busy) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  pop(el);
  if (el.hasAttribute('data-theme-toggle')) return; // theme switches at once, the pop plays on top
  e.preventDefault();
  e.stopImmediatePropagation();
  el.__busy = true;
  setTimeout(() => {
    el.__busy = false;
    el.__replay = true;
    el.click();
    el.__replay = false;
  }, POP_DELAY);
}, true);

// ---- tactile feedback: a short buzz on press where the device supports it ----
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && navigator.vibrate) {
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.icon-btn, .corner, .wa-send, .scroll-btn, .qr-tap')) navigator.vibrate(8);
  }, { passive: true });
}

// ---- PWA: service worker makes the card installable and usable offline ----
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
