/* ═══════════════════════════════════════════════════════════════════════════════════════════
   THE AURA GIFT · Build 214 · 28 November 2026 · the founder with Claude
   ───────────────────────────────────────────────────────────────────────────────────────────
   The founder, 25 November 2026: "I thought of a visual share of my aura with their face (or not, by
   choice) to most trusted people, clickable, and states it will dissolve as senses change even if
   the sense of the moment is love being expressed by that person." "The acceptance of their sense
   of love for them is a real moment, taken to Aurasense with the chance to see themselves
   absorbing that love." "An acknowledgement of acceptance from the recipient, and a further notice
   of their own share of their Aura." "As it's not measured it's not performance."
   The founder, 29 November 2026: "The gift of my light, as opposed to just light, as it's a personal
   connection." "The sharing of auras shouldn't appear to end them by dissolving. It's an ongoing
   life energy." So a gift is shared, never spent: its light flows into theirs and keeps shining.

   How this page keeps those promises:
   · A gift is locked on the sender's own phone before it leaves (Build 216). Aurasense keeps only
     the locked gift and can never open it: the key travels only in the link, after the "#", which
     browsers never send to any server. This page may talk to one place only, Aurasense's own gift
     keeper, and only through two narrow doors (see 3b). Old long links still open with nothing fetched.
   · Everything that arrives in a link is treated as a stranger's: checked, trimmed, and only ever
     placed on the page as plain text. This page never writes HTML at all, and the browser is told
     to refuse if anything ever tries (Trusted Types).
   · The photo is redrawn before it leaves the sender's phone, which strips where and when it was
     taken. A fingerprint travels with it, so a link cut short is noticed instead of shown broken.
   · Nothing counts, ranks or measures. Nothing moves on unless the person moves it.
   · The camera is asked for only when someone chooses to see themselves, said plainly first.
     At the moment the gift blooms, the picture is held still in her light and the camera turns off
     (Build 242, the founder: "The camera actually needs to take a photo of her too"). That still lives on
     this screen only: nothing is saved or sent.
   · Nothing snaps: every change falls into the light and the next emerges from it. A phone set
     to reduce motion is given a still, calm version.
   · Every gift is theirs to keep. Letting go of one is the receiver's own choice ("Forget").
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';

/* ── 1 · THE SENSES A GIFT CAN CARRY · colours, notes and symbols are the map's own ─────────── */
var SENSES = {
  love:      { label: 'Love',      color: '#ff9db4', freqs: [[528, 0, .17, .07, 2.4], [639, .15, .12, .07, 2.0]] },
  gratitude: { label: 'Gratitude', color: '#f2ce8e', freqs: [[528, 0, .15, .08, 2.6], [660, .20, .10, .07, 2.0]] },
  joy:       { label: 'Joy',       color: '#ffcf6e', freqs: [[528, 0, .16, .06, 2.0], [660, .10, .12, .06, 1.8], [792, .22, .09, .06, 1.6]] },
  hope:      { label: 'Hope',      color: '#ffe0a0', freqs: [[396, 0, .14, .08, 2.6], [528, .22, .11, .07, 2.2], [660, .45, .08, .06, 1.8]] },
  peace:     { label: 'Peace',     color: '#aee0d8', freqs: [[174, 0, .16, .12, 3.4], [261, .25, .10, .10, 2.8]] },
  wonder:    { label: 'Wonder',    color: '#d8b8ff', freqs: [[741, 0, .13, .09, 3.0], [988, .25, .08, .08, 2.4]] },
  belonging: { label: 'Belonging', color: '#f6b26b', freqs: [[528, 0, .17, .06, 2.0], [660, .12, .13, .06, 1.8], [792, .24, .10, .06, 1.6]] },
  memory:    { label: 'Memory',    color: '#e8b76b', freqs: [[432, 0, .16, .08, 2.6], [540, .3, .08, .08, 1.4]] },
  rest:      { label: 'Rest',      color: '#8fd8b0', freqs: [[174, 0, .15, .14, 3.6], [220, .30, .09, .12, 3.0]] }
};
var ORDER = ['love', 'gratitude', 'joy', 'hope', 'peace', 'wonder', 'belonging', 'memory', 'rest'];
var SYM = {
  love: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(255,157,180,0.55))\"><defs><radialGradient id=\"as-loveHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#ff9db4\" stop-opacity=\"0.30\"/><stop offset=\"100%\" stop-color=\"#ff9db4\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-loveHalo)\"/><g transform=\"translate(48,48) scale(2.692) translate(-24.00,-24.00)\"><g fill=\"none\" stroke=\"#ff9db4\" stroke-width=\"1.56\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"as-breathe\"><circle cx=\"19\" cy=\"24\" r=\"8\"/><circle cx=\"29\" cy=\"24\" r=\"8\"/><circle cx=\"24\" cy=\"24\" r=\"2.6\" fill=\"#ff9db4\" stroke=\"none\"/></g></g></svg>",
  gratitude: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(242,206,142,0.55))\"><defs><radialGradient id=\"as-gratitudeHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#f2ce8e\" stop-opacity=\"0.30\"/><stop offset=\"100%\" stop-color=\"#f2ce8e\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-gratitudeHalo)\"/><g transform=\"translate(48,48) scale(3.000) translate(-24.00,-24.50)\"><g fill=\"none\" stroke=\"#f2ce8e\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"as-breathe\"><path d=\"M14 26a10 10 0 0 0 20 0\"/><circle cx=\"24\" cy=\"16\" r=\"3\" fill=\"#f2ce8e\" stroke=\"none\"/></g></g></svg>",
  joy: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(255,207,110,0.55))\"><defs><radialGradient id=\"as-joyHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#ffcf6e\" stop-opacity=\"0.30\"/><stop offset=\"100%\" stop-color=\"#ffcf6e\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-joyHalo)\"/><g transform=\"translate(48,48) scale(2.800) translate(-24.00,-20.50)\"><g fill=\"none\" stroke=\"#ffcf6e\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"as-breathe\"><circle cx=\"24\" cy=\"30\" r=\"3\" fill=\"#ffcf6e\" stroke=\"none\"/><path d=\"M24 26 C 23 20, 20 16, 15 11\"/><path d=\"M24 26 C 24 19, 24 14, 24 8\"/><path d=\"M24 26 C 25 20, 28 16, 33 11\"/></g></g></svg>",
  hope: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(255,224,160,0.55))\"><defs><radialGradient id=\"as-hopeHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#ffe0a0\" stop-opacity=\"0.30\"/><stop offset=\"100%\" stop-color=\"#ffe0a0\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-hopeHalo)\"/><g transform=\"translate(48,48) scale(2.500) translate(-24.00,-22.50)\"><g fill=\"none\" stroke=\"#ffe0a0\" stroke-width=\"1.68\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"as-breathe\"><path d=\"M10 32h28\"/><circle cx=\"24\" cy=\"24\" r=\"3.4\" fill=\"#ffe0a0\" stroke=\"none\"/><path d=\"M24 17v-4M17 19l-3-3M31 19l3-3\" opacity=\"0.8\"/></g></g></svg>",
  peace: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(174,224,216,0.55))\"><defs><radialGradient id=\"as-peaceHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#aee0d8\" stop-opacity=\"0.30\"/><stop offset=\"100%\" stop-color=\"#aee0d8\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-peaceHalo)\"/><g transform=\"translate(48,48) scale(3.000) translate(-24.00,-24.00)\"><g fill=\"none\" stroke=\"#aee0d8\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"as-breathe\"><circle cx=\"24\" cy=\"24\" r=\"11\"/><path d=\"M17 24h14\"/></g></g></svg>",
  wonder: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(216,184,255,0.55))\"><defs><radialGradient id=\"as-wonderHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#d8b8ff\" stop-opacity=\"0.30\"/><stop offset=\"100%\" stop-color=\"#d8b8ff\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-wonderHalo)\"/><g transform=\"translate(48,48) scale(3.000) translate(-26.00,-22.00)\"><g fill=\"none\" stroke=\"#d8b8ff\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"as-breathe\"><circle cx=\"22\" cy=\"26\" r=\"3\" fill=\"#d8b8ff\" stroke=\"none\"/><ellipse cx=\"26\" cy=\"22\" rx=\"12\" ry=\"7\" transform=\"rotate(-24 26 22)\"/></g></g></svg>",
  belonging: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(250,195,140,0.5))\"><defs><radialGradient id=\"as-belCore\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#ffffff\" stop-opacity=\"1\"/><stop offset=\"100%\" stop-color=\"#f6b26b\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"as-belHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#facb96\" stop-opacity=\"0.3\"/><stop offset=\"100%\" stop-color=\"#f6b26b\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"53\" r=\"45\" fill=\"url(#as-belHalo)\"/><g class=\"as-breathe\"><path d=\"M24 30 C 8 46, 8 60, 24 76\" fill=\"none\" stroke=\"#facb96\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\"1\"/><path d=\"M72 30 C 88 46, 88 60, 72 76\" fill=\"none\" stroke=\"#facb96\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\"1\"/></g><circle cx=\"48\" cy=\"53\" r=\"15\" fill=\"url(#as-belCore)\" class=\"as-shimmer\"/></svg>",
  memory: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(232,183,107,0.55))\"><defs><radialGradient id=\"as-memHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#ffe6b0\" stop-opacity=\"0.34\"/><stop offset=\"100%\" stop-color=\"#e8b76b\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"as-memCore\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#fffaf0\" stop-opacity=\"1\"/><stop offset=\"100%\" stop-color=\"#e8b76b\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-memHalo)\"/><path d=\"M48 54 a6 6 0 1 1 6 -6 a12 12 0 1 0 -12 12 a18 18 0 1 1 18 -18 a24 24 0 1 0 -24 24\" fill=\"none\" stroke=\"#f0cd8a\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\"0.9\" class=\"as-slowShimmer\"/><circle cx=\"48\" cy=\"48\" r=\"7\" fill=\"url(#as-memCore)\" class=\"as-breathe\"/></svg>",
  rest: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 96 96\" style=\"vertical-align:middle;display:inline-block;filter:drop-shadow(0 0 4px rgba(143,216,176,0.55))\"><defs><radialGradient id=\"as-restHalo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#8fd8b0\" stop-opacity=\"0.30\"/><stop offset=\"100%\" stop-color=\"#8fd8b0\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"48\" cy=\"48\" r=\"45\" fill=\"url(#as-restHalo)\"/><g transform=\"translate(48,48) scale(2.917) translate(-24.00,-26.30)\"><g fill=\"none\" stroke=\"#8fd8b0\" stroke-width=\"1.44\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"as-breathe\"><path d=\"M12 26q12 12 24 0\"/><circle cx=\"24\" cy=\"24\" r=\"3.4\" fill=\"#8fd8b0\" stroke=\"none\"/></g></g></svg>"
};
var PEARL = [255, 244, 230], WHITE = [255, 255, 255];
var TAU = Math.PI * 2;

function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function isSense(k) { return typeof k === 'string' && own(SENSES, k); }
function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
ORDER.forEach(function (k) { SENSES[k].rgb = hexRgb(SENSES[k].color); });

/* Each sense's own motion, exactly as the Seeking carries it (seeking.html, its rows of numbers).
   The founder, 29 November 2026: "Auras need to reflect the motion in the seeking ... the connection to the
   seeking motion needs to be more consistent across Aurasense." Memory had no motion of its own yet:
   its row is new here, slow, and turning back the way memory does. */
var SIG = {
  love:      { breath: 5.4, ether: 1.30, dir: 1,  mental: 2400, shimmer: 1.40, soft: 1.45, particle: false, vortex: 0.70,  c2: '#ffd0da' },
  gratitude: { breath: 6.0, ether: 1.60, dir: 1,  mental: 3000, shimmer: 1.10, soft: 1.30, particle: false, vortex: 0.50,  c2: '#fbe6c2' },
  joy:       { breath: 4.4, ether: 0.80, dir: 1,  mental: 1400, shimmer: 1.80, soft: 1.35, particle: true,  vortex: 1.00,  c2: '#ffe9b8' },
  hope:      { breath: 5.6, ether: 1.40, dir: 1,  mental: 2200, shimmer: 1.30, soft: 1.35, particle: true,  vortex: 0.60,  c2: '#fff0cf' },
  peace:     { breath: 6.6, ether: 2.00, dir: 1,  mental: 4200, shimmer: 0.90, soft: 1.40, particle: false, vortex: 0.30,  c2: '#d8f3ee' },
  wonder:    { breath: 6.0, ether: 1.60, dir: 1,  mental: 2600, shimmer: 1.60, soft: 1.30, particle: false, vortex: 0.80,  c2: '#efe4ff' },
  belonging: { breath: 6.2, ether: 1.50, dir: 1,  mental: 3400, shimmer: 1.00, soft: 1.25, particle: false, vortex: 0,     c2: '#fbd8ae' },
  memory:    { breath: 6.8, ether: 2.10, dir: -1, mental: 4600, shimmer: 0.80, soft: 1.40, particle: false, vortex: -0.30, c2: '#f6dcae' },
  rest:      { breath: 7.0, ether: 2.20, dir: 1,  mental: 5000, shimmer: 0.60, soft: 1.35, particle: false, vortex: 0,     c2: '#c9f0dc' }
};
/* a person's own light, before anything is given to it: quiet, slow, gently turning */
var PEARLSIG = { breath: 6.6, ether: 2.0, dir: 1, mental: 4600, shimmer: 0.8, soft: 1.3, particle: false, vortex: 0.25 };
var PEARL2 = [255, 250, 242];
ORDER.forEach(function (k) { SENSES[k].sig = SIG[k]; SENSES[k].c2rgb = hexRgb(SIG[k].c2); });

/* ── 2 · Small helpers ─────────────────────────────────────────────────────────────────────── */
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function empty(e) { while (e.firstChild) e.removeChild(e.firstChild); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
function mix(a, b, k) { return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)]; }
function setText(id, s) { var e = $(id); e.textContent = s || ''; e.hidden = !s; }
function say(msg) { var l = $('live'); l.textContent = ''; setTimeout(function () { l.textContent = msg; }, 40); }

/* Words from a link are a stranger's words: control characters and the invisible marks that can
   reverse or disguise text are removed, lines are kept only where lines belong, lengths are capped. */
