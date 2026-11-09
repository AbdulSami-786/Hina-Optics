// Hand-labelled colour names per model, in photo order ("Frame / Lens" for sunglasses).
// Edit any name here, then run `npm run assets`.
export const NAMES = {
  alex: ['Black'], alexa: ['Burgundy'], amber: ['Black', 'Crystal Taupe'], amelia: ['Mosaic Multicolour'],
  andrew: ['Tortoise / Grey', 'Tortoise / Peach', 'Tortoise / Sky Blue', 'Tortoise / Lime', 'Tortoise / Ice Blue', 'Tortoise / Blue', 'Tortoise / Olive'],
  ava: ['Black'], bella: ['Crystal Taupe'],
  bevis: ['Gunmetal / Rose', 'Gunmetal / Red', 'Gunmetal / Blue'],
  bond: ['Ocean Blue'], bradley: ['Cobalt Blue'], celine: ['Cobalt Blue'],
  charlotte: ['Dark Tortoise', 'Havana Tortoise', 'Crystal Brown', 'Espresso Tortoise', 'Matte Black'],
  charlotteog: ['Forest Green'], clair: ['Cobalt Blue', 'Black'], danial: ['Ice Blue'],
  darton: ['Smoke Grey', 'Black & Teal'], dott: ['Emerald Green'], drew: ['Silver', 'Rose Gold'],
  emerald: ['Olive Green'], felix: ['Orange', 'Mint Crystal'],
  fox: ['Black / Wine', 'Black / Pink', 'Black / Blue'],
  garfield: ['Black / Grey', 'Brown / Brown', 'Brown / Blue', 'Brown / Green', 'Black / Teal', 'Black / Pink'],
  gerard: ['Black', 'Tortoise', 'Olive Green'], henrey: ['Crystal Grey'], henry: ['Black', 'Dark Brown'],
  isla: ['Berry'], james: ['Cobalt Blue'], jenny: ['Honey Yellow', 'Black', 'Forest Green'],
  jet: ['Black / Grey', 'Black / Blue Gradient'], karl: ['Blue Crystal / Brown', 'Blue Crystal / Orange'],
  legend: ['Forest Green', 'Charcoal'], lilly: ['Charcoal'], lily: ['Champagne Crystal'],
  linda: ['Burgundy', 'Forest Green', 'Tortoise'],
  lumia: ['Olive Crystal / Grey', 'Sand Crystal / Sky Blue', 'Olive Crystal / Blue', 'Sand Crystal / Grey Gradient', 'Sand Crystal / Brown Gradient'],
  max: ['Amber / Green', 'Amber / Aqua'],
  melisa: ['Taupe Crystal / Brown', 'Crystal Grey', 'Taupe Crystal / Green'],
  miles: ['Lilac Crystal', 'Clear Crystal', 'Sky Blue'],
  monaco: ['Silver / Blue Grey', 'Gold / Peach Gradient', 'Silver / Grey Gradient'],
  mount: ['Gunmetal'], oliver: ['Olive Crystal', 'Sand Crystal'], orange: ['Navy Blue'],
  parrot: ['Olive Green', 'Tortoise', 'Black', 'Smoke Grey'], persol: ['Havana Tortoise'], ruby: ['Amber'],
  sarah: ['Green Tortoise / Brown', 'Smoke Grey', 'Green Tortoise / Green', 'Green Tortoise / Brown Gradient'],
  sofia: ['Navy Blue'], sydney: ['Teal'], thomas: ['Dark Brown'], tim: ['Brown Tortoise'],
  tom: ['Honey / Grey', 'Honey / Blue Mirror'], violet: ['Black / Grey', 'Sand Crystal / Grey'], zegna: ['Sky Blue'],
};

// swatch colours by keyword (longest keyword wins)
const SW = {
  'dark tortoise': '#3a2415', espresso: '#2e1d14', havana: '#9a5a22', tortoise: '#7a4420', 'matte black': '#1a1a1a', black: '#141414',
  burgundy: '#6d1626', wine: '#8a2a3f', berry: '#8a2850', taupe: '#b9a898', mosaic: '#4fa39a', 'crystal brown': '#a47c58', brown: '#6b4a32', 'dark brown': '#3a2418',
  navy: '#1b2a5c', cobalt: '#1f4fb5', ocean: '#14509a', blue: '#3b8be0', 'ice blue': '#bfe0f5', 'sky blue': '#7fbdf0', 'blue crystal': '#6f8fb8', 'blue gradient': '#2c78d6', 'blue mirror': '#2fb4e8', 'blue grey': '#8d9fc0',
  forest: '#1f4d3a', emerald: '#2f6b4a', olive: '#6a7a45', green: '#3f7a4a', teal: '#1d9a8e', mint: '#bcd8cf', aqua: '#3fa7d8',
  orange: '#e2731a', amber: '#c9811f', honey: '#d79a2a', yellow: '#e5c224', lime: '#b5e61d', peach: '#f1c6a8', 'peach gradient': '#f3a58a', rose: '#c46b7d', pink: '#f19ac0', red: '#c0262d',
  'crystal grey': '#b9b9c0', smoke: '#6b6a72', grey: '#7d8086', 'grey gradient': '#4a4d53', 'brown gradient': '#8a5a3a', charcoal: '#3b3d42', gunmetal: '#5a5e66', silver: '#c3c6cc', 'rose gold': '#d6a58a', gold: '#c9a24a',
  champagne: '#e3d2b4', sand: '#d9c4a0', lilac: '#b9a8d6', clear: '#e9eef2', 'clear crystal': '#e9eef2',
};
const KEYS = Object.keys(SW).sort((a, b) => b.length - a.length);
export const swatch = (label, fallback) => {
  const l = label.toLowerCase();
  const k = KEYS.find((k) => l.includes(k));
  return k ? SW[k] : fallback;
};
