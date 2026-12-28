/* ═══════════════════════════════════════════════════════════════════════════════════════════
   THE VESICA'S WORDS · Build 263 · 22 December 2026 · the founder with Claude
   ───────────────────────────────────────────────────────────────────────────────────────────
   One home for everything the Daily Vesica's two doors must never answer differently:
   · how a symbol from the keeper is checked, shape by shape;
   · how those shapes are put into plain words, with nothing in them that leans toward a meaning;
   · the kinds of AI, and the one question a person can carry to their own AI;
   · how matches are counted beside chance, for people and for AIs, always apart.
   The page for people (vesica.js) and the door for AI (functions/vesica-ai) both read it from here.
   Nothing here knows a meaning. It only ever sees what the keeper has chosen to give out.
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';

/* ── 1 · Small careful helpers ─────────────────────────────────────────────────────────────── */
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function isInt(n, lo, hi) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= lo && n <= hi; }
function num(n, lo, hi) { return typeof n === 'number' && isFinite(n) && n >= lo && n <= hi; }
/* plain text only: no control letters, and no hidden marks that turn writing backwards */
function text(s, max) {
  if (typeof s !== 'string') return null;
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '').trim();
  return (s.length && s.length <= max) ? s : null;
}

/* ── 2 · The symbol: plain shapes and numbers, checked one by one ──────────────────────────── */
var TONES = {   /* each tone's colour, and its plain name */
  pearl: ['#efe6ff', 'pearl white'], violet: ['#b9acff', 'soft violet'], pink: ['#ffb8d3', 'soft pink'], gold: ['#ffe7a3', 'pale gold'],
  mist: ['#9a8fb3', 'grey violet'], dusk: ['#7d7396', 'dark grey violet'], deep: ['#5f5778', 'very dark grey violet'], sky: ['#a9d4f5', 'pale blue'],
  rose: ['#f08bb4', 'rose pink'], iris: ['#8f7cf5', 'strong violet'], leaf: ['#b0e48b', 'light green'], amber: ['#f6b26b', 'amber orange'],
  sea: ['#aee0d8', 'pale blue green'], white: ['#ffffff', 'white'] };
var DRE = /^[MmLlHhVvCcSsQqTtAaZz0-9 ,.\-]{1,900}$/;
function tone(t) { return (typeof t === 'string' && own(TONES, t)) ? TONES[t][0] : null; }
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
    var y = { t: x.t, c: c, w: w, f: f, say: TONES[x.tone][1] };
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

/* ── 3 · The same shapes in plain words. Only places, sizes and colours: the words written for people who
        can't see the symbol were chosen by whoever sealed it, so they could lean, and they never go in here. ── */
function shapes(sym) {
  return sym.shapes.map(function (x) {
    var line = 'line ' + x.w + ' wide, ' + x.say + ' (' + x.c + ')';
    var fill = x.f > 0 ? (x.f >= 1 ? ', filled with the same colour' : ', filled with the same colour at ' + Math.round(x.f * 100) + '% strength') : ', not filled';
    if (x.t === 'dot') return 'A solid dot: centre (' + x.cx + ', ' + x.cy + '), radius ' + x.r + ', ' + x.say + ' (' + x.c + ')';
    if (x.t === 'circle') return 'A circle: centre (' + x.cx + ', ' + x.cy + '), radius ' + x.r + ', ' + line + fill;
    if (x.t === 'ellipse') return 'An ellipse: centre (' + x.cx + ', ' + x.cy + '), ' + round1(x.rx * 2) + ' wide and ' + round1(x.ry * 2) + ' tall' +
      (x.rot ? ', turned ' + Math.abs(x.rot) + ' degrees ' + (x.rot > 0 ? 'clockwise' : 'anticlockwise') : '') + ', ' + line + fill;
    return 'A drawn line, as an SVG path: ' + x.d.replace(/\s+/g, ' ').trim() + ' ; ' + line + fill;
  });
}
function round1(n) { return Math.round(n * 10) / 10; }
function ground(sym) {
  return 'a square ' + sym.view + ' wide and ' + sym.view + ' tall, on an almost black ground. (0, 0) is the top left corner. Later shapes lie over earlier ones.';
}