var STRIP = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g;
function cut(s, max) { var a = Array.from(s); return a.length > max ? a.slice(0, max).join('') : s; }
function line(v, max) {
  if (typeof v !== 'string') return '';
  return cut(v.replace(/[\r\n\t\u2028\u2029]+/g, ' ').replace(STRIP, '').replace(/ {2,}/g, ' ').trim(), max);
}
function block(v, max) {
  if (typeof v !== 'string') return '';
  return cut(v.replace(/\r\n?|[\u2028\u2029]/g, '\n').replace(/\t/g, ' ').replace(STRIP, '')
    .replace(/ +\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim(), max);
}

/* ── 3 · The link itself ───────────────────────────────────────────────────────────────────── */
function b64uFromBytes(u8) {
  var s = '', CH = 0x8000;
  for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function bytesFromB64u(str) {
  if (typeof str !== 'string' || !/^[A-Za-z0-9_-]*$/.test(str) || str.length % 4 === 1) throw new Error('b64');
  var b = str.replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  var bin = atob(b), u8 = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}
function bytesFromB64(b64) { var bin = atob(b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; }
function b64ToB64u(b64) { return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function utf8(s) { return new TextEncoder().encode(s); }
function unutf8(u8) { return new TextDecoder('utf-8', { fatal: true }).decode(u8); }
function fnv(u8) { var h = 0x811c9dc5; for (var i = 0; i < u8.length; i++) { h ^= u8[i]; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
function newId() { var u = new Uint8Array(9); (window.crypto || window.msCrypto).getRandomValues(u); return b64uFromBytes(u); }
var PKRE = /^B[A-Za-z0-9_-]{86}$/, BKRE = /^[A-Za-z0-9_-]{150,260}$/, BACKRE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
var IDRE = /^[A-Za-z0-9_-]{8,24}$/, DATERE = /^\d{4}-\d{2}-\d{2}$/, MAXLINK = 60000;

function makeFragment(g, photoB64u, photoBytes) {
  var o = { v: 1, k: g.k, id: g.id, to: g.to, fr: g.fr, s: g.s, m: g.m, sg: g.sg, kp: g.kp, d: g.d };
  if (g.re) o.re = g.re;
  if (g.pk) o.pk = g.pk;   /* Build 260 · where a light may come back to, locked inside too */
  if (g.w) o.w = g.w;   /* Build 259 · the moment it waits for, locked inside with everything else */
  if (photoBytes && photoB64u) { o.pl = photoBytes.length; o.ph = fnv(photoBytes); }
  var f = '1.' + b64uFromBytes(utf8(JSON.stringify(o)));
  if (photoBytes && photoB64u) f += '.' + photoB64u;
  return f;
}
function parseFragment(h) {
  if (typeof h !== 'string') return null;
  if (h.charAt(0) === '#') h = h.slice(1);
  if (h.length < 4 || h.length > MAXLINK) return null;
  var parts = h.split('.');
  if (parts[0] !== '1' || parts.length < 2 || parts.length > 3) return null;
  var o;
  try { o = JSON.parse(unutf8(bytesFromB64u(parts[1]))); } catch (e) { return null; }
  if (!o || typeof o !== 'object' || Array.isArray(o) || o.v !== 1) return null;
  var k = o.k === 'a' ? 'a' : o.k === 'g' ? 'g' : null;
  var id = (typeof o.id === 'string' && IDRE.test(o.id)) ? o.id : null;
  if (!k || !id) return null;
  var g = {
    k: k, id: id, to: line(o.to, 40), fr: line(o.fr, 40), m: block(o.m, k === 'a' ? 600 : 1500), sg: line(o.sg, 80),
    kp: 1, d: (typeof o.d === 'string' && DATERE.test(o.d) && niceDate(o.d)) ? o.d : '',
    re: (typeof o.re === 'string' && IDRE.test(o.re)) ? o.re : '', w: k === 'g' ? waitOf(o.w) : '', pk: (k === 'g' && typeof o.pk === 'string' && PKRE.test(o.pk)) ? o.pk : '', s: [], photo: null, photoBroken: false, link: h
  };
  if (Array.isArray(o.s)) for (var i = 0; i < o.s.length && g.s.length < 3; i++) if (isSense(o.s[i]) && g.s.indexOf(o.s[i]) < 0) g.s.push(o.s[i]);
  if (!g.s.length) return null;
  var pl = (typeof o.pl === 'number' && o.pl > 3 && o.pl <= 40000 && Math.floor(o.pl) === o.pl) ? o.pl : 0;
  var ph = (typeof o.ph === 'string' && /^[0-9a-f]{8}$/.test(o.ph)) ? o.ph : '';
  if (pl) {   /* Build 248 · an answer may carry the answerer's picture too, read just as carefully */
    var ok = false;
    if (parts.length === 3 && ph) {
      try { var b = bytesFromB64u(parts[2]); ok = b.length === pl && fnv(b) === ph && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF; if (ok) g.photo = b; } catch (e) { ok = false; }
    }
    g.photoBroken = !ok;
  }
  return g;
}
function base() { return (/(^|\.)aurasense\.app$/.test(location.hostname) ? 'https://aurasense.app' : location.origin) + '/gift'; }

/* ── 3b · The locked link · Build 216 · 29 November 2026 ──────────────────────────────────────
   The founder's first gift, to a friend, could not travel by text message: a link that carries the whole gift
   is too long for Messages. The founder: "Why can't a link shortener be used?" … "Yeh let's do that then."
   A public shortener would keep the whole gift, words and face, on a stranger's computers. So:
   · The gift is LOCKED on the sender's own phone (AES-GCM, a fresh 128-bit key for every gift).
   · Only the locked box goes to Aurasense's gift keeper. Aurasense can never open it.
   · The key travels only in the link, after the "#", which browsers never send anywhere.
     https://aurasense.app/gift#2.<box name>.<key>  : about 70 characters, like any ordinary link.
   · The keeper has two narrow doors only: put a locked box in (it names it), get a box by its name.
     No browser can list, change or remove what it keeps.
   · A box that comes back is a stranger's until it unlocks, and is then read by the same careful
     reader as every other link (parseFragment). A box that was tampered with will not unlock.   */
var GATE = window.AURASENSE_GATE || {};
var KEEPER = (typeof GATE.url === 'string' && /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(GATE.url) &&
  typeof GATE.key === 'string' && /^sb_publishable_[A-Za-z0-9_-]+$/.test(GATE.key)) ? { url: GATE.url, key: GATE.key } : null;
var BOXRE = /^[A-Za-z0-9_-]{16}$/, LOCKRE = /^#?2\.([A-Za-z0-9_-]{16})\.([A-Za-z0-9_-]{22})$/, AAD = 'aurasense-gift-2';
function canUnlock() { return !!(window.fetch && window.crypto && window.crypto.subtle && window.crypto.getRandomValues && window.TextEncoder); }
function canLock() { return !!(KEEPER && canUnlock()); }
function keeper(door, body) {
  var ctl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
  return fetch(KEEPER.url + '/rest/v1/rpc/' + door, {
    method: 'POST',
    headers: { 'apikey': KEEPER.key, 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body), credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'error', mode: 'cors',
    signal: ctl ? ctl.signal : undefined
  }).then(function (r) {
    clearTimeout(timer);
    if (!r.ok) { var e = new Error('keeper'); e.away = r.status === 404 || r.status === 408 || r.status === 429 || r.status >= 500; throw e; }
    return r.json();
  }, function () { clearTimeout(timer); var e = new Error('keeper'); e.away = true; throw e; });   /* no connection, or too slow */
}
function lockGift(frag) {
  if (!canLock()) return Promise.reject(new Error('cannot lock'));
  var raw = new Uint8Array(16), iv = new Uint8Array(12), sub = window.crypto.subtle;
  window.crypto.getRandomValues(raw); window.crypto.getRandomValues(iv);
  return sub.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt']).then(function (k) {
    return sub.encrypt({ name: 'AES-GCM', iv: iv, additionalData: utf8(AAD), tagLength: 128 }, k, utf8(frag));
  }).then(function (ct) {
    var c = new Uint8Array(ct), box = new Uint8Array(13 + c.length);
    box[0] = 2; box.set(iv, 1); box.set(c, 13);
    return keeper('gift_put', { p_box: b64uFromBytes(box) });
  }).then(function (name) {
    if (typeof name !== 'string' || !BOXRE.test(name)) throw new Error('keeper name');
    return { name: name, hash: '2.' + name + '.' + b64uFromBytes(raw) };
  });
}
function unlockGift(name, keyStr) {
  var raw, sub = window.crypto.subtle;
  try { raw = bytesFromB64u(keyStr); } catch (e) { return Promise.reject(new Error('key')); }
  if (raw.length !== 16 || !BOXRE.test(name)) return Promise.reject(new Error('key'));
  return keeper('gift_get', { p_id: name }).then(function (box) {
    if (box == null) { var e = new Error('gone'); e.gone = true; throw e; }
    if (typeof box !== 'string' || box.length > 100000) throw new Error('box');
    var b = bytesFromB64u(box);
    if (b.length < 13 + 16 + 4 || b[0] !== 2) throw new Error('box');
    return sub.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']).then(function (k) {
      return sub.decrypt({ name: 'AES-GCM', iv: b.subarray(1, 13), additionalData: utf8(AAD), tagLength: 128 }, k, b.subarray(13));
    });
  }).then(function (pt) { return unutf8(new Uint8Array(pt)); });
}
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function niceDate(s) {
  if (!s || !DATERE.test(s)) return '';
  var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
  if (isNaN(d.getTime()) || d.getFullYear() !== +p[0] || d.getMonth() !== +p[1] - 1 || d.getDate() !== +p[2]) return '';
  try { return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return s; }
}
/* ── 3c · A gift that waits · Build 259 · 21 December 2026 ────────────────────────────────────
   The founder's yes, 6 December: a gift "veiled until the moment the giver chooses". His words for the turn of
   the year, from June: "At sunset tonight, sense your place"; now, "At midnight, sense your place".
   · The giver may choose a moment: Christmas morning, midnight as the year turns, or one of their own.
   · The moment is a day and a time wherever the RECEIVER is, so one midnight arrives place by place.
   · It asks, it never locks. Like the label on a wrapped gift ("not till Christmas"), it says what the giver
     would love, and the receiver may still open it. Nobody is held up by a kindness, and nobody who cannot
     wait (illness, distance, a phone being handed back) is shut out.
   · Anything that is not a real moment within the coming year is set aside, and the gift simply opens.
   · The moment is locked inside the gift. Aurasense never learns it.                                  */
var WAITRE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/, WAITMAX = 300 * 864e5;   /* gifts are kept one year: leave weeks to open it */
function two(n) { return ('0' + n).slice(-2); }
function waitTime(w) {
  var m = WAITRE.exec(w || ''); if (!m) return 0;
  var d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  if (isNaN(d.getTime()) || d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3] || +m[4] > 23 || +m[5] > 59) return 0;
  return d.getTime();
}
function waitOf(w) { var t = typeof w === 'string' ? waitTime(w) : 0; return (t && t < Date.now() + 366 * 864e5) ? w : ''; }
function stillWaits(g) { return !!(g && g.w && waitTime(g.w) > Date.now()); }
function whenWords(w) {
  var m = WAITRE.exec(w), t = waitTime(w); if (!t) return '';
  if (/-12-25T07:00$/.test(w)) return 'on Christmas morning';
  if (/-01-01T00:00$/.test(w)) return 'at midnight, as ' + m[1] + ' begins';
  var d = new Date(t), day, hour;
  try { day = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); hour = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
  catch (e) { day = m[1] + '-' + m[2] + '-' + m[3]; hour = m[4] + ':' + m[5]; }
  return 'on ' + day + ' at ' + hour;
}
function howFar(ms) {
  var min = Math.ceil(ms / 6e4), hr = Math.round(ms / 36e5), a = new Date(), b = new Date(Date.now() + ms);
  if (min <= 1) return 'less than a minute away';
  if (min < 90) return min + ' minutes from now';
  if (hr < 24) return 'about ' + hr + ' hours from now';
  var days = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  return days <= 1 ? 'tomorrow' : days + ' days from now';
}
function poss(n) { return n + '’s'; }
function lightOf(n) { return n ? poss(n) + ' light' : 'This light'; }

/* ── 4 · Kept on this device, and nowhere else ─────────────────────────────────────────────── */
var KEY = 'as_gifts', NAMEKEY = 'as_gift_name', DRAFTKEY = 'as_gift_draft', LINKRE = /^1\.[A-Za-z0-9_-]{8,}(\.[A-Za-z0-9_-]+)?$/;
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function load() {
  var a; try { a = JSON.parse(lsGet(KEY) || '[]'); } catch (e) { a = []; }
  if (!Array.isArray(a)) return [];
  var out = [];
  a.forEach(function (x) {
    if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !IDRE.test(x.id) || (x.role !== 'got' && x.role !== 'sent')) return;
    var link = (typeof x.link === 'string' && x.link.length <= MAXLINK && LINKRE.test(x.link)) ? x.link : null;
    out.push({ id: x.id, role: x.role, k: x.k === 'a' ? 'a' : 'g', link: link, lk: (typeof x.lk === 'string' && BOXRE.test(x.lk)) ? x.lk : '', to: line(x.to, 40), fr: line(x.fr, 40),
      core: isSense(x.core) ? x.core : 'love', d: (typeof x.d === 'string' && DATERE.test(x.d)) ? x.d : '', at: +x.at || 0, dissolved: !!x.dissolved,
      seen: (x.role === 'sent' && typeof x.seen === 'string' && DATERE.test(x.seen)) ? x.seen : '',
      bk: (x.role === 'sent' && typeof x.bk === 'string' && BKRE.test(x.bk)) ? x.bk : '',
      bg: (x.role === 'sent' && Array.isArray(x.bg)) ? x.bg.filter(function (b) { return typeof b === 'string' && BACKRE.test(b); }).slice(-8) : [],
      fresh: x.role === 'got' && x.fresh === true });
  });
  return out;
}
function store(list) {
  list = list.slice(-40);
  while (list.length) { if (lsSet(KEY, JSON.stringify(list))) return true; list = list.slice(1); }
  return lsSet(KEY, '[]');
}
function remember(e) { var list = load().filter(function (x) { return !(x.id === e.id && x.role === e.role); }); list.push(e); return store(list); }

/* ── 4b · Know it arrived · Build 252 · 7 December 2026 ───────────────────────────────────────
   The founder: "We need a way for the sms sender to know if it's been received too." His answer to how:
   "Automatic yes." So:
   · When someone taps "Receive it" on a locked gift, their phone quietly tells the keeper that this
     box was received. Only "received" and a time are kept, tied to a box name that only the giver
     and the receiver know. Nothing about who, where or what.
   · The giver's own list asks the keeper about its own boxes only, and shows "Received ✓" and the day.
   · Never in a giver's own preview, never for a gift this device sent, never for an old long link.
   · If the keeper has not learned these doors yet, nothing is said and nothing is shown.          */
