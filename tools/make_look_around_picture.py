# LOOK AROUND A HOME · the picture shown when the page is shared · Build 279 · 25 December 2026 · the founder with Claude
# The circle is drawn by the page itself, around the pretend home of tests/pages/check_look_around.py: nobody's real home.
# Run:  python3 tools/make_look_around_picture.py
import functools, http.server, os, sys, threading
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); sys.path.insert(0, os.path.join(ROOT, 'tests', 'pages'))
import check_look_around as T
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p): q = super().translate_path(p); return q if os.path.isfile(q) or not os.path.isfile(q + '.html') else q + '.html'
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def picture(out, w, h, big):
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = b.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce', bypass_csp=True, locale='en-CA'); c.route('https://tiles.openfreemap.org/**', lambda r: T.tiles(r)); p = c.new_page()
        p.goto(f'http://127.0.0.1:{srv.server_port}/look-around#{T.HOME[0]},{T.HOME[1]}')
        for _ in range(200):
            if p.evaluate("!document.getElementById('seen').hidden"): break
            p.wait_for_timeout(50)
        p.wait_for_timeout(300); p.evaluate('''([wide]) => { const r = document.getElementById('ringbox'), g = document.createElement('div'); g.id = 'pic'; g.innerHTML = '<div id="say"><p class="a">What’s around</p><p class="a">this home?</p><p class="b">What you might hear, see and smell from it: how near, and which way.</p><p class="c">aurasense.app/look-around</p></div>'; g.appendChild(r); document.body.appendChild(g);
          const s = document.createElement('style'); s.textContent = '.wrap{display:none}#pic{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:5;' + (wide ? 'gap:28px;padding:0 44px' : 'flex-direction:column;gap:34px;padding:0 60px') + '}#pic #say{' + (wide ? 'width:490px' : 'text-align:center') + '}#pic .a{font-size:' + (wide ? 66 : 92) + 'px;line-height:1.08;margin:0}#pic .b{font-size:' + (wide ? 31 : 46) + 'px;line-height:1.35;margin:22px 0;color:#5a4350}#pic .c{font-size:' + (wide ? 29 : 52) + 'px;margin:0;color:#5b3a7a;font-weight:600}#pic #ringbox{margin:0;width:560px;max-width:560px;flex:none' + (wide ? '' : ';zoom:1.12') + '}'; document.head.appendChild(s); }''', [big])
        p.evaluate("dispatchEvent(new Event('resize'))"); p.wait_for_timeout(300); p.screenshot(path=out, type='jpeg', quality=88); b.close()
picture(os.path.join(ROOT, 'look-around-share.jpg'), 1200, 630, True)
if len(sys.argv) > 1: picture(sys.argv[1], 1200, 1200, False)
print('made')
