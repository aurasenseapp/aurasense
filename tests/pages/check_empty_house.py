"""The price waits: this page's self-check · Build 273 · 23 December 2026.
Run from anywhere:  python3 tests/pages/check_empty_house.py   (needs playwright and a Chrome or Chromium)"""
import functools, http.server, os, re, sys, threading, urllib.parse
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); fails = []
def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: fails.append(what)
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
P = R('empty-house.html'); plain = re.sub(r'\s+', ' ', re.sub(r'<!--.*?-->|<[^>]+>', ' ', P, flags=re.S)); head = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', P.split('<header')[1].split('</header>')[0]))
print('What it promises')
check("script-src 'none'" in P and '<script' not in P and '<form' not in P and ' style=' not in P, 'no script and no form: what an owner tells us goes by their own email')
check(all(w in head for w in ('own it, live there and look after it', 'owed its full price, written on the title', 'paid when they sell, leave or die', 'the person who began Aurasense', 'can’t pay for a home today', 'please say no')), 'the whole purpose is said in the first breath: who hopes, what is asked, and that no is a fine answer')
check(all(w in plain for w in ('Only if all of these are true', 'You don’t need its price for some years', 'Nothing is owed on it', 'It has its own title', 'Everyone on the title agrees', 'under a power of attorney or a will, please don’t', 'please don’t do this', 'If you’ve just lost someone, please wait')), 'it says who it is not for')
check('The best case for saying no' in plain and 'Written by Claude' in plain and 'we think you’re right' in plain, 'the best case for saying no is on the same page')
buts = re.findall(r'<summary>(.*?)</summary>', P); check(len(buts) == 20 and all(any(w in b for b in buts) for w in ('give up', 'look after it', 'pay the bills', 'never pay', 'tax', 'children', 'dies', 'burns', 'prices fall', 'need the money', 'change my mind', 'pays for the day', 'rent it', 'done this before', 'legal', 'trick', 'Who is the founder', 'rise in its value', 'borrow on it', 'the founder get')), f'every question we could think of has an answer ({len(buts)})')
check('No lawyer has checked this page yet' in plain and 'not legal or tax advice' in plain and 'We’ll never suggest one' in plain and 'two quiet weeks' in plain and 'no closing date' in plain, 'it says what has not been checked, and asks for their own help and their own time')
a, b = round(500000 / 1.02 ** 10, -4), round(500000 / 1.02 ** 25 / 5000) * 5000; c = round(500000 * 1.03 ** 25, -3); check(a == 410000 and b == 305000 and c == 1047000 and all(x in plain for x in ('CA$410,000', 'CA$305,000', 'CA$1,047,000')), 'its sums are right')
check(all(w in plain for w in ('the biggest sign is being asked to sign over your title before you’re paid', 'Nobody has checked him for you', 'If you feel you can’t tell your family, please don’t', 'The keeper puts nothing down')) and 'before my lease' not in P, 'it names its own warning sign, says the founder should be checked, and tells no one’s private troubles')
check(not re.search(r'[—–]|\bdonat|hurry up|last chance|\blease\b|autis|health|desperate|homeless', plain, re.I), 'no pressure in it, nobody’s private troubles, and no long dashes')
m = re.search(r'href="(mailto:[^"]+)"', P).group(1).replace('&amp;', '&'); q = urllib.parse.parse_qs(m.split('?', 1)[1])
check(m.startswith('mailto:hello@aurasense.app?') and q['subject'] == ['A quiet house that stands empty'] and 'no address, please' in q['body'][0] and 'Is anything owed on it:' in q['body'][0] and 'to find someone else' in q['body'][0], 'the button opens an email with a few questions, asks for no address, and lets them choose someone else')
check('<!--email_off-->' in P.split('<div class="wrap">')[0] and '<!--/email_off-->' in P, 'our address can be read')
check('href="/empty-house"' in R('about.html') and 'href="/empty-house"' in R('keeping.html') and '/empty-house</loc>' in R('sitemap.xml') and 'aurasense.app/empty-house)' in R('llms.txt') and 'look /empty-house ' in R('.github/workflows/is-the-door-open.yml'), 'it can be reached from About, The Keeping, the site map, the page for AI, and the hourly look')
check('href="/empty-house"' in R('privacy.html') and 'may ask Claude to help him answer' in R('privacy.html'), 'the privacy promise says who reads what an owner writes')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None); br = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w, h in ((390, 844), (360, 640), (320, 568), (1280, 800)):
        g = br.new_page(viewport={'width': w, 'height': h}); noise = []; g.on('console', lambda m: noise.append(m.text)); g.on('pageerror', lambda e: noise.append(str(e))); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/empty-house.html')
        g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        r = g.evaluate("""() => { const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, small = [], tiny = [], pale = [], cut = [];
          document.querySelectorAll('body *').forEach(e => { const q = e.getBoundingClientRect(); if (!q.width || !q.height || e.closest('svg')) return; const s = getComputedStyle(e);
            if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { if (parseFloat(s.fontSize) < 14) small.push(e.textContent.trim().slice(0, 30));
              const c = s.color.match(/[\\d.]+/g).map(Number), g = e.closest('.btn.go') ? [255, 211, 154] : [40, 33, 60], a = lum(c), b = lum(g), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) pale.push(e.textContent.trim().slice(0, 30) + ' ' + k.toFixed(2)); }
            if (e.matches('td,th') && e.scrollWidth > e.clientWidth + 1) cut.push(e.textContent.trim());
            if (e.matches('.btn, summary, footer nav a, .home') && q.height < 43.5) tiny.push(e.textContent.trim()); });
          return { small, tiny, pale, cut, wide: document.documentElement.scrollWidth - innerWidth }; }""")
        check(not noise and r['wide'] <= 0 and not (r['small'] or r['tiny'] or r['pale'] or r['cut']), f'{w} x {h}: large, clear, easy to touch, nothing too wide ' + str(noise[:1] or (r['small'] + r['tiny'] + r['pale'] + r['cut'])[:3] or r['wide'] or '')); g.close()
    br.close()
local = [x for x in set(re.findall(r'href="(/[^"#?]*)"', P))]; there = lambda x: x == '/' or any(os.path.isfile(os.path.join(ROOT, n)) for n in (x[1:], x[1:] + '.html'))
check(all(there(x) for x in local), 'every link reaches a real page ' + str([x for x in local if not there(x)] or ''))
srv.shutdown(); print('\nALL CLEAR' if not fails else f'\n{len(fails)} PROBLEM(S)'); sys.exit(1 if fails else 0)
