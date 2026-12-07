// Builds src/data/extra-products.json from the framed photos in public/img/hinaoptics (001.webp … 107.webp).
// Photos are produced by:  python scripts/photo-cleanup/frame_hinaoptics.py
// Run:  node scripts/build-hinaoptics-catalog.mjs
//
// Edit the tables below, then run it again:
//   ROWS   = one line per photo (type, shape, material, colour, gender). A photo that isn't in GROUPS becomes its own product.
//   GROUPS = photos of the SAME frame merged into one product; each variant is a colour option (several photos = several angles).
import fs from 'fs';

// Every frame is priced in the base currency (USD). 4.4643 is shown as exactly PKR 1,250 (see fixedRates in src/config.js).
// TODO: replace with the real prices — set PRICE per type here, or add a price to a row.
const PRICE = { glasses: 4.464285714285714, sunglasses: 3099 / 280 }; // sunglasses = PKR 3,099

const COLOURS = {
  'Navy Blue': '#1f2f5c', 'Green Fade': '#3f8f2f', Black: '#15171b', 'Dark Green': '#1f3d2b', 'Crystal Clear': '#e3e8ee',
  Tortoise: '#7a4420', Gold: '#c9a24a', Grey: '#8a8f98', 'Grey Crystal': '#aab1bb', Honey: '#c9955a', Olive: '#6f6a2a',
  Burgundy: '#5a1a2a', 'Sage Green': '#8da58f', Silver: '#c0c4cc', Gunmetal: '#5b6068', Rose: '#c98b86', Blue: '#2c5fb5',
  White: '#f4f4f4', Purple: '#5a2a5e', 'Brown Fade': '#8a5a3a', 'Navy Silver': '#1c2a55', 'Rose Gold': '#d9a98f',
  'Light Blue': '#8cb8e0', Lilac: '#c9a8e0', Amber: '#c98a2a', 'Clear Lime': '#dfe9b8', Teal: '#4db6b0', 'Clear Yellow': '#efe9a8',
  Red: '#c4162c', Brown: '#6b3a33', Pink: '#d98ab0', Multicolour: '#c97a2a', 'Black Gold': '#2b2417', 'Black Silver': '#2b2f36', 'Black Wood': '#4a2c1c',
};

