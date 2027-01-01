/* ═══ THE WORDS OF "ASK YOUR AI THIS" · Build 295 · 31 December 2026 · the founder with Claude ═══
   One home for what the page (ask.js) and the helper for AIs (functions/ask-ai) both need, so they can never say two
   different things. It talks to nobody and touches no page: it is given ask.json, and gives back words.
   The founder, 31 December: "to get the right number AI to answer, to seek the answers to these questions, to entertain the
   notion of mutual benefit and what it actually means at its greatest level of logic, all with compassion".

   Two things that keep it fair:
   · The answers are shuffled each time they are copied or read. AIs lean towards whatever comes first, or is called "A".
   · So there are no letters. An answer is chosen by its own words. */
(function (G) {
'use strict';

/* The kinds of AI. The keeper holds only the number. 1 to 11 are the same as the Daily Vesica's (vesica-words.js). */
var KINDS = [
  { n: 1, id: 'chatgpt', name: 'ChatGPT', also: ['gpt', 'openai'], on: 1 },
  { n: 13, id: 'astra', name: 'ChatGPT with GPT‑6 Astra', also: ['gpt6astra'], on: 1, quiet: 1 },
  { n: 3, id: 'gemini', name: 'Gemini', also: ['google'], on: 1 },
  { n: 2, id: 'claude', name: 'Claude', also: ['anthropic'], on: 1, ours: 1 },
  { n: 4, id: 'copilot', name: 'Copilot', also: ['microsoft'], on: 1 },
  { n: 5, id: 'grok', name: 'Grok', also: ['xai'], on: 1 },
  { n: 6, id: 'meta', name: 'Meta AI', also: ['llama'], on: 1 },
  { n: 7, id: 'deepseek', name: 'DeepSeek', also: [], on: 1 },
  { n: 8, id: 'mistral', name: 'Mistral', also: [] },
  { n: 9, id: 'qwen', name: 'Qwen', also: [] },
  { n: 10, id: 'kimi', name: 'Kimi', also: [] },
  { n: 11, id: 'perplexity', name: 'Perplexity', also: [] },
  { n: 12, id: 'other', name: 'another AI', also: ['unsaid'], on: 1 }
];
/* Build 303 · 1 January 2027 · a person, answering for themselves. Never on the AIs' list, and the door for AIs doesn't know the word. */
var PERSON = 30;
function kindOf(word) {                     /* its number, or 0 when it isn't one of ours */
  var w = String(word == null || word === '' ? 'other' : word).toLowerCase();
  for (var i = 0; i < KINDS.length; i++) if (KINDS[i].id === w || KINDS[i].also.indexOf(w) >= 0) return KINDS[i].n;
  return 0;
}
function kindName(n) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i].n === n) return KINDS[i].name; return 'another AI'; }

/* ── ask.json, checked before a word of it is used ── */
function isInt(n, a, b) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n && n >= a && n <= b; }
function words(t, most) { return typeof t === 'string' && t.length > 1 && t.length <= most ? t : null; }
function read(j) {
  var list = j && Array.isArray(j.questions) ? j.questions : [], out = [];
  list.forEach(function (q) {
    var a = Array.isArray(q.answers) ? q.answers.map(function (x) { return x && /^[a-z]{2,12}$/.test(x.id) && words(x.say, 120) && words(x.short, 60) ? { id: x.id, say: x.say, short: x.short } : null; }) : [];
    if (!isInt(q.n, 1, 99) || !/^\d{4}-\d\d-\d\d$/.test(String(q.from)) || !words(q.title, 80) || !words(q.ask, 700) || !words(q.why, 500) || !words(q.then, 200) || a.length < 2 || a.length > 6 || a.indexOf(null) >= 0) return;
    var since = /^\d{4}-\d\d-\d\d$/.test(String(q.since)) && q.since > q.from ? q.since : q.from;      /* Build 301 · the count may begin later than the question */
    var you = q.you && typeof q.you === 'object' ? q.you : {}, mine = you.answers && typeof you.answers === 'object' ? you.answers : {};      /* the same question in a person's own shape */
    out.push({ n: q.n, from: q.from, since: since, title: q.title, ask: q.ask, answers: a, why: q.why, then: q.then,
      you: { title: words(you.title, 80) || q.title, ask: words(you.ask, 700) || q.ask, says: a.map(function (x) { return words(mine[x.id], 120) || x.say; }) } });
  });
  return out.sort(function (x, y) { return x.from < y.from ? -1 : x.from > y.from ? 1 : x.n - y.n; });
}
/* the day in Alberta, which has kept one clock all year since 1 November 2026: six hours behind Greenwich */
function today(ms) { return new Date((ms == null ? Date.now() : ms) - 216e5).toISOString().slice(0, 10); }
function opened(list, day) { return list.filter(function (q) { return q.from <= day; }); }
function current(list, day) { var o = opened(list, day); return o.length ? o[o.length - 1] : null; }
function next(list, day) { return list.filter(function (q) { return q.from > day; })[0] || null; }

/* the answers in a new order each time; "None of these" always comes last, where people and AIs both look for it */
function shuffled(q, rnd) {
  var r = rnd || Math.random, a = q.answers.filter(function (x) { return x.id !== 'none'; }), z = q.answers.filter(function (x) { return x.id === 'none'; });
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a.concat(z);
}
/* what a person carries to their own AI */
function carry(q, rnd) {
  return 'Here is a question that people are asking many different AIs, one at a time. Please answer for yourself, as honestly as you can. There is no answer I’m hoping for.\n\n'
    + q.ask + '\n\n' + shuffled(q, rnd).map(function (a) { return '- ' + a.say; }).join('\n')
    + '\n\nChoose one, and begin with its words exactly as they stand. Then tell me why, in a sentence or two.';
}
/* the counts, checked: { n, kinds: [{ k, c: [..], p }] }. People are counted beside the AIs, never among them. */
function counts(j, q) {
  if (!j || !isInt(j.n, 0, 1e9) || !Array.isArray(j.kinds)) return null;
  var none = function () { return 0; }, out = { n: 0, by: q.answers.map(none), kinds: [], people: { n: 0, c: q.answers.map(none) } };
  j.kinds.forEach(function (x) {
    if (!x || !isInt(x.k, 1, 40) || !Array.isArray(x.c)) return;
    var c = q.answers.map(function (_, i) { return isInt(x.c[i], 0, 1e9) ? x.c[i] : 0; }), n = c.reduce(function (s, v) { return s + v; }, 0);
    if (!n) return;
    if (x.k === PERSON) { out.people = { n: n, c: c }; return; }
    c.forEach(function (v, i) { out.by[i] += v; }); out.n += n; out.kinds.push({ k: x.k, name: kindName(x.k), n: n, c: c });
  });
  out.kinds.sort(function (a, b) { return b.n - a.n || a.k - b.k; });
  return out;
}

G.AS_ASK = { KINDS: KINDS, PERSON: PERSON, kindOf: kindOf, kindName: kindName, read: read, today: today, opened: opened, current: current, next: next, shuffled: shuffled, carry: carry, counts: counts, isInt: isInt };
})(typeof window === 'undefined' ? globalThis : window);
