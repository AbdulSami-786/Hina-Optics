import products from '../data/products.json';

export const PRODUCTS = products;
export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
export const byType = (type) => PRODUCTS.filter((p) => p.type === type);

export const img = (base, small = false) => `${base}${small ? '-sm' : ''}.webp`;

export const GENDERS = ['Men', 'Women', 'Unisex'];
export const SHAPES = ['Round', 'Square', 'Rectangle', 'Oval', 'Cat-eye', 'Pilot', 'Geometric'];
export const MATERIALS = ['Acetate', 'Metal'];

// colour families used by the filter (matched against the frame part of each colour name)
export const COLOUR_FAMILIES = [
  { id: 'Black', hex: '#141414', test: /black|charcoal|espresso/i },
  { id: 'Tortoise', hex: '#7a4420', test: /tortoise|havana|brown/i },
  { id: 'Blue', hex: '#2c5fb5', test: /blue|navy|cobalt|ocean/i },
  { id: 'Green', hex: '#2f7a4f', test: /green|olive|emerald|forest|teal|mint/i },
  { id: 'Red & Pink', hex: '#b0283a', test: /red|burgundy|wine|berry|pink|rose\b/i },
  { id: 'Orange & Yellow', hex: '#e2931a', test: /orange|amber|yellow|honey/i },
  { id: 'Grey & Clear', hex: '#b9b9c0', test: /grey|smoke|clear|crystal|taupe|gunmetal|sand|champagne|lilac/i },
  { id: 'Gold & Silver', hex: '#c9a24a', test: /silver|gold/i },
];
export const colourFamilies = (p) => {
  const out = new Set();
  for (const v of p.variants) {
    const frame = v.name.split(' / ')[0];
    const fam = COLOUR_FAMILIES.find((f) => f.test.test(frame));
    if (fam) out.add(fam.id);
  }
  return [...out];
};

export const PRICE_BUCKETS = [
  { id: 'u60', label: 'Under', max: 60 },
  { id: '60-80', label: 'Between', min: 60, max: 80 },
  { id: 'o80', label: 'Over', min: 80 },
];

export const SORTS = [
  { id: 'rec', label: 'Recommended' },
  { id: 'new', label: 'Newest' },
  { id: 'low', label: 'Price: low to high' },
  { id: 'high', label: 'Price: high to low' },
  { id: 'az', label: 'Name: A to Z' },
];

export function filterProducts(list, f) {
  let out = list.filter((p) => {
    if (f.q) {
      const q = f.q.toLowerCase();
      const hay = [p.name, p.shape, p.material, p.gender, p.type, ...p.variants.map((v) => v.name)].join(' ').toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    if (f.gender?.length && !f.gender.includes(p.gender) && p.gender !== 'Unisex') return false;
    if (f.shape?.length && !f.shape.includes(p.shape)) return false;
    if (f.material?.length && !f.material.includes(p.material)) return false;
    if (f.colour?.length && !colourFamilies(p).some((c) => f.colour.includes(c))) return false;
    if (f.price?.length) {
      const ok = f.price.some((id) => {
        const b = PRICE_BUCKETS.find((x) => x.id === id);
        return (b.min == null || p.price >= b.min) && (b.max == null || p.price < b.max);
      });
      if (!ok) return false;
    }
    return true;
  });
  const sorters = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    az: (a, b) => a.name.localeCompare(b.name),
    new: (a, b) => (b.badge === 'New') - (a.badge === 'New'),
  };
  if (sorters[f.sort]) out = [...out].sort(sorters[f.sort]);
  return out;
}

// ---------- lens options (prices are in the base currency) ----------
export const PURPOSES = {
  glasses: [
    { id: 'frame', title: 'Frame only', desc: 'Just the frame. Bring it to us later for lenses, or use your own.', price: 0 },
    { id: 'plano', title: 'Non-prescription lenses', desc: 'Clear lenses with no power — for style, screens or protection.', price: 12 },
    { id: 'rx', title: 'Prescription lenses', desc: 'Made to your prescription: single vision, bifocal or varifocal.', price: 0 },
  ],
  sunglasses: [
    { id: 'frame', title: 'As shown', desc: 'The sunglasses exactly as pictured, with UV400 tinted lenses.', price: 0 },
    { id: 'rx', title: 'Prescription sunglasses', desc: 'Tinted lenses made to your prescription.', price: 0 },
  ],
};

