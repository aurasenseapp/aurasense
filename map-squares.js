/* THE MAP'S SQUARES, READ ON THE PHONE · Build 279 · 25 December 2026 · the founder with Claude
   The world's open map comes in small squares. This file reads them, and works out what lies around one spot: how far, and which way.
   · Nothing here talks to anyone or touches the page: it is given squares, and gives back what it found. So it can be tested by itself.
   · It never guesses. What isn't on the map is said to be "not on the map", never "not there".
   · The squares follow the open OpenMapTiles layout, made from OpenStreetMap by its volunteers. */
(function (G) {
'use strict';

/* ── 1 · reading one square ── */
var UTF = new TextDecoder();
function read(buf, want) {
  var b = buf instanceof Uint8Array ? buf : new Uint8Array(buf), at = 0, out = {}, dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  function num() { var x = 0, m = 1, c; do { if (at >= b.length) throw new Error('a square ended too soon'); c = b[at++]; x += (c & 127) * m; m *= 128; } while (c > 127); return x; }
  function whole() { var lo = 0, hi = 0, i = 0, c; do { if (at >= b.length) throw new Error('a square ended too soon'); c = b[at++]; if (i < 4) lo += (c & 127) * Math.pow(2, 7 * i); else hi += (c & 127) * Math.pow(2, 7 * (i - 4)); i++; } while (c > 127); return hi >= 34359738368 ? -(68719476735 - hi) * 268435456 - (268435455 - lo) - 1 : hi * 268435456 + lo; }
  function skip(w) { if (w === 0) num(); else if (w === 1) at += 8; else if (w === 2) { var n = num(); at += n; } else if (w === 5) at += 4; else throw new Error('a square could not be read'); }
  function words(end) { var s = UTF.decode(b.subarray(at, end)); at = end; return s; }
  function value(end) { var v = null; while (at < end) { var t = num(), f = t >> 3, w = t & 7; if (f === 1) { var n = num(); v = words(at + n); } else if (f === 2) { v = dv.getFloat32(at, true); at += 4; } else if (f === 3) { v = dv.getFloat64(at, true); at += 8; }
      else if (f === 4) v = whole(); else if (f === 5) v = num(); else if (f === 6) { v = num(); v = v % 2 ? -(v + 1) / 2 : v / 2; } else if (f === 7) v = !!num(); else skip(w); } return v; }
  function shape(end, type) {
    var parts = [], cur = null, x = 0, y = 0;
    while (at < end) {
      var c = num(), id = c & 7, n = c >> 3;
      if (id === 7) { if (cur && cur.length) cur.push(cur[0], cur[1]); continue; }
      while (n-- > 0) { var dx = num(), dy = num(); x += dx % 2 ? -(dx + 1) / 2 : dx / 2; y += dy % 2 ? -(dy + 1) / 2 : dy / 2; if (id === 1) { cur = []; parts.push(cur); } if (!cur) throw new Error('a square could not be read'); cur.push(x, y); }
    }
    return parts;
  }
  while (at < b.length) {
    var t = num(); if (t >> 3 !== 3 || (t & 7) !== 2) { skip(t & 7); continue; }
    var len = num(), end = at + len, name = '', keys = [], vals = [], feats = [], ext = 4096;
    while (at < end) {
      var q = num(), f = q >> 3, w = q & 7;
      if (f === 1) { var a = num(); name = words(at + a); if (want && !want[name]) { at = end; break; } }
      else if (f === 2) { var a2 = num(); feats.push(at, at + a2); at += a2; }
      else if (f === 3) { var a3 = num(); keys.push(words(at + a3)); }
      else if (f === 4) { var a4 = num(); vals.push(value(at + a4)); }
      else if (f === 5) ext = num(); else skip(w);
    }
    if (want && !want[name]) { at = end; continue; }
    var L = out[name] || (out[name] = []);
    for (var i = 0; i < feats.length; i += 2) {
      at = feats[i]; var fe = feats[i + 1], p = {}, type = 0, g = 0, ge = 0;
      while (at < fe) { var q2 = num(), f2 = q2 >> 3; if (f2 === 2) { var te = num(); te += at; while (at < te) { var k = keys[num()], v = vals[num()]; if (k != null) p[k] = v; } } else if (f2 === 3) type = num(); else if (f2 === 4) { var gl = num(); g = at; ge = at + gl; at = ge; } else skip(q2 & 7); }
      if (g) { at = g; L.push({ t: type, p: p, g: shape(ge, type), e: ext }); }
    }
    at = end;
  }
  return out;
}

/* ── 2 · where things are ── */
var ROUND = 40075016.686, RAD = Math.PI / 180;
function mx(lng) { return lng / 360 + 0.5; }
function my(lat) { var s = Math.sin(lat * RAD); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }
function lngOf(x) { return (x - 0.5) * 360; }
function latOf(y) { return Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / RAD; }
/* the squares that touch a circle around a spot */
function squares(lat, lng, metres, z) {
  var n = Math.pow(2, z), X = mx(lng) * n, Y = my(lat) * n, r = metres / (ROUND * Math.cos(lat * RAD)) * n, out = [];
  for (var y = Math.max(0, Math.floor(Y - r)); y <= Math.min(n - 1, Math.floor(Y + r)); y++) for (var x = Math.floor(X - r); x <= Math.floor(X + r); x++) {
    var cx = Math.max(x, Math.min(X, x + 1)) - X, cy = Math.max(y, Math.min(Y, y + 1)) - Y; if (cx * cx + cy * cy <= r * r) out.push({ z: z, x: ((x % n) + n) % n, y: y, ox: x });
  }
  return out;
}
/* turns a square's own numbers into metres east and north of the spot */
function toMetres(sq, lat, lng, ext) {
  var n = Math.pow(2, sq.z), k = ROUND * Math.cos(lat * RAD) / n, X = mx(lng) * n, Y = my(lat) * n;
  return { ax: (sq.ox - X) * k, ay: (Y - sq.y) * k, s: k / ext };
}
/* the nearest point of a shape: d in metres (0 when the spot is inside an area), x east, y north */
function nearest(f, m) {
  var best = Infinity, bx = 0, by = 0, inside = false, s = m.s, ax = m.ax, ay = m.ay;
  for (var i = 0; i < f.g.length; i++) {
    var P = f.g[i], n = P.length;
    if (f.t === 1 || n === 2) { for (var j = 0; j < n; j += 2) { var x = ax + P[j] * s, y = ay - P[j + 1] * s, d = x * x + y * y; if (d < best) { best = d; bx = x; by = y; } } continue; }
    var x0 = ax + P[0] * s, y0 = ay - P[1] * s;
    for (var q = 2; q < n; q += 2) {
      var x1 = ax + P[q] * s, y1 = ay - P[q + 1] * s, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, -(x0 * dx + y0 * dy) / L)) : 0, px = x0 + t * dx, py = y0 + t * dy, e = px * px + py * py;
      if (e < best) { best = e; bx = px; by = py; }
      if (f.t === 3 && (y0 > 0) !== (y1 > 0) && 0 < (x1 - x0) * -y0 / (y1 - y0) + x0) inside = !inside;
      x0 = x1; y0 = y1;
    }
  }
  return inside ? { d: 0, x: 0, y: 0 } : { d: Math.sqrt(best), x: bx, y: by };
}
var WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function way(x, y) { return WAYS[Math.round(Math.atan2(x, y) / RAD / 45 + 8) % 8]; }

