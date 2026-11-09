// Prescription helpers: OCR image -> text -> structured prescription.

export const emptyEye = () => ({ sph: '', cyl: '', axis: '', add: '' });
export const emptyRx = () => ({
  right: emptyEye(), left: emptyEye(),
  pdMode: 'single', pd: '', pdR: '', pdL: '',
  type: 'Single vision',
  name: '', phone: '', notes: '',
});

const fmtPower = (n) => (n === 0 ? '0.00' : `${n > 0 ? '+' : ''}${n.toFixed(2)}`);
const snap = (n) => Math.round(n * 4) / 4; // prescriptions go in 0.25 steps

const normalise = (raw) => {
  let t = raw
    .replace(/[\u2212\u2013\u2014\u2012\uFE63\uFF0D]/g, '-')
    .replace(/\u00a0/g, ' ')
    .replace(/(\d),(\d)/g, '$1.$2')
    .toUpperCase();
  // typical OCR slips inside numbers: letter O instead of zero
  t = t.replace(/(?<=[+-])O(?=\.)/g, '0').replace(/(?<=\d)O(?=[\d\s.]|$)/g, '0').replace(/(?<=[.+-])O(?=\d)/g, '0').replace(/(?<=\d\.)O/g, '0');
  t = t.replace(/\b0D\b/g, 'OD').replace(/\b0S\b/g, 'OS').replace(/\bO\.D\.?(?=[\s:])/g, 'OD').replace(/\bO\.S\.?(?=[\s:])/g, 'OS');
  return t;
};

const NUM = /[+-]?\s?\d{1,2}\.\d{1,2}|\bPLANO\b|\bPL\b|\bDS\b|X\s?\d{1,3}|\b\d{1,3}\b/g;

function parseRow(segment, cols) {
  const toks = segment.split(/\bI?PD\b|PUPILLARY/)[0].match(NUM) || [];
  const powers = [];
  let axis = null;
  for (const tk of toks) {
    if (tk === 'DS') continue;
    if (tk === 'PLANO' || tk === 'PL') { powers.push(0); continue; }
    if (/^X/.test(tk)) { const a = parseInt(tk.replace(/\D/g, ''), 10); if (a >= 0 && a <= 180) axis = a; continue; }
    if (tk.includes('.')) { const v = parseFloat(tk.replace(/\s/g, '')); if (Math.abs(v) <= 25) powers.push(v); continue; }
    const n = parseInt(tk, 10);
    if (powers.length >= 1 && axis === null && n >= 1 && n <= 180) axis = n;
  }
  if (!powers.length) return null;

  const eye = emptyEye();
  const order = cols.filter((c) => c !== 'AXIS');
  powers.forEach((p, i) => {
    const col = order[i];
    if (col === 'SPH') eye.sph = fmtPower(snap(p));
    else if (col === 'CYL') eye.cyl = fmtPower(snap(p));
    else if (col === 'ADD') eye.add = fmtPower(Math.abs(snap(p)));
  });
  if (eye.cyl === '0.00') eye.cyl = '';
  if (axis !== null && eye.cyl) eye.axis = String(axis);
  return eye;
}

