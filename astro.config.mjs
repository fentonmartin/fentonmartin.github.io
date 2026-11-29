import { defineConfig } from 'astro/config';

// Static card page served at the custom domain (CNAME: fen.my.id).
export default defineConfig({
  site: 'https://fen.my.id',
  output: 'static',
  build: { inlineStylesheets: 'always' },
});
