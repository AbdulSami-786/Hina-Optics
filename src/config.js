// ─────────────────────────────────────────────────────────────
//  HINA OPTICS — shop settings. Edit this file, nothing else needed.
// ─────────────────────────────────────────────────────────────
export const SHOP = {
  name: 'Hina Optics',
  tagline: 'See Better. Look Better.',

  // WhatsApp number that receives orders. International format, digits only (no + or spaces).
  whatsapp: '923142108766',
  phoneDisplay: '+92 314 2108766',
  email: 'shahjee2327@gmail.com',

  // TODO: confirm opening hours
  address: 'C-1, Shop #2, Gulberg Chowrangi, Block 18, F.B. Area, Karachi',
  mapQuery: 'Shop 2, C-1, Gulberg Chowrangi, Block 18, F.B. Area, Karachi',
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
];

// Links shown in the dark strip under the header (label, route)
export const PROMO_LINKS = [
  { label: 'Upload your prescription — we read it for you', to: '/prescription' },
  { label: 'Our offers', to: '/offers' },
  { label: 'Order on WhatsApp in minutes', to: '/help' },
];
