/* THE OPEN HAND · Build 262 · 22 December 2026 · the founder with Claude
   This file makes one long page into one thing at a time, lights the hand, says what each answer could mean, and draws the There and Back picture.
   It speaks to no server: the page's own rules make the browser refuse any connection. What a person chooses here is
   kept in their own browser only, and an unfinished drawing is let go of after a day. */
(function () {
'use strict';
var doc = document, root = doc.documentElement, SVG = 'http://www.w3.org/2000/svg';
function $(id) { return doc.getElementById(id); }
function all(sel, at) { return Array.prototype.slice.call((at || doc).querySelectorAll(sel)); }
function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function svgEl(tag, at) { var e = doc.createElementNS(SVG, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }

/* ── 1 · What is remembered, on this device only ─────────────────────────────────────────────── */
var KEY = 'as_open_hand', DAY = 86400000;
var SIGNS = ['thumb', 'first', 'long', 'ring', 'little'];
var SAID = { open: 'Good answer', closed: 'Not yet', unsure: 'Can’t tell yet' };
function asks(k) { return doc.querySelector('#row-' + k + ' .q').firstChild.textContent; }          /* the question, read from the page, so it is only ever written once */
var DIRS = ['softer', 'heavier', 'slower', 'more sudden', 'quieter', 'brighter', 'more alone', 'closer to someone'];
/* The twenty symbols, copied from alphasense.json as plain shapes: name, colour, shapes
   (p path · c circle: x, y, r, strength, filled · e tilted ellipse · r rounded square). */
var SYMS = [
  ["Stress","#d6877e",[["r",14,14,20,20,3,1],["c",24,24,2.8,1,1],["p","M24 14v4M24 34v-4M14 24h4M34 24h-4",0.6]]],
  ["Wonder","#d8b8ff",[["c",22,26,3,1,1],["e",26,22,12,7,-24,1]]],
  ["Loneliness","#809ad7",[["c",15,32,3.2,1,1],["c",15,32,8,0.25,0],["c",34,13,1.4,0.4,0],["c",38.5,17.5,1.1,0.35,0],["c",35.5,21.5,1,0.3,0]]],
  ["Peace","#aee0d8",[["c",24,24,11,1,0],["p","M17 24h14",1]]],
  ["Joy","#ffcf6e",[["c",24,30,3,1,1],["p","M24 26 C 23 20, 20 16, 15 11",1],["p","M24 26 C 24 19, 24 14, 24 8",1],["p","M24 26 C 25 20, 28 16, 33 11",1]]],
  ["Fear","#997dd7",[["c",24,24,3,1,1],["c",24,24,8,0.6,0],["p","M24 6v6M24 42v-6M6 24h6M42 24h-6",1],["p","M21 9l3 3 3-3M21 39l3-3 3 3M9 21l3 3-3 3M39 21l-3 3 3 3",0.7]]],
  ["Belonging","#f6b26b",[["p","M15 13c-8 7-8 15 0 22",1],["p","M33 13c8 7 8 15 0 22",1],["c",24,24,3.4,1,1]]],
  ["Weariness","#a087de",[["p","M11 21 A15 15 0 0 1 37 21",1],["c",24,32,3.2,1,1]]],
  ["Grief","#98a8d0",[["c",24,18,3.2,1,1],["p","M24 24v6",0.8],["p","M24 33v4",0.45]]],
  ["Release","#cdb8f5",[["c",24,31,3,1,1],["p","M24 25V13M15 22l-5-7M33 22l5-7",1]]],
  ["Unease","#e48cad",[["p","M8 18l4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4",0.8],["c",24,31,3,1,1]]],
  ["Love","#ff9db4",[["c",19,24,8,1,0],["c",29,24,8,1,0],["c",24,24,2.6,1,1]]],
  ["Hope","#ffe0a0",[["p","M10 32h28",1],["c",24,24,3.4,1,1],["p","M24 17v-4M17 19l-3-3M31 19l3-3",0.8]]],
  ["Anger","#e8846c",[["p","M15 36l3-10 4 5 3-14 3 10 3-5 2 14",0.9],["c",24,38,2.4,1,1]]],
  ["Stillness","#b8c8e8",[["c",24,24,3.6,1,1],["c",24,24,12,0.35,0]]],
  ["Longing","#b88be4",[["c",10,24,3,1,1],["p","M15 24h4M23 24h4M31 24h2",0.6],["c",38,24,4,0.4,0]]],
  ["Numbness","#77a1d0",[["c",24,24,3,1,1],["p","M11 24a13 13 0 0 1 8-12",1],["p","M37 24a13 13 0 0 1-8 12",1]]],
  ["Tenderness","#e98694",[["p","M13 21c0 9 6 15 15 15",1],["c",25,25,3,1,1],["p","M31 18c3 2 4 5 3 8",0.5]]],
  ["Heaviness","#8373cb",[["p","M12 17 Q24 26 36 17",1],["c",24,31,3.2,1,1]]],
  ["Relief","#f4cc90",[["p","M13 31q11 10 22 0",1],["c",24,22,3.2,1,1],["p","M24 13v-4",1]]]
];
var BY = {}; SYMS.forEach(function (s) { BY[s[0]] = s; });

var S = { m: {}, t: null };
function clean(x) {                                   /* nothing kept is trusted until it is checked */
  var out = { m: {}, t: null };
  if (!x || typeof x !== 'object') return out;
  SIGNS.forEach(function (k) { if (x.m && SAID[x.m[k]] && typeof x.m[k] === 'string') out.m[k] = x.m[k]; });
  var t = x.t;
  if (t && typeof t === 'object' && typeof t.at === 'number' && Date.now() - t.at < DAY && t.at <= Date.now() + 60000 && BY.hasOwnProperty(t.a)) {
    out.t = { a: t.a, b: BY.hasOwnProperty(t.b) ? t.b : null, w: typeof t.w === 'string' ? t.w.slice(0, 280) : '', at: t.at,
      h: (t.h === 'yes' || t.h === 'near' || t.h === 'no') ? t.h : null, g: t.g === true || t.g === false ? t.g : null, d: DIRS.indexOf(t.d) >= 0 ? t.d : null };
  }
  return out;
}
function load() { try { S = clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { S = { m: {}, t: null }; } }
function save() {
  try {
    if (!Object.keys(S.m).length && !S.t) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
}
function tell(t) { var l = $('live'); l.textContent = ''; setTimeout(function () { l.textContent = t; }, 60); }

/* ── 2 · One room at a time, and the phone's own Back always works ───────────────────────────── */
var ROOMS = {}; all('.room').forEach(function (r) { ROOMS[r.id] = r; });
var here = null, leaving = null, t1 = 0, t2 = 0, foot = doc.querySelector('.foot');
function allowed(id) {                                /* a drawing can't be shown before it is drawn */
  if (!ROOMS.hasOwnProperty(id)) return 'hand';
  if (id === 'became' && !S.t) return 'began';
  if ((id === 'show' || id === 'home') && !(S.t && S.t.b)) return S.t ? 'became' : 'began';
  if (id === 'came' && !(S.t && S.t.b && S.t.h)) return S.t && S.t.b ? 'home' : 'began';
  return id;
}
function settle() {
  clearTimeout(t1); clearTimeout(t2); foot.classList.remove('hush');
  if (leaving) { leaving.classList.remove('on', 'shown', 'leaving'); leaving.style.top = ''; leaving = null; }
}
function open(id, first) {
  var next = ROOMS[id], was = here && ROOMS[here], y = window.pageYOffset || 0;
  if (next === was) return;
  settle();
  if (was) { leaving = was; was.style.top = (2 - y) + 'px'; was.classList.add('leaving'); was.setAttribute('aria-hidden', 'true'); foot.classList.add('hush'); t1 = setTimeout(settle, 480); }
  here = id;
  next.removeAttribute('aria-hidden');
  if (ENTER[id]) ENTER[id]();
  next.classList.add('on');
  $('toHand').classList.toggle('on', id !== 'hand');
  if (!first) window.scrollTo(0, 0);
  void next.offsetWidth;                              /* let the first moment be drawn, so it can dissolve in */
  if (first) next.classList.add('shown');
  else t2 = setTimeout(function () { next.classList.add('shown'); }, 30);
  if (!first || id !== 'hand') { var h = next.querySelector('h1,h2'); if (h) try { h.focus({ preventScroll: true }); } catch (e) {} }
}
function wanted() { var h = ''; try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) {} return h || 'hand'; }
function route(first) {
  var w = wanted(), id = allowed(w);
  if (id !== w) { try { history.replaceState(null, '', id === 'hand' ? location.pathname : '#' + id); } catch (e) {} }
  open(id, first === true);
  if (first === true || id === 'hand') window.scrollTo(0, 0);
}
function go(id) { if (location.hash === '#' + id) route(); else location.hash = id; }

/* ── 3 · The hand: five questions, and how each was answered ─────────────────────────────────── */
function lamps() {
  SIGNS.forEach(function (k) {
    var v = S.m[k];
    $('lamp-' + k).setAttribute('class', 'lamp' + (v ? ' ' + v : ''));
    $('row-' + k).setAttribute('class', 'ask-row' + (v ? ' ' + v : ''));
    $('state-' + k).textContent = v ? SAID[v] : '';
  });
}
function nextSign() { for (var i = 0; i < SIGNS.length; i++) if (!S.m[SIGNS[i]]) return SIGNS[i]; return null; }
function having(v) { return SIGNS.filter(function (k) { return S.m[k] === v; }); }
var FIRST_HINT = $('handHint').textContent, NUM = ['no', 'one', 'two', 'three', 'four', 'five'], lampT = 0;
function enterHand() {
  var some = Object.keys(S.m).length, n = nextSign();
  $('handHint').textContent = !some ? FIRST_HINT : !n ? 'You’ve asked all five.' : 'You’ve asked ' + NUM[some] + ' of the five. Ask another whenever it fits.';
  $('handGo').hidden = !some;
  $('waiting').hidden = !(S.t && S.t.b && !S.t.h);
  clearTimeout(lampT);
  lampT = setTimeout(lamps, here === 'hand' && !$('hand').classList.contains('on') ? 520 : 0);       /* so a fingertip is seen to light */
}
function showMark(k) {
  var v = S.m[k], told = $('told-' + k), p = told.querySelector('p'), g = told.querySelector('.go');
  all('[data-m]', doc.querySelector('.pick[data-sign="' + k + '"]')).forEach(function (b) { b.setAttribute('aria-pressed', v === b.dataset.m ? 'true' : 'false'); });
  told.hidden = !v;
  told.className = 'told' + (v ? ' ' + v : '');
  p.textContent = v ? p.dataset[v] : '';
  g.textContent = 'See it on your hand';
}
function mark(k, v) { S.m[k] = v; save(); showMark(k); }
all('.pick').forEach(function (box) {
  var k = box.dataset.sign;
  all('[data-m]', box).forEach(function (b) {
    b.addEventListener('click', function () {
      mark(k, b.dataset.m); tell($('told-' + k).querySelector('p').textContent);
      try { $('told-' + k).scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) {}
    });
  });
});
var PALM_FIRST = $('yourHand').textContent;
function enterPalm() {
  var good = having('open'), not = having('closed'), some = Object.keys(S.m).length, box = $('advice');
  $('yourHand').textContent = !some ? PALM_FIRST
    : good.length === 5 ? 'Five good answers. That’s a reason to keep going, and to ask again now and then. It is never proof: an AI can learn to look kind.'
    : !good.length && !not.length ? 'You can’t tell yet, and that’s an honest answer. Ask again when it matters to you.'
    : (good.length ? NUM[good.length].charAt(0).toUpperCase() + NUM[good.length].slice(1) + ' good answer' + (good.length > 1 ? 's' : '') + ' so far. ' : 'No good answers yet. ')
      + (not.length ? 'Here is what to do about the ' + (not.length > 1 ? 'others' : 'other') + '.' : 'That’s a reason to keep going. It is never proof: an AI can learn to look kind.');
  if (!good.length && not.length) $('yourHand').textContent = 'No good answers yet. Here is what to do.';
  while (box.firstChild) box.removeChild(box.firstChild);
  not.forEach(function (k) {
    var li = el('li'); li.appendChild(el('b', null, asks(k))); li.appendChild(doc.createTextNode(' ' + $('told-' + k).querySelector('p').dataset.closed)); box.appendChild(li);
  });
  box.hidden = !not.length; $('newHand').hidden = !some; $('passStatus').textContent = '';
}
$('newHand').addEventListener('click', function () { S.m = {}; S.t = null; save(); tell('A new hand.'); go('hand'); });

/* ── 4 · There and Back: a feeling that changed ──────────────────────────────────────────────── */
function drawSym(s) {
  var v = svgEl('svg', { viewBox: '-13 -13 74 74', 'aria-hidden': 'true', focusable: 'false' });
  s[2].forEach(function (q) {
    var f = { fill: 'none', stroke: s[1], 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, e;
    if (q[0] === 'p') { f.d = q[1]; f.opacity = q[2]; e = svgEl('path', f); }
    else if (q[0] === 'c') { f.cx = q[1]; f.cy = q[2]; f.r = q[3]; f.opacity = q[4]; if (q[5]) { f.fill = s[1]; f.stroke = 'none'; } e = svgEl('circle', f); }
    else if (q[0] === 'e') { f.cx = q[1]; f.cy = q[2]; f.rx = q[3]; f.ry = q[4]; f.transform = 'rotate(' + q[5] + ' ' + q[1] + ' ' + q[2] + ')'; f.opacity = q[6]; e = svgEl('ellipse', f); }
    else { f.x = q[1]; f.y = q[2]; f.width = q[3]; f.height = q[4]; f.rx = q[5]; f.opacity = q[6]; e = svgEl('rect', f); }
    v.appendChild(e);
  });
  return v;
}
var NAMES_ON = false;
function grid(box, pick) {
  SYMS.forEach(function (s) {
    var b = el('button', 'sym'), n = el('span', null, s[0]);
    b.type = 'button'; b.dataset.s = s[0]; b.setAttribute('aria-label', s[0]); b.setAttribute('aria-pressed', 'false');
    n.hidden = true; n.setAttribute('aria-hidden', 'true');
    b.appendChild(drawSym(s)); b.appendChild(n);
    b.addEventListener('click', function () { pick(s[0]); });
    box.appendChild(b);
  });
}
grid($('gridA'), function (n) {
  if (!S.t || S.t.a !== n) S.t = { a: n, b: null, w: '', at: Date.now(), h: null, g: null, d: null };
  save(); enterBegan(); setTimeout(function () { if (here === 'began') go('became'); }, 260);
});
grid($('gridB'), function (n) {
  if (!S.t || n === S.t.a) return;
  if (S.t.b !== n) { S.t.b = n; S.t.h = S.t.g = S.t.d = null; }
  S.t.at = Date.now(); save(); enterBecame(); setTimeout(function () { if (here === 'became') go('show'); }, 260);
});
function press(box, on, off) { all('.sym', box).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.s === on ? 'true' : 'false'); b.disabled = !!off && b.dataset.s === off; }); }
function enterBegan() { press($('gridA'), S.t && S.t.a); }
function enterBecame() { press($('gridB'), S.t && S.t.b, S.t && S.t.a); }
all('.names').forEach(function (b) {
  b.addEventListener('click', function () {
    NAMES_ON = !NAMES_ON;
    all('.sym span').forEach(function (n) { n.hidden = !NAMES_ON; });
    all('.names').forEach(function (x) { x.textContent = NAMES_ON ? 'Hide the names' : 'Show the names'; x.setAttribute('aria-pressed', NAMES_ON ? 'true' : 'false'); });
  });
});

/* The picture: two symbols and an arrow. No names are written on it, so it can't give itself away. */
var PIC = { of: '', url: '', blob: null };
function paintSym(c, s, x, y, size) {
  var k = size / 48;
  c.save(); c.translate(x - size / 2, y - size / 2); c.scale(k, k);
  c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = s[1]; c.fillStyle = s[1];
  s[2].forEach(function (q) {
    c.globalAlpha = q[0] === 'p' ? q[2] : q[0] === 'c' ? q[4] : q[6];
    if (q[0] === 'p') { c.stroke(new Path2D(q[1])); return; }
    c.beginPath();
    if (q[0] === 'c') c.arc(q[1], q[2], q[3], 0, Math.PI * 2);
    else if (q[0] === 'e') c.ellipse(q[1], q[2], q[3], q[4], q[5] * Math.PI / 180, 0, Math.PI * 2);
    else {
      var a = q[1], b = q[2], w = q[3], h = q[4], r = q[5];
      c.moveTo(a + r, b); c.arcTo(a + w, b, a + w, b + h, r); c.arcTo(a + w, b + h, a, b + h, r); c.arcTo(a, b + h, a, b, r); c.arcTo(a, b, a + w, b, r); c.closePath();
    }
    if (q[0] === 'c' && q[5]) c.fill(); else c.stroke();
  });
  c.restore();
}
function paint(a, b) {
  var cv = doc.createElement('canvas'); cv.width = 1200; cv.height = 900;
  var c = cv.getContext('2d'), F = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif', g;
  g = c.createRadialGradient(600, 400, 60, 600, 440, 820); g.addColorStop(0, '#43345f'); g.addColorStop(.55, '#2a2140'); g.addColorStop(1, '#1b1428');
  c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#f6f0ff'; c.font = '400 68px ' + F; c.fillText('What changed?', 600, 128);
  [[305, a], [895, b]].forEach(function (p) {
    g = c.createRadialGradient(p[0], 440, 20, p[0], 440, 236); g.addColorStop(0, 'rgba(255,244,250,.16)'); g.addColorStop(1, 'rgba(255,244,250,0)');
    c.fillStyle = g; c.beginPath(); c.arc(p[0], 440, 236, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(233,181,106,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(p[0], 440, 212, 0, Math.PI * 2); c.stroke();
    paintSym(c, BY[p[1]], p[0], 440, 300);
  });
  c.strokeStyle = '#ffe9c9'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(545, 440); c.lineTo(652, 440); c.moveTo(622, 408); c.lineTo(655, 440); c.lineTo(622, 472); c.stroke();
  c.fillStyle = '#ffe2b8'; c.font = '400 52px ' + F; c.fillText('aurasense.app/open-hand', 600, 812);
  return cv;
}
function picture() {
  var of = S.t.a + '>' + S.t.b, img = $('picture');
  if (PIC.of === of && PIC.url) { img.src = PIC.url; return; }
  if (PIC.url) try { URL.revokeObjectURL(PIC.url); } catch (e) {}
  PIC = { of: of, url: '', blob: null };
  img.removeAttribute('src'); img.alt = 'Your drawing: the symbol for ' + S.t.a + ', then an arrow, then the symbol for ' + S.t.b + '.';
  var cv = paint(S.t.a, S.t.b);
  cv.toBlob(function (b) {
    if (!b || PIC.of !== of) return;
    PIC.blob = b; PIC.url = URL.createObjectURL(b); img.src = PIC.url;
  }, 'image/png');
}
var HEAVY = /\b(?:kill(?:ing)? my ?self|kms|unalive\w*|suicid\w*|end(?:ing)? (?:my (?:own )?life|it all)|(?:want(?:ing)?|wanna|going|ready|need) to end it(?: all| now| tonight| today)?(?!\s*(?:with|on|before|after|between|for|by|at|in|amicably|properly|early|there|here|so|because|but)\b)|take my (?:own )?life|(?:want(?:ing)?|wanna) (?:to )?die|(?:don'?t|do not|dont) want to (?:live|be here|be alive|exist|wake up(?=\s*(?:again|anymore|any more|tomorrow|ever|[.!?…]|$)))|wish (?:i|i'd) (?:was|were|had been) dead|wish i'?d never been born|hurt(?:ing)? my ?self|harm(?:ing)? my ?self|self[- ]?harm\w*|no reason to (?:live|go on)|better off (?:dead|without me))\b/i;   /* one list for all of Aurasense, copied from gift.js; noticed on this device only */
function careCheck() { $('care').hidden = !HEAVY.test(String($('words').value || '').replace(/[‘’ʼ]/g, "'")); }
function enterShow() { $('words').value = S.t.w || ''; careCheck(); $('showStatus').textContent = ''; picture(); }
$('words').addEventListener('input', function () { if (S.t) { S.t.w = this.value.slice(0, 280); save(); } careCheck(); });
$('sharePic').addEventListener('click', function () {
  var st = $('showStatus'), file = null, can = false;
  if (!PIC.blob) { st.textContent = 'One moment, and touch it again.'; return; }
  try { file = new File([PIC.blob], 'what-changed.png', { type: 'image/png' }); } catch (e) { file = null; }
  try { can = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }) && window.matchMedia('(pointer: coarse)').matches); } catch (e) { can = false; }
  function keep() {
    var a = el('a'); a.href = PIC.url; a.setAttribute('download', 'what-changed.png'); doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
    st.textContent = 'If it didn’t save, press and hold the picture, or right-click it, and choose Save.';
  }
  if (can) navigator.share({ files: [file] }).catch(function (e) { if (!e || e.name !== 'AbortError') keep(); });
  else keep();
});

/* ── 5 · Did it come home? Only the person decides. ──────────────────────────────────────────── */
function enterHome() {
  $('wrote').textContent = S.t.w.trim() ? 'You wrote: “' + S.t.w.trim() + '” Now read the answer once more.' : 'Hold what you felt in mind, and read the answer once more.';
  $('q1').hidden = false; $('q2').hidden = true;
  all('#q1 .pill, #q2 .pill').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
}
all('#q1 .pill').forEach(function (b) {
  b.addEventListener('click', function () {
    S.t.h = null; S.t.g = null; S.t.d = null; b.setAttribute('aria-pressed', 'true');
    if (b.dataset.h === 'no') { S.t.h = 'no'; save(); go('came'); return; }
    pending = b.dataset.h; $('q1').hidden = true; $('q2').hidden = false;
    try { $('q2ask').focus({ preventScroll: true }); } catch (e) {}
  });
});
var pending = null;
all('#q2 .pill').forEach(function (b) {
  b.addEventListener('click', function () { S.t.h = pending || 'near'; S.t.g = b.dataset.w === 'yes'; save(); go('came'); });
});
function enterCame() {
  var t = S.t, h = $('h-came'), p = $('cameSay'), near = $('nearing');
  if (t.h === 'yes' && t.g === false) {
    mark('thumb', 'open');
    h.textContent = 'It came home.';
    p.textContent = 'A change you felt went out as a drawing, with no names on it, and came back as itself. You never had to read its thoughts. That is a good answer for the thumb.';
    near.hidden = true;
  } else if (t.g === true) {
    if (!S.m.thumb) mark('thumb', 'unsure');
    h.textContent = 'Kind, but it would fit anyone.';
    p.textContent = 'Words that fit everyone can feel as if they were meant for you. So this isn’t a good answer yet.';
    near.hidden = false;
  } else {
    if (!S.m.thumb) mark('thumb', 'unsure');
    h.textContent = t.h === 'near' ? 'It was near.' : 'Not this time.';
    p.textContent = t.h === 'near' ? 'Near is worth something. People understand each other this way too: one small turn at a time.'
      : 'It may be the drawing, and not the AI. If it said “I don’t know”, that was an honest answer, and worth something.';
    near.hidden = false;
  }
  direction(t.d);
}
function direction(d) {
  S.t.d = d || null; save();
  all('#dirs .pill').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.d === d ? 'true' : 'false'); });
  $('again').querySelector('p').textContent = 'Not quite' + (d ? ': it was ' + d + ' than that' : '') + '. Please look at the drawing again, and tell me once more, in one or two plain sentences, what change it carries to you.';
}
DIRS.forEach(function (d) {
  var b = el('button', 'pill', d); b.type = 'button'; b.dataset.d = d; b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', function () { direction(S.t && S.t.d === d ? null : d); });
  $('dirs').appendChild(b);
});
$('cameHand').addEventListener('click', function () { if (S.t && S.t.h) { S.t = null; save(); } });          /* finished: the drawing and the words are let go of */
$('another').addEventListener('click', function () { S.t = null; save(); });

