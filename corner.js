/* SEE AROUND ANY CORNER · the page · Build 297 · 31 December 2026 · the founder with Claude
   · It talks to nobody: the page itself forbids it (connect-src 'none'). While someone is looking, their words are in this tab only
     (sessionStorage, because a phone often loads a page again). "Keep it on this device" puts them where kept.js says they may be.
   · What unfolded is written into the person's own Conscious Trajectories (as_tj_mine), the same place the living map reads.
   · It says nothing about what will happen. It asks, and it offers the ones that people most often forget, one at a time. */
(function () {
'use strict';
var K = window.AS_KEPT && window.AS_KEPT.KEYS.as_corners ? window.AS_KEPT : null, D = document, $ = function (id) { return D.getElementById(id); }, STAGE = $('stage'), RING = $('ring'), NOW = 'as_corner_now', MANY = 7, busy = false;
var STEPS = ['start', 'touch', 'asked', 'closed', 'better', 'seen'];
var TRY = ['A shop puts its freezers online', 'We’re moving house', 'I’m about to send a hard message'];
var PICK = ['Me', 'My family', 'Neighbours', 'People I’ll never meet', 'Animals, trees, a river', 'An AI'];
/* who people most often forget: how the question says it, and the name its light is given */
var MISS = [['whoever cleans up afterwards', 'Whoever cleans up'], ['a stranger who finds the key', 'A stranger with the key'], ['someone who finds it hard to say no', 'Someone who can’t say no'],
  ['the person who’d have to mend it', 'Whoever mends it'], ['someone who likes it as it is', 'Someone who likes it now'], ['whoever comes after you', 'Whoever comes after'], ['a child who copies what you do', 'A child who’s watching'],
  ['whoever is asleep next door', 'Someone asleep next door'], ['the person who’d be blamed', 'Whoever gets blamed'], ['an animal that lives there', 'An animal that lives there'], ['an AI that’s told to do it', 'An AI told to do it'], ['you, on a bad day', 'Me, on a bad day']];
/* they can't be asked, so somebody has to speak for them */
var MUTE = ['People I’ll never meet', 'Animals, trees, a river', 'An animal that lives there', 'Whoever comes after', 'A stranger with the key'];
/* how the page says a name back to the person: "Me" becomes "yourself" */
var YOU = { 'Me': 'yourself', 'My family': 'your family', 'Neighbours': 'your neighbours', 'People I’ll never meet': 'people you’ll never meet', 'Animals, trees, a river': 'animals, trees or a river', 'An AI': 'the AI', 'Me, on a bad day': 'yourself, on a bad day', 'An AI told to do it': 'the AI that’s told to do it' };
/* if the first is already there, the second isn't asked about */
var SAME = { 'An AI told to do it': 'An AI', 'An animal that lives there': 'Animals, trees, a river' };
var WAYS = { yes: ['Yes, easily', 'Then you can begin small, and learn from it.'], some: ['Only by some people', 'Find out who holds the switch before it begins. If it isn’t the people it touches, that’s the warning sign.'],
  no: ['Not once it begins', 'Then the smallest possible first step is worth the most.'], unknown: ['I don’t know', 'That’s an honest answer. Who would know? Ask them before it begins.'] };

/* the site's one list of heavy words, letter for letter the same as the Mirror's and the Open Hand's (checked by check_corner.py) */
var HEAVY = /\b(?:kill(?:ing)? my ?self|kms|unalive\w*|suicid\w*|end(?:ing)? (?:my (?:own )?life|it all)|(?:want(?:ing)?|wanna|going|ready|need) to end it(?: all| now| tonight| today)?(?!\s*(?:with|on|before|after|between|for|by|at|in|amicably|properly|early|there|here|so|because|but)\b)|take my (?:own )?life|(?:want(?:ing)?|wanna) (?:to )?die|(?:don'?t|do not|dont) want to (?:live|be here|be alive|exist|wake up(?=\s*(?:again|anymore|any more|tomorrow|ever|[.!?…]|$)))|wish (?:i|i'd) (?:was|were|had been) dead|wish i'?d never been born|hurt(?:ing)? my ?self|harm(?:ing)? my ?self|self[- ]?harm\w*|no reason to (?:live|go on)|better off (?:dead|without me))\b/i;   /* one list for all of Aurasense, copied from gift.js; noticed on this device only */

var S = fresh(), off = Math.floor(Math.random() * MISS.length);
function fresh() { return { plan: '', who: [], closed: '', better: '', unfolded: '', next: '', at: 0, tj: 0, step: 'start', no: [] }; }
function el(tag, cls, text) { var n = D.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
function chip(text, on, go) { var b = el('button', 'chip', text); b.type = 'button'; if (on != null) b.setAttribute('aria-pressed', String(!!on)); b.addEventListener('click', go); return b; }
function hold() { try { sessionStorage.setItem(NOW, JSON.stringify(S)); } catch (e) {} }
function find(n) { for (var i = 0; i < S.who.length; i++) if (S.who[i].n.toLowerCase() === n.toLowerCase()) return i; return -1; }
function you(w) { var k = MISS.filter(function (m) { return m[1] === w.n; })[0]; return YOU[w.n] || (k ? k[0] : w.n); }
function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function day(t) { try { return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
function heavy(box) { var yes = HEAVY.test(String(box.value || '').replace(/[‘’ʼ]/g, "'")); if (yes) box.parentNode.insertBefore($('care'), box.nextSibling); $('care').hidden = !yes; if (box.id === 'plan') $('begin').hidden = yes; return yes; }

/* ── one thing at a time: it falls into the cloud, and the next comes out of it ── */
function go(step, still) {
  if (busy) return; S.step = step; hold();
  function swap() { STEPS.forEach(function (s) { $('s-' + s).hidden = s !== step; }); $('care').hidden = true; D.querySelectorAll('.plan').forEach(function (p) { p.textContent = S.plan; }); DRAW[step](); }
  function top() { scrollTo(0, step === 'start' ? 0 : Math.max(0, STAGE.offsetTop - 4)); try { $('h-' + step).focus({ preventScroll: true }); } catch (e) {} }
  if (still) { swap(); return; }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { swap(); top(); return; }
  busy = true; STAGE.classList.add('into');
  setTimeout(function () { swap(); top(); STAGE.classList.add('from'); STAGE.classList.remove('into'); void STAGE.offsetWidth; STAGE.classList.remove('from'); busy = false; }, 370);
}

/* ── the lights around the plan ── */
function places(n) { var a = [], first = n === 2 ? Math.PI : -Math.PI / 2 + (n === 4 || n === 6 ? Math.PI / n : 0); for (var i = 0; i < n; i++) a.push(first + i * 2 * Math.PI / n); return a; }
function look(b, line, w, mode) {
  b.className = 'who' + (b.dataset.up ? ' up' : '') + (w.un ? ' un' : '') + (w.lit && mode !== 'ask' ? ' lit' : ''); line.setAttribute('class', w.lit && mode !== 'ask' ? 'lit' : w.un ? 'un' : '');
  b.querySelector('b').textContent = w.un ? 'not asked' : '';
  if (mode === 'ask') { b.setAttribute('aria-pressed', String(!!w.un)); b.setAttribute('aria-label', w.n + (w.un ? ', not asked' : ', asked')); }
  if (mode === 'lit') { b.setAttribute('aria-pressed', String(!!w.lit)); b.setAttribute('aria-label', w.n + (w.un ? ', not asked' : '') + (w.lit ? ', better off' : ', not better off yet')); }
}
function ring(step, mode, then) {
  var svg = RING.querySelector('svg'), small = mode === 'small', A = places(S.who.length), had = [].map.call(RING.querySelectorAll('.who'), function (x) { return x.dataset.n; });
  $('s-' + step).querySelector('.slot').appendChild(RING); RING.hidden = false; RING.className = 'ring' + (small ? ' small' : '') + (small || mode === 'show' ? ' still' : '');
  RING.setAttribute('aria-hidden', String(small)); RING.setAttribute('aria-label', 'The plan, with a light for everyone it touches');
  [].slice.call(RING.querySelectorAll('.who')).forEach(function (x) { RING.removeChild(x); }); svg.textContent = '';
  S.who.forEach(function (w, i) {
    var x = 50 + (small ? 40 : 37) * Math.cos(A[i]), mid = small ? 50 : 51.5, y = mid + (small ? 33 : 29.5) * Math.sin(A[i]), up = !small && Math.sin(A[i]) < -.2, tap = mode === 'ask' || mode === 'lit';      /* names stand outside the circle, so no line runs through one */
    var line = D.createElementNS('http://www.w3.org/2000/svg', 'line'), b = el(tap ? 'button' : 'div', 'who'); line.setAttribute('x1', 50); line.setAttribute('y1', mid); line.setAttribute('x2', x.toFixed(2)); line.setAttribute('y2', y.toFixed(2)); svg.appendChild(line);
    b.dataset.n = w.n; b.style.left = x.toFixed(2) + '%'; b.style[up ? 'bottom' : 'top'] = (up ? 100 - y : y).toFixed(2) + '%'; b.dataset.up = up ? '1' : ''; b.appendChild(el('i')); b.appendChild(el('span', '', w.n)); b.appendChild(el('b')); look(b, line, w, mode);
    if (small && had.indexOf(w.n) < 0) b.classList.add('new');
    if (tap) { b.type = 'button'; b.addEventListener('click', function () { var k = mode === 'ask' ? 'un' : 'lit'; w[k] = w[k] ? 0 : 1; look(b, line, w, mode); hold(); then(); }); }
    RING.appendChild(b);
  });
}

/* ── each step ── */
var DRAW = {
  start: function () {
    $('plan').value = S.plan; heavy($('plan')); $('first').textContent = ''; $('tries').textContent = '';
    TRY.forEach(function (t) { $('tries').appendChild(chip(t, null, function () { begin(t); })); });
    var had = (K && K.read('as_corners')) || []; $('list').textContent = ''; $('earlier').hidden = !had.length;
    had.forEach(function (c) { var li = el('li'), b = chip(c.plan, null, function () { S = fresh(); ['plan', 'who', 'closed', 'better', 'unfolded', 'next', 'at', 'tj'].forEach(function (k) { if (c[k]) S[k] = c[k]; }); go('seen'); });
      b.appendChild(el('small', '', day(c.at) + (c.unfolded ? ' · you said what unfolded' : ' · has it happened yet?'))); li.appendChild(b); $('list').appendChild(li); });
  },
  touch: function () { $('enough').textContent = ''; $('other').hidden = true; people(); },
  asked: function () { ring('asked', 'ask', askedOn); askedOn(); },
  closed: function () {
    $('ways').textContent = '';
    Object.keys(WAYS).forEach(function (k) { var b = el('button', 'way', WAYS[k][0]); b.type = 'button'; b.setAttribute('aria-pressed', String(S.closed === k));
      b.addEventListener('click', function () { S.closed = k; hold(); [].forEach.call($('ways').children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); closedOn(); near($('closed-on')); }); $('ways').appendChild(b); });
    closedOn();
  },
  better: function () { ring('better', 'lit', betterOn); $('better').value = S.better; betterOn(); },
  seen: seen
};
function near(e) { var r = e.getBoundingClientRect(); if (r.bottom > innerHeight - 8) e.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
function begin(t) { t = String(t || '').trim().replace(/\s+/g, ' ').slice(0, 300); if (!t) { $('first').textContent = 'Write a few words first. One line is plenty.'; $('plan').focus(); return; } if (t !== S.plan) { S = fresh(); S.plan = t; } go('touch'); }

function people() {
  var box = $('who'), full = S.who.length >= MANY, all = PICK.concat(S.who.map(function (w) { return w.n; }).filter(function (n) { return PICK.indexOf(n) < 0; })); box.textContent = '';
  all.forEach(function (n) { var on = find(n) >= 0, b = chip(n, on, function () { toggle(n); }); if (full && !on) b.disabled = true; box.appendChild(b); });
  var more = chip('Someone else…', null, function () { $('other').hidden = !$('other').hidden; if (!$('other').hidden) $('name').focus(); }); more.disabled = full; box.appendChild(more); if (full) $('other').hidden = true;
  $('enough').textContent = full ? 'Seven is plenty to begin with. Take one away to add another.' : '';
  ring('touch', 'small'); missed();
}
function toggle(n) { var i = find(n), at = D.activeElement && D.activeElement.textContent; if (i >= 0) S.who.splice(i, 1); else if (S.who.length < MANY) S.who.push({ n: n, un: 0, lit: 0 }); hold(); people(); [].forEach.call($('who').children, function (b) { if (b.textContent === at) b.focus({ preventScroll: true }); }); }
function nextMiss() { for (var i = 0; i < MISS.length; i++) { var k = (off + i) % MISS.length; if (S.no.indexOf(k) < 0 && find(MISS[k][1]) < 0 && !(SAME[MISS[k][1]] && find(SAME[MISS[k][1]]) >= 0)) return k; } return -1; }
function missed() { var k = nextMiss(), on = S.who.length > 0 && S.who.length < MANY && k >= 0; $('miss').hidden = !on; if (on) $('miss-q').textContent = 'Did we miss ' + MISS[k][0] + '?'; }

function askedOn() { $('asked-on').textContent = S.who.some(function (w) { return w.un; }) ? 'Go on' : 'They’ve all been asked'; }
function closedOn() { $('line').textContent = S.closed ? WAYS[S.closed][1] : ''; $('closed-on').hidden = !S.closed; }
function betterOn() {
  var dark = S.who.filter(function (w) { return !w.lit; }), none = dark.length === S.who.length;
  $('dark').textContent = !dark.length ? 'Every light is lit. That’s what we call mutual benefit.' : none ? '' : 'Still dark: ' + and(dark.map(you)) + '.';
  $('better-q').textContent = !dark.length ? 'What makes it good for everyone?' : none ? 'What could you change, so that it’s good for everyone?' : 'What could you change, so that it’s good for them too?';
}

/* ── around the corner ── */
function firstAsk() {
  var un = S.who.filter(function (w) { return w.un; }), mute = un.filter(function (w) { return MUTE.indexOf(w.n) >= 0; }), can = un.filter(function (w) { return MUTE.indexOf(w.n) < 0; }), out = [];
  if (!un.length) return 'Everyone you named has been asked. That’s a strong way to begin.';
  if (can.length) out.push('Ask ' + and(can.map(you)) + '.'); if (mute.length) out.push('You can’t ask ' + and(mute.map(you)) + '. Who could speak for them?'); return out.join('\n');
}
function goodFor() {
  var dark = S.who.filter(function (w) { return !w.lit; }), t = S.better.trim();
  return !dark.length ? (t ? '“' + t + '”\n' : '') + 'Every light is lit. Everyone you named would be better off.' : (t ? '“' + t + '”' : 'Not found yet. That’s worth a walk, or a friend.') + '\nStill dark: ' + and(dark.map(you)) + '.';
}
function seen() {
  ring('seen', 'show'); var un = S.who.some(function (w) { return w.un; }), lit = S.who.some(function (w) { return w.lit; });
  $('key').textContent = (un ? 'Hollow: not asked yet. ' : '') + (lit ? 'Gold: better off.' : ''); $('r-ask').textContent = firstAsk(); $('r-good').textContent = goodFor(); $('h-good').textContent = S.who.every(function (w) { return w.lit; }) ? 'Good for everyone' : 'Not good for everyone yet';
  $('r-close').textContent = S.closed ? WAYS[S.closed][0] + '.\n' + WAYS[S.closed][1] : 'You haven’t said yet.';
  $('told').textContent = ''; $('by-hand').hidden = true; $('kept-say').textContent = ''; $('more').hidden = !!S.at; $('forget').textContent = 'Forget this one'; later();
}
function later() { $('after').hidden = !K; $('keep').hidden = !!S.at; $('later').hidden = !S.at; $('forget').hidden = !S.at; $('unfolded').value = S.unfolded; $('next-one').value = S.next; }
function words() {
  var un = S.who.filter(function (w) { return w.un; });
  return 'Before this begins, I looked around the corner.\n\nWhat’s about to happen: ' + S.plan + '\nWho it touches: ' + S.who.map(function (w) { return w.n; }).join('; ') + '\nNot asked yet: ' + (un.length ? un.map(function (w) { return w.n; }).join('; ') : 'nobody that I know of')
    + '\nCan it be closed again? ' + (S.closed ? WAYS[S.closed][0] : 'I don’t know yet') + '\nWhat would make it good for everyone: ' + (S.better.trim() || 'I haven’t found it yet')
    + '\n\nWhat have I missed? Who else does it touch, and what could go wrong that I can’t see from here?\n\nhttps://www.aurasense.app/corner';
}
function copy(text, said) {
  function byHand() { var h = $('by-hand'); h.hidden = false; h.value = text; h.focus(); h.select(); var ok = false; try { ok = D.execCommand('copy'); } catch (e) {} if (ok) h.hidden = true; said(ok); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { said(true); }, byHand); else byHand();
}
function put() {                                                             /* the newest first; the same one is never kept twice */
  var a = (K.read('as_corners') || []).filter(function (c) { return c.at !== S.at; }); a.unshift({ at: S.at, tj: S.tj, plan: S.plan, who: S.who, closed: S.closed, better: S.better, unfolded: S.unfolded, next: S.next });
  return K.write('as_corners', K.KEYS.as_corners.clean(a));
}

/* ── what a touch does ── */
$('plan').addEventListener('input', function () { heavy(this); $('first').textContent = ''; });
$('begin').addEventListener('click', function () { begin($('plan').value); });
$('add').addEventListener('click', function () { var n = $('name').value.trim().replace(/[<>&"]/g, '').replace(/\s+/g, ' ').slice(0, 28); if (!n) { $('name').focus(); return; } $('name').value = ''; if (find(n) < 0 && S.who.length < MANY) S.who.push({ n: n, un: 0, lit: 0 }); hold(); people(); });
$('name').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('add').click(); } });
$('miss-yes').addEventListener('click', function () { var k = nextMiss(); if (k < 0) return; S.who.push({ n: MISS[k][1], un: 1, lit: 0 }); S.no.push(k); hold(); people(); });
$('miss-no').addEventListener('click', function () { var k = nextMiss(); if (k < 0) return; S.no.push(k); hold(); missed(); });
$('better').addEventListener('input', function () { S.better = this.value.slice(0, 600); hold(); heavy(this); });
['unfolded', 'next-one'].forEach(function (id) { $(id).addEventListener('input', function () { heavy(this); }); });
D.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () {
  if (b.id === 'all-in' && !S.who.length) { $('enough').textContent = 'Touch at least one. You, perhaps?'; return; } go(b.dataset.go); }); });
$('tell').addEventListener('click', function () {
  var t = words(); if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ text: t }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(t, said); }); return; } copy(t, said);
  function said(ok) { $('told').textContent = ok ? 'Copied. Paste it to someone you trust, or to an AI.' : 'Press and hold the words below to copy them.'; }
});
$('keep').addEventListener('click', function () { S.at = Date.now(); if (!put()) { S.at = 0; $('kept-say').textContent = 'This browser wouldn’t keep it. Private windows often don’t.'; return; } hold(); later(); $('more').hidden = true; $('kept-say').textContent = 'Kept. It will be here when you come back to this page.'; });
$('save').addEventListener('click', function () {
  var u = $('unfolded').value.trim().slice(0, 2000), x = $('next-one').value.trim().slice(0, 1000); if (!u) { $('kept-say').textContent = 'Write a few words first, whenever it has happened.'; $('unfolded').focus(); return; }
  S.unfolded = u; S.next = x; if (!S.tj) S.tj = Date.now();
  var C = (K.read('as_tj_mine') || []).filter(function (c) { return c.at !== S.tj; }); C.unshift({ place: 'A place held in confidence', choice: S.plan, unfolded: u, reflection: x, mine: 1, at: S.tj });
  var ok = put() && K.write('as_tj_mine', K.KEYS.as_tj_mine.clean(C)); hold(); $('kept-say').textContent = ok ? 'Kept. It’s one of your Conscious Trajectories now, on this device.' : 'This browser wouldn’t keep it.';
});
$('forget').addEventListener('click', function () {
  var b = this; if (b.textContent === 'Forget this one') { b.textContent = 'Yes, forget it for good'; return; }
  var a = (K.read('as_corners') || []).filter(function (c) { return c.at !== S.at; }); K.write('as_corners', a.length ? a : null);
  if (S.tj) { var C = (K.read('as_tj_mine') || []).filter(function (c) { return c.at !== S.tj; }); K.write('as_tj_mine', C.length ? C : null); } S = fresh(); go('start');
});
$('again').addEventListener('click', function () { S = fresh(); go('start'); });

/* ── begin, or go on where a reload left off ── */
try { var o = JSON.parse(sessionStorage.getItem(NOW) || 'null'), c = o && o.plan && K ? K.KEYS.as_corners.clean([o]) : null; if (c) { c = c[0]; Object.keys(c).forEach(function (k) { S[k] = c[k]; }); S.at = +o.at || 0; S.no = (Array.isArray(o.no) ? o.no : []).filter(function (k) { return k >= 0 && k < MISS.length; }); S.step = STEPS.indexOf(o.step) >= 0 ? o.step : 'start'; if (!S.who.length && STEPS.indexOf(S.step) > 1) S.step = 'touch'; } } catch (e) { S = fresh(); }
STAGE.hidden = false; go(S.step, true);
})();
