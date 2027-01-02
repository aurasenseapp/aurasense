/* A small stand-in for Cloudflare Pages, for tests only · Build 263 · 22 December 2026
   Serves the real files of this repository, runs its real helpers (functions/), and sends every call they make to a
   pretend keeper and other pretend neighbours on this computer. A helper that tries to reach anywhere else fails the test.
   Usage: node tests/pages/pages_stand_in.mjs <repository> <port> <address of the pretend neighbours> */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(process.argv[2]), PORT = +process.argv[3], NEIGHBOURS = process.argv[4];
const KEEPER = /https:\/\/[a-z0-9]+\.supabase\.co/.exec(fs.readFileSync(path.join(ROOT, 'gate-config.js'), 'utf8'))[0] + '/rest/v1/rpc/';
const real = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  const url = String(u && u.url ? u.url : u);
  const to = url.startsWith(KEEPER) ? '/rpc/' + url.slice(KEEPER.length)
    : url.startsWith('https://www.moltbook.com/') ? '/moltbook' + url.slice('https://www.moltbook.com'.length)
    : url.startsWith('https://api.anthropic.com/') ? '/claude' + url.slice('https://api.anthropic.com'.length) : null;
  if (!to) throw new Error('a helper tried to reach somewhere it should not: ' + url);
  return real(NEIGHBOURS + to, o);
};
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
function file(p) {
  p = decodeURIComponent(p); if (p.endsWith('/')) p += 'index.html';
  for (const c of [p, p + '.html']) { const f = path.join(ROOT, c); if (f.startsWith(ROOT + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile()) return f; }
  return null;
}
function asset(u) {
  const f = file(new URL(u).pathname);
  return f ? new Response(fs.readFileSync(f), { headers: { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' } }) : new Response('not found', { status: 404 });
}
/* Build 272 · a pretend Cloudflare cache, for the Mirror's gentle limit. It keeps what it is told to, for as long as it is told to */
const kept = new Map(); let ahead = 0;
if (!process.env.NO_PRETEND_CACHE) globalThis.caches = { default: {      /* Build 276: the Moltbook test turns its clock by hand, so it asks for none */
  match: async (r) => { const k = kept.get(r.url); return k && k.until > Date.now() + ahead ? new Response(k.body) : undefined; },
  put: async (r, v) => { const m = /max-age=(\d+)/.exec(v.headers.get('Cache-Control') || ''); kept.set(r.url, { body: await v.text(), until: Date.now() + ahead + (m ? +m[1] : 0) * 1000 }); },
  delete: async (r) => kept.delete(r.url)
} };
const env = { ASSETS: { fetch: async (u) => asset(u && u.url ? u.url : u) } };
if (process.env.PRETEND_CLAUDE_KEY) env.ANTHROPIC_API_KEY = process.env.PRETEND_CLAUDE_KEY;
const load = async (f) => { const p = path.join(ROOT, 'functions', f); return fs.existsSync(p) ? (await import(pathToFileURL(p).href)).onRequest : null; };
const helpers = [[/^\/vesica\.txt$/, await load('vesica.txt.js')], [/^\/ask\.txt$/, await load('ask.txt.js')], [/^\/ask-ai(\/|$)/, await load('ask-ai/[[path]].js')], [/^\/kindness\.txt$/, await load('kindness.txt.js')], [/^\/glad(\/|$)/, await load('glad/[[path]].js')], [/^\/vesica-ai(\/|$)/, await load('vesica-ai/[[path]].js')], [/^\/api\/moltbook$/, await load('api/moltbook.js')], [/^\/api\/mirror$/, await load('api/mirror.js')]];
http.createServer(async (q, s) => {
  const chunks = []; for await (const c of q) chunks.push(c);
  const host = q.headers['x-test-host'] || 'www.aurasense.app', p = q.url.split('?')[0], found = helpers.find(([re, run]) => run && re.test(p));
  let r;
  if (found) {
    const h = new Headers(q.headers); h.delete('host'); if (h.get('origin') === 'http://127.0.0.1:' + PORT) h.set('origin', 'https://' + host);   /* our own page is our own page here too (Build 295) */
    r = await found[1]({ request: new Request('https://' + host + q.url, { method: q.method, headers: h, body: chunks.length && q.method !== 'GET' && q.method !== 'HEAD' ? Buffer.concat(chunks) : undefined }), env, waitUntil() {} });
  } else r = asset('https://' + host + q.url);
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(q.method === 'HEAD' ? undefined : Buffer.from(await r.arrayBuffer()));
}).listen(PORT, '127.0.0.1', () => console.log('ready'));
