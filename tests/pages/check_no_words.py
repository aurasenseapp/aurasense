"""Can you read a language you've never seen? The page's self-check · Build 280 · 25 December 2026.
Run from anywhere:  python3 tests/pages/check_no_words.py   (needs playwright and a Chrome or Chromium)
Checks that the symbols are Alphasense's own, stroke for stroke; that neither colour, order nor what a screen reader says gives an answer away before a choice;
that the score is right; that nothing is kept or sent; and that it can be read and touched on a small phone."""
import collections, functools, html, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); n = 0; fails = []
def R(f): return open(os.path.join(ROOT, f), encoding='utf-8').read()
def check(ok, what, more=''):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else f'  → {more}'))
    if not ok: fails.append(what)
P, J, C = R('no-words.html'), R('no-words.js'), R('no-words.css'); A = {w['w']: w for w in json.loads(R('alphasense.json'))['words']}
print('The symbols')
S = re.findall(r'<symbol id="s-([a-z]+)" viewBox="0 0 48 48" data-n="([^"]+)" data-c="([^"]+)" data-k="(soft|hard)" data-d="([^"]+)">(.*?)</symbol>', P)
check(len(S) == 20 and collections.Counter(s[3] for s in S) == {'soft': 10, 'hard': 10}, 'ten gentle feelings and ten hard ones', len(S))
check(all(A[s[1]]['g'] == s[5] and A[s[1]]['c'] == s[2] for s in S), 'every one is Alphasense’s own, stroke for stroke, in its own colour', [s[1] for s in S if A[s[1]]['g'] != s[5]])
hints = [s[1] for s in S if any(re.search(r'\b' + w, s[4].lower()) for w in (s[1].lower(), 'rest', 'calm', 'safe', 'love', 'happy', 'sad', 'angr', 'afraid', 'lonely', 'heav', 'tired', 'numb', 'hope', 'joy', 'gentle', 'hold', 'warm', 'tight', 'too much'))]
check(not hints, 'what a screen reader says describes the drawing, and never the feeling', hints)
print('The page itself')
check("default-src 'none'" in P and "connect-src 'none'" in P and "script-src 'self'" in P and P.count('<script') == 1 and ' style=' not in P and not re.search(r'<[^>]*\son[a-z]+\s*=', P), 'one script of our own, and the page may talk to nobody')
check(not re.search(r'fetch\(|XMLHttpRequest|sendBeacon|innerHTML|eval\(|localStorage|sessionStorage|indexedDB|cookie', J), 'nothing in the script could keep or send an answer')
body = re.sub(r'<!--.*?-->', '', P, flags=re.S).split('<body>')[1]; check('—' not in body and '—' not in J.split('*/', 1)[1], 'no long dashes')
check(all(os.path.isfile(os.path.join(ROOT, f)) for f in ('no-words-share.jpg', 'no-words.css', 'no-words.js')), 'its picture for a shared link is there')
check('/no-words' in R('sitemap.xml') and '/no-words' in R('llms.txt') and 'href="/no-words"' in R('alphasense.html') and 'href="/no-words"' in R('about.html') and 'look /no-words' in R('.github/workflows/is-the-door-open.yml'), 'people, AIs and the hourly look can all find it')
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        q = super().translate_path(p); return q if os.path.isfile(q) or not os.path.isfile(q + '.html') else q + '.html'
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{srv.server_port}'
name = {s[0]: s[1] for s in S}; kind = {s[1]: s[3] for s in S}
MEASURE = '''()=>{const v=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'};
 const lum=c=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};const pale=[],small=[],low=[];
 document.querySelectorAll('.wrap *').forEach(e=>{if(!v(e)||e.closest('svg'))return;const c=getComputedStyle(e);if([...e.childNodes].some(t=>t.nodeType===3&&t.textContent.trim())){
  if(parseFloat(c.fontSize)<14)small.push(e.textContent.trim().slice(0,25));const a=lum((c.color.match(/[\\d.]+/g)||[]).map(Number)),b=lum(e.closest('.btn.go')?[255,211,154]:[33,27,56]),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<4.5)pale.push(e.textContent.trim().slice(0,25)+' '+k.toFixed(1))}
  if(e.matches('button,.btn,summary,footer nav a,.home,.go-on a')&&(e.getBoundingClientRect().height<43.5))low.push(e.textContent.trim().slice(0,25))});
 return{wide:document.documentElement.scrollWidth-innerWidth,small,pale,low}}'''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); c.grant_permissions(['clipboard-read', 'clipboard-write'], origin=B); asked, noise = [], []
    c.on('request', lambda r: asked.append(r.url)); p = c.new_page(); p.on('console', lambda m: noise.append(m.text)); p.on('pageerror', lambda e: noise.append(str(e))); p.goto(B + '/no-words')
    T = lambda s: p.locator(s).inner_text(); use = lambda x: name[p.locator(f'#{x} use').get_attribute('href')[3:]]; colour = lambda x: p.locator('#' + x).evaluate('e=>getComputedStyle(e).color')
    def play(how):
        seen, wants, sides, right, slips = [], [], [], 0, []
        for i in range(10):
            a, z, want = use('a'), use('b'), T('#w'); side = 'a' if a == want else 'b'
            if {kind[a], kind[z]} != {'soft', 'hard'} or want not in (a, z): slips.append('pair ' + a + z + want)
            if T('#a-n') or T('#b-n') or p.locator('#next').is_visible() or colour('a') != colour('b'): slips.append('given away ' + want)
            if any(x.lower() in (p.locator('#' + k).get_attribute('aria-label') or '').lower() for k in 'ab' for x in (a, z)): slips.append('spoken ' + want)
            if T('#n') != f'{i + 1} of 10': slips.append(T('#n'))
            pick = how(i, side); p.locator('#' + pick).tap(); p.locator('#' + ('b' if pick == 'a' else 'a')).tap()          # a second touch changes nothing
            ok = pick == side; right += ok
            if T('#say') != (f'Yes, that’s {want}.' if ok else f'That one is {a if pick == "a" else z}. {want} is the other one.') or [T('#a-n'), T('#b-n')] != [a, z]: slips.append('said ' + T('#say'))
            seen += [a, z]; wants.append(want); sides.append(side); p.locator('#next').tap()
        return seen, wants, sides, right, slips
    print('Playing it'); other = {'a': 'b', 'b': 'a'}
    seen, wants, sides, right, slips = play(lambda i, s: s); check(not slips and len(set(seen)) == 20, 'ten pairs, each one gentle and one hard, and nothing gives an answer away before a choice', slips)
    check(collections.Counter(kind[w] for w in wants) == {'soft': 5, 'hard': 5}, 'it asks for five gentle ones and five hard ones, so always choosing the gentle one gets five')
    check(T('#score') == 'You read 10 of 10.' and p.locator('#ask').is_hidden() and p.evaluate("document.activeElement.id") == 'score' and 'never seen this language' in T('#means'), 'all ten right says so', T('#score'))
    p.locator('#send').tap(); p.wait_for_timeout(200); check(p.evaluate('navigator.clipboard.readText()') == 'I read 10 of 10 in a language I’d never seen. Can you? https://www.aurasense.app/no-words' and 'Copied' in T('#sent'), 'a friend can be asked', p.evaluate('navigator.clipboard.readText()'))
    p.locator('#again').tap(); _, w2, s2, right, slips = play(lambda i, s: s if i < 7 else other[s]); check(not slips and T('#score') == 'You read 7 of 10.' and 'some of it reached you' in T('#means') and T('#sent') == '', 'seven right says seven', T('#score'))
    p.locator('#again').tap(); _, w3, s3, right, slips = play(lambda i, s: other[s]); check(not slips and T('#score') == 'You read 0 of 10.' and 'isn’t finished' in T('#means'), 'none right is kind, and says what it teaches us', T('#means'))
    L = [sum(x == 'a' for x in s) for s in (sides, s2, s3)]
    for _ in range(12):
        p.reload(); L.append(use('a') == T('#w'))
    check(len({tuple(w) for w in (wants, w2, w3)}) == 3 and 0 < sum(L[3:]) + sum(L[:3]) < 42, 'every game is different, and the answer moves from side to side')
    check(all(u.startswith(B) for u in asked) and p.evaluate('localStorage.length') == 0 and not c.cookies() and not noise, 'nothing was sent, nothing was kept, nothing went wrong', noise[:3])
    p.reload(); p.locator('#a').focus(); p.keyboard.press('Enter'); p.keyboard.press('Tab'); p.keyboard.press('Tab'); check(p.evaluate('document.activeElement.id') == 'next', 'it can be played with a keyboard', p.evaluate('document.activeElement.id'))
    c.close(); print('On every screen')
    for w, h in ((320, 568), (360, 640), (390, 844), (768, 1024), (1280, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}); p = c.new_page(); p.goto(B + '/no-words'); m1 = p.evaluate(MEASURE); y = p.locator('#a').bounding_box(); box = p.locator('#ask').bounding_box(); p.locator('#b').click(); m2 = p.evaluate(MEASURE); still = p.locator('#ask').bounding_box()['height'] == box['height']
        fit = p.locator('.nm').evaluate_all('e=>e.every(x=>x.scrollWidth<=x.clientWidth+1)')
        for _ in range(9): p.locator('#next').click(); p.locator('#a').click()
        p.locator('#next').click(); [d.evaluate('e=>e.open=true') for d in p.locator('details').all()]; m3 = p.evaluate(MEASURE)
        check(not any(m['wide'] > 0 or m['small'] or m['pale'] or m['low'] for m in (m1, m2, m3)) and y['width'] >= 115 and still and fit, f'{w} wide: large, clear, easy to touch, and nothing jumps when you choose', (m1, m2, m3, y, still, fit)); c.close()
    c = b.new_context(java_script_enabled=False); p = c.new_page(); p.goto(B + '/no-words'); check(p.locator('#ask').is_hidden() and 'see the whole language' in p.inner_text('main'), 'without a script it says so, and points somewhere useful'); b.close()
print(f'\n{n} checks: ' + ('ALL CLEAR' if not fails else f'{len(fails)} FAILED: {fails}')); sys.exit(bool(fails))
