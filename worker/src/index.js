// Cloudflare Worker: verifies Turnstile server-side. On success it returns the WhatsApp
// link and a vCard that includes the number. The number lives only in the WA_NUMBER secret.
//
// Secrets: TURNSTILE_SECRET, WA_NUMBER (digits only, e.g. 628xxxxxxxxxx).
// Allowed origin is hard-coded: keep it to the card domain.
// Every path returns a JSON response with CORS headers; nothing is allowed to throw.

const ALLOWED_ORIGIN = 'https://fen.my.id';
const ALLOWED_HOSTNAME = 'fen.my.id';
const MAX_BODY_BYTES = 4096;
const MAX_TOKEN_LENGTH = 2048;
const VERIFY_TIMEOUT_MS = 8000;

const CARD = {
  full: 'Fenton Martin',
  title: 'Entrepreneur',
  email: 'hi@fen.my.id',
  site: 'https://fen.my.id/',
  linkedin: 'https://www.linkedin.com/in/fentonmartin',
  github: 'https://github.com/fentonmartin',
  instagram: 'https://www.instagram.com/fenxm',
};

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Access-Control-Max-Age': '86400',
      'Cache-Control': 'no-store',
      Vary: 'Origin',
    };
    try {
      return await handle(request, env, cors);
    } catch (err) {
      console.error('unhandled', err && err.stack ? err.stack : err);
      return json({ error: 'internal error' }, 500, cors);
    }
  },
};

async function handle(request, env, cors) {
  const origin = request.headers.get('Origin') || '';
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST' || origin !== ALLOWED_ORIGIN) {
    return json({ error: 'forbidden' }, 403, cors);
  }
  if (!env.TURNSTILE_SECRET) return json({ error: 'not configured' }, 503, cors);

  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_BODY_BYTES) return json({ error: 'payload too large' }, 413, cors);

  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ error: 'payload too large' }, 413, cors);
    body = JSON.parse(text);
  } catch {
    return json({ error: 'bad request' }, 400, cors);
  }
  const token = body && typeof body.token === 'string' ? body.token : '';
  if (!token || token.length > MAX_TOKEN_LENGTH) return json({ error: 'missing token' }, 400, cors);

  const result = await verifyTurnstile(token, env.TURNSTILE_SECRET, request.headers.get('CF-Connecting-IP'));
  if (!result) return json({ error: 'verification unavailable' }, 502, cors);
  if (result.success !== true) return json({ error: 'verification failed' }, 403, cors);
  if (result.hostname && result.hostname !== ALLOWED_HOSTNAME) {
    return json({ error: 'verification failed' }, 403, cors);
  }

  const num = String(env.WA_NUMBER || '').replace(/\D/g, '');
  if (!num) return json({ error: 'not configured' }, 503, cors);

  return json({ wa: num, vcard: buildVcard(num) }, 200, cors);
}

// Returns the siteverify result, or null if Cloudflare could not be reached or answered badly.
async function verifyTurnstile(token, secret, ip) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        secret,
        response: token,
        remoteip: ip || undefined,
        idempotency_key: crypto.randomUUID(),
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data && typeof data === 'object' ? data : null;
  } catch (err) {
    console.error('siteverify', err && err.message ? err.message : err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function buildVcard(num) {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Martin;Fenton;;;',
    `FN:${CARD.full}`,
    `TITLE:${CARD.title}`,
    `EMAIL;TYPE=INTERNET:${CARD.email}`,
    `TEL;TYPE=CELL,VOICE:+${num}`,
    `IMPP;X-SERVICE-TYPE=WhatsApp:https://wa.me/${num}`,
    `URL:${CARD.site}`,
    `URL;TYPE=LinkedIn:${CARD.linkedin}`,
    `URL;TYPE=GitHub:${CARD.github}`,
    `URL;TYPE=Instagram:${CARD.instagram}`,
    'END:VCARD',
    '',
  ].join('\r\n');
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'content-type': 'application/json' },
  });
}