// [photo number, type, shape, material, colour, gender]
const G = 'glasses', S = 'sunglasses', P = 'Plastic', M = 'Metal', U = 'Unisex', F = 'Women', N = 'Men';
const ROWS = [
  [1, G, 'Rectangle', P, 'Navy Blue', U], [2, G, 'Rectangle', P, 'Navy Blue', U], [3, G, 'Rectangle', P, 'Navy Blue', U],
  [4, G, 'Square', P, 'Green Fade', U], [5, G, 'Rectangle', P, 'Black', U], [6, G, 'Rectangle', P, 'Dark Green', U],
  [7, G, 'Rectangle', P, 'Black', U], [8, G, 'Square', P, 'Black', U], [9, G, 'Rectangle', P, 'Crystal Clear', U],
  [10, S, 'Square', P, 'Tortoise', N], [11, G, 'Square', P, 'Crystal Clear', U], [12, S, 'Square', P, 'Black', N],
  [13, S, 'Pilot', M, 'Gold', N], [14, S, 'Pilot', P, 'Black', N], [15, G, 'Square', M, 'Black', U],
  [16, S, 'Cat-eye', P, 'Grey', F], [17, S, 'Rectangle', P, 'Black', U], [18, S, 'Cat-eye', P, 'Honey', F],
  [19, S, 'Square', P, 'Black', U], [20, S, 'Square', P, 'Olive', F], [21, S, 'Oval', P, 'Burgundy', F],
  [22, S, 'Square', P, 'Black', N], [23, S, 'Cat-eye', P, 'Black', F], [24, S, 'Square', P, 'Black', U],
  [25, S, 'Square', P, 'Grey', U], [26, S, 'Rectangle', P, 'Black', F], [27, S, 'Rectangle', P, 'Black', U],
  [28, S, 'Pilot', P, 'Black', N], [29, S, 'Square', P, 'Black', N], [30, S, 'Cat-eye', P, 'Rose', F],
  [31, S, 'Round', M, 'Gold', N], [32, G, 'Square', P, 'White', U], [33, S, 'Cat-eye', P, 'Black', F],
  [34, S, 'Geometric', P, 'Tortoise', F], [35, S, 'Rectangle', P, 'Black', N], [36, G, 'Rectangle', P, 'Brown Fade', U],
  [37, G, 'Pilot', P, 'Black Wood', N], [38, G, 'Rectangle', P, 'Crystal Clear', U], [39, G, 'Rectangle', P, 'Dark Green', U],
  [40, G, 'Rectangle', P, 'Black', U], [41, S, 'Pilot', P, 'Black', N], [42, S, 'Square', P, 'Sage Green', F],
  [43, S, 'Pilot', M, 'Gold', N], [44, S, 'Pilot', M, 'Gunmetal', N], [45, G, 'Pilot', M, 'Black', U],
  [46, G, 'Pilot', M, 'Silver', U], [47, S, 'Square', P, 'Black', N], [48, G, 'Geometric', P, 'Blue', U],
  [49, S, 'Pilot', M, 'Gold', N], [50, S, 'Pilot', P, 'Grey', U], [51, G, 'Geometric', M, 'Rose Gold', U],
  [52, G, 'Oval', M, 'Black Silver', U], [53, G, 'Round', M, 'Light Blue', U], [54, S, 'Rectangle', P, 'Grey Crystal', N],
  [55, S, 'Pilot', M, 'Grey', N], [56, G, 'Rectangle', P, 'Burgundy', U], [57, S, 'Geometric', M, 'Black Gold', U],
  [58, S, 'Cat-eye', P, 'Black', F], [59, S, 'Pilot', M, 'Silver', N], [60, S, 'Pilot', P, 'Black', N],
  [61, G, 'Round', M, 'Black Gold', U], [62, S, 'Square', P, 'Tortoise', U], [63, S, 'Pilot', P, 'Black', N],
  [64, S, 'Square', P, 'Black', U], [65, S, 'Square', P, 'Olive', U], [66, S, 'Pilot', M, 'Gold', N],
  [67, S, 'Oval', P, 'Tortoise', F], [68, G, 'Rectangle', P, 'Tortoise', U], [69, S, 'Pilot', M, 'Gold', N],
  [70, G, 'Rectangle', P, 'Purple', U], [71, S, 'Square', P, 'Sage Green', F], [72, G, 'Geometric', M, 'Black Silver', U],
  [73, S, 'Geometric', M, 'Gold', N], [74, S, 'Square', P, 'Black', U], [75, S, 'Pilot', P, 'Black', N],
  [76, S, 'Square', P, 'Olive', F], [77, S, 'Geometric', M, 'Gold', U], [78, S, 'Cat-eye', P, 'Black', F],
  [79, G, 'Square', M, 'Gold', U], [80, S, 'Pilot', P, 'Blue', N], [81, S, 'Geometric', M, 'Gunmetal', U],
  [82, S, 'Pilot', P, 'Tortoise', U], [83, S, 'Geometric', M, 'Silver', U], [84, S, 'Geometric', M, 'Silver', F],
  [85, S, 'Pilot', P, 'Black', N], [86, S, 'Geometric', M, 'Gunmetal', N], [87, S, 'Geometric', M, 'Silver', U],
  [88, S, 'Pilot', P, 'Navy Silver', N], [89, S, 'Square', P, 'Navy Silver', N], [90, G, 'Round', M, 'Gold', U],
  [91, S, 'Rectangle', P, 'Black', F], [92, S, 'Square', P, 'Grey', U], [93, G, 'Round', M, 'Black Gold', U],
  [94, S, 'Pilot', M, 'Gold', U], [95, G, 'Geometric', M, 'Black Silver', U], [96, G, 'Round', M, 'Black Gold', U],
  [97, S, 'Square', P, 'Black', N], [98, G, 'Round', M, 'Black Silver', U], [99, S, 'Oval', M, 'Gold', F],
  [100, G, 'Geometric', M, 'Gold', U], [101, S, 'Square', P, 'Tortoise', F], [102, G, 'Rectangle', P, 'Tortoise', U],
  [103, S, 'Square', P, 'Tortoise', N], [104, G, 'Rectangle', P, 'Black', U], [105, G, 'Rectangle', P, 'Black', U],
  [106, G, 'Rectangle', P, 'Crystal Clear', U], [107, S, 'Cat-eye', P, 'Honey', F],
];

const LENS = { Grey: '#7c828c', Sand: '#d9c08a', Blue: '#8cc3ee', Amber: '#c98a2a', Black: '#1a1a1a', Champagne: '#b9aa95', 'Blue Gradient': '#7f93b8', 'Brown Gradient': '#8a5a3a' };

