/* ASK YOUR AI THIS · the page · Build 295 · 31 December 2026 · the founder with Claude
   Build 303 · 1 January 2027 · you first, then your AI, then the two side by side.
   What is remembered while this tab is open (sessionStorage only): what you chose, that the question was copied, and which AI was asked, because a
   phone often loads a page again when someone comes back from another app. Nothing is kept after the tab is closed. */
(function () {
'use strict';
var W = window.AS_ASK, $ = function (id) { return document.getElementById(id); };
var LIST = [], Q = null, kind = 0, busy = false, mine = '', theirs = '';      /* mine and theirs: the two answers, by their ids */

function store(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem('as_ask_' + k) || 'null'); sessionStorage.setItem('as_ask_' + k, JSON.stringify(v)); } catch (e) {} return null; }
function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
function show(id, on) { $(id).hidden = !on; }
function sayday(d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }); }

/* copies, and if this browser won't, shows the words to copy by hand */
function copy(text, said, hand) {
  var by = function () { if (!hand) return false; hand.hidden = false; hand.value = text; hand.focus(); hand.select(); try { return document.execCommand('copy'); } catch (e) { return false; } };
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { if (hand) hand.hidden = true; said(true); }, function () { said(by()); });
  said(by()); return Promise.resolve();
}

function draw() {
  $('title').textContent = Q.title; $('q').textContent = Q.ask; $('you-t').textContent = Q.you.title; $('you-q').textContent = Q.you.ask; $('why').textContent = Q.why; $('more-q').textContent = Q.then;
  var day = W.today(), cur = W.current(LIST, day), nx = W.next(LIST, day), before = W.opened(LIST, day).filter(function (x) { return x.n !== Q.n; }).reverse();
  $('when').textContent = cur && cur.n === Q.n ? 'This week’s question' : 'An earlier question, still open';
  $('next').textContent = nx ? 'A new question opens on ' + sayday(nx.from) + '.' : '';
  show('earlier', before.length > 0); $('list').textContent = '';
  before.forEach(function (x) { var li = el('li'), b = el('button', '', x.title); b.type = 'button'; b.addEventListener('click', function () { location.hash = 'q=' + x.n; }); li.appendChild(b); $('list').appendChild(li); });
  if ($('earlier').querySelector('summary')) $('earlier').querySelector('summary').textContent = 'Other questions';
  $('kinds').textContent = '';
  W.KINDS.filter(function (k) { return k.on; }).forEach(function (k) {
    var b = el('button', 'chip', k.id === 'other' ? 'Another one' : k.name); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.k = k.n;
    b.addEventListener('click', function () { pick(k.n, true); }); $('kinds').appendChild(b);
  });
  $('answers').textContent = '';
  Q.answers.forEach(function (a) {
    var b = el('button', 'answer', a.say); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.a = a.id;
    b.addEventListener('click', function () { add(a, b); }); $('answers').appendChild(b);
  });
  $('you-a').textContent = '';
  Q.answers.forEach(function (a, i) {
    var b = el('button', 'answer', Q.you.says[i]); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.dataset.a = a.id;
    b.addEventListener('click', function () { me(a.id, true); }); $('you-a').appendChild(b);
  });
  kind = 0; mine = ''; theirs = ''; show('then', false); show('said', false); show('more', false); $('kept').textContent = ''; $('copied').textContent = ''; show('peek', true);
  var was = store(Q.n); show('tell', !!was); if (was && was.kind) pick(was.kind, false);
  var my = store('me' + Q.n), known = my && Q.answers.some(function (a) { return a.id === my; });
  show('you', !known && !was); show('me', !!known); show('ask', !!known || !!was); $('me-kept').textContent = '';
  if (known) { mine = my; $('me-a').textContent = says(my, true); }
}
function says(id, you) { for (var i = 0; i < Q.answers.length; i++) if (Q.answers[i].id === id) return you ? Q.you.says[i] : Q.answers[i].say; return ''; }
/* a person's own answer. The page goes on at once; the count follows by itself. */
function me(id, byHand) {
  var n = Q.n; mine = id; store('me' + n, id); $('me-a').textContent = says(id, true); $('me-kept').textContent = '';
  show('you', false); show('me', true); show('ask', true); side();
  if (byHand) { try { $('title').focus({ preventScroll: true }); } catch (e) {} try { $('me').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } catch (e) {} }
  send1({ question: n, answer: id, kind: 'person' }).then(function (j) {
    if (Q.n !== n || mine !== id) return;
    $('me-kept').textContent = j.ok ? 'Counted. Thank you.' : j.did === 'preview' ? 'This is a preview copy, so nothing is counted here.' : j.did === 'soon' ? 'Counting opens very soon.'
      : j.did === 'resting' ? 'Many people are answering just now, so yours isn’t counted yet.' : 'It couldn’t be counted just now.';
  });
}
function send1(x) { return fetch('/ask-ai/carried', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false }; }); }
/* the two answers, side by side */
function side() {
  var on = !!(mine && theirs); show('both', on); if (!on) return;
  $('both').textContent = mine === theirs ? (mine === 'none' ? 'Neither of you chose any of these.' : 'You and your AI chose the same.') : 'You and your AI chose differently.\n\nYou: “' + says(mine, true) + '”\n\nYour AI: “' + says(theirs, false) + '”';
}
function pick(k, byHand) {
  kind = k; store(Q.n, { kind: k });
  [].forEach.call($('kinds').children, function (b) { b.setAttribute('aria-pressed', String(+b.dataset.k === k)); });
  [].forEach.call($('answers').children, function (b) { b.setAttribute('aria-pressed', 'false'); });
  $('kept').textContent = ''; show('then', true);
  if (byHand) near($('what'));
}
function near(e) { try { var r = e.getBoundingClientRect(); if (r.top > innerHeight * .72 || r.top < 0) e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } catch (x) {} }

