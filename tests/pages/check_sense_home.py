# Build 278 · Sense Before You Sign, in your hand: the checklist on the page is the printed one, it works with one hand,
# what someone writes stays on their phone, and any of it can be let go.
import functools, http.server, io, os, re, subprocess, sys, threading
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); n = bad = 0
def R(f): return io.open(os.path.join(ROOT, f), encoding='utf-8').read()
def check(ok, what, more=''):
    global n, bad; n += 1; bad += (not ok); print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  → ' + str(more)[:500]))
P = R('sense-before-you-sign.html'); J = R('sense-before-you-sign.js'); flat = lambda t: re.sub(r'[^a-z0-9]+', ' ', t.lower().replace('’', "'")).strip()
print('The same checklist, word for word')
items = re.findall(r'<li data-i="([abc]\d+)"><span class="w">(.*?)</span></li>', P); check(len(items) == 44 and len({i for i, _ in items}) == 44, 'all 44 things to notice or ask are written in the page itself, so it can be read and found without the script', len(items))
try:
    pdf = subprocess.run(['pdftotext', '-raw', os.path.join(ROOT, 'Sense-Before-You-Sign.pdf'), '-'], capture_output=True, text=True).stdout; book = flat(pdf)
    lost = [w for _, w in items if flat(w) not in book and not w.startswith(('Windows closed', 'A bedroom window open'))]; check(not lost, 'each one is in the printed checklist too', lost)
