import { SHOP } from '../config';
import { fmtRx, hasRx } from './whatsapp';

const baseFmt = (n) => {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: SHOP.baseCurrency, maximumFractionDigits: 0 }).format(n); } catch { return `${SHOP.baseCurrency} ${Math.round(n)}`; }
};

export function lensLines({ type, purpose, vision, coatings, rxMode, PURPOSES, VISION_TYPES, COATINGS }) {
  const lines = [];
  const pur = PURPOSES[type].find((p) => p.id === purpose);
  if (purpose === 'rx') {
    lines.push(`Lenses: ${pur.title} - ${VISION_TYPES.find((v) => v.id === vision)?.title}`);
  } else {
    lines.push(`Lenses: ${pur.title}`);
  }
  if (type === 'glasses' && (purpose === 'plano' || (purpose === 'rx' && vision === 'single'))) lines.push('Blue-light filter: included');
  coatings.forEach((c) => lines.push(`Add-on: ${COATINGS[type].find((x) => x.id === c)?.title}`));
  if (purpose === 'rx') lines.push(rxMode === 'saved' ? 'Prescription: provided (see below)' : 'Prescription: I will send it on WhatsApp');
  return lines;
}

// Builds the WhatsApp order text from basket items.
export function buildOrderMessage({ items, format, currency, customer, rx, includeRx, note }) {
  const total = items.reduce((n, i) => n + i.qty * i.unit, 0);
  const out = [];
  out.push(`*New order - ${SHOP.name}*`, '');
  if (customer?.name) out.push(`Name: ${customer.name}`);
  if (customer?.phone) out.push(`Phone: ${customer.phone}`);
  if (customer?.address) out.push(`Address: ${customer.address}`);
  if (customer?.country) out.push(`Country: ${customer.country}`);
  out.push('', '*Items*');
  items.forEach((it, i) => {
    out.push(`${i + 1}. ${it.qty} x ${it.name}${it.variant ? ` (${it.variant})` : ''} - ${format(it.unit * it.qty)}`);
    (it.lines || []).forEach((l) => out.push(`   - ${l}`));
  });
  out.push('', `*Total: ${format(total)}*${currency !== SHOP.baseCurrency ? ` (${baseFmt(total)})` : ''}`);
  if (includeRx && hasRx(rx)) out.push('', '*Prescription*', fmtRx(rx));
  if (note) out.push('', `Note: ${note}`);
  out.push('', 'Please confirm availability, delivery and payment. Thank you!');
  return out.join('\n');
}