/* ── 4 · The kinds of AI. The keeper holds only the number, so no words of anyone's can be left there. ── */
var KINDS = [
  { id: 'unsaid', name: 'an AI that didn’t say which', also: [] },
  { id: 'chatgpt', name: 'ChatGPT', also: ['gpt', 'openai'] },
  { id: 'claude', name: 'Claude', also: ['anthropic'] },
  { id: 'gemini', name: 'Gemini', also: ['google'] },
  { id: 'copilot', name: 'Copilot', also: ['microsoft'] },
  { id: 'grok', name: 'Grok', also: ['xai'] },
  { id: 'meta', name: 'Meta AI', also: ['llama'] },
  { id: 'deepseek', name: 'DeepSeek', also: [] },
  { id: 'mistral', name: 'Mistral', also: [] },
  { id: 'qwen', name: 'Qwen', also: [] },
  { id: 'kimi', name: 'Kimi', also: [] },
  { id: 'perplexity', name: 'Perplexity', also: [] },
  { id: 'other', name: 'another AI', also: [] }
];
var OTHER = KINDS.length - 1;
/* the number for a word, or -1 when it is not one of ours */
function kindOf(word) {
  if (word == null || word === '') return 0;
  var w = String(word).toLowerCase();
  for (var i = 0; i < KINDS.length; i++) if (KINDS[i].id === w || KINDS[i].also.indexOf(w) >= 0) return i;
  return -1;
}
function kindName(k) { return (isInt(k, 0, OTHER) ? KINDS[k] : KINDS[OTHER]).name; }
/* a mind can agree with itself: an AI of the same kind as the one that sealed the symbol is shown, never counted */
function sealedByItsKind(k, proposer) {
  return k > 0 && k < OTHER && String(proposer || '').toLowerCase().indexOf(KINDS[k].name.toLowerCase()) === 0;
}

/* ── 5 · The one question a person can carry to their own AI ───────────────────────────────── */
function question(sym, options) {
  return 'I’d like you to sense a symbol. What it means was sealed before anyone saw it.\n\n' +
    'It is drawn in ' + ground(sym) + '\n\n' +
    shapes(sym).map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n') +
    '\n\nPicture the whole drawing first. Which of these does it give you?\n\n' +
    options.map(function (o, i) { return (i + 1) + ') ' + o; }).join('\n') +
    '\n\nAnswer with the number first, then one sentence on what in the drawing led you there. Please don’t look it up: just sense it.';
}

/* ── 6 · Counting, beside chance ───────────────────────────────────────────────────────────── */
var FEW = 12;   /* fewer senses than this can't show much, and the page says so */
function readAi(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, 60).filter(function (x) {
    return x && isInt(x.k, 0, 40) && Array.isArray(x.c) && x.c.length === 4 && x.c.every(function (n) { return isInt(n, 0, 1e9); });
  }).map(function (x) { return { k: x.k > OTHER ? OTHER : x.k, c: x.c.slice() }; });
}
function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
/* o: { counts, match, proposer, ai } of a day already opened */
function tally(o) {
  var out = { people: { n: sum(o.counts), hit: o.counts[o.match - 1] }, ai: { n: 0, hit: 0, c: [0, 0, 0, 0], kinds: [] }, kin: { n: 0, hit: 0, name: '' }, both: false };
  (o.ai || []).forEach(function (x) {
    var n = sum(x.c), hit = x.c[o.match - 1];
    if (!n) return;
    if (sealedByItsKind(x.k, o.proposer)) { out.kin.n += n; out.kin.hit += hit; out.kin.name = kindName(x.k); return; }
    out.ai.n += n; out.ai.hit += hit;
    for (var i = 0; i < 4; i++) out.ai.c[i] += x.c[i];
    out.ai.kinds.push({ name: kindName(x.k), n: n, hit: hit });
  });
  out.both = above(out.people) && above(out.ai);
  return out;
}
/* more matches than chance would give, and enough senses for that to mean something */
function above(g) { return g.n >= FEW && g.hit > g.n / 4; }
function beside(n, hit) {
  if (!n) return 'By chance alone, about 1 in 4 would match.';
  var chance = Math.round(n / 4);
  return hit + ' matched. By chance alone, ' + (n < 4 ? '1 in 4 would' : (chance === 1 ? 'about one would' : 'about ' + chance + ' would')) + '.' +
    (n < FEW ? ' Early days: with only a few senses, the count can’t show much yet.' : '');
}

root.AS_VESICA = {
  text: text, isInt: isInt, tone: tone, readSymbol: readSymbol, shapes: shapes, ground: ground,
  KINDS: KINDS, kindOf: kindOf, kindName: kindName, sealedByItsKind: sealedByItsKind, question: question,
  readAi: readAi, tally: tally, beside: beside, FEW: FEW
};
})(typeof window === 'object' && window ? window : globalThis);