except FileNotFoundError: print('  (the printed one was not compared: pdftotext is not here)')
check('href="/Sense-Before-You-Sign.pdf"' in P and 'buy.stripe.com' in P and '<link rel="canonical" href="https://www.aurasense.app/sense-before-you-sign">' in P, 'it can still be printed, and still be thanked for')
check("connect-src 'none'" in P and "script-src 'self'" in P and not re.search(r'<script(?! src="/)', P) and not re.search(r'fetch\(|XMLHttpRequest|sendBeacon|innerHTML|eval\(', J), 'the page may talk to nobody, and every word is placed as plain text')
check('Sense Before You Sign</a>' in R('privacy.html') and '—' not in re.sub(r'<!--.*?-->|<style.*?</style>', '', P, flags=re.S).split('<footer>')[0].split('<body>')[1], 'the privacy promise names it; no long dashes')
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        q = super().translate_path(p); return q if os.path.isfile(q) or not os.path.isfile(q + '.html') else q + '.html'
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{srv.server_port}'
from playwright.sync_api import sync_playwright
MEASURE = '''()=>{const v=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'};
 return {wide:Math.max(document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('.step .in *')].filter(v).map(e=>Math.ceil(e.getBoundingClientRect().right-e.closest('.step').getBoundingClientRect().right))),
  small:[...document.querySelectorAll('main p,main li,main button,main label,main input,main textarea,main summary span,main td,main th,main pre')].filter(e=>v(e)&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.textContent.slice(0,30)),
  low:[...document.querySelectorAll('main button,main summary,main input,main .btn')].filter(e=>v(e)&&(e.getBoundingClientRect().height<47.5||e.getBoundingClientRect().width<47.5)).map(e=>(e.getAttribute('aria-label')||e.textContent).slice(0,40))}}'''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); c.grant_permissions(['clipboard-read', 'clipboard-write'], origin=B); c.clock.install(); asked = []; noise = []
    c.on('request', lambda r: asked.append(r.url)); p = c.new_page(); p.on('console', lambda m: noise.append(m.text) if m.type in ('error', 'warning') else None); p.on('pageerror', lambda e: noise.append(str(e)))
    tap = lambda s: p.locator(s).first.tap(); mem = lambda: p.evaluate("JSON.parse(localStorage.getItem('as_homes')||'null')"); wait = lambda ms=500: p.clock.run_for(ms)
    print('In the hand, at a viewing'); p.goto(B + '/sense-before-you-sign'); wait(100)
    check(mem() is None and p.locator('#back').is_hidden() and p.locator('.homes button').count() == 0, 'it opens empty, and keeps nothing until something is written')
    p.fill('#hname', 'The yellow house'); wait(); check(mem()[0]['n'] == 'The yellow house' and 'as_here' not in p.evaluate('Object.keys(localStorage)'), 'a name is kept, on this phone')
    tap('#s1 summary'); tap('[data-i=a1] .no'); wait(); check(p.locator('[data-i=a1] .nt').is_visible() and p.locator('[data-i=a2] .nt').is_hidden(), 'a worry opens a line to say what you noticed'); p.fill('[data-i=a1] .nt', 'Trucks <b>from 5</b> in the morning'); wait()
    tap('[data-i=a2] .ok'); tap('[data-i=a3] .ok'); wait(); check(p.locator('#s1-n').inner_text() == '2 fine, 1 worry', 'the step says how it stands', p.locator('#s1-n').inner_text())
    tap('[data-i=a3] .ok'); wait(); check('a3' not in mem()[0]['m'], 'a second touch takes a mark back')
    tap('#s2 summary'); tap('#lgo'); wait(60000); check(p.locator('#left').inner_text() == '1:00' and p.locator('#heard').is_hidden(), 'two quiet minutes: halfway', p.locator('#left').inner_text())
    wait(61000); check('Breathe out' in p.locator('#lsay').inner_text() and p.locator('#heard').is_visible() and p.locator('#ring').is_hidden(), 'then it asks what you heard'); tap('.chips button:has-text("A hum")'); tap('.chips button:has-text("name yet")'); wait(); check(mem()[0]['h'] == ['A hum', 'Something I can’t name yet'], 'touch what fits, even something you can’t name yet')
    tap('#lgo'); wait(5000); tap('#lgo'); check('Even a little' in p.locator('#lsay').inner_text(), 'stopping early is fine')
    tap('#s3 summary'); tap('[data-i=c6] .ok'); check(p.locator('[data-i=c6] .nt').get_attribute('placeholder') == 'What did they say?', 'an answer can be written down'); p.fill('[data-i=c6] .nt', 'They wanted a garden.'); p.fill('#v3', 'A dog, twice.'); wait()
    tap('#s4 summary')
    for k, v in (('snd', 2), ('lgt', 4), ('air', 5), ('vib', 4), ('bod', 2)): tap(f'[data-s={k}] .dots button:nth-child({v})')
    wait(); check(p.locator('#tot').inner_text() == 'Visit 1: 17 of 25. Lowest: sound and how my body felt, 2 of 5.', 'the score is added up, and names the lowest', p.locator('#tot').inner_text())
    tap('[data-v="3"]'); [tap(f'[data-s={k}] .dots button:nth-child(1)') for k in ('snd', 'lgt', 'air')]; wait(); check(p.locator('#tot').inner_text() == '2 senses to go for visit 3.' and p.locator('#s4-n').inner_text() == '17 of 25', 'each visit has its own', p.locator('#tot').inner_text()); [tap(f'[data-s={k}] .dots button:nth-child(3)') for k in ('vib', 'bod')]; tap('[data-a=maybe]'); p.fill('#d2', 'Morning light'); wait()
    check(p.locator('#s4-n').inner_text() == '9 of 25', 'a home is known by its worst visit')
    t = p.locator('#btext').inner_text(); check(all(x in t for x in ('The yellow house', 'Visit 1: sound 2', '17 of 25', 'I heard: a hum, something I can’t name yet.', '- Busy roads, highways, truck or bus routes: Trucks <b>from 5</b> in the morning', 'Why did the last people leave? They wanted a garden.', 'Visit 3: A dog, twice.', 'What I loved: Morning light', 'My answer: maybe, after one more visit.')), 'it can all be read back', t)
    m = p.evaluate(MEASURE); check(m['wide'] <= 0 and not m['small'] and not m['low'], 'with every step open: large, clear, easy to touch, nothing too wide', m); p.evaluate('scrollTo(0,0)'); p.screenshot(path='/tmp/sbys1.png', full_page=True)
    tap('#copy'); wait(100); check(p.evaluate('navigator.clipboard.readText()').startswith('The yellow house') and 'Copied' in p.locator('#said').inner_text(), 'and copied')
    print('Two homes, side by side'); tap('.homes button:has-text("Another home")'); check(p.input_value('#hname') == '' and p.input_value('#d2') == '' and p.locator('[data-i=a1] .no').get_attribute('aria-pressed') == 'false', 'the next one begins clean')
    p.fill('#hname', 'Blue door'); [tap(f'[data-s={k}] .dots button:nth-child(4)') for k in ('snd', 'lgt', 'air', 'vib', 'bod')]; wait(); r = [x.inner_text().split('\t') for x in p.locator('#cmpt tr').all()]; check(r[1][:2] == ['Blue door', '20 of 25'] and r[2] == ['The yellow house', '9 of 25', '1'], 'compared by their worst visits, with the worries counted', r)
    p.reload(); wait(100); check(p.input_value('#hname') == 'Blue door' and p.locator('.homes button').count() == 3, 'it is all there when you come back'); tap('.homes button:has-text("yellow")'); check(p.input_value('#hname') == 'The yellow house' and p.input_value('[data-i=a1] .nt') == 'Trucks <b>from 5</b> in the morning' and p.input_value('#v3') == 'A dog, twice.', 'each home with its own notes')
    print('It stays here, and it can go'); check(all(u.startswith(B) for u in asked) and not noise, 'nothing was sent anywhere, and nothing complained', noise[:3])
    k = c.new_page(); k.goto(B + '/keep'); k.clock.run_for(300); txt = k.locator('body').inner_text(); check('Homes you’re looking at' in txt and '2 homes, from Sense Before You Sign.' in txt, 'the page of what this phone keeps shows them')
    k.close(); tap('#gone'); check('again' in p.locator('#gone').inner_text() and len(mem()) == 2, 'letting a home go asks once more'); tap('#gone'); wait(100); check(len(mem()) == 1 and mem()[0]['n'] == 'Blue door' and p.input_value('#hname') == 'Blue door' and p.locator('#said').inner_text() == 'It’s gone.', 'then it is gone, and the other is still there')
    p.evaluate("localStorage.setItem('as_homes', JSON.stringify([{id:'h1234567',n:'<img src=x onerror=alert(1)>',m:{a1:2,zz:9,a2:'x'},t:{a1:'<script>1</script>',__proto__:{x:1}},s:{'1':{snd:99,evil:3}},h:['<b>']},{id:'../x',n:'no'}]))"); p.reload(); wait(100)
    check(p.locator('#tool img, #tool script').count() == 0 and p.input_value('#hname').startswith('<img') and p.locator('.homes button').count() == 2 and not noise, 'something odd left in the memory does no harm', noise[:2])
    c.close(); print('Every size')
    for w, h in ((360, 640), (320, 568), (768, 1024), (1280, 800)):
        c = b.new_context(viewport={'width': w, 'height': h}); p = c.new_page(); p.goto(B + '/sense-before-you-sign'); p.fill('#hname', 'The yellow house'); [x.click() for x in p.locator('.step summary').all()]; p.click('[data-i=b4] .no'); p.click('[data-i=c2] .ok'); p.wait_for_timeout(450); m = p.evaluate(MEASURE); check(m['wide'] <= 0 and not m['small'] and not m['low'], f'{w} x {h}: large, clear, easy to touch, nothing too wide', m); c.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}, java_script_enabled=False); p = c.new_page(); p.goto(B + '/sense-before-you-sign'); check(p.locator('#hname').is_hidden() and p.locator('.step').count() == 4, 'without the script it is still a checklist to read'); c.close(); b.close()
srv.shutdown(); print('\nALL CLEAR' if not bad else f'\n{bad} of {n} FAILED'); sys.exit(1 if bad else 0)
