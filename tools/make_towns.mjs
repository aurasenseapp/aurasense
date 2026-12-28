/* OUR OWN LIST OF TOWNS · Build 272 · 23 December 2026 · the founder with Claude
   Makes /towns: the world's towns in squares of five degrees, so that a phone can work out by itself which town a light is
   near. Only the square it needs is fetched; the place itself is never sent anywhere to be named.
   The names come from GeoNames (https://www.geonames.org), which may be kept and shared with its credit (CC BY 4.0).
   Why towns only, and none smaller than a thousand people: a street, or a hamlet of six houses, can point at a home.

   To make it again:  npm install all-the-cities@3 cities.json@1 (in any folder), then
                      node tools/make_towns.mjs <that folder>/node_modules */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const NM = path.resolve(process.argv[2] || 'node_modules'), OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'towns');
const require = createRequire(path.join(NM, 'x.js'));
const sized = require('all-the-cities'), newer = JSON.parse(fs.readFileSync(path.join(NM, 'cities.json/cities.json'), 'utf8')), a1 = JSON.parse(fs.readFileSync(path.join(NM, 'cities.json/admin1.json'), 'utf8'));
const REGION = new Map(a1.map((x) => [x.code, x.name]));
const SHORT = { HK: 'Hong Kong', MO: 'Macao', CD: 'DR Congo', CG: 'Congo', MM: 'Myanmar', PS: 'Palestine', XK: 'Kosovo', CZ: 'Czechia', TR: 'Türkiye', US: 'United States', GB: 'United Kingdom' };
const names = new Intl.DisplayNames(['en'], { type: 'region' }), country = (c) => SHORT[c] || names.of(c) || '';
const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) * r / 2), y = (c - a) * r; return Math.hypot(x, y) * 6371; };
/* how far a town reaches from its middle, in km: four for a small one, twenty-two for the largest */
const reach = (pop) => Math.min(22, Math.max(4, 0.9 * Math.sqrt(pop / 1000)));
/* islands off British Columbia with a thousand people or more, which the lists know only by a village, or not at all */
const ISLANDS = [['Salt Spring Island', 48.76, -123.46, 8], ['Salt Spring Island', 48.845, -123.52, 7], ['Salt Spring Island', 48.92, -123.565, 6], ['Gabriola Island', 49.16, -123.79, 9], ['Pender Island', 48.785, -123.28, 8], ['Galiano Island', 48.88, -123.35, 4], ['Galiano Island', 48.925, -123.43, 5], ['Galiano Island', 48.98, -123.545, 6], ['Mayne Island', 48.845, -123.28, 5], ['Denman Island', 49.545, -124.805, 9], ['Hornby Island', 49.525, -124.66, 5], ['Bowen Island', 49.375, -123.375, 6]];
const tidy = (s) => String(s || '').replace(/[·<>{}"\\]/g, ' ').replace(/\s+/g, ' ').trim();
const towns = sized.filter((x) => x.population >= 1000 && x.featureCode !== 'PPLX').map((x) => ({ n: tidy(x.name), a: x.loc.coordinates[1], o: x.loc.coordinates[0], d: reach(x.population), c: x.country, g: x.adminCode }));
/* the newer list knows towns the older one missed, but also counts parts of cities as towns: those already inside a city are left out */
const grid = new Map(), cell = (a, o) => Math.floor(a) + '|' + Math.floor(o);
for (const t of towns) (grid.get(cell(t.a, t.o)) || grid.set(cell(t.a, t.o), []).get(cell(t.a, t.o))).push(t);
const around = (a, o) => { const L = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) L.push(...(grid.get((Math.floor(a) + i) + '|' + (Math.floor(o) + j)) || [])); return L; };
const all = new Set(sized.map((x) => x.country + '|' + x.name)); let added = 0;
for (const x of newer) {
  const a = +x.lat, o = +x.lng; if (all.has(x.country + '|' + x.name)) continue;
  if (around(a, o).some((t) => km(a, o, t.a, t.o) < Math.max(t.d, 1.5))) continue;
  const t = { n: tidy(x.name), a, o, d: 4, c: x.country, g: x.admin1 }; towns.push(t); (grid.get(cell(a, o)) || grid.set(cell(a, o), []).get(cell(a, o))).push(t); added++;
}
for (const [n, a, o, d] of ISLANDS) towns.push({ n, a, o, d, c: 'CA', g: '02' });
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
const sq = new Map(); for (const t of towns) { if (!t.n) continue; const k = Math.floor(t.a / 5) * 5 + '_' + Math.floor(t.o / 5) * 5; (sq.get(k) || sq.set(k, []).get(k)).push(t); }
let bytes = 0, most = 0; for (const [k, L] of sq) {
  const rs = [], ri = new Map(); L.sort((x, y) => x.n < y.n ? -1 : 1);
  const t = L.map((x) => { const c = country(x.c), g = tidy(REGION.get(x.c + '.' + x.g) || ''), key = g + '|' + c; if (!ri.has(key)) { ri.set(key, rs.length); rs.push([g === c ? '' : g, c]); } return [x.n, +x.a.toFixed(3), +x.o.toFixed(3), Math.round(x.d * 10), ri.get(key)]; });
  const s = JSON.stringify({ r: rs, t }); fs.writeFileSync(path.join(OUT, k + '.json'), s); bytes += s.length; most = Math.max(most, s.length);
}
fs.writeFileSync(path.join(OUT, 'README.txt'), 'The world\'s towns, in squares of five degrees, so that a phone can work out by itself which town a light is near.\nNames and places: GeoNames, https://www.geonames.org, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changed by Aurasense: only towns, joined from two editions, places rounded, and how far each town reaches added.\nMade by tools/make_towns.mjs. Each file: r = [region, country]; t = [name, latitude, longitude, reach in 100 metres, which region].\n');
console.log(towns.length + ' towns (' + added + ' from the newer list) in ' + sq.size + ' squares, ' + (bytes / 1e6).toFixed(1) + ' MB, the largest ' + Math.round(most / 1000) + ' KB');
