/* WHAT THIS PHONE KEEPS · Build 267 · 23 December 2026 · the founder with Claude
   Shows everything Aurasense has kept on this phone, makes a copy that can be read without Aurasense, brings a copy
   back, and lets any of it go. It talks to nobody. What may be kept, and how it is checked, is decided in kept.js.
   On this page everything is placed as plain text. In the copy, every word is made safe before it is written. */
(function () {
'use strict';
var K = window.AS_KEPT; if (!K) return;
var $ = function (id) { return document.getElementById(id); }, KEYS = Object.keys(K.KEYS), HERE = 'as_here', LAST = 'as_copy', MAXFILE = 24e6;
var UA = navigator.userAgent, APPLE = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/i.test(UA) && navigator.maxTouchPoints > 1), PHONE = /iPhone|iPod|Android.+Mobile/i.test(UA) ? 'phone' : 'device';
var APP = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);

function make(tag, cls, words) { var e = document.createElement(tag); if (cls) e.className = cls; if (words != null) e.textContent = String(words); return e; }
function add(to) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) to.appendChild(arguments[i]); return to; }
function button(cls, words, go) { var b = make('button', cls, words); b.type = 'button'; b.addEventListener('click', go); return b; }
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
function on(el, yes) { el.classList.toggle('off', !yes); }
function day(t, short) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(t)), d = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(+t || t); if (!t || isNaN(d)) return ''; try { return d.toLocaleDateString('en-GB', short ? { day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
function many(n, one, more) { return n + ' ' + (n === 1 ? one : more); }
function cap(s) { s = String(s || '').replace(/[_-]+/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); }

/* ── everything here, checked ── */
function gather() { var m = {}; KEYS.forEach(function (k) { var v = K.read(k); if (v != null) m[k] = v; }); return m; }
function aside() { var a = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^as_here_[0-9a-f-]{8}$/.test(k)) a.push(k); } } catch (e) {} return a; }

