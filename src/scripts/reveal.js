// WhatsApp reveal: runs Turnstile invisibly, asks the Worker for the number, caches it on the device.
// Anything that fails leaves the basic card as it is: no WhatsApp button, plain vCard.

// Bump CACHE_VERSION whenever the WhatsApp number or vCard changes: old entries are then ignored at once.
const CACHE_VERSION = 'v1';
const KEY = `fen-verified-${CACHE_VERSION}`;
const TTL = 14 * 24 * 60 * 60 * 1000; // 14 days
const REQUEST_TIMEOUT = 10000;

function init() {
  const host = document.getElementById('ts-host');
  const send = document.getElementById('wa-send');
  const sendLink = document.getElementById('wa-send-link'); // same button inside Links > Services
  const save = document.getElementById('save-contact');
  if (!host || !send || !save) return;
  const endpoint = host.dataset.endpoint;
  const sitekey = host.dataset.sitekey;
  if (!endpoint || !sitekey) return;

  const valid = (d) => Boolean(
    d && typeof d.wa === 'string' && /^\d{6,15}$/.test(d.wa) &&
    typeof d.vcard === 'string' && d.vcard.startsWith('BEGIN:VCARD'),
  );
  const readCache = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (valid(v) && typeof v.exp === 'number' && v.exp > Date.now()) return v;
      localStorage.removeItem(KEY);
    } catch {}
    return null;
  };
  const writeCache = (d) => {
    try { localStorage.setItem(KEY, JSON.stringify({ wa: d.wa, vcard: d.vcard, exp: Date.now() + TTL })); } catch {}
  };
  const apply = (d) => {
    try { save.href = URL.createObjectURL(new Blob([d.vcard], { type: 'text/vcard' })); } catch {}
    send.href = `https://wa.me/${d.wa}`;
    send.hidden = false;
    if (sendLink) { sendLink.href = send.href; sendLink.hidden = false; }
  };

  const onToken = async (token) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT);
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token }),
        signal: ctrl.signal,
      });
      const d = r.ok ? await r.json() : null;
      if (!valid(d)) return; // negative or error: show nothing extra
      writeCache(d);
      apply(d);
    } catch {
      // network error, timeout or bad JSON: keep the basic card
    } finally {
      clearTimeout(timer);
    }
  };

  let retried = false;
  let widget = null;
  const retry = () => {
    if (retried) return;
    retried = true;
    setTimeout(() => {
      try { window.turnstile.reset(widget); window.turnstile.execute(widget); } catch {}
    }, 3000);
  };
  const run = () => {
    try {
      // Invisible mode comes from the widget type set in the Cloudflare dashboard, not from a parameter.
      widget = window.turnstile.render(host, {
        sitekey,
        execution: 'execute',
        callback: onToken,
        // widget failed to load or was rejected: try once more after a short pause
        'error-callback': () => { retry(); return true; },
        'expired-callback': () => {},
      });
      window.turnstile.execute(widget);
    } catch {}
  };
  const waitForApi = (tries) => {
    if (window.turnstile && typeof window.turnstile.render === 'function') { run(); return; }
    if (tries > 100) return; // give up after ~15s
    setTimeout(() => waitForApi(tries + 1), 150);
  };

  const cached = readCache();
  if (cached) { apply(cached); return; } // already verified on this device: no Turnstile, no Worker call
  waitForApi(0);
}

try { init(); } catch {}
