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
// Ladies rimless range: PKR 3,350 crossed out, PKR 2,250 after the discount (shown as exactly that to visitors in Pakistan).
const RIMLESS = { price: 2250 / 280, oldPrice: 3350 / 280, badge: 'Sale', style: 'Rimless', desc: 'Lightweight ladies rimless frame: no rim around the lenses, so it looks almost invisible on the face. Ready for your prescription. Add lenses at checkout or order the frame only.' };

// Men's rimless range: PKR 2,650.
const MENS_RIMLESS = { price: 2650 / 280, badge: 'New', style: 'Rimless', desc: 'Lightweight men\'s rimless frame: no rim around the lenses for a clean, modern look. Ready for your prescription. Add lenses at checkout or order the frame only.' };

// Ladies frames: PKR 1,800.
const LADIES = { price: 1800 / 280, badge: 'New', desc: 'Stylish ladies frame with a lightweight, comfortable fit. Ready for your prescription. Add lenses at checkout or order the frame only.' };

// Men's metal frames: PKR 2,500.
const MENS_METAL = { price: 2500 / 280, badge: 'New', desc: 'Strong, lightweight men\'s metal frame with adjustable nose pads for a comfortable all-day fit. Ready for your prescription. Add lenses at checkout or order the frame only.' };

// Branded acetate frames (photos 158-189): PKR 6,500. The shop confirmed it is allowed to sell these brands, so the brand is part of
// the product name, brand field and description, and the photos are published exactly as supplied (see AS_IS in frame_hinaoptics.py).
// BRAND = photo number -> brand printed on that frame.
const BRAND = {
  158: 'Burberry', 159: 'Dior', 160: 'Prada', 161: 'Tiffany & Co.', 162: 'Swarovski', 163: 'Dior', 164: 'Dior',
  165: 'Stepper', 166: 'Carrera', 167: 'Marc Jacobs', 168: 'Hugo Boss', 169: 'Porsche Design', 170: 'Tommy Hilfiger', 171: 'Stepper',
  172: 'Police', 173: 'Moscot', 174: 'Oliver Peoples', 175: 'Stepper', 176: 'Tom Ford', 177: 'Stepper', 178: 'Police',
  179: 'Tommy Hilfiger', 180: 'Ray-Ban', 181: 'Tommy Hilfiger', 182: 'Oakley', 183: 'David Beckham', 184: 'Tom Ford',
  185: 'Oliver Peoples', 186: 'Carrera', 187: 'Louis Vuitton', 188: 'Porsche Design', 189: 'Carrera',
};
const branded = (n, who, look) => ({
  price: 6500 / 280, badge: 'New', brand: BRAND[n],
  desc: `${BRAND[n]} ${who} acetate frame with ${look}. Ready for your prescription. Add lenses at checkout or order the frame only.`,
});
const LADIES_PREMIUM = (n) => branded(n, 'ladies', 'a glossy finish and a flattering shape');
const MENS_PREMIUM = (n) => branded(n, 'men\'s', 'a solid, glossy finish and a confident shape');

// Men's TR90 unbreakable frames (photos 190-202): PKR 4,000.
const TR90 = { price: 4000 / 280, badge: 'New', style: 'Unbreakable', desc: 'Men\'s TR90 frame: ultra-light, flexible and unbreakable, so it bends back into shape instead of snapping. Comfortable all day. Ready for your prescription. Add lenses at checkout or order the frame only.' };

// Kids metal frames: PKR 1,350.
const KIDS = { price: 1350 / 280, badge: 'New', desc: 'Light, flexible kids metal frame with soft nose pads for a comfortable all-day fit. Ready for your child\'s prescription. Add lenses at checkout or order the frame only.' };

// Kids TR frames (photos 203-220, added 2026-12-28): PKR 2,000.
const KIDS_TR = { price: 2000 / 280, badge: 'New', desc: 'Light, flexible kids TR frame for a comfortable all-day fit. Ready for your child\'s prescription. Add lenses at checkout or order the frame only.' };

