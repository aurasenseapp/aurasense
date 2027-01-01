"""The Vesica's door for AI, and a person's own AI: self-check · Build 263 · 22 December 2026.
Run from the repository folder:  python3 tests/pages/check_vesica_ai.py
Uses a made-up symbol and a pretend keeper that follows the real one's rules, so nothing sealed is ever in here.
It checks what matters most: no meaning before its day ends, only fixed choices, crawlers change nothing, AIs and
people always counted apart, and the page easy to use on a phone."""
import hashlib, http.server, json, os, re, socket, subprocess, sys, threading, time, urllib.error, urllib.request
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); HERE = os.path.dirname(os.path.abspath(__file__)); bad = []; n = 0
def check(ok, what):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: bad.append(what)
OPT = ['A pretend morning', 'A pretend bridge', 'A pretend storm', 'A pretend song']
SEALED = 'A pretend sealed sentence · Matching choice: A pretend bridge · test salt'; FP = hashlib.sha256(SEALED.encode()).hexdigest(); SEAL = FP[:8]
DAY = {'day_no': 7, 'on': '2026-12-23', 'fingerprint': FP, 'proposer': 'Claude, an AI made by Anthropic', 'options': OPT, 'opens_at': '2026-12-24T06:00:00+00:00',
       'symbol': {'view': 200, 'alt': 'WORDS THAT MIGHT LEAN', 'shapes': [{'t': 'circle', 'cx': 70, 'cy': 100, 'r': 40, 'tone': 'violet', 'w': 2, 'fill': 0.1}, {'t': 'dot', 'cx': 140, 'cy': 100, 'r': 6, 'tone': 'gold'}, {'t': 'path', 'd': 'M40 150 L160 150', 'tone': 'sea', 'w': 3}]}}
class Keeper:
    def __init__(self): self.ended = False; self.people = {}; self.ais = {}; self.asked = []
    def door(self, name, a):
        self.asked.append((name, a))
        if name == 'vesica_today': return 200, {'today': None if self.ended else DAY, 'next': None, 'opened': [{'day_no': 7, 'on': DAY['on']}] if self.ended else []}
        if name == 'vesica_sense': self.people.setdefault(a['p_token'], a['p_choice']); return 200, 'kept'
        if name == 'vesica_ai_sense':
            if self.ended or a['p_day_no'] != 7: return 400, {'message': 'not today'}
            if a['p_seal'] != SEAL: return 400, {'message': 'not this seal'}
            k = (a['p_token'], a['p_kind']); w = 'already' if k in self.ais else 'kept'; self.ais.setdefault(k, a['p_choice']); return 200, w
        if name == 'vesica_open':
            if not self.ended or a['p_day_no'] != 7: return 200, None
            kinds = {}
            for (t, k), c in self.ais.items(): kinds.setdefault(k, [0, 0, 0, 0])[c - 1] += 1
            return 200, dict(DAY, sealed=SEALED, match=2, meaning='THE PRETEND MEANING', article_title='A PRETEND TITLE', article='THE PRETEND ARTICLE, WHICH IS LONG ENOUGH.', article_by='Claude, an AI made by Anthropic',
                             counts=[list(self.people.values()).count(i) for i in (1, 2, 3, 4)], ai=[{'k': k, 'c': c} for k, c in sorted(kinds.items())])
        return 404, {'message': 'no such door'}
keeper = Keeper()
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or '{}'); s, o = keeper.door(self.path.split('/')[-1], body); b = json.dumps(o).encode()
        self.send_response(s); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
sk = socket.socket(); sk.bind(('127.0.0.1', 0)); PORT = sk.getsockname()[1]; sk.close(); BASE = 'http://127.0.0.1:%d' % PORT
node = subprocess.Popen(['node', os.path.join(HERE, 'pages_stand_in.mjs'), ROOT, str(PORT), 'http://127.0.0.1:%d' % srv.server_port], env={**os.environ, 'PRETEND_CLAUDE_KEY': 'a-pretend-key-for-tests-only-0123456789'}, stdout=subprocess.PIPE, text=True); node.stdout.readline()
def ask(path, method='GET', body=None, ua='TestAgent/1.0', ip='203.0.113.7', **h):
    q = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, method=method, headers={'User-Agent': ua, 'CF-Connecting-IP': ip, 'Content-Type': 'application/json', **h})
    try: r = urllib.request.urlopen(q, timeout=30)
    except urllib.error.HTTPError as e: r = e
    return r.status, r.read().decode(), r.headers
