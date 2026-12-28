/* ═══ THE LIVE WORLD · Build 228 · 4 December 2026 · the founder with Claude ══════════════════════════════
   The founder, 3 December: "Yes but not just disasters, we need world events. Not weekly. Up to the minute. World level."
   The founder, 4 December: "What a find. GDELT. We'll see these events on the map? … I still aim for faster breaking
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

   Build 229 · the founder, 4 Dec: "We just need the event and link… get right to the headline and short summary."
   Each news light now carries the report's own headline and its own short summary, exactly as the publisher offers
   them for link previews (the same two lines any shared link shows). A report whose headline cannot be read is left out.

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
/* 34 report pages + 6 feeds stays under Cloudflare's 50 outside calls per visit, with room for redirects */
const MAX_CAND = 34, MAX_GDELT = 30, PER_COUNTRY = 3, MAX_QUAKES = 14, MAX_EONET = 14, MAX_GDACS = 12;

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

/* Build 235 · only true events. The founder, 5 Dec 2026: "The events inside aren't always events… They don't make sense as an accord."
   A light on the world map must be something with public sides: governments, groups, agreements, conflicts, disasters.
   Travel pieces, lists, entertainment, press-release titles and private family tragedies are left out. A family's grief
   is not ours to turn into a public Accord. */
const PUBLIC_TYPE = new Set(['GOV', 'MIL', 'LEG', 'JUD', 'OPP', 'REB', 'INS', 'SEP', 'UAF', 'PKO', 'IGO', 'NGO', 'UNO', 'HRI', 'REF', 'LAB', 'ENV', 'IRC', 'AMN', 'SPY', 'MOD', 'RAD', 'COP']);
const WEAK_ROOT = new Set(['01', '02', '03', '04', '05']);   /* statements, appeals, intentions, consultations: where features hide */
/* Build 236 · the founder: "Add AI to that." News about AI counts as a world event: the companies, the systems, the rules,
   the incidents. Found by words in the web address (at the first pass) and in the headline (at the second). */