/* ── 3 · what to look for. "far" is how far, in metres, it is still worth saying ── */
function cls(l) { return function (p) { return l.indexOf(p.class) >= 0; }; }
function sub(l) { return function (p) { return l.indexOf(p.subclass) >= 0 || (p.subclass == null && l.indexOf(p.class) >= 0); }; }
var above = function (p) { return p.brunnel !== 'tunnel'; };
var LOOK = [
  { id: 'highway', on: 'transportation', is: function (p) { return above(p) && cls(['motorway', 'trunk'])(p); }, far: 5000, mid: 1, base: 1 },
  { id: 'main', on: 'transportation', is: function (p) { return above(p) && p.class === 'primary'; }, far: 2500, mid: 1, base: 0.85 },
  { id: 'road', on: 'transportation', is: function (p) { return above(p) && p.class === 'secondary'; }, far: 1200, mid: 1, base: 0.7 },
  { id: 'through', on: 'transportation', is: function (p) { return above(p) && p.class === 'tertiary'; }, far: 250, base: 0.4 },
  { id: 'rail', on: 'transportation', is: function (p) { return above(p) && p.class === 'rail' && !p.service && ['funicular', 'preserved'].indexOf(p.subclass) < 0; }, far: 5000, mid: 1, base: 1 },
  { id: 'heritage', on: 'transportation', is: function (p) { return above(p) && p.class === 'rail' && p.subclass === 'preserved'; }, far: 2000, mid: 1, base: 0.5 },
  { id: 'yard', on: 'transportation', is: function (p) { return p.class === 'rail' && p.service === 'yard'; }, far: 1200, base: 0.9 },
  { id: 'tram', on: 'transportation', is: function (p) { return above(p) && p.class === 'transit'; }, far: 400, base: 0.6 },
  { id: 'track', on: 'transportation', is: cls(['raceway']), far: 5000, mid: 1, base: 0.7 },
  { id: 'quarry', on: 'landuse', is: cls(['quarry']), far: 4000, mid: 1, base: 0.85 },
  { id: 'industry', on: 'landuse', is: cls(['industrial']), far: 2000, mid: 1, base: 0.65 },
  { id: 'military', on: 'landuse', is: cls(['military']), far: 5000, mid: 1, base: 0.6 },
  { id: 'stadium', on: 'landuse', is: cls(['stadium']), far: 1500, mid: 1, base: 0.6 },
  { id: 'pitch', on: 'landuse', is: cls(['pitch', 'track']), far: 200, base: 0.35 },
  { id: 'heli', on: 'aeroway', is: cls(['heliport', 'helipad']), far: 1200, base: 0.6 },
  { id: 'fire', on: 'poi', is: sub(['fire_station']), far: 1000, base: 0.6 },
  { id: 'hospital', on: 'poi', is: sub(['hospital']), far: 1000, base: 0.6 },
  { id: 'police', on: 'poi', is: sub(['police']), far: 600, base: 0.4 },
  { id: 'bars', on: 'poi', is: sub(['bar', 'pub', 'nightclub', 'biergarten']), far: 300, base: 0.75, many: 1 },
  { id: 'school', on: 'landuse', is: cls(['school', 'kindergarten']), far: 250, base: 0.45 },
  { id: 'school', on: 'poi', is: sub(['school', 'kindergarten']), far: 250, base: 0.45 },
  { id: 'play', on: 'landuse', is: cls(['playground']), far: 150, base: 0.35 },
  { id: 'dogs', on: 'poi', is: sub(['dog_park']), far: 400, base: 0.5 },
  { id: 'harbour', on: 'poi', is: sub(['ferry_terminal', 'marina', 'dock']), far: 1200, base: 0.55 },
  { id: 'buses', on: 'landuse', is: cls(['bus_station']), far: 300, base: 0.55 },
  { id: 'fuel', on: 'poi', is: sub(['fuel']), far: 200, base: 0.5 },
  { id: 'shops', on: 'landuse', is: cls(['retail', 'commercial']), far: 120, base: 0.45 },
  { id: 'fields', on: 'landcover', is: cls(['farmland']), far: 300, base: 0.4 },
  { id: 'wet', on: 'landcover', is: cls(['wetland']), far: 400, base: 0.3 },
  { id: 'woods', on: 'landcover', is: cls(['wood']), far: 2000, mid: 1, base: 0.5 },
  { id: 'green', on: 'landcover', is: function (p) { return p.class === 'grass' && ['park', 'recreation_ground', 'village_green', 'garden', 'nature_reserve'].indexOf(p.subclass) >= 0; }, far: 1000, base: 0.5 },
  { id: 'reserve', on: 'park', is: cls(['nature_reserve', 'national_park', 'protected_area']), far: 2000, mid: 1, base: 0.5 },
  { id: 'stream', on: 'waterway', is: function (p) { return above(p) && ['river', 'stream', 'canal'].indexOf(p.class) >= 0 && !p.intermittent; }, far: 800, base: 0.45 },
  { id: 'water', on: 'water', is: function (p) { return above(p) && p.class !== 'swimming_pool' && !p.intermittent; }, far: 2000, mid: 1, base: 0.5 }
];
var DRIVE = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service'];