export const VISION_TYPES = [
  { id: 'single', title: 'Single vision', desc: 'One strength for distance OR reading.', price: 15 },
  { id: 'bifocal', title: 'Bifocal', desc: 'Distance on top, reading on the bottom with a visible line.', price: 35 },
  { id: 'progressive', title: 'Varifocal (progressive)', desc: 'Distance, middle and reading in one smooth lens.', price: 55 },
];

export const LENS_THICKNESS = [
  { id: '150', title: 'Standard 1.50', desc: 'Good for lighter prescriptions.', price: 0 },
  { id: '160', title: 'Thin 1.60', desc: 'Around 20% thinner and lighter.', price: 20 },
  { id: '167', title: 'Ultra-thin 1.67', desc: 'Best for stronger prescriptions.', price: 40 },
];

export const COATINGS = {
  glasses: [
    { id: 'blue', title: 'Blue-light filter', desc: 'Reduces glare from screens.', price: 12 },
    { id: 'ar', title: 'Anti-reflective', desc: 'Cuts reflections, clearer night driving.', price: 10 },
    { id: 'photo', title: 'Photochromic', desc: 'Clear indoors, darkens in sunlight.', price: 30 },
  ],
  sunglasses: [{ id: 'polar', title: 'Polarised', desc: 'Cuts glare from water and roads.', price: 20 }],
};

// ---------- contact lenses (no photos supplied: drawn illustrations) ----------
export const CONTACT_LENSES = [
  { id: 'daily-comfort', name: 'Hina Daily Comfort', kind: 'Daily', pack: '30 lenses', price: 24, tone: 'gold', blurb: 'Fresh, clean lenses every morning. No cleaning, no solution.', tags: ['Spherical', 'Daily disposable'] },
  { id: 'daily-hydra', name: 'Hina Daily Hydra', kind: 'Daily', pack: '90 lenses', price: 58, tone: 'ink', blurb: 'Extra-moisture daily lenses for dry or screen-tired eyes.', tags: ['Spherical', 'High moisture'] },
  { id: 'monthly-clear', name: 'Hina Monthly Clear', kind: 'Monthly', pack: '6 lenses', price: 32, tone: 'gold', blurb: 'Great value monthly lenses — easy care, comfortable all day.', tags: ['Spherical', 'Monthly'] },
  { id: 'toric-daily', name: 'Hina Daily Toric', kind: 'Astigmatism', pack: '30 lenses', price: 38, tone: 'ink', blurb: 'Daily lenses designed for astigmatism, stable and sharp.', tags: ['Toric', 'Astigmatism'] },
  { id: 'toric-monthly', name: 'Hina Monthly Toric', kind: 'Astigmatism', pack: '6 lenses', price: 46, tone: 'gold', blurb: 'Monthly toric lenses with a stable fit for astigmatism.', tags: ['Toric', 'Monthly'] },
  { id: 'multifocal-monthly', name: 'Hina Monthly Multifocal', kind: 'Multifocal', pack: '6 lenses', price: 54, tone: 'ink', blurb: 'See near and far with one pair of contact lenses.', tags: ['Multifocal', 'Monthly'] },
  { id: 'solution', name: 'Hina Multi-Purpose Solution', kind: 'Care', pack: '360 ml', price: 9, tone: 'gold', blurb: 'Clean, rinse, disinfect and store your lenses in one bottle.', tags: ['Lens care'] },
  { id: 'lens-case', name: 'Hina Travel Lens Case', kind: 'Care', pack: '1 case', price: 4, tone: 'ink', blurb: 'Slim, leak-resistant case for your monthly lenses.', tags: ['Lens care'] },
];
export const CONTACT_KINDS = ['All', 'Daily', 'Monthly', 'Astigmatism', 'Multifocal', 'Care'];