function ownBox(name) { return !!name && load().some(function (x) { return x.role === 'sent' && x.lk === name; }); }
function canMarkSeen(g) { return !!(g && KEEPER && !previewing && typeof g.lk === 'string' && BOXRE.test(g.lk) && !ownBox(g.lk)); }
function tellSeen(g) {
  if (!canMarkSeen(g)) return;
  keeper('gift_seen', { p_id: g.lk }).then(function () {}, function () {});   /* quiet: a missed mark never troubles the receiver */
}
function localDay(iso) {
  var t = Date.parse(iso); if (isNaN(t)) return '';
  var d = new Date(t); if (d.getFullYear() < 2026 || t > Date.now() + 864e5) return '';
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function askSeen(names) {
  /* the keeper answers only for names already received; anything unexpected is set aside */
  return keeper('gift_seen_at', { p_ids: names.slice(0, 50) }).then(function (rows) {
    var out = {};
    if (!Array.isArray(rows)) return out;
    rows.slice(0, 50).forEach(function (r) {
      if (!r || typeof r !== 'object' || typeof r.id !== 'string' || names.indexOf(r.id) < 0 || typeof r.seen_at !== 'string') return;
      var day = localDay(r.seen_at); if (day) out[r.id] = day;
    });
    return out;
  });
}
function keepSeen(found) {
  var list = load(), changed = false;
  list.forEach(function (x) { if (x.role === 'sent' && x.lk && found[x.lk] && !x.seen) { x.seen = found[x.lk]; changed = true; } });
  if (changed) store(list);
}
var seenDoor = null;   /* asked once per visit: does the keeper know the new doors yet? */
function seenDoorReady() {
  if (!seenDoor) seenDoor = keeper('gift_seen_at', { p_ids: [] }).then(function () { return true; }, function () { seenDoor = null; return false; });
  return seenDoor;
}
function seenText(day) { return 'Received ✓ ' + (niceDate(day) || ''); }
/* ── 3d · A light returned · Build 260 · 21 December 2026 ─────────────────────────────────────
   The founder's mother sent her light back and it never reached him; a friend could not work out how to send hers at
   all. Both stumbled at the same place: a light sent back travelled only inside a message. Now it lands by itself.
   · When a gift is made, this phone makes a pair of keys. One, the return address, travels locked inside the
     gift. The other never leaves this phone.
   · A light sent back is locked to that address on the answerer's own phone, and left beside the gift. Only the
     phone that made the gift can open it. Not Aurasense, and not anyone the gift was passed on to.
   · Whoever sends it may also tell the giver, with the light itself in the message. Two roads, because iPhones
     let go of what a website keeps after seven days of browsing without a visit, and the keys would go with it.
   · If the keeper has not learned these doors yet, or cannot be reached, the old way works exactly as before.   */
var BACKAAD = 'aurasense-gift-back-1|', EC = { name: 'ECDH', namedCurve: 'P-256' };
function makeKeys(d) {
  if (!d || d.pk || !canLock()) return;
  var sub = window.crypto.subtle;
  try {
    sub.generateKey(EC, true, ['deriveBits']).then(function (k) {
      return Promise.all([sub.exportKey('raw', k.publicKey), sub.exportKey('pkcs8', k.privateKey)]);
    }).then(function (r) {
      var pk = b64uFromBytes(new Uint8Array(r[0])), bk = b64uFromBytes(new Uint8Array(r[1]));
      if (!PKRE.test(pk) || !BKRE.test(bk)) return;
      d.pk = pk; d.bk = bk;
      if (D === d) { saveDraft(); if (cur && cur.id === 's-ready') fillReady(true); }
    }).catch(function () {});   /* without keys the gift still travels, and an answer comes by message */
  } catch (e) {}
}
function backKey(shared, eph, pk) {
  var tag = utf8(BACKAAD), m = new Uint8Array(shared.length + eph.length + pk.length + tag.length), sub = window.crypto.subtle;
  m.set(shared, 0); m.set(eph, shared.length); m.set(pk, shared.length + eph.length); m.set(tag, shared.length + eph.length + pk.length);
  return sub.digest('SHA-256', m).then(function (h) { return sub.importKey('raw', h, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']); });
}
function sealBack(pkStr, name, frag) {
  var sub = window.crypto.subtle, pk = bytesFromB64u(pkStr), iv = new Uint8Array(12), eph;
  window.crypto.getRandomValues(iv);
  return Promise.all([sub.importKey('raw', pk, EC, false, []), sub.generateKey(EC, true, ['deriveBits'])]).then(function (r) {
    return Promise.all([sub.exportKey('raw', r[1].publicKey), sub.deriveBits({ name: 'ECDH', public: r[0] }, r[1].privateKey, 256)]);
  }).then(function (r) {
    eph = new Uint8Array(r[0]);
    return backKey(new Uint8Array(r[1]), eph, pk);
  }).then(function (k) {
    return sub.encrypt({ name: 'AES-GCM', iv: iv, additionalData: utf8(BACKAAD + name), tagLength: 128 }, k, utf8(frag));
  }).then(function (ct) {
    var c = new Uint8Array(ct), box = new Uint8Array(1 + 65 + 12 + c.length);
    box[0] = 3; box.set(eph, 1); box.set(iv, 66); box.set(c, 78);
    return b64uFromBytes(box);
  });
}
function openBack(bkStr, pkStr, name, boxStr) {
  var sub = window.crypto.subtle, b, eph, pk;
  try { b = bytesFromB64u(boxStr); pk = bytesFromB64u(pkStr); if (b.length < 78 + 20 || b[0] !== 3) throw 0; } catch (e) { return Promise.reject(new Error('back')); }
  eph = b.subarray(1, 66);
  return Promise.all([sub.importKey('raw', eph, EC, false, []), sub.importKey('pkcs8', bytesFromB64u(bkStr), EC, false, ['deriveBits'])]).then(function (r) {
    return sub.deriveBits({ name: 'ECDH', public: r[0] }, r[1], 256);
  }).then(function (sh) { return backKey(new Uint8Array(sh), eph, pk); }).then(function (k) {
    return sub.decrypt({ name: 'AES-GCM', iv: b.subarray(66, 78), additionalData: utf8(BACKAAD + name), tagLength: 128 }, k, b.subarray(78));
  }).then(function (pt) { return unutf8(new Uint8Array(pt)); });
}
var backDoor = null;   /* asked once per visit: does the keeper know these doors yet? */
function backDoorReady() {
  if (!backDoor) backDoor = keeper('gift_back_list', { p_gifts: [] }).then(function (r) { return Array.isArray(r); }, function () { backDoor = null; return false; });
  return backDoor;
}
function canLand(g) { return !!(g && g.k === 'g' && g.pk && canLock() && typeof g.lk === 'string' && BOXRE.test(g.lk) && !previewing); }
/* the giver's side: has anything come back for the gifts this phone sent? */
var gathering = false;
function gatherBacks() {
  if (gathering || !canLock()) return;
  var mine = {}, names = [];
  load().forEach(function (x) { if (x.role === 'sent' && x.k === 'g' && x.lk && x.bk && x.link) { mine[x.lk] = x; names.push(x.lk); } });
  if (!names.length) return;
  gathering = true;
  keeper('gift_back_list', { p_gifts: names.slice(-40) }).then(function (rows) {
    if (!Array.isArray(rows)) return 0;
    var todo = rows.slice(0, 200).filter(function (r) {
      return r && typeof r.gift === 'string' && own(mine, r.gift) && typeof r.back === 'string' && BACKRE.test(r.back) && mine[r.gift].bg.indexOf(r.back) < 0;
    }).slice(0, 12), landed = [];
    return todo.reduce(function (p, r) {
      return p.then(function () { return keeper('gift_back_get', { p_back: r.back }); }).then(function (box) {
        var x = mine[r.gift], own0 = parseFragment(x.link);
        if (typeof box !== 'string' || box.length > 100000 || !own0 || !own0.pk) return;
        return openBack(x.bk, own0.pk, x.lk, box).then(function (frag) {
          var a = parseFragment(frag);   /* a stranger's words until read by the same careful reader, and only an answer to this very gift */
          if (a && a.k === 'a' && a.re === x.id) {
            var had = load().some(function (y) { return y.role === 'got' && y.id === a.id; });
            if (!had) { remember({ id: a.id, role: 'got', k: 'a', link: a.link, lk: '', to: a.to, fr: a.fr, core: a.s[0], d: a.d, at: Date.now(), fresh: true }); landed.push(a); }
          }
          tookBack(x.id, r.back);
        }, function () { tookBack(x.id, r.back); });   /* one that will not open is set aside, never shown broken */
      }).catch(function () {});
    }, Promise.resolve()).then(function () { return landed; });
  }).then(function (landed) {
    gathering = false;
    if (landed && landed.length && cur && cur.id === 's-home') { showHome(true); say(landed.length > 1 ? 'Lights have come back to you.' : 'A light has come back to you' + (landed[0].fr ? ' from ' + landed[0].fr : '') + '.'); }
  }, function () { gathering = false; });
}
function tookBack(id, back) {
  var list = load(); list.forEach(function (x) { if (x.role === 'sent' && x.id === id && x.bg.indexOf(back) < 0) x.bg = x.bg.concat(back).slice(-8); }); store(list);
}
function forget(e) { store(load().filter(function (x) { return !(x.id === e.id && x.role === e.role); })); }
function loadName() { return line(lsGet(NAMEKEY) || '', 40); }
function saveName(n) { if (n) lsSet(NAMEKEY, n); }

/* ── 5 · The light itself: one sky behind every screen ─────────────────────────────────────── */
var Scene = (function () {
  var cv = $('sky'), ctx = cv.getContext('2d', { alpha: false });
  var W = 1, H = 1, dpr = 1, bg = null, stars = [], auras = {}, parts = [], ab = null, t = 0, last = 0, bond = 0;
  var still = false, calm = false, screen = null;
  var DRAW = ['home', 'draft', 'answer', 'sent', 'gift', 'mine'];

  function seeded(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  (function () { var r = seeded(20261128); for (var i = 0; i < 90; i++) stars.push({ x: r(), y: r(), s: .35 + r() * 1.05, p: r() * TAU, f: .04 + r() * .16, a: .16 + r() * .42 }); })();

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(window.innerWidth * dpr)); H = Math.max(1, Math.round(window.innerHeight * dpr));
    cv.width = W; cv.height = H;
    bg = document.createElement('canvas'); bg.width = W; bg.height = H;
    var b = bg.getContext('2d'), g = b.createRadialGradient(W * .5, H * .26, 0, W * .5, H * .26, Math.max(W, H) * .9);
    g.addColorStop(0, '#1d1736'); g.addColorStop(.42, '#110e1f'); g.addColorStop(1, '#07060c');
    b.fillStyle = g; b.fillRect(0, 0, W, H);
  }
  function makeMotes() {
    var m = [];
    for (var i = 0; i < 22; i++) m.push({ ang: Math.random() * TAU, r0: .4 + Math.random() * .56, life: Math.random(), sp: .07 + Math.random() * .07, sz: .7 + Math.random() * 1.3, li: i % 3, dir: Math.random() < .5 ? -1 : 1 });
    return m;
  }
  function makeBlobs() {
    var b = [];
    for (var i = 0; i < 6; i++) b.push({ a: Math.random() * TAU, r: .5 + Math.random() * .33, vr: .25 + Math.random() * .5, ph: Math.random() * TAU });
    return b;
  }
  function aura(k) {
    if (!auras[k]) auras[k] = { ids: [], layers: [], c2s: [], weights: [], face: null, video: null, vc: null, vctx: null, vA: 0, veil: 0, veilTarget: 0,
      fade: 0, pearl: false, alpha: 0, x: 0, y: 0, R: 0, el: null, glide: 0, pulse: 0, motes: makeMotes(), blobs: makeBlobs(),
      rips: [], lastRip: null, ripN: 0 };
    return auras[k];
  }

  /* where each light belongs: the screen marks a place for it, and the light follows that place */
  function layout(dt) {
    var seen = {};
    if (screen) {
      var as = screen.querySelectorAll('[data-aura]');
      for (var i = 0; i < as.length; i++) {
        var e = as[i], r = e.getBoundingClientRect();
        if (!r.width) continue;
        var k = e.getAttribute('data-aura'), a = aura(k), tx = (r.left + r.width / 2) * dpr, ty = (r.top + r.height / 2) * dpr, tR = r.width / 2 * dpr;
        if (a.el !== e) { a.el = e; a.slow = screen.id === 's-received'; a.glide = (a.alpha > .02 && !still) ? (a.slow ? 2.8 : 1.1) : 0; }
        if (a.glide > 0 && a.R > 0) { var f = 1 - Math.exp(-dt * (a.slow ? 1.9 : 4.2)); a.x += (tx - a.x) * f; a.y += (ty - a.y) * f; a.R += (tR - a.R) * f; a.glide -= dt; }
        else { a.x = tx; a.y = ty; a.R = tR; }
        seen[k] = 1;
      }
    }
    for (var k2 in auras) {
      if (!own(auras, k2)) continue;
      var b = auras[k2], tg = seen[k2] ? 1 : 0;
      b.alpha += (tg - b.alpha) * (1 - Math.exp(-dt * (tg ? 2.0 : 3.0)));
      if (!tg && b.alpha < .004) { b.alpha = 0; b.el = null; }
      b.veil += (b.veilTarget - b.veil) * (1 - Math.exp(-dt * 1.05));
      b.pulse *= Math.exp(-dt * 1.5);
      var vt = (b.video && b.video.readyState >= 2) ? 1 : 0;
      b.vA += (vt - b.vA) * (1 - Math.exp(-dt * 2.4));
      if (!b.video && b.vc && b.vA < .01) { b.vctx.clearRect(0, 0, b.vc.width, b.vc.height); b.vc = null; b.vctx = null; b.vA = 0; }
    }
  }

  function haze(x, y, r, c, a) {
    if (a <= .002 || r <= 0) return;
    var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function ring(x, y, r0, r1, r2, c, a) {
    if (a <= .002) return;
    var g = ctx.createRadialGradient(x, y, r0, x, y, r2), m = clamp((r1 - r0) / (r2 - r0), .01, .99);
    g.addColorStop(0, rgba(c, 0)); g.addColorStop(m, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r2, 0, TAU); ctx.fill();
  }
  function mask(c, S) { var g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.72, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); return g; }
  /* the person's own face, live, mirrored and softened at the edge; never kept */
  function feather(a) {
    var v = a.video, S = 256, vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh) return;
    if (!a.vc) { a.vc = document.createElement('canvas'); a.vc.width = a.vc.height = S; a.vctx = a.vc.getContext('2d'); }
    var c = a.vctx, side = Math.min(vw, vh);
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, S, S);
    c.save(); c.translate(S, 0); c.scale(-1, 1); c.drawImage(v, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, S, S); c.restore();
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = mask(c, S); c.fillRect(0, 0, S, S); c.globalCompositeOperation = 'source-over';
  }
  function drawMotes(a, x, y, R, A, dt) {
    var L = a.layers, n = L.length;
    if (!n && !a.pearl) return;
    var k = clamp(R / (150 * dpr), .6, 1.5) * dpr, disp = 1 + a.fade * 3;
    for (var i = 0; i < a.motes.length; i++) {
      var m = a.motes[i];
      if (!still) { m.life += dt * m.sp * disp; if (m.life > 1) { m.life -= 1; m.ang = Math.random() * TAU; m.r0 = .4 + Math.random() * .56; } m.ang += dt * .03 * m.dir; }
      var li = n ? Math.min(m.li, n - 1) : 0, c = n ? L[li] : PEARL, w = n ? (a.weights[li] == null ? 1 : a.weights[li]) : 1;
      var al = Math.sin(Math.PI * m.life) * .7 * A * w * (1 - a.veil * .6);
      if (al < .01) continue;
      var rr = (m.r0 + m.life * .34) * R, mx = x + Math.cos(m.ang) * rr, my = y + Math.sin(m.ang) * rr, s = m.sz * k;
      ctx.fillStyle = rgba(c, al * .2); ctx.beginPath(); ctx.arc(mx, my, s * 3, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba(mix(c, WHITE, .35), al); ctx.beginPath(); ctx.arc(mx, my, s, 0, TAU); ctx.fill();
    }
  }
  /* An aura: hard identity at the heart, soft bleed at the rim, no edge anywhere. The six-second
     breath is the clock. A face sits inside it, with its heart's colour around it. */
  function sigOf(a) { var k = a.ids && a.ids[0]; return (k && SENSES[k]) ? SENSES[k].sig : PEARLSIG; }
  function weight0(a) { return a.layers.length ? (a.weights[0] == null ? 1 : a.weights[0]) : 0; }

  /* THE LIVING FIELD · the Seeking's four bodies riding one breath (the living motion study, July 2026):
     the spiritual cocoon and its fine edge, the mental ripples leaving it, the emotional smoke or grains,
     and the vortex for the senses that turn. The heart sense sets the motion; every chosen sense lends
     its colour, so the breakdown can be seen moving, not only read. On a dark sky the edge can be finer
     than the Seeking's daytime one, and still never shimmers faster than three times a second. */
  function field(a, x, y, Rw, v, S, cols, c2s, br, emit) {
    if (v < .01) return;
    var rb = Rw * .56, soft = 1 + (S.soft - 1) * .65, T = t, n = cols.length;
    var outer = rb * 1.62 * soft, og = ctx.createRadialGradient(x, y, rb * .55, x, y, outer);
    og.addColorStop(0, rgba(cols[0], (.13 + br * .13) * v));
    og.addColorStop(.45, rgba(cols[n > 1 ? 1 : 0], (.07 + br * .05) * v));
    og.addColorStop(1, rgba(cols[n - 1], 0));
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, y, outer, 0, TAU); ctx.fill();
    var N = 44, sh = S.shimmer * .8, ps = Math.max(.7 * dpr, rb * .02);
    for (var i = 0; i < N; i++) {
      var an = i / N * TAU;
      var f = Math.sin(T * 4.3 * sh + i * 2.13) * .5 + Math.sin(T * 6.8 * sh + i * .77) * .3 + Math.sin(T * 2.2 * sh + i * 4.9) * .2;
      var al = Math.max(0, f) * .42 * (.4 + br * .6) * v;
      if (al < .012) continue;
      var rr = rb * (1.30 + .075 * f) * soft;
      ctx.fillStyle = rgba(c2s[i % c2s.length], al); ctx.beginPath(); ctx.arc(x + Math.cos(an) * rr, y + Math.sin(an) * rr, ps, 0, TAU); ctx.fill();
    }
    if (emit && !still && (a.lastRip == null || t - a.lastRip > S.mental * 1.2 / 1000)) { a.lastRip = t; a.ripN++; a.rips.push({ age: 0, ci: a.ripN }); }
    for (var q = 0; q < a.rips.length; q++) {
      var k = a.rips[q].age, ra = rb * (.72 + k * .95), rw = Math.max(1.5 * dpr, rb * .05 * (1 - k * .4));
      ring(x, y, Math.max(0, ra - rw), ra, ra + rw, c2s[a.rips[q].ci % c2s.length], (1 - k) * (1 - k) * .40 * v);
    }
    if (S.particle) {
      var gr = 60, ga = .5 + .7 * v, gs = Math.max(.8 * dpr, rb * .022);
      for (var j = 0; j < gr; j++) {
        var ang = j / gr * TAU + T * .22 * S.dir, wv = Math.sin(ang * 3 - T * 1.4) * .5 + Math.sin(ang * 5 + T * .9) * .3;
        var rad = rb * (.66 + .34 * (.5 + .5 * wv)), gv = Math.max(0, wv) * ga * (.4 + br * .6) * v;
        if (gv < .02) continue;
        ctx.fillStyle = rgba(j % 3 ? c2s[j % c2s.length] : cols[j % n], gv * .66);
        ctx.beginPath(); ctx.arc(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad, gs, 0, TAU); ctx.fill();
      }
    } else {
      for (var b = 0; b < a.blobs.length; b++) {
        var B = a.blobs[b], brad = rb * (B.r * (.70 + .32 * Math.sin(T * B.vr + B.ph)));
        var bx = x + Math.cos(B.a + T * .28 * S.dir) * brad, by = y + Math.sin(B.a + T * .28 * S.dir) * brad;
        var size = rb * (.30 + .12 * Math.sin(T * .7 + B.ph * 1.7)) * 1.22, bg2 = ctx.createRadialGradient(bx, by, 0, bx, by, size);
        var near = .5 + .5 * smooth(.3, .62, brad / rb), bc = b % 2 ? c2s[b % c2s.length] : cols[b % n];
        bg2.addColorStop(0, rgba(bc, (.14 + br * .17) * v * near));
        bg2.addColorStop(.5, rgba(bc, (.07 + br * .05) * v * near));
        bg2.addColorStop(1, rgba(cols[b % n], 0));
        ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(bx, by, size, 0, TAU); ctx.fill();
      }
    }
    if (S.vortex) {
      var per = 96, spin = T * .5 * (S.vortex < 0 ? -1 : 1);
      for (var u = 0; u < per; u++) {
        var tt = u / per, va = tt * TAU * 2 + spin, vr = rb * (.14 + tt * 1.05), val = Math.abs(S.vortex) * (1 - tt) * .5 * (.4 + br * .6) * v * (.35 + .65 * smooth(0, .3, tt));
        if (val < .02) continue;
        ctx.fillStyle = rgba(c2s[0], val * .78);
        ctx.beginPath(); ctx.arc(x + Math.cos(va) * vr, y + Math.sin(va) * vr, Math.max(.7 * dpr, rb * .026 * (1 - tt * .5)), 0, TAU); ctx.fill();
      }
    }
  }
  /* the etheric body: the fast throb held close, here a ring of the heart's own light around the face */
  function etheric(x, y, rF, R, v, S, c2, br, faceK, sc) {
    if (v < .01) return;
    var th = still ? .5 : .5 - .5 * Math.cos(TAU * t / (S.ether * 2.2)), base = faceK > .3 ? rF * 1.04 : R * .56 * .44;
    var er = base * (1 + .055 * th) * sc, ew = Math.max(2 * dpr, R * .56 * .07 * (.6 + th * .6));
    ring(x, y, Math.max(0, er - ew), er, er + ew * 1.3, c2, (.08 + th * .44) * (.45 + br * .55) * v);
  }
  /* An aura: hard identity at the heart, soft bleed at the rim, no edge anywhere. Each added sense
     widens it a touch and lends a little more glow (the founder, 29 Nov: "slightly wider ... more on the
     glowing too, impressive and living"). Its breath is its heart sense's own. */
  function drawAura(a, dt) {
    var A = a.alpha * (1 - a.fade);
    if (A < .004 || a.R < 2) return;
    var R = a.R * (1 + a.fade * .22), x = a.x, y = a.y, V = a.veil, S = sigOf(a);
    var br = still ? .5 : .5 - .5 * Math.cos(TAU * t / (S.breath * 1.2));
    var sc = 1 + .065 * br + .07 * a.pulse, glow = (.8 + .2 * br) * (1 + .3 * a.pulse);
    var rF = R * .36, L = a.layers, n = L.length, heart = n ? L[0] : PEARL, widen = 1 + .07 * Math.max(0, n - 1);
    if (!still) for (var q = a.rips.length - 1; q >= 0; q--) { a.rips[q].age += dt / 2.6; if (a.rips[q].age >= 1) a.rips.splice(q, 1); }
    if (a.video && a.video.readyState >= 2) feather(a);
    var fs = null, fa = 0;
    if (a.face) { fs = a.face; fa = A * (1 - V); }
    else if (a.vc && a.vA > .01) { fs = a.vc; fa = A * a.vA; }
    var faceK = fs ? clamp(fa / Math.max(A, .001), 0, 1) : 0, coreK = 1 - faceK, soft = 1 - V * .42;
    ctx.globalCompositeOperation = 'lighter';
    haze(x, y, R * 1.5 * sc * widen * (1 + V * .22), heart, .13 * A * glow);
    for (var i = n - 1; i >= 0; i--) {
      var w = a.weights[i]; if (w == null) w = 1;
      if (w <= .001) continue;
      var c = L[i], outer = rF * (1.75 + .56 * i) * sc * widen * (1 + V * .38), inner = rF * .5 * faceK;
      /* a person's own light carries what it received a little more softly than the giver's own light */
      var al = (i === 0 ? .46 : i === 1 ? .44 : .38) * w * A * glow * soft * (a.pearl ? .8 : 1);
      var g = ctx.createRadialGradient(x, y, inner, x, y, outer);
      g.addColorStop(0, rgba(c, al * .3 * coreK)); g.addColorStop(.16, rgba(c, al * .68)); g.addColorStop(.34, rgba(c, al * .7)); g.addColorStop(.52, rgba(c, al * .5)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, outer, 0, TAU); ctx.fill();
      /* each sense keeps its own band, so the light can be read: the breakdown, softly, with no edge */
      var pk = rF * (1.16 + .54 * i) * sc * widen * (1 + V * .38);
      ring(x, y, Math.max(0, pk - rF * .36), pk, pk + rF * .5, c, al * .5 * (1 - V * .6) * (i === 0 ? 1 - .65 * faceK : 1));
    }
    if (a.pearl) haze(x, y, rF * 1.55 * sc, PEARL, .32 * (1 - .45 * weight0(a)) * A * glow * soft);
    var fv = A * (1 - V * .7), Rf = R * sc * widen, w0 = weight0(a);
    if (a.pearl) {
      /* a person's own light, and what they receive coming into it: the two motions cross-fade, never swap */
      if (1 - w0 > .01) field(a, x, y, Rf, fv * (1 - w0) * .8, PEARLSIG, [PEARL], [PEARL2], br, w0 < .5);
      if (n && w0 > .01) field(a, x, y, Rf, fv * w0, S, L, a.c2s, br, w0 >= .5);
    } else if (n) field(a, x, y, Rf, fv * w0, S, L, a.c2s, br, true);
    drawMotes(a, x, y, R, A, dt);
    if (coreK > .01) {
      var cr = rF * (1.02 + V * .5) * sc, cg = ctx.createRadialGradient(x, y, 0, x, y, cr), ck = a.pearl ? .7 : 1;
      cg.addColorStop(0, 'rgba(255,255,255,' + (.22 * A * coreK * soft * ck).toFixed(3) + ')');
      cg.addColorStop(.4, rgba(mix(heart, WHITE, .5), .2 * A * coreK * soft * ck));
      cg.addColorStop(1, rgba(heart, 0));
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, cr, 0, TAU); ctx.fill();
    }
    if (fs && fa > .01) {
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, fa * 1.04);
      var fr = rF * 1.16 * sc; ctx.drawImage(fs, x - fr, y - fr, fr * 2, fr * 2); ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'lighter';
      ring(x, y, rF * .84 * sc, rF * 1.0 * sc, rF * 1.32 * sc, heart, .14 * fa * glow);
    }
    var eS = (a.pearl && w0 < .5) ? PEARLSIG : S, eC = (a.pearl && w0 < .5) || !n ? PEARL2 : a.c2s[0];
    etheric(x, y, rF, R, fv * (a.pearl ? 1 : w0), eS, eC, br, faceK, sc);
    ctx.globalCompositeOperation = 'source-over';
  }
  /* ── The light between · Build 240 · 6 December 2026 ───────────────────────────────────────
     the founder, for his mother's birthday: the threads between the two lights looked "a little like spiders
     legs". "Can you give your best effort in making it more ethereal and joyful?" "overall more spine
     tingling". So there are no lines at all now. Where the two lights face each other, their light
     gathers into one soft, breathing veil, the shape two overlapping circles make. Ribbons of each
     sense's own colour drift through it like aurora, two one way and one the other; sparks of light
     cross it both ways; and a third light is born at its heart, growing as the gift is shared and
     breathing with both of them. When the giving is complete, the third light blooms once and sparks
     rise from it. And once in every shared breath, at its fullest, the third light beats softly twice,
     a heartbeat that belongs to neither light alone (an attempt, offered for the founder to feel: easy to take
     away). Nothing twinkles faster than about twice a second. A phone set to reduce motion is given
     the veil and the third light, held still. */
  var sprites = {}, nSprites = 0, flow = [], sparks = [], bloom = -1, GOLD = [255, 214, 150], BLOOM = 5.6, flower = 0, fsz = 1;
  function sprite(c) {
    var key = c[0] + ',' + c[1] + ',' + c[2], s = sprites[key];
    if (s) return s;
    if (nSprites > 120) { sprites = {}; nSprites = 0; }
    s = document.createElement('canvas'); s.width = s.height = 64;
    var x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, rgba(c, 1)); g.addColorStop(.2, rgba(c, .8)); g.addColorStop(.45, rgba(c, .36));
    g.addColorStop(.7, rgba(c, .1)); g.addColorStop(1, rgba(c, 0));
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    sprites[key] = s; nSprites++;
    return s;
  }
  /* one soft glow, with no edge anywhere */
  function glow(c, x, y, r, a) {
    if (a <= .003 || r <= .5) return;
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.drawImage(sprite(c), x - r, y - r, r * 2, r * 2);
  }
  /* a point of light with its halo: round, no tail */
  function spark(c, x, y, sz, a) {
    if (a <= .01) return;
    glow(c, x, y, sz * 4.2, a * .42);
    ctx.globalAlpha = 1; ctx.fillStyle = rgba(mix(c, WHITE, .6), a * .95);
    ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill();
  }
  function q6(k) { return Math.round(clamp(k, 0, 1) * 6) / 6; }
  /* two soft swells, close together, at the fullest point of the breath */
  function beat(ph) { var a = (ph - .47) / .028, b = (ph - .545) / .03; return Math.exp(-a * a) + .7 * Math.exp(-b * b); }
  function bridge(g, m) {
    var dx = m.x - g.x, dy = m.y - g.y, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len;
    var S = sigOf(g), mw = (m.layers.length && m.c2s.length) ? q6(smooth(.2, .8, weight0(m))) : 0;
    return {
      ax: g.x + ux * g.R * .42, ay: g.y + uy * g.R * .42, bx: m.x - ux * m.R * .42, by: m.y - uy * m.R * .42,
      nx: -uy, ny: ux, w: Math.min(g.R, m.R),
      sw: still ? 0 : Math.sin(t * .31), sw2: still ? 0 : Math.sin(t * .23 + 1.3),
      sb: still ? .5 : .5 - .5 * Math.cos(TAU * t / (S.breath * 1.2)),
      hb: still ? 0 : beat((t / (S.breath * 1.2)) % 1),
      gc: g.c2s.length ? g.c2s[0] : PEARL2, mc: mw ? mix(PEARL2, m.c2s[0], mw) : PEARL2,
      cols: g.layers.length ? g.layers : [PEARL]
    };
  }
  /* a point along the veil, swaying the way the veil sways; [x, y, how far from either end] */
  function along(B, s, off) {
    var env = Math.sin(Math.PI * s), lat = (B.sw * .10 * env + B.sw2 * .05 * Math.sin(TAU * s) + off * env) * B.w;
    return [B.ax + (B.bx - B.ax) * s + B.nx * lat, B.ay + (B.by - B.ay) * s + B.ny * lat, env];
  }
  /* the veil and its ribbons sit behind the two lights, so a face is never washed over */
  function drawVeil(g, m, k) {
    if (k < .01 || !g || !m || g.R < 2 || m.R < 2) return;
    var A = k * Math.min(g.alpha, m.alpha);
    if (A < .01) return;
    var B = bridge(g, m), N = 22, i, s, p;
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i <= N; i++) {
      s = i / N; p = along(B, s, 0);
      glow(mix(mix(B.gc, B.mc, q6(s)), WHITE, .2 * Math.round(p[2] * 3) / 3), p[0], p[1],
        B.w * (.18 + .40 * p[2]) * (1 + .05 * B.sb), A * (.02 + .035 * p[2]) * (.8 + .3 * B.sb));
    }
    var nr = Math.min(3, Math.max(2, B.cols.length)), M = 26;
    for (var w = 0; w < nr; w++) {
      var c = mix(B.cols[w % B.cols.length], WHITE, .08), ph = w * 2.1, f = .8 + w * .3, dir = w === 1 ? -1 : 1, amp = .2 + .06 * w;
      for (var j = 0; j <= M; j++) {
        s = j / M;
        p = along(B, s, amp * Math.sin(TAU * f * s - dir * t * .55 + ph));
        glow(c, p[0], p[1], B.w * (.12 + .07 * p[2]), A * .075 * p[2] * (.55 + .45 * Math.sin(t * .4 + ph + s * 2.4)));
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  /* a petal of light: a lotus shape with a bright heart near its base, fading to its tip, and a glowing rim */
  function lotus(c, x, y, ang, len, wid, a) {
    if (a <= .005 || len <= 2) return;
    var ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca, tx = x + ca * len, ty = y + sa * len;
    var x1 = x + ca * len * .22, y1 = y + sa * len * .22, x2 = x + ca * len * .78, y2 = y + sa * len * .78;
    ctx.beginPath();
    ctx.moveTo(x + ca * len * .06, y + sa * len * .06);
    ctx.bezierCurveTo(x1 + nx * wid * 1.15, y1 + ny * wid * 1.15, x2 + nx * wid * .8, y2 + ny * wid * .8, tx, ty);
    ctx.bezierCurveTo(x2 - nx * wid * .8, y2 - ny * wid * .8, x1 - nx * wid * 1.15, y1 - ny * wid * 1.15, x + ca * len * .06, y + sa * len * .06);
    ctx.closePath();
    var gr = ctx.createRadialGradient(x, y, 0, x, y, len);
    gr.addColorStop(0, rgba(mix(c, WHITE, .7), a * .6)); gr.addColorStop(.45, rgba(c, a * .4));
    gr.addColorStop(.85, rgba(c, a * .12)); gr.addColorStop(1, rgba(c, 0));
    ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = rgba(c, a * .2); ctx.lineWidth = 5 * dpr; ctx.stroke();
    ctx.strokeStyle = rgba(mix(c, WHITE, .55), a * .3); ctx.lineWidth = 1 * dpr; ctx.stroke();
  }
  /* the moment the giving is complete */
  function startBloom() {
    var g = auras.gift, m = auras.mine;
    if (still) { flower = 1; fsz = .72; return; }
    if (!g || !m || g.R < 2 || m.R < 2) return;
    bloom = 0; flower = 0; fsz = 1;
    var B = bridge(g, m), mid = along(B, .5, 0);
    for (var i = 0; i < 28; i++) {
      var an = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = B.w * (.35 + Math.random() * .75);
      sparks.push({ x: mid[0] + (Math.random() - .5) * B.w * .4, y: mid[1] + (Math.random() - .5) * B.w * .25,
        vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 0, dur: 2.4 + Math.random() * 1.8, w: B.w,
        c: B.cols[i % B.cols.length], sz: (.5 + Math.random() * .8) * dpr, tw: .6 + Math.random() * 1.2, ph: Math.random() * TAU });
    }
  }
  /* the third light, the sparks crossing, and the bloom sit over the two lights */
  function drawBetween(g, m, k, dt) {
    var A = (k > .01 && g && m && g.R >= 2 && m.R >= 2) ? k * Math.min(g.alpha, m.alpha) : 0;
    if (A < .01 && bloom < 0 && !sparks.length) return;
    var B = A >= .01 ? bridge(g, m) : null, i;
    var bl = bloom >= 0 ? (1 - bloom / BLOOM) * (1 - bloom / BLOOM) : 0;
    ctx.globalCompositeOperation = 'lighter';
    if (B) {
      var mid = along(B, .5, 0), warm = mix(mix(B.cols[0], mix(B.gc, B.mc, .5), .5), WHITE, .22);
      var grow = (ab && !ab.fin && ab.total) ? .35 + .65 * clamp(ab.arrived / (ab.total * .85), 0, 1) : 1;
      /* Build 241 · the founder: "So the third light is brighter too, and maybe the light suggestion a blooming." */
      glow(warm, mid[0], mid[1], B.w * (.6 + .06 * B.sb + .2 * bl), A * grow * (.16 + .09 * B.sb) + A * .2 * bl);
      glow(mix(warm, WHITE, .5), mid[0], mid[1], B.w * (.17 + .02 * B.sb + .03 * B.hb), A * grow * (.36 + .14 * B.sb + .22 * B.hb) + A * .25 * bl);
      /* Build 241 · the founder: "I dont really see the bloom." So the flower is drawn as true petals now: each one a
         shape of light with a bright heart and a glowing rim, unfurling outward from the third light like a lotus
         opening, six outer petals in the senses' own colours and six smaller, whiter ones between. They open as
         the giving completes, fully, in the dark beside the two lights; then they stay, breathing, a little smaller
         once the two lights have come together. */
      if (bloom >= 0) flower = Math.max(flower, clamp(bloom / 2.6, 0, 1));
      var fsT = (screen && screen.id === 's-received') ? .72 : 1;
      fsz = still ? fsT : fsz + (fsT - fsz) * (1 - Math.exp(-dt * 1.2));
      if (flower > .005) {
        var op = 1 - Math.pow(1 - flower, 3) + .12 * Math.sin(Math.PI * flower), base = Math.atan2(B.ny, B.nx);
        var fa = A * Math.min(1, flower * 2.2) * (.55 + .1 * B.sb + .35 * bl);
        for (i = 0; i < 12; i++) {
          var inner = i >= 6, an = base + (i % 6) * TAU / 6 + (inner ? TAU / 12 : 0) + (1 - flower) * .55;
          var ln = B.w * (inner ? .44 : .74) * op * fsz * (1 + .04 * B.sb);
          lotus(mix(B.cols[i % B.cols.length], WHITE, inner ? .45 : .12), mid[0], mid[1], an, ln, ln * (inner ? .36 : .3), inner ? fa * .9 : fa);
        }
      }
      if (!flow.length) for (i = 0; i < 16; i++) flow.push({ s: Math.random(), off: (Math.random() - .5) * .5, sp: .05 + Math.random() * .06,
        dir: i % 3 ? 1 : -1, tw: .5 + Math.random() * 1.1, ph: Math.random() * TAU, sz: .55 + Math.random() * .7 });
      for (i = 0; i < flow.length; i++) {
        var f = flow[i];
        if (!still) { f.s += dt * f.sp * f.dir; if (f.s > 1 || f.s < 0) { f.s = f.dir > 0 ? 0 : 1; f.off = (Math.random() - .5) * .5; } }
        var p = along(B, f.s, f.off);
        spark(B.cols[i % B.cols.length], p[0], p[1], f.sz * dpr, A * Math.pow(p[2], .8) * (.6 + .4 * Math.sin(TAU * f.tw * t + f.ph)) * .8);
      }
    }
    if (bloom >= 0) {
      if (!still) bloom += dt;
      if (still || bloom >= BLOOM) bloom = -1;
      else if (B) {
        var bm = along(B, .5, 0), bp = bloom / BLOOM, e = 1 - Math.pow(1 - bp, 3), r1 = B.w * (.25 + 2.0 * e);
        ring(bm[0], bm[1], Math.max(0, r1 - B.w * .3), r1, r1 + B.w * .45, mix(mix(B.cols[0], GOLD, .55), WHITE, .3), bl * .34 * A);
      }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      var q = sparks[i];
      if (!still) {
        q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt - q.w * .05 * dt;
        q.vx *= Math.exp(-dt * .9); q.vy *= Math.exp(-dt * .7);
      }
      if (q.life >= q.dur || still) { sparks.splice(i, 1); continue; }
      spark(q.c, q.x, q.y, q.sz, Math.sin(Math.PI * q.life / q.dur) * (.6 + .4 * Math.sin(TAU * q.tw * t + q.ph)) * .9);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /* Receiving: the gift's light flows into the person's own as fine light, along five loose
     currents, the way the threads first met. Nothing is spent: like one candle lighting another,
     the gift keeps all of its light, and even glows a little as it gives. The person started it. */
  function spawn(g, m) {
    var n = g.layers.length || 1, r = Math.random(), li = n === 1 ? 0 : n === 2 ? (r < .62 ? 0 : 1) : (r < .5 ? 0 : r < .8 ? 1 : 2);
    var c = g.layers[li] || PEARL, a1 = Math.random() * TAU, r1 = (.18 + Math.random() * .55) * g.R;
    var x0 = g.x + Math.cos(a1) * r1, y0 = g.y + Math.sin(a1) * r1, a2 = Math.random() * TAU, r2 = Math.random() * .3 * m.R;
    var x1 = m.x + Math.cos(a2) * r2, y1 = m.y + Math.sin(a2) * r2, dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bend = ((Math.floor(Math.random() * 5) - 2) * .26 + (Math.random() - .5) * .16) * len;
    parts.push({ x0: x0, y0: y0, x1: x1, y1: y1, cx: (x0 + x1) / 2 - dy / len * bend, cy: (y0 + y1) / 2 + dx / len * bend, p: 0,
      dur: 1.8 + Math.random() * 1.4, c: c, sz: (.45 + Math.random() * .75) * dpr, tw: 1 + Math.random() * .9, ph: Math.random() * TAU });
  }
  /* each is a point of light with a small soft halo: round, no tail, twinkling under twice a second */
  function drawParts(dt) {
    if (!parts.length) return;
    var m = auras.mine;
    ctx.globalCompositeOperation = 'lighter';
    for (var i = parts.length - 1; i >= 0; i--) {
      var q = parts[i];
      q.p += dt / q.dur;
      if (q.p >= 1) { parts.splice(i, 1); if (ab) ab.arrived++; if (m) m.pulse = Math.min(.5, m.pulse + .012); continue; }
      var e = q.p < .5 ? 2 * q.p * q.p : 1 - Math.pow(-2 * q.p + 2, 2) / 2, u = 1 - e;
      var px = u * u * q.x0 + 2 * u * e * q.cx + e * e * q.x1, py = u * u * q.y0 + 2 * u * e * q.cy + e * e * q.y1;
      var al = Math.sin(Math.PI * Math.min(1, q.p * 1.08)) * (.72 + .28 * Math.sin(t * TAU * q.tw + q.ph));
      ctx.fillStyle = rgba(q.c, al * .16); ctx.beginPath(); ctx.arc(px, py, q.sz * 3.4, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba(mix(q.c, WHITE, .45), al * .9); ctx.beginPath(); ctx.arc(px, py, q.sz, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function setW(m, v) { for (var i = 0; i < m.layers.length; i++) m.weights[i] = v; }
  function finish() {
    if (!ab || ab.fin) return;
    ab.fin = true;
    var g = auras.gift, m = auras.mine, cb = ab.done;
    g.fade = 0; g.pulse = Math.max(g.pulse, .5); setW(m, 1); m.pulse = Math.max(m.pulse, .65);
    startBloom();
    if (ab.bloomed) { try { ab.bloomed(); } catch (e) {} }
    setTimeout(function () { if (cb) cb(); }, still ? 900 : 3600);   /* Build 241: the bloom is given time before the words */
  }
  function stepAbsorb(dt) {
    if (!ab || ab.fin) return;
    var g = auras.gift, m = auras.mine;
    if (!g || !m) return;
    ab.t += dt;
    var T = ab.t;
    if (still && ab.total > 0) { ab.total = 0; ab.t = T = 0; parts.length = 0; ab.w0 = m.weights.length ? m.weights[0] : 0; }
    if (ab.total === 0) {
      ab.meet = 0;
      var p = smooth(.2, 2.4, T), w0 = ab.w0 || 0;
      setW(m, w0 + (1 - w0) * p);
      if (T > 2.7) finish();
      return;
    }
    /* Build 241 · the founder: "Keep the movements the same only the transition slower." Each spark of light
       moves exactly as before; the giving is spread over a longer, gentler time. */
    ab.meet = smooth(0, 1.2, T) * (1 - .2 * smooth(8.6, 11.4, T));
    var want = Math.round(smooth(1.4, 9.0, T) * ab.total);
    while (ab.spawned < want) { spawn(g, m); ab.spawned++; }
    g.pulse = Math.max(g.pulse, .35 * smooth(1.4, 2.6, T) * (1 - smooth(9.0, 10.6, T)));
    setW(m, Math.min(1, ab.arrived / (ab.total * .85)));
    if ((ab.spawned >= ab.total && !parts.length && T > 11.6) || T > 20) finish();
  }
  function drawStars() {
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], al = s.a * (.62 + .38 * Math.sin(t * s.f * TAU + s.p));
      ctx.fillStyle = 'rgba(236,230,255,' + al.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.s * dpr, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(.05, Math.max(0, (now - last) / 1000)) : .016;
    last = now;
    if (!still) t += dt * (calm ? .8 : 1);
    layout(dt);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(bg, 0, 0);
    drawStars();
    stepAbsorb(dt);
    var sid = screen ? screen.id : '', bt = (sid === 's-absorb' && ab && !ab.fin) ? ab.meet : (sid === 's-received' || (sid === 's-absorb' && ab && ab.fin)) ? .8 : 0;
    bond += (bt - bond) * (1 - Math.exp(-dt * 2.2));
    if (bond > .01) drawVeil(auras.gift, auras.mine, bond);
    for (var i = 0; i < DRAW.length; i++) { var a = auras[DRAW[i]]; if (a) drawAura(a, dt); }
    drawBetween(auras.gift, auras.mine, bond, dt);
    drawParts(dt);
  }
  return {
    aura: aura,
    setScreen: function (s) { screen = s; },
    setStill: function (v) { still = !!v; },
    setCalm: function (v) { calm = !!v; },
    /* Build 244 · is a live picture showing in this light yet? */
    live: function (k) { var a = auras[k]; return !!(a && a.vc && a.vA > .5); },
    /* Build 242 · hold the person's live picture still in their light: a photo, kept on this screen only */
    hold: function (k) {
      var a = auras[k];
      if (!a || !a.vc || a.vA < .3) return false;
      var c = document.createElement('canvas'); c.width = a.vc.width; c.height = a.vc.height;
      c.getContext('2d').drawImage(a.vc, 0, 0);
      a.face = c; a.pulse = Math.max(a.pulse, .8);
      return true;
    },
    absorb: function (done, bloomed) {
      var g = aura('gift'), m = aura('mine');
      m.ids = g.ids.slice(); m.layers = g.layers.slice(); m.c2s = g.c2s.slice(); m.weights = m.layers.map(function () { return 0; }); m.pearl = true;
      g.fade = 0; parts.length = 0; flower = 0;
      ab = { t: 0, done: done, bloomed: bloomed, spawned: 0, arrived: 0, total: still ? 0 : Math.round(220 * (calm ? .6 : 1)), fin: false };
    },
    cancelAbsorb: function () { ab = null; parts.length = 0; },
    start: function () { resize(); window.addEventListener('resize', resize); requestAnimationFrame(frame); }
  };
})();

function setLayers(a, ids) {
  a.ids = ids.slice();
  a.layers = ids.map(function (k) { return SENSES[k].rgb; });
  a.c2s = ids.map(function (k) { return SENSES[k].c2rgb; });
  a.weights = ids.map(function () { return 1; });
}

/* ── 6 · Symbols, as pictures: nothing is ever written into the page as HTML ───────────────── */
var SYMCSS = '<style>.as-breathe{transform-box:fill-box;transform-origin:center;animation:as-br 6s ease-in-out infinite}'
  + '@keyframes as-br{0%,100%{transform:scale(1);opacity:.85}50%{transform:scale(1.07);opacity:1}}'
  + '.as-slowShimmer{animation:as-ssh 13s ease-in-out infinite}@keyframes as-ssh{0%,100%{opacity:.55}50%{opacity:.97}}</style>';
var symCache = {}, stillOn = false;
function symURL(k, moving) {
  var key = k + (moving ? '1' : '0');
  if (symCache[key]) return symCache[key];
  var s = SYM && SYM[k];
  if (!s) return '';
  s = s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' width="22" height="22"', ' width="96" height="96"');
  if (moving) s = s.replace(/^(<svg[^>]*>)/, '$1' + SYMCSS);
  symCache[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  return symCache[key];
}
function symImg(k, size) {
  var im = document.createElement('img');
  im.alt = ''; im.width = size; im.height = size; im.decoding = 'async';
  im.setAttribute('data-sym', k); im.src = symURL(k, !stillOn);
  return im;
}

/* ── 7 · Moving between screens: one thing at a time ───────────────────────────────────────── */
var cur = null, lastGo = 0, MAKING = /^s-(who|senses|words|face|ready)$/, D = null, G = null, previewing = false, booted = false;
function go(id) {
  var next = $(id);
  if (!next) return;
  lastGo = Date.now();
  if (stream && !/^s-(absorb|received)$/.test(id)) stopCamera();
  var prev = cur; cur = next;
  var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
  try { var ae = document.activeElement; if (ae && ae !== document.body && ae.blur) ae.blur(); } catch (e) {}   /* the keyboard closes first */
  Scene.setScreen(next);
  Scene.aura('gift').veilTarget = (id === 's-veil') ? 1 : 0;
  if (prev && prev !== next) {
    prev.style.top = (-sy) + 'px';   /* it fades where the eye left it, instead of jumping to the top */
    prev.classList.remove('shown'); prev.classList.add('leaving');
    (function (p) { setTimeout(function () { if (p !== cur) p.hidden = true; p.classList.remove('leaving'); p.style.top = ''; }, stillOn ? 320 : 720); })(prev);
  }
  next.classList.remove('leaving'); next.hidden = false;
  void next.offsetWidth;
  next.classList.add('shown');
  try { window.scrollTo(0, 0); } catch (e) {}
  focusHeading(next);
  if (D && MAKING.test(id)) { D.step = id; saveDraft(); }
}
function focusHeading(box) {
  var hs = box.querySelectorAll('h1'), h = null;
  for (var i = 0; i < hs.length && !h; i++) if (hs[i].getClientRects().length) h = hs[i];
  if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { try { h.focus(); } catch (_) {} } }
}
/* a second tap that lands just after a screen changes is a double tap, not a choice */
document.addEventListener('click', function (e) {
  if (Date.now() - lastGo < 450 && e.target && e.target.closest && e.target.closest('button,a')) { e.preventDefault(); e.stopPropagation(); }
}, true);

/* ── 8 · Still, or breathing ───────────────────────────────────────────────────────────────── */
function setStill(on, quiet) {
  stillOn = !!on;
  document.body.classList.toggle('still', stillOn);
  Scene.setStill(stillOn);
  var ims = document.querySelectorAll('img[data-sym]');
  for (var i = 0; i < ims.length; i++) ims[i].src = symURL(ims[i].getAttribute('data-sym'), !stillOn);
  if (!quiet) { try { sessionStorage.setItem('as_gift_still', stillOn ? '1' : '0'); } catch (e) {} }
}

/* ── 9 · Its note: when asked for, and once as it blooms (Build 242, the founder: "I didn't hear any sounds").
   Choosing to receive is a touch, and that touch wakes the sound. A phone on silent stays silent. ── */
var actx = null, soundAwake = false;
function wakeSound() {
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); soundAwake = true; return true; }
  catch (e) { return false; }
}
function asLoud(f, v) { var lift = f < 200 ? 2.0 : f < 300 ? 1.7 : f < 420 ? 1.3 : 1.0; return Math.min(.46, (v || .12) * 2.6 * lift); }
function bell(freq, delay, vol, dur, att) {
  if (!actx || !freq) return;
  var t0 = actx.currentTime + (delay || 0), Dd = Math.max(.6, dur || 2.4), At = Math.max(.06, Math.min(.25, att || .08));
  [[1, 1, 1, 0], [1, .35, 1, .35], [2, .12, .55, 0], [3, .035, .32, 0]].forEach(function (p) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = freq * p[0] + p[3];
    var pk = Math.max(.0002, vol * p[1]), end = Math.max(t0 + At + .08, t0 + Dd * p[2]);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(pk, t0 + At); g.gain.exponentialRampToValueAtTime(.0001, end);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(end + .05);
  });
}
function chime(ks) {
  if (!actx || !ks || !ks.length) return;
  var fs = [];
  ks.forEach(function (k) { var s = SENSES[k]; if (s) s.freqs.forEach(function (f) { if (fs.indexOf(f[0]) < 0) fs.push(f[0]); }); });
  if (typeof window.asBloom === 'function' && window.asBloom(actx, fs.slice(0, 4))) return;
  ks.forEach(function (k, i) { var s = SENSES[k]; if (s) s.freqs.forEach(function (f) { bell(f[0], i * 1.3 + f[1], asLoud(f[0], f[2]) * .62, f[4] * 1.25, f[3]); }); });
}

/* ── 10 · Sending: the phone's own share sheet, or a copied link ───────────────────────────── */
function fallbackCopy(url, done) {
  var ta = document.createElement('textarea');
  ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select(); try { ta.setSelectionRange(0, url.length); } catch (e) {}
  var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  done(ok ? 'copied' : 'failed');
}
function copyLink(url, done) {
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done('copied'); }, function () { fallbackCopy(url, done); });
  else fallbackCopy(url, done);
}
/* The link travels as ITS OWN PIECE, beside the words, never inside them.
   29 Nov 2026 (night): with the link written inside the words, Messages cut it short and the gift arrived broken
   (the founder's first gift to a friend). A gift's link is long because the whole gift lives inside it; handed over as a link
   of its own, the phone keeps every character of it. Working comes before tidy. */
