// Links on the second (hidden) screen of the card.
// Each group is a section; groups keep their order, items inside each group are sorted A-Z.
const GROUPS = [
  [
    { name: 'Berani AI', url: 'https://berani.ai/' },
    { name: 'Fayolex', url: 'https://www.fayolex.co.id/' },
    { name: 'Kredledger', url: 'https://kredledger.com/' },
    { name: 'Taaruf.co', url: 'https://taaruf.co/' },
  ],
  [
    { name: 'Labs', url: 'https://lab.fen.my.id/' },
  ],
];

export const LINK_GROUPS = GROUPS.map((g) =>
  [...g].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })),
);
