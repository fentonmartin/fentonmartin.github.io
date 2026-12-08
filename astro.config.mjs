import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import { createHash } from 'node:crypto';
import { themeScript } from './src/scripts/theme.js';

const sha256 = (s) => `sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}`;

const env = { ...loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'PUBLIC_'), ...process.env };
const TURNSTILE = 'https://challenges.cloudflare.com';
let revealOrigin = '';
try {
  if (env.PUBLIC_REVEAL_ENDPOINT) revealOrigin = new URL(env.PUBLIC_REVEAL_ENDPOINT).origin;
} catch {}

// Static card page served at the custom domain (CNAME: fen.my.id).
export default defineConfig({
  site: 'https://fen.my.id',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  markdown: { syntaxHighlight: false },
  security: {
    // Astro hashes its own scripts and styles; only Turnstile and the reveal Worker are allowed from outside.
    csp: {
      directives: [
        "default-src 'self'",
        `connect-src 'self'${revealOrigin ? ` ${revealOrigin}` : ''}`,
        `frame-src ${TURNSTILE}`,
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
      scriptDirective: {
        resources: ["'self'", TURNSTILE],
        // The pre-paint theme script is inline (is:inline is not hashed by Astro), so hash it here.
        hashes: [sha256(themeScript)],
      },
    },
  },
});