function shareLink(url, title, text, done) {
  if (navigator.share) {
    navigator.share({ title: title, text: text, url: url }).then(function () { done('shared'); }, function (err) {
      if (err && err.name === 'AbortError') done('cancelled'); else copyLink(url, done);
    });
  } else copyLink(url, done);
}

/* ── 11 · The face: chosen, framed by hand, redrawn small ──────────────────────────────────── */
function featherImage(img) {
  var S = 320, c = document.createElement('canvas'); c.width = c.height = S;
  var x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S);
  x.globalCompositeOperation = 'destination-in';
  var g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.72, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  return c;
}
function faceFromBytes(bytes, cb) {
  var url;
  try { url = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' })); } catch (e) { cb(null); return; }
  var img = new Image();
  img.onload = function () { URL.revokeObjectURL(url); try { cb(img.naturalWidth ? featherImage(img) : null); } catch (e) { cb(null); } };
  img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
  img.src = url;
}
var crop = { img: null, cx: 0, cy: 0, zoom: 1, drag: null, pinch: null };
function cropSide() { return Math.min(crop.img.naturalWidth, crop.img.naturalHeight) / crop.zoom; }
function clampCrop() { var s = cropSide(), h = s / 2; crop.cx = clamp(crop.cx, h, crop.img.naturalWidth - h); crop.cy = clamp(crop.cy, h, crop.img.naturalHeight - h); }
function drawCrop() {
  if (!crop.img) return;
  var c = $('crop'), r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), Wc = Math.round(r.width * d);
  if (!Wc) return;
  if (c.width !== Wc) { c.width = c.height = Wc; }
  var x = c.getContext('2d'); clampCrop();
  var s = cropSide();
  x.fillStyle = '#0a0a10'; x.fillRect(0, 0, Wc, Wc);
  x.drawImage(crop.img, crop.cx - s / 2, crop.cy - s / 2, s, s, 0, 0, Wc, Wc);
  x.fillStyle = 'rgba(10,10,16,.62)'; x.beginPath(); x.rect(0, 0, Wc, Wc); x.arc(Wc / 2, Wc / 2, Wc * .42, 0, TAU, true); x.fill('evenodd');
  x.strokeStyle = 'rgba(255,217,160,.85)'; x.lineWidth = 2 * d; x.beginPath(); x.arc(Wc / 2, Wc / 2, Wc * .42, 0, TAU); x.stroke();
}
function encodeFace() {
  if (!crop.img) return null;
  clampCrop();
  var s = cropSide(), c = document.createElement('canvas'), x = c.getContext('2d'), sizes = [256, 224, 192, 160], best = null;
  for (var i = 0; i < sizes.length; i++) {
    var S = sizes[i]; c.width = c.height = S;
    x.fillStyle = '#0a0a10'; x.fillRect(0, 0, S, S);
    x.drawImage(crop.img, crop.cx - s / 2, crop.cy - s / 2, s, s, 0, 0, S, S);
    for (var q = .82; q >= .4; q -= .07) {
      var u = c.toDataURL('image/jpeg', q);
      if (u.indexOf('data:image/jpeg;base64,') !== 0) return null;
      var b64 = u.slice(23), bytes = bytesFromB64(b64), out = { bytes: bytes, b64u: b64ToB64u(b64) };
      if (bytes.length <= 14500) return out;
      if (!best || bytes.length < best.bytes.length) best = out;
    }
  }
  return (best && best.bytes.length <= 30000) ? best : null;
}
function showFacePart(which, quietly) {
  var ids = { choose: 'faceChoose', crop: 'faceCrop', have: 'faceHave' };
  Object.keys(ids).forEach(function (k) {
    var e = $(ids[k]), on = k === which;
    e.classList.remove('fadein');
    if (on && e.hidden && !quietly) { void e.offsetWidth; e.classList.add('fadein'); }
    e.hidden = !on;
  });
  if (!quietly) {
    try { window.scrollTo({ top: 0, behavior: stillOn ? 'auto' : 'smooth' }); } catch (e) { try { window.scrollTo(0, 0); } catch (_) {} }
    focusHeading($(ids[which]));
  }
  if (which === 'crop') requestAnimationFrame(function () { drawCrop(); sway(); });
}
/* the image drifts a little, once, and settles: it shows it can be moved before anyone has to be told */
function sway() {
  if (stillOn || !crop.img) return;
  var t0 = null, cx0 = crop.cx, img = crop.img;
  function step(ts) {
    if (crop.img !== img || crop.drag || crop.pinch) return;
    if (t0 == null) t0 = ts;
    var p = (ts - t0) / 1400;
    if (p >= 1) { crop.cx = cx0; drawCrop(); return; }
    crop.cx = cx0 + cropSide() * .05 * Math.sin(p * TAU) * (1 - p);
    drawCrop(); requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function pickPhoto() { var f = $('file'); f.value = ''; f.click(); }

/* ── 12 · Making a gift ────────────────────────────────────────────────────────────────────── */
function newDraft() {
  /* Build 251 · the sign-off starts open: "With love from all that I am." was the founder's own, for his mother */
  D = { id: newId(), to: '', fr: loadName(), s: ['love'], m: '', sg: '', kp: 1, w: '', pk: '', bk: '', photo: null, bytes: null, face: null, step: 's-who' };
  makeKeys(D);
  applyDraftAura();
}
function applyDraftAura() { var a = Scene.aura('draft'); setLayers(a, D.s); a.face = D.face || null; a.pearl = false; }
function saveDraft() {
  if (!D) return;
  var o = { id: D.id, to: D.to, fr: D.fr, s: D.s, m: D.m, sg: D.sg, kp: D.kp, w: D.w || '', pk: D.pk || '', bk: D.bk || '', photo: D.photo, step: D.step, at: Date.now() };
  try { sessionStorage.setItem(DRAFTKEY, JSON.stringify(o)); } catch (e) {}
}
function readDraft() {
  var o = null;
  try { o = JSON.parse(sessionStorage.getItem(DRAFTKEY) || 'null'); } catch (e) { o = null; }
  if (!o || typeof o !== 'object' || !(Date.now() - (+o.at || 0) < 2 * 3600e3)) return null;
  var d = { id: (typeof o.id === 'string' && IDRE.test(o.id)) ? o.id : newId(), to: line(o.to, 40), fr: line(o.fr, 40), s: [], m: block(o.m, 1500),
    sg: (line(o.sg, 80) === 'With love from all that I am.' ? '' : line(o.sg, 80)), kp: 1, w: waitOf(o.w), pk: '', bk: '', photo: null, bytes: null, face: null,
    step: o.step === 's-after' ? 's-ready' : (typeof o.step === 'string' && MAKING.test(o.step)) ? o.step : 's-who' };
  if (Array.isArray(o.s)) o.s.forEach(function (k) { if (isSense(k) && d.s.indexOf(k) < 0 && d.s.length < 3) d.s.push(k); });
  if (!d.s.length) d.s = ['love'];
  if (typeof o.pk === 'string' && PKRE.test(o.pk) && typeof o.bk === 'string' && BKRE.test(o.bk)) { d.pk = o.pk; d.bk = o.bk; }
  if (typeof o.photo === 'string') {
    try { var b = bytesFromB64u(o.photo); if (b.length > 3 && b.length <= 30000 && b[0] === 0xFF && b[1] === 0xD8) { d.photo = o.photo; d.bytes = b; } } catch (e) {}
  }
  return d;
}
function clearDraft() { try { sessionStorage.removeItem(DRAFTKEY); } catch (e) {} }
function clearHash() { if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} } }

