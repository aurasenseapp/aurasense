/* LOOK AROUND A HOME · Build 279 · 25 December 2026 · the founder with Claude
   Build 284, the day after, from the founder's "I put the address into the search box and nothing happens": a button to press, any address in any shape,
   and the light goes all the way to the door where the map knows it.
   Build 283, the same day: two towns with one name are never guessed between, a whole address can be pasted, and a blank map is never called quiet.
   Choose any home on Earth, and see what might be heard, seen and smelled from it: how near, and which way.
   · No address is ever sent anywhere. A town is found in Aurasense's own list, a street is found on the phone itself, and the
     phone asks only for map squares, as any map does. The looking is done here, by map-squares.js.
   · Nothing is kept, unless the person takes what it found to their own checklist, which stays on their phone (kept.js).
   · Every word from the map is placed as plain text, never as part of the page. */
(function () {
'use strict';
var A = window.AS_AROUND, K = window.AS_KEPT; if (!A) return;
var $ = function (id) { return document.getElementById(id); };
function make(tag, cls, words) { var e = document.createElement(tag); if (cls) e.className = cls; if (words != null) e.textContent = String(words); return e; }
function empty(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
document.documentElement.classList.add('on');
var STILL = matchMedia('(prefers-reduced-motion:reduce)'), MILES = /-(US|LR|MM)$/i.test(navigator.language || ''), DPR = Math.min(2, window.devicePixelRatio || 1);
var spot = null, town = null, view = null, seen = null, turn = 0;

/* ── words for how far ── */
function far(m) {
  if (MILES) { var ft = m * 3.28084, mi = m / 1609.344; return ft < 60 ? 'a few steps' : ft < 1150 ? Math.round(ft / 50) * 50 + ' feet' : mi < 0.29 ? 'a quarter of a mile' : mi < 0.42 ? 'a third of a mile' : mi < 0.59 ? 'half a mile' : mi < 0.71 ? 'two thirds of a mile' : mi < 0.88 ? 'three quarters of a mile' : mi < 1.05 ? 'a mile' : (mi < 10 ? Math.round(mi * 10) / 10 : Math.round(mi)) + ' miles'; }
  return m < 20 ? 'a few steps' : m < 100 ? Math.round(m / 10) * 10 + ' m' : m < 975 ? Math.round(m / 50) * 50 + ' m' : m < 9950 ? (Math.round(m / 100) / 10) + ' km' : Math.round(m / 1000) + ' km';
}
function where(g) { return g.d < 1 ? 'right here' : far(g.d) + ' to the ' + A.way(g.x, g.y); }
function plain(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim(); }

/* ── the map's squares ── */
var SRC = 'https://tiles.openfreemap.org/', shape = null, kept = new Map();
function get(url, as, tries, anew) {
  var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 20000);
  return fetch(url, { signal: stop.signal, credentials: 'omit', cache: anew ? 'reload' : 'default' }).then(function (r) { if (r.status === 404 || r.status === 204) return as === 'json' ? null : new ArrayBuffer(0); if (!r.ok) throw new Error('not reached'); return as === 'json' ? r.json() : r.arrayBuffer(); })
    .then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); if (tries) return new Promise(function (ok) { setTimeout(ok, tries > 1 ? 700 : 1800); }).then(function () { return get(url, as, tries - 1, anew); }); throw e; });
}
function address(anew) { if (anew) { shape = null; kept.clear(); } if (!shape) { shape = get(SRC + 'planet', 'json', 2, anew).then(function (j) { var u = j && j.tiles && j.tiles[0]; if (!/^https:\/\/tiles\.openfreemap\.org\/[\w\/.{}-]+$/.test(String(u))) throw new Error('not reached'); return u; }); shape.catch(function () { shape = null; }); } return shape; }
function square(s) {
  var k = s.z + '/' + s.x + '/' + s.y, c = kept.get(k); if (c) return c.p;
  c = { L: null }; c.p = address().then(function (u) { return get(u.replace('{z}', s.z).replace('{x}', s.x).replace('{y}', s.y), 'bytes', 2); }).then(function (b) { c.L = b.byteLength ? A.read(b, A.WANT) : {}; return c.L; });
  c.p.catch(function () { kept.delete(k); }); kept.set(k, c); if (kept.size > 160) kept.delete(kept.keys().next().value); return c.p;
}
function all(list) { return Promise.all(list.map(function (s) { return square(s).then(function (L) { return { sq: s, layers: L }; }); })); }

/* ── 1 · finding the town ── */
var q = $('q'), opts = $('opts'), names = {}, ask = 0;
function say(id, words) { $(id).textContent = words || ''; }
function beginnings(k) { var two = (k.replace(/ /g, '') + '__').slice(0, 2); if (!names[two]) { names[two] = get('/towns/names/' + two + '.json', 'json', 1).then(function (j) { return j || { r: [], t: [] }; }); names[two].catch(function () { delete names[two]; }); } return names[two]; }
/* a spot copied from another map, such as 51.23, -114.56 or a map link that holds it */
function numbers(s) { var m = /(-?\d{1,2}\.\d{2,})\s*(?:,|%2C)\s*(-?\d{1,3}\.\d{2,})/i.exec(s); if (!m) return null; var a = +m[1], o = +m[2]; return Math.abs(a) <= 85 && Math.abs(o) <= 180 ? { lat: a, lng: o } : null; }
/* Two towns can share a name (Cochrane is in Alberta, and in Chile). The phone's own clock says roughly where it is, so the nearer is listed first; nothing is sent. */
var clock = null;
function home() { if (!clock) clock = get('/towns/zones.json', 'json', 1).then(function (j) { var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {} return (j && j[z]) || null; }).catch(function () { clock = null; return null; }); return clock; }
function weigh(t, at) { if (!at) return t[3] * t[3]; var r = Math.PI / 180, a = Math.sin((t[1] - at[0]) * r / 2), b = Math.sin((t[2] - at[1]) * r / 2); return t[3] * t[3] / (300 + 12742 * Math.asin(Math.min(1, Math.sqrt(a * a + Math.cos(t[1] * r) * Math.cos(at[0] * r) * b * b)))); }
var REGION = {}; 'ab alberta|bc british columbia|sk saskatchewan|mb manitoba|on ontario|qc quebec|pq quebec|nb new brunswick|ns nova scotia|pe prince edward island|pei prince edward island|nl newfoundland|yt yukon|nt northwest territories|nu nunavut|al alabama|ak alaska|az arizona|ar arkansas|ca california|co colorado|ct connecticut|de delaware|fl florida|ga georgia|hi hawaii|id idaho|il illinois|in indiana|ia iowa|ks kansas|ky kentucky|la louisiana|me maine|md maryland|ma massachusetts|mi michigan|mn minnesota|ms mississippi|mo missouri|mt montana|ne nebraska|nv nevada|nh new hampshire|nj new jersey|nm new mexico|ny new york|nc north carolina|nd north dakota|oh ohio|ok oklahoma|or oregon|pa pennsylvania|ri rhode island|sc south carolina|sd south dakota|tn tennessee|tx texas|ut utah|vt vermont|va virginia|wa washington|dc district of columbia|wv west virginia|wi wisconsin|wy wyoming|uk united kingdom|gb united kingdom|usa united states|us united states|nsw new south wales|vic victoria|qld queensland|tas tasmania'.split('|').forEach(function (x) { var i = x.indexOf(' '); REGION[x.slice(0, i)] = x.slice(i + 1); });
/* An address comes in many shapes: with commas or without, with a postal code, a flat, a country. The town is the longest name in it that our own list
   knows and that the words after it agree with; the street is what comes before. Every word is weighed here, on the phone. */