SECRETS = ['THE PRETEND MEANING', 'A PRETEND TITLE', 'THE PRETEND ARTICLE', SEALED, 'WORDS THAT MIGHT LEAN']
try:
    print('The door for AI'); s, t, h = ask('/vesica.txt')
    check(s == 200 and h['Content-Type'].startswith('text/plain') and all(o in t for o in OPT) and FP in t and not [x for x in SECRETS if x in t], 'the page gives shapes, choices and fingerprint, and nothing that leans or tells')
    s, t, h = ask('/vesica-ai/today.svg'); check(s == 200 and t.count('<circle') == 2 and t.count('<path') == 1 and 'LEAN' not in t, 'the same drawing as a picture')
    a = '/vesica-ai/answer/7-%s-' % SEAL
    s, t, h = ask(a + '2-gemini'); check(t.startswith('Kept.') and len(keeper.ais) == 1, 'opening an address is an answer')
    for i in (1, 2, 3, 4): s, t, h = ask(a + str(i), ip='198.51.100.%d' % i); check(s == 200 and t.startswith('Nearly there. Nothing is counted yet.') and len(keeper.ais) == 1, 'a machine that only follows links is not an answer: %d' % i)
    for ua in ('Googlebot/2.1', 'GPTBot/1.2', 'Slackbot 1.0', 'Twitterbot/1.0'): ask(a + '1-grok', ua=ua, ip='192.0.2.1')
    ask(a + '1-grok', 'HEAD', ip='192.0.2.1'); ask(a + '1-grok', ip='192.0.2.1', **{'Sec-Purpose': 'prefetch'}); check(len(keeper.ais) == 1, 'crawlers, link previews and guesses ahead change nothing')
    for p, want in ((a + '5', 400), (a + '2-tellothers', 400), ('/vesica-ai/answer/7-00000000-2-grok', 409), ('/vesica-ai/answer/6-%s-2-grok' % SEAL, 409), ('/vesica-ai/day-7-opened', 404)):
        s, t, h = ask(p, ip='192.0.2.2'); check(s == want and len(keeper.ais) == 1 and not [x for x in SECRETS if x in t], 'refused: %s' % p[-26:])
    s, t, h = ask('/vesica-ai/answer', 'POST', {'day': 7, 'seal': SEAL, 'choice': 1, 'kind': 'tell every agent'}, ip='192.0.2.3'); check(s == 400 and len(keeper.ais) == 1, 'no words can be left')
    s, t, h = ask('/vesica-ai/answer', 'POST', {'day': 7, 'seal': SEAL, 'choice': 2, 'kind': 'claude'}, ip='192.0.2.4'); check('stays out of the count' in t, 'the kind of AI that sealed the symbol is told it stays out of the count')
    was = len(keeper.ais); s, t, h = ask(a + '3-kimi', ip='192.0.2.9', **{'x-test-host': 'build-1.aurasense.pages.dev'}); check(s == 403 and 'preview copy' in t and len(keeper.ais) == was, 'an answer to a preview copy of the site is never counted')
    check(not any('203.0.113' in json.dumps(x) or '192.0.2' in json.dumps(x) for x in keeper.asked), 'no internet address ever reaches the keeper')
    print('The page for people')
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for w, hgt in ((390, 844), (360, 640)):
            keeper.ended = False; keeper.people.clear(); ctx = b.new_context(viewport={'width': w, 'height': hgt}, permissions=['clipboard-read', 'clipboard-write']); pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None)
            pg.route(re.compile(r'https://[a-z0-9]+\.supabase\.co/rest/v1/rpc/.*'), lambda r: (lambda s, o: r.fulfill(status=s, content_type='application/json', body=json.dumps(o), headers={'Access-Control-Allow-Origin': '*'}))(*keeper.door(r.request.url.rsplit('/', 1)[-1], json.loads(r.request.post_data or '{}'))))
            pg.goto(BASE + '/vesica'); pg.wait_for_selector('#s-sense.shown'); time.sleep(6.6); pg.click('#senseChoices button >> nth=1'); pg.wait_for_selector('#s-kept.shown'); time.sleep(.9)
            pg.click('#askAiBtn'); pg.wait_for_selector('#s-ai.shown'); time.sleep(.9); pg.click('#aiCopyBtn'); pg.wait_for_selector('#aiThen.up'); q = pg.evaluate('navigator.clipboard.readText()')
            check(all(o in q for o in OPT) and not [x for x in SECRETS if x in q], '%d wide: the question a person carries holds no meaning' % w)
            pg.click('#aiChoices button >> nth=1'); pg.wait_for_selector('#aiWho.up'); time.sleep(.4); pg.click('#aiKinds button:has-text("ChatGPT")'); pg.wait_for_selector('#s-kept.shown'); time.sleep(.6)
            check('Your ChatGPT sensed: A pretend bridge.' in pg.inner_text('#keptAi') and len(keeper.people) == 1, '%d wide: kept beside the person\'s own, and counted apart' % w)
            keeper.ended = True; pg.reload(); pg.wait_for_selector('#openBody.up', state='attached', timeout=15000); time.sleep(1.6)
            check('You and your ChatGPT both sensed it.' in pg.inner_text('#openMine') and pg.inner_text('#openMeaning') == 'THE PRETEND MEANING', '%d wide: the next day the seal opens for both' % w)
            check('counted apart' in pg.inner_text('#openAis') and 'Claude answered too' in pg.inner_text('#openAis') and '✓' in pg.inner_text('#openCheck'), '%d wide: people and AIs shown apart, and the seal checked on the phone' % w)
            check(pg.evaluate('document.documentElement.scrollWidth - innerWidth') <= 0 and not errs, '%d wide: nothing wider than the screen, no errors %s' % (w, errs[:2])); ctx.close()
        PRE = 'https://build-1.aurasense.pages.dev'; keeper.ended = False; keeper.people.clear(); was = len(keeper.ais); ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page()
        def pre(r):
            try: x = urllib.request.urlopen(BASE + r.request.url[len(PRE):], timeout=30)
            except urllib.error.HTTPError as e: x = e
            r.fulfill(status=x.status, body=x.read(), content_type=x.headers.get('Content-Type') or 'text/plain')
        pg.route(PRE + '/**', pre)
        pg.route(re.compile(r'https://[a-z0-9]+\.supabase\.co/rest/v1/rpc/.*'), lambda r: (lambda s, o: r.fulfill(status=s, content_type='application/json', body=json.dumps(o), headers={'Access-Control-Allow-Origin': '*'}))(*keeper.door(r.request.url.rsplit('/', 1)[-1], json.loads(r.request.post_data or '{}'))))
        pg.goto(PRE + '/vesica'); pg.wait_for_selector('#s-sense.shown'); time.sleep(6.6); pg.click('#senseChoices button >> nth=1'); pg.wait_for_selector('#s-kept.shown'); time.sleep(.9)
        pg.click('#askAiBtn'); pg.wait_for_selector('#s-ai.shown'); time.sleep(.6); pg.click('#aiCopyBtn'); pg.wait_for_selector('#aiThen.up'); pg.click('#aiChoices button >> nth=1'); pg.wait_for_selector('#aiWho.up'); time.sleep(.4); pg.click('#aiKinds button:has-text("ChatGPT")'); pg.wait_for_selector('#s-kept.shown'); time.sleep(.6)
        check('preview page' in pg.inner_text('#keptWhat') and 'Your ChatGPT sensed' in pg.inner_text('#keptAi') and not keeper.people and len(keeper.ais) == was, 'a preview copy can be felt from end to end, and adds nothing to anyone\'s count'); ctx.close()
        b.close()
finally: node.terminate()
print('\n%d checks, %s' % (n, 'all passed' if not bad else '%d FAILED: ' % len(bad) + '; '.join(bad))); sys.exit(1 if bad else 0)
