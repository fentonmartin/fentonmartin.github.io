// Links on the second (hidden) screen of the card, grouped in categories.
// The screen first lists the categories (text only); tapping one slides in its links.
// icon = favicon of the site (public/links); full = square artwork that fills the round chip.
// external = open in a new tab (false for mailto:). Categories and the links inside each are sorted A-Z.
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
    ],
  },
  {
    id: 'tools',
    name: 'Tools',
    links: [
      { name: 'Labs', icon: '/links/labs.png', full: true, url: 'https://lab.fen.my.id/' },
    ],
  },
];

const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });

export const LINK_CATEGORIES = CATEGORIES
  .map((c) => ({ ...c, links: [...c.links].sort(byName) }))
  .sort(byName);
