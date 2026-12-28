/* THE DESK · Build 266 · 23 December 2026 · the founder with Claude
   One thing at a time: what was told, the light itself, two choices, and the answer the person will read. Nothing is sent
   until the answer has been seen. Every decision can be changed. Everything is placed as plain text. */
(function () {
'use strict';
var R = window.AS_REPORT; if (!R) return;
var $ = function (id) { return document.getElementById(id); }, make = R.make, add = R.add, button = R.button, KEY = 'as_moltbook_switch', TICKET = /^[A-Za-z0-9_-]{43}$/, ticket = null;
function on(el, yes) { el.classList.toggle('off', !yes); }
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
var WHY = {}; R.WHY.forEach(function (w) { WHY[w[0]] = w[1]; });

/* answers ready to send, so that a tired person needs only two taps. Every one can be changed first */
var SAY = {
  keep: { person: 'A person looked with care, and couldn’t see that it points to anyone. If we missed something, please tell us again, with a word about where to look.', cruel: 'A person looked with care. It’s hard to read, but it says how someone felt and isn’t aimed at anyone, so it stays.', child: 'A person looked with care, and couldn’t see how it could harm a child. If we missed something, please tell us again.',
    danger: 'A person looked with care, and it shines again. Thank you for worrying about someone you don’t know.', other: 'A person looked with care, and it stays. Thank you for telling us how it felt.' },
  take: { person: 'It has been taken down. You were right: it pointed to someone.', cruel: 'It has been taken down. Nobody should have to read that here. Thank you for telling us.', child: 'It has been taken down. Thank you for looking out for a child.',
    danger: 'It no longer shows. Whoever left it will be shown the way to a real person when they next open Aurasense. Thank you for caring.', other: 'It has been taken down. Thank you for telling us.' },
  gift: { take: 'Its link stays closed, for anyone who has it. Thank you for telling us.', keep: 'Its link opens again.' }
};
function idle(words) { $('lead').textContent = words; }
function act(id, what, say) {
  idle('One moment…');
  return R.ask('desk_decide', { p_ticket: ticket, p_id: id, p_do: what, p_answer: say || null }).then(function (r) { if (!r.yes) { idle('That didn’t go through. Nothing has changed. Please try again.'); return; } draw(r.yes); window.scrollTo(0, 0); });
}
function thing(x) {
  var t = x.thing, b = make('div', 'part');
  if (!x.target) return null;
  if (!t) return add(b, make('p', 'quiet', x.what === 'ai' ? 'Something our AI said: ' + x.target : x.target === 'my-light' ? 'Someone’s own light was hidden, and they think that’s wrong.' : 'It’s no longer here. Whoever left it may have taken it back.'));
  if (t.locked) return add(b, make('p', '', 'A gift. It’s locked, so nobody at Aurasense can read it.'), make('p', 'meta', 'Made on ' + R.day(t.day)));
  var head = t.title || t.sense, kind = { light: 'A light', event: 'An event someone raised', answer: 'A line in an Accord' }[x.what]; add(b, make('h3', '', kind + (head ? ': ' + head : '')));
  if (t.private) add(b, make('p', 'quiet', 'A memory, kept private. Its words were never sent.')); else add(b, make('p', 'said', t.words ? '“' + t.words + '”' : 'No words, only the feeling.'));
  return add(b, make('p', 'meta', (t.place ? t.place + ' · ' : '') + 'left on ' + R.day(t.day)));
}
function answer(card, x, what, words) {
  var id = 'a-' + x.id, l = make('label', '', 'The person who told us will read:'), t = make('textarea'); l.htmlFor = id; t.id = id; t.rows = 4; t.maxLength = 400; t.value = words;
  var box = card.querySelector('.choose'); clear(box);
  add(box, l, t, button('btn go', what === 'keep' ? (x.what === 'gift' ? 'Open it again, and send this' : 'Let it shine, and send this') : what === 'take' ? (x.what === 'gift' ? 'Keep it closed, and send this' : 'Take it down, and send this') : 'Send this answer', function () { act(x.id, what, t.value); }), button('text', 'Back', function () { choose(card, x); })); t.focus();
}
function choose(card, x) {
  var box = card.querySelector('.choose'); clear(box);
  if (x.target && x.thing) {
    if (x.what === 'gift') add(box, button('btn alt', 'Keep it closed', function () { answer(card, x, 'take', SAY.gift.take); }), button('btn alt', 'Let it open again', function () { answer(card, x, 'keep', SAY.gift.keep); }));
    else add(box, button('btn alt', 'Let it shine', function () { answer(card, x, 'keep', SAY.keep[x.why]); }), button('btn alt', 'Take it down', function () { answer(card, x, 'take', SAY.take[x.why]); }));
  } else add(box, button('btn go', 'Answer', function () { answer(card, x, 'answer', x.thing === null && x.target && /^(light|event|answer|gift)$/.test(x.what) ? 'It’s no longer here. Thank you for telling us.' : 'Thank you for telling us. '); }));
}
function item(x, waiting) {
  var c = make('div', 'card'); add(c, make('p', 'meta' + (x.late && waiting ? ' late' : ''), (waiting ? (x.late ? 'We’re late: promised by ' : 'Promised by ') + R.day(x.by) : 'Answered on ' + R.day(x.decided))));
  add(c, make('h3', '', WHY[x.why] || x.why)); if (x.words) add(c, make('p', 'said', 'They added: “' + x.words + '”')); add(c, thing(x));
  if (waiting && x.why === 'danger') add(c, make('p', 'care', x.what === 'light' ? 'This may be hard to read. Whoever left it is shown the way to a real person when they next open Aurasense. You can’t reach them from here, and you don’t have to carry it.' : 'This may be hard to read. You can’t reach whoever left it from here, and you don’t have to carry it.'));
  if (waiting) { add(c, make('div', 'choose part')); choose(c, x); }
  else { add(c, make('p', 'rest', x.state === 'kept' ? 'It stays.' : x.state === 'taken' ? 'Taken down.' : 'Answered.')); if (x.answer) add(c, make('p', 'quiet', 'You answered: “' + x.answer + '”')); add(c, button('text', 'Look at it again', function () { act(x.id, 'again'); })); }
  return c;
}
function draw(d) {
  var w = d.waiting || [], o = d.done || []; clear($('waitL')); clear($('doneL')); on($('closed'), false); on($('wait'), w.length > 0); on($('done'), o.length > 0);
  idle(!w.length ? 'Nothing is waiting. Nobody needs an answer from you.' : w.length === 1 ? 'One person is waiting for an answer.' : w.length + ' are waiting for an answer. The first one is the oldest.');
  w.forEach(function (x) { add($('waitL'), item(x, true)); }); o.forEach(function (x) { add($('doneL'), item(x, false)); });
}
var m = /^#karl=([A-Za-z0-9_-]{43})$/.exec(location.hash || '');
if (m) { try { localStorage.setItem(KEY, m[1]); } catch (e) {} try { history.replaceState(null, '', location.pathname); } catch (e) { location.hash = ''; } }
try { ticket = m ? m[1] : localStorage.getItem(KEY); } catch (e) { ticket = m ? m[1] : null; }
if (!ticket || !TICKET.test(ticket)) { idle('This page is locked.'); on($('closed'), true); return; }
R.ask('desk_look', { p_ticket: ticket }).then(function (r) {
  if (r.no) { idle(r.no === 'closed' ? 'The keeper isn’t ready yet. First run the paste in Supabase, then come back here.' : 'Aurasense can’t be reached just now. Please try again in a moment.'); return; }
  if (!r.yes) { idle('This key isn’t the right one any more. Ask Claude for a new one.'); on($('closed'), true); return; }
  draw(r.yes);
});
})();
