// Links on the second (hidden) screen of the card, grouped in categories.
// The screen first lists the categories (text only); tapping one slides in its links.
// icon = favicon of the site (public/links); full = square artwork that fills the round chip.
// external = open in a new tab (false for mailto:). Categories and the links inside each are sorted A-Z (except categories with keepOrder).
import { CARD } from './card.js';

const CATEGORIES = [
  {
    id: 'product-ai',
    name: 'Product & AI',
    links: [
      { name: 'Berani AI', icon: '/links/berani.png', full: true, url: 'https://berani.ai/' },
      { name: 'Fayolex', icon: '/links/fayolex.png', full: true, url: 'https://www.fayolex.co.id/' },
      { name: 'Kredledger', icon: '/links/kredledger.svg', full: false, url: 'https://kredledger.com/' },
      { name: 'Taaruf.co', icon: '/links/taaruf.png', full: true, url: 'https://taaruf.co/' },
    ],
  },
  {
    id: 'services',
    name: 'Services',
    links: [
      { name: 'Send Email', icon: '/links/email.svg', full: false, external: false, url: `mailto:${CARD.email}` },
      // Number is not in the repo: the Worker returns it after Turnstile (reveal.js fills the href and unhides it).
      { name: 'Send WhatsApp', icon: '/links/whatsapp.svg', full: false, reveal: true, url: '#' },
    ],
  },
  {
    id: 'tools',
    name: 'Tools',
    keepOrder: true, // same order as the menu on lab.fen.my.id
    links: [
      { name: 'WA Link', icon: '/links/tool-wa-link.svg', full: false, url: 'https://lab.fen.my.id/wa-link' },
      { name: 'QR Generator', icon: '/links/tool-qr-generator.svg', full: false, url: 'https://lab.fen.my.id/qr-generator' },
      { name: 'Name Card Studio', icon: '/links/tool-card-studio.svg', full: false, url: 'https://lab.fen.my.id/card-studio' },
      { name: 'Document Copy Marker', icon: '/links/tool-copy-marker.svg', full: false, url: 'https://lab.fen.my.id/copy-marker' },
      { name: 'Document Print Impose', icon: '/links/tool-impose.svg', full: false, url: 'https://lab.fen.my.id/impose' },
    ],
  },
];

const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });

export const LINK_CATEGORIES = CATEGORIES
  .map((c) => ({ ...c, links: c.keepOrder ? [...c.links] : [...c.links].sort(byName) }))
  .sort(byName);
