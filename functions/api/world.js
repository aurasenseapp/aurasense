/* ═══ THE LIVE WORLD · Build 228 · 4 December 2026 · Karl with Claude ══════════════════════════════
   Karl, 3 December: "Yes but not just disasters, we need world events. Not weekly. Up to the minute. World level."
   Karl, 4 December: "What a find. GDELT. We'll see these events on the map? … I still aim for faster breaking
   representation and influence."  And: "it would be nice to wake to the Live World."

   This small helper runs on Cloudflare, beside the site. It uses no AI and holds no key. Every fifteen minutes,
   at most, it reads four free, public sources and hands the map a short list of lights:
     · GDELT, which reads news reports worldwide and publishes what they describe every fifteen minutes;
     · the US Geological Survey (earthquakes, magnitude 4.5 and over, past day);
     · NASA's Earth Observatory events (wildfires, storms, volcanoes, floods still under way);
     · GDACS, the UN and European Commission's disaster alerts (orange and red alerts only).

   Honesty, by design:
     · every light carries who reported it, when, and a link to the original;
     · GDELT is read by machines, and machines misread: each such light says so, plainly;
     · nothing is invented, rewritten or summarised by AI here: the words are built only from what the sources say.

   Safety, by design:
     · the full list is given only to Aurasense's own pages; anyone may ask "?peek=1" for the counts alone;
     · every source has its own short time limit, so one slow source can never stall the rest;
     · every value is checked and cut to size before it leaves; links must be plain web links;
     · the page shows all of it as text only, so nothing from a feed can ever run as code.
   ═══════════════════════════════════════════════════════════════════════════════════════════════ */

const OWN = /^https:\/\/(?:www\.)?aurasense\.app$|^https:\/\/(?:[a-z0-9-]+\.)?aurasense\.pages\.dev$/i;
const SLOT_MS = 15 * 60 * 1000;      /* GDELT's own rhythm */
const WAIT_MS = 7000;                /* the longest any one source is waited for */
const MAX_ZIP = 4 * 1024 * 1024;     /* a fifteen-minute GDELT file is far smaller than this */
const MAX_GDELT = 48, PER_COUNTRY = 3, MAX_QUAKES = 14, MAX_EONET = 14, MAX_GDACS = 12;

const GDELT_LAST = 'http://data.gdeltproject.org/gdeltv2/lastupdate.txt';
const USGS = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';
const EONET = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=4&limit=80';
const GDACS = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/EVENTS4APP';

/* CAMEO root codes, in plain words: what the report describes, never more */
const ROOT = {
  '01': ['made a public statement', 'meeting'], '02': ['made an appeal', 'meeting'], '03': ['said it intends to cooperate', 'meeting'],
  '04': ['met or consulted', 'meeting'], '05': ['cooperated diplomatically', 'meeting'], '06': ['cooperated in practice', 'meeting'],
  '07': ['gave aid', 'meeting'], '08': ['gave way or eased off', 'meeting'], '09': ['opened an investigation', 'tension'],
  '10': ['made a demand', 'tension'], '11': ['criticised or blamed', 'tension'], '12': ['rejected', 'tension'],
  '13': ['made a threat', 'tension'], '14': ['protested', 'tension'], '15': ['showed military force', 'tension'],
  '16': ['cut ties or relations', 'tension'], '17': ['used coercion', 'tension'], '18': ['assaulted', 'tension'],
  '19': ['fought', 'tension'], '20': ['used mass violence', 'tension']
};

let memo = null;   /* this copy of the helper remembers its last answer for one slot */

const clip = (s, n) => { s = String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
const num = x => { const v = typeof x === 'number' ? x : parseFloat(x); return isFinite(v) ? v : NaN; };
const okLat = v => isFinite(v) && v >= -90 && v <= 90;
const okLng = v => isFinite(v) && v >= -180 && v <= 180;
const webLink = u => { try { const x = new URL(String(u || '')); return (x.protocol === 'https:' || x.protocol === 'http:') && x.href.length <= 600 ? x.href : ''; } catch (e) { return ''; } };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, '').slice(0, 60); } catch (e) { return ''; } };
const titleCase = s => String(s || '').toLowerCase().replace(/\b([a-z])/g, m => m.toUpperCase());

