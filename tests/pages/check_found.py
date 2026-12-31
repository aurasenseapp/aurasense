# Build 276 · The road in: people and search engines can find every open page, each at one true address.
# Google wrote on 23 December 2026: some of our pages were held back (a detour, no true address named, a closed door, nothing there).
import glob, io, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); SITE = 'https://www.aurasense.app/'; n = bad = 0
def R(f): return io.open(os.path.join(ROOT, f), encoding='utf-8').read()
def check(ok, what, more=''):
    global n, bad; n += 1; bad += (not ok); print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  → ' + str(more)[:400]))
pages = {os.path.basename(f)[:-5]: R(os.path.basename(f)) for f in glob.glob(ROOT + '/*.html')}
listed = re.findall(r'<loc>([^<]+)</loc>', R('sitemap.xml')); robots = R('robots.txt'); headers = R('_headers')
def head(s): return re.sub(r'<script\b.*?</script>|<!--.*?-->', '', s, flags=re.S).split('</head>')[0]
hid = {k for k, s in pages.items() if re.search(r'<meta name="robots" content="[^"]*noindex', head(s))}
canon = {k: re.findall(r'<link rel="canonical" href="([^"]+)"', head(s)) for k, s in pages.items()}
FRONT = {'index', 'index-mapbox', 'seeking'}                       # one arrival, one address: /m
print('One true address each')
want = {k: [SITE + ('m' if k in FRONT else k)] for k in pages if k not in hid}
check(all(canon[k] == want[k] for k in want), f'each of the {len(want)} open pages names its one true address', [(k, canon[k]) for k in want if canon[k] != want[k]])
check(not [k for k in hid if canon[k]], 'a page that asks to be passed by names none', [k for k in hid if canon[k]])
check(hid == {'404', 'a', 'alphasense', 'auratree', 'desk', 'mirror', 'aurasense-living-motion-study', 'aurasense-panels-as-light-study', 'aurasense-the-first-breath', 'mirror-living'}, 'only our studies, the desk and shared rooms ask to be passed by', sorted(hid))
print('The list we give to search engines')
check(len(listed) == len(set(listed)) and all(u.startswith(SITE) and not u.endswith('.html') and u != SITE for u in listed), 'every address on it is written once, and none takes a detour', [u for u in listed if u.endswith('.html')])
def there(p):
    p = p.split('#')[0].split('?')[0].strip('/')
    if p in ('', 'm', 'map'): return True
    if p.startswith('api/') or p.startswith('vesica-ai'): return True
    if p in ('vesica.txt', 'ask.txt'): return True
    return any(os.path.isfile(os.path.join(ROOT, x)) for x in (p, p + '.html'))
check(all(there(u[len(SITE):]) for u in listed), 'there is something at each of them', [u for u in listed if not there(u[len(SITE):])])
check(not [u for u in listed if u[len(SITE):] in hid], 'none of them asks to be passed by')
check(set(k for k in want if k not in FRONT) - {u[len(SITE):] for u in listed} == {'aurasense-the-other-light'}, 'every open page is on it (The Other Light waits for the founder)', set(k for k in want if k not in FRONT) - {u[len(SITE):] for u in listed})
rules = [r for r in re.findall(r'^Disallow: (\S+)', robots, re.M)]
check(rules == ['/vesica-ai/answer/', '/api/'] and not [u for u in listed for r in rules if ('/' + u[len(SITE):]).startswith(r)], 'only doors with nothing to read are closed to crawlers, and none of our pages', rules)
print('Links')
lost = []; detour = []
for k, s in pages.items():
    for a in re.findall(r'''(?:href|src)=["'](/[^"'#?\s<>]*)''', s) + re.findall(r'''(?:href|src)=["']([a-z][a-z-]*\.html)''', s):
        if not there(a): lost.append((k, a))
        if a.endswith('.html'): detour.append((k, a))
check(not lost, 'no page points at an address with nothing behind it', lost[:8]); check(not detour, 'no link takes a detour', detour[:8])
check('src="/seeking?embed=1"' in pages['index-mapbox'] and "fr.src='/mirror?in=site'" in pages['index-mapbox'], 'the Seeking and the Mirror open without one, too')
twins = [f[:-4] for f in map(os.path.basename, glob.glob(ROOT + '/*.txt')) if f[:-4] in pages]
check(twins and all(re.search(r'^/' + re.escape(k) + r'\.txt\n  Link: <' + re.escape(SITE + k) + r'>; rel="canonical"$', headers, re.M) for k in twins), f'each of the {len(twins)} plain-text twins names its page', twins)
print('A lost address')
P = pages['404']; check('There’s nothing at this address' in P and 'You did nothing wrong' in P and all(f'href="{x}"' in P for x in ('/m', '/about', '/tell-us')) and '<script' not in P and not re.search(r'(?:href|src)="(?!/|https?:)', P), 'it says so kindly, offers three ways on, and works at any depth')
check('look() {' in R('.github/workflows/is-the-door-open.yml') and 'a lost address says that it is lost' in R('.github/workflows/is-the-door-open.yml'), 'the hourly look tries it from outside')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w, h in ((390, 844), (360, 640), (320, 568), (844, 390), (1280, 800)):
        p = b.new_page(viewport={'width': w, 'height': h}); p.set_content(P.replace('<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=196">', '')); p.wait_for_timeout(200)
        r = p.evaluate("()=>({wide:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('p,a')].some(e=>parseFloat(getComputedStyle(e).fontSize)<18),low:[...document.querySelectorAll('a')].some(e=>e.getBoundingClientRect().height<48),top:document.querySelector('h1').getBoundingClientRect().top})")
        check(r['wide'] <= 0 and not r['small'] and not r['low'] and r['top'] > 0, f'{w} x {h}: large, clear, easy to touch, nothing too wide', r)
        if w == 390: p.screenshot(path='/tmp/404.png')
        p.close()
    b.close()
print('\nALL CLEAR' if not bad else f'\n{bad} of {n} FAILED'); sys.exit(1 if bad else 0)
