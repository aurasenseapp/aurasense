"""The Keeping's self-check · Build 265 · 22 December 2026.
Run from anywhere:  python3 tests/pages/check_keeping.py   (needs playwright and a Chrome or Chromium)"""
import functools, http.server, os, re, sys, threading, urllib.parse
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); fails = []
def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: fails.append(what)
P = open(os.path.join(ROOT, 'keeping.html'), encoding='utf-8').read(); plain = re.sub(r'\s+', ' ', re.sub(r'<!--.*?-->|<[^>]+>', ' ', P, flags=re.S))
print('What it promises')
check("script-src 'none'" in P and '<script' not in P and '<form' not in P and ' style=' not in P, 'no script and no form: what an owner tells us goes by their own email')
check('One person is waiting to be a keeper: the person who began Aurasense' in plain and 'free to choose someone else' in plain, 'it says plainly that the founder is looking, and that they can choose someone else')
check(plain.index('For owners of a quiet home') < plain.index('Which way the wind comes') and 'You own it' in plain and 'never take a fee' in plain, 'it says who it is for before anything else (the founder, 23 December: "Owner of ... ?")')
check('Show this page to someone you trust' in plain and 'your own lawyer' in plain and 'no closing date' in plain, 'it asks people to take their time, and to have their own help')
check('We take nothing from you, and nothing from the keeper' in plain and 'An example, made up' in plain, 'it costs nothing, and the example says that it is one')
check(not re.search(r'[—]|\bdonat|\brent\b|hurry|last chance', plain, re.I), 'no pressure in it, and no long dashes')
m = re.search(r'href="(mailto:[^"]+)"', P).group(1).replace('&amp;', '&'); q = urllib.parse.parse_qs(m.split('?', 1)[1])
check(m.startswith('mailto:hello@aurasense.app?') and q['subject'] == ['The book of my home'] and 'no address, please' in q['body'][0] and 'What must never change:' in q['body'][0], 'the button opens an email with the gentle questions, and asks for no address')
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
check('a preview' not in plain and 'noindex' not in P and '<!--email_off-->' in P.split('<div class="wrap">')[0], 'it is open, can be found, and our address can be read')
check('href="/keeping"' in R('about.html') and '/keeping</loc>' in R('sitemap.xml') and 'aurasense.app/keeping)' in R('llms.txt') and 'look /keeping ' in R('.github/workflows/is-the-door-open.yml'), 'it can be reached from About, the site map, the page for AI, and the hourly look')
check('id="keeping"' in R('privacy.html') and 'puts the pages together' in R('privacy.html') and 'delete them when you ask' in R('privacy.html'), 'the privacy promise says who reads an owner’s words, and when they go')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None); b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w, h in ((390, 844), (360, 640), (320, 568), (1280, 800)):
        g = b.new_page(viewport={'width': w, 'height': h}); noise = []; g.on('console', lambda m: noise.append(m.text)); g.on('pageerror', lambda e: noise.append(str(e))); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/keeping.html')
        g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        r = g.evaluate("""() => { const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, small = [], tiny = [], pale = [];
          document.querySelectorAll('body *').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width || !q.height || e.closest('svg')) return; const s = getComputedStyle(e);
            if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { if (parseFloat(s.fontSize) < 14) small.push(e.textContent.trim().slice(0, 30));
              const c = s.color.match(/[\\d.]+/g).map(Number), g = e.closest('.btn.go') ? [255, 211, 154] : e.closest('.paper') ? [226, 210, 184] : [33, 27, 56], a = lum(c), b = lum(g), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) pale.push(e.textContent.trim().slice(0, 30) + ' ' + k.toFixed(2)); }
            if (e.matches('.btn, summary, footer nav a, .home') && q.height < 43.5) tiny.push(e.textContent.trim()); });
          return { small, tiny, pale, wide: document.documentElement.scrollWidth - innerWidth }; }""")
        check(not noise and r['wide'] <= 0 and not r['small'] and not r['tiny'] and not r['pale'], f'{w} x {h}: large, clear, easy to touch, nothing too wide ' + str(noise[:1] or (r['small'] + r['tiny'] + r['pale'])[:3] or r['wide'] or '')); g.close()
    b.close()
local = [x for x in set(re.findall(r'href="(/[^"#?]*)"', P))]; there = lambda x: x == '/' or any(os.path.isfile(os.path.join(ROOT, n)) for n in (x[1:], x[1:] + '.html'))
check(all(there(x) for x in local), 'every link reaches a real page ' + str([x for x in local if not there(x)] or ''))
srv.shutdown(); print('\nALL CLEAR' if not fails else f'\n{len(fails)} PROBLEM(S)'); sys.exit(1 if fails else 0)
