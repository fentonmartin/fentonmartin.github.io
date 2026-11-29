// Cloudflare Worker: verifies Turnstile server-side. On success it returns the WhatsApp
// link and a vCard that includes the number. The number lives only in the WA_NUMBER secret.
//
// Secrets: TURNSTILE_SECRET, WA_NUMBER (digits only, e.g. 628xxxxxxxxxx).
// Allowed origin is hard-coded: keep it to the card domain.

const ALLOWED_ORIGIN = 'https://fen.my.id';

const CARD = {
  full: 'Fenton Martin',
  title: 'Entrepreneur',
  email: 'hi@fen.my.id',
  site: 'https://fen.my.id/',
  linkedin: 'https://www.linkedin.com/in/fentonmartin',
  github: 'https://github.com/fentonmartin',
  instagram: 'https://www.instagram.com/fenxm',
  city: 'Jakarta',
  country: 'Indonesia',
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Cache-Control': 'no-store',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST' || origin !== ALLOWED_ORIGIN) {
      return new Response('forbidden', { status: 403, headers: cors });
    }

    let token = '';
    try {
      ({ token } = await request.json());
    } catch {
      return json({ error: 'bad request' }, 400, cors);
    }
    if (!token) return json({ error: 'missing token' }, 400, cors);

    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') || undefined,
      }),
    });
    const result = await verify.json();
    if (!result.success) return json({ error: 'verification failed' }, 403, cors);

    const num = String(env.WA_NUMBER || '').replace(/\D/g, '');
    if (!num) return json({ error: 'not configured' }, 500, cors);

    return json({ wa: num, vcard: buildVcard(num) }, 200, cors);
  },
};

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
    `ADR;TYPE=WORK:;;${CARD.city};;;;${CARD.country}`,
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
