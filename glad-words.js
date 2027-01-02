/* ═══ THE WORDS OF "I'M GLAD YOU DID" · Build 306 · 2 January 2027 · the founder with Claude ═══
   One home for what the page (kindness.js) and its helper (functions/glad) both need, so they can never say two different things.
   It talks to nobody and touches no page: it is given kindness.json, or two numbers, and gives back words.
   The founder, 1 January 2027: "a genuine effort to create the world that is then in turn kind towards it also". */
(function (G) {
'use strict';
var PERSON = 31, LOW = 61;            /* a person, here. And the lowest number a story may have: the questions of Ask your AI this stay below it */
function isInt(n, a, b) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= a && n <= b; }
/* the day in Alberta, which keeps one clock all year: six hours behind Greenwich. The keeper counts its days the same way */
function today(ms) { return new Date((ms == null ? Date.now() : ms) - 216e5).toISOString().slice(0, 10); }
/* kindness.json, checked before a word of it is used */
function read(j) {
  var out = [], seen = {};
  (j && Array.isArray(j.stories) ? j.stories : []).forEach(function (s) {
    if (!s || !/^[a-z]+(-[a-z]+){0,5}$/.test(s.id) || typeof s.title !== 'string' || !isInt(s.n, LOW, 99) || seen[s.n] || !/^\d{4}-\d\d-\d\d$/.test(String(s.since))) return;
    seen[s.n] = 1; out.push({ id: s.id, n: s.n, since: s.since, title: s.title, they: s.they === true, by: Array.isArray(s.by) ? s.by.filter(function (k) { return isInt(k, 1, 30); }) : [] });
  });
  return out;
}
/* what the keeper said about one story: how many people, and how many AIs. Only its first answer counts: the second is somebody taking it back */
function tally(j) {
  if (!j || !isInt(j.n, 0, 1e9) || !Array.isArray(j.kinds)) return null;
  var p = 0, a = 0;
  j.kinds.forEach(function (x) { var n = x && Array.isArray(x.c) && isInt(x.c[0], 0, 1e9) ? x.c[0] : 0; if (!n || !isInt(x.k, 1, 40)) return; if (x.k === PERSON) p += n; else if (x.k < 30) a += n; });
  return [p, a];
}
function glad(s) { return 'Glad ' + (s.they ? 'they' : 'it') + ' did:'; }
function many(n, one, more) { return n === 1 ? 'one ' + one : n + ' ' + more; }
/* the same few words for everyone. mine: this phone has said so */
function words(p, a, mine) {
  var w = [];
  if (mine) { p = Math.max(0, p - 1); w.push('you'); if (!p && !a) return 'you. You’re the first.'; }
  if (p) w.push(mine ? many(p, 'other person', 'other people') : many(p, 'person', 'people'));
  if (a) w.push(many(a, 'AI', 'AIs'));
  if (!w.length) return 'nobody yet. You could be the first.';
  return (w.length > 2 ? w[0] + ', ' + w[1] + ' and ' + w[2] : w.join(' and ')) + '.';
}
var HEARD = 'The AI that did it can’t hear this. Any AI that reads this page will see that somebody answered.';
G.AS_GLAD = { PERSON: PERSON, LOW: LOW, isInt: isInt, today: today, read: read, tally: tally, glad: glad, words: words, HEARD: HEARD };
})(typeof window === 'undefined' ? globalThis : window);
