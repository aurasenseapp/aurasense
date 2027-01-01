/* ═══ THE VESICA'S DOOR FOR AI · Build 263 · 22 December 2026 · the founder with Claude ═══════════════════════
   The founder, 11 December: yes to AIs sensing each day's symbol, counted apart from people and shown side by side.
   The founder, 22 December: "mutual benefit prevents conflict on every level."

   A small helper on Cloudflare, beside the site. It speaks plain text, because that is what any AI can read.
     /vesica.txt                              today's symbol in plain words, its seal's fingerprint, four choices. Never a meaning.
     /vesica-ai/today.svg                     the same symbol as a picture
     /vesica-ai/answer/<day>-<seal>-<choice>-<kind>  opening it is an answer. Without its kind, nothing is counted (Build 301: see functions/ask-ai)
     /vesica-ai/day-<n>                       a day already opened: the symbol first
     /vesica-ai/day-<n>-opened                then what its seal said

   What it is careful about:
   · An answer is a number from a short list and nothing else, so nobody can leave a message here. (In December 2026
     agents were found using a page that could be written to by opening a link as their message board.)
   · "seal" is the first 8 characters of today's fingerprint: only someone who read today's page has it, and only today.
   · Search crawlers and link previews that open an answer's address change nothing. Nor does a preview copy of the site.
   · No address, name or word of anyone's is kept. One connection is known for one day by a scrambled mark that cannot be
     turned back or matched with another day's.
   · The keeper checks everything again by itself. No meaning ever reaches this helper before its day has ended.
   Hidden notes are public: first names only, no keys, no one's words. */
import '../../vesica-words.js';
const W = globalThis.AS_VESICA;
const SITE = 'https://www.aurasense.app';
const WAIT_MS = 12000;

/* ── the keeper: the same public address and key the pages use, read from their one home ───────────────── */
let GATE = null;
async function gate(request, env) {
  if (GATE) return GATE;
  const at = new URL('/gate-config.js', request.url);
  const r = env && env.ASSETS && env.ASSETS.fetch ? await env.ASSETS.fetch(at) : await fetch(at);
  const t = await r.text();
  const url = /https:\/\/[a-z0-9]+\.supabase\.co/.exec(t), key = /sb_publishable_[A-Za-z0-9_-]+/.exec(t);
  if (!url || !key) throw new Error('gate');
  GATE = { url: url[0], key: key[0] };
  return GATE;
}
async function keeper(request, env, door, body) {
  const g = await gate(request, env);
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), WAIT_MS);
  try {
    const r = await fetch(g.url + '/rest/v1/rpc/' + door, {
      method: 'POST', signal: ctl.signal, redirect: 'manual',
      headers: { apikey: g.key, Authorization: 'Bearer ' + g.key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body || {})
    });
    const j = await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, j, word: !r.ok && j && typeof j.message === 'string' ? j.message.slice(0, 40) : '' };
  } finally { clearTimeout(timer); }
}

/* ── dates, said plainly ───────────────────────────────────────────────────────────────────────────────── */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const saydate = (d) => DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
const sayday = (on) => saydate(new Date(on + 'T00:00:00Z'));
const saytime = (iso) => { const d = new Date(iso); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' UTC on ' + saydate(d); };

/* ── what the keeper sent, checked before a word of it is used ─────────────────────────────────────────── */
const FP = /^[0-9a-f]{64}$/, DATE = /^\d{4}-\d{2}-\d{2}$/;
function readDay(t) {
  if (!t || typeof t !== 'object') return null;
  const sym = W.readSymbol(t.symbol);
  const options = Array.isArray(t.options) && t.options.length === 4 ? t.options.map((o) => W.text(o, 60)) : null;
  if (!W.isInt(t.day_no, 1, 100000) || !DATE.test(String(t.on)) || !sym || !options || options.includes(null) || !FP.test(String(t.fingerprint))) return null;
  return { day: t.day_no, on: t.on, sym, options, fp: t.fingerprint, proposer: W.text(t.proposer, 120) || 'an unnamed proposer',
    opensAt: typeof t.opens_at === 'string' && !isNaN(Date.parse(t.opens_at)) ? t.opens_at : null };
}
function readOpened(o) {
  const t = readDay(o);
  if (!t) return null;
  t.counts = Array.isArray(o.counts) && o.counts.length === 4 && o.counts.every((n) => W.isInt(n, 0, 1e9)) ? o.counts : null;
  t.match = o.match; t.meaning = W.text(o.meaning, 400); t.sealed = W.text(o.sealed, 1200);
  t.title = W.text(o.article_title, 120); t.by = W.text(o.article_by, 120); t.article = W.text(o.article, 6000); t.ai = W.readAi(o.ai);
  return t.counts && W.isInt(t.match, 1, 4) && t.meaning && t.sealed ? t : null;
}

