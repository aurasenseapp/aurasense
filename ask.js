/* ASK YOUR AI THIS · the page · Build 295 · 31 December 2026 · the founder with Claude
   What is remembered while this tab is open (sessionStorage only): that the question was copied, and which AI was asked, because a
   phone often loads a page again when someone comes back from another app. Nothing is kept after the tab is closed. */
(function () {
'use strict';
var W = window.AS_ASK, $ = function (id) { return document.getElementById(id); };
var LIST = [], Q = null, kind = 0, busy = false;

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
  $('title').textContent = Q.title; $('q').textContent = Q.ask; $('why').textContent = Q.why; $('more-q').textContent = Q.then;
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
  kind = 0; show('then', false); show('said', false); show('more', false); $('kept').textContent = ''; $('copied').textContent = ''; show('peek', true);
  var was = store(Q.n); show('tell', !!was); if (was && was.kind) pick(was.kind, false); show('ask', true);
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
  fetch('/ask-ai/carried', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: n, answer: a.id, kind: id }) })
    .then(function (r) { return r.json(); }).catch(function () { return { ok: false }; })
    .then(function (j) {
      busy = false; [].forEach.call($('answers').children, function (x) { x.disabled = false; });
      if (Q.n !== n) return;
      $('kept').textContent = j.ok ? (j.did === 'changed' ? 'Changed. Thank you.' : j.did === 'already' ? 'That one is already counted today. Thank you.' : 'Added. Thank you.')
        : j.did === 'preview' ? 'This is a preview copy, so nothing is counted here.' : j.did === 'soon' ? 'Counting opens very soon. Yours can’t be kept yet, but thank you.'
        : j.did === 'resting' ? 'Many people are adding answers just now. Please try again in an hour.' : 'It couldn’t be added just now. Please try again in a minute.';
      if (j.ok || j.did === 'preview' || j.did === 'soon') { show('more', true); peek(false); }
    });
}
function peek(byHand) {
  show('peek', false); show('said', true); $('n').textContent = 'Looking…'; $('rows').textContent = ''; $('who').textContent = '';
  var q = Q;
  fetch('/ask-ai/counts?q=' + q.n).then(function (r) { return r.json(); }).catch(function () { return { ok: false }; }).then(function (j) {
    if (Q !== q) return;
    var c = j && j.ok ? W.counts(j, q) : null;
    if (!c) { $('n').textContent = j && j.why === 'soon' ? 'Counting opens very soon.' : 'The count can’t be reached just now.'; return; }
    if (!c.n) { $('n').textContent = 'No one has brought an answer yet. Yours would be the first.'; return; }
    $('n').textContent = c.n === 1 ? 'One answer so far.' : c.n + ' answers so far.';
    var each = Math.max(1, Math.ceil(Math.max.apply(null, c.by) / 60));       /* at most sixty lights in a row */
    if (each > 1) $('n').textContent += ' Each light is ' + each + '.';
    q.answers.map(function (a, i) { return { a: a, i: i, n: c.by[i] }; }).sort(function (x, y) { return y.n - x.n || x.i - y.i; }).forEach(function (r) {
      var li = el('li'), L = el('span', 'lights' + (r.n ? '' : ' none')); L.setAttribute('aria-hidden', 'true');
      li.appendChild(el('span', 'w', r.a.short)); li.appendChild(el('span', 'c', String(r.n)));
      c.kinds.forEach(function (k) { for (var m = 0; m < Math.round(k.c[r.i] / each); m++) L.appendChild(el('i', 'l k' + k.k)); });
      li.appendChild(L); $('rows').appendChild(li);
    });
    c.kinds.forEach(function (k) {
      var li = el('li'), t = el('span'); li.appendChild(el('i', 'l k' + k.k)).setAttribute('aria-hidden', 'true');
      t.appendChild(el('b', '', k.name)); t.appendChild(document.createTextNode(' · ' + k.n + (k.k === 2 ? ' · this page was made with it' : ''))); li.appendChild(t); $('who').appendChild(li);
    });
  });
  if (byHand) { try { $('said-h').focus({ preventScroll: true }); } catch (e) {} near($('said-h')); }
}

$('copy').addEventListener('click', function () {
  copy(W.carry(Q), function (ok) {
    $('copied').textContent = ok ? 'Copied. Paste it to your AI, then come back here with its answer.' : 'Press and hold the words below to copy them.';
    if (!store(Q.n)) store(Q.n, { kind: 0 }); show('tell', true);
  }, $('by-hand'));
});
$('peek').addEventListener('click', function () { peek(true); });
$('more-copy').addEventListener('click', function () { copy(Q.then, function (ok) { $('more-copy').textContent = ok ? 'Copied' : 'Copy it'; setTimeout(function () { $('more-copy').textContent = 'Copy it'; }, 2500); }); });
$('send').addEventListener('click', function () {
  var link = 'https://www.aurasense.app/ask', text = 'I asked my AI this: “' + Q.title + '.” What does yours say?';
  if (navigator.share) { navigator.share({ title: 'Ask your AI this', text: text, url: link }).catch(function () {}); return; }
  copy(text + ' ' + link, function (ok) { $('sent').textContent = ok ? 'Copied. Paste it wherever you talk with them.' : link; });
});
function choose() {
  var m = /(?:^|[#&])q=(\d{1,2})\b/.exec(location.hash), day = W.today(), open = W.opened(LIST, day), q = m && open.filter(function (x) { return x.n === +m[1]; })[0];
  Q = q || W.current(LIST, day); if (Q) { draw(); if (m) { scrollTo(0, 0); try { $('title').focus({ preventScroll: true }); } catch (e) {} } }
}
addEventListener('hashchange', choose);
fetch('/ask.json').then(function (r) { return r.json(); }).then(function (j) { LIST = W.read(j); choose(); }).catch(function () {
  $('why').textContent = 'The question couldn’t be fetched. Please try again in a minute.';
});
})();
