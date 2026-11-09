import { parseRx } from '../src/lib/rx.js';

const cases = {
  table: 'PRESCRIPTION\n      SPH    CYL   AXIS   ADD\nOD   -2.00  -0.75  180   +1.50\nOS   -1.75  -0.50  10    +1.50\nPD 62',
  words: 'Right Eye: -3.25 -1.00 x 90\nLeft Eye: -3.00 -0.75 x 85\nPD: 31/32',
  oneline: 'R -1.50 -0.50 175  L -1.25 DS  PD 63.5',
  nolabel: '-4.50 -1.25 20\n-4.25 -1.00 160\nPD 64',
  ocrnoise: '0D  -2.0O  -O.75  18O\n0S  -1.75 -0.50 1O',
  plain: 'OD +2.50 DS\nOS +2.25 DS\nADD +2.00',
  rowsOnRight: 'Name: Ali Khan   Date 12/03/2024\nRIGHT  SPH -1.00 CYL -0.50 AXIS 90\nLEFT   SPH -1.25 CYL -0.25 AXIS 80\nPupillary distance 60',
};
for (const [k, v] of Object.entries(cases)) {
  const r = parseRx(v);
  console.log(k.padEnd(12), JSON.stringify({ R: r.right, L: r.left, pd: r.pd, pdR: r.pdR, pdL: r.pdL, found: r.found }));
}