/* ── said in plain words: the same groups on this page and in the copy ── */
var GATES = { first: 'First Light', arch: 'The Archetypes', shadow: 'The Shadow Gate', open: 'The Open Sky', whole: 'The Whole Picture' };
function bit(when, ask, text, link) { return { when: when || '', ask: ask || '', text: text || '', link: link || '' }; }
function groups(m) {
  var h = m[HERE] || {}, p = h.prof || {}, G = [], put = function (id, title, bits, say, warn) { if (bits.length || say) G.push({ id: id, title: title, bits: bits, say: say || '', warn: warn || '' }); };
  var S = h.stories || [];
  var sb = []; S.forEach(function (s) {
    var head = (s.name ? s.name + ', ' : '') + (s.focus || 'A life');
    if (s.text.trim()) sb.push(bit(day(s.at), head, s.text));
    var any = false; s.qs.forEach(function (q, i) { if ((s.answers[i] || '').trim()) { sb.push(bit(any || s.text.trim() ? '' : day(s.at), q.t, s.answers[i])); any = true; } }); });
  var ans = S.reduce(function (n, s) { return n + s.answers.filter(function (a) { return a.trim(); }).length; }, 0);
  put('stories', S.length > 1 ? 'Your life stories' : 'Your life story', sb, S.length ? many(ans, 'answer', 'answers') + (S.some(function (s) { return s.text.trim(); }) ? ', and the story woven from them' : '') + '. Last written in on ' + day(Math.max.apply(null, S.map(function (s) { return s.at; }))) + '.' : '');
  var W = h.well || []; put('well', 'Your check-ins', W.slice().reverse().map(function (x) { return bit(day(x.t), '', x.note || 'A quiet one, without words.'); }), W.length ? many(W.length, 'check-in', 'check-ins') + '.' : '');
  var L = m.as_gl_kept || [], M = (h.mirror || []).filter(function (x) { return !L.some(function (l) { return l.a === x.note && Math.abs(l.t - x.t) < 5000; }); }), H = m.as_mr_held || [], T = m.as_mirror_thread || [], R = m.as_reminding || [];
  put('mirror', 'From the Mirror and the small light', T.slice().reverse().map(function (x) { return bit(day(x.at), 'What you found', x.found + (x.step ? '\nYour step: ' + x.step : '') + (x.wiser ? '\nYour wiser self’s last word: ' + x.wiser : '')); })
    .concat(R.slice().reverse().map(function (x) { return bit(day(x.at), 'Sealed for: ' + (x.label || x.moment || 'a moment you chose'), x.text); }), L.slice().reverse().map(function (x) { return bit(day(x.t), x.q, x.a); }),
      M.slice().reverse().map(function (x) { return bit(day(x.t), 'You told the Mirror', x.note); }), H.map(function (x) { return bit(day(x.at), 'You held this', x.t); })), T.length + R.length + L.length + M.length + H.length ? many(T.length + R.length + L.length + M.length + H.length, 'thing you kept', 'things you kept') + '.' : '');
  var rd = Object.keys(p.qzDone || {}), sg = Object.keys(h.soul || {}), at = {}; (p.qzMeta || []).forEach(function (x) { if (!at[x.n]) at[x.n] = x.t; });
  put('readings', 'Your inner readings', rd.map(function (n) { return bit(day(at[n]), '', n); }).concat(sg.map(function (g) { return bit(day((h.soulAt || {})[g]), 'Soul Search', GATES[g] || cap(g)); })), rd.length || sg.length ? (rd.length ? many(rd.length, 'reading', 'readings') : '') + (rd.length && sg.length ? ' and ' : '') + (sg.length ? many(sg.length, 'gate', 'gates') + ' of the Soul Search' : '') + '. Only their names and colours are kept, never your answers.' : '');
  var P = m.as_living_path || []; put('path', 'Your Living Path', P.slice().reverse().map(function (x) { return bit(day(x.d), x.t, x.w); }), P.length ? many(P.length, 'moment', 'moments') + ', each where it happened.' : '');
  var C = m.as_tj_mine || []; put('choices', 'Your Conscious Trajectories', C.map(function (x) { return bit(day(x.at), x.choice, (x.unfolded ? x.unfolded : '') + (x.reflection ? (x.unfolded ? '\n' : '') + 'What you’d tell the next person: ' + x.reflection : '')); }), C.length ? many(C.length, 'choice', 'choices') + ' you shared where it led.' : '');
  var Q = m.as_corners || []; put('corners', 'Corners you looked around', Q.map(function (x) { var un = x.who.filter(function (w) { return w.un; }), N = function (a) { return a.map(function (w) { return w.n; }).join(', '); };
    return bit(day(x.at), x.plan, (x.who.length ? 'It touches: ' + N(x.who) + '\n' : '') + (un.length ? 'Not asked then: ' + N(un) + '\n' : '') + (x.closed ? 'Can it be closed again? ' + K.CLOSE[x.closed] + '\n' : '') + (x.better ? 'Good for everyone: ' + x.better + '\n' : '') + (x.unfolded ? 'What unfolded: ' + x.unfolded : 'What unfolded: not said yet')); }), Q.length ? many(Q.length, 'corner', 'corners') + ', looked around before it began.' : '');
  var F = m.AS_SHIFTS || []; put('shifts', 'What changed as you sensed', F.slice().reverse().map(function (x) { return bit(day(x.at), cap(x.s), x.moved === null ? 'You weren’t sure whether it changed.' + (x.words ? ' ' + x.words : '') : x.moved ? 'It changed' + (x.words ? ': ' + x.words : '.') : 'It stayed as it was.' + (x.words ? ' ' + x.words : '')); }), F.length ? many(F.length, 'moment', 'moments') + '.' : '');
  var Y = h.syncs || []; put('weave', 'Rhymes you noticed', Y.slice().reverse().map(function (x) { return bit(day(x.t), x.syms.join(' · '), '“' + x.a + '” and then “' + x.b + '”'); }), Y.length ? many(Y.length, 'rhyme', 'rhymes') + ' in your Weave.' : '');
  var O = Object.keys(h.ops || {}); put('openings', 'Your lights in the Openings', O.map(function (k) { return bit('', '', h.ops[k].w); }), O.length ? many(O.length, 'word', 'words') + ' you stood in an open question.' : '');
  var V = h.given || []; put('given', 'What you offered to others', V.slice().reverse().map(function (x) { return bit(day(x.t), x.kind + (x.to ? ', to ' + x.to : ''), x.exp); }), V.length ? many(V.length, 'light', 'lights') + '.' : '');
  var I = m.as_gifts || []; put('gifts', 'Your gifts', I.slice().reverse().map(function (x) { return bit(day(x.d || x.at), '', x.role === 'sent' ? (x.k === 'a' ? 'An answer you sent' : 'A gift') + ' to ' + (x.to || 'someone close') : (x.k === 'a' ? 'An answer' : 'A gift') + ' from ' + (x.fr || 'someone close'), x.link ? 'https://www.aurasense.app/gift#' + x.link : ''); }), I.length ? many(I.length, 'light', 'lights') + ', sent and received.' : '', 'Lights still on their way back to a gift you sent won’t be able to land here.');
  var Z = m.as_vesica ? Object.keys(m.as_vesica.d).length : 0; put('vesica', 'Your Daily Vesica', [], Z ? 'You’ve sensed ' + many(Z, 'symbol', 'symbols') + '. Only this ' + PHONE + ' remembers what you chose.' : '');
  var A = [['handle', 'The name you go by'], ['realname', 'Your real name'], ['address', 'Your street'], ['homeCity', 'Your home town'], ['mood', 'Your weather that day'], ['spiritual', 'Beyond the seen'], ['personality', 'Your nature'], ['sensory', 'How you sense'], ['interests', 'What draws you']].filter(function (x) { return p[x[0]]; });
  put('about', 'About you', A.map(function (x) { return bit('', x[1], Array.isArray(p[x[0]]) ? p[x[0]].join(', ') : p[x[0]]); }), A.length ? 'What you said when you made your aura.' : '');
  var B = m.as_homes || []; put('homes', 'Homes you’re looking at', B.slice().reverse().map(function (x) { return bit(day(x.at), x.n || 'A home without a name', x.r || ''); }), B.length ? many(B.length, 'home', 'homes') + ', from Sense Before You Sign.' : '');
  var N = (m.as_heard || []).length; put('notes', 'Your notes to us', [], N ? many(N, 'note', 'notes') + '. Their answers are at aurasense.app/tell-us.' : '', 'You won’t be able to read their answers here any more.');
  var Q1 = m.as_usual; put('usual', 'The weekly question', [], Q1 ? (Q1.off ? 'You asked not to be asked “Is it as usual there today?”' : Q1.t ? 'Last asked on ' + day(Q1.t) + '.' : 'Not asked about ' + many(Q1.not.length, 'place', 'places') + ' where you said you aren’t.') : '', 'It may be asked again.');
  var E = (m.as_seen || []).length; put('seen', 'Lights you’ve been shown', [], E ? many(E, 'light', 'lights') + ' that other people left. Only this ' + PHONE + ' remembers which, so that a light of yours says “before seeing any other light near here” only when that’s true.' : '', 'A light you leave later could say that it came first when it didn’t.');
  var U = (m.as_unseen || []).length; put('unseen', 'Lights you chose not to see', [], U ? many(U, 'light', 'lights') + ' hidden on this ' + PHONE + ' only.' : '', 'You may see them on the map again.');
  return G;
}
var OF = { homes: ['as_homes'], path: ['as_living_path'], choices: ['as_tj_mine'], corners: ['as_corners'], shifts: ['AS_SHIFTS'], gifts: ['as_gifts'], vesica: ['as_vesica'], notes: ['as_heard'], usual: ['as_usual'], seen: ['as_seen'], unseen: ['as_unseen'], mirror: ['as_gl_kept', 'as_mr_held', 'as_mirror_thread', 'as_reminding'] };
var IN = { stories: ['stories'], well: ['well'], mirror: ['mirror'], readings: ['soul', 'soulAt'], weave: ['syncs'], openings: ['ops'], given: ['given'] };
var OFME = { about: ['handle', 'realname', 'address', 'homeCity', 'mood', 'spiritual', 'personality', 'sensory', 'interests'], readings: ['qzDone', 'qzColors', 'qzMeta', 'questCount'] };
function forget(id) {
  (OF[id] || []).forEach(function (k) { K.write(k, null); });
  if (IN[id] || OFME[id]) { var h = K.read(HERE); if (h) { (IN[id] || []).forEach(function (k) { delete h[k]; }); if (h.prof) (OFME[id] || []).forEach(function (k) { delete h.prof[k]; }); putHere(h); } }
}
function putHere(h) { h.at = Math.max(Date.now(), (h.at || 0) + 1); return K.write(HERE, K.here(h)); }   /* a new time, so an open map sees it has changed */

