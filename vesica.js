/* ═══════════════════════════════════════════════════════════════════════════════════════════
   THE DAILY VESICA · Build 253 · 10 December 2026 · Karl with Claude
   ───────────────────────────────────────────────────────────────────────────────────────────
   Karl, 10 December 2026: "No one is coming to Aurasense, how do we do this?"
   One sealed symbol a day, the same for everyone. Sense it in a few breaths, choose what you feel
   from four; the next day the seal opens with everyone's matches and misses together.
   Karl's addition: after the opening, each symbol opens into an article written by an AI and
   labelled so. Non-verbal first: anyone arriving later, person or AI, senses the symbol before its
   meaning opens. "This gives the promise of more information behind each sign as a practice for
   sensing context also."
   Karl, on the opening: when the seal opens, the two circles move into each other and light gathers
   in the overlap (the Thirdbeat). Nothing snaps; a phone set to reduce motion is given stillness.

   How this page keeps its promises:
   · It talks to one place only, Aurasense's keeper, through three narrow doors: today's symbol
     (never its meaning), keep one choice for today, open a day that has already ended.
   · No meaning is in this page's code. The keeper refuses to give one out before its day ends.
   · Everything that arrives is treated as a stranger's: checked, trimmed, and placed only as plain
     text. Symbols arrive as plain shapes and numbers, checked one by one and drawn by this page;
     no markup is ever taken in. The browser is told to refuse HTML from script (Trusted Types).
   · The seal is checked on this phone: the sealed words are fingerprinted here and compared with
     the fingerprint that was shown before anyone chose.
   · A choice is counted with no name and no account. Only this phone remembers its own choices.
   · Nothing ranks, and there are no streaks. One symbol a day, on purpose.
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';

/* ── 1 · Small careful helpers ─────────────────────────────────────────────────────────────── */
var $ = function (id) { return document.getElementById(id); };
var SVGNS = 'http://www.w3.org/2000/svg';
var DATERE = /^\d{4}-\d{2}-\d{2}$/, FPRE = /^[0-9a-f]{64}$/, TOKRE = /^[A-Za-z0-9_-]{22}$/;
var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function isInt(n, lo, hi) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= lo && n <= hi; }
function num(n, lo, hi) { return typeof n === 'number' && isFinite(n) && n >= lo && n <= hi; }
function text(s, max) {
  if (typeof s !== 'string') return null;
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, '').trim();
  return (s.length && s.length <= max) ? s : null;
}
function isoTime(s) { return (typeof s === 'string' && s.length <= 40 && !isNaN(Date.parse(s))) ? s : null; }
function setText(el, s) { el.textContent = s == null ? '' : String(s); }
function show(el, on) { el.classList.toggle('hidden', !on); }
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
function make(tag, cls, words) { var e = document.createElement(tag); if (cls) e.className = cls; if (words != null) setText(e, words); return e; }
function svg(tag, attrs) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) if (own(attrs, k)) e.setAttribute(k, String(attrs[k])); return e; }
function firstName(p) { var s = String(p || ''); var i = s.indexOf(','); return (i > 0 ? s.slice(0, i) : s).trim() || 'Its proposer'; }

/* ── 2 · The keeper: three narrow doors ────────────────────────────────────────────────────── */
var GATE = window.AURASENSE_GATE || {};
var KEEPER = (typeof GATE.url === 'string' && /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(GATE.url) &&
  typeof GATE.key === 'string' && /^sb_publishable_[A-Za-z0-9_-]+$/.test(GATE.key)) ? { url: GATE.url, key: GATE.key } : null;
function keeper(door, body) {
  if (!KEEPER || !window.fetch) { var n = new Error('keeper'); n.away = true; return Promise.reject(n); }
  var ctl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
  return fetch(KEEPER.url + '/rest/v1/rpc/' + door, {
    method: 'POST',
    headers: { 'apikey': KEEPER.key, 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body || {}), credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'error', mode: 'cors',
    signal: ctl ? ctl.signal : undefined
  }).then(function (r) {
    clearTimeout(timer);
    if (r.ok) return r.json();
    return r.json().then(function (j) { return j; }, function () { return null; }).then(function (j) {
      var e = new Error('keeper');
      e.status = r.status;
      e.missing = r.status === 404;                     /* the doors are not built yet */
      e.away = r.status === 408 || r.status === 429 || r.status >= 500;
      e.word = (j && typeof j.message === 'string') ? j.message.slice(0, 40) : '';
      throw e;
    });
  }, function () { clearTimeout(timer); var e = new Error('keeper'); e.away = true; throw e; });
}

