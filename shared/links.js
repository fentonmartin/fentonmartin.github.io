// Links on the second (hidden) screen of the card, grouped in categories.
// The screen first lists the categories (text only); tapping one slides in its links.
// icon = favicon of the site (public/links); full = square artwork that fills the round chip.
// A link with `about` (company entries) opens a dialog first: description, industry, then a "Visit Website" button in the theme ink colour. Categories and the links inside each are sorted A-Z (except categories with keepOrder).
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
      {
        name: 'Berani AI', icon: '/links/berani.png', full: true, url: 'https://berani.ai/',
        industry: 'AI & Community',
        about: 'An Indonesian community platform for AI prompts. Find, use and share prompts in Bahasa Indonesia for productivity, business, marketing, content creation and coding.',
      },
      {
        name: 'Fayolex', icon: '/links/fayolex.png', full: true, url: 'https://www.fayolex.co.id/',
        industry: 'HR Technology',
        about: 'An AI-powered employee experience and engagement platform that goes beyond HRIS, bringing culture, talent, learning and self-service into one system.',
      },
      {
        name: 'Kredledger', icon: '/links/kredledger.svg', full: false, url: 'https://kredledger.com/',
        industry: 'Trust Infrastructure',
        about: 'Makes trust provable: company documents are verified through a formal process, the result is recorded so it cannot be altered, then issued as digital proof anyone can check.',
      },
      {
        name: 'Taaruf.co', icon: '/links/taaruf.png', full: true, url: 'https://taaruf.co/',
        industry: 'Islamic Pre-marriage',
        about: 'Taaruf Universe, an Islamic pre-marriage ecosystem that protects etiquette, trust and privacy, open to partnerships and collaboration.',
      },
    ],
  },
  {
    id: 'tools',
    name: 'Tools',
    keepOrder: true, // same order as the menu on lab.fen.my.id
    links: [
      { name: 'WA Link', icon: '/links/tool-wa-link.svg', full: false, url: 'https://lab.fen.my.id/wa-link' },
      { name: 'QR Generator', icon: '/links/tool-qr-generator.svg', full: false, url: 'https://lab.fen.my.id/qr-generator' },
      { name: 'QR Scanner', icon: '/links/tool-qr-scanner.svg', full: false, url: 'https://lab.fen.my.id/qr-scanner' },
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