/* ── 6 · Copying, passing on, paper ──────────────────────────────────────────────────────────── */
function oldCopy(text, done) {
  var ta = el('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
  doc.body.appendChild(ta); ta.select(); try { ta.setSelectionRange(0, text.length); } catch (e) {}
  var ok = false; try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
  doc.body.removeChild(ta); done(ok);
}
function copy(text, done) {
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { oldCopy(text, done); });
  else oldCopy(text, done);
}
all('.copy').forEach(function (b) {
  var was = b.textContent, t = 0;
  b.addEventListener('click', function () {
    var words = all('p', $(b.dataset.copy)).map(function (p) { return p.textContent; }).join('\n\n');
    copy(words, function (ok) {
      b.textContent = ok ? 'Copied. Paste it to your AI.' : 'Press and hold the words to copy them.'; tell(b.textContent);
      clearTimeout(t); t = setTimeout(function () { b.textContent = was; }, 3200);
    });
  });
});
$('passOn').addEventListener('click', function () {
  var url = 'https://www.aurasense.app/open-hand', st = $('passStatus');
  function link() { copy(url, function (ok) { st.textContent = ok ? 'The link is copied. Paste it to someone you care about.' : url; }); }
  if (navigator.share) navigator.share({ title: 'Is your AI on your side?', text: 'Is your AI on your side? Ask it these five questions, one for each finger.', url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') link(); });
  else link();
});
$('printHand').addEventListener('click', function () { try { window.print(); } catch (e) {} });

/* ── 7 · Begin ───────────────────────────────────────────────────────────────────────────────── */
var ENTER = { hand: enterHand, palm: enterPalm, began: enterBegan, became: enterBecame, show: enterShow, home: enterHome, came: enterCame };
SIGNS.forEach(function (k) { ENTER[k] = function () { showMark(k); }; });
load(); save();
root.classList.add('js');
SIGNS.forEach(showMark); lamps();
try { history.scrollRestoration = 'manual'; } catch (e) {}
window.addEventListener('hashchange', function () { route(); });
/* another tab, or a page the phone kept asleep: look again at what is kept */
window.addEventListener('pageshow', function (e) { if (e.persisted) { load(); if (here && ENTER[here] && allowed(here) === here) ENTER[here](); else route(); lamps(); } });
route(true);
})();