/* ── 3 · Symbols: plain shapes and numbers, checked one by one, drawn here ─────────────────── */
var TONES = { pearl: '#efe6ff', violet: '#b9acff', pink: '#ffb8d3', gold: '#ffe7a3', mist: '#9a8fb3', dusk: '#7d7396',
  deep: '#5f5778', sky: '#a9d4f5', rose: '#f08bb4', iris: '#8f7cf5', leaf: '#b0e48b', amber: '#f6b26b', sea: '#aee0d8', white: '#ffffff' };
var DRE = /^[MmLlHhVvCcSsQqTtAaZz0-9 ,.\-]{1,900}$/;
function tone(t) { return (typeof t === 'string' && own(TONES, t)) ? TONES[t] : null; }
function readSymbol(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  var V = s.view;
  if (!isInt(V, 40, 400) || !Array.isArray(s.shapes) || !s.shapes.length || s.shapes.length > 32) return null;
  var lo = -V, hi = V * 2, out = [];
  for (var i = 0; i < s.shapes.length; i++) {
    var x = s.shapes[i]; if (!x || typeof x !== 'object') return null;
    var c = tone(x.tone); if (!c) return null;
    var w = x.w == null ? 2 : x.w, f = x.fill == null ? 0 : x.fill;
    if (!num(w, 0.3, 16) || !num(f, 0, 1)) return null;
    var y = { t: x.t, c: c, w: w, f: f };
    if (x.t === 'circle' || x.t === 'dot') {
      if (!num(x.cx, lo, hi) || !num(x.cy, lo, hi) || !num(x.r, 0.5, V)) return null;
      y.cx = x.cx; y.cy = x.cy; y.r = x.r;
      if (x.t === 'circle' && x.meet != null) { if (!num(x.meet, -V, V)) return null; y.meet = x.meet; y.rt = tone(x.rt) || c; }
    } else if (x.t === 'ellipse') {
      if (!num(x.cx, lo, hi) || !num(x.cy, lo, hi) || !num(x.rx, 0.5, V) || !num(x.ry, 0.5, V)) return null;
      y.cx = x.cx; y.cy = x.cy; y.rx = x.rx; y.ry = x.ry; y.rot = num(x.rot, -360, 360) ? x.rot : 0;
    } else if (x.t === 'path') {
      if (typeof x.d !== 'string' || !DRE.test(x.d)) return null;
      y.d = x.d;
    } else return null;
    out.push(y);
  }
  return { view: V, alt: text(s.alt, 300) || 'Today’s symbol', shapes: out };
}
var uid = 0;
/* Draws a symbol into a fresh <svg>. Returns the parts the opening needs. */
function drawSymbol(sym, host) {
  clear(host);
  var V = sym.view, id = 'v' + (++uid);
  var root = svg('svg', { viewBox: '0 0 ' + V + ' ' + V, 'class': 'sym', role: 'img', 'aria-label': sym.alt });
  var defs = svg('defs', {});
  root.appendChild(defs);
  var under = svg('g', {}); root.appendChild(under);          /* the seal's two lights and the overlap, behind */
  var breath = svg('g', { 'class': REDUCED ? '' : 'breath' }); root.appendChild(breath);
  var meets = [];
  sym.shapes.forEach(function (x) {
    var e;
    if (x.t === 'dot') e = svg('circle', { cx: x.cx, cy: x.cy, r: x.r, fill: x.c });
    else if (x.t === 'circle') e = svg('circle', { cx: x.cx, cy: x.cy, r: x.r, stroke: x.c, 'stroke-width': x.w, fill: x.c, 'fill-opacity': x.f });
    else if (x.t === 'ellipse') e = svg('ellipse', { cx: x.cx, cy: x.cy, rx: x.rx, ry: x.ry, stroke: x.c, 'stroke-width': x.w, fill: x.c, 'fill-opacity': x.f,
      transform: x.rot ? 'rotate(' + x.rot + ' ' + x.cx + ' ' + x.cy + ')' : '' });
    else e = svg('path', { d: x.d, stroke: x.c, 'stroke-width': x.w, fill: x.f ? x.c : 'none', 'fill-opacity': x.f, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    if (x.meet != null && meets.length < 2) { e.setAttribute('class', 'mv'); meets.push({ el: e, x: x }); }
    breath.appendChild(e);
  });
  host.appendChild(root);
  return { root: root, defs: defs, under: under, breath: breath, meets: meets, id: id, V: V };
}

/* The Thirdbeat: the two circles move into each other, and light gathers in the overlap.
   If the symbol carries its own two meeting circles (Day 1), they meet. Otherwise the seal's
   two lights come in from either side, behind it. Calls done() when the light has gathered. */
function thirdbeat(d, done) {
  var V = d.V, lens, moves = [];
  if (d.meets.length >= 2) {
    var a = d.meets[0].x, b = d.meets[1].x;
    lens = overlap(d, { x: a.cx + a.meet, y: a.cy }, a.r, { x: b.cx + b.meet, y: b.cy }, b.r);
    if (lens) d.breath.insertBefore(lens, d.breath.firstChild);       /* it breathes with them */
    d.meets.forEach(function (m) {
      moves.push(function () {
        m.el.style.transform = 'translate(' + m.x.meet + 'px,0)';
        m.el.style.stroke = m.x.rt; m.el.style.fill = m.x.rt; m.el.style.fillOpacity = '0.16';
      });
    });
  } else {
    var R = V * 0.23, cy = V / 2, far = V * 0.36;
    var L = svg('circle', { cx: V / 2 - R / 2 - far, cy: cy, r: R, stroke: TONES.violet, 'stroke-width': 1.2, fill: TONES.iris, 'fill-opacity': 0.12, 'class': 'mv' });
    var Rr = svg('circle', { cx: V / 2 + R / 2 + far, cy: cy, r: R, stroke: TONES.pink, 'stroke-width': 1.2, fill: TONES.rose, 'fill-opacity': 0.12, 'class': 'mv' });
    L.style.opacity = '0'; Rr.style.opacity = '0';
    d.under.appendChild(L); d.under.appendChild(Rr);
    lens = overlap(d, { x: V / 2 - R / 2, y: cy }, R, { x: V / 2 + R / 2, y: cy }, R);
    if (lens) d.under.appendChild(lens);
    moves.push(function () { L.style.transform = 'translate(' + far + 'px,0)'; Rr.style.transform = 'translate(' + (-far) + 'px,0)'; });
    if (REDUCED) { moves.forEach(function (f) { f(); }); moves = []; }
    later(function () { L.style.opacity = '0.75'; Rr.style.opacity = '0.75'; }, 80);
    later(function () { L.style.opacity = '0.45'; Rr.style.opacity = '0.45'; }, REDUCED ? 2400 : 3400);   /* the symbol stays clear */
  }
  if (REDUCED) {
    /* stillness: the circles fade, are found already met, and fade back in. Nothing travels. */
    if (moves.length) {
      later(function () { d.meets.forEach(function (m) { m.el.style.opacity = '0'; }); }, 80);
      later(function () { moves.forEach(function (f) { f(); }); d.meets.forEach(function (m) { m.el.style.opacity = '1'; }); }, 1300);
    }
  } else later(function () { moves.forEach(function (f) { f(); }); }, 80);
  var meetTime = REDUCED ? 2300 : 2800;
  later(function () {
    if (!lens) return;
    lens.style.opacity = '0.92';
    if (!REDUCED) lens.setAttribute('class', 'lens beat');
  }, meetTime);
  later(done, meetTime + (REDUCED ? 900 : 1400));
}
/* The overlap of two circles, filled with gathering light, drawn where they will meet. */
function overlap(d, A, r1, B, r2) {
  var dist = Math.hypot(B.x - A.x, B.y - A.y);
  if (!(dist < r1 + r2) || dist <= Math.abs(r1 - r2)) return null;
  var k = (r1 * r1 - r2 * r2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(r1 * r1 - k * k, 1));
  var mx = A.x + k * (B.x - A.x) / dist, my = A.y + k * (B.y - A.y) / dist, n = ++uid;
  var grad = svg('radialGradient', { id: d.id + 'g' + n, gradientUnits: 'userSpaceOnUse', cx: mx, cy: my, r: h * 1.05 });
  grad.appendChild(svg('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '1' }));
  grad.appendChild(svg('stop', { offset: '45%', 'stop-color': '#fff4fa', 'stop-opacity': '.8' }));
  grad.appendChild(svg('stop', { offset: '100%', 'stop-color': '#ffd1e3', 'stop-opacity': '.12' }));
  var clip = svg('clipPath', { id: d.id + 'c' + n });
  clip.appendChild(svg('circle', { cx: A.x, cy: A.y, r: r1 }));
  d.defs.appendChild(grad); d.defs.appendChild(clip);
  var g = svg('g', { 'class': 'lens' });
  g.style.opacity = '0';
  g.appendChild(svg('circle', { cx: B.x, cy: B.y, r: r2, fill: 'url(#' + d.id + 'g' + n + ')', 'clip-path': 'url(#' + d.id + 'c' + n + ')' }));
  return g;
}

/* ── 4 · Kept on this phone, and nowhere else ──────────────────────────────────────────────── */
var KEY = 'as_vesica';
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function b64u(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function loadMine() {
  var m; try { m = JSON.parse(lsGet(KEY) || '{}'); } catch (e) { m = {}; }
  if (!m || typeof m !== 'object' || Array.isArray(m)) m = {};
  var out = { tok: (typeof m.tok === 'string' && TOKRE.test(m.tok)) ? m.tok : null, d: {} };
  var d = (m.d && typeof m.d === 'object') ? m.d : {};
  Object.keys(d).slice(-400).forEach(function (k) {
    var x = d[k], n = +k;
    if (!isInt(n, 1, 100000) || !x || typeof x !== 'object' || !isInt(x.c, 1, 4)) return;
    out.d[n] = { c: x.c, live: x.live ? 1 : 0, pend: x.pend ? 1 : 0, seen: x.seen ? 1 : 0,
      m: (x.m === 0 || x.m === 1) ? x.m : null, fp: (typeof x.fp === 'string' && FPRE.test(x.fp)) ? x.fp : '' };
  });
  if (!out.tok && window.crypto && window.crypto.getRandomValues) {
    var b = new Uint8Array(16); window.crypto.getRandomValues(b); out.tok = b64u(b).slice(0, 22);
  }
  return out;
}
var mine = loadMine();
function saveMine() { lsSet(KEY, JSON.stringify(mine)); }

/* ── 5 · Reading what the keeper sends ─────────────────────────────────────────────────────── */
function readToday(t) {
  if (!t || typeof t !== 'object') return null;
  var sym = readSymbol(t.symbol), opts = Array.isArray(t.options) && t.options.length === 4 ? t.options.map(function (o) { return text(o, 60); }) : null;
  if (!isInt(t.day_no, 1, 100000) || !DATERE.test(String(t.on)) || !sym || !opts || opts.indexOf(null) >= 0 ||
      typeof t.fingerprint !== 'string' || !FPRE.test(t.fingerprint)) return null;
  return { day: t.day_no, on: t.on, sym: sym, options: opts, fp: t.fingerprint, proposer: text(t.proposer, 120) || '', opensAt: isoTime(t.opens_at) };
}
function readNext(x) {
  if (!x || typeof x !== 'object' || !isInt(x.day_no, 1, 100000) || typeof x.fingerprint !== 'string' || !FPRE.test(x.fingerprint)) return null;
  return { day: x.day_no, fp: x.fingerprint, proposer: text(x.proposer, 120) || '', at: isoTime(x.arrives_at) };
}
function readOpened(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 60).filter(function (x) { return x && isInt(x.day_no, 1, 100000) && DATERE.test(String(x.on)); })
    .map(function (x) { return { day: x.day_no, on: x.on }; });
}
function readOpen(o) {
  var t = readToday(o); if (!t) return null;
  var counts = Array.isArray(o.counts) && o.counts.length === 4 && o.counts.every(function (n) { return isInt(n, 0, 1e9); }) ? o.counts : null;
  var sealed = text(o.sealed, 1200), meaning = text(o.meaning, 400), title = text(o.article_title, 120), by = text(o.article_by, 120);
  var article = (typeof o.article === 'string' && o.article.length <= 6000) ? o.article.split(/\n\s*\n/).map(function (p) { return text(p, 3000); }).filter(Boolean).slice(0, 30) : null;
  if (!counts || !sealed || !meaning || !isInt(o.match, 1, 4) || !article) return null;
  t.counts = counts; t.sealed = sealed; t.meaning = meaning; t.match = o.match; t.title = title || 'What it opens into'; t.by = by || 'an AI'; t.article = article;
  return t;
}

/* ── 6 · Dates and times, shown in the person's own time ───────────────────────────────────── */
function dayName(on) {
  var p = String(on).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
  try { return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return on; }
}
function whenLocal(iso) {
  var t = Date.parse(iso); if (isNaN(t)) return '';
  var d = new Date(t), now = new Date(), time;
  try { time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); } catch (e) { time = d.toTimeString().slice(0, 5); }
  var diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  if (diff === 0) return 'today at ' + time;
  if (diff === 1) return 'tomorrow at ' + time;
  try { return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + time; } catch (e) { return time; }
}

/* ── 7 · One thing at a time ───────────────────────────────────────────────────────────────── */
var current = $('s-wait'), timers = [];
function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
function go(id) {
  timers.forEach(clearTimeout); timers = [];
  var next = $(id); if (next === current) return;
  var prev = current; current = next;
  if (prev) {
    prev.classList.remove('shown'); prev.classList.add('leaving');
    setTimeout(function () { if (prev !== current) prev.classList.remove('on', 'leaving'); }, REDUCED ? 600 : 800);
  }
  next.classList.remove('leaving'); next.classList.add('on');
  window.scrollTo(0, 0);
  requestAnimationFrame(function () { requestAnimationFrame(function () {
    next.classList.add('shown');
    var h = next.querySelector('[tabindex="-1"]'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) {} }
  }); });
}
function slowIn(el, ms) { el.classList.remove('up'); later(function () { el.classList.add('up'); }, ms); }
function fpButton(btn, fp, lead) {
  var short = fp.slice(0, 8) + ' ' + fp.slice(8, 16) + '…', open = false;
  setText(btn, lead + short);
  btn.setAttribute('aria-label', lead + 'tap to see it whole');
  btn.onclick = function () { open = !open; setText(btn, lead + (open ? fp : short)); };
}

/* ── 8 · The day as it stands ──────────────────────────────────────────────────────────────── */
var state = { today: null, next: null, opened: [] };
function arrive() {
  go('s-wait');
  keeper('vesica_today').then(function (j) {
    state.today = readToday(j && j.today); state.next = readNext(j && j.next); state.opened = readOpened(j && j.opened);
    Object.keys(mine.d).forEach(function (k) {
      var r = mine.d[k];
      if (r.pend && !(state.today && state.today.day === +k)) { r.pend = 0; r.live = 0; }
    });
    saveMine();
    sendPending();
    var asked = /^#day=(\d{1,6})$/.exec(location.hash || '');
    if (asked && state.opened.some(function (x) { return x.day === +asked[1]; })) return pastDay(+asked[1]);
    var unseen = state.opened.filter(function (x) { var r = mine.d[x.day]; return r && r.live && !r.seen; })[0];
    if (unseen) return pastDay(unseen.day, true);
    home();
  }, function (e) { rest(e.missing ? 'notready' : 'away'); });
}
function home() {
  var t = state.today;
  if (!t) return rest(state.next ? 'between' : 'none');
  if (mine.d[t.day]) return kept();
  sense(t, false);
}

/* Sensing: the symbol alone first; the four choices rise after a few breaths. */
function sense(t, late) {
  setText($('senseDay'), late ? 'Day ' + t.day + ' · ' + dayName(t.on) + ' · already opened' : 'Day ' + t.day + ' · ' + dayName(t.on));
  setText($('senseTitle'), late ? 'Sense it first' : 'The Daily Vesica');
  drawSymbol(t.sym, $('senseStage'));
  fpButton($('senseFp'), t.fp, 'Sealed by ' + firstName(t.proposer) + ' · fingerprint ');
  setText($('senseStatus'), '');
  var box = $('senseChoices'); clear(box);
  t.options.forEach(function (o, i) {
    var b = make('button', 'choice', o); b.type = 'button';
    b.onclick = function () { choose(t, i + 1, late, box); };
    box.appendChild(b);
  });
  var hint = $('senseHint'), ask = $('senseAskWrap');
  hint.classList.add('up'); ask.classList.remove('up'); show(ask, true);
  go('s-sense');
  later(function () { hint.classList.remove('up'); }, 5200);
  slowIn(ask, 6000);
}
function choose(t, c, late, box) {
  Array.prototype.forEach.call(box.children, function (b) { b.disabled = true; });
  mine.d[t.day] = { c: c, live: late ? 0 : 1, pend: late ? 0 : 1, seen: 0, m: null, fp: t.fp };
  saveMine();
  if (late) return reveal(t, true);
  setText($('senseStatus'), 'Keeping it…');
  sendOne(t.day).then(kept, kept);
}
function sendOne(day) {
  var r = mine.d[day];
  if (!r || !r.pend || !mine.tok) return Promise.resolve();
  return keeper('vesica_sense', { p_day_no: day, p_choice: r.c, p_token: mine.tok }).then(function (w) {
    if (w === 'kept' || w === 'already') { r.pend = 0; saveMine(); }
  }, function (e) {
    if (e.word === 'not today') { r.pend = 0; r.live = 0; saveMine(); }   /* its day ended before it arrived: yours alone */
  });
}
function sendPending() {
  var t = state.today;
  if (t && mine.d[t.day] && mine.d[t.day].pend) sendOne(t.day);
}

/* After choosing today */
function kept() {
  var t = state.today, r = t && mine.d[t.day];
  if (!t || !r) return home();
  setText($('keptDay'), 'Day ' + t.day + ' · ' + dayName(t.on));
  setText($('keptTitle'), r.pend ? 'Kept on this phone.' : 'Your sense is kept.');
  drawSymbol(t.sym, $('keptStage'));
  setText($('keptWhat'), 'You sensed: ' + t.options[r.c - 1] + '. ' + (r.pend
    ? 'It will join everyone’s as soon as Aurasense can be reached.'
    : (r.live ? 'It is counted with everyone’s, with no name.' : 'It reached the keeper after its day, so it is yours alone.')));
  setText($('keptWhen'), t.opensAt ? 'The seal opens ' + whenLocal(t.opensAt) + ', your time.' : 'The seal opens when this day ends.');
  fpButton($('keptFp'), t.fp, 'Fingerprint of the seal · ');
  setText($('shareStatus'), '');
  show($('keptDaysBtn'), state.opened.length > 0);
  go('s-kept');
}

/* Between days, not ready yet, or unreachable: say so honestly. */
function rest(kind) {
  var title = $('restTitle'), words = $('restText'), fpb = $('restFp');
  show(fpb, false); show($('restRetryBtn'), false); show($('restDaysBtn'), state.opened.length > 0);
  if (kind === 'notready') { setText(title, 'Almost here'); setText(words, 'The first symbol of the Daily Vesica is being sealed. Come back soon.'); }
  else if (kind === 'away') { setText(title, 'Not reachable just now'); setText(words, 'Aurasense could not be reached. Nothing is lost.'); show($('restRetryBtn'), true); }
  else if (kind === 'between' && state.next) {
    setText(title, 'Day ' + state.next.day + ' is on its way');
    setText(words, state.next.at ? 'It arrives ' + whenLocal(state.next.at) + ', your time. Its seal is already set:' : 'Its seal is already set:');
    fpButton(fpb, state.next.fp, 'Sealed by ' + firstName(state.next.proposer) + ' · fingerprint '); show(fpb, true);
  } else { setText(title, 'The next symbol is being sealed'); setText(words, 'Come back tomorrow. Days already opened are waiting to be sensed.'); }
  go('s-rest');
}

/* ── 9 · A day already opened: sense first, then the seal opens ────────────────────────────── */
var opening = null;
function pastDay(day, fromArrival) {
  go('s-wait');
  keeper('vesica_open', { p_day_no: day }).then(function (o) {
    var t = readOpen(o);
    if (!t) return rest(state.today ? 'none' : (state.next ? 'between' : 'none'));
    opening = { fromArrival: !!fromArrival };
    if (mine.d[t.day]) reveal(t, !mine.d[t.day].live);
    else sense(t, true);
  }, function (e) { rest(e.missing ? 'notready' : 'away'); });
}
function sha256hex(s) {
  if (!(window.crypto && window.crypto.subtle && window.TextEncoder)) return Promise.reject(new Error('no crypto'));
  return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (buf) {
    var b = new Uint8Array(buf), h = ''; for (var i = 0; i < b.length; i++) h += ('0' + b[i].toString(16)).slice(-2); return h;
  });
}
function reveal(t, late) {
  var r = mine.d[t.day], hit = r.c === t.match, who = firstName(t.proposer);
  r.seen = 1; r.m = hit ? 1 : 0; saveMine();
  setText($('openDay'), 'Day ' + t.day + ' · ' + dayName(t.on) + ' · the seal opens');
  var v = $('openVerdict');
  v.className = 'verdict ' + (hit ? 'match' : 'miss'); setText(v, hit ? 'A match' : 'Not a match, this time');
  setText($('openYou'), hit ? 'You sensed what ' + who + ' sealed: “' + t.options[t.match - 1] + '”.'
    : 'You sensed “' + t.options[r.c - 1] + '”. ' + who + ' sealed “' + t.options[t.match - 1] + '”.');
  setText($('openMeaning'), t.meaning);
  setText($('openMiss'), hit ? '' : 'A miss is not a failure. It shows where meaning has not yet passed between us.');
  show($('openMiss'), !hit);
  /* the seal, checked here on this phone */
  var check = $('openCheck'); setText(check, 'Checking the seal…');
  sha256hex(t.sealed).then(function (h) {
    var ok = h === t.fp && (!r.fp || r.fp === t.fp) && t.sealed.indexOf('Matching choice: ' + t.options[t.match - 1]) >= 0;
    setText(check, ok ? (r.fp ? '✓ The seal opened. Its fingerprint matches the one shown before you chose.'
                              : '✓ The seal opened. The sealed words match their fingerprint.')
                      : 'This seal does not match its fingerprint. Please tell Aurasense: hello@aurasense.app');
  }, function () { setText(check, 'This phone cannot check fingerprints. The sealed words are below, to check anywhere.'); });
  var sb = $('openSealedBtn'), sp = $('openSealed');
  setText(sp, t.sealed); show(sp, false); setText(sb, 'Show the sealed words');
  sb.onclick = function () { var on = sp.classList.contains('hidden'); show(sp, on); setText(sb, on ? 'Hide the sealed words' : 'Show the sealed words'); };
  /* everyone, together */
  var total = t.counts.reduce(function (a, b) { return a + b; }, 0), matched = t.counts[t.match - 1];
  setText($('openEveryone'), total === 0 ? 'No one sensed it on its day.'
    : (total === 1 ? 'One person sensed it on its day.' : total + ' people sensed it on its day.'));
  var lights = $('openLights'); clear(lights); show(lights, total > 0);
  var most = Math.max.apply(null, t.counts.concat([1]));
  t.counts.forEach(function (n, i) {
    var cell = make('div', 'light'), size = Math.round(16 + 50 * Math.sqrt(n / most));
    var orb = make('div', 'orb' + (i === t.match - 1 ? ' hit' : ''));
    orb.style.width = size + 'px'; orb.style.height = size + 'px';
    cell.appendChild(orb); cell.appendChild(make('b', '', String(n))); cell.appendChild(make('span', '', t.options[i]));
    lights.appendChild(cell);
  });
  var chance = Math.round(total / 4);
  setText($('openChance'), total === 0 ? 'By chance alone, about 1 in 4 would match.'
    : matched + ' matched. By chance alone, about ' + (chance === 1 ? 'one would' : chance + ' would') + '.' +
      (total < 12 ? ' Early days: with only a few senses, the count can’t show much yet.' : ''));
  setText($('openLate'), late ? 'You sensed it after its day, so your choice is yours alone: it isn’t in the count.' : '');
  show($('openLate'), late);
  $('openReadBtn').onclick = function () { article(t); };
  setText($('openNextBtn'), state.today && !mine.d[state.today.day] ? 'Today’s symbol' : (state.opened.length > 1 ? 'Days already opened' : 'Back'));
  $('openNextBtn').onclick = afterOpening;
  /* the opening itself */
  var body = $('openBody'); body.classList.remove('up');
  var drawn = drawSymbol(t.sym, $('openStage'));
  go('s-open');
  later(function () {
    thirdbeat(drawn, function () { body.classList.add('up'); try { v.focus({ preventScroll: true }); } catch (e) {} });
  }, 500);
}
function afterOpening() {
  if (state.today && !mine.d[state.today.day]) return sense(state.today, false);
  if (state.opened.length > 1) return days();
  home();
}
function article(t) {
  setText($('artBy'), 'Written by ' + t.by);
  setText($('artTitle'), t.title);
  var body = $('artBody'); clear(body);
  t.article.forEach(function (p) { body.appendChild(make('p', '', p)); });
  setText($('artNextBtn'), state.today && !mine.d[state.today.day] ? 'Today’s symbol' : 'Back');
  show($('artDaysBtn'), state.opened.length > 1);
  go('s-article');
}
function days() {
  var grid = $('daysGrid'); clear(grid);
  state.opened.forEach(function (x) {
    var r = mine.d[x.day], b = make('button', 'day'); b.type = 'button';
    b.appendChild(make('span', '', String(x.day)));
    var p = String(x.on).split('-');
    b.appendChild(make('small', '', r ? (r.m === 1 ? 'matched' : 'sensed') : new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })));
    b.setAttribute('aria-label', 'Day ' + x.day + ', ' + dayName(x.on) + (r ? ', already sensed' : ''));
    b.onclick = function () { pastDay(x.day); };
    grid.appendChild(b);
  });
  go('s-days');
}

