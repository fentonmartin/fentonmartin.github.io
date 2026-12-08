// Single source of truth for public contact details.
// Used by the card page, the basic vCard (no phone) and the Worker (full vCard with phone).
// The WhatsApp number is never stored here: it lives only in the Worker's WA_NUMBER secret.

export const CARD = {
  first: 'Fenton',
  last: 'Martin',
  full: 'Fenton Martin',
  title: 'Entrepreneur',
  email: 'hi@fen.my.id',
  site: 'https://fen.my.id/',
  domain: 'fen.my.id',
  linkedin: 'https://www.linkedin.com/in/fentonmartin',
  github: 'https://github.com/fentonmartin',
  instagram: 'https://www.instagram.com/fenxm',
  instagramHandle: '@fenxm',
};

// Builds a vCard 3.0. Pass digits-only `phone` to include the phone and WhatsApp entries.
export function buildVcard(phone) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${CARD.last};${CARD.first};;;`,
    `FN:${CARD.full}`,
    `TITLE:${CARD.title}`,
    `EMAIL;TYPE=INTERNET:${CARD.email}`,
  ];
  if (phone) {
    lines.push(`TEL;TYPE=CELL,VOICE:+${phone}`, `IMPP;X-SERVICE-TYPE=WhatsApp:https://wa.me/${phone}`);
  }
  lines.push(
    `URL:${CARD.site}`,
    `URL;TYPE=LinkedIn:${CARD.linkedin}`,
    `URL;TYPE=GitHub:${CARD.github}`,
    `URL;TYPE=Instagram:${CARD.instagram}`,
    'END:VCARD',
    '',
  );
  return lines.join('\r\n');
}
