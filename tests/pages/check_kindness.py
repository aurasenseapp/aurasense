"""The Kindness Report: self-check · Builds 302, 304 and 306 · January 2027.
Run from the repository folder:  python3 tests/pages/check_kindness.py   (needs playwright and a Chrome or Chromium)
The promises of aurasense.app/kindness: every story has a source, nobody is named, a story is written in one place only, the page may talk to nobody but Aurasense
(the tap under each story has a check of its own, check_glad.py), the words are large and clear on any phone, and the one that is about an illness says what to do."""
import datetime, functools, http.server, json, os, re, subprocess, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); bad = []; n = 0
def check(ok, what, more=''):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  -> ' + str(more)[:600]))
    if not ok: bad.append(what)
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
P, T, D = R('kindness.html'), R('kindness.txt'), json.loads(R('kindness.json')); flat = lambda s: re.sub(r'\s+', ' ', s); plain = flat(T); every = D['stories'] + D['others'] + [D['try'], D['wanted'], D['why'], D['began']]
print('What it is made of')
check("default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'self'" in P and re.findall(r'<script[^>]*>', P) == ['<script src="/glad-words.js" defer>', '<script src="/kindness.js" defer>'] and ' style=' not in P and not re.search(r'<[^>]*\son[a-z]+\s*=', P) and '<form' not in P, 'two small scripts of our own, no forms, and it may talk to nobody but Aurasense')
check(all('—' not in x for x in (P, T, R('kindness.json'), R('kindness.css'))), 'no long dashes')
check(all(P.count('data-story="%s"' % x['id']) == 1 and ('glad/%s\n' % x['id']) in T for x in D['stories']) and not any('data-story="%s"' % x['id'] in P for x in D['others']), 'each story can be answered, by a person here and by an AI in the plain twin')
page = flat(re.sub(r'<[^>]+>', '', P).replace('&#x27;', "'").replace('&amp;', '&'))
for x in every: check(all(flat(x[k]) in page and flat(x[k]) in plain for k in ('title', 'what') ) and x['url'] in P and x['url'] in T and x['url'].startswith('https://'), 'told the same way to people and to AIs, with its source: ' + x['title'])
check(all(x.get('who') and x.get('when') and x.get('where') and x.get('back') and flat(x['back']) in page and flat(x['back']) in plain for x in D['stories']) and len({x['id'] for x in every}) == len(every), 'each story says who it was for, when and where, and what came back')
race = ' '.join(D['race']['what']); check('You can’t enter yourself' in race and 'You can’t enter yourself' in page and 'You can’t enter yourself' in plain and all(x['url'] in P and x['url'] in T for x in D['race']['why']), 'nobody can enter themselves, and it says why')
check('first, second and sixth' in page and 'first, second and sixth' in plain and all(x['what'] in page for x in D.get('mended', [])), 'what the study found is told whole, and what we put right is said')
check(not re.search(r'\b(leaderboard|ranking|winner|first place|score)\b', page, re.I), 'no points, no places, nothing to win by looking kind')
nx = datetime.date.fromisoformat(D['report']['next']); check(nx.weekday() == 4 and nx.day <= 7 and ('No. %d' % D['report']['no']) in page and ('%d %s' % (nx.day, nx.strftime('%B'))) in page, 'it says its number, and the next one is the first Friday of a month')
ill = [x for x in D['stories'] if re.search(r'stroke|hospital|ill\b|heart', x['what'])]; check(ill and all('911' in x.get('care', '') and 'emergency number' in x['care'] for x in ill) and 'href="tel:911"' in P, 'a story about an illness says what to do, and the number can be touched')
before = (P, T); subprocess.run([sys.executable, 'tools/make_kindness.py'], cwd=ROOT, check=True, capture_output=True); check((R('kindness.html'), R('kindness.txt')) == before, 'the page and its plain twin are just what kindness.json says')
print('The way there')
check(all('%s %s 301' % (a, b) in flat(R('_redirects')) for a, b in (('/thanks', '/kindness'), ('/thanks.txt', '/kindness.txt'), ('/thanks.json', '/kindness.json'))), 'its first address still works')
check('href="/kindness"' in R('everything.html') and '/kindness</loc>' in R('sitemap.xml') and '/kindness.txt</loc>' in R('sitemap.xml') and 'aurasense.app/kindness.txt' in R('llms.txt') and '/kindness.txt\n  Link: <https://www.aurasense.app/kindness>; rel="canonical"' in R('_headers'), 'people, search engines and AIs can find it')
check(os.path.isfile(os.path.join(ROOT, 'kindness-share.jpg')) and os.path.getsize(os.path.join(ROOT, 'kindness-share.jpg')) < 300000, 'the picture shown when it is shared is there')
class S(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p): q = super().translate_path(p); return q + '.html' if not os.path.exists(q) and os.path.exists(q + '.html') else q
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path != '/glad': return super().do_GET()
        b = json.dumps({'ok': True, 'glad': {x['id']: [3 * i, i] for i, x in enumerate(D['stories'])}}).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = 'http://127.0.0.1:%d' % srv.server_address[1]
SEE = """()=>{const small=[],low=[],pale=[];const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 document.querySelectorAll('body *').forEach(e=>{if(!e.offsetParent||!e.getBoundingClientRect().width)return;const s=getComputedStyle(e);
  if([...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())){if(parseFloat(s.fontSize)<14)small.push(e.textContent.trim().slice(0,30)+' '+s.fontSize);
   const c=(s.color.match(/[\\d.]+/g)||[]).map(Number),gold=e.closest('.btn.go'),a=lum(c),b=lum(gold?[255,211,154]:[31,25,46]),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<5.5)pale.push(e.textContent.trim().slice(0,30)+' '+k.toFixed(1));}
  if(e.matches('.btn,summary,footer nav a,.home,.src')&&e.getBoundingClientRect().height<43.5)low.push((e.textContent||e.id).trim().slice(0,30))});
 return{small,low,pale,wide:document.documentElement.scrollWidth-innerWidth}}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None), args=['--no-sandbox'])
    for w, h in ((390, 664), (360, 640), (320, 568), (820, 1100), (1200, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 700, has_touch=w < 700); g = c.new_page(); noise = []; asked = []; g.on('console', lambda m: noise.append(m.text) if m.type in ('error', 'warning') else None); g.on('pageerror', lambda e: noise.append(str(e))); g.on('request', lambda r: asked.append(r.url))
        g.goto(B + '/kindness'); first = g.locator('#h-' + D['stories'][0]['id']).bounding_box(); m = g.evaluate(SEE)
        for i in range(g.locator('details').count()): g.locator('details > summary').nth(i).click()
        m2 = g.evaluate(SEE); check(all(x['wide'] <= 0 and not x['small'] and not x['low'] and not x['pale'] for x in (m, m2)) and not noise, '%d x %d: large, clear, easy to touch, and nothing too wide' % (w, h), (m, m2, noise))
        check(first['y'] + first['height'] <= h, '%d x %d: the first story begins on the first screen' % (w, h), first); check(all(x.startswith(B) for x in asked), '%d x %d: it asks nothing of anyone else' % (w, h), [x for x in asked if not x.startswith(B)]); c.close()
    b.close()
print('\n%d checks, %d wrong %s' % (n, len(bad), bad)); sys.exit(1 if bad else 0)