var POST = [[/\b[a-z]\d[a-z][ -]?\d[a-z]\d\b/ig, 'canada'], [/\b[a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2}\b/ig, 'united kingdom'], [/\b(\d{5})(-\d{4})?(?=\s*(,?\s*(usa|us|united states[a-z ]*))?\s*$)/ig, '']];
var KINDS = ' street road avenue drive lane boulevard court crescent place way hill park square close terrace gardens grove row green mews trail circle heights bay gate point view rise walk parade highway range north south east west upper lower old new the county rural unit suite flat apartment floor ';
function tokens(v) {
  var land = '', parts, T = []; v = ' ' + v.replace(/[\n;|]+/g, ', ') + ' '; POST.forEach(function (r) { v = v.replace(r[0], function (all) { if (r[1]) land = r[1]; return ' '; }); });
  parts = v.split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^(unit|suite|ste|apt|apartment|flat|floor|#)\s*[\w-]+$/i.test(x) && !/^#/.test(x); }).slice(0, 8);
  parts = parts.map(function (p, i) { return i ? p.replace(/^([a-z]{1,2}-)?\d{4,6}\s+(?=[^\d\s])/i, '') : p; });   /* in much of the world the postal code comes before the town */
  parts.forEach(function (p, i) { p.split(/\s+/).forEach(function (raw, n) { var w = plain(raw); if (w) T.push({ w: w, raw: raw, i: i, n: n, lead: /^\d/.test(p) }); }); }); T = T.slice(0, 24); T.land = land; T.parts = parts; return T;
}
function agrees(j, t, words) {
  var r = ' ' + plain((j.r[t[4]] || []).join(' ')), i = 0, n, g; words = words.filter(function (w) { return !/\d/.test(w); });
  while (i < words.length) { for (n = Math.min(3, words.length - i); n > 0; n--) { g = words.slice(i, i + n).join(' '); if (r.indexOf(' ' + g) >= 0 || (REGION[g] && r.indexOf(' ' + REGION[g]) >= 0)) break; } if (!n) return false; i += n; } return true;
}
function readings(v) {
  var T = tokens(v), out = [], bare = T.parts.length === 1 && !T.some(function (t) { return t.lead; }), all = Object.keys(REGION).map(function (x) { return REGION[x]; });
  if (bare && T.length) out.push({ k: T.map(function (t) { return t.w; }).join(' '), after: [], road: '', first: true, rank: 0 });
  for (var e = T.length; e > 0; e--) for (var n = Math.min(4, e); n > 0; n--) {
    var s = e - n, G = T.slice(s, e); if (G[0].i !== G[n - 1].i || G.some(function (t) { return /\d/.test(t.w); }) || (G[0].lead && G[0].n < 2)) continue;
    var name = G.map(function (t) { return t.w; }).join(' '); if (name.replace(/ /g, '').length < 2 || (n === 1 && s > 0 && KINDS.indexOf(' ' + name + ' ') >= 0)) continue;
    var after = T.slice(e).map(function (t) { return t.w; }), before = T.slice(0, s), at = before.length ? before.filter(function (t) { return t.lead; })[0] || before[0] : null, whole = G[0].n === 0 && (!T[e] || T[e].i !== G[0].i), known = s > 0 && (REGION[name] || all.indexOf(name) >= 0 || name === 'canada');
    out.push({ k: name, after: after.concat(T.land && after.indexOf('canada') < 0 ? T.land.split(' ') : []), road: at ? before.filter(function (t) { return t.i === at.i; }).map(function (t) { return t.raw; }).join(' ').replace(/^\w+\s*-\s*(?=\d)/, '') : '', first: s === 0 && whole && !G[0].lead, rank: known ? (after.length ? 1.5 : 3) : after.length ? 1 : 2, loose: whole && !known });
  }
  out.sort(function (a, b) { return a.rank - b.rank; }); return out.slice(0, 70);
}
function found(o, loose) {
  return beginnings(o.k).then(function (j) {
    var hit = j.t.filter(function (t) { var p = plain(t[0]); return p === o.k || p === o.k + ' city' || p === o.k + ' d c' || (o.first && p.indexOf(o.k) === 0); }), fit = o.after.length ? hit.filter(function (t) { return agrees(j, t, o.after); }) : hit;
    return { j: j, hit: fit.length || !loose ? fit : hit };
  });
}
var held = '';   /* a street whose town isn't known yet is kept until it is */
function same(t, k) { var p = plain(t[0]); return p === k || p === k + ' city' || p === k + ' d c'; }
function typed(pick) {
  var v = q.value, n = numbers(v), me = ++ask; say('qsay');
  if (n) { empty(opts); opts.appendChild(option('That exact spot', 'From the numbers you gave', function () { town = null; empty(opts); q.blur(); go(n, 16.2, true, true); })); if (pick) opts.querySelector('button').click(); return; }
  if (plain(v).replace(/ /g, '').length < 2) { empty(opts); if (pick) say('qsay', 'Type or paste an address here first, or the name of a town.'); return; }
  if (pick) say('qsay', 'Finding it, on your phone…');
  var L = readings(v), loose = L.filter(function (o) { return o.loose && o.after.length; });
  function next(A, i, easy) { return i >= A.length ? Promise.resolve(null) : found(A[i], easy).then(function (f) { if (me !== ask) return null; if (f.hit.length) { f.o = A[i]; return f; } return next(A, i + 1, easy); }); }
  Promise.all([next(L, 0, false).then(function (f) { return f || next(loose, 0, true); }), home()]).then(function (two) {
    if (me !== ask) return; var f = two[0], at = two[1], T = tokens(v); empty(opts); say('qsay');
    if (!f) {
      var street1 = T.filter(function (t) { return t.lead; }), i0 = street1.length ? street1[0].i : -1; if (pick) held = street1.filter(function (t) { return t.i === i0; }).map(function (t) { return t.raw; }).join(' ');
      if (held && pick) { q.value = ''; return say('qsay', 'Nearly there. Which town is ' + held + ' in, or nearest to? Type that here. Your street is remembered.'); }
      return say('qsay', street1.length ? 'Add its town after the street.' : 'No town by that name in our list, which begins at about a thousand people. Try the nearest larger one, then move the map.');
    }
    var o = f.o, twins = f.hit.filter(function (t) { return same(t, o.k); }), road = o.road || held;
    f.hit.sort(function (a, b) { return same(b, o.k) - same(a, o.k) || weigh(b, at) - weigh(a, at); });
    f.hit.slice(0, 7).forEach(function (t) { var g = (f.j.r[t[4]] || []).filter(Boolean).join(', '); opts.appendChild(option(t[0], g, function () { held = ''; q.blur(); town = { name: t[0], region: g, lat: t[1], lng: t[2], reach: t[3] * 100 }; q.value = t[0] + (g ? ', ' + g : ''); say('qsay'); empty(opts); street.value = road; empty($('ways')); say('ssay'); note = ''; $('streets').hidden = false; go({ lat: t[1], lng: t[2] }, 14.6, false, true, !!road); if (road) way(true); })); });
    if (pick === true && twins.length === 1) { opts.querySelector('button').click(); return; }
    if (pick === true) q.blur();
    if (twins.length > 1) say('qsay', (twins.length > 7 ? 'Many' : ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][twins.length - 2]) + ' towns have that name. Which one is it?' + (twins.length > 7 ? ' You can add its region after a comma.' : ''));
    else if (pick === true) say('qsay', 'Is it this one? Touch it.');
  }, function () { if (me === ask) say('qsay', away('The list of towns')); });
}
function away(what) { return navigator.onLine === false ? 'Your phone seems to be offline just now. Please try again when it’s back.' : what + ' can’t be reached just now. Please try again in a moment.'; }
function option(a, b, go) { var e = make('button', 'opt'); e.type = 'button'; e.appendChild(make('strong', '', a)); if (b) e.appendChild(make('span', '', b)); e.addEventListener('click', go); return e; }
var wait = 0; q.addEventListener('input', function () { clearTimeout(wait); wait = setTimeout(function () { typed(); }, 120); });
$('find').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(wait); typed(true); });
/* a pasted address goes straight there; one on several lines keeps its lines apart */
q.addEventListener('paste', function (e) {
  var t = ''; try { t = e.clipboardData.getData('text') || ''; } catch (x) {} if (/\S\s*[\r\n]+\s*\S/.test(t)) { e.preventDefault(); q.value = t.trim().replace(/\s*[\r\n]+\s*/g, ', ').slice(0, 300); }
  setTimeout(function () { clearTimeout(wait); typed(/\d/.test(q.value) && q.value.trim().split(/\s+/).length > 2); }, 0);
});
$('here').addEventListener('click', function () {
  if (!navigator.geolocation) return say('qsay', 'This browser can’t tell where it is. Type a town instead.');
  var again = false; say('qsay', 'Asking your phone where it is…');
  function got(p) { say('qsay'); town = null; $('streets').hidden = true; empty(opts); q.value = ''; go({ lat: p.coords.latitude, lng: p.coords.longitude }, 16.2, true); }
  function not(e) {   /* indoors, the exact way can take too long: so ask once more, the quicker way */
    if (e && e.code !== 1 && !again) { again = true; say('qsay', 'Still asking your phone…'); navigator.geolocation.getCurrentPosition(got, not, { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 }); return; }
    say('qsay', e && e.code === 1 ? 'Your phone is keeping where it is to itself. Type a town instead, or let this website ask, in your phone’s location settings.' : 'Your phone couldn’t tell where it is just now. Type a town instead.');
  }
  navigator.geolocation.getCurrentPosition(got, not, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
});

/* ── 2 · finding the street, on the phone itself ── */
var street = $('street'), wait2 = 0, sought = {}, NAMES = { transportation_name: 1, housenumber: 1 };
/* The names of small streets are only in the finest squares (found on 26 December: a home on a small street could never be found). So they are looked through
   from the middle of town outward, a few at a time, stopping as soon as the street is there. Then bigger roads, further out. */
function light(s) { return address().then(function (u) { return get(u.replace('{z}', s.z).replace('{x}', s.x).replace('{y}', s.y), 'bytes', 2); }).then(function (b) { return { sq: s, layers: b.byteLength ? A.read(b, NAMES) : {} }; }); }
function streetsOf(t) {
  var k = t.lat + ',' + t.lng; if (!sought[k]) { var n = 16384, X = A.mx(t.lng) * n, Y = A.my(t.lat) * n, L = A.squares(t.lat, t.lng, 26000, 14); L.forEach(function (s) { s.dx = s.ox + 0.5 - X; s.dy = s.y + 0.5 - Y; }); L.sort(function (a, b) { return a.dx * a.dx + a.dy * a.dy - b.dx * b.dx - b.dy * b.dy; }); sought[k] = { t: t, by: {}, left: L, n: 0, far: false, chain: Promise.resolve() }; }
  return sought[k];
}
function gather(st, S) {
  var lat = st.t.lat, lng = st.t.lng, by = st.by;
  S.forEach(function (s) { (s.layers.transportation_name || []).forEach(function (f) {
    if (f.t !== 2 || !f.p.name || f.p.class === 'path') return; var a = A.nearest(f, A.toMetres(s.sq, lat, lng, f.e)), n = f.p.name, P = f.g[0], i = 2 * Math.floor(P.length / 4), N = Math.pow(2, s.sq.z), o = by[n] || (by[n] = { n: n, d: Infinity, at: {} });
    if (s.sq.z === 14) o.at[s.sq.ox + '/' + s.sq.y] = s.sq; else f.g.forEach(function (Q) { for (var c = 0; c < Q.length; c += 2) { var ox = Math.floor((s.sq.ox + Q[c] / f.e) / N * 16384), y = Math.floor((s.sq.y + Q[c + 1] / f.e) / N * 16384); o.at[ox + '/' + y] = { z: 14, x: ((ox % 16384) + 16384) % 16384, y: y, ox: ox }; } });
    if (a.d < o.d) { o.d = a.d; o.lat = A.latOf((s.sq.y + P[i + 1] / f.e) / N); o.lng = A.lngOf((s.sq.ox + P[i] / f.e) / N); }
  }); });
}
/* look through more squares until there is enough, or "most" have been seen. An address that says north-west, or south, is looked for on that side only */
function hunt(st, enough, most, live, side, faraway) {
  function mine(s) { return !side || ((side.indexOf('west') < 0 || s.dx < 1) && (side.indexOf('east') < 0 || s.dx > -1) && (side.indexOf('north') < 0 || s.dy < 1) && (side.indexOf('south') < 0 || s.dy > -1)); }
  function more() {
    if (!live() || enough(st.by)) return; var batch = []; if (st.n < most) for (var i = 0; i < st.left.length && batch.length < 12; i++) if (mine(st.left[i])) batch.push(st.left[i]);
    if (!batch.length) { if (st.far || !faraway) return; return Promise.all(A.squares(st.t.lat, st.t.lng, 26000, 12).map(light)).then(function (S) { gather(st, S); st.far = true; }); }
    return Promise.all(batch.map(light)).then(function (S) { gather(st, S); st.n += batch.length; st.left = st.left.filter(function (s) { return batch.indexOf(s) < 0; }); return more(); });
  }
  return st.chain = st.chain.catch(function () {}).then(more);
}
var SHORT = { st: 'street', ave: 'avenue', av: 'avenue', rd: 'road', dr: 'drive', ln: 'lane', blvd: 'boulevard', ct: 'court', cres: 'crescent', pl: 'place', hwy: 'highway', rge: 'range', twp: 'township', n: 'north', s: 'south', e: 'east', w: 'west', nw: 'northwest', ne: 'northeast', sw: 'southwest', se: 'southeast' };
function long(s) { return plain(s).split(' ').map(function (w, i) { return i && SHORT[w] ? SHORT[w] : w; }).join(' '); }
/* the door itself, where the map knows its number: the street is followed from square to square until its number is there */
function door(o, number) {
  var want = number.toLowerCase(), wn = parseInt(want, 10), had = {}, next = Object.keys(o.at).map(function (k) { return o.at[k]; }), lines = [], houses = [], best = null, seenN = 0;
  function weighAll() {
    houses.forEach(function (h) { if (h.done && !lines.fresh) return; h.done = 1; var d = Infinity; lines.forEach(function (l) { d = Math.min(d, A.nearest(l.f, A.toMetres(l.s.sq, h.lat, h.lng, l.f.e)).d); }); if (d > (h.exact ? 150 : 100)) return; var score = (h.exact ? 0 : 1000 + 50 * Math.abs(h.hn - wn)) + d; if (!best || score < best.score) best = { score: score, lat: h.lat, lng: h.lng, h: h.h, exact: h.exact }; }); lines.fresh = false;
  }
  function step() {
    var batch = []; next.forEach(function (s) { var k = s.ox + '/' + s.y; if (!had[k] && batch.length < 8 && seenN + batch.length < 32) { had[k] = 1; batch.push(s); } }); if (!batch.length || (best && best.exact)) return best; seenN += batch.length;
    return Promise.all(batch.map(light)).then(function (L) {
      L.forEach(function (s) {
        (s.layers.transportation_name || []).forEach(function (f) { if (f.t !== 2 || f.p.name !== o.n) return; lines.push({ s: s, f: f }); lines.fresh = true; f.g.forEach(function (Q) { for (var c = 0; c < Q.length; c += 2) { var x = Q[c] / f.e, y = Q[c + 1] / f.e, ex = x < 0.12 ? -1 : x > 0.88 ? 1 : 0, ey = y < 0.12 ? -1 : y > 0.88 ? 1 : 0; [[ex, 0], [0, ey], [ex, ey]].forEach(function (e) { if (!e[0] && !e[1]) return; var ox = s.sq.ox + e[0], yy = s.sq.y + e[1]; if (yy < 0 || yy > 16383) return; next.push({ z: 14, x: ((ox % 16384) + 16384) % 16384, y: yy, ox: ox }); }); } }); });
        (s.layers.housenumber || []).forEach(function (f) { var h = String(f.p.housenumber || '').toLowerCase().trim(), hn = parseInt(h, 10), exact = h === want; if (!h || (!exact && !(Math.abs(hn - wn) <= 20 && (hn - wn) % 2 === 0))) return; var P = f.g[0]; houses.push({ h: f.p.housenumber, hn: hn, exact: exact, lat: A.latOf((s.sq.y + P[1] / f.e) / 16384), lng: A.lngOf((s.sq.ox + P[0] / f.e) / 16384) }); });
      }); weighAll(); return step();
    });
  }
  return Promise.resolve().then(step).catch(function () { return best; });
}
var note = '';
function reach(o, typedIn) {   /* go to a street, then on to its door if a number was given */
  var m = /^\s*#?(\d+[a-z]?)\b(?!\s*(st|nd|rd|th)\b)/i.exec(typedIn), no = m && long(typedIn) !== long(o.n) && m[1]; empty($('ways')); street.blur(); street.value = (no ? no + ' ' : '') + o.n; if (!no) { say('ssay'); return go({ lat: o.lat, lng: o.lng }, 16, false, true); }
  say('ssay', 'Looking for number ' + no + '…'); say('msay', 'Finding the door, on your phone…'); var me = ++ask;
  return door(o, no).then(function (b) { if (me !== ask) return; say('ssay'); note = b ? (b.exact ? 'The light is on number ' + no + ', where the map has it. If that isn’t right, move the map.' : 'The map doesn’t know number ' + no + ', so the light is on number ' + b.h + ', close by. Move the map until it rests on the home.') : 'The map knows ' + o.n + ', but not number ' + no + '. Move the map until the light rests on the home.'; go(b || { lat: o.lat, lng: o.lng }, b ? 17 : 15.6, false, true); });
}
function tight(x) { return x.replace(/ /g, ''); }
function way(pasted, further) {
  var full = long(street.value), v = long(street.value.replace(/^\s*#?\d+[a-z]?\s+(?=\S)/i, '')), w = tight(v), me = ++ask, box = $('ways'), st = streetsOf(town), side = /(north|south)?(east|west)$/.exec(full) || /\b(north|south)$/.exec(full); say('ssay'); if (v.length < 2) { empty(box); return; }
  say('ssay', 'Looking through the streets, on your phone…'); if (further) st.most = (st.most || 48) + 120;
  function whole(by) { return Object.keys(by).some(function (n) { var x = long(n); return x === full || tight(x) === w; }); }
  hunt(st, whole, Math.max(st.most || 0, pasted === true ? 48 : 24), function () { return me === ask; }, side && side[0], pasted === true || !!further).then(function () {
    if (me !== ask) return; empty(box); say('ssay'); var L = Object.keys(st.by).map(function (n) { return st.by[n]; }), own = L.filter(function (o) { return long(o.n) === full; })[0], edge = st.n < 160 && st.left.length;
    var hit = own ? [own] : L.filter(function (o) { return tight(long(o.n)).indexOf(w) >= 0; }).sort(function (a, b) { return (tight(long(b.n)) === w) - (tight(long(a.n)) === w) || (long(b.n).indexOf(v) === 0) - (long(a.n).indexOf(v) === 0) || a.d - b.d; });
    hit.slice(0, 5).forEach(function (o) { box.appendChild(option(o.n, o.d < 400 ? 'In the middle of town' : far(o.d) + ' from the middle', function () { reach(o, street.value); })); });
    if (hit.length && pasted === true) { if (own || tight(long(hit[0].n)) === w) return void reach(hit[0], street.value); say('ssay', 'Which of these is its street?'); say('msay', 'Choose its street above, or move the map.'); $('streets').scrollIntoView({ block: 'center' }); }
    if (!hit.length) say('ssay', edge ? 'Not found close to the middle of town.' : 'That street isn’t on the map near here.');
    if (edge && !(hit.length && tight(long(hit[0].n)) === w)) box.appendChild(option('Look further out', 'Street by street. In a big city, typing the neighbourhood instead of the city is quicker', function () { way(pasted, true); }));
    if (!hit.length && pasted === true) { note = 'That street isn’t found yet, so this is the middle of town. Move the map until the light rests on the home, or look further out, above.'; if (!edge) note = 'The map doesn’t know that street, so this is the middle of town. Move the map until the light rests on the home.'; look('town'); }
  }, function () { if (me === ask) { say('ssay', away('The map')); if (pasted === true) say('msay', ''); } });
}
street.addEventListener('input', function () { clearTimeout(wait2); wait2 = setTimeout(function () { way(); }, 250); });
street.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); var b = $('ways').querySelector('button'); if (b) b.click(); else way(true); } });