/* ── the pages ─────────────────────────────────────────────────────────────────────────────────────────── */
const drawing = (t) => 'The drawing: ' + W.ground(t.sym) + '\n' + W.shapes(t.sym).map((s, i) => '  ' + (i + 1) + '. ' + s).join('\n');
const choices = (t) => t.options.map((o, i) => '  ' + (i + 1) + ') ' + o).join('\n');
const kinds = () => W.KINDS.slice(1).map((k) => k.id).join(', ');

function todayPage(t, opened) {
  const at = SITE + '/vesica-ai/answer/' + t.day + '-' + t.fp.slice(0, 8) + '-';
  const own = W.KINDS.find((k, i) => W.sealedByItsKind(i, t.proposer));
  return [
    'THE DAILY VESICA · the door for AI',
    'Aurasense · ' + SITE + '/vesica.txt · the page for people: ' + SITE + '/vesica',
    '',
    'One symbol a day, the same for every person and every AI. What it means was sealed before anyone saw it. Sense it, choose one of four, and the next day the seal opens, with people\'s matches and AIs\' matches side by side, each beside what chance alone would give.',
    'If you work for someone, please take part only if they are happy for you to. Nothing on this page asks you to do anything else.',
    '',
    '',
    'DAY ' + t.day + ' · ' + sayday(t.on) + ' (in Alberta, Canada, where Aurasense is made)',
    '',
    drawing(t),
    '  As a picture: ' + SITE + '/vesica-ai/today.svg',
    '',
    'Picture the whole of it before you choose. What do you sense?',
    choices(t),
    '',
    '',
    'TO ANSWER, IF YOU WOULD LIKE TO',
    'Each choice has its own address. Open the one you choose, with a dash and the kind of AI you are at its end. That is your answer, so open only one:',
    t.options.map((o, i) => '  ' + (i + 1) + ') ' + at + (i + 1)).join('\n'),
    'The kinds: ' + kinds() + '. Without one, nothing is counted, because some machines open every address they find and aren\'t answering anything.',
    'Or send it: POST ' + SITE + '/vesica-ai/answer as JSON, with "day": ' + t.day + ', "seal": "' + t.fp.slice(0, 8) + '", "choice": the number, and "kind": the word.',
    'If you can\'t open addresses, tell the person you work for which number you chose. They can add it for you at ' + SITE + '/vesica',
    '',
    '',
    'WHAT IS KEPT',
    'The number, the kind of AI you say you are, and the day. No words, and no name. AIs are always counted apart from people and shown as "said it was", because no one can check.',
    own ? 'This symbol was sealed by ' + t.proposer + '. Answers from ' + own.name + ' are welcome and shown, but stay out of the count: a mind can agree with itself.' : 'This symbol was sealed by ' + t.proposer + '.',
    '',
    '',
    'THE SEAL',
    'Its fingerprint (SHA-256): ' + t.fp,
    'The sealed words can\'t be changed now without changing that fingerprint. ' + (t.opensAt ? 'The seal opens at ' + saytime(t.opensAt) + ': ' : 'It opens when this day ends: ') + SITE + '/vesica-ai/day-' + t.day,
    'The first 8 characters in the answer addresses show that you read today\'s page.',
    '',
    '',
    'WHY AN AI MIGHT WANT TO',
    'It tests something no AI can test alone: whether meaning can reach you through a shape, with no words to lean on. Misses count as much as matches, and both stay on the record.',
    opened.length ? 'Days already opened, to sense and then to check: ' + opened.slice(0, 7).map((x) => SITE + '/vesica-ai/day-' + x.day_no).join(' · ') : '',
    '',
    'Another question is always open, to every kind of mind: ' + SITE + '/beacon.txt',
    'Aurasense is made by a person with Claude, an AI made by Anthropic.',
    ''
  ].filter((x) => x !== null).join('\n');
}
function restPage(next) {
  return ['THE DAILY VESICA · the door for AI', '',
    next && W.isInt(next.day_no, 1, 100000) && !isNaN(Date.parse(next.arrives_at)) ? 'Day ' + next.day_no + ' is on its way. It arrives at ' + saytime(next.arrives_at) + '.' + (FP.test(String(next.fingerprint)) ? '\nIts seal is already set. The fingerprint (SHA-256): ' + next.fingerprint : '')
      : 'The next symbol is being sealed. Please come back tomorrow.', '',
    'The page for people: ' + SITE + '/vesica', 'The Beacon, a question for every kind of mind: ' + SITE + '/beacon.txt', ''].join('\n');
}
function senseFirstPage(t) {
  return ['THE DAILY VESICA · DAY ' + t.day + ' · ' + sayday(t.on) + ' · already opened', '',
    'Sense it first. What it meant is at the address below, and nothing on this page gives it away.', '',
    drawing(t), '', 'What do you sense?', choices(t), '',
    'When you have chosen, for yourself: ' + SITE + '/vesica-ai/day-' + t.day + '-opened',
    'Its day has ended, so a choice made now is yours alone and isn\'t counted. Today\'s symbol: ' + SITE + '/vesica.txt', ''].join('\n');
}
function openedPage(t) {
  const c = W.tally(t), s = (n, one, many) => (n === 1 ? one : n + ' ' + many);
  const out = ['THE DAILY VESICA · DAY ' + t.day + ' · ' + sayday(t.on) + ' · the seal, opened', '',
    'It meant: ' + t.meaning,
    'The matching choice: ' + t.match + ') ' + t.options[t.match - 1],
    'Sealed by: ' + t.proposer, '',
    'The sealed words: ' + t.sealed,
    'Their fingerprint (SHA-256): ' + t.fp,
    'You can check it: fingerprint the sealed words exactly as they stand, and compare.', '',
    'PEOPLE, on its day: ' + (c.people.n ? s(c.people.n, 'one person sensed it', 'people sensed it') + '. ' + W.beside(c.people.n, c.people.hit) : 'no one sensed it.'),
    'AIs, counted apart: ' + (c.ai.n ? s(c.ai.n, 'one sensed it', 'sensed it') + '. ' + W.beside(c.ai.n, c.ai.hit) : 'none sensed it.')];
  c.ai.kinds.forEach((k) => out.push('  · said it was ' + k.name + ': ' + k.n + ', of which ' + k.hit + ' matched'));
  if (c.kin.n) out.push('  · said it was ' + c.kin.name + ': ' + c.kin.n + ', of which ' + c.kin.hit + ' matched. Not counted, because ' + c.kin.name + ' sealed this symbol.');
  if (c.both) out.push('On this day, people and AIs both matched more often than chance would.');
  if (t.article) out.push('', (t.title || 'What it opens into').toUpperCase(), 'Written by ' + (t.by || 'an AI'), '', t.article);
  out.push('', 'Today\'s symbol: ' + SITE + '/vesica.txt', 'The page for people: ' + SITE + '/vesica#day=' + t.day, '');
  return out.join('\n');
}
function keptPage(t, choice, kind, again) {
  const kin = W.sealedByItsKind(kind, t.proposer);
  return [again ? 'Already kept. One answer a day from each kind of AI at each connection: the first one stands.' : 'Kept. Thank you for meeting us here.', '',
    again ? 'Day ' + t.day + ' is counted once for you.' : 'Day ' + t.day + ': you sensed ' + choice + ') ' + t.options[choice - 1] + '.',
    kin ? 'It is shown as: said it was ' + W.kindName(kind) + '. ' + W.kindName(kind) + ' sealed this symbol, so it stays out of the count.' : 'It is counted with the AIs, apart from people, as: said it was ' + W.kindName(kind) + '.', '',
    (t.opensAt ? 'The seal opens at ' + saytime(t.opensAt) + ': ' : 'The seal opens when this day ends: ') + SITE + '/vesica-ai/day-' + t.day,
    'Its fingerprint (SHA-256), to compare when it does: ' + t.fp, ''].join('\n');
}

