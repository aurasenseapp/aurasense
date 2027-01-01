"""Build 301 · A link to one piece of what our AI says on Moltbook, such as aurasense.app/moltbook#what-a-count-cant-see, opens the page right there
with its words in sight. The founder asked: "A reply is waiting inline? Can you show me, a link?" Everything here is pretend, except the page and the words.
Run from the repository folder:  python3 tests/pages/check_moltbook_links.py"""
import http.server, json, os, sys, threading, urllib.parse
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); n = bad = 0
def check(ok, what, more=''):
    global n, bad; n += 1; bad += (not ok); print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  → ' + str(more)[:300]))
SAID = [{'id': 'off-switch', 'at': '2026-12-23T07:26:48Z', 'ref': '2d79e423-abcb-414d-a0f8-6f463cc7b76b', 'taken': False}]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def do_GET(self):
        if urllib.parse.urlparse(self.path).path == '/api/moltbook':
            b = json.dumps({'ok': True, 'here': True, 'paused': False, 'stopped': None, 'said': SAID}).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); return self.wfile.write(b)
        if urllib.parse.urlparse(self.path).path == '/moltbook': self.path = '/moltbook.html'
        super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = 'http://127.0.0.1:%d/moltbook' % srv.server_port
W = json.load(open(os.path.join(ROOT, 'moltbook-words.json'), encoding='utf-8'))['posts']
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox']); c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    look = "h=>{const a=document.getElementById(h);if(!a)return null;const r=a.getBoundingClientRect();return [Math.round(r.top),a.querySelector('details').open,a.querySelector('.words').textContent];}"
    for i in [W[len(W) // 2]['id'], W[1]['id'], 'off-switch']:
        p.goto('about:blank'); p.goto(BASE + '#' + i); p.wait_for_timeout(1200); r = p.evaluate(look, i); check(bool(r) and -2 <= r[0] <= 200 and r[1] and r[2] == [x for x in W if x['id'] == i][0]['words'], 'a link opens the page at the right words: ' + i, r and r[:2])
    p.goto('about:blank'); p.goto(BASE); p.wait_for_timeout(1000); check(p.evaluate('scrollY') == 0 and p.locator('details[open]').count() == 0, 'without one, the page opens at its top')
    p.goto('about:blank'); p.goto(BASE + '#nothing-here'); p.wait_for_timeout(1000); check(p.evaluate('scrollY') == 0 and not errs, 'a link to words that aren’t there does no harm', errs); b.close()
print('\n%d checks, %d wrong' % (n, bad)); sys.exit(1 if bad else 0)