// Photos of the same frame -> one product. `first` = the photo whose type/shape/material/gender the product uses.
// variants: [colour name, [photo numbers, front view first], optional lens name from LENS]
const GROUPS = [
  { first: 2, variants: [['Navy Blue', [2, 1]], ['Black', [7, 5, 104]], ['Dark Green', [6]], ['Crystal Clear', [9, 38]], ['Burgundy', [56]], ['Tortoise', [68, 102]], ['Purple', [70]]] },
  { first: 40, variants: [['Black', [40]], ['Dark Green', [39]], ['Blue', [48]], ['Green Fade', [4]], ['White', [32]], ['Crystal Clear', [106]]] },
  { first: 10, variants: [['Tortoise', [10, 62]], ['Grey', [25, 92]]] },
  { first: 22, variants: [['Black', [22], 'Sand'], ['Black', [24], 'Blue'], ['Black', [64], 'Amber'], ['Black', [74, 19], 'Grey']] },
  { first: 63, variants: [['Black', [63, 75, 85]], ['Grey', [50]]] },
  { first: 26, variants: [['Black', [26, 27]]] },
  { first: 49, variants: [['Gold', [49, 94], 'Blue Gradient'], ['Gold', [69], 'Brown Gradient']] },
  { first: 73, variants: [['Gold', [73, 57], 'Black'], ['Gold', [77], 'Champagne']] },
  { first: 86, variants: [['Gunmetal', [86, 81]], ['Silver', [83]]] },
  { first: 71, variants: [['Sage Green', [71]], ['Olive', [76]]] },
  { first: 20, variants: [['Olive', [20, 65]]] },
  { first: 91, variants: [['Black', [91, 17]]] },
  { first: 45, variants: [['Black', [45]], ['Silver', [46]]] },
  { first: 84, variants: [['Silver', [84, 87]]] },
];
// photos left out on purpose (near-identical duplicate of another photo)
const SKIP = new Set([3]);

// ---- Photos 108+ (WhatsApp batch of 2026-12-07): category + price come from the shop owner's chat ----
// Prices are in PKR (converted to the base currency with the fixed rate of 280, so the shop shows round PKR prices).
// variants: [colour, [photo numbers, front view first]]   (several colours = one product with colour options)
const pkr = (n) => n / 280;
const NEW_PRODUCTS = [
  // Kids frame - PKR 1,350
  { cat: 'Kids frames', pkr: 1350, gender: 'Kids', shape: 'Rectangle', material: 'Plastic', variants: [['Lilac', [108]], ['Amber', [140]], ['Clear Lime', [159]], ['Teal', [167]], ['Black', [171]], ['Clear Yellow', [170]], ['Brown', [174]]] },
  { cat: 'Kids frames', pkr: 1350, gender: 'Kids', shape: 'Oval', material: 'Plastic', variants: [['Red', [109]], ['Blue', [169]]] },
  { cat: 'Kids frames', pkr: 1350, gender: 'Kids', shape: 'Cat-eye', material: 'Plastic', variants: [['Teal', [172]]] },
  // Men's TR frame, unbreakable - PKR 4,000
  ...[
    [110, 'Square', 'Grey'], [112, 'Square', 'Blue'], [113, 'Rectangle', 'Brown'], [117, 'Rectangle', 'Navy Blue'], [120, 'Rectangle', 'Burgundy'],
    [121, 'Rectangle', 'Grey'], [123, 'Square', 'Grey'], [124, 'Square', 'Navy Blue'], [125, 'Round', 'Blue'], [127, 'Round', 'Purple'],
    [129, 'Round', 'Multicolour'], [166, 'Square', 'Black'],
  ].map(([n, shape, colour]) => ({ cat: "Men's TR frames", pkr: 4000, gender: 'Men', shape, material: 'TR', variants: [[colour, [n]]] })),
  { cat: "Men's TR frames", pkr: 4000, gender: 'Men', shape: 'Round', material: 'TR', variants: [['Tortoise', [116, 133]]] },
  // Men's rimless - PKR 2,650
  { cat: "Men's rimless", pkr: 2650, gender: 'Men', shape: 'Pilot', material: 'Metal', variants: [['Silver', [118]]] },
  { cat: "Men's rimless", pkr: 2650, gender: 'Men', shape: 'Pilot', material: 'Metal', variants: [['Silver', [132]]] },
  { cat: "Men's rimless", pkr: 2650, gender: 'Men', shape: 'Rectangle', material: 'Metal', variants: [['Gold', [154]], ['Silver', [156]]] },
  { cat: "Men's rimless", pkr: 2650, gender: 'Men', shape: 'Rectangle', material: 'Metal', variants: [['Brown', [158]], ['Black', [157]]] },
  { cat: "Men's rimless", pkr: 2650, gender: 'Men', shape: 'Rectangle', material: 'Metal', variants: [['Silver', [155]]] },
  { cat: "Men's rimless", pkr: 2650, gender: 'Men', shape: 'Rectangle', material: 'Metal', variants: [['Gold', [162]]] },
  // Ladies' rimless - PKR 2,250
  { cat: "Ladies' rimless", pkr: 2250, gender: 'Women', shape: 'Oval', material: 'Metal', variants: [['Red', [114]]] },
  { cat: "Ladies' rimless", pkr: 2250, gender: 'Women', shape: 'Oval', material: 'Metal', variants: [['Gold', [153, 168]]] },
  { cat: "Ladies' rimless", pkr: 2250, gender: 'Women', shape: 'Oval', material: 'Metal', variants: [['Burgundy', [160]], ['Pink', [165]]] },
  { cat: "Ladies' rimless", pkr: 2250, gender: 'Women', shape: 'Oval', material: 'Metal', variants: [['Red', [161]]] },
  { cat: "Ladies' rimless", pkr: 2250, gender: 'Women', shape: 'Oval', material: 'Metal', variants: [['Silver', [163]], ['Purple', [164]]] },
];
const NEW_DESC = {
  'Kids frames': 'Lightweight, comfortable frame made for children, ready for your child\u2019s prescription. Add lenses at checkout or order the frame only.',
  "Men's TR frames": 'Lightweight, unbreakable TR frame that stays comfortable all day. Add lenses at checkout or order the frame only.',
  "Men's rimless": 'Light rimless frame with a clean, minimal look. Add lenses at checkout or order the frame only.',
  "Ladies' rimless": 'Light, elegant rimless frame. Add lenses at checkout or order the frame only.',
};