/* ── 3 · our own small map, to rest the light on the home ── */
var can = $('map'), pen = can.getContext('2d'), W = 0, H = 0, due = 0;
function go(at, z, home, show, later) {
  view = { x: A.mx(at.lng), y: A.my(at.lat), z: z }; $('spot').hidden = false; size(); draw(); if (later) { turn++; $('seen').hidden = true; $('go').hidden = true; say('msay', 'Finding the street, on your phone…'); } else look(home || note ? 'spot' : town && at.lat === town.lat ? 'town' : 'spot'); if (show) $('spot').scrollIntoView({ behavior: STILL.matches ? 'auto' : 'smooth', block: 'start' });
}
function size() { var r = can.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; can.width = W * DPR; can.height = H * DPR; }
function draw() { if (due) return; due = requestAnimationFrame(function () { due = 0; paint(); }); }
var LAND = { wood: '#d3e2c5', grass: '#e2ecd2', farmland: '#f3edd2', wetland: '#d8e6de', sand: '#f4e8c6', rock: '#e7e1db', ice: '#eef4f9' };
var USE = { industrial: '#eadcd5', quarry: '#dccab6', retail: '#f4e2dc', commercial: '#f4e2dc', school: '#f2e3ee', kindergarten: '#f2e3ee', university: '#f2e3ee', college: '#f2e3ee', hospital: '#f6dfe2', cemetery: '#dde7d2', railway: '#e4dce2', stadium: '#d6e7cc', pitch: '#d6e7cc', playground: '#d6e7cc', military: '#ecdcd8' };
var ROAD = { motorway: ['#e9a87c', 22, 3], trunk: ['#ecb68c', 18, 2.6], primary: ['#f1ca9d', 14, 2.2], secondary: ['#f7e0b6', 12, 1.8], tertiary: ['#ffffff', 10, 1.4], minor: ['#ffffff', 8, 1.1], service: ['#ffffff', 4, 0.6], track: ['#e9dcc6', 3, 0.7], raceway: ['#e3b7c4', 9, 1.2] }, ORDER = ['track', 'service', 'minor', 'tertiary', 'raceway', 'secondary', 'primary', 'trunk', 'motorway'];
function paint() {
  if (!view || !W) return; var S = 256 * Math.pow(2, view.z), tz = view.z >= 13.4 ? 14 : 12, n = Math.pow(2, tz), mpp = A.ROUND * Math.cos(A.latOf(view.y) * Math.PI / 180) / S, list = [], c = pen;
  for (var y = Math.max(0, Math.floor((view.y - H / 2 / S) * n)); y <= Math.min(n - 1, Math.floor((view.y + H / 2 / S) * n)); y++) for (var x = Math.floor((view.x - W / 2 / S) * n); x <= Math.floor((view.x + W / 2 / S) * n); x++) {
    var s = { z: tz, x: ((x % n) + n) % n, y: y, ox: x }, k = kept.get(s.z + '/' + s.x + '/' + s.y); if (k && k.L) list.push({ s: s, L: k.L, ox: (x / n - view.x) * S + W / 2, oy: (y / n - view.y) * S + H / 2, u: S / n }); else square(s).then(draw, function () { say('msay', 'Some of the map can’t be reached just now.'); });
  }
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#f8f0e6'; c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  function trace(T, f) { var u = T.u / f.e; for (var i = 0; i < f.g.length; i++) { var P = f.g[i]; c.moveTo(T.ox + P[0] * u, T.oy + P[1] * u); for (var j = 2; j < P.length; j += 2) c.lineTo(T.ox + P[j] * u, T.oy + P[j + 1] * u); } }
  function each(layer, go) { list.forEach(function (T) { (T.L[layer] || []).forEach(function (f) { go(T, f); }); }); }
  function area(layer, col) { each(layer, function (T, f) { var k = col(f.p); if (f.t !== 3 || !k) return; c.fillStyle = k; c.beginPath(); trace(T, f); c.fill('evenodd'); }); }
  area('landcover', function (p) { return LAND[p.class]; }); area('landuse', function (p) { return USE[p.class]; }); area('water', function (p) { return p.brunnel === 'tunnel' ? '' : '#bdd7ef'; }); area('aeroway', function () { return '#e1e2ec'; });
  if (view.z >= 14.6) { c.strokeStyle = '#c9b0a3'; c.lineWidth = 0.8; each('building', function (T, f) { c.fillStyle = '#e2cfc4'; c.beginPath(); trace(T, f); c.fill('evenodd'); c.stroke(); }); }
  each('aeroway', function (T, f) { if (f.t !== 2) return; c.strokeStyle = '#b9bdd4'; c.lineWidth = Math.max(1.5, (f.p.class === 'runway' ? 45 : 15) / mpp); c.beginPath(); trace(T, f); c.stroke(); });
  [1, 0].forEach(function (edge) { ORDER.forEach(function (k) { var R = ROAD[k], w = Math.max(R[2], R[1] / mpp); if (w < 0.8 && edge) return; var thin = !edge && w < 2.6 && (k === 'minor' || k === 'tertiary'); c.beginPath(); each('transportation', function (T, f) { if (f.t === 2 && f.p.class === k) trace(T, f); }); c.strokeStyle = edge ? '#cbb5a8' : thin ? '#c9ae9d' : R[0]; c.lineWidth = w + (edge ? 1.6 : 0); c.stroke(); }); });
  c.beginPath(); each('transportation', function (T, f) { if (f.t === 2 && (f.p.class === 'rail' || f.p.class === 'transit') && f.p.brunnel !== 'tunnel') trace(T, f); }); c.strokeStyle = '#8b5d78'; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.1; c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]);
  /* names: a street once on the screen, a town, and house numbers when close */
  var boxes = [], done = {}; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,252,247,.92)';
  function put(t, x, y, w, h, a) { var r = Math.max(w, h) / 2; if (x < 8 || y < 8 || x > W - 8 || y > H - 8 || boxes.some(function (b) { return Math.abs(b[0] - x) < b[2] + (a ? r * 0.8 : w / 2) && Math.abs(b[1] - y) < b[3] + h * (a ? 1 : 0.6); })) return false; boxes.push([x, y, a ? r * 0.8 : w / 2, h * (a ? 1 : 0.6)]); c.save(); c.translate(x, y); if (a) c.rotate(a); c.strokeText(t, 0, 0); c.fillText(t, 0, 0); c.restore(); return true; }
  c.font = '600 17px Georgia,serif'; c.fillStyle = '#4c2f66'; each('place', function (T, f) { if (view.z > 15.2 || ['city', 'town', 'village', 'suburb', 'hamlet', 'island'].indexOf(f.p.class) < 0) return; var t = f.p['name:en'] || f.p.name; if (t && !done[t]) { var u = T.u / f.e; if (put(t, T.ox + f.g[0][0] * u, T.oy + f.g[0][1] * u, c.measureText(t).width, 22, 0)) done[t] = 1; } });
  c.font = '600 14px Arial,sans-serif'; c.fillStyle = '#5a4350'; each('transportation_name', function (T, f) {
    var t = f.p.name || f.p.ref; if (!t || f.t !== 2 || done[t] || f.p.class === 'path' || (view.z < 13.4 && ['minor', 'service', 'track'].indexOf(f.p.class) >= 0) || (view.z < 14.4 && ['service', 'track'].indexOf(f.p.class) >= 0)) return; var u = T.u / f.e, P = f.g[0], best = 0, bi = -1;
    for (var i = 0; i < P.length - 2; i += 2) { var x = T.ox + (P[i] + P[i + 2]) / 2 * u, y = T.oy + (P[i + 1] + P[i + 3]) / 2 * u, L = Math.hypot(P[i + 2] - P[i], P[i + 3] - P[i + 1]) * u; if (x > 30 && y > 14 && x < W - 30 && y < H - 14 && L > best) { best = L; bi = i; } } if (bi < 0) return;
    var w = c.measureText(t).width; if (best < w * 0.45 && best < 40) return; var a = Math.atan2(P[bi + 3] - P[bi + 1], P[bi + 2] - P[bi]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; if (put(t, T.ox + (P[bi] + P[bi + 2]) / 2 * u, T.oy + (P[bi + 1] + P[bi + 3]) / 2 * u, w, 16, a)) done[t] = 1; });
  if (view.z >= 16.4) { c.font = '13px Arial,sans-serif'; c.fillStyle = '#7a5f6d'; c.lineWidth = 3; each('housenumber', function (T, f) { var u = T.u / f.e, t = String(f.p.housenumber || '').slice(0, 8); if (t) put(t, T.ox + f.g[0][0] * u, T.oy + f.g[0][1] * u, c.measureText(t).width, 13, 0); }); }
  $('scale').textContent = far(100 * mpp); 
}
function moved() { note = ''; $('go').hidden = false; say('msay', 'When the light rests on the home, look around from here.'); }
function shift(dx, dy) { var S = 256 * Math.pow(2, view.z); view.x = ((view.x - dx / S) % 1 + 1) % 1; view.y = Math.max(0.02, Math.min(0.98, view.y - dy / S)); draw(); moved(); }
function zoom(by) { view.z = Math.max(11.6, Math.min(18.4, view.z + by)); draw(); }
var fingers = new Map(), apart = 0;
can.addEventListener('pointerdown', function (e) { if (!view) return; can.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); apart = 0; });
can.addEventListener('pointermove', function (e) {
  var p = fingers.get(e.pointerId); if (!p) return; var dx = e.clientX - p[0], dy = e.clientY - p[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (fingers.size === 1) { if (dx || dy) shift(dx, dy); } else { var a = Array.from(fingers.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (apart && d) zoom(Math.log2(d / apart)); apart = d; }
});
['pointerup', 'pointercancel'].forEach(function (k) { can.addEventListener(k, function (e) { fingers.delete(e.pointerId); apart = 0; }); });
can.addEventListener('keydown', function (e) { var m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (m) { e.preventDefault(); shift(m[0], m[1]); } else if (e.key === '+' || e.key === '=') zoom(0.6); else if (e.key === '-') zoom(-0.6); });
$('in').addEventListener('click', function () { zoom(0.8); }); $('out').addEventListener('click', function () { zoom(-0.8); });
$('go').addEventListener('click', function () { look('spot', true); });
function again() { if (!view) return; size(); draw(); if (seen) circle(); }
addEventListener('resize', again); addEventListener('pageshow', function (e) { if (e.persisted) again(); }); document.addEventListener('visibilitychange', function () { if (!document.hidden) again(); });   /* a phone may let a drawing go while it sleeps */

/* ── 4 · looking around ── */
function look(kind, chosen, anew) {
  var me = ++turn, at = { lat: A.latOf(view.y), lng: A.lngOf(view.x) }; $('go').hidden = true; say('msay', 'Looking around…'); $('seen').classList.add('wait');
  return (anew ? address(true) : Promise.resolve()).then(function () { return Promise.all([all(A.squares(at.lat, at.lng, A.NEAR, 14)), all(A.squares(at.lat, at.lng, A.MID, 12)), all(A.squares(at.lat, at.lng, A.FAR, 10)), lights(at)]); }).then(function (r) {
    if (me !== turn) return; var blank = r[0].concat(r[1]).every(function (S) { return !Object.keys(S.layers).some(function (k) { return S.layers[k].length; }); }); if (blank && !anew) return look(kind, chosen, true);
    seen = { blank: blank, at: at, kind: kind, near: r[0], mid: r[1], far: r[2], found: A.look(at.lat, at.lng, r[0], r[1], r[2]), glow: r[3], days: A.days(at.lat) };
    $('seen').hidden = false; $('seen').classList.remove('wait'); say('msay', note ? note : kind === 'town' ? 'This is the middle of town. Move the map until the light rests on the home.' : 'Not quite the right spot? Move the map.'); tell();
    if (chosen) $('head').scrollIntoView({ behavior: STILL.matches ? 'auto' : 'smooth', block: 'start' });
  }, function () { if (me !== turn) return; $('seen').classList.remove('wait'); $('go').hidden = false; say('msay', away('The map')); });
}
/* towns within about 90 km, from Aurasense's own list, for the glow in the night sky */
function lights(at) {
  var ks = {}, dLng = Math.min(20, 0.82 / Math.max(0.1, Math.cos(at.lat * Math.PI / 180))); [[-0.82, -dLng], [-0.82, dLng], [0.82, -dLng], [0.82, dLng]].forEach(function (d) { var a = Math.floor((at.lat + d[0]) / 5) * 5, o = Math.floor(((at.lng + d[1] + 540) % 360 - 180) / 5) * 5; ks[a + '_' + o] = 1; });
  return Promise.all(Object.keys(ks).map(function (k) { return get('/towns/' + k + '.json', 'json', 0).catch(function () { return null; }); })).then(function (L) { var T = [], any = false; L.forEach(function (j) { if (j && j.t) { any = true; T = T.concat(j.t); } }); return any ? A.glow(at.lat, at.lng, T) : null; });
}

/* ── 5 · saying what it found ── */
var SAY = {
  highway: ['hear', function (g) { return g.name || 'A highway'; }, function (g) { return g.d < 100 ? 'A highway, right beside it. Expect a steady sound, day and night.' : g.d < 600 ? 'A highway close enough to hear most of the time.' : g.d < 1800 ? 'A highway you may hear, above all at night and when the air is still.' : 'A far hum from the highway is possible on still nights.'; }, 'the highway'],
  main: ['hear', function (g) { return g.name || 'A main road'; }, function (g) { return g.d < 60 ? 'A main road, right beside it: engines, brakes and headlights.' : g.d < 500 ? 'A main road you may hear from the windows on that side.' : 'A main road you may hear when the air is still.'; }, 'the main road'],
  road: ['hear', function (g) { return g.name || 'A busy road'; }, function (g) { return g.d < 60 ? 'A busier road, right beside it: engines, brakes and headlights.' : g.d < 350 ? 'A busier road you may hear from the windows on that side.' : 'A busier road, likely soft from here, if you hear it at all.'; }, 'the busier road'],
  through: ['hear', function (g) { return g.name || 'A through road'; }, function () { return 'It carries more traffic than a side street.'; }, 'the through road'],
  rail: ['hear', function () { return 'A railway'; }, function (g) { return (g.d < 300 ? 'Trains will be heard here, and perhaps felt through the floor.' : g.d < 1800 ? 'You’re likely to hear trains, and their horns where a road crosses the line.' : 'Horns can carry this far on still nights.') + ' A map can’t say how many pass, or when: ask.'; }, 'the railway'],
  heritage: ['hear', function () { return 'A heritage railway'; }, function () { return 'Old trains, on the days they run.'; }, 'the heritage railway'],
  yard: ['hear', function () { return 'A rail yard or sidings'; }, function () { return 'Engines idling and wagons being joined can go on through the night.'; }, 'the rail yard'],
  tram: ['hear', function () { return 'A tram, metro or light rail line'; }, function () { return 'Wheels, bells and brakes, from early to late.'; }, 'the trams'],
  inline: ['hear', function (g) { return 'In line with a runway' + (g.name ? ' at ' + g.name : ''); }, function (g) { return g.p.long ? 'Planes may pass overhead as they land or take off. Many airports publish a map of their flight paths.' : 'Small planes may pass low overhead.'; }, 'planes: it’s in line with a runway'],
  airport: ['hear', function (g) { return g.name || 'An airport'; }, function (g) { return g.p.class === 'military' ? 'Military aircraft can be far louder than others, and hard to predict.' : 'Planes may be heard. It isn’t in line with a runway on the map, but flight paths can bend: look for the airport’s own map of them.'; }, 'planes'],
  airfield: ['hear', function (g) { return g.name || 'A small airfield'; }, function () { return 'Small planes, mostly by day and in good weather.'; }, 'small planes'],
  heli: ['hear', function () { return 'A helicopter pad'; }, function () { return 'Often a hospital’s: rare, loud, and at any hour.'; }, 'helicopters'],
  quarry: ['hear', function () { return 'A quarry or gravel pit'; }, function () { return 'Trucks, crushing and dust on working days. Ask how long its permit runs.'; }, 'the quarry or gravel pit'],
  industry: ['hear', function () { return 'An industrial area'; }, function () { return 'Fans, machines, trucks reversing, and at times a smell. Go and listen after dark, too.'; }, 'the industrial area'],
  military: ['hear', function () { return 'Military land'; }, function () { return 'Some is silent and some isn’t. Ask what happens there.'; }, 'the military land'],
  track: ['hear', function (g) { return g.name || 'A race track'; }, function () { return 'Ask what races there, and on which days.'; }, 'the race track'],
  stadium: ['hear', function () { return 'A stadium or sports ground'; }, function () { return 'Crowds, whistles and bright lights, on some nights.'; }, 'the stadium'],
  pitch: ['hear', function () { return 'A sports field'; }, function () { return 'Voices and whistles, and lights if it has them.'; }, 'the sports field'],
  fire: ['hear', function () { return 'A fire station'; }, function () { return 'Sirens, at any hour.'; }, 'sirens from the fire station'],
  hospital: ['hear', function () { return 'A hospital'; }, function () { return 'Sirens as ambulances arrive, at any hour.'; }, 'sirens near the hospital'],
  police: ['hear', function () { return 'A police station'; }, function () { return 'Sirens, now and then.'; }, 'sirens'],
  bars: ['hear', function () { var n = seen.found.bars; return n > 1 ? n + ' bars or pubs, the nearest' : 'A bar or pub'; }, function () { return 'Voices and music, latest at weekends.'; }, 'the bars'],
  school: ['hear', function () { return 'A school'; }, function () { return 'Voices at break times, and cars at both ends of the day.'; }, 'the school'],
  play: ['hear', function () { return 'A playground'; }, function () { return 'Children’s voices, mostly by day.'; }, 'the playground'],
  dogs: ['hear', function () { return 'A dog park'; }, function () { return 'Barking, at times.'; }, 'the dog park'],
  harbour: ['hear', function (g) { return g.name || 'A harbour, marina or ferry'; }, function () { return 'Engines, horns, and rigging in the wind.'; }, 'the harbour'],
  buses: ['hear', function () { return 'A bus station'; }, function () { return 'Engines idling, from early to late.'; }, 'the buses'],
  fuel: ['see', function () { return 'A fuel station'; }, function () { return 'Bright lights at night, and at times a smell of fuel.'; }],
  shops: ['see', function () { return 'Shops or offices'; }, function () { return 'Signs lit at night, and early deliveries.'; }],
  fields: ['air', function () { return 'Farm fields'; }, function () { return 'Machines at seeding and harvest, and the smells of a farm.'; }],
  dust: ['air', function () { return 'A gravel road'; }, function () { return 'Dust in dry weather.'; }],
  water: ['calm', function (g) { return g.p.class === 'ocean' ? 'The sea' : g.p.class === 'river' ? 'A river' : 'A lake or pond'; }, function (g) { return g.p.class === 'ocean' ? 'Waves, salt air and a wide sky.' : 'Moving or still, it’s a place to rest your eyes.'; }],
  woods: ['calm', function () { return 'Woods'; }, function (g) { return g.d < 1 ? 'You’re among the trees.' : 'Birdsong, shade, and wind in the leaves.'; }],
  green: ['calm', function (g) { return g.name || 'A park or green'; }, function () { return 'Somewhere to breathe, on foot.'; }],
  stream: ['calm', function (g) { return g.name || (g.p.class === 'canal' ? 'A canal' : g.p.class === 'river' ? 'A river' : 'A stream'); }, function (g) { return g.p.class === 'canal' ? 'Still water to walk beside.' : 'Moving water: its sound can soften others.'; }],
  reserve: ['calm', function (g) { return g.name || 'A nature reserve'; }, function () { return 'Land kept open for nature, and for people on foot.'; }],
  wet: ['calm', function () { return 'A marsh or wetland'; }, function () { return 'Frogs and birds, and mosquitoes too.'; }]
};
var NONE = [['No motorway or freeway', ['highway'], 5000], ['No main road', ['highway', 'main', 'road'], 1200], ['No railway', ['rail', 'yard', 'heritage'], 5000], ['No airport', ['airport', 'airfield', 'inline'], 12000], ['No quarry or gravel pit', ['quarry'], 4000], ['No industrial area', ['industry'], 2000], ['No fire station or hospital', ['fire', 'hospital'], 1000]];
function weight(g) { return g.base * (1 - 0.85 * Math.min(1, g.d / g.far)); }
function hm(h) { var m = Math.round(h * 60); return Math.floor(m / 60) + (m >= 60 && m < 120 ? ' hour' : ' hours') + (m % 60 ? ' ' + m % 60 + (m % 60 === 1 ? ' minute' : ' minutes') : ''); }
function sorted(got) { var o = { hear: [], see: [], air: [], calm: [] }; Object.keys(got).forEach(function (k) { if (SAY[k]) o[SAY[k][0]].push(got[k]); }); Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return weight(b) - weight(a); }); }); return o; }
function quiet(got) { return NONE.filter(function (n) { return n[1].every(function (k) { return !got[k] || got[k].d > n[2]; }); }).map(function (n) { return n[0] + ' within ' + far(n[2]); }); }
function side(L) { /* where most of the sound lies, and so which rooms may be calmer */
  var x = 0, y = 0, t = 0; L.forEach(function (g) { if (g.d < 30) return; var w = weight(g); x += g.x / g.d * w; y += g.y / g.d * w; t += w; }); return t > 0.35 && Math.hypot(x, y) / t > 0.55 ? { loud: A.way(x, y), calm: A.way(-x, -y) } : null;
}
function night() { var g = seen.glow; if (!g) return ''; if (g.inside) return (g.inside.d < 1500 ? 'This is close to the middle of ' + g.inside.name : 'The middle of ' + g.inside.name + ' is ' + far(g.inside.d) + ' away') + ', so expect a bright night sky.'; if (!g.best) return 'No town of a thousand people or more within ' + far(90000) + ', so the nights may be very dark.'; return g.best.d < g.best.reach * 0.5 ? 'At night, the glow is mostly this town’s own.' : 'At night, the brightest glow is likely over ' + g.best.name + ', ' + far(g.best.d) + ' to the ' + A.way(g.best.x, g.best.y) + '.'; }
function next() { var f = seen.found, o = f.other; if (o === null || o > 1000) return 'No other building is on the map within ' + far(1000) + '. Not every building is on it, so look at a satellite picture too.'; return 'The next building on the map is ' + far(o) + ' away' + (f.close > 1 ? ', with about ' + (f.close - (o <= 100 ? 1 : 0)) + ' more within ' + far(100) : '') + '. Not every building is on it.'; }
function tell() {
  var F = sorted(seen.found.got), list = empty($('list')), n = 0, top = F.hear[0], s = side(F.hear.slice(0, 6));
  say('from', seen.kind === 'town' && town ? 'From the middle of ' + town.name + (town.region ? ', ' + town.region.split(', ')[0] : '') : 'From this spot');
  var faint = top && weight(top) < 0.2;
  say('head', seen.blank ? 'The map is blank here.' : !top ? 'The map shows nothing loud near here.' : faint ? 'The map shows very little to hear near here.' : 'Listen first for ' + SAY[top.id][3] + (top.d < 20 ? ', right beside it.' : ', ' + where(top) + '.'));
  say('sub', seen.blank ? 'Nobody has drawn this place yet, or the map didn’t all arrive. So it can’t say whether it’s quiet. Please go and listen.' : !top || faint ? 'A map can’t hear, so the next step is to go and listen.' : s ? 'Most of what it found lies to the ' + s.loud + '. A bedroom facing ' + s.calm + ' may be the calmer one.' : '');
  seen.shown = [];
  [['hear', 'You might hear', 7], ['see', 'You might see at night', 3], ['air', 'In the air', 3], ['calm', 'The calm side', 4]].forEach(function (G) {
    var L = F[G[0]].slice(0, G[2]), extra = G[0] === 'see' ? night() : G[0] === 'calm' ? next() : ''; if (!L.length && !extra) return;
    list.appendChild(make('h3', '', G[1])); var ul = make('ul', 'finds'), rest = F[G[0]].slice(G[2]);
    function line(g, no) { var li = make('li'), b = make('span', no ? 'n ' + G[0] : 'n dot', no), w = make('span', 'w'), t = make('span', 't'); t.appendChild(make('strong', '', SAY[g.id][1](g))); t.appendChild(document.createTextNode(', ' + where(g))); w.appendChild(t); w.appendChild(make('span', 'd', SAY[g.id][2](g))); li.appendChild(b); li.appendChild(w); return li; }
    L.forEach(function (g) { n++; g.n = n; seen.shown.push(g); ul.appendChild(line(g, n)); });
    if (L.length) list.appendChild(ul);
    if (rest.length) { var D = make('details', 'more'), U = make('ul', 'finds'); D.appendChild(make('summary', '', rest.length === 1 ? 'One more, softer or further away' : rest.length + ' more, softer or further away')); rest.forEach(function (g) { U.appendChild(line(g, '')); }); D.appendChild(U); list.appendChild(D); } if (extra) list.appendChild(make('p', 'ex', extra)); if (G[0] === 'see' && seen.days) list.appendChild(make('p', 'ex', daylight()));
  });
  var no = quiet(seen.found.got); if (no.length) { list.appendChild(make('h3', '', 'Not on the map nearby')); var u = make('ul', 'none'); no.forEach(function (x) { u.appendChild(make('li', '', x)); }); list.appendChild(u); }
  $('ring').setAttribute('aria-label', 'A circle with this spot in the middle. ' + seen.shown.map(function (g) { return SAY[g.id][1](g) + ', ' + where(g); }).join('. ') + '.'); say('did'); circle(true);
}
function daylight() { var d = seen.days; return d.short <= 0 ? 'In midwinter the sun doesn’t rise here, and in midsummer it doesn’t set.' : 'The shortest day has ' + hm(d.short) + ' of sun, the longest ' + hm(d.long) + '.'; }
function text() { var F = sorted(seen.found.got), L = ['Around ' + (seen.kind === 'town' && town ? 'the middle of ' + town.name : 'the home') + ', from the map:']; F.hear.concat(F.see, F.air, F.calm).forEach(function (g) { L.push('- ' + SAY[g.id][1](g) + ', ' + where(g) + '. ' + SAY[g.id][2](g)); }); var x = [night(), daylight(), next()].filter(Boolean), no = quiet(seen.found.got); L.push(''); L = L.concat(x); if (no.length) L.push('Not on the map nearby: ' + no.join('; ').replace(/No /g, 'no ') + '.'); L.push('', 'A map can’t hear. Go and listen. Made at www.aurasense.app/look-around from OpenStreetMap.'); return L.join('\n'); }

