// Builds web-optimised images + src/data/products.json from the raw photos in public/product
// Run:  npm run assets
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { NAMES, swatch } from './colour-names.mjs';

// The old catalogue was removed on purpose (new products live in src/data/extra-products.json).
// This script would rebuild it from the old raw photos in public/product, so it only runs with --force.
if (!process.argv.includes('--force')) {
  console.log('Skipped: this would bring back the old catalogue. Run `npm run assets -- --force` if you really want that.');
  process.exit(0);
}

const SRC = 'public/product';
const OUT = 'public/img/p';
const DATA = 'src/data/products.json';

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync('src/data', { recursive: true });

// ---------- hand-tuned metadata (edit freely) ----------
const SHAPE = {
  alex: 'Square', alexa: 'Rectangle', amber: 'Rectangle', amelia: 'Square', andrew: 'Pilot', ava: 'Geometric',
  bella: 'Square', bevis: 'Pilot', bond: 'Round', bradley: 'Square', celine: 'Oval', charlotte: 'Rectangle',
  charlotteog: 'Cat-eye', clair: 'Geometric', danial: 'Square', darton: 'Square', dott: 'Square', drew: 'Rectangle',
  emerald: 'Square', felix: 'Rectangle', fox: 'Geometric', garfield: 'Round', gerard: 'Round', henrey: 'Square',
  henry: 'Square', isla: 'Square', james: 'Square', jenny: 'Square', jet: 'Square', karl: 'Square', legend: 'Rectangle',
  lilly: 'Rectangle', lily: 'Square', linda: 'Cat-eye', lumia: 'Square', max: 'Round', melisa: 'Oval', miles: 'Square',
  monaco: 'Pilot', mount: 'Rectangle', oliver: 'Round', orange: 'Round', parrot: 'Rectangle', persol: 'Square',
  ruby: 'Oval', sarah: 'Cat-eye', sofia: 'Square', sydney: 'Round', thomas: 'Rectangle', tim: 'Square', tom: 'Pilot',
  violet: 'Geometric', zegna: 'Square',
};
const METAL = new Set(['drew', 'mount', 'bevis', 'fox', 'monaco']);
const WOMEN = new Set(['alexa', 'amber', 'amelia', 'ava', 'bella', 'celine', 'charlotte', 'charlotteog', 'clair', 'emerald', 'isla', 'jenny', 'lily', 'lilly', 'linda', 'melisa', 'ruby', 'sarah', 'sofia', 'sydney', 'violet', 'fox']);
const MEN = new Set(['alex', 'andrew', 'bond', 'bradley', 'danial', 'darton', 'drew', 'felix', 'garfield', 'gerard', 'henrey', 'henry', 'james', 'jet', 'karl', 'legend', 'max', 'miles', 'oliver', 'thomas', 'tim', 'tom', 'monaco', 'persol']);

// models that are sunglasses in every colour, and mixed models (sun colour indexes)
const SUN_ALL = new Set(['andrew','bevis','fox','garfield','jet','karl','lumia','max','monaco','tom','violet']);
const SUN_SOME = { melisa: [0, 2], sarah: [0, 2, 3] };
const isSun = (key, i) => SUN_ALL.has(key) || (SUN_SOME[key] || []).includes(i);

const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const hash = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

