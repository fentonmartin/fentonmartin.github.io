import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const ORIGIN = 'https://fen.my.id';
const ENV = { TURNSTILE_SECRET: 'secret', WA_NUMBER: '+62 812-3456-7890' };
const realFetch = globalThis.fetch;
const realError = console.error;

// What the mocked Turnstile siteverify endpoint does on the next call.
let verify;
beforeEach(() => {
  verify = async () => Response.json({ success: true, hostname: 'fen.my.id' });
  globalThis.fetch = (...args) => verify(...args);
  console.error = () => {};
});
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

function post(body, { origin = ORIGIN, method = 'POST' } = {}) {
  return new Request('https://reveal.fen.my.id', {
    method,
    headers: { Origin: origin, 'content-type': 'application/json' },
    body: method === 'POST' ? body : undefined,
  });
}

async function call(request, env = ENV) {
  const res = await worker.fetch(request, env);
  assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN, 'CORS header on every response');
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

test('returns the number and a full vCard when Turnstile passes', async () => {
  const { status, body } = await call(post('{"token":"t"}'));
  assert.equal(status, 200);
  assert.equal(body.wa, '6281234567890');
  assert.match(body.vcard, /^BEGIN:VCARD\r\n/);
  assert.match(body.vcard, /TEL;TYPE=CELL,VOICE:\+6281234567890/);
});

test('answers CORS preflight', async () => {
  const { status } = await call(post(null, { method: 'OPTIONS' }));
  assert.equal(status, 204);
});

test('rejects other origins and methods', async () => {
  assert.equal((await call(post('{"token":"t"}', { origin: 'https://evil.example' }))).status, 403);
  assert.equal((await call(post(null, { method: 'GET' }))).status, 403);
});

for (const [name, body, status] of [
  ['invalid JSON', '{nope', 400],
  ['JSON null', 'null', 400],
  ['missing token', '{}', 400],
  ['non-string token', '{"token":123}', 400],
  ['oversized token', JSON.stringify({ token: 'a'.repeat(3000) }), 400],
  ['oversized body', JSON.stringify({ token: 'a'.repeat(10000) }), 413],
]) {
  test(`rejects ${name}`, async () => {
    assert.equal((await call(post(body))).status, status);
  });
}

for (const [name, impl] of [
  ['network error', async () => { throw new Error('network'); }],
  ['HTTP 500', async () => new Response('down', { status: 500 })],
  ['non-JSON reply', async () => new Response('<html>', { status: 200 })],
]) {
  test(`returns 502 when siteverify fails with ${name}`, async () => {
    verify = impl;
    assert.equal((await call(post('{"token":"t"}'))).status, 502);
  });
}

test('rejects a failed challenge', async () => {
  verify = async () => Response.json({ success: false });
  assert.equal((await call(post('{"token":"t"}'))).status, 403);
});

test('rejects a token issued for another hostname', async () => {
  verify = async () => Response.json({ success: true, hostname: 'evil.example' });
  assert.equal((await call(post('{"token":"t"}'))).status, 403);
});

test('returns 503 when secrets are missing', async () => {
  assert.equal((await call(post('{"token":"t"}'), { WA_NUMBER: '1' })).status, 503);
  assert.equal((await call(post('{"token":"t"}'), { TURNSTILE_SECRET: 's' })).status, 503);
});