const AI_PATH = /(?:^|[\/\-_.])(?:ai|artificial-intelligence|chatgpt|openai|anthropic|claude|gemini|deepmind|llms?|chatbots?|machine-learning|superintelligence|agi|deepfakes?|robots?|robotics)(?:[\/\-_.]|$)/i;
const AI_WORDS = /\b(?:AI|A\.I\.|artificial intelligence|chatbots?|ChatGPT|OpenAI|Anthropic|Claude|Gemini|DeepMind|superintelligence|AGI|deepfakes?|robots?|algorithms?|data cent(?:re|er)s?|large language models?)\b/;
const aboutAI = (url, title) => { try { if (AI_PATH.test(new URL(url).pathname)) return true; } catch (e) {} return AI_WORDS.test(String(title || '')); };
const publicActor = (code, cty, type) => !!(type && PUBLIC_TYPE.has(type)) || !!(code && cty && code === cty);
const NOT_NEWS_PATH = /\/(?:travel|traveller|travellers|lifestyle|life-style|food|drink|recipes?|entertainment|culture|arts|music|movies?|films?|tv|television|celebrity|celebrities|showbiz|fashion|style|beauty|wellness|sport|sports|football|soccer|cricket|rugby|golf|tennis|motoring|autos?|cars|shopping|deals|reviews?|books|gaming|horoscopes?|puzzles|obituaries|weddings|dating|parenting|pets|gardening|press-?releases?|sponsored|partner-content|advertorial|brand-?studio|real-?estate|property)(?:\/|$)/i;
const PUBLIC_WORDS = /\b(?:police|army|military|troops|soldiers?|war|wars|airstrikes?|strikes?|missiles?|drones?|bomb\w*|shell(?:ing|ed)|militants?|rebels?|ceasefire|government|minister|ministry|president|prime minister|parliament|senate|congress|court|judge|protest\w*|riot\w*|elections?|vote|sanctions?|refugees?|united nations|nato|summit|treaty|talks|tariffs?|border)\b/i;
const PRIVATE_TALE = /\b(?:man|woman|men|women|boy|girl|teen\w*|toddler|baby|child|children|kid|mom|mum|dad|mother|father|son|daughter|grand(?:mother|father|ma|pa)|couple|family|wife|husband|brother|sister|student|driver|pedestrian|hiker|neighbou?r)\b[^.]{0,70}\b(?:killed|dies|died|dead|death|found|charged|arrested|sentenced|jailed|missing|injured|hurt|stabbed|shot|mauled|attacked|drowned|crash\w*)\b/i;
const FEATURE = /\b\d{1,3}\s+(?:\w+\s+){0,3}(?:things|places|ways|reasons|marvels|sites|spots|tips|ideas|destinations|beaches|hotels|restaurants|books|films|movies|songs|albums|recipes|wonders)\b|\bmust[- ](?:see|visit|try|read|watch|do)\b|\bin your lifetime\b|\bbucket list\b|\bthings to do\b|\bwhere to (?:eat|stay|go)\b|\btravel guide\b|\bhoroscope|\brecipes?\b|\bcrossword\b|\bwordle\b|\breview:|\bbest (?:buys?|deals?)\b|\bhow to\b/i;
const LEISURE = /\b(?:lodge|resort|cruise|getaway|holidays?|vacations?|itinerary|eurovision|album|concert|festival|box office|premiere|red carpet|celebrity|charm of)\b/i;
function notAnEvent(title) {
  const t = String(title || '');
  if (t.split(/\s+/).filter(Boolean).length < 5) return 'too short to be a headline';
  if (FEATURE.test(t)) return 'a feature, not an event';
  if (!PUBLIC_WORDS.test(t) && !AI_WORDS.test(t) && (PRIVATE_TALE.test(t) || LEISURE.test(t))) return 'a private or leisure story';
  return '';
}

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
  const NEED = [0, 5, 6, 7, 12, 15, 16, 17, 22, 25, 28, 32, 33, 52, 53, 56, 57];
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
          const raw = csv.slice(at[60], le);
          const pub = publicActor(c[5], c[7], c[12]) || publicActor(c[15], c[17], c[22]) || AI_PATH.test(raw);   /* AI news counts */
          if (pub || !WEAK_ROOT.has(c[28]))   /* a statement or a meeting between no public actors is rarely an event */
            rows.push({ c, lat, lng, root, pub: pub ? 1 : 0, raw, arts: num(c[33]) || 0, srcs: num(c[32]) || 0 });
        }
      }
    }
    ls = le + 1;
  }
  rows.sort((a, b) => (b.pub - a.pub) || (b.srcs - a.srcs) || (b.arts - a.arts));
  for (const r of rows) {
    if (out.length >= MAX_CAND) break;
    const c = r.c, cc = c[53] || '??';
    r.url = webLink(String(r.raw).trim());            /* checked only for those that may be shown */
    if (!r.url || seenUrl.has(r.url)) continue;
    try { if (NOT_NEWS_PATH.test(new URL(r.url).pathname)) continue; } catch (e) { continue; }   /* travel, music, sport… pages */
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

/* ── a report's own headline and short summary, from the top of its page only (as any link preview reads it) ── */
const HEAD_BYTES = 64 * 1024, HEAD_WAIT = 4500;
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '\u2019', lsquo: '\u2018', ldquo: '\u201c', rdquo: '\u201d', mdash: '\u2014', ndash: '\u2013', hellip: '\u2026' };
function unent(t) {
  return String(t || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 31 && n < 0x110000 && !(n >= 0xd800 && n < 0xe000) ? String.fromCodePoint(n) : ' '; }
    return ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : m;
  }).replace(/<[^>]*>/g, ' ');
}
function metaOf(html, name) {
  const A = '(?:[^>"\']|"[^"]*"|\'[^\']*\')*';   /* a quoted value may hold ">" */
  const re = new RegExp('<meta\\b' + A + '?(?:property|name)\\s*=\\s*["\']' + name.replace(/:/g, '\\:') + '["\']' + A + '>', 'i');
  const tag = re.exec(html); if (!tag) return '';
  const c = /\bcontent\s*=\s*(["'])([\s\S]*?)\1/i.exec(tag[0]);
  return c ? unent(c[2]) : '';
}
function trimSite(t) {
  const m = /^(.{20,}?)\s+(?:\||\uff5c|\u2502|\u00a6|\u2223|-|\u2013|\u2014|\u2022|\u00b7)\s+([^|\uff5c\u2502\u00a6\u2223\u2013\u2014\u2022\u00b7]{2,40})$/.exec(t);
  return m && /^[A-Z0-9]/.test(m[2].trim()) && m[2].trim().split(/\s+/).length <= 4 ? m[1] : t;   /* " | Exclaim!", " │ Le Monde" */
}
async function headOf(url) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), HEAD_WAIT);
  try {
    const r = await fetch(url, { signal: ac.signal, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AurasenseLiveWorld/1.0; +https://aurasense.app)', 'Accept': 'text/html' } });
    if (!r.ok || !r.body || !/html/i.test(r.headers.get('Content-Type') || '')) { try { r.body && r.body.cancel(); } catch (e) {} return null; }
    const rd = r.body.getReader(), parts = []; let got = 0;
    while (got < HEAD_BYTES) { const x = await rd.read(); if (x.done) break; parts.push(x.value); got += x.value.length; }
    try { rd.cancel(); } catch (e) {}
    const all = new Uint8Array(Math.min(got, HEAD_BYTES)); let o = 0;
    for (const p of parts) { const n = Math.min(p.length, all.length - o); if (n <= 0) break; all.set(p.subarray(0, n), o); o += n; }
    const html = new TextDecoder().decode(all);
    let title = metaOf(html, 'og:title') || metaOf(html, 'twitter:title');
    if (!title) { const m = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html); title = m ? unent(m[1]) : ''; }
    title = trimSite(clip(title, 140));
    const sum = clip(metaOf(html, 'og:description') || metaOf(html, 'description') || metaOf(html, 'twitter:description'), 240);
    if (title.length < 12 || /\ufffd/.test(title) || /^(just a moment|access denied|attention required|404|page not found|subscribe)/i.test(title)) return null;
    const site = clip(metaOf(html, 'og:site_name') || metaOf(html, 'application-name'), 80).toLowerCase();
    if (site && title.toLowerCase() === site) return null;   /* the site's own name, not a headline */
    return { title: clip(title, 110), sum: /\ufffd/.test(sum) || sum === title ? '' : sum };
  } catch (e) { return null; } finally { clearTimeout(t); }
}
async function withHeadlines(list) {
  const heads = await Promise.all(list.map(x => headOf(x.url)));
  const seen = new Set(), out = [];
  list.forEach((x, i) => {
    const h = heads[i]; if (!h || out.length >= MAX_GDELT) return;
    if (notAnEvent(h.title)) return;
    const k = h.title.toLowerCase(); if (seen.has(k)) return; seen.add(k);
    x.title = h.title; x.summary = h.sum; if (aboutAI(x.url, h.title)) x.ai = true; out.push(x);
  });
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
  return withHeadlines(fromGdelt(csv, gdeltTime(url)));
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
  const key = new Request('https://aurasense.app/__live-world-236/' + slot);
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