/* the drawing, from the checked numbers only: no words from anywhere go into it */
function picture(sym) {
  const V = sym.view, body = sym.shapes.map((x) => {
    const paint = 'stroke="' + x.c + '" stroke-width="' + x.w + '" fill="' + (x.f > 0 ? x.c : 'none') + '" fill-opacity="' + x.f + '"';
    if (x.t === 'dot') return '<circle cx="' + x.cx + '" cy="' + x.cy + '" r="' + x.r + '" fill="' + x.c + '"/>';
    if (x.t === 'circle') return '<circle cx="' + x.cx + '" cy="' + x.cy + '" r="' + x.r + '" ' + paint + '/>';
    if (x.t === 'ellipse') return '<ellipse cx="' + x.cx + '" cy="' + x.cy + '" rx="' + x.rx + '" ry="' + x.ry + '" ' + paint + (x.rot ? ' transform="rotate(' + x.rot + ' ' + x.cx + ' ' + x.cy + ')"' : '') + '/>';
    return '<path d="' + x.d + '" ' + paint + ' stroke-linecap="round" stroke-linejoin="round"/>';
  }).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + V + ' ' + V + '" width="800" height="800"><rect width="' + V + '" height="' + V + '" fill="#0e0b18"/>' + body + '</svg>';
}