function buildGrid(box, arr, max, hintEl, onChange) {
  empty(box);
  var restHint = hintEl.textContent;
  ORDER.forEach(function (k) {
    var s = SENSES[k], b = el('button', 'sense');
    b.type = 'button';
    b.style.setProperty('--c', s.color); b.style.setProperty('--g', rgba(s.rgb, .35));
    b.appendChild(symImg(k, 44)); b.appendChild(el('span', null, s.label)); b.appendChild(el('span', 'heart', ''));
    b.addEventListener('click', function () {
      var i = arr.indexOf(k);
      if (i >= 0) arr.splice(i, 1);
      else {
        if (arr.length >= max) { hintEl.textContent = 'Up to ' + (max === 3 ? 'three' : 'two') + '. Tap one to let it go.'; say(hintEl.textContent); return; }
        arr.push(k);
      }
      hintEl.textContent = restHint;
      refresh(); onChange();
    });
    box.appendChild(b);
  });
  function refresh() {
    var bs = box.querySelectorAll('.sense');
    for (var i = 0; i < bs.length; i++) {
      var k = ORDER[i], at = arr.indexOf(k), heart = at === 0 && max === 3;
      bs[i].setAttribute('aria-pressed', at >= 0 ? 'true' : 'false');
      bs[i].lastChild.textContent = heart ? 'its heart' : '';
      bs[i].setAttribute('aria-label', SENSES[k].label + (heart ? ', its heart' : ''));
    }
  }
  refresh();
}
function count() { var n = Array.from($('msg').value).length; $('msgCount').textContent = n > 1100 ? (n + ' of 1500') : ''; }
function draftGift() { return { k: 'g', id: D.id, to: D.to, fr: D.fr, s: D.s.slice(), m: D.m, sg: D.sg, kp: 1, d: today(), re: '', w: stillWaits(D) ? D.w : '', pk: D.pk && D.bk ? D.pk : '' }; }
function draftFragment() { return makeFragment(draftGift(), D.photo, D.bytes); }
/* The gift is locked and handed to the keeper the moment it is ready, so that "Send it" can open the
   phone's share sheet straight away: phones only allow that in the very instant of a tap. */
var SEAL = { frag: '', hash: '', name: '', busy: false, failed: false, n: 0 };
function sealReady() {
  var frag = D.readyFrag;
  if (SEAL.frag === frag && (SEAL.hash || SEAL.busy)) { readyButtons(); return; }
  var mine = SEAL.n + 1;
  SEAL = { frag: frag, hash: '', name: '', busy: true, failed: false, n: mine };
  readyButtons();
  if (!canLock()) { SEAL.busy = false; SEAL.failed = true; readyButtons(); return; }
  lockGift(frag).then(function (r) {
    if (SEAL.n !== mine) return;
    SEAL.busy = false; SEAL.hash = r.hash; SEAL.name = r.name; readyButtons();
  }, function () {
    if (SEAL.n !== mine) return;
    SEAL.busy = false; SEAL.failed = true; readyButtons();
  });
}
/* Build 259 · turning a day-and-time wheel makes many small changes: only the settled one is locked and kept.
   Until then nothing can be sent, so an older moment can never travel by mistake. */