// Men's frames (photos 221-232, added 2026-12-28): PKR 2,000.
const MENS_2000 = { price: 2000 / 280, badge: 'New', desc: 'Lightweight, comfortable men\'s frame. Ready for your prescription. Add lenses at checkout or order the frame only.' };

const COLOURS = {
  Yellow: '#e8b923',
  'Navy Blue': '#1f2f5c', 'Green Fade': '#3f8f2f', Black: '#15171b', 'Dark Green': '#1f3d2b', 'Crystal Clear': '#e3e8ee',
  Tortoise: '#7a4420', Gold: '#c9a24a', Grey: '#8a8f98', 'Grey Crystal': '#aab1bb', Honey: '#c9955a', Olive: '#6f6a2a',
  Burgundy: '#5a1a2a', 'Sage Green': '#8da58f', Silver: '#c0c4cc', Gunmetal: '#5b6068', Rose: '#c98b86', Blue: '#2c5fb5',
  White: '#f4f4f4', Purple: '#5a2a5e', 'Brown Fade': '#8a5a3a', 'Navy Silver': '#1c2a55', 'Rose Gold': '#d9a98f',
  'Light Blue': '#8cb8e0', Pink: '#e6a3b5', 'Black Fade': '#2b2f36', 'Black White': '#1a1a1a', 'Teal Orange': '#c9772a', Lilac: '#c6a6dc', Brown: '#9a6a3a', 'Aqua Clear': '#bfe3e3', 'Brown Gold': '#6a3a2a', 'Red Gold': '#b3283a', Red: '#c0262d', 'Silver Red': '#b02a45', 'Black Gold': '#2b2417', 'Black Silver': '#2b2f36', 'Black Wood': '#4a2c1c',
};

