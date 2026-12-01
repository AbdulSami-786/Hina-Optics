// ─────────────────────────────────────────────────────────────
//  HINA OPTICS — shop settings. Edit this file, nothing else needed.
// ─────────────────────────────────────────────────────────────
export const SHOP = {
  name: 'Hina Optics',
  tagline: 'See Better. Look Better.',

  // WhatsApp number that receives orders. International format, digits only (no + or spaces).
  // TODO: replace with the real shop number.
  whatsapp: '923000000000',
  phoneDisplay: '+92 300 0000000',
  email: 'hello@hinaoptics.com',

  // TODO: real address + opening hours
  address: 'Shop address line, Main Market, Your City',
  mapQuery: 'Hina Optics',
  hours: [
    ['Mon – Sat', '10:00 – 21:00'],
    ['Sunday', '12:00 – 19:00'],
  ],

  // Prices in products.json are stored in this currency and converted automatically
  // to each visitor's local currency.
  baseCurrency: 'USD',

  // Currencies shown at a fixed rate instead of the live exchange rate, so shop prices stay round.
  // 280 means a price of 4.4643 in products.json is always shown as exactly PKR 1,250 to visitors in Pakistan.
  fixedRates: { PKR: 280 },

  social: { instagram: '#', facebook: '#' },
};

// Sample promotions shown on the home page ticker and the Offers page — replace with real ones.
export const OFFERS = [
  { id: 'coating', tag: 'Lens offer', title: 'Free blue-light filter', text: 'Add a blue-light filter to your single-vision lenses at no extra cost.', cta: 'Shop glasses', to: '/glasses' },
  { id: 'bundle', tag: 'Bundle', title: 'Glasses + sunglasses', text: 'Buy a pair of glasses and a pair of sunglasses together and save on the second frame.', cta: 'Shop sunglasses', to: '/sunglasses' },
  { id: 'lenses', tag: 'Contact lenses', title: 'Subscribe & save', text: 'Order contact lenses every month on WhatsApp and get a loyalty price.', cta: 'See contact lenses', to: '/contact-lenses' },
];

// Links shown in the dark strip under the header (label, route)
export const PROMO_LINKS = [
  { label: 'Upload your prescription — we read it for you', to: '/prescription' },
  { label: 'Our offers', to: '/offers' },
  { label: 'Order on WhatsApp in minutes', to: '/help' },
];