// ---------- colour helpers ----------
function rgb2hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}
const hex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
function hueName(h) {
  if (h < 10 || h >= 345) return 'Red';
  if (h < 40) return 'Orange';
  if (h < 65) return 'Yellow';
  if (h < 165) return 'Green';
  if (h < 195) return 'Teal';
  if (h < 255) return 'Blue';
  if (h < 300) return 'Purple';
  return 'Pink';
}
function nameColour({ r, g, b, stdV = 0 }, lens = false) {
  const { h, s, v } = rgb2hsv(r, g, b);
  if (v < 0.24) return 'Black';
  if (s < 0.14) return v > 0.72 ? (lens ? 'Clear' : 'Crystal clear') : v > 0.45 ? 'Grey' : 'Charcoal';
  if (!lens && s < 0.32 && v > 0.68) return 'Crystal ' + hueName(h).toLowerCase();
  if (h >= 10 && h < 50 && v < 0.62) return stdV > 0.1 && !lens ? 'Tortoise' : 'Brown';
  if (h >= 10 && h < 50 && v < 0.78 && s > 0.45 && !lens) return 'Amber';
  return hueName(h);
}
async function samples(buf) {
  // buf: trimmed, flattened image. Returns frame colour (top band) and lens colour (centre of each lens)
  const { data, info } = await sharp(buf).resize(400).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const px = (x, y) => { const i = (y * w + x) * c; return [data[i], data[i + 1], data[i + 2]]; };
  // frame: top 14% band, non-white pixels
  const arr = [];
  for (let y = 0; y < Math.max(3, h * 0.14); y++) for (let x = Math.floor(w * 0.08); x < w * 0.92; x++) {
    const [r, g, b] = px(x, y); if (r > 225 && g > 225 && b > 225) continue;
    arr.push([r, g, b, Math.max(r, g, b) / 255]);
  }
  arr.sort((p, q) => p[3] - q[3]);
  const mid = arr.length ? arr[Math.floor(arr.length * 0.4)] : [17, 17, 17, 0.07];
  const frame = { r: mid[0], g: mid[1], b: mid[2] };
  const mv = arr.reduce((a, p) => a + p[3], 0) / (arr.length || 1);
  frame.stdV = Math.sqrt(arr.reduce((a, p) => a + (p[3] - mv) ** 2, 0) / (arr.length || 1));
  // lens patches
  let lr = 0, lg = 0, lb = 0, ln = 0;
  for (const cx of [0.26, 0.74]) {
    const x0 = Math.floor(w * (cx - 0.04)), x1 = Math.floor(w * (cx + 0.04));
    const y0 = Math.floor(h * 0.42), y1 = Math.floor(h * 0.6);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const [r, g, b] = px(x, y); lr += r; lg += g; lb += b; ln++; }
  }
  const lens = { r: lr / ln, g: lg / ln, b: lb / ln };
  const lum = 0.2126 * lens.r + 0.7152 * lens.g + 0.0722 * lens.b;
  const sat = Math.max(lens.r, lens.g, lens.b) - Math.min(lens.r, lens.g, lens.b);
  return { frame, lens, tinted: lum < 205 || sat > 50 };
}

// ---------- group files into models and colour variants ----------
// WhatsApp / pro.jpeg photos are cleaned separately (scripts/photo-cleanup) and live in src/data/extra-products.json
const files = fs.readdirSync(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f) && !/^(whatsapp image|pro\.)/i.test(f));
const models = {};
for (const f of files) {
  const key = f.replace(/\s*\(?\d+\)?\.(jpe?g|png)$/i, '').trim().toLowerCase();
  const num = parseInt(f.match(/(\d+)\)?\.(jpe?g|png)$/i)[1], 10);
  const ext = /png$/i.test(f) ? 1 : 0;
  (models[key] ??= []).push({ f, num, ext });
}

