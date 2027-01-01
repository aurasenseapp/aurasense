/* WHAT THIS PHONE KEEPS · Build 267 · 23 December 2026 · the founder with Claude
   The one place that decides what Aurasense keeps on a person's own phone, and how it is checked when it is read back.
   The living map and aurasense.app/keep both use it, so the two can never disagree.
   · Nothing here is ever sent anywhere. This file only reads, checks and joins.
   · Whatever is read back is built again from nothing: only known things, as plain words, numbers and colours. So a copy
     that someone else has touched can carry no harm in.
   · Keys that open anything of Aurasense's own (a switch, a desk) are never on this list, never shown and never copied. */
(function () {
'use strict';
if (window.AS_KEPT) return;
var HEX = /^#[0-9a-fA-F]{3,8}$/, DAY = /^\d{4}-\d\d-\d\d$/, SID = /^[A-Za-z0-9-]{12,64}$/, KEY22 = /^[A-Za-z0-9_-]{22}$/, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function str(v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }
function name(v, n) { return str(v, n).replace(/[<>&"]/g, ''); }                 /* names of things: never any markup */
function num(v) { return isFinite(+v) && v !== null && v !== '' ? +v : 0; }
function int(v, lo, hi) { v = Math.round(num(v)); return Math.max(lo, Math.min(hi, v)); }
function hex(v) { return HEX.test(String(v)) ? v : ''; }
function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function list(v, n, f) { var out = []; (Array.isArray(v) ? v : []).slice(-n).forEach(function (x) { var y = f(x); if (y) out.push(y); }); return out; }
function full(v) { return !(v == null || v === '' || v === 0 || v === false || (Array.isArray(v) ? !v.length : typeof v === 'object' && !Object.keys(v).length)); }
function words(v, n) { return list(v, 60, function (x) { return name(x, n); }); }

/* ── the parts of "as_here": what the living map keeps as it is made ── */
var PARTS = {
  prof: function (p) {
    p = obj(p); var o = {}, q = obj(p.qzDone), n = obj(p.notify);
    ['handle', 'realname', 'address', 'homeCity'].forEach(function (k) { if (str(p[k], 200)) o[k] = str(p[k], 200); });
    ['personality', 'mood', 'sensory', 'spiritual', 'interests'].forEach(function (k) { var a = words(p[k], 80); if (a.length) o[k] = a; });
    ['auraBoost', 'questCount'].forEach(function (k) { if (num(p[k]) > 0) o[k] = Math.min(100000, num(p[k])); });
    var done = {}; Object.keys(q).slice(0, 60).forEach(function (k) { if (q[k] && name(k, 80)) done[name(k, 80)] = 1; }); if (full(done)) o.qzDone = done;
    var cols = [], meta = []; (Array.isArray(p.qzColors) ? p.qzColors : []).slice(-400).forEach(function (c, i, all) {
      var m = obj((Array.isArray(p.qzMeta) ? p.qzMeta : []).slice(-all.length)[i]); if (hex(c)) { cols.push(c); meta.push({ n: name(m.n, 80) || 'Inner reading', t: num(m.t) }); } });
    if (cols.length) { o.qzColors = cols; o.qzMeta = meta; }
    if (full(n)) { var fam = {}; Object.keys(obj(n.fams)).slice(0, 20).forEach(function (k) { if (/^[a-z]{2,20}$/.test(k)) fam[k] = !!n.fams[k]; });
      o.notify = { on: !!n.on, near: !!n.near, nearKm: [1, 5, 25].indexOf(+n.nearKm) >= 0 ? +n.nearKm : 5, senses: list(n.senses, 60, function (x) { return /^[a-z_-]{2,30}$/.test(String(x)) ? x : ''; }), world: !!n.world, fams: fam,
        follows: list(n.follows, 100, function (x) { return name(String(x), 80); }), accords: n.accords !== false, share: n.share !== false, bonds: n.bonds !== false }; }
    return o;
  },
  stories: function (a) { return (Array.isArray(a) ? a : []).slice(0, 40).map(story).filter(Boolean); },   /* the newest is first */
  well: function (a) { return list(a, 500, note); },
  mirror: function (a) { return list(a, 500, note); },
  syncs: function (a) { return list(a, 300, function (s) { s = obj(s); if (!str(s.a, 120) || !str(s.b, 120)) return null;
    return { a: str(s.a, 120), b: str(s.b, 120), scope: int(s.scope, 0, 2), gap: int(s.gap, 0, 3), kind: int(s.kind, 0, 2), syms: words(s.syms, 40).slice(0, 4), c: hex(s.c) || '#c9b8f0', t: num(s.t), st: s.st ? 1 : 0 }; }); },
  given: function (a) { return list(a, 300, function (g) { g = obj(g); if (!name(g.kind, 40)) return null;
    return { kind: name(g.kind, 40), to: str(g.to, 80), place: str(g.place, 160), t: num(g.t), exp: str(g.exp, 500), status: name(g.status, 20) || 'offered' }; }); },
  soul: function (d) { d = obj(d); var o = {}; Object.keys(d).slice(0, 20).forEach(function (k) { if (/^[a-z]{2,20}$/.test(k)) o[k] = list(d[k], 20, hex); }); return o; },
  soulAt: function (d) { d = obj(d); var o = {}; Object.keys(d).slice(0, 20).forEach(function (k) { if (/^[a-z]{2,20}$/.test(k)) o[k] = num(d[k]); }); return o; },
  ops: function (d) { d = obj(d); var o = {}; Object.keys(d).slice(0, 60).forEach(function (k) { var x = obj(d[k]); if (/^\d{1,3}$/.test(k) && name(x.w, 40) && hex(x.c)) o[k] = { w: name(x.w, 40), c: x.c }; }); return o; }
};
function note(x) { x = obj(x); return num(x.t) || str(x.note, 600) ? { t: num(x.t), note: str(x.note, 600) } : null; }
function story(s) {
  s = obj(s); var qs = list(s.qs, 30, function (q) { q = obj(q); return str(q.t, 400) ? (q.prev ? { t: str(q.t, 400), prev: true } : { t: str(q.t, 400) }) : null; });
  var o = { began: num(s.began), at: num(s.at), name: str(s.name, 80), age: str(String(s.age || ''), 3), focus: str(s.focus, 40), qs: qs, idx: int(s.idx, 0, Math.max(0, qs.length - 1)),
    answers: qs.map(function (q, i) { return str((s.answers || [])[i], 20000); }), text: str(s.text, 200000), was: str(s.was, 200000), own: !!s.own };
  return told(o) ? o : null;
}
function told(s) { return !!(s && ((s.answers || []).some(function (a) { return (a || '').trim(); }) || (s.text || '').trim())); }

/* ── everything a copy may hold: how each is checked, and how two of them are joined ── */
function when(x) { return num(x.t) || num(x.at) || 0; }
function byTime(a, b) { return when(a) - when(b); }
function both(a, b, n, same) {                                                    /* every one of each, once */
  var seen = {}, out = []; (b || []).concat(a || []).forEach(function (x) { var k = same ? same(x) : JSON.stringify(x); if (seen[k] != null) { out[seen[k]] = x; return; } seen[k] = out.length; out.push(x); });
  return out.slice(-n);
}
function fill(a, b) { var o = {}; Object.keys(obj(b)).forEach(function (k) { o[k] = b[k]; }); Object.keys(obj(a)).forEach(function (k) { if (full(a[k])) o[k] = a[k]; }); return o; }
function joinHere(a, b) {                                                         /* what is here stays; what is missing comes back */
  a = a || { v: 1 }; b = b || { v: 1 }; var o = { v: 1, at: Date.now(), uid: a.uid || b.uid || '' };
  ['well', 'mirror', 'syncs', 'given'].forEach(function (k) { var x = both(a[k], b[k], k === 'well' || k === 'mirror' ? 500 : 300).sort(byTime); if (x.length) o[k] = x; });
  ['prof', 'soul', 'soulAt', 'ops'].forEach(function (k) { var x = fill(a[k], b[k]); if (full(x)) o[k] = x; });
  /* the same story in both: the one last written in is kept whole */
  var s = {}, order = []; (a.stories || []).concat(b.stories || []).forEach(function (x) { var k = String(x.began || JSON.stringify(x)); if (!s[k]) { s[k] = x; order.push(k); } else if ((x.at || 0) > (s[k].at || 0)) s[k] = x; });
  if (order.length) o.stories = order.map(function (k) { return s[k]; });
  return o;
}
function here(o) { o = obj(o); if (o.v !== 1) return null; var out = { v: 1, at: num(o.at), uid: /^[0-9a-f-]{36}$/.test(String(o.uid)) ? o.uid : '' }, any = false;
  Object.keys(PARTS).forEach(function (k) { var x = PARTS[k](o[k]); if (full(x)) { out[k] = x; any = true; } }); return any ? out : null; }
function arr(n, f, same, newestFirst) {
  return { json: true, clean: function (v) { var a = list(newestFirst && Array.isArray(v) ? v.slice(0, n) : v, n, f); return a.length ? a : null; },
    join: function (a, b) { var o = both(a, b, 1e6, same); if (newestFirst) return o.sort(function (x, y) { return byTime(y, x); }).slice(0, n); return (same ? o : o.sort(byTime)).slice(-n); } };
}
function flag(re) { return { json: false, clean: function (v) { return re.test(String(v)) ? String(v) : null; }, join: function (a, b) { return a || b; } }; }
function place(x) { return isFinite(+x.lat) && isFinite(+x.lng) && Math.abs(+x.lat) <= 90 && Math.abs(+x.lng) <= 180 && x.lat !== null && x.lng !== null; }
var CLOSE = { yes: 'Yes, easily', some: 'Only by some people', no: 'Not once it begins', unknown: 'I don’t know' };   /* can it be closed again? (/corner) */
var KEYS = {
  as_here: { json: true, clean: here, join: joinHere },
  as_living_path: arr(200, function (x) { x = obj(x); return place(x) && str(x.t, 90) ? { id: name(x.id, 20), lat: +x.lat, lng: +x.lng, t: str(x.t, 90), w: str(x.w, 600), d: str(x.d, 30) } : null; }, function (x) { return x.id || x.t + x.d; }),
  as_tj_mine: arr(50, function (x) { x = obj(x); return str(x.choice, 400) || str(x.unfolded, 4000) ? { place: str(x.place, 200), choice: str(x.choice, 400), unfolded: str(x.unfolded, 4000), reflection: str(x.reflection, 2000), mine: 1, at: num(x.at) } : null; }, null, true),
  AS_SHIFTS: arr(300, function (x) { x = obj(x); if (!name(x.s, 40)) return null; var o = { s: name(x.s, 40), moved: x.moved === null ? null : !!x.moved, words: str(x.words, 1000), at: num(x.at) };
    if (place(x)) { o.lat = +x.lat; o.lng = +x.lng; } if (num(x.born)) o.born = num(x.born); if (str(x.gift, 400)) o.gift = str(x.gift, 400); if (x.g != null) o.g = int(x.g, 0, 3); return o; }),
  as_gl_kept: arr(60, function (x) { x = obj(x); return str(x.a, 600) ? { t: num(x.t), q: str(x.q, 400), a: str(x.a, 600) } : null; }),
  as_mr_held: arr(40, function (x) { x = obj(x); return str(x.t, 4000) ? { t: str(x.t, 4000), k: name(x.k, 40), at: num(x.at) } : null; }, function (x) { return x.at + x.t; }, true),
  as_mirror_thread: arr(60, function (x) { x = obj(x); return str(x.found, 600) ? { at: DAY.test(String(x.at)) ? x.at : '', found: str(x.found, 600), step: str(x.step, 300), wiser: str(x.wiser, 400) } : null; }, function (x) { return x.at + x.found; }),
  as_reminding: arr(60, function (x) { x = obj(x); return str(x.text, 280) && name(x.id, 30) ? { id: name(x.id, 30), at: DAY.test(String(x.at)) ? x.at : '', moment: name(x.moment, 20), label: str(x.label, 60), text: str(x.text, 280) } : null; }, function (x) { return x.id; }),
  as_gifts: arr(40, function (x) { x = obj(x); if (!/^[A-Za-z0-9_-]{6,40}$/.test(String(x.id)) || (x.role !== 'got' && x.role !== 'sent')) return null;
    var o = { id: x.id, role: x.role, k: x.k === 'a' ? 'a' : 'g', link: /^[A-Za-z0-9_.-]{1,100000}$/.test(String(x.link)) ? x.link : null, lk: /^[A-Za-z0-9_-]{16}$/.test(String(x.lk)) ? x.lk : '', to: str(x.to, 40), fr: str(x.fr, 40), core: name(x.core, 30), d: DAY.test(String(x.d)) ? x.d : '', at: num(x.at) };
    if (x.dissolved) o.dissolved = true; if (DAY.test(String(x.seen))) o.seen = x.seen; if (/^[A-Za-z0-9_-]{20,400}$/.test(String(x.bk))) o.bk = x.bk; if (x.fresh === true) o.fresh = true;
    if (Array.isArray(x.bg)) o.bg = list(x.bg, 8, function (b) { return UUID.test(String(b)) ? b : ''; }); return o; }, function (x) { return x.role + x.id; }),
  as_gift_name: flag(/^[^<>&"]{1,40}$/),
  as_vesica: { json: true, clean: function (v) { v = obj(v); var o = { tok: KEY22.test(String(v.tok)) ? v.tok : null, d: {} }, d = obj(v.d); Object.keys(d).slice(-400).forEach(function (k) { var x = obj(d[k]); if (!/^\d{1,6}$/.test(k) || !(x.c >= 1 && x.c <= 4)) return;
      o.d[k] = { c: int(x.c, 1, 4), live: x.live ? 1 : 0, pend: x.pend ? 1 : 0, seen: x.seen ? 1 : 0, m: x.m === 0 || x.m === 1 ? x.m : null, fp: name(x.fp, 80), ask: x.ask ? 1 : 0, ai: list(x.ai, 5, function (a) { a = obj(a); return a.k ? { k: int(a.k, 1, 60), c: int(a.c, 1, 4), p: a.p ? 1 : 0 } : null; }) }; });
      return Object.keys(o.d).length ? o : null; }, join: function (a, b) { return { tok: (a && a.tok) || (b && b.tok) || null, d: fill(a && a.d, b && b.d) }; } },
  aurasense_sid: flag(SID),
  as_sids: arr(8, function (x) { return SID.test(String(x)) ? String(x) : null; }, function (x) { return x; }),
  as_heard: arr(20, function (x) { x = obj(x); return KEY22.test(String(x.k)) ? { k: x.k, w: name(x.w, 20), t: num(x.t) } : null; }, function (x) { return x.k; }),
  as_unseen: arr(300, function (x) { return UUID.test(String(x)) ? String(x) : null; }, function (x) { return x; }),
  /* Build 299 · which of other people's lights this phone has shown, so that a light says "before seeing any other" only when it's so; and the weekly question: when it was last asked, where not to ask, and whether to */
  as_seen: arr(400, function (x) { return UUID.test(String(x)) ? String(x) : null; }, function (x) { return x; }),
  as_usual: { json: true, clean: function (v) { v = obj(v); var o = { t: num(v.t), not: list(v.not, 60, function (x) { return UUID.test(String(x)) ? String(x) : ''; }), off: v.off ? 1 : 0 }; return o.t || o.not.length || o.off ? o : null; },
    join: function (a, b) { return a && b ? { t: Math.max(a.t, b.t), not: both(a.not, b.not, 60, function (x) { return x; }), off: a.off || b.off ? 1 : 0 } : a || b || null; } },
  /* Build 278 · homes someone is looking at (Sense Before You Sign): marks, notes, scores for up to three visits */
  as_homes: arr(12, function (x) { x = obj(x); if (!/^h[a-z0-9]{6,16}$/.test(String(x.id))) return null;
    var o = { id: x.id, at: num(x.at), n: str(x.n, 60), m: {}, t: {}, s: {} }, m = obj(x.m), t = obj(x.t), s = obj(x.s), ID = /^[abcdv]\d{1,2}$/;
    Object.keys(m).slice(0, 80).forEach(function (k) { if (ID.test(k) && (m[k] === 1 || m[k] === 2)) o.m[k] = m[k]; });
    Object.keys(t).slice(0, 90).forEach(function (k) { if (ID.test(k) && str(t[k], 600)) o.t[k] = str(t[k], 600); });
    ['1', '2', '3'].forEach(function (v) { var q = obj(s[v]), r = {}; ['snd', 'lgt', 'air', 'vib', 'bod'].forEach(function (k) { var i = int(q[k], 0, 5); if (i) r[k] = i; }); if (full(r)) o.s[v] = r; });
    var h = words(x.h, 40); if (h.length) o.h = h; if (['yes', 'maybe', 'no'].indexOf(x.a) >= 0) o.a = x.a; if (str(x.r, 6000)) o.r = str(x.r, 6000);
    return o.n || full(o.m) || full(o.t) || full(o.s) || o.h || o.a ? o : null; }, function (x) { return x.id; }),
  /* Build 297 · corners someone looked around before something began (aurasense.app/corner), and what unfolded, if they came back to say */
  as_corners: arr(30, function (x) { x = obj(x); if (!str(x.plan, 300).trim()) return null;
    var o = { at: num(x.at), plan: str(x.plan, 300), who: list((Array.isArray(x.who) ? x.who : []).slice(0, 7), 7, function (w) { w = obj(w); return name(w.n, 40) ? { n: name(w.n, 40), un: w.un ? 1 : 0, lit: w.lit ? 1 : 0 } : null; }),
      closed: CLOSE[x.closed] && typeof x.closed === 'string' ? x.closed : '', better: str(x.better, 600) };
    if (num(x.tj)) o.tj = num(x.tj); if (str(x.unfolded, 2000)) o.unfolded = str(x.unfolded, 2000); if (str(x.next, 1000)) o.next = str(x.next, 1000); return o; }, function (x) { return x.at + x.plan; }, true),
  aurasense_calm: flag(/^[01]$/), aurasense_seen_alpha: flag(/^1$/), as_age18: flag(/^1$/)
};
function read(k) { var K = KEYS[k], s = null; if (!K) return null; try { s = localStorage.getItem(k); } catch (e) { return null; } if (s == null) return null; if (!K.json) return K.clean(s); try { return K.clean(JSON.parse(s)); } catch (e) { return null; } }
function write(k, v) { var K = KEYS[k]; if (!K) return false; try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, K.json ? JSON.stringify(v) : String(v)); return true; } catch (e) { return false; } }

window.AS_KEPT = { PARTS: PARTS, KEYS: KEYS, CLOSE: CLOSE, full: full, told: told, here: here, joinHere: joinHere, read: read, write: write, SID: SID };
})();