var sealTimer = null;
function sealSoon() {
  clearTimeout(sealTimer);
  SEAL = { frag: '', hash: '', name: '', busy: true, failed: false, n: SEAL.n + 1 };
  readyButtons();
  sealTimer = setTimeout(function () { SEAL.busy = false; sealReady(); }, 900);
}
function readyButtons() {
  $('send').disabled = SEAL.busy; $('copy').disabled = SEAL.busy;
  $('readyRetry').hidden = !SEAL.failed;
  $('readyStatus').textContent = SEAL.busy ? 'Getting your gift ready to travel…'
    : SEAL.failed ? 'Aurasense could not be reached just now, so this gift\u2019s link is still long, and a text message may not carry it. Try again in a moment, or send it by email, which carries it whole.'
    : '';
}
function readyLink() {
  var locked = SEAL.frag === D.readyFrag && !!SEAL.hash;
  return { url: base() + '#' + (locked ? SEAL.hash : D.readyFrag), lk: locked ? SEAL.name : '' };
}
function fillReady(soon) {
  clearTimeout(sealTimer);
  var bits = ['For ' + (D.to || 'someone close'), D.s.map(function (k) { return SENSES[k].label; }).join(', '),
    D.bytes ? 'shining around your image' : 'shining by itself', 'theirs to keep'];
  if (stillWaits(D)) bits.push('waiting to be opened ' + whenWords(D.w)); else D.w = '';
  $('readySum').textContent = bits.join(' · ');
  whenLabel();
  $('readyStatus').textContent = '';
  $('readyLink').hidden = true; $('readyLinkLabel').hidden = true;
  applyDraftAura();
  D.readyFrag = draftFragment();
  if (soon) sealSoon(); else sealReady();
}
function enter(id) {
  if (id === 's-who') $('to').value = D.to;
  if (id === 's-senses') {
    buildGrid($('grid1'), D.s, 3, $('sensesHint'), function () { applyDraftAura(); $('sensesNext').disabled = !D.s.length; saveDraft(); });
    $('sensesNext').disabled = !D.s.length;
  }
  if (id === 's-words') {
    $('msg').value = D.m; $('sg').value = D.sg; $('fr').value = D.fr; $('wordsNote').textContent = ''; count(); fillLines(); careCheck();
    $('wordsInvite').textContent = 'Share something real of you, for ' + (D.to || 'them') + ' to feel.';
  }
  if (id === 's-face') showFacePart(D.bytes ? 'have' : 'choose', true);
  if (id === 's-ready') { whenClose(); fillReady(); }
  go(id);
}
function keepWords() { D.m = block($('msg').value, 1500); D.sg = line($('sg').value, 80); D.fr = line($('fr').value, 40); }
/* Build 259 · when it opens: as soon as it arrives, unless the giver chooses a moment */
function whenChoices() {
  var n = new Date(), y = n.getFullYear(), out = [{ w: '', b: 'As soon as it arrives', s: '' }];
  if (n.getMonth() === 11 && n.getDate() < 25) out.push({ w: y + '-12-25T07:00', b: 'On Christmas morning', s: 'From 7 in the morning, wherever they are' });
  if (n.getMonth() === 11) out.push({ w: (y + 1) + '-01-01T00:00', b: 'At midnight, as the year turns', s: 'The first moment of ' + (y + 1) + ', wherever they are' });
  return out;
}
function whenLabel() {
  var b = $('whenBtn'); b.textContent = D && D.w ? 'Change when it opens' : 'Choose when it opens';
}
function whenClose() { $('whenBox').hidden = true; $('whenBtn').setAttribute('aria-expanded', 'false'); }
function whenDraw(own) {
  var box = $('whenList'), cs = whenChoices(), known = cs.some(function (c) { return c.w === D.w; }), mine = own || !known;
  empty(box);
  cs.forEach(function (c) {
    var b = el('button', 'choice'); b.type = 'button';
    b.appendChild(el('b', null, c.b)); if (c.s) b.appendChild(el('span', null, c.s));
    b.setAttribute('aria-pressed', !mine && c.w === D.w ? 'true' : 'false');
    b.addEventListener('click', function () { whenSet(c.w); whenDraw(false); say(c.b + '.'); });
    box.appendChild(b);
  });
  var o = el('button', 'choice'); o.type = 'button';
  o.appendChild(el('b', null, 'At a moment you choose')); o.appendChild(el('span', null, mine && D.w ? whenWords(D.w).replace(/^on /, '') : 'A birthday, an anniversary, a hard day'));
  o.setAttribute('aria-pressed', mine ? 'true' : 'false');
  o.addEventListener('click', function () { whenDraw(true); try { $('whenAt').focus(); } catch (e) {} });
  box.appendChild(o);
  $('whenOwn').hidden = !mine; $('whenNote').textContent = '';
  if (mine && D.w) $('whenAt').value = D.w;
}
function whenSet(w) {
  if (D.w === w) return;
  D.w = w; saveDraft(); fillReady(true);
}
$('whenBtn').addEventListener('click', function () {
  if (!D) return;
  if (!$('whenBox').hidden) { whenClose(); return; }
  var f = $('whenAt'), a = new Date(Date.now() + 6e4), z = new Date(Date.now() + WAITMAX);
  function iso(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + 'T' + two(d.getHours()) + ':' + two(d.getMinutes()); }
  f.min = iso(a); f.max = iso(z);
  whenDraw(false);
  $('whenBox').hidden = false; this.setAttribute('aria-expanded', 'true');
});
$('whenAt').addEventListener('change', function () {
  var w = this.value.slice(0, 16), t = waitTime(w), n = $('whenNote');
  if (!t) { n.textContent = ''; return; }
  if (t <= Date.now()) { n.textContent = 'That moment has passed. Please choose one still to come.'; say(n.textContent); return; }
  if (t > Date.now() + WAITMAX) { n.textContent = 'A gift can wait up to ten months. Please choose a nearer day.'; say(n.textContent); return; }
  n.textContent = 'It will wait to be opened ' + whenWords(w) + '.';
  whenSet(w); say(n.textContent);
});

/* Build 259 · a first line, only as the year turns (1 December to 6 January). The founder's principles of 7 December: a starting
   point, never finished words; the giver's own words sit equal; each says only what the giver feels or does, never
   what the gift does; plain and warm, no greeting-card phrases; a short list. Not everyone keeps Christmas, and for
   many this is the hardest time of the year, so two of the lines are for those people. */
function yearLines() {
  var n = new Date(), mo = n.getMonth(), da = n.getDate();
  if (!(mo === 11 || (mo === 0 && da <= 6))) return [];
  return [
    mo === 11 && da <= 25 ? 'My light, with you this Christmas.' : 'My light, for your new year.',
    'I can’t be there this year, so here is my light.',
    'If this time of year is hard, I’m with you in it.',
    'Of everything this year, I’m glad of you.',
    'As the year turns, I’m thinking of you.'
  ];
}
function fillLines() {
  var L = yearLines(), box = $('lines');
  $('linesBox').hidden = !L.length; $('linesNote').textContent = ''; empty(box);
  L.forEach(function (w) {
    var b = el('button', null, w); b.type = 'button';
    b.addEventListener('click', function () {
      var f = $('msg'), v = f.value, t = v.trim(), next;
      if (!t || L.indexOf(t) >= 0) next = w + ' ';                       /* nothing of their own yet: this line begins it */
      else if (v.indexOf(w) >= 0) next = v;                              /* already there */
      else next = w + '\n\n' + v;                                        /* their own words are never replaced */
      if (Array.from(next).length > 1500) { $('linesNote').textContent = 'Your words already fill the gift.'; return; }
      f.value = next; count(); keepWords(); saveDraft();
      $('linesNote').textContent = 'Now a word of your own, if you like.';
      try { f.focus(); f.setSelectionRange(next.length, next.length); } catch (e) {}
      say('Added: ' + w + ' You can change it.');
    });
    box.appendChild(b);
  });
}
/* ONE LIST for all of Aurasense (Build 170): copied exactly from functions/api/mirror.js. Noticed on this phone only. */
var HEAVY = /\b(?:kill(?:ing)? my ?self|kms|unalive\w*|suicid\w*|end(?:ing)? (?:my (?:own )?life|it all)|(?:want(?:ing)?|wanna|going|ready|need) to end it(?: all| now| tonight| today)?(?!\s*(?:with|on|before|after|between|for|by|at|in|amicably|properly|early|there|here|so|because|but)\b)|take my (?:own )?life|(?:want(?:ing)?|wanna) (?:to )?die|(?:don'?t|do not|dont) want to (?:live|be here|be alive|exist|wake up(?=\s*(?:again|anymore|any more|tomorrow|ever|[.!?…]|$)))|wish (?:i|i'd) (?:was|were|had been) dead|wish i'?d never been born|hurt(?:ing)? my ?self|harm(?:ing)? my ?self|self[- ]?harm\w*|no reason to (?:live|go on)|better off (?:dead|without me))\b/i;
function careCheck() { $('care').hidden = !HEAVY.test(String($('msg').value || '').replace(/[‘’ʼ]/g, "'")); }
/* Build 251 · gentle suggestions for the sign-off: a tap fills the field, which stays the giver's to change */
(function () {
  var box = $('sgs'), SUG = ['With love', 'With love and light', 'Warmly', 'Thinking of you', 'Always'];
  SUG.forEach(function (w) {
    var b = el('button', null, w); b.type = 'button';
    b.addEventListener('click', function () { var f = $('sg'); f.value = w; try { f.focus(); } catch (e) {} say('Signed: ' + w + '. You can change it.'); });
    box.appendChild(b);
  });
})();

$('make').addEventListener('click', function () { newDraft(); clearHash(); enter('s-who'); });
$('whoNext').addEventListener('click', function () { D.to = line($('to').value, 40); enter('s-senses'); });
$('whoBack').addEventListener('click', function () { D.to = line($('to').value, 40); saveDraft(); goHome(); });
$('to').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('whoNext').click(); } });
$('sensesNext').addEventListener('click', function () { if (D.s.length) enter('s-words'); });
$('sensesBack').addEventListener('click', function () { enter('s-who'); });
$('msg').addEventListener('input', function () { count(); careCheck(); $('linesNote').textContent = ''; });
$('wordsNext').addEventListener('click', function () {
  keepWords();
  if (!D.fr) { $('wordsNote').textContent = 'Add your name, so they know who it is from.'; say($('wordsNote').textContent); $('fr').focus(); return; }
  saveName(D.fr); enter('s-face');
});
$('wordsBack').addEventListener('click', function () { keepWords(); enter('s-senses'); });
$('addPhoto').addEventListener('click', pickPhoto);
$('otherPhoto').addEventListener('click', pickPhoto);
$('changePhoto').addEventListener('click', pickPhoto);
$('file').addEventListener('change', function () {
  var f = this.files && this.files[0];
  if (!f) return;
  if (f.size > 40 * 1024 * 1024) { say('That image is too large. Please choose another.'); return; }
  var url = URL.createObjectURL(f), img = new Image();
  img.onload = function () {
    URL.revokeObjectURL(url);
    if (!img.naturalWidth) { say('That image could not be opened. Please choose another.'); return; }
    crop.img = img; crop.zoom = 1; crop.cx = img.naturalWidth / 2; crop.cy = img.naturalHeight / 2; $('zoom').value = '1';
    showFacePart('crop');
  };
  img.onerror = function () { URL.revokeObjectURL(url); say('That image could not be opened. Please choose another.'); };
  img.src = url;
});
(function () {
  var cv = $('crop'), pts = {};
  function count() { return Object.keys(pts).length; }
  function spread() { var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]]; return Math.max(1, Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y))); }
  cv.addEventListener('pointerdown', function (e) {
    if (!crop.img) return;
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (count() === 2) { crop.drag = null; crop.pinch = { d0: spread(), z0: crop.zoom }; }
    else if (count() === 1) crop.drag = { x: e.clientX, y: e.clientY, cx: crop.cx, cy: crop.cy, moved: false };
    e.preventDefault();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return;
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (crop.pinch && count() >= 2) {
      crop.zoom = clamp(crop.pinch.z0 * spread() / crop.pinch.d0, 1, 3); $('zoom').value = String(crop.zoom); drawCrop(); return;
    }
    var d = crop.drag; if (!d) return;
    var r = cv.getBoundingClientRect(), k = cropSide() / r.width, dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
    crop.cx = d.cx - dx * k; crop.cy = d.cy - dy * k; drawCrop();
  });
  function end(e) {
    delete pts[e.pointerId];
    if (crop.pinch) { if (count() < 2) crop.pinch = null; crop.drag = null; return; }
    var d = crop.drag; crop.drag = null;
    if (!d || !crop.img) return;
    if (!d.moved && e.type === 'pointerup') {
      var r = cv.getBoundingClientRect(), s = cropSide(), k = s / r.width;
      crop.cx = (d.cx - s / 2) + (e.clientX - r.left) * k; crop.cy = (d.cy - s / 2) + (e.clientY - r.top) * k; drawCrop();
    }
  }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('keydown', function (e) {
    if (!crop.img) return;
    var st = cropSide() * .05, m = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
    if (m) { crop.cx += m[0]; crop.cy += m[1]; drawCrop(); e.preventDefault(); }
  });
  $('zoom').addEventListener('input', function () { if (!crop.img) return; crop.zoom = clamp(parseFloat(this.value) || 1, 1, 3); drawCrop(); });
  window.addEventListener('resize', function () { if (!$('faceCrop').hidden) drawCrop(); });
})();
$('usePhoto').addEventListener('click', function () {
  var out = encodeFace();
  if (!out) { say('That image could not be prepared. Please try another.'); return; }
  D.photo = out.b64u; D.bytes = out.bytes; saveDraft();
  var mine = D;
  faceFromBytes(out.bytes, function (c) { if (D === mine) { D.face = c; applyDraftAura(); } });
  crop.img = null;
  showFacePart('have');
});
function noFace() { D.photo = null; D.bytes = null; D.face = null; crop.img = null; applyDraftAura(); saveDraft(); enter('s-ready'); }
$('noFace').addEventListener('click', noFace);
$('keepPhoto').addEventListener('click', function () { enter('s-ready'); });
$('removePhoto').addEventListener('click', function () { D.photo = null; D.bytes = null; D.face = null; applyDraftAura(); saveDraft(); showFacePart('choose'); });
$('faceBack').addEventListener('click', function () {
  if (!$('faceCrop').hidden) { crop.img = null; showFacePart(D.bytes ? 'have' : 'choose'); return; }
  crop.img = null; enter('s-words');
});
$('readyBack').addEventListener('click', function () { enter('s-face'); });

function giftShared(r, frag, url, lk) {
  if (r === 'cancelled') { $('readyStatus').textContent = ''; return; }
  if (r === 'failed') {
    $('readyLink').value = url; $('readyLink').hidden = false; $('readyLinkLabel').hidden = false;
    $('readyStatus').textContent = 'Your phone would not copy it. The link is below.';
    return;
  }
  remember({ id: D.id, role: 'sent', k: 'g', link: frag, lk: lk || '', to: D.to, fr: D.fr, core: D.s[0], d: today(), at: Date.now(), bk: D.bk || '' });
  clearDraft();
  if (r === 'copied') {
    $('readyStatus').textContent = 'Copied. Paste it into a message' + (D.to ? ' to ' + D.to : '') + '.';
    say($('readyStatus').textContent);
    return;
  }
  var hasBack = !!(D.bk && lk);
  sentScreen({ k: 'g', to: D.to, s: D.s, face: D.face }, '', false, false);
  if (hasBack) backDoorReady().then(function (ok) {   /* said only once the keeper is known to have the door */
    if (ok && cur && cur.id === 's-sent') $('sentLine').textContent += ' If a light comes back, it will be waiting for you on this page.';
  });
}
$('send').addEventListener('click', function () {
  if (SEAL.busy || !D.readyFrag) return;
  var frag = D.readyFrag, L = readyLink();
  var text = (D.to ? D.to + ', I' : 'I') + '’m sending you the gift of my light, for you to feel. '
    + (stillWaits(D) ? 'I’d love you to open it ' + whenWords(D.w) + '.' : 'Open it in a quiet moment.') + ' (Nothing to sign up or pay for.)';
  shareLink(L.url, 'The gift of my light', text, function (r) { giftShared(r, frag, L.url, L.lk); });
});
$('copy').addEventListener('click', function () {
  if (SEAL.busy || !D.readyFrag) return;
  var frag = D.readyFrag, L = readyLink();
  copyLink(L.url, function (r) { giftShared(r === 'copied' ? 'copied' : 'failed', frag, L.url, L.lk); });
});
$('readyRetry').addEventListener('click', function () { SEAL.frag = ''; sealReady(); });
$('preview').addEventListener('click', function () {
  /* the preview is the real thing: the gift is packed into its link and read back out of it */
  var g = parseFragment(D.readyFrag || draftFragment());
  if (!g) { $('readyStatus').textContent = 'The gift could not be read back. Please try once more.'; return; }
  openGift(g, true);
});
$('endPreview').addEventListener('click', function () {
  stopCamera(); flowStop(.4); clearTimeout(poseTimer); snapNow = null; $('pose').hidden = true; Scene.cancelAbsorb(); previewing = false; G = null;
  $('previewBar').hidden = true; document.body.classList.remove('previewing');
  if (D) enter('s-ready'); else goHome();
});

/* ── 13 · Receiving a gift ─────────────────────────────────────────────────────────────────── */
function isPoem(m) {
  if (!m) return false;
  var ls = m.split('\n');
  for (var i = 0; i < ls.length; i++) if (Array.from(ls[i]).length > 46) return false;
  return true;
}
function fillReveal(g) {
  var ans = g.k === 'a', fr = g.fr, to = g.to, heart = SENSES[g.s[0]];
  setText('veilKicker', ans ? 'An answer of light' : '');
  $('veilFor').textContent = ans ? ('From ' + (fr || 'someone close')) : ('For ' + (to || 'you'));
  setText('veilFrom', ans ? (to ? 'for ' + to : '') : (fr ? 'The gift of ' + poss(fr) + ' light' : 'A gift of light'));
  $('revFor').textContent = ans ? ((fr || 'Someone') + ' received your light') : ('For ' + (to || 'you'));
  setText('revLead', ans ? (fr ? 'This is the light ' + fr + ' sends back.' : 'This is the light sent back.') : '');
  var msg = $('revMsg'); msg.textContent = g.m; msg.hidden = !g.m; msg.classList.toggle('poem', isPoem(g.m));
  setText('revSign', g.sg); setText('revName', fr);
  setText('revWhen', lightOf(fr) + (g.d ? ', as it was on ' + niceDate(g.d) : ''));
  setText('revNote', g.photoBroken ? 'The photo did not arrive whole, so this light shines by itself.' : '');
  /* The founder, 25 Nov: it changes as senses change; 29 Nov: "temporary in sight but enduring and timeless in sentiment and feeling" */
  $('revFelt').textContent = 'Like every aura, it will change as senses change. Its ' + heart.label.toLowerCase() + ' is yours to keep.';
  var ul = $('chips'); empty(ul);
  g.s.forEach(function (k, i) {
    var li = el('li', i === 0 && g.s.length > 1 ? 'chip heart' : 'chip'); li.style.setProperty('--c', SENSES[k].color);
    li.appendChild(symImg(k, 28)); li.appendChild(el('span', null, SENSES[k].label));
    if (i === 0 && g.s.length > 1) li.setAttribute('aria-label', SENSES[k].label + ', at its heart');
    ul.appendChild(li);
  });
  $('revAnchor').setAttribute('aria-label', lightOf(fr) + ': ' + g.s.map(function (k) { return SENSES[k].label; }).join(', ')
    + (g.photo ? ', shining around ' + (fr ? poss(fr) + ' image' : 'an image') : ''));
  $('absorbLine').textContent = (fr ? poss(fr) + ' light' : 'This light') + ', shared with you…';
  $('recLine').textContent = (fr ? poss(fr) + ' light' : 'This light') + ' now shines with yours.';
  $('recKeep').textContent = previewing ? 'In a preview, nothing is kept.' : 'It stays on this device, and in the message it came in. Open it again any time.';
  $('pairAnchor').setAttribute('aria-label', lightOf(fr) + ' and yours, shining together');
  /* Build 252 · said plainly before the tap, and only once the keeper is known to have the door */
  var rsub = $('receive').querySelector('.sub'), RBASE = 'and its light is shared with yours';
  rsub.textContent = RBASE;
  if (canMarkSeen(g)) seenDoorReady().then(function (ok) {
    if (ok && G === g) rsub.textContent = RBASE + '. ' + (fr || 'The sender') + ' will see it arrived.';
  });
  $('sendBack').textContent = 'Send your light back' + (fr ? ' to ' + fr : '');
  $('passOn').hidden = !!previewing;   /* Build 250 · in a giver's own preview, passing it on would only confuse */
  $('asend').textContent = 'Send it' + (fr ? ' to ' + fr : '');
  /* Build 266 · "Report this gift": never in a giver's own preview, and never on a gift this phone sent */
  $('report1').textContent = $('report2').textContent = ans ? 'Report this answer' : 'Report this gift';
  $('report1').hidden = $('report2').hidden = !window.AS_REPORT || !!previewing || ownBox(g.lk) || load().some(function (x) { return x.role === 'sent' && x.id === g.id; });
}
function reportGift() {
  var g = G; if (!g || !window.AS_REPORT) return;
  var told = false, away = function () { if (told) goHome(); };   /* once reported, nobody has to look at it again: it closes with the sheet */
  window.AS_REPORT.open({ what: 'gift', back: g.k === 'a', target: g.k === 'g' && typeof g.lk === 'string' && BOXRE.test(g.lk) ? g.lk : null, label: g.fr ? 'From ' + g.fr : '',
    onSent: function () { told = true; }, onUndo: function () { told = false; }, onClose: away, onForget: function () { forget({ id: g.id, role: 'got' }); told = true; say('Forgotten on this device.'); } });
}
/* Build 259 · the veil of a gift that waits: what the giver would love, how far away it is, and a quiet way to open it anyway */
var waitTimer = null;
function veilState(g) {
  clearTimeout(waitTimer);
  var w = stillWaits(g);
  $('open').hidden = w; $('veilBack').hidden = !w; $('openEarly').hidden = !w; $('veilWait').hidden = !w;
  if (!w) return;
  $('veilWait').textContent = (g.fr || 'The person who sent it') + ' would love you to open it ' + whenWords(g.w) + ', ' + howFar(waitTime(g.w) - Date.now()) + '.';
  waitTimer = setTimeout(function () {
    if (G !== g) return;
    var was = stillWaits(g); veilState(g);
    if (!was && cur && cur.id === 's-veil') { Scene.aura('gift').pulse = 1; say('It is time. Your gift can be opened.'); }
  }, Math.min(15000, Math.max(250, waitTime(g.w) - Date.now() + 60)));
}
/* "At midnight, sense your place": in the hours around the turn of the year, the door after a gift opens onto that moment */
function doorWords() {
  var n = new Date(), eve = (n.getMonth() === 11 && n.getDate() === 31 && n.getHours() >= 18) || (n.getMonth() === 0 && n.getDate() === 1 && n.getHours() < 12);
  if (!eve) return;
  $('recKick').textContent = 'At midnight, sense your place';
  $('recDoor').textContent = 'Be still for one breath. What do you sense; feel, hear, something new..? Leave it as a light on the living map.';
  $('recGo').textContent = 'Share how it feels here';
}
function openGift(g, preview) {
  stopCamera(); Scene.cancelAbsorb();
  G = g; previewing = !!preview;
  $('previewBar').hidden = !previewing; document.body.classList.toggle('previewing', previewing);
  var A = Scene.aura('gift'); setLayers(A, g.s); A.face = null; A.veil = 1; A.veilTarget = 1; A.fade = 0; A.pearl = false;
  var M = Scene.aura('mine'); setLayers(M, []); M.pearl = true; M.face = null; M.video = null; M.rips = [];
  if (g.photo) faceFromBytes(g.photo, function (c) { if (G === g && c) A.face = c; });
  fillReveal(g); veilState(g); doorWords();
  if (canLand(g)) backDoorReady();
  go('s-veil');
}
function markReceived() {
  if (previewing || !G) return;
  var e = { id: G.id, role: 'got', k: G.k, link: G.link, lk: G.lk || '', to: G.to, fr: G.fr, core: G.s[0], d: G.d, at: Date.now() };
  remember(e);
}