/* ── 6 · the circle: the world as this spot would sense it, near things large and far things small ── */
var D0 = 120, EDGE = 20000, ALL = Math.PI * 2; function fish(d, R) { return R * Math.min(1, Math.log(1 + d / D0) / Math.log(1 + EDGE / D0)); }
function circle(fresh) {
  var c = $('ring'), box = $('ringbox'), w = Math.min(box.clientWidth, 560), R = w / 2 - 4, p = c.getContext('2d'), G = seen.found.got; if (w < 80) return;   /* the page is closing, or not laid out yet */ c.style.width = c.style.height = w + 'px'; c.width = c.height = w * DPR; box.style.height = w + 'px';
  p.setTransform(DPR, 0, 0, DPR, w / 2 * DPR, w / 2 * DPR); p.clearRect(-w, -w, 2 * w, 2 * w); p.lineCap = p.lineJoin = 'round';
  var bg = p.createRadialGradient(0, 0, 0, 0, 0, R); bg.addColorStop(0, '#fffdf8'); bg.addColorStop(0.55, '#fdf3ea'); bg.addColorStop(1, '#e9e0f4'); p.fillStyle = bg; p.beginPath(); p.arc(0, 0, R, 0, ALL); p.fill(); p.save(); p.clip();
  function at(x, y) { var d = Math.hypot(x, y); if (d < 0.5) return [0, 0]; var k = fish(d, R) / d; return [x * k, -y * k]; }
  function run(f, m, close) { for (var i = 0; i < f.g.length; i++) { var P = f.g[i], x0 = m.ax + P[0] * m.s, y0 = m.ay - P[1] * m.s, a = at(x0, y0); p.moveTo(a[0], a[1]); for (var j = 2; j < P.length; j += 2) { var x1 = m.ax + P[j] * m.s, y1 = m.ay - P[j + 1] * m.s, L = Math.hypot(x1 - x0, y1 - y0), n = Math.min(24, Math.ceil(L / (60 + 0.18 * Math.min(Math.hypot(x0, y0), Math.hypot(x1, y1))))); for (var q = 1; q <= n; q++) { a = at(x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n); p.lineTo(a[0], a[1]); } x0 = x1; y0 = y1; } if (close) p.closePath(); } }
  var lat = seen.at.lat, lng = seen.at.lng;
  function sets(L, near) {
    p.save(); p.beginPath(); p.arc(0, 0, fish(A.NEAR, R), 0, ALL); if (!near) { p.moveTo(fish(A.MID, R), 0); p.arc(0, 0, fish(A.MID, R), 0, ALL); } p.clip('evenodd');
    function fill(layer, is, col) { p.fillStyle = col; L.forEach(function (S) { (S.layers[layer] || []).forEach(function (f) { if (f.t !== 3 || !is(f.p)) return; p.beginPath(); run(f, A.toMetres(S.sq, lat, lng, f.e), true); p.fill('evenodd'); }); }); }
    function line(is, col, wd, dash) { p.beginPath(); L.forEach(function (S) { (S.layers.transportation || []).forEach(function (f) { if (f.t === 2 && f.p.brunnel !== 'tunnel' && is(f.p)) run(f, A.toMetres(S.sq, lat, lng, f.e)); }); }); p.strokeStyle = col; p.lineWidth = wd; p.setLineDash(dash || []); p.stroke(); p.setLineDash([]); }
    fill('landcover', function (q) { return q.class === 'wood'; }, 'rgba(150,186,134,.42)'); fill('landcover', function (q) { return q.class === 'grass'; }, 'rgba(178,205,150,.26)'); fill('water', function (q) { return q.class !== 'swimming_pool' && q.brunnel !== 'tunnel'; }, 'rgba(126,176,224,.55)');
    fill('landuse', function (q) { return q.class === 'industrial' || q.class === 'quarry' || q.class === 'railway'; }, 'rgba(226,142,84,.42)'); if (near) fill('building', function () { return true; }, 'rgba(120,86,104,.22)');
    if (near) line(function (q) { return ['minor', 'service', 'track'].indexOf(q.class) >= 0; }, 'rgba(91,58,122,.17)', 1.3);
    line(function (q) { return q.class === 'tertiary'; }, near ? 'rgba(91,58,122,.3)' : 'rgba(91,58,122,.13)', near ? 1.8 : 1.1); line(function (q) { return q.class === 'secondary'; }, near ? 'rgba(91,58,122,.46)' : 'rgba(91,58,122,.26)', near ? 2.8 : 1.8); line(function (q) { return q.class === 'primary'; }, 'rgba(91,58,122,.52)', near ? 3.4 : 2.6); line(function (q) { return q.class === 'motorway' || q.class === 'trunk'; }, 'rgba(91,58,122,.22)', 10); line(function (q) { return q.class === 'motorway' || q.class === 'trunk'; }, 'rgba(91,58,122,.82)', 4.5);
    line(function (q) { return q.class === 'rail' && !q.service; }, 'rgba(176,56,92,.2)', 9); line(function (q) { return q.class === 'rail'; }, 'rgba(176,56,92,.9)', 2.8, [7, 5]); p.restore();
  }
  sets(seen.mid, false); sets(seen.near, true);
  /* past about five kilometres the drawing lets go gently: only runways are looked for further out */
  var fog = p.createRadialGradient(0, 0, fish(3300, R), 0, 0, fish(A.MID, R) + 1); fog.addColorStop(0, 'rgba(241,232,246,0)'); fog.addColorStop(1, 'rgba(239,230,246,1)'); p.fillStyle = fog; p.beginPath(); p.arc(0, 0, fish(A.MID, R) + 1.5, 0, ALL); p.arc(0, 0, fish(3300, R), 0, ALL); p.fill('evenodd');
  (G.runways || []).forEach(function (r) { p.beginPath(); for (var i = 0; i <= 24; i++) { var a = at(r.x1 + (r.x2 - r.x1) * i / 24, r.y1 + (r.y2 - r.y1) * i / 24); p[i ? 'lineTo' : 'moveTo'](a[0], a[1]); } p.strokeStyle = 'rgba(52,104,176,.85)'; p.lineWidth = 5; p.stroke(); });
  if (G.inline) { var e = at(G.inline.x, G.inline.y), an = Math.atan2(e[1], e[0]), g2 = p.createLinearGradient(e[0], e[1], -e[0] * 0.8, -e[1] * 0.8); g2.addColorStop(0, 'rgba(52,104,176,.5)'); g2.addColorStop(1, 'rgba(52,104,176,0)'); p.beginPath(); p.moveTo(e[0], e[1]); p.lineTo(Math.cos(an + 1.57) * 26 - Math.cos(an) * R * 0.7, Math.sin(an + 1.57) * 26 - Math.sin(an) * R * 0.7); p.lineTo(Math.cos(an - 1.57) * 26 - Math.cos(an) * R * 0.7, Math.sin(an - 1.57) * 26 - Math.sin(an) * R * 0.7); p.closePath(); p.fillStyle = g2; p.fill(); }
  p.restore(); p.font = '600 13px Arial,sans-serif'; p.textAlign = 'center'; p.textBaseline = 'middle';
  (MILES ? [[402, '¼ mile'], [1609, '1 mile'], [8047, '5 miles']] : [[250, '250 m'], [1000, '1 km'], [5000, '5 km']]).forEach(function (r) { var q = fish(r[0], R); p.beginPath(); p.arc(0, 0, q, 0, ALL); p.strokeStyle = 'rgba(91,58,122,.3)'; p.lineWidth = 1; p.setLineDash([2, 5]); p.stroke(); p.setLineDash([]); var a = -1.1781; p.lineWidth = 4; p.strokeStyle = 'rgba(255,252,247,.9)'; p.strokeText(r[1], Math.cos(a) * q, Math.sin(a) * q); p.fillStyle = '#5a4350'; p.fillText(r[1], Math.cos(a) * q, Math.sin(a) * q); });
  p.font = '700 16px Georgia,serif'; p.fillStyle = '#5b3a7a'; p.lineWidth = 4; p.strokeStyle = 'rgba(255,252,247,.9)'; [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]].forEach(function (d) { p.strokeText(d[0], d[1] * (R - 13), d[2] * (R - 13)); p.fillText(d[0], d[1] * (R - 13), d[2] * (R - 13)); });
  /* the numbers, eased apart so that none hides another or the light in the middle */
  var N = seen.shown.map(function (g) { var a = at(g.x, g.y), d = Math.hypot(a[0], a[1]); if (d < 40) { var th = d < 1 ? -Math.PI / 2 + g.n * 0.9 : Math.atan2(a[1], a[0]); a = [Math.cos(th) * 40, Math.sin(th) * 40]; } return { g: g, x: a[0], y: a[1] }; });
  for (var k = 0; k < 60; k++) for (var i = 0; i < N.length; i++) { for (var j = i + 1; j < N.length; j++) { var dx = N[j].x - N[i].x, dy = N[j].y - N[i].y, d = Math.hypot(dx, dy) || 0.01, s = 33 - d; if (s > 0) { if (d < 0.1) { dx = 0.7; dy = 0.7 + i * 0.1; d = 1; } N[i].x -= dx / d * s / 2; N[i].y -= dy / d * s / 2; N[j].x += dx / d * s / 2; N[j].y += dy / d * s / 2; } } var r = Math.hypot(N[i].x, N[i].y) || 1; if (r > R - 30) { N[i].x *= (R - 30) / r; N[i].y *= (R - 30) / r; } if (r < 38) { N[i].x *= 38 / r; N[i].y *= 38 / r; } }
  var dots = empty($('dots')); N.forEach(function (o) { var b = make('span', 'n ' + SAY[o.g.id][0], o.g.n); b.style.left = w / 2 + o.x + 'px'; b.style.top = w / 2 + o.y + 'px'; b.style.setProperty('--w', Math.round(250 + 2200 * Math.min(1, Math.hypot(o.x, o.y) / R)) + 'ms'); dots.appendChild(b); });
  dots.style.width = w + 'px'; dots.className = fresh && !STILL.matches ? 'fresh' : '';
}

