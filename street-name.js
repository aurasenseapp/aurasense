/* THE NAME OF A STREET · Build 298 · 1 January 2027 · the founder with Claude
   Which street is this spot on? Worked out on the person's own device, from the open map.
   · The device asks OpenFreeMap for the square of map around the spot, about a kilometre and a half across, as any map does.
     Where in that square the spot is, it tells no one.
   · It gives back the nearest few named streets, each with how far it is and whether it is a short one. When none is close, it
     gives back none. It never guesses.
   · Only streets that many people share. Left out on purpose: motorways, tracks, private roads and driveways, whose name could
     point at a single home, and footpaths.
   · The names are OpenStreetMap's, made by volunteers, and may be kept, with thanks: openstreetmap.org/copyright
   Reading a square is map-squares.js's work; this file only asks, and chooses. */
(function (G) {
'use strict';
var A = G.AS_AROUND, SRC = 'https://tiles.openfreemap.org/', shape = null, held = new Map();
var REACH = 150,        /* metres: further than this, a spot isn't on a street */
    SHORT = 150,        /* metres: a street no longer than this holds only a handful of homes */
    MOST = 4;
var SHARED = ['trunk', 'primary', 'secondary', 'tertiary', 'minor'];
function shared(p) { return SHARED.indexOf(p.class) >= 0 || (p.class === 'path' && p.subclass === 'pedestrian'); }

function get(url, as, tries) {
  var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 9000);
  return fetch(url, { signal: stop.signal, credentials: 'omit' }).then(function (r) {
    if (r.status === 404 || r.status === 204) return as === 'json' ? null : new ArrayBuffer(0);      /* a square with nothing in it */
    if (!r.ok) throw new Error('not reached');
    return as === 'json' ? r.json() : r.arrayBuffer();
  }).then(function (v) { clearTimeout(t); return v; }, function (e) {
    clearTimeout(t); if (!tries) throw e;
    return new Promise(function (ok) { setTimeout(ok, 900); }).then(function () { return get(url, as, tries - 1); });
  });
}
/* where the squares are kept today. Only an address at OpenFreeMap itself is ever followed. */
function address() {
  if (!shape) {
    shape = get(SRC + 'planet', 'json', 1).then(function (j) { var u = j && j.tiles && j.tiles[0]; if (!/^https:\/\/tiles\.openfreemap\.org\/[\w\/.{}-]+$/.test(String(u))) throw new Error('not reached'); return u; });
    shape.catch(function () { shape = null; });
  }
  return shape;
}
function square(s) {
  var k = s.x + '/' + s.y, c = held.get(k); if (c) return c;
  c = address().then(function (u) { return get(u.replace('{z}', s.z).replace('{x}', s.x).replace('{y}', s.y), 'bytes', 1); }).then(function (b) { return b.byteLength ? A.read(b, { transportation_name: 1 }) : {}; });
  c.catch(function () { held.delete(k); }); held.set(k, c); if (held.size > 24) held.delete(held.keys().next().value);
  return c;
}

/* a name as it may be shown and kept: plain words, and never the dot that parts a street from its town */
function plain(p) {
  var t = String(p['name:latin'] || p.name || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>{}|\\\u00b7]/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length >= 2 && t.length <= 60 && /[^\d\s]/.test(t) && !/https?:|www\.|@/i.test(t) ? t : '';
}
/* one street written two ways ("Aoyama-dōri", "Aoyama dori") is one street */
function same(n) { return n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() || n; }
function long(f, s) { var sum = 0; f.g.forEach(function (P) { for (var i = 2; i < P.length; i += 2) sum += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); }); return sum * s; }

function near(lat, lng) {
  var list = A.squares(lat, lng, REACH, 14);
  return Promise.all(list.map(function (s) { return square(s).then(function (L) { return { sq: s, L: L }; }); })).then(function (sets) {
    var got = {};
    sets.forEach(function (S) {
      (S.L.transportation_name || []).forEach(function (f) {
        if (f.t !== 2 || !shared(f.p)) return;
        var n = plain(f.p); if (!n) return;
        var m = A.toMetres(S.sq, lat, lng, f.e), a = A.nearest(f, m), k = same(n), g = got[k] || (got[k] = { name: n, most: 0, d: Infinity, len: 0 }), l = long(f, m.s);
        g.len += l; if (l > g.most) { g.most = l; g.name = n; } if (a.d < g.d) g.d = a.d;
      });
    });
    return Object.keys(got).map(function (k) { return got[k]; }).filter(function (g) { return g.d <= REACH; }).sort(function (a, b) { return a.d - b.d; })
      .slice(0, MOST).map(function (g) { return { name: g.name, d: Math.round(g.d), short: g.len < SHORT }; });
  });
}
G.AS_STREETS = { near: near, REACH: REACH, SHORT: SHORT };
})(window);