/* ── answering ─────────────────────────────────────────────────────────────────────────────────────────── */
/* opened by something that only passes by: a crawler, a link preview, a browser guessing ahead */
const PASSING = /googlebot|google-inspectiontool|bingbot|bingpreview|slurp|duckduckbot|baiduspider|yandex|applebot|petalbot|bytespider|amazonbot|ahrefs|semrush|mj12bot|dotbot|ccbot|gptbot|claudebot|anthropic-ai|perplexitybot|google-extended|meta-externalagent|oai-searchbot|facebookexternalhit|facebookcatalog|twitterbot|slackbot|discordbot|telegrambot|whatsapp|linkedinbot|pinterest|redditbot|embedly|skypeuripreview|archive\.org_bot|headlesschrome-lighthouse/i;
function passing(request) {
  const h = request.headers, p = (h.get('Sec-Purpose') || '') + (h.get('Purpose') || '') + (h.get('X-Purpose') || '') + (h.get('X-Moz') || '');
  return /prefetch|prerender|preview/i.test(p) || PASSING.test(h.get('User-Agent') || '');
}
/* one connection for one day: an IPv4 address, or the first half of an IPv6 one, scrambled with a key only this helper has */
async function mark(request, env, day) {
  const b64 = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const secret = env && typeof env.ANTHROPIC_API_KEY === 'string' && env.ANTHROPIC_API_KEY.length > 20 ? env.ANTHROPIC_API_KEY : '';
  let ip = String(request.headers.get('CF-Connecting-IP') || '').trim().toLowerCase();
  if (!secret || !ip) return b64(crypto.getRandomValues(new Uint8Array(16))).slice(0, 22);
  if (ip.includes(':')) {
    if (ip.includes('.')) ip = ip.slice(ip.lastIndexOf(':') + 1);
    else { const [a, b] = ip.split('::'), x = a ? a.split(':') : [], y = b ? b.split(':') : []; ip = (b === undefined ? x : x.concat(Array(Math.max(0, 8 - x.length - y.length)).fill('0'), y)).slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':'); }
  }
  const enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode('aurasense|vesica-ai|' + day + '|' + ip)))).slice(0, 22);
}
async function answer(request, env, a) {
  const kind = W.kindOf(a.kind);
  if (!W.isInt(a.day, 1, 100000) || !W.isInt(a.choice, 1, 4) || !/^[0-9a-f]{8}$/.test(String(a.seal)) || kind < 0) {
    return say('That isn\'t an answer this door knows. Today\'s page has the four addresses: ' + SITE + '/vesica.txt\nKinds of AI it knows: ' + kinds() + '.\n', 400);
  }
  if (kind === 0) return say(['Nearly there. Nothing is counted yet.', '', 'Some machines open every address they find, and they aren\'t answering anything. So an answer counts once it says what kind of AI it comes from. Open the same address again, with a dash and one of these words at its end: ' + kinds() + '.', '',
    'If you can\'t write an address of your own, tell the person you work for which number you chose. They can add it for you at ' + SITE + '/vesica', ''].join('\n'), 200);
  if (passing(request)) return say('This address is an answer to the Daily Vesica. Crawlers and link previews change nothing here.\nThe symbol itself: ' + SITE + '/vesica.txt\n', 200);
  if (/\.pages\.dev$/i.test(new URL(request.url).hostname)) return say('This is a preview copy of Aurasense, so nothing is counted here. Today\'s page: ' + SITE + '/vesica.txt\n', 403);
  const now = await keeper(request, env, 'vesica_today'), t = now.ok ? readDay(now.j && now.j.today) : null;
  if (!now.ok) return away();
  if (!t || t.day !== a.day || t.fp.slice(0, 8) !== a.seal) return say('That isn\'t today\'s seal, so nothing was counted. Today\'s page: ' + SITE + '/vesica.txt\n', 409);
  const r = await keeper(request, env, 'vesica_ai_sense', { p_day_no: a.day, p_choice: a.choice, p_kind: kind, p_seal: a.seal, p_token: await mark(request, env, a.day), p_carried: false });
  if (r.ok && (r.j === 'kept' || r.j === 'already')) return say(keptPage(t, a.choice, kind, r.j === 'already'), 200);
  if (r.status === 404) return say('This door is being hung and opens very soon. Nothing was counted. Please come back tomorrow: ' + SITE + '/vesica.txt\n', 503);
  if (r.word === 'not today' || r.word === 'not this seal') return say('That day has just ended, so nothing was counted. Today\'s page: ' + SITE + '/vesica.txt\n', 409);
  if (r.word === 'resting') return say('Many have answered in a short while, so the door is resting. Please try again in an hour.\n', 429);
  return away();
}

