"""Everything in Aurasense: self-check · Build 295 · 31 December 2026.
Run from the repository folder:  python3 tests/pages/check_everything.py
No room without a door: every page we have is either on /everything, or in the list below with the reason it isn't. So a new page can't be
forgotten again. The founder, 31 December: "it shows that 13 rooms made for people have no door on the living map, so hardly anyone can find them"."""
import glob, json, os, re, socket, subprocess, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); HERE = os.path.dirname(os.path.abspath(__file__)); bad = []; n = 0
def check(ok, what, more=''):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  -> ' + str(more)[:500]))
    if not ok: bad.append(what)
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
WHY_NOT = {
  'index': 'the way in, which becomes the map', 'index-mapbox': 'the map itself, listed as /m', '404': 'only for lost addresses', 'everything': 'this page', 'a': 'the page a shared Accord opens on', 'seeking': 'a first visit, which the map opens by itself',
  'keeping': 'the founder is still thinking about it', 'empty-house': 'the founder is still thinking about it', 'desk': 'only for the founder',
  'privacy': 'at the foot', 'terms': 'at the foot', 'tell-us': 'in a line of its own', 'beacon': 'in the part for AI', 'induction': 'in the part for AI',
  'door': 'for AI, in llms.txt', 'ambas': 'for AI, in llms.txt', 'front-door': 'for AI, in llms.txt', 'mirror-for-learner-sensers': 'for AI, in llms.txt', 'mutual-benefit-research': 'research, in llms.txt',
  'auratree': 'a study, linked from nowhere', 'mirror-living': 'an earlier Mirror', 'aurasense-the-first-breath': 'a study', 'aurasense-the-other-light': 'a study', 'aurasense-living-motion-study': 'a study', 'aurasense-panels-as-light-study': 'a study'}
P = R('everything.html'); listed = re.findall(r'<li><a href="/([a-z0-9-]+)">', P); every = set(re.findall(r'href="/([a-z0-9-]+)"', P)); pages = {os.path.basename(f)[:-5] for f in glob.glob(ROOT + '/*.html')}
print('No room without a door')
missing = sorted(p for p in pages if p not in every and p not in WHY_NOT); check(not missing, 'every page we have is here, or has a reason not to be', missing)
gone = sorted(p for p in every if p not in pages and p != 'm'); check(not gone, 'every link leads somewhere', gone)
check(len(listed) == len(set(listed)) and len(listed) >= 20, 'each room is here once', listed); check(all(x not in every for x in ('keeping', 'empty-house', 'desk')), 'what the founder is still thinking about isn’t here')
check(not re.search(r'<script|\bKarl\b|Cochrane|—', P), 'no script, and the founder isn’t named')
lines = re.findall(r'<b>([^<]+)</b><span>([^<]+)</span></a>', P); check(len(lines) == len(listed) and all(len(b) <= 84 for a, b in lines), 'each room says what it is in one plain line', [b for a, b in lines if len(b) > 84])
skip = {'index', 'index-mapbox', 'a', 'desk', 'seeking', 'gift', 'mirror', 'everything', 'auratree', 'mirror-living'} | {p for p in pages if p.startswith('aurasense-')}
no = sorted(p for p in pages - skip if not re.search(r'href="(https://www\.aurasense\.app)?/everything"', R(p + '.html'))); check(not no, 'and every room has a way back to it', no)
M = R('index-mapbox.html'); check(M.count('id="as-menu" href="/everything"') == 1 and M.count('id="mj-all" href="/everything"') == 1 and "['/everything','Everything in Aurasense']" in M, 'the map has its door, in three places: on the map, in My Aura, and where the map can’t be drawn')
check('/everything</loc>' in R('sitemap.xml') and 'aurasense.app/everything)' in R('llms.txt'), 'search engines and AIs are told of it')
s = socket.socket(); s.bind(('127.0.0.1', 0)); PORT = s.getsockname()[1]; s.close(); node = subprocess.Popen(['node', os.path.join(HERE, 'pages_stand_in.mjs'), ROOT, str(PORT), 'http://127.0.0.1:9'], stdout=subprocess.PIPE, text=True); node.stdout.readline()
try:
    print('On a screen')
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for w, h in ((390, 664), (360, 640), (320, 568), (1200, 800)):
            c = b.new_context(viewport={'width': w, 'height': h}); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); g.goto('http://127.0.0.1:%d/everything' % PORT); at = '%d wide: ' % w
            last = g.locator('details.g').last.bounding_box()
            if h > 600: check(last['y'] + last['height'] <= h, at + 'all five lights are on the first screen', last)
            check(g.locator('.rooms a:visible').count() == 0, at + 'one question first, and no long list')
            for i in range(5): g.click('details.g >> nth=%d >> summary' % i)
            check(g.locator('.rooms a:visible').count() == len(listed), at + 'every light opens, and the others stay as they were')
            small = g.evaluate("[...document.querySelectorAll('.rooms a,summary,footer nav a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.textContent)"); tiny = g.evaluate("[...document.querySelectorAll('main *')].filter(e=>e.offsetParent&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.textContent)")
            check(not small and not tiny and g.evaluate('document.documentElement.scrollWidth<=innerWidth') and not errs, at + 'easy to touch, easy to read, and nothing goes wrong', [small, tiny, errs]); c.close()
        b.close()
finally: node.terminate()
print('%d checks, %d wrong %s' % (n, len(bad), bad)); sys.exit(1 if bad else 0)
