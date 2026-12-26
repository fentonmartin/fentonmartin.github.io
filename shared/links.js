// Links on the second (hidden) screen of the card.
// icon = favicon of the site (public/links); full = square artwork that fills the round chip.
// Each group is a section; groups keep their order, items inside each group are sorted A-Z.
const GROUPS = [
  [
    { name: 'Berani AI', icon: '/links/berani.png', full: true, url: 'https://berani.ai/' },
    { name: 'Fayolex', icon: '/links/fayolex.png', full: true, url: 'https://www.fayolex.co.id/' },
    { name: 'Kredledger', icon: '/links/kredledger.svg', full: false, url: 'https://kredledger.com/' },
    { name: 'Taaruf.co', icon: '/links/taaruf.png', full: true, url: 'https://taaruf.co/' },
  ],
  [
    { name: 'Labs', icon: '/links/labs.png', full: true, url: 'https://lab.fen.my.id/' },
  ],
];

export const LINK_GROUPS = GROUPS.map((g) =>
  [...g].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })),
);
