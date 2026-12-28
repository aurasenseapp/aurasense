/* FINDING A TOWN BY ITS NAME · Build 279 · 25 December 2026 · the founder with Claude
   Makes /towns/names: the same towns as /towns, sorted by the first letters of their names, so that a phone can find a town as its
   name is typed. Only those first letters are asked for, and only from Aurasense; what someone goes on to type never leaves the phone.
   Run it after tools/make_towns.mjs:  node tools/make_town_names.mjs */
import fs from 'node:fs'; import path from 'node:path';
const TOWNS = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'towns'), OUT = path.join(TOWNS, 'names');
export const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
const two = (k) => (k.replace(/ /g, '') + '__').slice(0, 2);
const by = new Map(); let n = 0;
for (const f of fs.readdirSync(TOWNS).filter((x) => x.endsWith('.json'))) {
  const { r, t } = JSON.parse(fs.readFileSync(path.join(TOWNS, f), 'utf8'));
  for (const x of t) { const k = plain(x[0]); if (!k) continue; const p = two(k); (by.get(p) || by.set(p, []).get(p)).push({ n: x[0], k, a: x[1], o: x[2], d: x[3], g: r[x[4]] }); n++; }
}
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT); let most = 0, bytes = 0;
for (const [p, L] of by) {
  L.sort((a, b) => b.d - a.d || (a.k < b.k ? -1 : 1)); const rs = [], ri = new Map();
  const t = L.map((x) => { const key = x.g.join('|'); if (!ri.has(key)) { ri.set(key, rs.length); rs.push(x.g); } return [x.n, x.a, x.o, x.d, ri.get(key)]; });
  const s = JSON.stringify({ r: rs, t }); fs.writeFileSync(path.join(OUT, p + '.json'), s); most = Math.max(most, s.length); bytes += s.length;
}
console.log(n + ' towns under ' + by.size + ' beginnings, ' + (bytes / 1e6).toFixed(1) + ' MB, the largest ' + Math.round(most / 1000) + ' KB');