function add(a, b) {
  if (busy || !kind) return; busy = true;
  [].forEach.call($('answers').children, function (x) { x.disabled = true; x.setAttribute('aria-pressed', String(x === b)); });
  $('kept').textContent = 'Adding it…';
  var id = W.KINDS.filter(function (k) { return k.n === kind; })[0].id, n = Q.n;
  send1({ question: n, answer: a.id, kind: id })
    .then(function (j) {
      busy = false; [].forEach.call($('answers').children, function (x) { x.disabled = false; });
      if (Q.n !== n) return;
      $('kept').textContent = j.ok ? (j.did === 'changed' ? 'Changed. Thank you.' : j.did === 'already' ? 'That one is already counted today. Thank you.' : 'Added. Thank you.')
        : j.did === 'preview' ? 'This is a preview copy, so nothing is counted here.' : j.did === 'soon' ? 'Counting opens very soon. Yours can’t be kept yet, but thank you.'
        : j.did === 'resting' ? 'Many people are adding answers just now. Please try again in an hour.' : 'It couldn’t be added just now. Please try again in a minute.';
      if (j.ok || j.did === 'preview' || j.did === 'soon') { theirs = a.id; side(); show('more', true); peek(false); }
    });
}
function peek(byHand) {
  show('peek', false); show('said', true); $('n').textContent = 'Looking…'; $('rows').textContent = ''; $('who').textContent = ''; show('folk', false);
  var q = Q;
  fetch('/ask-ai/counts?q=' + q.n).then(function (r) { return r.json(); }).catch(function () { return { ok: false }; }).then(function (j) {
    if (Q !== q) return;
    var c = j && j.ok ? W.counts(j, q) : null;
    if (!c) { $('n').textContent = j && j.why === 'soon' ? 'Counting opens very soon.' : 'The count can’t be reached just now.'; return; }
    if (c.people.n) {
      show('folk', true); rows($('folk-rows'), $('folk-n'), q.answers.map(function (x, i) { return { t: q.you.says[i], i: i, n: c.people.c[i], k: [{ k: W.PERSON, n: c.people.c[i] }] }; }), c.people.n);
    }
    if (!c.n) { $('n').textContent = 'No one has brought an AI’s answer yet. Yours would be the first.'; return; }
    rows($('rows'), $('n'), q.answers.map(function (x, i) { return { t: x.short, i: i, n: c.by[i], k: c.kinds.map(function (k) { return { k: k.k, n: k.c[i] }; }) }; }), c.n);
    c.kinds.forEach(function (k) {
      var li = el('li'), t = el('span'); li.appendChild(el('i', 'l k' + k.k)).setAttribute('aria-hidden', 'true');
      t.appendChild(el('b', '', k.name)); t.appendChild(document.createTextNode(' · ' + k.n + (k.k === 2 ? ' · this page was made with it' : ''))); li.appendChild(t); $('who').appendChild(li);
    });
  });
  if (byHand) { try { $('said-h').focus({ preventScroll: true }); } catch (e) {} near($('said-h')); }
}