/* ── 4 · looking around. near, mid and far are lists of { sq, layers } ── */
var NEAR = 1200, MID = 5200, FAR = 22000;
function look(lat, lng, near, mid, far) {
  var got = {}, count = {}, other = Infinity, close = 0, own = null, dust = null, roadD = Infinity;
  function pass(set, isMid) {
    set.forEach(function (S) {
      LOOK.forEach(function (R) {
        if (isMid && !R.mid) return;
        (S.layers[R.on] || []).forEach(function (f) {
          if (!R.is(f.p)) return; var m = toMetres(S.sq, lat, lng, f.e), a = nearest(f, m);
          if (a.d > R.far) return;
          if (R.many) { var key = R.id + '|' + (f.p.name || '') + '|' + Math.round(a.x / 5) + '|' + Math.round(a.y / 5); if (!count[key]) { count[key] = 1; count[R.id] = (count[R.id] || 0) + 1; } }
          var g = got[R.id];
          /* the closer squares are drawn more finely, so what they show is kept before what the wider ones show */
          if (g && ((g.fine && isMid) || (g.fine === !isMid && g.d <= a.d))) return;
          got[R.id] = { id: R.id, d: a.d, x: a.x, y: a.y, name: f.p.name || '', far: R.far, base: R.base, fine: !isMid, p: f.p };
        });
      });
    });
  }
  pass(near, false); pass(mid, true);
  near.forEach(function (S) {
    (S.layers.building || []).forEach(function (f) { var a = nearest(f, toMetres(S.sq, lat, lng, f.e)); if (a.d === 0 || a.d < 12) { if (!own || a.d < own.d) { if (own) { other = Math.min(other, own.d); if (own.d <= 100) close++; } own = a; return; } } other = Math.min(other, a.d); if (a.d <= 100) close++; });
    (S.layers.transportation || []).forEach(function (f) { if (f.t !== 2 || DRIVE.indexOf(f.p.class) < 0 || f.p.service === 'driveway') return; var a = nearest(f, toMetres(S.sq, lat, lng, f.e)); if (a.d < roadD) { roadD = a.d; dust = f.p.surface === 'unpaved' ? a : null; } });
  });
  if (dust && roadD <= 80) got.dust = { id: 'dust', d: roadD, x: dust.x, y: dust.y, name: '', far: 80, base: 0.4, fine: true, p: {} };
  /* the name of a road, taken from the names layer close to where the road itself is nearest */
  ['highway', 'main', 'road', 'through'].forEach(function (id) { var g = got[id]; if (!g) return; g.name = nameNear(g, id, near.concat(mid), lat, lng); });
  /* one river, told once: as an area where it is wide enough to be drawn as one, or as a line where it isn't */
  if (got.stream && got.water && (got.water.p.class === 'river' || got.water.d < 60) && Math.abs(got.stream.d - got.water.d) < 250) delete got[got.water.d <= got.stream.d + 60 ? 'stream' : 'water'];
  skies(got, far, lat, lng);
  return { got: got, bars: count.bars || 0, other: isFinite(other) ? other : null, close: close, mapped: !!own };
}
var KIN = { highway: ['motorway', 'trunk'], main: ['primary'], road: ['secondary'], through: ['tertiary'] };
/* in Canada and the United States a numbered road is called a highway, whatever its size */
function numbered(ref, id, lat, lng) { return (id === 'highway' || (/^\d/.test(ref) && lat > 24 && lng < -50) ? 'Highway ' : 'Road ') + ref; }
function nameNear(g, id, sets, lat, lng) {
  var best = 90, name = '';
  sets.forEach(function (S) { (S.layers.transportation_name || []).forEach(function (f) { if (KIN[id].indexOf(f.p.class) < 0) return; var m = toMetres(S.sq, lat, lng, f.e), a = nearest(f, { ax: m.ax - g.x, ay: m.ay - g.y, s: m.s }); if (a.d < best) { best = a.d; name = f.p.name || (f.p.ref ? numbered(f.p.ref, id, lat, lng) : ''); if (f.p.name && f.p.ref && (id === 'highway' || id === 'main')) name = f.p.name.indexOf(f.p.ref) >= 0 ? f.p.name : f.p.name + ' (' + f.p.ref + ')'; } }); });
  return name;
}