// [photo number, type, shape, material, colour, gender]
const G = 'glasses', S = 'sunglasses', P = 'Plastic', M = 'Metal', U = 'Unisex', F = 'Women', N = 'Men', K = 'Kids';
const ROWS = [
  [1, G, 'Rectangle', P, 'Navy Blue', U], [2, G, 'Rectangle', P, 'Navy Blue', N], [3, G, 'Rectangle', P, 'Navy Blue', U],
  [4, G, 'Square', P, 'Green Fade', U], [5, G, 'Rectangle', P, 'Black', U], [6, G, 'Rectangle', P, 'Dark Green', U],
  [7, G, 'Rectangle', P, 'Black', U], [8, G, 'Square', P, 'Black', U], [9, G, 'Rectangle', P, 'Crystal Clear', U],
  [10, S, 'Square', P, 'Tortoise', N], [11, G, 'Square', P, 'Crystal Clear', U], [12, S, 'Square', P, 'Black', N],
  [13, S, 'Pilot', M, 'Gold', N], [14, S, 'Pilot', P, 'Black', N], [15, G, 'Square', M, 'Black', N],
  [16, S, 'Cat-eye', P, 'Grey', F], [17, S, 'Rectangle', P, 'Black', U], [18, S, 'Cat-eye', P, 'Honey', F],
  [19, S, 'Square', P, 'Black', U], [20, S, 'Square', P, 'Olive', F], [21, S, 'Oval', P, 'Burgundy', F],
  [22, S, 'Square', P, 'Black', N], [23, S, 'Cat-eye', P, 'Black', F], [24, S, 'Square', P, 'Black', U],
  [25, S, 'Square', P, 'Grey', U], [26, S, 'Rectangle', P, 'Black', F], [27, S, 'Rectangle', P, 'Black', U],
  [28, S, 'Pilot', P, 'Black', N], [29, S, 'Square', P, 'Black', N], [30, S, 'Cat-eye', P, 'Rose', F],
  [31, S, 'Round', M, 'Gold', N], [32, G, 'Square', P, 'White', U], [33, S, 'Cat-eye', P, 'Black', F],
  [34, S, 'Geometric', P, 'Tortoise', F], [35, S, 'Rectangle', P, 'Black', N], [36, G, 'Rectangle', P, 'Brown Fade', U],
  [37, G, 'Pilot', P, 'Black Wood', U], [38, G, 'Rectangle', P, 'Crystal Clear', U], [39, G, 'Rectangle', P, 'Dark Green', U],
  [40, G, 'Rectangle', P, 'Black', N], [41, S, 'Pilot', P, 'Black', N], [42, S, 'Square', P, 'Sage Green', F],
  [43, S, 'Pilot', M, 'Gold', N], [44, S, 'Pilot', M, 'Gunmetal', N], [45, G, 'Pilot', M, 'Black', N],
  [46, G, 'Pilot', M, 'Silver', U], [47, S, 'Square', P, 'Black', N], [48, G, 'Geometric', P, 'Blue', U],
  [49, S, 'Pilot', M, 'Gold', N], [50, S, 'Pilot', P, 'Grey', U], [51, G, 'Geometric', M, 'Rose Gold', K],
  [52, G, 'Oval', M, 'Black Silver', K], [53, G, 'Round', M, 'Light Blue', K], [54, S, 'Rectangle', P, 'Grey Crystal', N],
  [55, S, 'Pilot', M, 'Grey', N], [56, G, 'Rectangle', P, 'Burgundy', F], [57, S, 'Geometric', M, 'Black Gold', U],
  [58, S, 'Cat-eye', P, 'Black', F], [59, S, 'Pilot', M, 'Silver', N], [60, S, 'Pilot', P, 'Black', N],
  [61, G, 'Round', M, 'Black Gold', F], [62, S, 'Square', P, 'Tortoise', U], [63, S, 'Pilot', P, 'Black', N],
  [64, S, 'Square', P, 'Black', U], [65, S, 'Square', P, 'Olive', U], [66, S, 'Pilot', M, 'Gold', N],
  [67, S, 'Oval', P, 'Tortoise', F], [68, G, 'Rectangle', P, 'Tortoise', U], [69, S, 'Pilot', M, 'Gold', N],
  [70, G, 'Rectangle', P, 'Purple', U], [71, S, 'Square', P, 'Sage Green', F], [72, G, 'Geometric', M, 'Black Silver', F],
  [73, S, 'Geometric', M, 'Gold', N], [74, S, 'Square', P, 'Black', U], [75, S, 'Pilot', P, 'Black', N],
  [76, S, 'Square', P, 'Olive', F], [77, S, 'Geometric', M, 'Gold', U], [78, S, 'Cat-eye', P, 'Black', F],
  [79, G, 'Square', M, 'Gold', F], [80, S, 'Pilot', P, 'Blue', N], [81, S, 'Geometric', M, 'Gunmetal', U],
  [82, S, 'Pilot', P, 'Tortoise', U], [83, S, 'Geometric', M, 'Silver', U], [84, S, 'Geometric', M, 'Silver', F],
  [85, S, 'Pilot', P, 'Black', N], [86, S, 'Geometric', M, 'Gunmetal', N], [87, S, 'Geometric', M, 'Silver', U],
  [88, S, 'Pilot', P, 'Navy Silver', N], [89, S, 'Square', P, 'Navy Silver', N], [90, G, 'Round', M, 'Gold', F],
  [91, S, 'Rectangle', P, 'Black', F], [92, S, 'Square', P, 'Grey', U], [93, G, 'Round', M, 'Black Gold', F],
  [94, S, 'Pilot', M, 'Gold', U], [95, G, 'Geometric', M, 'Black Silver', F], [96, G, 'Round', M, 'Black Gold', F],
  [97, S, 'Square', P, 'Black', N], [98, G, 'Round', M, 'Black Silver', F], [99, S, 'Oval', M, 'Gold', F],
  [100, G, 'Geometric', M, 'Gold', F], [101, S, 'Square', P, 'Tortoise', F], [102, G, 'Rectangle', P, 'Tortoise', U],
  [103, S, 'Square', P, 'Tortoise', N], [104, G, 'Rectangle', P, 'Black', U], [105, G, 'Rectangle', P, 'Black', U],
  [106, G, 'Rectangle', P, 'Crystal Clear', U], [107, S, 'Cat-eye', P, 'Honey', F],
  // ladies rimless (photos added 2026-12-16)
  [108, G, 'Oval', M, 'Rose Gold', F], [109, G, 'Oval', M, 'Purple', F], [110, G, 'Oval', M, 'Burgundy', F],
  [111, G, 'Rectangle', M, 'Silver', F], [112, G, 'Round', M, 'Pink', F], [113, G, 'Round', M, 'Silver Red', F],
  [114, G, 'Round', M, 'Burgundy', F],
  // kids metal frames (photos added 2026-12-16; 123 is a second photo of 119)
  [115, G, 'Oval', M, 'Brown Gold', K], [116, G, 'Round', M, 'Silver', K], [117, G, 'Oval', M, 'Blue', K],
  [118, G, 'Oval', M, 'Black Gold', K], [119, G, 'Oval', M, 'Navy Silver', K], [120, G, 'Oval', M, 'Red Gold', K],
  [121, G, 'Geometric', M, 'Black Silver', K], [122, G, 'Oval', M, 'Red', K],
  // kids plastic frames (131 is an exact copy of 130, left out)
  [124, G, 'Oval', P, 'Red', K], [125, G, 'Rectangle', P, 'Lilac', K], [126, G, 'Oval', P, 'Light Blue', K],
  [127, G, 'Rectangle', P, 'Brown', K], [128, G, 'Rectangle', P, 'Black', K], [129, G, 'Rectangle', P, 'Crystal Clear', K],
  [130, G, 'Oval', P, 'Navy Blue', K], [132, G, 'Rectangle', P, 'Aqua Clear', K], [133, G, 'Oval', P, 'Black', K],
  // men's rimless (137 is an exact copy of 136, left out)
  [134, G, 'Rectangle', M, 'Gold', N], [135, G, 'Rectangle', M, 'Brown', N], [136, G, 'Pilot', M, 'Silver', N],
  [138, G, 'Pilot', M, 'Gold', N], [139, G, 'Rectangle', M, 'Black', N],
  // ladies frames (143 and 145 are acetate/plastic frames with metal bridge + arms)
  [140, G, 'Cat-eye', M, 'Red Gold', F], [141, G, 'Cat-eye', M, 'Black White', F], [142, G, 'Rectangle', M, 'Gold', F],
  [143, G, 'Round', P, 'Tortoise', F], [144, G, 'Oval', M, 'Brown Gold', F], [145, G, 'Round', P, 'Teal Orange', F],
  // men's metal (full-rim and half-rim)
  [146, G, 'Rectangle', M, 'Navy Blue', N], [147, G, 'Rectangle', M, 'Black', N], [148, G, 'Rectangle', M, 'Navy Blue', N],
  [149, G, 'Rectangle', M, 'Black', N], [150, G, 'Rectangle', M, 'Black', N], [151, G, 'Rectangle', M, 'Navy Blue', N],
  [152, G, 'Rectangle', M, 'Black', N], [153, G, 'Rectangle', M, 'Navy Blue', N], [154, G, 'Rectangle', M, 'Gold', N],
  [155, G, 'Rectangle', M, 'Navy Blue', N], [156, G, 'Rectangle', M, 'Gold', N], [157, G, 'Rectangle', M, 'Gold', N],
  // ladies premium acetate (163 + 164 are the same frame in two colours)
  [158, G, 'Rectangle', P, 'Black', F], [159, G, 'Rectangle', P, 'Burgundy', F], [160, G, 'Square', P, 'Black', F],
  [161, G, 'Rectangle', P, 'Black', F], [162, G, 'Cat-eye', P, 'Tortoise', F], [163, G, 'Cat-eye', P, 'Tortoise', F],
  [164, G, 'Cat-eye', P, 'Black', F],
  // men's premium acetate (photos 165-189)
  [165, G, 'Square', P, 'Black', N], [166, G, 'Rectangle', P, 'Grey Crystal', N], [167, G, 'Square', P, 'Black', N],
  [168, G, 'Square', P, 'Tortoise', N], [169, G, 'Square', P, 'Black', N], [170, G, 'Square', P, 'Black', N],
  [171, G, 'Rectangle', P, 'Olive', N], [172, G, 'Rectangle', P, 'Black', N], [173, G, 'Round', P, 'Black', N],
  [174, G, 'Rectangle', P, 'Burgundy', N], [175, G, 'Rectangle', P, 'Black Fade', N], [176, G, 'Square', P, 'Black', N],
  [177, G, 'Square', P, 'Blue', N], [178, G, 'Rectangle', P, 'Black', N], [179, G, 'Rectangle', P, 'Black', N],
  [180, G, 'Rectangle', P, 'Brown', N], [181, G, 'Rectangle', P, 'Black', N], [182, G, 'Pilot', P, 'Black', N],
  [183, G, 'Pilot', P, 'Black', N], [184, G, 'Square', P, 'Tortoise', N], [185, G, 'Rectangle', P, 'Purple', N],
  [186, G, 'Geometric', P, 'Black', N], [187, G, 'Square', P, 'Grey Crystal', N], [188, G, 'Rectangle', P, 'Black Fade', N],
  [189, G, 'Rectangle', P, 'Blue', N],
  // men's TR90 unbreakable (197 is a near-identical second shot of 196, left out)
  [190, G, 'Oval', 'TR90', 'Burgundy', N], [191, G, 'Round', 'TR90', 'Blue', N], [192, G, 'Square', 'TR90', 'Black', N],
  [193, G, 'Round', 'TR90', 'Black', N], [194, G, 'Rectangle', 'TR90', 'Red', N], [195, G, 'Rectangle', 'TR90', 'Grey', N],
  [196, G, 'Rectangle', 'TR90', 'Navy Blue', N], [198, G, 'Rectangle', 'TR90', 'Burgundy', N], [199, G, 'Rectangle', 'TR90', 'Black', N],
  [200, G, 'Square', 'TR90', 'Blue', N], [201, G, 'Oval', 'TR90', 'Black', N], [202, G, 'Oval', 'TR90', 'Blue', N],
  // kids TR frames, PKR 2,000
  [203, G, 'Rectangle', 'TR90', 'Purple', K], [204, G, 'Rectangle', 'TR90', 'Burgundy', K], [205, G, 'Rectangle', 'TR90', 'Black', K],
  [206, G, 'Rectangle', 'TR90', 'Brown', K], [207, G, 'Rectangle', 'TR90', 'Black', K], [208, G, 'Oval', 'TR90', 'Brown', K],
  [209, G, 'Rectangle', 'TR90', 'Blue', K], [210, G, 'Oval', 'TR90', 'Grey', K], [211, G, 'Rectangle', 'TR90', 'Grey Crystal', K],
  [212, G, 'Round', 'TR90', 'Black', K], [213, G, 'Rectangle', 'TR90', 'Grey Crystal', K], [214, G, 'Square', 'TR90', 'Pink', K],
  [215, G, 'Oval', 'TR90', 'Pink', K], [216, G, 'Round', 'TR90', 'Grey', K], [217, G, 'Round', 'TR90', 'Light Blue', K],
  [218, G, 'Rectangle', 'TR90', 'Crystal Clear', K], [219, G, 'Rectangle', 'TR90', 'Pink', K], [220, G, 'Round', 'TR90', 'Sage Green', K],
  // men's frames, PKR 2,000
  [221, G, 'Cat-eye', P, 'Brown Fade', N], [222, G, 'Geometric', P, 'Crystal Clear', N], [223, G, 'Rectangle', P, 'Black', N],
  [224, G, 'Pilot', P, 'Blue', N], [225, G, 'Cat-eye', P, 'Black Fade', N], [226, G, 'Rectangle', 'TR90', 'Black', N],
  [227, G, 'Square', P, 'Brown', N], [228, G, 'Rectangle', P, 'Crystal Clear', N], [229, G, 'Cat-eye', P, 'Pink', N],
  [230, G, 'Round', P, 'Black', N], [231, G, 'Square', P, 'Yellow', N], [232, G, 'Rectangle', P, 'Black', N],
];

