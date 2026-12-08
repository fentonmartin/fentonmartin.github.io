// Basic vCard (no phone), generated at build time from shared/card.js.
import { buildVcard } from '../../shared/card.js';

export function GET() {
  return new Response(buildVcard(), { headers: { 'content-type': 'text/vcard; charset=utf-8' } });
}
