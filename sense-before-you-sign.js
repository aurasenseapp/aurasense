/* SENSE BEFORE YOU SIGN, IN YOUR HAND · Build 278 · 24 December 2026 · the founder with Claude
   The checklist itself is written in the page, so it can be read, printed and found without this file.
   This adds what a hand needs at a viewing: fine or a worry, a note, two quiet minutes, a score for each visit, and homes side by side.
   · It talks to nobody. The page's own rules forbid it (connect-src 'none').
   · What is kept, and how it is checked when it is read back, is decided in kept.js. It can be seen and let go at /keep.
   · Every word someone writes is placed as plain text, never as part of the page. */
(function () {
'use strict';
var K = window.AS_KEPT, KEY = 'as_homes', MOST = 12;
if (!K || !K.KEYS[KEY]) return;
var $ = function (id) { return document.getElementById(id); }, all = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
function make(tag, cls, words) { var e = document.createElement(tag); if (cls) e.className = cls; if (words != null) e.textContent = String(words); return e; }
function btn(cls, words, say, go) { var b = make('button', cls, words); b.type = 'button'; if (say) b.setAttribute('aria-label', say); b.addEventListener('click', go); return b; }
function press(b, yes) { b.setAttribute('aria-pressed', yes ? 'true' : 'false'); }
document.documentElement.classList.add('on');

var SENSES = [['snd', 'Sound'], ['lgt', 'Light at night'], ['air', 'Air and smell'], ['vib', 'Vibration'], ['bod', 'How my body felt']];
var HEARD = ['Almost nothing', 'Traffic', 'Voices', 'Footsteps', 'Music or TV', 'A hum', 'Wind or trees', 'Birds', 'Something I can’t name yet'];
var rows = all('.its li').map(function (li) { return { li: li, id: li.dataset.i, say: li.querySelector('.w').textContent }; });
var home, visit = '1', later = 0, canKeep = true;

/* ── the homes ── */
function blank() { return { id: 'h' + Math.random().toString(36).slice(2, 12).padEnd(8, '0'), at: Date.now(), n: '', m: {}, t: {}, s: {} }; }
function stored() { return K.read(KEY) || []; }
function has(h) { return !!K.KEYS[KEY].clean([h]); }
function save() {
  clearTimeout(later); later = 0;
  var L = stored().filter(function (x) { return x.id !== home.id; });
  if (has(home)) { home.at = Date.now(); home.r = readBack(home).slice(1).join('\n'); L.push(home); }
  canKeep = K.write(KEY, L.length ? K.KEYS[KEY].clean(L) : null);
  show();
}
function soon() { clearTimeout(later); later = setTimeout(save, 350); }
function open(h) { if (tick) hush(false); home = h; visit = '1'; said(''); fill(); show(); }
addEventListener('pagehide', function () { if (later) save(); });
document.addEventListener('visibilitychange', function () { if (document.hidden && later) save(); });

/* ── reading it back ── */
function whole(s) { return s && SENSES.every(function (x) { return s[x[0]]; }); }
function sum(s) { return SENSES.reduce(function (n, x) { return n + (s[x[0]] || 0); }, 0); }
function worst(h) { var a = ['1', '2', '3'].filter(function (v) { return whole(h.s[v]); }).map(function (v) { return sum(h.s[v]); }); return a.length ? Math.min.apply(null, a) : 0; }
function many(n, one, more) { return n + ' ' + (n === 1 ? one : more); }
function count(h, letter, mark) { return Object.keys(h.m).filter(function (k) { return k.charAt(0) === letter && h.m[k] === mark; }).length; }
function readBack(h) {
  var L = [h.n || 'A home without a name'], line = function (r) { return '- ' + r.say + (h.t[r.id] ? (/[?”.]$/.test(r.say) ? ' ' : ': ') + h.t[r.id] : ''); };
  ['1', '2', '3'].forEach(function (v) { var s = h.s[v]; if (!s) return; L.push('Visit ' + v + ': ' + SENSES.filter(function (x) { return s[x[0]]; }).map(function (x) { return x[1].toLowerCase() + ' ' + s[x[0]]; }).join(', ') + (whole(s) ? '. ' + sum(s) + ' of 25.' : '.')); });
  if (h.h) L.push('In two quiet minutes I heard: ' + h.h.join(', ').toLowerCase().replace(/\bi can/, 'I can').replace(/\btv\b/, 'TV') + '.');
  var w = rows.filter(function (r) { return h.m[r.id] === 2; }), n = rows.filter(function (r) { return h.m[r.id] !== 2 && h.t[r.id]; }), f = rows.filter(function (r) { return h.m[r.id] === 1; }).length;
  if (w.length) L.push('', 'Worries', w.map(line).join('\n'));
  if (n.length) L.push('', 'What I was told, or noticed', n.map(line).join('\n'));
  if (h.t.v2) L.push('', 'Visit 2: ' + h.t.v2); if (h.t.v3) L.push('', 'Visit 3: ' + h.t.v3);
  if (h.t.d1) L.push('', 'Deal-breakers: ' + h.t.d1); if (h.t.d2) L.push('', 'What I loved: ' + h.t.d2);
  if (f) L.push('', many(f, 'thing was', 'things were') + ' fine.');
  if (h.a) L.push('', 'My answer: ' + { yes: 'yes', maybe: 'maybe, after one more visit', no: 'no' }[h.a] + '.');
  return L;
}

/* ── the marks, the notes ── */
rows.forEach(function (r) {
  var ask = r.id.charAt(0) === 'c', ch = make('span', 'ch');
  r.ok = btn('ok', '✓', 'Fine: ' + r.say, function () { mark(r, 1); }); r.no = btn('no', '!', 'A worry: ' + r.say, function () { mark(r, 2); });
  r.nt = make('input', 'nt'); r.nt.type = 'text'; r.nt.maxLength = 600; r.nt.autocomplete = 'off'; r.nt.placeholder = ask ? 'What did they say?' : 'What did you notice?'; r.nt.setAttribute('aria-label', r.nt.placeholder + ' ' + r.say); r.nt.hidden = true;
  r.nt.addEventListener('input', function () { word(r.id, r.nt.value); });
  r.ask = ask; ch.appendChild(r.ok); ch.appendChild(r.no); r.li.appendChild(ch); r.li.appendChild(r.nt);
});
function mark(r, v) { if (home.m[r.id] === v) delete home.m[r.id]; else home.m[r.id] = v; row(r); save(); }
function row(r) { var v = home.m[r.id]; press(r.ok, v === 1); press(r.no, v === 2); r.nt.hidden = !(v === 2 || (r.ask && v) || home.t[r.id]); if (r.nt.value !== (home.t[r.id] || '')) r.nt.value = home.t[r.id] || ''; }
function word(k, v) { if (v.trim()) home.t[k] = v; else delete home.t[k]; soon(); }
all('textarea[data-t]').forEach(function (t) { t.addEventListener('input', function () { word(t.dataset.t, t.value); }); });
$('hname').addEventListener('input', function () { home.n = this.value; soon(); });

/* ── two quiet minutes ── */
var LONG = 120, end = 0, tick = 0, box = $('listen'), ring = $('ring'), say = $('lsay'), go = $('lgo'), WORDS = say.textContent;
box.hidden = false; say.setAttribute('aria-live', 'polite');
HEARD.forEach(function (w) { $('heard').querySelector('.chips').appendChild(btn('', w, '', function () { var a = home.h || [], i = a.indexOf(w); if (i < 0) a = a.concat(w); else a = a.filter(function (x) { return x !== w; }); if (a.length) home.h = a; else delete home.h; ears(); save(); })); });
function ears() { all('.chips button', box).forEach(function (b) { press(b, (home.h || []).indexOf(b.textContent) >= 0); }); if (home.h) $('heard').hidden = false; }
function beat() { var ms = Math.max(0, end - Date.now()), s = Math.ceil(ms / 1000); ring.style.setProperty('--p', String(100 - ms / LONG / 10)); $('left').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (!ms) hush(true); }
function hush(full) { clearInterval(tick); tick = 0; box.classList.remove('going'); go.textContent = 'Listen again'; say.textContent = full ? 'That was two minutes. Breathe out.' : 'That’s fine. Even a little listening counts.'; $('heard').hidden = false; }
go.addEventListener('click', function () { if (tick) return hush(false); end = Date.now() + LONG * 1000; box.classList.add('going'); $('heard').hidden = true; go.textContent = 'Stop'; say.textContent = 'Just listen. Near sounds, then far ones.'; tick = setInterval(beat, 250); beat(); });

/* ── the scores ── */
var marks = all('.sc li').map(function (li) {
  var k = li.dataset.s, n = li.querySelector('.sn').textContent, e = li.querySelectorAll('.ends span'), d = make('span', 'dots'), b = [];
  d.setAttribute('role', 'group'); d.setAttribute('aria-label', n);
  for (var i = 1; i <= 5; i++) (function (i) { b.push(btn('', i, n + ', ' + i + ' of 5' + (i === 1 ? ', ' + e[0].textContent.slice(2) : i === 5 ? ', ' + e[1].textContent.slice(2) : ''), function () { var s = home.s[visit] || {}; if (s[k] === i) delete s[k]; else s[k] = i; if (Object.keys(s).length) home.s[visit] = s; else delete home.s[visit]; score(); save(); })); d.appendChild(b[i - 1]); })(i);
  li.insertBefore(d, li.querySelector('.ends')); return { k: k, b: b };
});
all('[data-v]').forEach(function (b) { b.addEventListener('click', function () { visit = b.dataset.v; score(); }); });
all('[data-a]').forEach(function (b) { b.addEventListener('click', function () { if (home.a === b.dataset.a) delete home.a; else home.a = b.dataset.a; answer(); save(); }); });
function answer() { all('[data-a]').forEach(function (b) { press(b, home.a === b.dataset.a); }); }
function score() {
  var s = home.s[visit] || {}, n = Object.keys(s).length, t = '';
  all('[data-v]').forEach(function (b) { press(b, b.dataset.v === visit); }); marks.forEach(function (m) { m.b.forEach(function (b, i) { press(b, s[m.k] === i + 1); }); });
  if (whole(s)) { var low = Math.min.apply(null, SENSES.map(function (x) { return s[x[0]]; })), at = SENSES.filter(function (x) { return s[x[0]] === low; }).map(function (x) { return x[1].toLowerCase(); }); t = 'Visit ' + visit + ': ' + sum(s) + ' of 25.' + (low < 4 ? ' Lowest: ' + (at.length > 2 ? at.length + ' senses' : at.join(' and ')) + ', ' + low + ' of 5.' : ''); }
  else if (n) t = many(5 - n, 'sense', 'senses') + ' to go for visit ' + visit + '.';
  $('tot').textContent = t;
}

/* ── putting it on the page ── */
function fill() { $('hname').value = home.n; rows.forEach(row); all('textarea[data-t]').forEach(function (t) { t.value = home.t[t.dataset.t] || ''; }); $('heard').hidden = true; ears(); score(); answer(); }
function tell(id, letter) { var f = count(home, letter, 1), w = count(home, letter, 2); $(id + '-n').textContent = [f ? f + ' fine' : '', w ? many(w, 'worry', 'worries') : ''].filter(Boolean).join(', '); }
function show() {
  var L = stored(), H = $('homes'), here = L.some(function (x) { return x.id === home.id; }), chips = here ? L.slice() : L.concat([home]);
  chips.sort(function (a, b) { return a.id === b.id ? 0 : first(a.id) - first(b.id); });
  while (H.firstChild) H.removeChild(H.firstChild);
  if (chips.length > 1 || here) {
    chips.forEach(function (h) { var b = btn('', (h.id === home.id ? home.n : h.n) || 'No name yet', '', function () { if (h.id !== home.id) { if (later) save(); open(stored().filter(function (x) { return x.id === h.id; })[0] || h); } }); press(b, h.id === home.id); H.appendChild(b); });
    if (here && L.length < MOST) H.appendChild(btn('', '+ Another home', '', function () { if (later) save(); open(blank()); $('hname').focus(); }));
  }
  tell('s1', 'a'); tell('s2', 'b'); tell('s3', 'c'); var w = worst(home); $('s4-n').textContent = w ? w + ' of 25' : Object.keys(home.s).length ? 'Begun' : '';
  var text = readBack(home); $('back').hidden = !has(home) || text.length < 2; $('btext').textContent = text.join('\n');
  side(L); if (!canKeep) $('kept').textContent = 'This browser can’t keep your notes once you close the page. Copy them before you go. Nothing is sent to anyone.';
}
var order = {}, turn = 0; function first(id) { if (!(id in order)) order[id] = turn++; return order[id]; }
function side(L) {
  var a = L.filter(worst).map(function (h) { return { n: h.n || 'No name yet', w: worst(h), c: count(h, 'a', 2) + count(h, 'b', 2) + count(h, 'c', 2) }; }).sort(function (x, y) { return y.w - x.w; }), T = $('cmpt');
  $('cmp').hidden = a.length < 2; while (T.firstChild) T.removeChild(T.firstChild); if (a.length < 2) return;
  var t = make('table'), h = make('tr'); ['Home', 'Worst visit', 'Worries'].forEach(function (x, i) { var c = make('th', i ? 'n' : '', x); c.scope = 'col'; h.appendChild(c); }); t.appendChild(h);
  a.forEach(function (x) { var r = make('tr'); r.appendChild(make('td', '', x.n)); r.appendChild(make('td', 'n', x.w + ' of 25')); r.appendChild(make('td', 'n', x.c)); t.appendChild(r); }); T.appendChild(t);
}

/* ── taking it with you, or letting it go ── */
function said(t) { $('said').textContent = t; }
$('copy').addEventListener('click', function () {
  var t = $('btext').textContent, old = function () { var a = make('textarea'); a.value = t; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); said(ok ? 'Copied. You can paste it into a message or your notes.' : 'It couldn’t be copied here. Press and hold the words instead.'); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { said('Copied. You can paste it into a message or your notes.'); }, old); else old();
});
if (navigator.share) { $('send').hidden = false; $('send').addEventListener('click', function () { navigator.share({ title: 'Sense Before You Sign', text: $('btext').textContent }).catch(function () {}); }); }
$('print').addEventListener('click', function () { print(); });
var sure = 0; $('gone').addEventListener('click', function () {
  var b = this; if (!sure) { b.textContent = 'Touch again to let it go'; sure = setTimeout(function () { sure = 0; b.textContent = 'Let this home go'; }, 5000); return; }
  clearTimeout(sure); sure = 0; b.textContent = 'Let this home go'; clearTimeout(later); later = 0;
  var L = stored().filter(function (x) { return x.id !== home.id; }); K.write(KEY, L.length ? L : null); open(L.length ? L[L.length - 1] : blank()); said('It’s gone.');
});

stored().slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (h) { first(h.id); });
var L0 = stored().sort(function (a, b) { return b.at - a.at; }); open(L0[0] || blank());
})();