const LENS = { Grey: '#7c828c', Sand: '#d9c08a', Blue: '#8cc3ee', Amber: '#c98a2a', Black: '#1a1a1a', Champagne: '#b9aa95', 'Blue Gradient': '#7f93b8', 'Brown Gradient': '#8a5a3a' };

// Photos of the same frame -> one product. `first` = the photo whose type/shape/material/gender the product uses.
// variants: [colour name, [photo numbers, front view first], optional lens name from LENS]
const GROUPS = [
  { first: 2, variants: [['Navy Blue', [2, 1]], ['Black', [7, 5, 104]], ['Dark Green', [6]], ['Crystal Clear', [9, 38]], ['Tortoise', [102]]] },
  { first: 40, variants: [['Black', [40]], ['Dark Green', [39]], ['Green Fade', [4]], ['White', [32]], ['Crystal Clear', [106]]] },
  // ladies DJ Dark frame (these colours were wrongly grouped into the two men's frames above); order: 1000 keeps every older id unchanged
  { first: 56, order: 1000, variants: [['Burgundy', [56]], ['Purple', [70]], ['Tortoise', [68]], ['Blue', [48]]] },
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
  // ladies rimless: one product each (112 + 114 are the same frame in two colours); `...RIMLESS` sets price, old price, badge, description
  { first: 108, ...RIMLESS, variants: [['Rose Gold', [108]]] },
  { first: 109, ...RIMLESS, variants: [['Purple', [109]], ['Burgundy', [110]]] }, // same frame in two colours
  { first: 111, ...RIMLESS, variants: [['Silver', [111]]] },
  { first: 112, ...RIMLESS, variants: [['Pink', [112]], ['Burgundy', [114]]] },
  { first: 113, ...RIMLESS, variants: [['Silver Red', [113]]] },
  // kids metal
  { first: 115, ...KIDS, variants: [['Brown Gold', [115]]] },
  { first: 116, ...KIDS, variants: [['Silver', [116]]] },
  { first: 117, ...KIDS, variants: [['Blue', [117]]] },
  { first: 118, ...KIDS, variants: [['Black Gold', [118]]] },
  { first: 119, ...KIDS, variants: [['Navy Silver', [119, 123]]] },
  { first: 120, ...KIDS, variants: [['Red Gold', [120]]] },
  { first: 121, ...KIDS, variants: [['Black Silver', [121]]] },
  { first: 122, ...KIDS, variants: [['Red', [122]]] },
  // kids plastic
  ...[[124, 'Red'], [125, 'Lilac'], [126, 'Light Blue'], [127, 'Brown'], [128, 'Black'], [129, 'Crystal Clear'], [130, 'Navy Blue'], [132, 'Aqua Clear'], [133, 'Black']]
    .map(([n, colour]) => ({ first: n, ...KIDS, variants: [[colour, [n]]] })),
  // men's rimless: H3-264, H3-267 (brown + black), H3-262 pilot (silver + gold)
  { first: 134, ...MENS_RIMLESS, variants: [['Gold', [134]]] },
  { first: 135, ...MENS_RIMLESS, variants: [['Brown', [135]], ['Black', [139]]] },
  { first: 136, ...MENS_RIMLESS, variants: [['Silver', [136]], ['Gold', [138]]] },
  // ladies frames
  ...[[140, 'Red Gold'], [141, 'Black White'], [142, 'Gold'], [143, 'Tortoise'], [144, 'Brown Gold'], [145, 'Teal Orange']]
    .map(([n, colour]) => ({ first: n, ...LADIES, variants: [[colour, [n]]] })),
  // men's metal; half-rim frames are tagged so they can be found by search
  ...[[146, 'Navy Blue', 1], [147, 'Black'], [148, 'Navy Blue', 1], [149, 'Black'], [150, 'Black'], [151, 'Navy Blue', 1],
    [152, 'Black'], [153, 'Navy Blue'], [154, 'Gold'], [155, 'Navy Blue'], [156, 'Gold', 1], [157, 'Gold', 1]]
    .map(([n, colour, half]) => ({ first: n, ...MENS_METAL, ...(half && { style: 'Half-rim' }), variants: [[colour, [n]]] })),
  // ladies premium acetate
  ...[[158, 'Black'], [159, 'Burgundy'], [160, 'Black'], [161, 'Black'], [162, 'Tortoise']]
    .map(([n, colour]) => ({ first: n, ...LADIES_PREMIUM(n), variants: [[colour, [n]]] })),
  { first: 163, ...LADIES_PREMIUM(163), variants: [['Tortoise', [163]], ['Black', [164]]] },
  // men's premium acetate, one product per photo
  ...ROWS.filter((r) => r[0] >= 165 && r[0] <= 189).map((r) => ({ first: r[0], ...MENS_PREMIUM(r[0]), variants: [[r[4], [r[0]]]] })),
  // men's TR90 unbreakable
  ...ROWS.filter((r) => r[0] >= 190 && r[0] <= 202 && r[0] !== 197).map((r) => ({ first: r[0], ...TR90, variants: [[r[4], [r[0]]]] })),
  // kids TR: one product per model code, colours as options; `order` above 1000 keeps every older id unchanged
  ...[
    [['Purple', 203], ['Black', 205]], // TR260104
    [['Burgundy', 204], ['Grey Crystal', 211]], // TR260102
    [['Brown', 206]], // TR260101
    [['Black', 207], ['Blue', 209], ['Grey Crystal', 213], ['Pink', 219]], // TR260103
    [['Brown', 208], ['Grey', 210]], // TR260106
    [['Black', 212], ['Grey', 216], ['Light Blue', 217]], // 8222
    [['Pink', 214]], // 8227
    [['Pink', 215]], // 8229
    [['Crystal Clear', 218]], // 8223
    [['Sage Green', 220]], // 8224
  ].map((v) => ({ first: v[0][1], order: 1000 + v[0][1], ...KIDS_TR, variants: v.map(([colour, n]) => [colour, [n]]) })),
  // men's frames, PKR 2,000: one product per photo
  ...ROWS.filter((r) => r[0] >= 221 && r[0] <= 232).map((r) => ({ first: r[0], order: 2000 + r[0], ...MENS_2000, variants: [[r[4], [r[0]]]] })),
];
// photos left out on purpose (near-identical duplicate of another photo)
const SKIP = new Set([3, 131, 137, 197]);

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
  draft.push({ order: g.order ?? Math.min(...g.variants.flatMap((v) => v[1])), row: row(g.first), variants, extra: g });
}
for (const r of ROWS) {
  if (used.has(r[0])) continue;
  if (!COLOURS[r[4]]) throw new Error(`unknown colour ${r[4]} (photo ${r[0]})`);
  draft.push({ order: r[0], row: r, extra: {}, variants: [{ name: r[4], frame: COLOURS[r[4]], lens: null, images: [img(r[0])] }] });
}
draft.sort((a, b) => a.order - b.order);