/* ── 7 · taking it with you ── */
$('copy').addEventListener('click', function () { var t = text(), old = function () { var a = make('textarea'); a.value = t; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); say('did', ok ? 'Copied.' : 'It couldn’t be copied here.'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { say('did', 'Copied. You can paste it into a message or your notes.'); }, old); else old(); });
var CHECK = { a1: [['highway', 'main', 'road', 'through'], 'No busy road on the map within ' + far(1200)], a2: [['rail', 'yard', 'heritage', 'tram'], 'No railway on the map within ' + far(5000)], a3: [['inline', 'airport', 'airfield', 'heli'], 'No airport on the map within ' + far(12000)], a4: [['quarry', 'industry'], 'None on the map within ' + far(2000)], a5: [['bars', 'stadium', 'school', 'play', 'dogs', 'pitch'], 'None on the map within ' + far(150)], a6: [['fire', 'hospital', 'police'], 'None on the map within ' + far(600)] };
$('take').addEventListener('click', function () {
  if (!K || !seen) return; var had = K.read('as_homes') || [], got = seen.found.got, h = { id: 'h' + Math.random().toString(36).slice(2, 12).padEnd(8, '0'), at: Date.now(), n: seen.kind === 'town' && town ? town.name : 'Home near ' + ((town && town.name) || (seen.glow && seen.glow.best && seen.glow.best.name) || 'here'), m: {}, t: {}, s: {} };
  if (had.length >= 12) return say('did', 'Your checklist already holds twelve homes. Let one go there first, then come back.');
  Object.keys(CHECK).forEach(function (k) { var L = CHECK[k][0].map(function (x) { return got[x]; }).filter(Boolean).sort(function (a, b) { return weight(b) - weight(a); }); if (L.length) { h.m[k] = 2; h.t[k] = L.slice(0, 3).map(function (g) { return SAY[g.id][1](g) + ', ' + where(g); }).join('; ') + '.'; } else { h.m[k] = 1; h.t[k] = CHECK[k][1] + '.'; } });
  var nt = night(); if (nt) h.t.a10 = nt; if (got.fuel || got.shops) { h.m.a11 = 2; h.t.a11 = ['fuel', 'shops'].map(function (x) { return got[x]; }).filter(Boolean).map(function (g) { return SAY[g.id][1](g) + ', ' + where(g); }).join('; ') + '.'; } if (got.fields) { h.m.a12 = 2; h.t.a12 = 'Farm fields, ' + where(got.fields) + '.'; }
  var L = K.KEYS.as_homes.clean(had.concat([h])); if (K.write('as_homes', L)) location.href = '/sense-before-you-sign#tool'; else say('did', 'This browser can’t keep notes. Copy what it found instead.');
});