/* ── 5 · airports, and whether the home is in line with a runway ── */
var FLY = { international: 20000, regional: 6000, public: 6000, military: 15000, private: 4000, other: 4000 };
function skies(got, far, lat, lng) {
  var ports = [], strips = [];
  far.forEach(function (S) {
    (S.layers.aerodrome_label || []).forEach(function (f) { var a = nearest(f, toMetres(S.sq, lat, lng, f.e)); if (/heli|hospital/i.test(f.p.name || '')) { if (a.d <= 2000 && (!got.heli || a.d < got.heli.d)) got.heli = { id: 'heli', d: a.d, x: a.x, y: a.y, name: '', far: 2000, base: 0.6, fine: true, p: f.p }; return; }
      var k = FLY[f.p.class] ? f.p.class : 'other'; ports.push({ d: a.d, x: a.x, y: a.y, name: f.p['name:en'] || f.p.name || '', kind: k, big: k === 'international' || k === 'military' || (/^[A-Z]{3}$/.test(f.p.iata || '') && !/\b(ranch|farm|airstrip|grass)\b/i.test(f.p.name || '')) }); });   /* some small strips carry a four-letter code in that field */
    (S.layers.aeroway || []).forEach(function (f) { if (f.p.class !== 'runway') return; var m = toMetres(S.sq, lat, lng, f.e); f.g.forEach(function (P) { var r = ends(P, m); if (r && r.L >= 400) strips.push(r); }); });
  });
  ports.sort(function (a, b) { return a.d - b.d; });
  /* a runway cut by the edge of a square comes in two pieces: pieces that share a line are joined */
  var whole = []; strips.forEach(function (r) { var w = whole.filter(function (o) { return Math.abs(Math.sin(o.a - r.a)) < 0.03 && Math.abs((r.x1 - o.x1) * Math.cos(o.a) - (r.y1 - o.y1) * Math.sin(o.a)) < 120 && gap(o, r) < 300; })[0]; if (w) join(w, r); else whole.push(r); });
  ports.forEach(function (p) { if (p.kind === 'international' || p.kind === 'military') return; var own = whole.filter(function (r) { return Math.hypot((r.x1 + r.x2) / 2 - p.x, (r.y1 + r.y2) / 2 - p.y) < 3000; }); if (own.length && own.every(function (r) { return r.L < 1000; })) p.big = false; });   /* a field with only a short runway is a small one */
  var big = ports.filter(function (p) { return p.big && p.d <= Math.max(FLY[p.kind], 12000); })[0], small = ports.filter(function (p) { return !p.big && p.d <= FLY[p.kind]; })[0];
  if (big) got.airport = { id: 'airport', d: big.d, x: big.x, y: big.y, name: big.name, far: Math.max(FLY[big.kind], 12000), base: 0.7, fine: true, p: { class: big.kind } };
  if (small) got.airfield = { id: 'airfield', d: small.d, x: small.x, y: small.y, name: small.name, far: FLY[small.kind], base: 0.5, fine: true, p: { class: small.kind } };
  var line = null; whole.forEach(function (r) {
    var ux = (r.x2 - r.x1) / r.L, uy = (r.y2 - r.y1) / r.L, along = -(r.x1 * ux + r.y1 * uy), side = Math.abs(r.x1 * uy - r.y1 * ux), over = along < 0 ? -along : along - r.L, reach = r.L >= 1800 ? 12000 : r.L >= 900 ? 5000 : 2000;
    if (over < 0) { if (side > 600) return; over = 0; } if (over > reach || side > 500 + over * 0.1) return;
    if (!line || over < line.over) { var e = along < 0 ? [r.x1, r.y1] : along > r.L ? [r.x2, r.y2] : [ux * along + r.x1, uy * along + r.y1]; line = { over: over, x: e[0], y: e[1], L: r.L, r: r }; }
  });
  if (line) {
    var mxx = (line.r.x1 + line.r.x2) / 2, myy = (line.r.y1 + line.r.y2) / 2, port = ports.map(function (p) { return { n: p.name, k: p.kind, d: Math.hypot(p.x - mxx, p.y - myy) }; }).sort(function (a, b) { return a.d - b.d; })[0];
    got.inline = { id: 'inline', d: Math.hypot(line.x, line.y), x: line.x, y: line.y, name: port && port.d < 6000 ? port.n : '', far: 14000, base: line.L < 1800 ? 0.7 : port && port.d < 6000 && port.k === 'international' ? 1.5 : 1.1, fine: true, p: { long: line.L >= 1800 } };
    ['airport', 'airfield'].forEach(function (k) { if (got[k] && got[k].name === got.inline.name) delete got[k]; });
  }
  got.runways = whole;
}
function ends(P, m) { /* the two far ends of a runway, drawn as a line or as an outline */
  var L = -1, r = null, n = P.length, step = Math.max(2, 2 * Math.ceil(n / 80));
  for (var i = 0; i < n; i += step) for (var j = i + step; j < n + step; j += step) { var q = Math.min(j, n - 2), dx = (P[q] - P[i]) * m.s, dy = -(P[q + 1] - P[i + 1]) * m.s, d = Math.hypot(dx, dy); if (d > L) { L = d; r = { x1: m.ax + P[i] * m.s, y1: m.ay - P[i + 1] * m.s, x2: m.ax + P[q] * m.s, y2: m.ay - P[q + 1] * m.s }; } }
  if (!r) return null; r.L = L; r.a = Math.atan2(r.x2 - r.x1, r.y2 - r.y1); return r;
}
function gap(a, b) { return Math.min(Math.hypot(a.x1 - b.x1, a.y1 - b.y1), Math.hypot(a.x1 - b.x2, a.y1 - b.y2), Math.hypot(a.x2 - b.x1, a.y2 - b.y1), Math.hypot(a.x2 - b.x2, a.y2 - b.y2)); }
function join(o, r) { var P = [[o.x1, o.y1], [o.x2, o.y2], [r.x1, r.y1], [r.x2, r.y2]], L = 0; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) { var d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d > L) { L = d; o.x1 = P[i][0]; o.y1 = P[i][1]; o.x2 = P[j][0]; o.y2 = P[j][1]; } } o.L = L; o.a = Math.atan2(o.x2 - o.x1, o.y2 - o.y1); }