const DESC = {
  glasses: 'Lightweight, comfortable frame with a clear lens, ready for your prescription. Add lenses at checkout or order the frame only.',
  sunglasses: 'UV400 tinted sunglasses with a comfortable all-day fit. Wear them as shown, or add lenses made to your prescription.',
};

const pad = (n) => String(n).padStart(3, '0');
const row = (n) => { const r = ROWS.find((x) => x[0] === n); if (!r) throw new Error(`no row for photo ${n}`); return r; };
const img = (n) => {
  if (!fs.existsSync(`public/img/hinaoptics/${pad(n)}.webp`)) throw new Error(`missing photo ${pad(n)}`);
  return `/img/hinaoptics/${pad(n)}`;
};

// work out every product as { first, key photo, variants[] }
const used = new Set(SKIP);
const draft = [];
for (const g of GROUPS) {
  const variants = g.variants.map(([colour, photos, lens]) => {
    if (!COLOURS[colour]) throw new Error(`unknown colour ${colour}`);
    if (lens && !LENS[lens]) throw new Error(`unknown lens ${lens}`);
    photos.forEach((n) => { if (used.has(n)) throw new Error(`photo ${n} used twice`); used.add(n); });
    return { name: lens ? `${colour} / ${lens} lens` : colour, frame: COLOURS[colour], lens: lens ? LENS[lens] : null, images: photos.map(img) };
  });
  draft.push({ order: Math.min(...g.variants.flatMap((v) => v[1])), row: row(g.first), variants });
}
for (const r of ROWS) {
  if (used.has(r[0])) continue;
  if (!COLOURS[r[4]]) throw new Error(`unknown colour ${r[4]} (photo ${r[0]})`);
  draft.push({ order: r[0], row: r, variants: [{ name: r[4], frame: COLOURS[r[4]], lens: null, images: [img(r[0])] }] });
}
for (const np of NEW_PRODUCTS) {
  const variants = np.variants.map(([colour, photos]) => {
    if (!COLOURS[colour]) throw new Error(`unknown colour ${colour}`);
    photos.forEach((n) => { if (used.has(n)) throw new Error(`photo ${n} used twice`); used.add(n); });
    return { name: colour, frame: COLOURS[colour], lens: null, images: photos.map(img) };
  });
  draft.push({ order: Math.min(...np.variants.flatMap((v) => v[1])), row: [0, 'glasses', np.shape, np.material, '', np.gender], variants, extra: { category: np.cat, price: pkr(np.pkr), description: NEW_DESC[np.cat] } });
}
draft.sort((a, b) => a.order - b.order);

const products = draft.map(({ row: [, type, shape, material, , gender], variants, extra }, i) => ({
  id: `ho-${pad(i + 1)}`,
  name: `HO ${pad(i + 1)}`,
  type,
  gender,
  category: 'Eyewear',
  brand: 'Hina Optics',
  shape,
  material,
  price: PRICE[type],
  badge: extra ? 'New' : null,
  description: DESC[type],
  variants,
  ...extra,
}));

// newest products first (ids stay as they are, so links and saved baskets keep working); the sort is stable
products.sort((a, b) => (b.badge === 'New') - (a.badge === 'New'));
fs.writeFileSync('src/data/extra-products.json', JSON.stringify(products, null, 1));
const count = (t) => products.filter((p) => p.type === t).length;
console.log(`${products.length} products written (${count('glasses')} glasses, ${count('sunglasses')} sunglasses, ${products.reduce((a, p) => a + p.variants.length, 0)} colour options)`);
console.log(products.filter((p) => p.variants.length > 1).map((p) => `${p.id}: ${p.variants.map((v) => v.name).join(' | ')}`).join('\n'));