const products = draft.map(({ row: [, type, shape, material, , gender], variants, extra }, i) => ({
  id: `ho-${pad(i + 1)}`,
  name: extra.brand ? `${extra.brand} HO ${pad(i + 1)}` : `HO ${pad(i + 1)}`,
  type,
  gender,
  category: 'Eyewear',
  brand: extra.brand ?? 'Hina Optics',
  shape,
  material,
  ...(extra.style && { style: extra.style }),
  price: extra.price ?? PRICE[type],
  ...(extra.oldPrice && { oldPrice: extra.oldPrice }),
  badge: extra.badge ?? (i < 12 ? 'New' : null),
  description: extra.desc ?? DESC[type],
  variants,
}));

// products the shop asked to take off the site; filtered out after numbering so every other product keeps its HO number
const REMOVED = new Set(['ho-001', 'ho-002', 'ho-003', 'ho-005', 'ho-155']);
const listed = products.filter((p) => !REMOVED.has(p.id));

fs.writeFileSync('src/data/extra-products.json', JSON.stringify(listed, null, 1));
const count = (t) => listed.filter((p) => p.type === t).length;
console.log(`${listed.length} products written (${count('glasses')} glasses, ${count('sunglasses')} sunglasses, ${listed.reduce((a, p) => a + p.variants.length, 0)} colour options)`);
console.log(listed.filter((p) => p.variants.length > 1).map((p) => `${p.id}: ${p.variants.map((v) => v.name).join(' | ')}`).join('\n'));