/* one line for each answer, the most chosen first, and a light for each one who chose it */
function rows(list, head, each, all) {
  var most = Math.max.apply(null, each.map(function (r) { return r.n; })), per = Math.max(1, Math.ceil(most / 60));       /* at most sixty lights in a row */
  head.textContent = (all === 1 ? 'One answer so far.' : all + ' answers so far.') + (per > 1 ? ' Each light is ' + per + '.' : ''); list.textContent = '';
  each.sort(function (x, y) { return y.n - x.n || x.i - y.i; }).forEach(function (r) {
    var li = el('li'), L = el('span', 'lights' + (r.n ? '' : ' none')); L.setAttribute('aria-hidden', 'true');
    li.appendChild(el('span', 'w', r.t)); li.appendChild(el('span', 'c', String(r.n)));
    r.k.forEach(function (k) { for (var m = 0; m < Math.round(k.n / per); m++) L.appendChild(el('i', 'l k' + k.k)); });
    li.appendChild(L); list.appendChild(li);
  });
}

$('you-skip').addEventListener('click', function () { show('you', false); show('ask', true); try { $('title').focus({ preventScroll: true }); } catch (e) {} near($('title')); });
$('me-again').addEventListener('click', function () {
  [].forEach.call($('you-a').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.a === mine)); });
  show('me', false); show('you', true); try { $('you-t').focus({ preventScroll: true }); } catch (e) {} near($('you-t'));
});
$('copy').addEventListener('click', function () {
  copy(W.carry(Q), function (ok) {
    $('copied').textContent = ok ? 'Copied. Paste it to your AI, then come back here with its answer.' : 'Press and hold the words below to copy them.';
    if (!store(Q.n)) store(Q.n, { kind: 0 }); show('tell', true);
  }, $('by-hand'));
});
$('peek').addEventListener('click', function () { peek(true); });
$('more-copy').addEventListener('click', function () { copy(Q.then, function (ok) { $('more-copy').textContent = ok ? 'Copied' : 'Copy it'; setTimeout(function () { $('more-copy').textContent = 'Copy it'; }, 2500); }); });
$('send').addEventListener('click', function () {
  var link = 'https://www.aurasense.app/ask', text = (mine && theirs ? (mine === theirs ? 'My AI and I chose the same: “' : 'My AI and I didn’t choose the same: “') + Q.title + '.” What do you and yours say?' : 'I asked my AI this: “' + Q.title + '.” What does yours say?').replace(/([?!])\.”/, '$1”');
  if (navigator.share) { navigator.share({ title: 'Ask your AI this', text: text, url: link }).catch(function () {}); return; }
  copy(text + ' ' + link, function (ok) { $('sent').textContent = ok ? 'Copied. Paste it wherever you talk with them.' : link; });
});
function choose() {
  var m = /(?:^|[#&])q=(\d{1,2})\b/.exec(location.hash), day = W.today(), open = W.opened(LIST, day), q = m && open.filter(function (x) { return x.n === +m[1]; })[0];
  Q = q || W.current(LIST, day); if (Q) { draw(); if (m) { scrollTo(0, 0); try { $($('you').hidden ? 'title' : 'you-t').focus({ preventScroll: true }); } catch (e) {} } }
}
addEventListener('hashchange', choose);
fetch('/ask.json').then(function (r) { return r.json(); }).then(function (j) { LIST = W.read(j); choose(); }).catch(function () {
  $('why').textContent = 'The question couldn’t be fetched. Please try again in a minute.';
});
})();
