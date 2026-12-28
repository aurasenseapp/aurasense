"""The senses page's self-check · Build 282 · 25 December 2026.
Run from anywhere:  python3 tests/pages/check_senses.py   (needs playwright and a Chrome or Chromium)"""
import functools, http.server, importlib.util, os, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); fails = []
def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: fails.append(what)
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
P, T = R('senses.html'), R('senses.txt'); plain = re.sub(r'\s+', ' ', re.sub(r'<!--.*?-->|<[^>]+>', ' ', P, flags=re.S))
spec = importlib.util.spec_from_file_location('make_senses', os.path.join(ROOT, 'tools', 'make_senses.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
print('What it promises')
check(M.page() == P and M.text() == T, 'the page and its plain-text twin are both made from the one list, and neither has been changed by hand')
check("script-src 'none'" in P and '<script' not in P and '<form' not in P and ' style=' not in P, 'no script, no form, nothing fetched')
labels = [n for n, _ in M.SURE]; claims = sum(len(g[2]) for g in M.INSIDE) + sum(len(g[2]) for g in M.BEYOND)
check(all(x[3] in labels for g in M.INSIDE for x in g[2]) and all(x[2] in labels for g in M.BEYOND for x in g[2]), 'every sense carries one of the labels in the key')
check(P.count('class="sure s-') == claims + len(labels) and T.count('How sure: ') == claims, f'every one of the {claims} claims shows how sure science is, on the page and in the text')
check('It never judges what you have felt' in plain and 'never judges what anyone has felt' in T and 'it stays theirs' in plain, 'a label describes the science, never a person’s experience')
check('What do you sense; feel, hear, something new..?' in plain, 'the one question is the founder’s own wording')
check(not re.search(r'smell[^.?]*\?', plain + T, re.I) and plain.count('?') == 1, 'nothing asks anyone about smell, and the page asks only one question')
check('has not yet given anyone a new sense to feel' in plain and 'Last checked against the research: ' + M.CHECKED in plain + T, 'it is honest about AI’s limits, and says when it was last checked')
check(not re.search(r'[—–]', P + T) and not re.search(r'\bproof that\b|\bproves\b', plain + T, re.I), 'no long dashes, and nothing claims proof')
check('/senses.txt\n  Link: <https://www.aurasense.app/senses>; rel="canonical"' in R('_headers') and '<link rel="canonical" href="https://www.aurasense.app/senses">' in P, 'search engines are told the text is a twin of the page')
check(all(u.startswith('https://') for u in re.findall(r'href="(http[^"]+)"', P)) and all('target="_blank" rel="noopener noreferrer"' in a for a in re.findall(r'<a [^>]*href="https[^>]*>', P)), 'every source opens over a secure connection, in its own tab, told nothing about us')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None); b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w, h in ((390, 844), (360, 640), (320, 568), (1280, 800)):
        g = b.new_page(viewport={'width': w, 'height': h}); noise = []; g.on('console', lambda m: noise.append(m.text)); g.on('pageerror', lambda e: noise.append(str(e))); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/senses.html')
        g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        r = g.evaluate("""() => { const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, small = [], tiny = [], pale = [];
          document.querySelectorAll('body *').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width || !q.height || e.closest('svg')) return; const s = getComputedStyle(e);
            if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { if (parseFloat(s.fontSize) < 14) small.push(e.textContent.trim().slice(0, 30));
              const c = s.color.match(/[\\d.]+/g).map(Number), g = e.closest('.btn.go') ? [255, 211, 154] : [33, 27, 56], a = lum(c), b = lum(g), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) pale.push(e.textContent.trim().slice(0, 30) + ' ' + k.toFixed(2)); }
            if (e.matches('.btn, summary, footer nav a, .home, a.src, .reach a') && q.height < 43.5) tiny.push(e.textContent.trim()); });
          return { small, tiny, pale, wide: document.documentElement.scrollWidth - innerWidth }; }""")
        check(not noise and r['wide'] <= 0 and not r['small'] and not r['tiny'] and not r['pale'], f'{w} x {h}: large, clear, easy to touch, nothing too wide ' + str(noise[:1] or (r['small'] + r['tiny'] + r['pale'])[:3] or r['wide'] or ''))
        if w == 390: g.screenshot(path='/tmp/senses-390.png', full_page=False)
        g.close()
    b.close()
local = [x.split('#')[0] for x in set(re.findall(r'href="(/[^"?]*)"', P))]; there = lambda x: x == '/' or any(os.path.isfile(os.path.join(ROOT, n)) for n in (x[1:], x[1:] + '.html'))
check(all(there(x) for x in local), 'every link on our own site reaches a real page ' + str([x for x in local if not there(x)] or ''))
srv.shutdown(); print('\nALL CLEAR' if not fails else f'\n{len(fails)} PROBLEM(S)'); sys.exit(1 if fails else 0)
