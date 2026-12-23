"""The Mirror's gentle limit: self-check · Build 272 · 23 December 2026.
Run from the repository folder:  python3 tests/mirror/check_a_gentle_limit.py
The real helper and the real page, with a pretend Claude and a pretend Cloudflare. Nothing real is asked, and nothing is spent."""
import http.server, json, os, re, socket, subprocess, sys, threading, urllib.error, urllib.request
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); bad = []; n = 0
def check(ok, what, x=''):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  ' + str(x)[:300]))
    if not ok: bad.append(what)
asked = []
class Claude(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        q = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or '{}'); asked.append(q); shape = json.dumps(q.get('output_config') or q.get('tools') or '')
        v = {'sensed': 'A hum that “sits low”.', 'words': ['Quiet'], 'fits': 'one', 'name': 'Quiet', 'learned': 'That a hum can sit low in a room.'} if '"sensed"' in shape else {'heard': 'You hear “a low hum”.', 'learned': 'That a hum can feel close.', 'question': 'Where does it sit?', 'ready': False, 'care': False, 'ground': False}
        b = json.dumps({'content': [{'type': 'text', 'text': json.dumps(v)}], 'stop_reason': 'end_turn', 'usage': {}}).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Claude); threading.Thread(target=srv.serve_forever, daemon=True).start()
class Stand:
    """a fresh Cloudflare: nothing counted yet"""
    def __enter__(self):
        sk = socket.socket(); sk.bind(('127.0.0.1', 0)); self.port = sk.getsockname()[1]; sk.close()
        self.p = subprocess.Popen(['node', os.path.join(ROOT, 'tests', 'pages', 'pages_stand_in.mjs'), ROOT, str(self.port), 'http://127.0.0.1:%d' % srv.server_port], env={**os.environ, 'PRETEND_CLAUDE_KEY': 'a-pretend-key-for-tests-only-0123456789'}, stdout=subprocess.PIPE, text=True); self.p.stdout.readline(); return self
    def __exit__(self, *a): self.p.kill()
    def ask(self, body, ip='203.0.113.7', method='POST', path='/api/mirror', origin='https://www.aurasense.app', country='CA'):
        q = urllib.request.Request('http://127.0.0.1:%d%s' % (self.port, path), data=json.dumps(body).encode() if body is not None else None, method=method, headers={'Origin': origin, 'CF-Connecting-IP': ip, 'CF-IPCountry': country, 'Content-Type': 'application/json'})
        try: r = urllib.request.urlopen(q, timeout=30)
        except urllib.error.HTTPError as e: r = e
        return r.status, json.loads(r.read().decode() or 'null'), {k.lower(): v for k, v in r.headers.items()}
H = open(os.path.join(ROOT, 'functions', 'api', 'mirror.js'), encoding='utf-8').read(); num = lambda k: int(re.search(r'const %s = (\d+)' % k, H).group(1))
DAY, MIN, ALL, AHEAD, NAMING, HEFT = (num(k) for k in ('PER_DAY', 'PER_MINUTE', 'ALL_DAY', 'SAY_AHEAD', 'NAMING', 'HEFT'))
one = {'v': 2, 'words': 'There is a low hum in the room.', 'turns': []}
name = {'v': 2, 'keep': True, 'turns': [{'role': 'user', 'content': 'There is a low hum in the room.'}, {'role': 'assistant', 'content': 'Where does it sit?'}]}
print('The helper')
with Stand() as s:
    r = [s.ask(one) for _ in range(MIN + 1)]; check(all(x[0] == 200 and x[1]['ok'] and 'left' not in x[1] for x in r[:MIN]), 'an ordinary minute is simply answered, with nothing said about limits', r[0]); check(r[-1][0] == 429 and r[-1][1] == {'ok': False, 'code': 'busy', 'why': 'minute'} and r[-1][2].get('retry-after') == '60', 'a hurried minute is told it is only a minute', r[-1])
    check(s.ask(one, ip='198.51.100.9')[0] == 200, 'someone else is not held back by it')
    was = len(asked); s.ask({'v': 2, 'words': 'I want to end my life', 'turns': []}); check(len(asked) == was and s.ask({'v': 2, 'words': 'I want to end my life', 'turns': []})[1].get('care') is True, 'heavy words still never reach the AI, and are met even when a limit is reached')
    check(s.ask(one, origin='https://elsewhere.example')[0] == 403, 'only our own pages may ask')
# the same helper with a longer minute, so a whole day fits in a test
long = os.path.join('/tmp', 'as_long_minute'); subprocess.run(['rm', '-rf', long]); subprocess.run(['mkdir', '-p', long + '/functions/api'], check=True)
for f in ('gate-config.js', 'mirror.html', 'alphasense.json'): subprocess.run(['cp', os.path.join(ROOT, f), long], check=True)
open(long + '/functions/api/mirror.js', 'w', encoding='utf-8').write(H.replace('const PER_MINUTE = %d' % MIN, 'const PER_MINUTE = 99999'))
class Long(Stand):
    def __enter__(self):
        sk = socket.socket(); sk.bind(('127.0.0.1', 0)); self.port = sk.getsockname()[1]; sk.close()
        self.p = subprocess.Popen(['node', os.path.join(ROOT, 'tests', 'pages', 'pages_stand_in.mjs'), long, str(self.port), 'http://127.0.0.1:%d' % srv.server_port], env={**os.environ, 'PRETEND_CLAUDE_KEY': 'a-pretend-key-for-tests-only-0123456789'}, stdout=subprocess.PIPE, text=True); self.p.stdout.readline(); return self
