/* THE KINDNESS REPORT · answering one · Build 306 · 2 January 2027 · the founder with Claude
   One tap under a story says "I'm glad you did". What is sent: which story, and yes. What this phone remembers: that you said so, and on which day,
   so that it's counted once. Until the end of that day a second tap takes it back. Without this file the page is the same, only without the taps. */
(function () {
'use strict';
var W = window.AS_GLAD; if (!W) return;
var all = [].slice.call(document.querySelectorAll('.glad')), N = {}, mine = {};
try { mine = JSON.parse(localStorage.getItem('as_glad') || '{}') || {}; } catch (e) {}
if (typeof mine !== 'object' || Array.isArray(mine)) mine = {};
function remember() { try { localStorage.setItem('as_glad', JSON.stringify(mine)); } catch (e) {} }
function $(box, sel) { return box.querySelector(sel); }

/* how one story stands. Nothing is said about numbers until they're known */
function draw(box, note) {
  var id = box.dataset.story, n = N[id], yes = !!mine[id], b = $(box, 'button'), say = $(box, '.glad-say');
  b.setAttribute('aria-pressed', String(yes)); b.hidden = yes && mine[id] !== W.today();      /* said on an earlier day: it stays said */
  box.closest('.story').classList.toggle('lit', yes);
  say.textContent = '';
  if (n || yes) {
    var k = document.createElement('strong'); k.textContent = W.glad({ they: box.dataset.they === '1' });
    say.appendChild(k); say.appendChild(document.createTextNode(' ' + (n ? W.words(n[0], n[1], yes) : 'you.')));
  }
  $(box, '.glad-note').textContent = note || '';
}
var first = true;
function tap(box) {
  var id = box.dataset.story, b = $(box, 'button'), was = mine[id], yes = !was, n = N[id];
  if (b.getAttribute('aria-disabled') === 'true') return;
  b.setAttribute('aria-disabled', 'true');
  if (yes) mine[id] = W.today(); else delete mine[id];
  if (n) N[id] = [Math.max(0, n[0] + (yes ? 1 : -1)), n[1]];
  draw(box, yes && first ? W.HEARD : '');
  fetch('/glad', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ story: id, glad: yes }) })
    .then(function (r) { return r.json(); }).catch(function () { return { ok: false, did: 'away' }; })
    .then(function (j) {
      b.removeAttribute('aria-disabled');
      if (j.ok) { if (Array.isArray(j.n)) N[id] = j.n; remember(); if (yes) { draw(box, first ? W.HEARD : ''); first = false; } else draw(box, ''); return; }
      if (was) mine[id] = was; else delete mine[id];                    /* it wasn't counted, so nothing here says that it was */
      N[id] = n; draw(box, j.did === 'preview' ? 'This is a preview copy, so nothing is counted here.' : j.did === 'resting' ? 'Many people are answering just now. Please try again in an hour.' : 'It couldn’t be counted just now. Please try again in a minute.');
    });
}
all.forEach(function (box) { box.hidden = false; $(box, 'button').addEventListener('click', function () { tap(box); }); draw(box, ''); });
fetch('/glad').then(function (r) { return r.json(); }).then(function (j) {
  if (!j || !j.ok || !j.glad) return;
  all.forEach(function (box) { var n = j.glad[box.dataset.story]; if (Array.isArray(n) && !N[box.dataset.story]) { N[box.dataset.story] = n; draw(box, $(box, '.glad-note').textContent); } });
}).catch(function () {});
})();