/* ── 6 · the length of the day, from the turning of the Earth alone ── */
function dayLength(lat, tilt) { var a = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(tilt * RAD)) / (Math.cos(lat * RAD) * Math.cos(tilt * RAD)); return a >= 1 ? 0 : a <= -1 ? 24 : 2 * Math.acos(a) / RAD / 15; }
function days(lat) { var a = dayLength(lat, 23.44), b = dayLength(lat, -23.44); return { short: Math.min(a, b), long: Math.max(a, b), noon: Math.max(0, 90 - Math.abs(lat) - 23.44) }; }

/* ── 7 · which town glows brightest at night. towns: [name, lat, lng, reach in 100 m, ...] ── */
function glow(lat, lng, towns) {
  var best = null, inside = null; towns.forEach(function (t) {
    var dy = (t[1] - lat) * 111195, dx = (((t[2] - lng + 540) % 360) - 180) * 111195 * Math.cos(lat * RAD), d = Math.hypot(dx, dy), reach = t[3] * 100; if (d > 90000) return;
    var w = reach * reach / Math.pow(Math.max(d, 1500), 2.5); if (reach >= 8000 && d < reach * 0.8 && (!inside || d < inside.d)) inside = { name: t[0], reach: reach, d: d, x: dx, y: dy, r: t[4] }; if (!best || w > best.w) best = { name: t[0], w: w, d: d, x: dx, y: dy, reach: reach, r: t[4] };
  });
  return { best: best, inside: inside };
}

G.AS_AROUND = { read: read, squares: squares, toMetres: toMetres, nearest: nearest, way: way, look: look, days: days, glow: glow, mx: mx, my: my, lngOf: lngOf, latOf: latOf, NEAR: NEAR, MID: MID, FAR: FAR, ROUND: ROUND,
  WANT: { waterway: 1, transportation: 1, transportation_name: 1, landuse: 1, landcover: 1, water: 1, park: 1, poi: 1, building: 1, housenumber: 1, aeroway: 1, aerodrome_label: 1, place: 1 } };
})(typeof window === 'undefined' ? globalThis : window);
