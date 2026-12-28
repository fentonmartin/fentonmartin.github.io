// Links on the second (hidden) screen of the card, grouped in categories.
// The screen first lists the categories (text only); tapping one slides in its links.
// icon = favicon of the site (public/links); full = square artwork that fills the round chip.
// A link with `about` (company entries) opens a dialog first: description, industry, then a black "Visit Website" button. Categories and the links inside each are sorted A-Z (except categories with keepOrder).
const CATEGORIES = [
  {
    id: 'brand-business',
    name: 'Brand & Business',
    links: [
      {
        name: 'NAT Indonesia', icon: '/links/nat.svg', full: false, url: 'https://natindonesia.com/',
        industry: 'Software & Technology',
        about: 'PT Nusantara Adidaya Teknologi, an Indonesian software product company based in Jakarta. It builds its own digital platforms in-house, with a focus on products rather than custom projects.',
      },
      {
        name: 'Pakar Talenta', icon: '/links/pakartalenta.png', full: false, url: 'https://www.pakartalenta.co.id/',
        industry: 'Consulting & HR',
        about: 'A partner for organisations on their transformation journey: people and transformation consulting, learning and development, and the E3 digital platform for employee experience.',
      },
      {
        name: 'Pakarangan', icon: '/links/pakarangan.png', full: true, url: 'https://pakarangan.id/',
        industry: 'Hospitality',
        about: 'A glamping resort where luxury meets nature: comfortable stays, a restaurant, function rooms, outdoor activities and spaces for learning and leisure.',
      },
    ],
  },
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