/* ── has anything changed since the last copy? ── */
function mark(m) { var c = {}; Object.keys(m).sort().forEach(function (k) { c[k] = m[k]; }); if (c[HERE]) { c[HERE] = Object.assign({}, c[HERE]); delete c[HERE].at; delete c[HERE].uid; } var s = JSON.stringify(c), h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length; }
function last() { try { var o = JSON.parse(localStorage.getItem(LAST) || 'null'); return o && +o.t ? { t: +o.t, h: String(o.h) } : null; } catch (e) { return null; } }

/* ── the page ── */
function sure(b, words, go) { var was = b.textContent, t = 0, armed = false; b.addEventListener('click', function () { if (armed) { clearTimeout(t); go(); return; } armed = true; var lab = b.getAttribute('aria-label'); b.removeAttribute('aria-label'); b.textContent = words; b.classList.add('sure'); t = setTimeout(function () { armed = false; b.textContent = was; if (lab) b.setAttribute('aria-label', lab); b.classList.remove('sure'); }, 7000); }); return b; }
function draw() {
  var m = gather(), G = groups(m), L = $('list'), A = aside(); clear(L);
  on($('none'), !G.length && !A.length); on($('let'), G.length || A.length); $('copyGo').disabled = !G.length;
  $('copyWhat').textContent = G.length ? 'One small file, in plain words, with everything below. You can open it and read it without Aurasense.' : 'There’s nothing to copy yet.';
  G.forEach(function (g) {
    var c = make('div', 'card thing'); add(c, make('h3', '', g.title), make('p', 'meta', g.say));
    var row = make('div', 'two'), box = make('div', 'inside off'), rd = null;
    if (g.bits.length) { rd = button('text', 'Read', function () { var open = box.classList.contains('off');
        if (open && !box.firstChild) g.bits.forEach(function (b) { var x = make('div', 'bit'); add(x, b.when ? make('p', 'meta', b.when) : null, b.ask ? make('p', 'ask', b.ask) : null, b.text ? make('p', '', b.text) : null); box.appendChild(x); });
        on(box, open); rd.textContent = open ? 'Close' : 'Read'; rd.setAttribute('aria-expanded', String(open)); }); rd.setAttribute('aria-expanded', 'false'); rd.setAttribute('aria-label', 'Read ' + g.title); add(row, rd); }
    var f = button('text let', 'Forget', function () { var w = c.querySelector('.note'); if (w) on(w, true); }); f.setAttribute('aria-label', 'Forget ' + g.title);
    add(row, sure(f, 'Yes, forget it for good', function () { forget(g.id); draw(); })); add(c, row); if (g.warn) add(c, make('p', 'note off', g.warn)); add(c, box); add(L, c); });
  A.forEach(function (k) { var c = make('div', 'card thing'); add(c, make('h3', '', 'Kept for a light that’s signed out here'), make('p', 'meta', 'They come back when that light signs in again on this ' + PHONE + '.')); add(c, sure(button('text let', 'Forget', function () {}), 'Yes, forget it for good', function () { try { localStorage.removeItem(k); } catch (e) {} draw(); })); add(L, c); });
  var l = last(); $('copySay').textContent = !G.length ? '' : !l ? '' : l.h === mark(m) ? 'Your last copy was on ' + day(l.t) + '. Nothing has changed since.' : 'Your last copy was on ' + day(l.t) + '. Something here is newer.';
  on($('home'), APPLE && !APP); on($('whyApple'), APPLE && !APP); on($('whyOther'), !APPLE || APP);
}