/* the camera, only if chosen: never recorded, never sent, off by itself */
var stream = null, video = null, camTimer = null;
function canCamera() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
function stopCamera() {
  clearTimeout(camTimer);
  if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} }
  stream = null;
  if (video) { try { video.pause(); video.srcObject = null; } catch (e) {} }
  video = null;
  Scene.aura('mine').video = null;
  $('camOff').hidden = true;
}
function startCamera(cb) {
  var done = false;
  function fin(ok) { if (done) return; done = true; cb(ok); }
  var safety = setTimeout(function () { fin(false); }, 25000);
  try {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false }).then(function (s) {
      clearTimeout(safety);
      if (!cur || !/^s-(see|absorb|received)$/.test(cur.id)) { s.getTracks().forEach(function (t) { t.stop(); }); fin(false); return; }
      stopCamera();
      stream = s;
      video = document.createElement('video');
      video.setAttribute('playsinline', ''); video.setAttribute('muted', ''); video.muted = true; video.autoplay = true;
      video.srcObject = s;
      var p = video.play(); if (p && p.catch) p.catch(function () {});
      Scene.aura('mine').video = video;
      $('camOff').hidden = false;
      fin(true);
    }, function () { clearTimeout(safety); fin(false); });
  } catch (e) { clearTimeout(safety); fin(false); }
}
function armCamOff() { clearTimeout(camTimer); if (stream) camTimer = setTimeout(function () { stopCamera(); say('The camera has turned itself off.'); }, 45000); }
document.addEventListener('visibilitychange', function () { if (document.hidden) stopCamera(); });
window.addEventListener('pagehide', stopCamera);

/* Build 244 · the founder: "When the camera starts to show her face can it be made to settle... I'd rather spell it
   out and have her be able to take her photo and or the camera settle sooner even with out her face if it isn't
   found within say 5 seconds.. then the transfer of energy begins. There needs to be a sound for that stage too."
   So, with the camera: first the picture. She is told plainly to hold still, sees a gentle count, and can take
   it herself at once. Where the phone can find a face, it is taken as soon as her face is steady; otherwise
   five seconds after she first appears. The picture is held in her light with a crystal note, the camera
   turns off, a breath passes, and only then does the light begin to flow, singing as it flows. */
var flowNow = null, poseTimer = null, snapNow = null;
function giftNotes(ks) {
  var fs = [];
  ks.forEach(function (k) { var s = SENSES[k]; if (s) s.freqs.forEach(function (f) { if (fs.indexOf(f[0]) < 0) fs.push(f[0]); }); });
  return fs;
}
function flowStop(f) { if (flowNow) { try { flowNow.stop(f || 1.2); } catch (e) {} flowNow = null; } }
function pose(g, then) {
  var line = $('absorbLine'), count = $('poseCount'), box = $('pose'), start = Date.now(), shown = 0, found = 0, busy = false, done = false, fd = null;
  line.textContent = 'Hold still a moment. Your picture will be taken in your light.';
  count.textContent = ''; box.hidden = false;
  try { if (typeof window.FaceDetector === 'function') fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }); } catch (e) { fd = null; }
  function finish(take) {
    if (done) return;
    done = true; snapNow = null; clearTimeout(poseTimer); box.hidden = true;
    if (G !== g || cur !== $('s-absorb')) return;
    var held = !!(take && stream && Scene.hold('mine'));
    stopCamera();
    if (held) {
      if (soundAwake && typeof window.asTing === 'function') window.asTing(actx, giftNotes(g.s));
      $('absorbLine').textContent = 'Your picture is held in your light.';
    }
    poseTimer = setTimeout(then, held ? 1100 : 300);
  }
  function tick() {
    if (G !== g || cur !== $('s-absorb')) { finish(false); return; }
    if (!stream) { finish(false); return; }
    if (!shown && Scene.live('mine')) shown = Date.now();
    if (!shown) { if (Date.now() - start > 8000) { finish(false); return; } poseTimer = setTimeout(tick, 120); return; }
    var left = Math.ceil((5000 - (Date.now() - shown)) / 1000);
    if (left <= 0) { finish(true); return; }
    count.textContent = 'In ' + left + (left === 1 ? ' second' : ' seconds');
    if (fd && video && !busy && Date.now() - shown > 1200) {
      busy = true;
      fd.detect(video).then(function (faces) { busy = false; if (faces && faces.length) { found++; if (found >= 2) finish(true); } else found = 0; },
        function () { busy = false; fd = null; });
    }
    poseTimer = setTimeout(tick, 200);
  }
  snapNow = function () { if (Scene.live('mine')) finish(true); };
  tick();
}
function flowIn(g) {
  if (G !== g || cur !== $('s-absorb')) return;
  flowStop(.3);
  if (soundAwake && typeof window.asFlow === 'function') flowNow = window.asFlow(actx, giftNotes(g.s));
  Scene.absorb(function () {
    if (G !== g) return;
    markReceived();
    go('s-received');
    armCamOff();
  }, function () {
    /* the moment it blooms: the flowing song gives way to the bloom. If a live picture is somehow still
       showing (Build 242's way), it is held now. */
    if (G !== g) return;
    if (stream && Scene.hold('mine')) stopCamera();
    flowStop(1.8);
    if (soundAwake) chime(g.s);
  });
}
function beginAbsorb() {
  var g = G;
  Scene.aura('mine').face = null;   /* a new receiving starts with the live picture, never an old still */
  go('s-absorb');
  var line = $('absorbLine'), said = line.textContent;
  setTimeout(function () {
    if (G !== g || cur !== $('s-absorb')) return;
    if (stream) pose(g, function () { line.textContent = said; flowIn(g); });
    else flowIn(g);
  }, stillOn ? 350 : 800);
}
$('snap').addEventListener('click', function () { if (snapNow) snapNow(); });
$('open').addEventListener('click', function () { clearTimeout(waitTimer); go('s-reveal'); });
$('openEarly').addEventListener('click', function () { clearTimeout(waitTimer); go('s-reveal'); });   /* the receiver's own choice, with no question asked */
$('receive').addEventListener('click', function () { wakeSound(); tellSeen(G); if (canCamera()) go('s-see'); else beginAbsorb(); });
$('camYes').addEventListener('click', function () {
  var b = this; b.disabled = true; wakeSound();
  startCamera(function (ok) { b.disabled = false; if (!ok) say('The camera did not open, so here is your light.'); beginAbsorb(); });
});
$('camNo').addEventListener('click', function () { wakeSound(); beginAbsorb(); });
$('camOff').addEventListener('click', function () { stopCamera(); say('The camera is off.'); });
$('hear').addEventListener('click', function () { if (!G || !wakeSound()) return; chime(G.s); });
$('again').addEventListener('click', function () { var A = Scene.aura('gift'); A.fade = 0; A.veil = 0; A.veilTarget = 0; go('s-reveal'); });

/* ── 14 · Answering with your own light ────────────────────────────────────────────────────────
   Build 248 · 7 December 2026. The founder's mother received her birthday gift and sent her light back, with her
   picture, and nothing arrived. "Send it" only got the light ready ("Ready to send."), and a second tap was
   needed to send it; and the light sent back could not carry a picture at all. The founder: "No double steps. All done
   from the same experience of receiving a gift, please." So now:
   · The light is made ready quietly WHILE she chooses, so the one tap on "Send it to …" sends it straight away
     (a phone only opens its sharing in the very instant of a tap, so nothing may wait in between).
   · Plain words say what comes next: her phone asks how to send it; choose Messages or Mail, then the giver.
   · Her picture may travel with it if she wishes: the one held in her light while receiving, or one she adds.
     It goes only if she chooses it (the promise "on this screen only" is kept until she does), locked inside
     the light like a gift's own picture. Aurasense can never open it.                                        */
var AN = { s: [], id: '' }, APIC = { bytes: null, b64u: null, face: null, on: false };
var ALOCK = { sig: '', a: null, frag: '', hash: '', name: '', busy: false, failed: false, n: 0, timer: 0, waiting: false };
function answerSig() { return AN.s.join(',') + '|' + $('amsg').value + '|' + $('aname').value + '|' + (APIC.on && APIC.bytes ? fnv(APIC.bytes) : '-'); }
function answerTo() { return G && G.fr ? G.fr : ''; }
function answerObj() {
  return { k: 'a', id: AN.id, to: G.fr, fr: line($('aname').value, 40), s: AN.s.slice(), m: block($('amsg').value, 600), sg: '', kp: 1, d: today(), re: G.id };
}
/* a picture, made small enough to travel inside the light: the middle square, on the night's own colour */
function encodePicture(src) {
  var sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
  if (!sw || !sh) return null;
  var side = Math.min(sw, sh), c = document.createElement('canvas'), x = c.getContext('2d'), sizes = [256, 224, 192, 160], best = null;
  for (var i = 0; i < sizes.length; i++) {
    var S = sizes[i]; c.width = c.height = S;
    x.fillStyle = '#0a0a10'; x.fillRect(0, 0, S, S);
    x.drawImage(src, (sw - side) / 2, (sh - side) / 2, side, side, 0, 0, S, S);
    for (var q = .82; q >= .4; q -= .07) {
      var u = c.toDataURL('image/jpeg', q);
      if (u.indexOf('data:image/jpeg;base64,') !== 0) return null;
      var b64 = u.slice(23), bytes = bytesFromB64(b64), out = { bytes: bytes, b64u: b64ToB64u(b64) };
      if (bytes.length <= 14500) return out;
      if (!best || bytes.length < best.bytes.length) best = out;
    }
  }
  return (best && best.bytes.length <= 30000) ? best : null;
}
function answerLight() {
  var a = Scene.aura('answer'); setLayers(a, AN.s); a.pearl = true;
  a.face = (APIC.on && APIC.face) ? APIC.face : null;
}
function picButtons() {
  var have = !!APIC.bytes, b = $('aPic');
  b.hidden = !have; $('aAddPic').hidden = have;
  if (have) {
    b.setAttribute('aria-pressed', APIC.on ? 'true' : 'false');
    b.textContent = APIC.on ? '✓ Your picture goes with it' : 'Send my picture with it';
    var sub = el('span', 'sub', APIC.on ? 'Tap to leave it out' : 'Only if you wish');
    b.appendChild(sub);
  }
  $('aPicNote').textContent = APIC.on ? 'Your picture is locked inside your light. Aurasense can never open it.' : '';
}
function aButton() {
  var b = $('asend'), to = answerTo(), st = $('aStatus');
  if (LAND.busy) { b.disabled = true; b.textContent = 'Sending…'; st.textContent = ''; return; }
  if (ALOCK.waiting) {
    var ready = ALOCK.sig === answerSig() && (ALOCK.hash || ALOCK.failed);
    b.disabled = !ready;
    b.textContent = ready ? 'Send it' + (to ? ' to ' + to : '') + ' now' : 'Getting it ready…';
    st.textContent = ready ? 'Ready. One tap sends it.' : 'One moment: your light is getting ready to travel.';
    return;
  }
  b.disabled = !AN.s.length;
  b.textContent = 'Send it' + (to ? ' to ' + to : '');
  st.textContent = LAND.note || '';
}
/* made ready in the background, a moment after each change: locked on this phone, kept for the link */
function aPrepare(delay) {
  clearTimeout(ALOCK.timer);
  aButton();
  if (!G || !AN.s.length || previewing || LAND.on) return;   /* when it lands by itself, nothing else needs making ready */
  var sig = answerSig();
  if (ALOCK.sig === sig && (ALOCK.busy || ALOCK.hash || ALOCK.failed)) return;
  ALOCK.timer = setTimeout(aLock, delay || 0);
}
function aLock() {
  if (!G || !AN.s.length || previewing) return;
  var a = answerObj(), pic = APIC.on && APIC.bytes, mine = ALOCK.n + 1;
  ALOCK = { sig: answerSig(), a: a, frag: makeFragment(a, pic ? APIC.b64u : null, pic ? APIC.bytes : null), hash: '', name: '', busy: true, failed: false, n: mine, timer: 0, waiting: ALOCK.waiting };
  if (!canLock()) { ALOCK.busy = false; ALOCK.failed = true; aButton(); return; }
  lockGift(ALOCK.frag).then(function (r) {
    if (ALOCK.n !== mine) return;
    ALOCK.hash = r.hash; ALOCK.name = r.name; ALOCK.busy = false; aButton();
  }, function () {
    if (ALOCK.n !== mine) return;
    ALOCK.busy = false; ALOCK.failed = true; aButton();
  });
  aButton();
}
function answerChanged() { aPrepare(700); }
$('amsg').addEventListener('input', answerChanged);
$('aname').addEventListener('input', answerChanged);
$('amsg').addEventListener('blur', function () { aPrepare(0); });
$('aname').addEventListener('blur', function () { aPrepare(0); });
/* Build 260 · it lands by itself when it can; otherwise the phone is asked, as before */
var LAND = { on: false, busy: false, note: '' };
function nextWords() {
  var to = answerTo();
  $('aNext').textContent = LAND.on ? 'One tap, and it lands with ' + (to || 'them') + ' by itself.'
    : 'Your phone will then ask how to send it. Choose Messages or Mail' + (to ? ', then ' + to : '') + '.';
}
function landIt() {
  var g = G, a = answerObj(), pic = APIC.on && APIC.bytes, frag = makeFragment(a, pic ? APIC.b64u : null, pic ? APIC.bytes : null);
  if (LAND.busy) return;
  LAND.busy = true; saveName(a.fr); aButton();
  sealBack(g.pk, g.lk, frag).then(function (box) { return keeper('gift_back_put', { p_gift: g.lk, p_box: box }); }).then(function (ok) {
    if (ok !== true) throw new Error('back');
    LAND.busy = false;
    remember({ id: a.id, role: 'sent', k: 'a', link: frag, lk: '', to: a.to, fr: a.fr, core: a.s[0], d: a.d, at: Date.now() });
    if (G !== g || !cur || cur.id !== 's-answer') return;
    a.face = (APIC.on && APIC.face) ? APIC.face : null;
    landedScreen(a, frag);
  }).catch(function () {
    /* the words stay until they send it: getting the message ready in the background must not wipe them away */
    LAND = { on: false, busy: false, note: 'It could not land by itself just now. Tap once more, and your phone will ask how to send it.' };
    if (G !== g || !cur || cur.id !== 's-answer') return;
    nextWords(); aPrepare(0); say(LAND.note);
  });
}
var TELL = null;
function landedScreen(a, frag) {
  TELL = { a: a, url: base() + '#' + frag };
  sentScreen(a, '', false, false);
  $('sentTitle').textContent = 'It has landed.';
  $('sentLine').textContent = 'Your light is waiting on ' + (a.to ? poss(a.to) : 'their') + ' gift page.';
  $('sentTell').textContent = 'Tell ' + (a.to || 'them') + ' it’s there'; $('sentTell').hidden = false;
  if (canLock()) { var t = TELL; lockGift(frag).then(function (r) { t.url = base() + '#' + r.hash; }, function () {}); }   /* the message carries the light itself, by a short link */
}
$('sentTell').addEventListener('click', function () {
  if (!TELL) return;
  var a = TELL.a, b = this;
  shareLink(TELL.url, 'My light, sent back', (a.to ? a.to + ', my' : 'My') + ' light has come back to you. You can open it here too. (Nothing to sign up or pay for.)', function (r) {
    if (r === 'shared') { b.hidden = true; say('Told.'); }
    else if (r === 'copied') { $('sentLine').textContent = 'Copied. Paste it into a message' + (a.to ? ' to ' + a.to : '') + '.'; say($('sentLine').textContent); }
  });
});
function openAnswer() {
  if (!G) return;
  AN.s = []; AN.id = newId();
  clearTimeout(ALOCK.timer);
  ALOCK = { sig: '', a: null, frag: '', hash: '', name: '', busy: false, failed: false, n: ALOCK.n + 1, timer: 0, waiting: false };
  /* the picture held in her light while she received, if she chose the camera: offered, never sent unless chosen */
  APIC = { bytes: null, b64u: null, face: null, on: false };
  var held = Scene.aura('mine').face;
  if (held && !previewing) { var enc = null; try { enc = encodePicture(held); } catch (e) { enc = null; } if (enc) APIC = { bytes: enc.bytes, b64u: enc.b64u, face: held, on: false }; }
  answerLight();
  buildGrid($('grid2'), AN.s, 2, $('answerHint'), function () { answerLight(); aPrepare(0); });
  $('amsg').value = ''; $('aname').value = loadName() || G.to || '';
  var to = answerTo();
  LAND = { on: false, busy: false, note: '' };
  nextWords(); picButtons(); aButton();
  if (canLand(G)) (function (g) { backDoorReady().then(function (ok) { if (ok && G === g && !LAND.busy) { LAND.on = true; nextWords(); aButton(); } }); })(G);
  go('s-answer');
}
$('aPic').addEventListener('click', function () {
  if (!APIC.bytes) return;
  APIC.on = !APIC.on; picButtons(); answerLight(); aPrepare(0);
  say(APIC.on ? 'Your picture will go with your light.' : 'Your picture stays on this phone.');
});
$('aAddPic').addEventListener('click', function () { var f = $('afile'); f.value = ''; f.click(); });
$('afile').addEventListener('change', function () {
  var f = this.files && this.files[0];
  if (!f) return;
  if (f.size > 40 * 1024 * 1024) { say('That picture is too large. Please choose another.'); return; }
  var url = URL.createObjectURL(f), img = new Image();
  img.onload = function () {
    URL.revokeObjectURL(url);
    var enc = null; try { enc = encodePicture(img); } catch (e) { enc = null; }
    if (!enc) { say('That picture could not be opened. Please choose another.'); return; }
    APIC = { bytes: enc.bytes, b64u: enc.b64u, face: null, on: true };
    faceFromBytes(enc.bytes, function (c) { if (APIC.bytes === enc.bytes) { APIC.face = c; answerLight(); } });
    picButtons(); answerLight(); aPrepare(0);
    say('Your picture will go with your light.');
  };
  img.onerror = function () { URL.revokeObjectURL(url); say('That picture could not be opened. Please choose another.'); };
  img.src = url;
});
$('sendBack').addEventListener('click', openAnswer);
$('report1').addEventListener('click', reportGift); $('report2').addEventListener('click', reportGift);   /* Build 266 */

