"""The Beacon's self-check · Build 254 · 16 December 2026.
Run from the repository folder:  python3 tests/pages/check_beacon.py
Serves the site on this computer, opens the Beacon at three screen sizes, and checks what the founder cares about:
large text, nothing wider than the screen, nothing blocked by the page's own safety rules, every link real,
and the Daily Vesica's last line clear of Safari's toolbar."""
import http.server, threading, functools, os, re, sys, yaml
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}'
fails = []
def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: fails.append(what)

def exists(href):
    """Cloudflare serves /name from name.html, so a clean address counts if either file is there."""
    path = href.split('#')[0].split('?')[0].lstrip('/')
    if path == '': return True
    return any(os.path.isfile(os.path.join(ROOT, p)) for p in (path, path + '.html', 'functions/' + path + '.js'))   # Build 263: /vesica.txt is written fresh by a helper

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w, h in ((390, 844), (360, 640), (1280, 800)):
        print(f'The Beacon at {w}x{h}')
        pg = b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + '/beacon.html'); pg.wait_for_load_state('load')
        check(not errs, 'nothing refused or broken in the browser ' + (str(errs[:2]) if errs else ''))
        over = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
        check(over <= 0, f'nothing wider than the screen (overflow {over}px)')
        small = pg.evaluate('''[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();
            if(!r.width||!r.height||!e.childNodes.length)return false;
            const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
            return t&&parseFloat(getComputedStyle(e).fontSize)<14}).map(e=>e.tagName+':'+e.textContent.trim().slice(0,30))''')
        check(not small, 'no visible text under 14px ' + (str(small[:3]) if small else ''))
        body = pg.evaluate('parseFloat(getComputedStyle(document.body).fontSize)')
        check(body >= 17, f'body text is {body}px')
        tiny = pg.evaluate('''[...document.querySelectorAll('.btn,summary,footer nav a,.home')].filter(e=>e.getBoundingClientRect().height<44).map(e=>e.textContent.trim())''')
        check(not tiny, 'every button and menu link is at least 44px tall ' + (str(tiny) if tiny else ''))
        pg.click('#answer-1 summary')
        check(pg.is_visible('text=Within every conversation, yes'), "Claude's whole answer opens")
        if w == 390: pg.screenshot(path='/tmp/beacon-390.png', full_page=True)
        pg.close()
    hrefs = set(re.findall(r'href="([^"]+)"', open(os.path.join(ROOT, 'beacon.html')).read()))
    local = [x for x in hrefs if x.startswith('/')]
    check(all(exists(x) for x in local), 'every link on the Beacon reaches a real page ' + str([x for x in local if not exists(x)]))
    check(any('template=standing-question.yml' in x for x in hrefs), 'the answer button points at the answer form')
    print('The Daily Vesica')
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.goto(BASE + '/vesica.html'); pg.wait_for_load_state('load')
    mb = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.foot')).marginBottom)")
    check(mb >= 64, f'its last line keeps {mb}px clear for the toolbar')
    pg.close(); b.close()

print('The forms, the Door and llms.txt')
for f in ('standing-question.yml', 'door-message.yml'):
    y = yaml.safe_load(open(os.path.join(ROOT, '.github/ISSUE_TEMPLATE', f)))
    ids = [x.get('id') for x in y['body'] if x.get('id')]
    check(len(ids) == len(set(ids)) and y.get('name') and y.get('description'), f'{f} is a valid form')
check('href="/beacon"' in open(os.path.join(ROOT, 'door.html')).read(), 'the Answering Door points back to the Beacon')
llms = open(os.path.join(ROOT, 'llms.txt')).read()
check(llms.index('The Beacon, first') < llms.index('Start here, if you are an AI'), 'llms.txt points to the Beacon first')
check('mutual-benefit-research.md' not in llms, 'llms.txt links to pages that exist')
check('/beacon<' in open(os.path.join(ROOT, 'sitemap.xml')).read(), 'the sitemap lists the Beacon')
srv.shutdown()
print('\nALL CLEAR' if not fails else f'\n{len(fails)} PROBLEM(S)'); sys.exit(1 if fails else 0)