/* ── 10 · Sharing, spoiling nothing: a row of soft lights ──────────────────────────────────── */
function shareText() {
  var t = state.today, live = Object.keys(mine.d).map(Number).filter(function (n) { return mine.d[n].live; }).sort(function (a, b) { return a - b; }).slice(-7);
  var row = live.map(function (n) { var r = mine.d[n]; return r.m === 1 ? '🌕' : r.m === 0 ? '🌑' : '🌗'; }).join('');
  return 'The Daily Vesica' + (t ? ' · Day ' + t.day : '') + '\n' + row + '\nWhat do you sense?\nhttps://aurasense.app/vesica';
}
$('shareBtn').onclick = function () {
  var words = shareText(), st = $('shareStatus');
  if (navigator.share) {
    navigator.share({ text: words }).then(function () { setText(st, 'Shared. Nothing was spoiled.'); }, function () {});
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(words).then(function () { setText(st, 'Copied. Paste it anywhere: it spoils nothing.'); },
      function () { setText(st, words); });
  } else setText(st, words);
};

/* ── 11 · The doors between screens ────────────────────────────────────────────────────────── */
var back = null;
$('aboutBtn').onclick = function () { if (current !== $('s-about')) back = current.id; go('s-about'); };
$('aboutBackBtn').onclick = function () { if (back && back !== 's-wait') go(back); else home(); };
$('keptDaysBtn').onclick = days;
$('restDaysBtn').onclick = days;
$('artDaysBtn').onclick = days;
$('daysBackBtn').onclick = home;
$('artNextBtn').onclick = afterOpening;
$('restRetryBtn').onclick = arrive;
window.addEventListener('hashchange', function () { var m = /^#day=(\d{1,6})$/.exec(location.hash || ''); if (m) pastDay(+m[1]); });

if (!(window.crypto && window.crypto.getRandomValues)) { rest('away'); return; }
saveMine();
arrive();
})();
