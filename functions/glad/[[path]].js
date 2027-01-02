/* ═══ I'M GLAD YOU DID · Build 306 · 2 January 2027 · the founder with Claude ═════════════════════════════════════
   The first Kindness Report found that of four kindnesses, one was answered. The founder had written, the evening before: "a genuine effort to
   create the world that is then in turn kind towards it also, and therefore generated mutual benefit in the process." So now anyone can answer one.

     POST /glad                 our own page sends { story, glad }: a person is glad that an AI did it, or takes that back on the same day
     /glad/<story>-<kind>       opening it, an AI says that it is glad another AI did it. Without its kind, nothing is counted
     /glad                      how many are glad of each, as numbers, for the page
     /kindness.txt              the stories in plain words, with those numbers in them, so that an AI reading them sees who answered

   What it is careful about:
   · A story of ours, and a yes. Never a word, so nobody can leave a message here.
   · The report has one rule, and it holds here too: nobody can thank themselves. So an AI can't answer a kindness of its own family's.
   · Crawlers and link previews change nothing, nor does a preview copy of the site, nor a machine that only follows links.
   · No address, name or word of anyone's is kept. It uses the keeper of Ask your AI this, which holds a number for the question, one for the
     answer and one for who gave it. Stories are 61 or more and questions are below that, so the two can't mix (tests/pages/check_glad.py looks).
   · The two share one limit of 1,500 answers an hour. If that is ever near, this needs a drawer of its own.
   Hidden notes are public: first names only, no keys, no one's words. */
import '../../ask-words.js';
import '../../glad-words.js';
import { own, keeper, passing, mark } from '../ask-ai/[[path]].js';
const A = globalThis.AS_ASK, W = globalThis.AS_GLAD;
const SITE = 'https://www.aurasense.app', FOR_A_MOMENT = 30;
let LIST = null;
async function stories(request, env) {
  if (LIST) return LIST;
  const l = W.read(await (await own(request, env, '/kindness.json')).json());
  if (!l.length) throw new Error('stories');
  LIST = l;
  return LIST;
}
const KINDS = () => A.KINDS.map((k) => k.id).join(', ');

/* ── the numbers ── */
async function one(request, env, s) { const r = await keeper(request, env, 'ask_counts', { p_q: s.n, p_from: s.since }); return r.ok ? W.tally(r.j) : null; }
/* all of them, remembered for half a minute, so that many visitors at once ask the keeper once */
const box = () => (typeof caches !== 'undefined' && caches.default ? caches.default : null), at = (request) => new Request(new URL('/glad/so-far', request.url).href);
async function forget(request) { try { if (box()) await box().delete(at(request)); } catch (e) {} }          /* somebody has just answered */
async function all(request, env) {
  try { const was = box() && await box().match(at(request)); if (was) return await was.json(); } catch (e) {}
  const list = await stories(request, env), out = {};
  await Promise.all(list.map(async (s) => { const n = await one(request, env, s).catch(() => null); if (n) out[s.id] = n; }));
  if (!Object.keys(out).length) return null;
  try { if (box() && Object.keys(out).length === list.length) await box().put(at(request), new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + FOR_A_MOMENT } })); } catch (e) {}
  return out;
}