const products = [];
for (const key of Object.keys(models).sort()) {
  const list = models[key].sort((a, b) => a.ext - b.ext || a.num - b.num);
  const variants = [];
  for (let i = 0; i < list.length; i += 3) {
    const chunk = list.slice(i, i + 3).sort((a, b) => a.num - b.num);
    // trim each shot
    const shots = [];
    for (const item of chunk) {
      const flat = await sharp(path.join(SRC, item.f)).flatten({ background: '#ffffff' }).toBuffer();
      let trimmed;
      try { trimmed = await sharp(flat).trim({ threshold: 22 }).toBuffer(); } catch { trimmed = flat; }
      const m = await sharp(trimmed).metadata();
      shots.push({ item, buf: trimmed, aspect: m.width / m.height });
    }
    // order: front, angled, side (side = most elongated)
    if (shots.length === 3) {
      // side = most elongated; front = the most left/right symmetric of the other two
      for (const s of shots) {
        const { data } = await sharp(s.buf).resize(96, 48, { fit: 'fill' }).greyscale().raw().toBuffer({ resolveWithObject: true });
        let d = 0;
        for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) d += Math.abs(data[y * 96 + x] - data[y * 96 + (95 - x)]);
        s.asym = d;
      }
      // lowest asymmetry = front; the other two keep the photographer's numbering (angle, then side)
      const front = [...shots].sort((p, q) => p.asym - q.asym)[0];
      const rest = shots.filter((x) => x !== front).sort((p, q) => p.item.num - q.item.num);
      shots.splice(0, 3, front, ...rest);
    }
    const info = await samples(shots[0].buf);
    variants.push({ shots, info, raw: i / 3 });
  }

  // split model into optical / sun if mixed
  const groups = { glasses: [], sunglasses: [] };
  variants.forEach((v, i) => groups[isSun(key, i) ? 'sunglasses' : 'glasses'].push(v));
  for (const type of ['glasses', 'sunglasses']) {
    const vs = groups[type]; if (!vs.length) continue;
    const mixed = groups.glasses.length && groups.sunglasses.length;
    const name = titleCase(key) + (mixed && type === 'sunglasses' ? ' Sun' : '');
    const id = name.toLowerCase().replace(/\s+/g, '-');
    const dir = path.join(OUT, id); fs.mkdirSync(dir, { recursive: true });
    const outVariants = [];
    for (let vi = 0; vi < vs.length; vi++) {
      const imgs = [];
      for (let k = 0; k < vs[vi].shots.length; k++) {
        const base = `v${vi}-${k}`;
        const fit = await sharp(vs[vi].shots[k].buf).resize(1040, 640, { fit: 'inside', withoutEnlargement: false }).toBuffer();
        const canvas = sharp(fit).extend({ top: 130, bottom: 130, left: 80, right: 80, background: '#ffffff' }).resize(1200, 900, { fit: 'contain', background: '#ffffff' });
        await canvas.clone().webp({ quality: 82 }).toFile(path.join(dir, base + '.webp'));
        await canvas.clone().resize(600, 450).webp({ quality: 78 }).toFile(path.join(dir, base + '-sm.webp'));
        imgs.push(`/img/p/${id}/${base}`);
      }
      const { frame, lens } = vs[vi].info;
      const label = NAMES[key]?.[vs[vi].raw] || (type === 'sunglasses' ? nameColour(frame) + ' / ' + nameColour(lens, true) : nameColour(frame));
      const [fPart, lPart] = label.split(' / ');
      outVariants.push({
        name: label,
        frame: swatch(fPart, hex(frame.r, frame.g, frame.b)),
        lens: type === 'sunglasses' ? swatch(lPart || '', hex(lens.r, lens.g, lens.b)) : null,
        images: imgs,
      });
    }
    const metal = METAL.has(key);
    const h = hash(key);
    const price = type === 'sunglasses' ? 59 + (h % 5) * 5 + (metal ? 10 : 0) : 45 + (h % 6) * 5 + (metal ? 20 : 0);
    products.push({
      id, name, type,
      gender: WOMEN.has(key) ? 'Women' : MEN.has(key) ? 'Men' : 'Unisex',
      shape: SHAPE[key] || 'Square',
      material: metal ? 'Metal' : 'Acetate',
      price,
      badge: h % 9 === 0 ? 'Bestseller' : h % 7 === 0 ? 'New' : null,
      variants: outVariants,
    });
  }
  process.stdout.write('.');
}
fs.writeFileSync(DATA, JSON.stringify(products, null, 1));
console.log(`\n${products.length} products written to ${DATA}`);
console.log(products.map((p) => `${p.type === 'sunglasses' ? 'SUN' : 'OPT'} ${p.name}: ${p.variants.map((v) => v.name).join(' | ')}`).join('\n'));

// ---------- logo: transparent light + dark versions (mark only) ----------
async function logo(variant) {
  const { data, info } = await sharp('public/logo.jpeg').extract({ left: 290, top: 232, width: 670, height: 390 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  const ink = variant === 'dark' ? [245, 241, 230] : [17, 17, 17];
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const m = Math.min(r, g, b);
    const a = Math.max(0, Math.min(1, (246 - m) / 110));
    const s = Math.max(r, g, b) - m;
    const gold = Math.max(0, Math.min(1, (s - 30) / 45));
    out[j] = ink[0] * (1 - gold) + r * gold;
    out[j + 1] = ink[1] * (1 - gold) + g * gold;
    out[j + 2] = ink[2] * (1 - gold) + b * gold;
    out[j + 3] = Math.round(a * 255);
  }
  const img = sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
  await img.clone().trim().png().toFile(`public/logo-mark-${variant}.png`);
  if (variant === 'light') await img.clone().trim().resize(96, 96, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile('public/favicon.png');
}
await logo('light');
await logo('dark');
console.log('logos done');
