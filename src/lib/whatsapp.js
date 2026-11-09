import { SHOP } from '../config';

export const waLink = (text) => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text)}`;
export const openWhatsApp = (text) => window.open(waLink(text), '_blank', 'noopener');

export const hasRx = (rx) => !!rx && [rx.right, rx.left].some((e) => e && (e.sph || e.cyl || e.axis || e.add));

export const fmtRx = (rx) => {
  if (!rx) return '';
  const eye = (e) => [`SPH ${e.sph || '-'}`, `CYL ${e.cyl || '-'}`, `AXIS ${e.axis || '-'}`, e.add ? `ADD ${e.add}` : null].filter(Boolean).join('  ');
  const pd = rx.pdMode === 'dual' ? `PD ${rx.pdR || '-'} / ${rx.pdL || '-'}` : `PD ${rx.pd || '-'}`;
  return [`Right (OD): ${eye(rx.right)}`, `Left (OS): ${eye(rx.left)}`, pd, rx.type ? `Lens type: ${rx.type}` : null].filter(Boolean).join('\n');
};