export function parseRx(raw) {
  const text = normalise(raw || '');
  const result = { right: emptyEye(), left: emptyEye(), pd: '', pdR: '', pdL: '', pdMode: 'single', found: 0 };
  if (!text.trim()) return result;

  // column order from a header line (SPH CYL AXIS ADD ...)
  let cols = ['SPH', 'CYL', 'AXIS', 'ADD'];
  for (const line of text.split('\n')) {
    const hits = [];
    for (const [re, name] of [[/SPH|SPHERE|SPHERICAL/, 'SPH'], [/CYL|CYLINDER/, 'CYL'], [/AXIS/, 'AXIS'], [/PRISM/, 'PRISM'], [/\bADD\b|ADDITION/, 'ADD']]) {
      const m = line.match(re);
      if (m) hits.push([m.index, name]);
    }
    if (hits.length >= 3) { cols = hits.sort((a, b) => a[0] - b[0]).map((h) => h[1]); break; }
  }
  if (!cols.includes('SPH')) cols = ['SPH', ...cols];

  // find eye markers anywhere in the text; the rest of that line is the row
  const markerRe = /(?:^|[\s(\[:|])(OD|RIGHT(?:\s*EYE)?|R\.?E\.?|R|OS|LEFT(?:\s*EYE)?|L\.?E\.?|L)(?=[\s)\]:.|+\-0-9])/gm;
  const markers = [];
  let m;
  while ((m = markerRe.exec(text))) {
    const start = m.index + m[0].length - m[1].length;
    markers.push({ eye: /^(OD|R)/.test(m[1]) ? 'right' : 'left', start, end: start + m[1].length });
  }
  markers.forEach((mk, i) => {
    const lineEnd = text.indexOf('\n', mk.end);
    const hardEnd = lineEnd === -1 ? text.length : lineEnd;
    const next = markers[i + 1] ? markers[i + 1].start : text.length;
    mk.seg = text.slice(mk.end, Math.min(hardEnd, next));
  });
  for (const mk of markers) {
    if (result[mk.eye].sph) continue; // first good row per eye wins
    const eye = parseRow(mk.seg, cols);
    if (eye && eye.sph) { result[mk.eye] = eye; result.found++; }
  }

  // fallback: no labelled rows - treat the first two number rows as right then left
  if (!result.right.sph && !result.left.sph) {
    const rows = text.split('\n').filter((l) => !/\bPD\b|DISTANCE/.test(l)).map((l) => parseRow(l, cols)).filter((e) => e && e.sph);
    if (rows[0]) { result.right = rows[0]; result.found++; }
    if (rows[1]) { result.left = rows[1]; result.found++; }
  }

  // a stand-alone ADD line applies to both eyes
  const addM = text.match(/\bADD(?:ITION)?\b[^0-9+\n-]{0,6}([+-]?\d\.\d{1,2})/);
  if (addM && !result.right.add && !result.left.add && (result.right.sph || result.left.sph)) {
    const v = fmtPower(Math.abs(snap(parseFloat(addM[1]))));
    if (result.right.sph) result.right.add = v;
    if (result.left.sph) result.left.add = v;
  }

  // pupillary distance
  const pd = text.match(/\b(?:I?PD|PUPILLARY\s+DISTANCE)\b[^0-9\n]{0,14}(\d{2}(?:\.\d)?)(?:\s*[/-]\s*(\d{2}(?:\.\d)?))?/);
  if (pd) {
    const a = parseFloat(pd[1]);
    const b = pd[2] ? parseFloat(pd[2]) : null;
    if (b && a <= 45 && b <= 45) { result.pdMode = 'dual'; result.pdR = pd[1]; result.pdL = pd[2]; result.found++; }
    else if (a >= 45 && a <= 80) { result.pd = String(Math.round(a * 2) / 2); result.found++; }
  }
  return result;
}

// Upscale + greyscale + stretch contrast: helps OCR a lot on phone photos.
async function preprocess(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const scale = Math.min(2.5, Math.max(1, 2200 / bmp.width));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  let lo = 255, hi = 0;
  for (let i = 0; i < d.length; i += 4) {
    const g = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) | 0;
    d[i] = g;
    if (g < lo) lo = g;
    if (g > hi) hi = g;
  }
  const range = Math.max(1, hi - lo);
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.max(0, Math.min(255, ((d[i] - lo) * 255) / range));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
  return new Promise((res) => c.toBlob((b) => res(b || file), 'image/png'));
}

export async function readPrescription(file, onProgress) {
  const { createWorker } = await import('tesseract.js');
  const blob = await preprocess(file);
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text') onProgress?.(Math.round(m.progress * 100), 'Reading your prescription');
      else onProgress?.(null, 'Getting the reader ready');
    },
  });
  try {
    let text = '';
    let parsed = null;
    for (const psm of ['6', '11']) {
      await worker.setParameters({ tessedit_pageseg_mode: psm });
      const { data } = await worker.recognize(blob);
      const p = parseRx(data.text);
      if (!parsed || p.found > parsed.found) { parsed = p; text = data.text; }
      if (p.found >= 3) break;
    }
    return { text, parsed };
  } finally {
    await worker.terminate();
  }
}

// dropdown option lists
const range = (from, to, step, fmt) => {
  const out = [];
  for (let v = from; v <= to + 1e-9; v += step) out.push(fmt(Math.round(v * 100) / 100));
  return out;
};
export const SPH_OPTIONS = range(-12, 12, 0.25, fmtPower);
export const CYL_OPTIONS = range(-6, 6, 0.25, fmtPower);
export const ADD_OPTIONS = range(0.75, 3.5, 0.25, fmtPower);
export const AXIS_OPTIONS = Array.from({ length: 180 }, (_, i) => String(i + 1));
export const PD_OPTIONS = range(46, 78, 0.5, (n) => String(n));
export const PD_HALF_OPTIONS = range(20, 40, 0.5, (n) => String(n));