/* a link may carry a spot after its "#", which browsers never send to any website. It is read once, then let go. */
var given = numbers(decodeURIComponent(location.hash.slice(1))); if (given) { history.replaceState(null, '', location.pathname); go(given, 16.2, true); }

/* ── 8 · a place brought from the map (Build 287) ──
   Someone looked a place up on the living map and touched "Look around here". The spot comes by this phone's own short memory, is let go of
   at once, and is never part of the address. The map's own search asks Mapbox to find places, so the promise on this page says so, plainly. */
(function () {
  var b = null, name, p; try { b = sessionStorage.getItem('as_look_at'); sessionStorage.removeItem('as_look_at'); b = JSON.parse(b || 'null'); } catch (e) { b = null; }
  if (!b || typeof b.lat !== 'number' || typeof b.lng !== 'number' || !(Math.abs(b.lat) <= 85) || !(Math.abs(b.lng) <= 180) || !(Math.abs(Date.now() - b.at) < 600000)) return;
  name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 90) || 'the place you found'; q.value = b.name ? name : ''; p = empty($('promise'));
  p.appendChild(make('strong', '', 'Typed here, an address is never sent anywhere.')); p.appendChild(document.createTextNode(' This one came with you from the map, whose search asks Mapbox, a map company, to find places.'));
  if (b.town) { town = { name: name.split(',')[0], region: name.split(',').slice(1).join(',').trim(), lat: b.lat, lng: b.lng }; street.value = ''; $('streets').hidden = false; go({ lat: b.lat, lng: b.lng }, 14.6, false, true); return; }
  note = b.near ? 'The map didn’t know that exact number, so the light is on ' + name + ', close by. Move the map until it rests on the home.' : 'The light is on ' + name + '. If that isn’t quite right, move the map.';
  go({ lat: b.lat, lng: b.lng }, 17, false, true);
})();
})();