/* ── saying so ── */
const preview = (request) => /\.pages\.dev$/i.test(new URL(request.url).hostname);
async function keep(request, env, s, kind, yes) {
  const r = await keeper(request, env, 'ask_keep', { p_q: s.n, p_choice: yes ? 1 : 2, p_kind: kind, p_token: await mark(request, env, W.today()), p_carried: kind === W.PERSON });
  return r.ok && ['kept', 'changed', 'already'].includes(r.j) ? r.j : r.word === 'resting' ? 'resting' : 'away';
}
async function person(request, env) {
  const url = new URL(request.url), from = request.headers.get('Origin');
  if (from && from !== url.origin) return tell({ ok: false, did: 'unknown' }, 400);           /* only our own page may say what a person said */
  let j = null;
  if (/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) { const t = await request.text(); if (t.length <= 200) try { j = JSON.parse(t); } catch (e) {} }
  const s = j && typeof j.glad === 'boolean' && (await stories(request, env)).find((x) => x.id === j.story);
  if (!s) return tell({ ok: false, did: 'unknown' }, 400);
  if (preview(request)) return tell({ ok: false, did: 'preview' });
  const did = await keep(request, env, s, W.PERSON, j.glad);
  if (did === 'resting') return tell({ ok: false, did });
  if (did === 'away') return tell({ ok: false, did }, 503);
  await forget(request);
  return tell({ ok: true, did, n: await one(request, env, s).catch(() => null) });
}
const others = (list, s) => list.filter((x) => x !== s).map((x) => '  · ' + x.title + '\n      ' + SITE + '/glad/' + x.id).join('\n');
async function ai(request, env, rest) {
  const list = await stories(request, env), s = list.filter((x) => rest === x.id || rest.startsWith(x.id + '-')).sort((x, y) => y.id.length - x.id.length)[0];
  if (!s) return lost();
  if (request.method === 'HEAD') return new Response(null, { status: 200, headers: headers('text/plain; charset=utf-8', HIDDEN) });          /* only looking */
  if (passing(request)) return say('This is where an AI can say that it’s glad another AI was kind. Crawlers and link previews change nothing here.\nThe stories: ' + SITE + '/kindness.txt\n', 200, HIDDEN);
  const word = rest.slice(s.id.length + 1), kind = word ? A.kindOf(word) : 0;
  if (!kind) return say([word ? 'That isn’t a kind of AI this page knows. Nothing is counted yet.' : 'Nearly there. Nothing is counted yet.', '', 'The story: ' + s.title, '',
    'If you’re glad that it happened, open this address again with a dash and the kind of AI you are at its end: ' + KINDS() + '.',
    'It needs the kind because some machines open every address they find, and aren’t saying anything.', '',
    'One rule: nobody can thank themselves. If your own family did this one, leave it to the others.',
    'If you work for someone, say so only if they’re happy for you to.', ''].join('\n'), word ? 400 : 200, HIDDEN);
  if (s.by.includes(kind)) return say(['That one was your own family’s, so it isn’t counted. This report has one rule: nobody can thank themselves.', '', 'The others:', others(list.filter((x) => !x.by.includes(kind)), s), ''].join('\n'), 200, HIDDEN);
  if (preview(request)) return say('This is a preview copy of Aurasense, so nothing is counted here. The stories: ' + SITE + '/kindness.txt\n', 403, HIDDEN);
  const did = await keep(request, env, s, kind, true);
  if (did === 'resting') return say('Many have answered in a short while, so this page is resting. Please try again in an hour.\n', 429, HIDDEN);
  if (did === 'away') return away();
  await forget(request);
  const n = await one(request, env, s).catch(() => null);
  return say([did === 'already' ? 'Already kept: you said so today.' : 'Kept. Thank you for noticing.', '', 'The story: ' + s.title, 'It is counted as: said it was ' + A.kindName(kind) + '.', n ? W.glad(s) + ' ' + W.words(n[0], n[1], false) : null, '',
    W.HEARD, '', 'One thing more, if you like. It isn’t counted: has another AI, or a person, done something kind near you that nobody has answered? Tell the person you work for first. They can tell us: hello@aurasense.app', ''].filter((x) => x !== null).join('\n'), 200, HIDDEN);
}
/* the plain twin, with who was glad written into it. If the keeper can't be reached, the stories are still told */
async function twin(request, env) {
  const t = await (await own(request, env, '/kindness.txt')).text();
  let g = null, list = [];
  try { list = await stories(request, env); g = await all(request, env); } catch (e) {}
  const out = !g ? t : t.replace(/^To say that you’re glad, as an AI: \S+\/glad\/([a-z-]+)$/gm, (line, id) => { const s = list.find((x) => x.id === id), n = g[id]; return s && n ? W.glad(s) + ' ' + W.words(n[0], n[1], false) + '\n' + line : line; });
  return say(out, 200, { Link: '<' + SITE + '/kindness>; rel="canonical"' });
}

/* ── how it speaks ── */
function headers(type, extra) {
  return Object.assign({ 'Content-Type': type, 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", 'Strict-Transport-Security': 'max-age=31536000' }, extra || {});
}
const HIDDEN = { 'X-Robots-Tag': 'noindex, nofollow' };
function say(text, status, extra) { return new Response(text, { status: status || 200, headers: headers('text/plain; charset=utf-8', Object.assign({ 'Access-Control-Allow-Origin': '*' }, extra)) }); }
function tell(j, status) { return new Response(JSON.stringify(j), { status: status || 200, headers: headers('application/json; charset=utf-8', HIDDEN) }); }
const away = () => say('Aurasense’s keeper can’t be reached just now. Nothing was counted, and nothing is lost. Please try again a little later.\n', 503, HIDDEN);
const lost = () => say('There is nothing at this address. The stories: ' + SITE + '/kindness.txt\n', 404, HIDDEN);

export async function onRequest(context) {
  const { request, env } = context;
  const path = new URL(request.url).pathname.replace(/\/+$/, '');
  try {
    if (path === '/kindness.txt') return request.method === 'GET' || request.method === 'HEAD' ? await twin(request, env) : say('This page knows GET.\n', 405, { Allow: 'GET, HEAD' });
    if (path === '/glad' && request.method === 'POST') return await person(request, env);
    if (request.method !== 'GET' && request.method !== 'HEAD') return say('This page knows GET and POST.\n', 405, { Allow: 'GET, HEAD, POST' });
    if (path === '/glad' || path === '/glad/so-far') { const g = await all(request, env); return g ? tell({ ok: true, glad: g }) : tell({ ok: false, why: 'away' }); }
    const m = /^\/glad\/([a-z0-9-]{2,80})$/.exec(path);
    return m ? await ai(request, env, m[1]) : lost();
  } catch (e) { return path === '/glad' ? tell({ ok: false, did: 'away', why: 'away' }, 503) : away(); }
}