/* ── Build 245 · Keep a picture of the two lights ──────────────────────────────────────────────
   The founder: "let her keep a picture of the two lights and the flower, saved to her own phone."
   The picture is made here, on this device, from the light on the screen: the two lights, the flower
   between them (and her own picture in her light, if she chose it), with a line of words beneath.
   It is offered to save or share the way her phone does it; nothing is sent anywhere by Aurasense. */
function twoLightsPicture(g) {
  var sky = $('sky'), els = document.querySelectorAll('#s-received [data-aura]');
  if (!sky || els.length < 2 || !sky.width) return null;
  var dpr = sky.width / Math.max(1, sky.clientWidth || window.innerWidth);
  var a = els[0].getBoundingClientRect(), b = els[1].getBoundingClientRect();
  var x0 = Math.min(a.left, b.left), x1 = Math.max(a.right, b.right), y0 = Math.min(a.top, b.top), y1 = Math.max(a.bottom, b.bottom);
  var w = x1 - x0, h = y1 - y0, px = w * .2, py = h * .6;
  var sx = Math.max(0, (x0 - px) * dpr), sy = Math.max(0, (y0 - py) * dpr);
  var sw = Math.min(sky.width - sx, (w + px * 2) * dpr), sh = Math.min(sky.height - sy, (h + py * 2) * dpr);
  if (sw < 20 || sh < 20) return null;
  var W = 1080, H = 1350, out = document.createElement('canvas'); out.width = W; out.height = H;
  var o = out.getContext('2d');
  var bg = o.createRadialGradient(W / 2, H * .38, 0, W / 2, H * .38, H * .78);
  bg.addColorStop(0, '#1a1533'); bg.addColorStop(1, '#0b0919');
  o.fillStyle = bg; o.fillRect(0, 0, W, H);
  /* the light, softened at its edges into the night so no frame shows */
  var k = Math.min(W * 1.1 / sw, H * .6 / sh), dw = Math.round(sw * k), dh = Math.round(sh * k);
  var t = document.createElement('canvas'); t.width = dw; t.height = dh;
  var tc = t.getContext('2d');
  tc.drawImage(sky, sx, sy, sw, sh, 0, 0, dw, dh);
  tc.globalCompositeOperation = 'destination-in';
  var mx = (((x0 + x1) / 2) * dpr - sx) * k, my = (((y0 + y1) / 2) * dpr - sy) * k;
  tc.save(); tc.translate(mx, my); tc.scale(1, dh / dw);
  var m = tc.createRadialGradient(0, 0, 0, 0, 0, dw / 2);
  m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(.7, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  tc.fillStyle = m; tc.fillRect(-dw / 2, -dw / 2, dw, dw); tc.restore();
  /* the two lights' own centre lands in the middle of the picture, wherever they sat on the screen */
  var cx = (((x0 + x1) / 2) * dpr - sx) * k, cy = (((y0 + y1) / 2) * dpr - sy) * k;
  o.drawImage(t, Math.round(W / 2 - cx), Math.round(H * .4 - cy));
  /* the words: plain text, drawn, never read as anything but text */
  /* Build 246 · the founder's words (6 Dec 2026): "[giver] and [receiver]'s Aurasense light, blooming together" */
  var who = (g.fr && g.to) ? g.fr + ' and ' + poss(g.to) : (g.fr ? poss(g.fr) : (g.to ? poss(g.to) : 'Our'));
  var title = who + ' Aurasense light', bloom = 'blooming together', size = 56;
  o.textAlign = 'center'; o.textBaseline = 'alphabetic';
  do { o.font = size + 'px Georgia, "Times New Roman", serif'; size -= 2; } while (o.measureText(title).width > W * .88 && size > 26);
  o.fillStyle = '#fbf3e6'; o.fillText(title, W / 2, H * .74);
  size = 60;
  do { o.font = 'italic ' + size + 'px Georgia, "Times New Roman", serif'; size -= 2; } while (o.measureText(bloom).width > W * .88 && size > 26);
  o.fillStyle = '#ffd9a0'; o.fillText(bloom, W / 2, H * .795);
  o.font = '34px Georgia, "Times New Roman", serif'; o.fillStyle = 'rgba(232,222,250,.78)';
  o.fillText(niceDate(today()), W / 2, H * .855);
  o.font = '26px Georgia, "Times New Roman", serif'; o.fillStyle = 'rgba(205,191,232,.6)';
  o.fillText('a u r a s e n s e', W / 2, H * .945);
  return out;
}
var picBack = null;
function showPic(url) {
  $('picImg').src = url; $('picSave').href = url;
  $('picView').hidden = false; picBack = document.activeElement; $('picClose').focus();
}
function closePic() {
  $('picView').hidden = true; $('picImg').removeAttribute('src'); $('picSave').setAttribute('href', '#');
  if (picBack && picBack.focus) picBack.focus();
}
$('picClose').addEventListener('click', closePic);
$('picView').addEventListener('keydown', function (e) { if (e.key === 'Escape') closePic(); });
$('keepPic').addEventListener('click', function () {
  var g = G, c = null;
  if (!g) return;
  try { c = twoLightsPicture(g); } catch (e) { c = null; }
  if (!c) { say('The picture could not be made just now. Please try again in a moment.'); return; }
  var url = '';
  try { url = c.toDataURL('image/jpeg', .93); } catch (e) { url = ''; }
  if (url.indexOf('data:image/jpeg') !== 0) { say('The picture could not be made just now.'); return; }
  /* the phone's own way to save or share, offered straight from the tap, where it exists */
  var file = null;
  try {
    var bin = atob(url.slice(url.indexOf(',') + 1)), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    file = new File([arr], 'the-two-lights.jpg', { type: 'image/jpeg' });
  } catch (e) { file = null; }
  var canFile = false;
  try { canFile = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canFile = false; }
  if (canFile) {
    navigator.share({ files: [file] }).catch(function (e) { if (!e || e.name !== 'AbortError') showPic(url); });
    return;
  }
  showPic(url);
});
$('anot').addEventListener('click', function () { go('s-received'); });
$('asend').addEventListener('click', function () {
  if (!G) return;
  if (!AN.s.length) { $('aStatus').textContent = 'Choose how it feels first.'; return; }
  if (previewing) { $('aStatus').textContent = 'In a preview, nothing is sent.'; return; }
  if (LAND.on) { landIt(); return; }
  var sig = answerSig();
  /* ready: it travels now, in this same tap */
  if (ALOCK.sig === sig && ALOCK.hash) { sendAnswer(ALOCK.a, ALOCK.frag, base() + '#' + ALOCK.hash, ALOCK.name, false); return; }
  if (ALOCK.sig === sig && ALOCK.failed) { sendAnswer(ALOCK.a, ALOCK.frag, base() + '#' + ALOCK.frag, '', true); return; }
  /* tapped in the very moment after a change, with no picture: a light without a picture is small enough to
     travel whole in its own link, so it goes now, in this tap */
  if (!(APIC.on && APIC.bytes)) { var a0 = answerObj(), f0 = makeFragment(a0, null, null); sendAnswer(a0, f0, base() + '#' + f0, '', false); return; }
  /* with a picture, it finishes getting ready (a moment), and says so plainly */
  ALOCK.waiting = true;
  if (ALOCK.sig !== sig || !ALOCK.busy) { clearTimeout(ALOCK.timer); aLock(); }
  aButton();
});
function sendAnswer(a, frag, url, lk, long) {
  var text = (G.fr ? G.fr + ', I' : 'I') + '’m sending my light back to you, for you to feel. (Nothing to sign up or pay for.)';
  saveName(a.fr);
  shareLink(url, 'My light, sent back', text, function (r) {
    if (r === 'cancelled') { ALOCK.waiting = false; aButton(); $('aStatus').textContent = 'Not sent yet. Tap again whenever you are ready.'; return; }
    ALOCK.waiting = false; aButton();
    if (r === 'failed') { sentScreen(a, url, true, false); return; }
    remember({ id: a.id, role: 'sent', k: 'a', link: frag, lk: lk, to: a.to, fr: a.fr, core: a.s[0], d: a.d, at: Date.now() });
    sentScreen(a, url, false, r === 'copied', long);
  });
}
function sentScreen(o, url, showLink, copied, long) {
  var s = Scene.aura('sent'); setLayers(s, o.s); s.face = o.face || null; s.pearl = o.k === 'a';
  var who = o.to ? ' to ' + o.to : '';
  $('sentTitle').textContent = showLink ? 'Almost there' : copied ? 'Copied.' : (o.k === 'a' ? 'Sent.' : 'Sent with love.');
  $('sentLine').textContent = showLink ? 'Copy this link by hand and paste it into a message' + who + '.'
    : copied ? 'Paste it into a message' + who + '.'
    : o.k === 'a' ? 'Your light is on its way' + who + '.' + (long ? ' If it does not arrive whole by text message, send it by email.' : '')
    : 'Your light is on its way' + who + '. When it is received, it will shine with theirs.';
  $('sentTell').hidden = true;
  $('sentLink').value = url || ''; $('sentLink').hidden = !showLink; $('sentLinkLabel').hidden = !showLink;
  /* Build 250 · the founder, 7 Dec: "Once sent back the option to send to another friend also should be there ... so it becomes
     shareable in a continuous chain." Said plainly, and offered after receiving too. */
  $('sentMake').textContent = o.k === 'a' ? 'Send a gift to a friend' : 'Send a gift to another friend';
  $('sentMake').appendChild(el('span', 'sub', 'Pass the light on'));
  go('s-sent');
}
$('sentMake').addEventListener('click', function () { TELL = null; newDraft(); clearHash(); enter('s-who'); });
$('passOn').addEventListener('click', function () { stopCamera(); newDraft(); clearHash(); enter('s-who'); });
$('sentHome').addEventListener('click', goHome);
$('brokenHome').addEventListener('click', goHome);
$('arrHome').addEventListener('click', goHome);
$('arrRetry').addEventListener('click', function () { route(); });

/* a link that did not arrive whole, or a gift the keeper no longer has: said plainly, never blamed */
var BROKEN_T = "This gift didn't arrive whole", BROKEN_L = 'Its link may have been cut short on the way. Ask the person who sent it to send it again, perhaps by email.';
function brokenScreen(gone) {
  stopCamera(); Scene.cancelAbsorb(); G = null;
  $('brokenTitle').textContent = gone ? 'This gift could not be found' : BROKEN_T;
  $('brokenLine').textContent = gone ? 'It may have been let go, or it may be resting while a person looks at it. If you were expecting it, ask the person who sent it.' : BROKEN_L;   /* Build 266 · never sends anyone back to a person they have just reported */
  go('s-broken');
}
/* a locked gift on its way: unlocked here, on this device */
var arriving = 0;
function arrivingScreen(state) {
  var T = { wait: 'A gift is arriving…', away: 'Your gift is waiting', old: 'This browser can’t open the gift' };
  var L = { wait: 'Opening it on this device.',
    away: 'Aurasense could not be reached just now. Check that this phone is connected to the internet, then try again.',
    old: 'Please open the link in Safari or Chrome, or update this phone, then try again.' };
  $('arrTitle').textContent = T[state]; $('arrLine').textContent = L[state];
  $('arrRetry').hidden = state === 'wait'; $('arrHome').hidden = state === 'wait';
  if (cur && cur.id === 's-arriving') say(T[state] + '. ' + L[state]); else go('s-arriving');
}
function openLocked(h, name, key) {
  stopCamera(); Scene.cancelAbsorb(); G = null;
  var kept = load().filter(function (x) { return x.lk === name && x.link; })[0];       /* opened here before: no connection needed */
  if (kept) { var g0 = parseFragment(kept.link); if (g0) { g0.lk = name; openGift(g0, false); return; } }
  if (!canUnlock()) { arrivingScreen('old'); return; }
  if (!KEEPER) { arrivingScreen('away'); return; }
  var mine = ++arriving;
  arrivingScreen('wait');
  unlockGift(name, key).then(function (frag) {
    if (mine !== arriving || location.hash !== h) return;
    var g = parseFragment(frag);
    if (!g) { brokenScreen(false); return; }
    g.lk = name;
    openGift(g, false);
  }, function (err) {
    if (mine !== arriving || location.hash !== h) return;
    if (err && err.gone) brokenScreen(true);
    else if (err && err.away) arrivingScreen('away');
    else brokenScreen(false);
  });
}

/* ── 15 · Home, and what this device keeps ─────────────────────────────────────────────────── */
function showHome(gathered) {
  G = null; previewing = false; $('previewBar').hidden = true; document.body.classList.remove('previewing');
  var ul = $('keptList'); empty(ul);
  var list = load().slice().reverse(), waitSeen = {};
  list.forEach(function (x) {
    var li = el('li'), b = el('button', 'choice'), dot = el('span', 'dot'), txt = el('span');
    b.type = 'button';
    dot.style.setProperty('--c', SENSES[x.core].color);
    var title = x.role === 'sent' ? ('To ' + (x.to || 'someone close')) : x.k === 'a' ? ('An answer from ' + (x.fr || 'someone close')) : ('From ' + (x.fr || 'someone close'));
    txt.appendChild(el('b', null, title));
    txt.appendChild(el('span', null, (niceDate(x.d) || '') + (x.dissolved ? (x.d ? ' · ' : '') + 'received' : '')));
    if (x.fresh) { txt.appendChild(el('span', 'seen', 'New: this light came back to you')); }   /* Build 260 */
    if (x.role === 'sent' && x.lk) {   /* Build 252 · its arrival, once known */
      var sn = el('span', 'seen', x.seen ? seenText(x.seen) : ''); sn.hidden = !x.seen;
      txt.appendChild(sn); if (!x.seen) waitSeen[x.lk] = sn;
    }
    b.appendChild(dot); b.appendChild(txt);
    if (x.link) b.addEventListener('click', function () { location.hash = x.link; });
    else b.disabled = true;
    var f = el('button', 'btn third', 'Forget');
    f.type = 'button'; f.setAttribute('aria-label', 'Forget ' + title + ' on this device');
    f.addEventListener('click', function () { forget(x); showHome(); say('Forgotten on this device.'); });
    li.appendChild(b); li.appendChild(f); ul.appendChild(li);
  });
  $('kept').hidden = !list.length;
  var ch = whenChoices(), hw = $('homeWaits');   /* Build 259 · said only while there is such a moment to wait for */
  hw.hidden = ch.length < 2;
  hw.textContent = ch.length > 2 ? 'It can wait to be opened on Christmas morning, or at midnight as the year turns.' : ch.length > 1 ? 'It can wait to be opened at midnight, as the year turns.' : '';
  var fr = list.filter(function (x) { return x.fresh && x.link; })[0], hb = $('homeBack');   /* Build 260 · the newest light that came back, first on the page */
  hb.hidden = !fr;
  if (fr) { hb.textContent = 'A light has come back' + (fr.fr ? ' from ' + fr.fr : ''); hb.appendChild(el('span', 'sub', 'Open it')); hb.onclick = function () { location.hash = fr.link; }; }
  $('make').className = fr ? 'btn second' : 'btn primary';
  if (!(gathered && cur && cur.id === 's-home')) go('s-home');
  if (!gathered) gatherBacks();
  var names = Object.keys(waitSeen);
  if (names.length && KEEPER) askSeen(names).then(function (found) {
    keepSeen(found);
    Object.keys(found).forEach(function (n) { var sn = waitSeen[n]; if (sn && sn.isConnected) { sn.textContent = seenText(found[n]); sn.hidden = false; } });
  }, function () {});
}
function goHome() { stopCamera(); Scene.cancelAbsorb(); clearHash(); showHome(); }
function route() {
  var h = location.hash;
  arriving++;                                   /* anything still arriving for an older link is set aside */
  if (h && h.length > 1) {
    var lm = LOCKRE.exec(h);
    if (lm) { openLocked(h, lm[1], lm[2]); return; }
    var g = parseFragment(h);
    if (!g) { brokenScreen(false); return; }
    openGift(g, false);
    return;
  }
  if (!booted) {
    var d = readDraft();
    if (d) {
      D = d; makeKeys(D);
      if (D.bytes) faceFromBytes(D.bytes, function (c) { if (D === d) { D.face = c; applyDraftAura(); } });
      applyDraftAura(); enter(D.step);
      return;
    }
  }
  showHome();
}

/* ── 16 · Begin ────────────────────────────────────────────────────────────────────────────── */
(function () {
  var pref = null, rm = false, calm = false;
  try { pref = sessionStorage.getItem('as_gift_still'); } catch (e) {}
  try { rm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  try { calm = localStorage.getItem('aurasense_calm') === '1'; } catch (e) {}
  Scene.setCalm(calm);
  setStill(pref === '1' || (pref !== '0' && rm), true);
  setLayers(Scene.aura('home'), ['love', 'wonder', 'gratitude']);
  Scene.start();
  window.addEventListener('hashchange', route);
  route();
  booted = true;
})();
})();