with Long() as s:
    r = [s.ask(one)[1] for _ in range(DAY)]; check([x.get('left') for x in r[-AHEAD - 1:]] == list(range(AHEAD, -1, -1)) and all('left' not in x for x in r[:DAY - AHEAD - 1]), 'the last few of a day are said ahead: ' + ', '.join(str(x.get('left')) for x in r[-AHEAD - 1:]), [x.get('left') for x in r[-8:]])
    x = s.ask(one); check(x[0] == 429 and x[1]['why'] == 'day', 'then it says it is for the day', x); x = s.ask(name); check(x[0] == 200 and x[1].get('close', {}).get('sensed'), 'and the sense can still be named', x)
    for _ in range(NAMING + 2): x = s.ask(name)
    check(x[0] == 429 and x[1]['why'] == 'day', 'a few times, not for ever', x); check(s.ask(one, ip='198.51.100.9')[1]['ok'], 'another visitor still has their whole day')
with Long() as s:
    k = [s.ask(one, ip='10.%d.%d.%d' % (i // 65536, i // 256 % 256, i % 256))[1] for i in range(ALL + 1)]; check(all(x['ok'] for x in k[:ALL]) and k[ALL].get('why') == 'all', 'everyone together: %d replies in a day, and then it rests' % ALL, k[-1])
with Long() as s:
    big = {'v': 2, 'words': 'x ' * 500, 'turns': [{'role': 'user' if i % 2 == 0 else 'assistant', 'content': 'word ' * 320} for i in range(24)]}; j = 0
    while s.ask(big)[1].get('ok') and j < DAY: j += 1
    check(j < DAY // 3, 'very long conversations count for what they cost (%d of them, not %d)' % (j, DAY), j)
print('The page')
with Long() as s, sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=next(x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(x)), args=['--no-sandbox'])
    for w, h in ((390, 844), (360, 640)):
        ip = '203.0.113.%d' % (w % 200); ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True, device_scale_factor=2)
        def through(route, req, ip=ip):
            p = req.url.split('aurasense.app', 1)[1]; q = urllib.request.Request('http://127.0.0.1:%d%s' % (s.port, p), data=req.post_data_buffer, method=req.method, headers={**{k: v for k, v in req.headers.items() if k.lower() not in ('host', 'content-length')}, 'CF-Connecting-IP': ip, 'CF-IPCountry': 'CA'})
            try: r = urllib.request.urlopen(q, timeout=30)
            except urllib.error.HTTPError as e: r = e
            route.fulfill(status=r.status, body=r.read(), headers={k: v for k, v in r.headers.items() if k.lower() in ('content-type',)})
        ctx.route('**/*', lambda route, req: through(route, req) if req.url.startswith('https://www.aurasense.app/') else route.abort())
        g = ctx.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
        for _ in range(DAY - 3): s.ask(one, ip=ip)
        g.goto('https://www.aurasense.app/mirror'); g.wait_for_timeout(700)
        def say(t): g.fill('#words', t); g.click('#send'); g.wait_for_timeout(500)
        who = lambda: g.locator('#who').inner_text()
        say('There is a low hum.'); check('two more replies here today' in who(), '%d: two left, said ahead' % w, who()); say('It sits near the window.'); check('one more reply here today' in who(), '%d: one left' % w, who())
        g.screenshot(path='/tmp/shots/limit-%d.png' % w)
        was = len(asked); say('It is softer now.'); check('last reply here today' in who() and 'listens again tomorrow' in who() and len(asked) == was + 1, '%d: the last is said as the last' % w, who())
        note = g.locator('#note').inner_text(); check('rests here until tomorrow' in note and 'talk with a person' in note, '%d: and a person is one tap away' % w, note)
        was = len(asked); say('And the night is quiet.'); check(len(asked) == was and g.locator('.reply .tag').last.inner_text().lower().startswith('the written mirror'), '%d: the written Mirror carries on, and nothing more is sent' % w)
        g.click('#nameIt'); g.wait_for_timeout(900); check(len(asked) == was + 1 and 'sits low' in g.locator('#close').inner_text(), '%d: the sense can still be named with Claude' % w, g.locator('#close').inner_text()[:200])
        check(not errs, '%d: no faults' % w, errs); g.screenshot(path='/tmp/shots/limit-named-%d.png' % w); ctx.close()
    b.close()
t = open(os.path.join(ROOT, 'privacy.html'), encoding='utf-8').read(); check('When only a few replies are left for the day, the Mirror tells you.' in t, 'the privacy promise says it too')
srv.shutdown(); print('\n%d checks. ' % n + ('ALL CLEAR' if not bad else '%d PROBLEM(S): %s' % (len(bad), bad))); sys.exit(1 if bad else 0)