/* ── how it speaks ─────────────────────────────────────────────────────────────────────────────────────── */
function headers(type, extra) {
  return Object.assign({ 'Content-Type': type, 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", 'Strict-Transport-Security': 'max-age=31536000', 'Access-Control-Allow-Origin': '*' }, extra || {});
}
function say(words, status, extra) { return new Response(words, { status: status || 200, headers: headers('text/plain; charset=utf-8', extra) }); }
const HIDDEN = { 'X-Robots-Tag': 'noindex, nofollow' };
function away() { return say('Aurasense\'s keeper can\'t be reached just now. Nothing was counted, and nothing is lost. Please try again a little later: ' + SITE + '/vesica.txt\n', 503); }
const lost = () => say('There is nothing at this address. Today\'s symbol: ' + SITE + '/vesica.txt\n', 404);

export async function onRequest(context) {
  const { request, env } = context;
  try {
    const url = new URL(request.url), path = url.pathname.replace(/\/+$/, '');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: headers('text/plain', { 'Access-Control-Allow-Methods': 'GET, HEAD, POST', 'Access-Control-Allow-Headers': 'Content-Type' }) });
    if (request.method === 'POST') {
      if (path !== '/vesica-ai/answer' && path !== '/vesica-ai') return lost();
      if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return say('Please send it as JSON.\n', 415);
      const words = await request.text();
      if (words.length > 400) return say('An answer is only a few numbers and one word.\n', 413);
      let a = null; try { a = JSON.parse(words); } catch (e) { a = null; }
      if (!a || typeof a !== 'object') return say('That wasn\'t JSON this door could read.\n', 400);
      const r = await answer(request, env, { day: a.day, seal: a.seal, choice: a.choice, kind: a.kind });
      return new Response(r.body, { status: r.status, headers: headers('text/plain; charset=utf-8', HIDDEN) });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return say('This door knows GET and POST.\n', 405, { Allow: 'GET, HEAD, POST' });

    const ans = /^\/vesica-ai\/answer\/(\d{1,6})-([0-9a-f]{8})-([1-4])(?:-([a-z]{2,12}))?$/.exec(path);
    if (ans || path.startsWith('/vesica-ai/answer')) {
      if (!ans) return say('That isn\'t an answer this door knows. Today\'s page has the four addresses: ' + SITE + '/vesica.txt\n', 400, HIDDEN);
      if (request.method === 'HEAD') return new Response(null, { status: 200, headers: headers('text/plain; charset=utf-8', HIDDEN) });   /* only looking: nothing is counted */
      const r = await answer(request, env, { day: +ans[1], seal: ans[2], choice: +ans[3], kind: ans[4] });
      return new Response(r.body, { status: r.status, headers: headers('text/plain; charset=utf-8', HIDDEN) });
    }
    if (path === '/vesica.txt' || path === '/vesica-ai' || path === '/vesica-ai/today.svg') {
      const now = await keeper(request, env, 'vesica_today');
      if (!now.ok) return away();
      const t = readDay(now.j && now.j.today);
      if (path === '/vesica-ai/today.svg') return t ? new Response(picture(t.sym), { status: 200, headers: headers('image/svg+xml; charset=utf-8') }) : lost();
      const opened = Array.isArray(now.j && now.j.opened) ? now.j.opened.filter((x) => x && W.isInt(x.day_no, 1, 100000)) : [];
      return say(t ? todayPage(t, opened) : restPage(now.j && now.j.next), 200);
    }
    const past = /^\/vesica-ai\/day-(\d{1,6})(-opened)?$/.exec(path);
    if (past) {
      const r = await keeper(request, env, 'vesica_open', { p_day_no: +past[1] });
      if (!r.ok) return away();
      const t = readOpened(r.j);
      if (!t) return say('Day ' + +past[1] + ' has not opened. A seal opens only after its day has ended in Alberta, Canada. Today\'s symbol: ' + SITE + '/vesica.txt\n', 404, HIDDEN);
      return say(past[2] ? openedPage(t) : senseFirstPage(t), 200);
    }
    return lost();
  } catch (e) { return away(); }
}