/* ── the copy: a page of its own, readable anywhere, with the same things inside it for bringing back ── */
function safe(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function page(m, now) {
  var H = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">\n<title>My Aurasense, ' + safe(day(now, true)) + '</title>\n<style>body{margin:0;background:#fbf4ee;color:#2e2230;font:18px/1.6 Georgia,"Times New Roman",serif}main{max-width:36rem;margin:0 auto;padding:36px 22px 80px}h1{font-weight:400;font-size:36px;line-height:1.15;margin:0 0 10px}h2{font-weight:400;font-size:26px;margin:44px 0 6px}p{margin:0 0 10px;white-space:pre-wrap;overflow-wrap:anywhere}.w{color:#6d586a;font-size:16px;margin:18px 0 2px}.a{font-style:italic;color:#5b4660}a{color:#6b3f6f;overflow-wrap:anywhere}.s{color:#6d586a}@media print{body{background:#fff}}</style>\n</head>\n<body>\n<main>\n<h1>My Aurasense</h1>\n';
  H += '<p class="s">Copied on ' + safe(day(now)) + '. All of this was kept on my own ' + PHONE + '. Aurasense never received it.</p>\n<p class="s">To bring it back: open www.aurasense.app/keep and press “Choose my copy”.</p>\n';
  groups(m).forEach(function (g) { H += '<h2>' + safe(g.title) + '</h2>\n<p class="s">' + safe(g.say) + '</p>\n'; g.bits.forEach(function (b) { if (b.when) H += '<p class="w">' + safe(b.when) + '</p>\n'; if (b.ask) H += '<p class="a">' + safe(b.ask) + '</p>\n'; if (b.text) H += '<p>' + safe(b.text) + '</p>\n'; if (b.link) H += '<p><a href="' + safe(b.link) + '" rel="noreferrer">Open it again</a></p>\n'; }); });
  return H + '<script type="application/json" id="aurasense-copy">' + JSON.stringify({ aurasense: 'copy', v: 1, at: new Date(now).toISOString(), things: m }).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + '<\/script>\n</main>\n</body>\n</html>\n';
}
function keep() {
  var m = gather(), now = Date.now(), name = 'My Aurasense ' + day(now, true) + '.html', text = page(m, now), say = $('copySay'), h = mark(m), f = null;
  function kept(words) { try { localStorage.setItem(LAST, JSON.stringify({ t: now, h: h })); } catch (e) {} say.textContent = words; }
  try { f = new File([text], name, { type: 'text/html' }); } catch (e) { f = null; }
  if (f && navigator.canShare && navigator.share && navigator.canShare({ files: [f] }) && /iPhone|iPad|iPod|Android/i.test(UA) || (f && APPLE && navigator.canShare && navigator.canShare({ files: [f] }))) {
    say.textContent = APPLE ? 'Choose “Save to Files”.' : 'Choose where to keep it.';
    navigator.share({ files: [f], title: 'My Aurasense' }).then(function () { kept(APPLE ? 'If you chose “Save to Files”, it’s safe there now. It’s called “' + name.replace(/\.html$/, '') + '”.' : 'It’s kept wherever you chose. It’s called “' + name.replace(/\.html$/, '') + '”.'); },
      function (e) { if (e && e.name === 'AbortError') say.textContent = 'Nothing was kept that time. Press “Keep a copy” whenever you like.'; else save(); });
    return;
  }
  save();
  function save() { try { var u = URL.createObjectURL(new Blob([text], { type: 'text/html' })), a = make('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); kept('It’s in your downloads now. It’s called “' + name.replace(/\.html$/, '') + '”.'); } catch (e) { say.textContent = 'This browser wouldn’t save a file. Please try from Safari or Chrome.'; } }
}

/* ── bringing it back ── */
function readCopy(text) {
  var m = /<script type="application\/json" id="aurasense-copy">([\s\S]*?)<\/script>/.exec(text), o = null; if (!m) return null;
  try { o = JSON.parse(m[1]); } catch (e) { return null; } if (!o || o.aurasense !== 'copy' || o.v !== 1 || !o.things || typeof o.things !== 'object') return null;
  var out = {}; KEYS.forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(o.things, k)) return; var v = null; try { v = K.KEYS[k].clean(o.things[k]); } catch (e) { v = null; } if (v != null) out[k] = v; });
  return { at: Date.parse(o.at) || 0, things: out };
}
function bring(c) {
  var no = 0; KEYS.forEach(function (k) {
    var v = c.things[k]; if (v == null) return;
    if (k === 'aurasense_sid') { var s = K.read(k); if (!s) { if (!K.write(k, v)) no++; } else if (s !== v) { var a = K.read('as_sids') || []; if (a.indexOf(v) < 0) { a.push(v); if (!K.write('as_sids', a)) no++; } } return; }   /* lights left with an earlier number are still one's own */
    var was = K.read(k), both = was == null ? v : K.KEYS[k].join(was, v); if (k === HERE) { if (!putHere(both)) no++; } else if (!K.write(k, both)) no++; });
  return no;
}
function picked(file) {
  var box = $('found'); clear(box); if (!file) return;
  if (file.size > MAXFILE) { add(box, make('p', '', 'That file is too large to be an Aurasense copy.')); return; }
  var r = new FileReader(); r.onerror = function () { add(box, make('p', '', 'That file couldn’t be read. Please try once more.')); };
  r.onload = function () {
    var c = readCopy(String(r.result || '')); clear(box);
    if (!c || !Object.keys(c.things).length) { add(box, make('p', '', 'That doesn’t look like an Aurasense copy. Its name begins with “My Aurasense”.')); return; }
    var card = make('div', 'card found'), g = groups(c.things); add(card, make('p', 'rest', 'This is your copy' + (c.at ? ' from ' + day(c.at) : '') + '.'), make('p', '', g.length ? 'It holds: ' + g.map(function (x) { return x.title.replace(/^Your /, '').replace(/^./, function (z) { return z.toLowerCase(); }); }).join(', ') + '.' : ''));
    add(card, button('btn go', 'Bring it back', function () { var no = bring(c); clear(box); var d = make('div', 'card found'); add(d, make('p', 'rest', no ? 'Most of it is back.' : 'It’s all here again.'), make('p', '', no ? 'This ' + PHONE + ' had no room for some of it. Your copy still has everything.' : 'Whatever was already here has stayed. Open Aurasense, and it will be where you left it.')); var a = make('a', 'btn alt', 'Open Aurasense'); a.href = '/m'; add(d, a); add(box, d); draw(); }), button('text', 'Not now', function () { clear(box); }));
    add(box, card); };
  r.readAsText(file);
}

document.querySelectorAll('.dev').forEach(function (e) { e.textContent = PHONE; }); document.title = 'What this ' + PHONE + ' keeps · Aurasense'; $('whyT').textContent = 'Why a ' + PHONE + ' can forget';
$('copyGo').addEventListener('click', keep); $('pick').addEventListener('click', function () { $('file').click(); });
$('file').addEventListener('change', function () { picked(this.files && this.files[0]); this.value = ''; });
sure($('forgetAll'), 'Yes, forget it all for good', function () { KEYS.forEach(function (k) { K.write(k, null); }); aside().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); [LAST, 'as_rg_draft', 'as_rest_told', 'aurasense_gate_q'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); draw(); $('forgetAll').textContent = 'Forget everything here'; $('forgetAll').classList.remove('sure'); window.scrollTo(0, 0); });
window.addEventListener('storage', draw); document.addEventListener('visibilitychange', function () { if (!document.hidden) draw(); }); window.addEventListener('pageshow', draw);
draw();
})();
