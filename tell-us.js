/* TELL US, AND KNOW WE HEARD · Build 266 · 23 December 2026 · the founder with Claude
   The page for anything that has no light to press, and the place where every note's answer is read.
   A note's key comes after the "#", which browsers never send to any website. Everything is placed as plain text. */
(function () {
'use strict';
var R = window.AS_REPORT; if (!R) return;
var $ = function (id) { return document.getElementById(id); }, make = R.make, add = R.add, button = R.button;
function on(el, yes) { el.classList.toggle('off', !yes); }
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

/* ── telling us ── */
var STEPS = $('steps');
var WHAT = [
  { what: 'light', words: 'A light on the map', ask: 'Where is it, and what does it say?', near: 'The quickest way is to open the light on the map and press “Report this”. If you can’t find it, tell us here.', go: ['Open the map', '/'] },
  { what: 'gift', words: 'A gift someone sent me', ask: 'What was wrong with it?', near: 'If you still have the gift, open it and press “Report this gift” at its foot. Then its link stops opening at once. If not, tell us here.' },
  { what: 'ai', words: 'Something our AI said', ask: 'Where did it say it, and what did it say?' },
  { what: 'other', words: 'Something else on Aurasense', ask: 'What was it, and where?' },
  { what: 'other', target: 'my-light', mine: true, words: 'A light of mine was hidden, and I think that’s wrong', ask: 'What did it say, and why should it shine again?' }];
function first() {
  clear(STEPS); $('tellTitle').textContent = 'What was it?';
  WHAT.forEach(function (w) { add(STEPS, button('pick', w.words, function () { second(w, ''); })); });
}
function top(words) { var h = $('tellTitle'); h.textContent = words; h.tabIndex = -1; h.focus({ preventScroll: true }); $('tell').scrollIntoView({ block: 'start' }); }
function second(w, had) {
  clear(STEPS); top(w.words);
  if (w.near) add(STEPS, make('p', '', w.near));
  if (w.go) add(STEPS, R.link('btn alt', w.go[0], w.go[1]));
  var l = make('label', '', w.ask), t = make('textarea'), say = make('p', 'quiet', 'A few words are enough. Please leave out names and addresses.'); l.htmlFor = 'words'; t.id = 'words'; t.rows = 4; t.maxLength = 1000; t.value = had;
  add(STEPS, l, t, say, button('btn go', 'Next', function () { var v = t.value.trim(); if (v.length < 3) { say.textContent = 'Please say a little, so that a person can find it.'; t.focus(); return; } if (w.mine) finish(w, 'other', v); else third(w, v); }), button('text', 'Back', function () { first(); top('What was it?'); }));
}
function third(w, v) {
  clear(STEPS); top('What was wrong with it?');
  R.reasons(STEPS, { what: w.what, target: w.target || null }, v, function () { third(w, v); }, over);
  add(STEPS, button('text', 'Back', function () { second(w, v); }));
}
function finish(w, why, v) { clear(STEPS); $('tellTitle').textContent = 'Telling us'; R.send(STEPS, { what: w.what, target: w.target || null }, why, v, function () { second(w, v); }, over); }
function over() { first(); $('tellTitle').textContent = 'What was it?'; mine(); window.scrollTo(0, 0); }

/* ── a note, and what became of it ── */
var STATE = {
  kept: 'A person looked, and it stays.', taken: 'A person looked, and it was taken down.', answered: 'A person has read this.', undone: 'You took this back.'
};
function status(n) {
  var c = make('div', 'card notecard'), what = R.THING[n.what] || 'something';
  add(c, make('p', 'meta', 'You told us about ' + (/^(light|event|answer|gift)$/.test(n.what) ? (n.what === 'event' || n.what === 'answer' ? 'an ' : 'a ') : '') + what + ', on ' + R.day(n.at)));
  if (n.state === 'waiting') {
    add(c, make('p', 'rest', n.late ? 'We’re late, and we’re sorry.' : 'We’ve heard you.'));
    add(c, make('p', '', n.late ? 'We said you’d have an answer by ' + R.day(n.by) + '. A person still has to look.' : 'You’ll have an answer here by ' + R.day(n.by) + '.'));
    if (n.rest) add(c, make('p', '', R.restLine(n, n.what)));
  } else {
    add(c, make('p', 'rest', STATE[n.state] || 'A person has read this.'));
    if (n.answer) add(c, make('p', 'said', '“' + n.answer + '”'));
    if (n.decided && n.state !== 'undone') add(c, make('p', 'meta', 'Answered on ' + R.day(n.decided)));
    if (n.state === 'kept' || n.state === 'taken') add(c, make('p', 'quiet', 'If you think we got it wrong, tell us again below. It will be looked at afresh.'));
  }
  return c;
}
function showNote(k) {
  var box = $('note'); clear(box); on(box, true); add(box, make('h2', '', 'Your note'), make('p', 'wait', 'One moment…'));
  R.ask('tell_us_look', { p_keys: [k] }).then(function (r) {
    clear(box); add(box, make('h2', '', 'Your note'));
    var n = r.yes && r.yes[0];
    if (!r.yes) { add(box, make('p', '', r.no === 'away' ? 'Aurasense can’t be reached just now. Your note is safe. Please try again in a little while.' : 'Notes can’t be read just now. Please write to hello@aurasense.app.'), button('btn alt', 'Try again', function () { showNote(k); })); return; }
    if (!n) { add(box, make('p', '', 'There’s no note at this link. Please check that the whole link was copied. Answers are kept for three months.')); return; }
    add(box, status(n)); tools(box, k, n);
  });
}
function tools(box, k, n) {
  if (n.state !== 'waiting') return;
  var u = button('text', 'Take this back', function () { u.disabled = true; R.ask('tell_us_undo', { p_key: k }).then(function (r) { if (r.yes) { R.dropNote(k); showNote(k); mine(); } else { u.disabled = false; u.textContent = 'That didn’t go through. Try again'; } }); });
  add(box, u);
}
function mine() {
  var a = R.notes(), sec = $('mine'), list = $('mineList'); clear(list); on(sec, a.length > 0); if (!a.length) return;
  add(list, make('p', 'wait', 'One moment…'));
  R.ask('tell_us_look', { p_keys: a.map(function (n) { return n.k; }) }).then(function (r) {
    clear(list); if (!r.yes) { add(list, make('p', 'note', 'Your notes are kept on this ' + R.phone() + '. Aurasense can’t be reached just now to see their answers.')); return; }
    a.map(function (n, i) { return { n: n, s: r.yes[i] }; }).reverse().forEach(function (x) {
      var c = x.s ? status(x.s) : add(make('div', 'card'), make('p', '', 'This note has been let go. Answers are kept for three months.')); c.classList.remove('notecard');
      add(c, button('text', 'Forget it on this ' + R.phone(), function () { R.dropNote(x.n.k); mine(); })); add(list, c); });
  });
}

/* ── how the promise is being kept: counts only ── */
R.ask('heard_count', {}).then(function (r) {
  var c = r.yes; if (!c || !(c.answered > 0)) return;
  var p = $('sofar'); p.textContent = 'So far: ' + c.answered + (c.answered === 1 ? ' answer' : ' answers') + ' given, ' + c.in_time + ' of them in time' + (c.waiting ? '. ' + c.waiting + ' waiting now' : '') + '.'; on(p, true);
});

/* a note that arrives while this page is already open is shown too */
function fromLink() { var m = /^#note=([A-Za-z0-9_-]{22})$/.exec(location.hash || ''); if (m) { showNote(m[1]); window.scrollTo(0, 0); } }
window.addEventListener('hashchange', fromLink);
first(); mine(); fromLink();
})();
