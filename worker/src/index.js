// Cloudflare Worker: verifies Turnstile server-side, then returns the WhatsApp number.
// The number lives only in the Worker secret WA_NUMBER, never in the static site.
//
// Set once, from the Worker folder:
//   npx wrangler secret put TURNSTILE_SECRET
//   npx wrangler secret put WA_NUMBER          (international format, digits only, e.g. 628xxxx)
//
// Allowed origin is hard-coded below. Keep it to the card domain.

const ALLOWED_ORIGIN = 'https://fen.my.id';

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

    return json({ wa: env.WA_NUMBER }, 200, cors);
  },
};

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'content-type': 'application/json' },
  });
}