function headers(extra) {
  return Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Cross-Origin-Resource-Policy': 'same-origin'
  }, extra || {});
}
function reply(obj, status) { return new Response(JSON.stringify(obj), { status: status || 200, headers: headers() }); }
function ownSite(request) {
  const o = request.headers.get('Origin');
  if (o) return OWN.test(o);
  return request.headers.get('Sec-Fetch-Site') === 'same-origin';
}

async function get(url, kind) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), WAIT_MS);
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { 'User-Agent': 'Aurasense live world (aurasense.app)', 'Accept': kind === 'json' ? 'application/json' : '*/*' } });
    if (!r.ok) throw new Error('status ' + r.status);
    if (kind === 'json') return await r.json();
    if (kind === 'text') return await r.text();
    const b = await r.arrayBuffer();
    if (b.byteLength > MAX_ZIP) throw new Error('too large');
    return b;
  } finally { clearTimeout(t); }
}

/* ── a zip holding one file: found through its own index, opened with the platform's own inflater ── */
async function unzipFirst(buf) {
  const v = new DataView(buf), n = buf.byteLength;
  let e = -1;
  for (let i = n - 22; i >= Math.max(0, n - 22 - 65535); i--) { if (v.getUint32(i, true) === 0x06054b50) { e = i; break; } }
  if (e < 0) throw new Error('no zip index');
  const cd = v.getUint32(e + 16, true);
  if (cd + 46 > n || v.getUint32(cd, true) !== 0x02014b50) throw new Error('bad zip index');
  const method = v.getUint16(cd + 10, true), csize = v.getUint32(cd + 20, true), lho = v.getUint32(cd + 42, true);
  if (lho + 30 > n || v.getUint32(lho, true) !== 0x04034b50) throw new Error('bad zip entry');
  const start = lho + 30 + v.getUint16(lho + 26, true) + v.getUint16(lho + 28, true);
  if (start + csize > n) throw new Error('short zip');
  const part = new Uint8Array(buf, start, csize);
  if (method === 0) return new TextDecoder().decode(part);
  if (method !== 8) throw new Error('zip method ' + method);
  const stream = new Blob([part]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return await new Response(stream).text();
}

/* ── GDELT 2.0 events: 61 tab-separated columns per line ── */
function fromGdelt(csv, fileTime) {
  const seenUrl = new Set(), seenSpot = new Set(), perCountry = {}, out = [];
  const rows = [];
  /* one pass, no copies: only the twelve columns used are ever cut out of each line (kept light for Cloudflare's time limit) */
  const NEED = [0, 6, 16, 25, 28, 32, 33, 52, 53, 56, 57];
  const at = new Array(62);
  let ls = 0;
  while (ls < csv.length) {
    let le = csv.indexOf('\n', ls); if (le < 0) le = csv.length;
    at[0] = ls; let k = 1, p = ls;
    while (k < 61) { p = csv.indexOf('\t', p); if (p < 0 || p >= le) break; at[k++] = ++p; }
    if (k === 61) {
      at[61] = le + 1;
      const col = i => csv.slice(at[i], at[i + 1] - 1);
      if (csv.charCodeAt(at[25]) === 49 && at[26] - at[25] === 2) {   /* IsRootEvent is "1" */
        const lat = num(col(56)), lng = num(col(57));
        const root = ROOT[col(28)];
        if (root && okLat(lat) && okLng(lng) && !(lat === 0 && lng === 0)) {
          const c = []; NEED.forEach(i => { c[i] = col(i); });
          rows.push({ c, lat, lng, root, raw: csv.slice(at[60], le), arts: num(c[33]) || 0, srcs: num(c[32]) || 0 });
        }
      }
    }
    ls = le + 1;
  }
  rows.sort((a, b) => (b.srcs - a.srcs) || (b.arts - a.arts));
  for (const r of rows) {
    if (out.length >= MAX_GDELT) break;
    const c = r.c, cc = c[53] || '??';
    r.url = webLink(String(r.raw).trim());            /* checked only for those that may be shown */
    if (!r.url || seenUrl.has(r.url)) continue;
    const spot = Math.round(r.lat * 2) + ',' + Math.round(r.lng * 2) + ',' + c[28];
    if (seenSpot.has(spot)) continue;
    if ((perCountry[cc] || 0) >= PER_COUNTRY) continue;
    seenUrl.add(r.url); seenSpot.add(spot); perCountry[cc] = (perCountry[cc] || 0) + 1;
    const parts = String(c[52] || '').split(',').map(s => s.trim()).filter(Boolean);
    const where = clip(parts.length > 1 ? parts[0] + ', ' + parts[parts.length - 1] : (parts[0] || ''), 60);
    const a1 = clip(titleCase(c[6]), 40), a2 = clip(titleCase(c[16]), 40);
    const who = a1 && a2 ? a1 + ' → ' + a2 : (a1 || a2 || '');
    out.push({
      id: 'g' + clip(c[0], 16).replace(/[^0-9]/g, ''),
      lat: Math.round(r.lat * 1000) / 1000, lng: Math.round(r.lng * 1000) / 1000,
      kind: r.root[1], fam: r.root[1] === 'tension' ? 'conflict' : 'news',
      title: clip((where || 'Somewhere in the world') + ' — ' + r.root[0], 90),
      who: who, where: where, outlet: host(r.url), url: r.url,
      reports: Math.max(1, r.arts | 0), time: fileTime, src: 'GDELT', machine: true
    });
  }
  return out;
}
function gdeltTime(u) {
  const m = /\/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\.export\.CSV\.zip$/i.exec(u || '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : Date.now();
}
async function gdelt() {
  const last = await get(GDELT_LAST, 'text');
  const line = String(last).split('\n').find(l => /\.export\.CSV\.zip\s*$/i.test(l.trim()));
  const url = line ? line.trim().split(/\s+/).pop() : '';
  if (!/^https?:\/\/data\.gdeltproject\.org\/gdeltv2\/\d{14}\.export\.CSV\.zip$/i.test(url)) throw new Error('no export file');
  const csv = await unzipFirst(await get(url, 'buf'));
  return fromGdelt(csv, gdeltTime(url));
}

/* ── earthquakes ── */
function fromUsgs(j) {
  const f = (j && Array.isArray(j.features)) ? j.features : [];
  return f.map(x => {
    const p = x && x.properties || {}, g = x && x.geometry && x.geometry.coordinates || [];
    const lng = num(g[0]), lat = num(g[1]), mag = num(p.mag);
    if (!okLat(lat) || !okLng(lng) || !isFinite(mag)) return null;
    return { id: 'q' + clip(x.id, 24).replace(/[^a-z0-9]/gi, ''), lat, lng, kind: 'disaster', fam: 'env',
      title: clip('Earthquake, magnitude ' + mag.toFixed(1) + (p.place ? ' — ' + p.place : ''), 90),
      who: '', where: clip(p.place, 60), outlet: 'US Geological Survey', url: webLink(p.url), reports: 1,
      time: isFinite(num(p.time)) ? num(p.time) : Date.now(), src: 'USGS', machine: false, mag };
  }).filter(Boolean).sort((a, b) => b.mag - a.mag).slice(0, MAX_QUAKES).map(x => { delete x.mag; return x; });
}

/* ── NASA: events still under way ── */
const EONET_SKIP = /sea and lake ice|snow/i;
function fromEonet(j) {
  const ev = (j && Array.isArray(j.events)) ? j.events : [];
  const out = [];
  for (const e of ev) {
    const cat = e && Array.isArray(e.categories) && e.categories[0] ? String(e.categories[0].title || '') : '';
    if (!cat || EONET_SKIP.test(cat)) continue;
    const geo = Array.isArray(e.geometry) ? e.geometry[e.geometry.length - 1] : null;
    const co = geo && Array.isArray(geo.coordinates) ? geo.coordinates : [];
    if (Array.isArray(co[0])) continue;                    /* an area, not a point: left for later */
    const lng = num(co[0]), lat = num(co[1]);
    if (!okLat(lat) || !okLng(lng)) continue;
    const src = Array.isArray(e.sources) && e.sources[0] ? webLink(e.sources[0].url) : '';
    out.push({ id: 'n' + clip(e.id, 24).replace(/[^a-z0-9_]/gi, ''), lat, lng, kind: 'disaster', fam: 'env',
      title: clip(e.title, 90), who: '', where: '', outlet: 'NASA Earth Observatory' + (src ? ' (via ' + host(src) + ')' : ''),
      url: src || webLink(e.link), reports: 1, time: geo && Date.parse(geo.date) || Date.now(), src: 'NASA', machine: false });
  }
  out.sort((a, b) => b.time - a.time);
  return out.slice(0, MAX_EONET);
}

/* ── GDACS: orange and red alerts ── */
const GDACS_KIND = { EQ: 'Earthquake', TC: 'Tropical cyclone', FL: 'Flood', VO: 'Volcano', DR: 'Drought', WF: 'Wildfire', TS: 'Tsunami' };
function fromGdacs(j) {
  const f = (j && Array.isArray(j.features)) ? j.features : [];
  const out = [];
  for (const x of f) {
    const p = x && x.properties || {}, g = x && x.geometry || {};
    const lvl = String(p.alertlevel || '');
    if (!/^(orange|red)$/i.test(lvl)) continue;
    const co = g.type === 'Point' && Array.isArray(g.coordinates) ? g.coordinates : null; if (!co) continue;
    const lng = num(co[0]), lat = num(co[1]); if (!okLat(lat) || !okLng(lng)) continue;
    const kind = GDACS_KIND[String(p.eventtype || '').toUpperCase()] || 'Disaster';
    const name = clip(p.name || p.eventname || '', 50);
    const url = webLink(p.url && (p.url.report || p.url.details)) || 'https://www.gdacs.org/';
    out.push({ id: 'a' + clip(String(p.eventtype || '') + (p.eventid || '') + '_' + (p.episodeid || ''), 30).replace(/[^a-z0-9_]/gi, ''),
      lat, lng, kind: 'disaster', fam: 'env',
      title: clip((name && name.toLowerCase().indexOf(kind.toLowerCase()) >= 0 ? name : kind + (name ? ' \u2014 ' + name : '')) + (p.country ? ' (' + clip(p.country, 40) + ')' : ''), 90),
      who: '', where: clip(p.country, 60), outlet: 'GDACS · ' + (lvl.toLowerCase() === 'red' ? 'red' : 'orange') + ' alert', url, reports: 1,
      time: Date.parse(p.todate || p.fromdate || '') || Date.now(), src: 'GDACS', machine: false });
  }
  return out.slice(0, MAX_GDACS);
}

async function gather() {
  const jobs = [
    ['GDELT', () => gdelt()],
    ['USGS', async () => fromUsgs(await get(USGS, 'json'))],
    ['NASA', async () => fromEonet(await get(EONET, 'json'))],
    ['GDACS', async () => fromGdacs(await get(GDACS, 'json'))]
  ];
  const done = await Promise.allSettled(jobs.map(j => j[1]()));
  const items = [], counts = {}, missing = [];
  done.forEach((d, i) => {
    const name = jobs[i][0];
    if (d.status === 'fulfilled' && Array.isArray(d.value)) { counts[name] = d.value.length; items.push(...d.value); }
    else { counts[name] = 0; missing.push(name); }
  });
  const seen = new Set();
  const clean = items.filter(x => x && x.id && !seen.has(x.id) && seen.add(x.id));
  return { at: Date.now(), counts, missing, items: clean };
}

export async function onRequest(context) {
  const { request } = context;
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: headers({ Allow: 'GET' }) });
  const url = new URL(request.url);
  const peek = url.searchParams.has('peek');
  if (!peek && !ownSite(request)) return reply({ ok: false, code: 'elsewhere' }, 403);

  const slot = Math.floor(Date.now() / SLOT_MS);
  let data = memo && memo.slot === slot ? memo.data : null;
  const cache = (typeof caches !== 'undefined' && caches.default) ? caches.default : null;
  const key = new Request('https://aurasense.app/__live-world/' + slot);
  if (!data && cache) { try { const hit = await cache.match(key); if (hit) data = await hit.json(); } catch (e) {} }
  if (!data) {
    data = await gather();
    if (data.items.length) {
      memo = { slot, data };
      if (cache) { try { context.waitUntil(cache.put(key, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=900' } }))); } catch (e) {} }
    }
  }
  if (peek) return reply({ ok: true, at: data.at, counts: data.counts, missing: data.missing, total: data.items.length }, 200);
  return reply({ ok: true, at: data.at, counts: data.counts, missing: data.missing, items: data.items }, 200);
}
