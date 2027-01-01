"""See around any corner: self-check · Build 297 · 31 December 2026.
Run from the repository folder:  python3 tests/pages/check_corner.py   (needs playwright and a Chrome or Chromium)
The promises of aurasense.app/corner: one thing at a time, nothing sent anywhere, a light for everyone it touches and no name on top of
another, heavy words met with care, and what unfolded kept as the person's own Conscious Trajectory, on their own device."""
import functools, http.server, json, os, re, subprocess, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); bad = []; n = 0
def check(ok, what, more=''):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  -> ' + str(more)[:600]))
    if not ok: bad.append(what)
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
H_, J, T, C = R('corner.html'), R('corner.js'), R('corner.txt'), R('corner.css')

print('What it is made of')
check("connect-src 'none'" in H_ and "script-src 'self'" in H_ and "style-src 'self'" in H_ and not re.search(r'<script(?! src="/(kept|corner)\.js")', H_) and ' style=' not in H_ and not re.search(r'<[^>]*\son[a-z]+\s*=', H_), 'two scripts of our own, and the page itself forbids it to talk to anyone')
check(not re.search(r'\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|\bimport\(', J), 'and nothing in it tries to')
check(all('—' not in x and not re.search(r'\bKarl\b|Cochrane', x) for x in (H_, J, T)), 'no long dashes, and the founder isn’t named')
heavy = lambda f: re.search(r'HEAVY\s*=\s*(/.*?/[a-z]*);', R(f)).group(1)
check(heavy('corner.js') == heavy('open-hand.js'), 'it knows heavy words by the same list as the Open Hand')
ask = lambda js: json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
close = ask("global.window={};require('./kept.js');console.log(JSON.stringify(window.AS_KEPT.CLOSE))"); ways = dict(re.findall(r"(\w+): \['([^']+)', '", re.search(r'var WAYS = \{.*?\};', J, re.S).group(0)))
check(close == ways and len(ways) == 4, 'the four ways of closing are said the same here and in what this phone keeps', (close, ways))
MISS = re.findall(r"\['([^']+)', '([^']+)'\]", re.search(r'var MISS = \[.*?\]\];', J, re.S).group(0)); PICK = re.findall(r"'([^']+)'", re.search(r'var PICK = \[(.*?)\];', J).group(1))
flat = lambda s: s.replace('’', "'"); check(len(MISS) == 12 and all('- ' + flat(q) in flat(T) for q, _ in MISS) and all(flat(w) + ':' in flat(T) for w in ways.values()), 'the plain words for AI ask the same questions', [q for q, _ in MISS if '- ' + flat(q) not in flat(T)])
check(all(len(x) <= 28 for _, x in MISS) and all(len(x) <= 28 for x in PICK), 'every light has a short name')

print('The way there')
check('href="/corner"' in R('everything.html') and 'href="/corner"' in R('front-door.html') and 'href="/corner.txt"' in R('front-door.html'), 'it has a door on Everything in Aurasense, and in the Pause at the front door')
check('/corner</loc>' in R('sitemap.xml') and '/corner.txt</loc>' in R('sitemap.xml') and 'aurasense.app/corner.txt' in R('llms.txt') and '/corner.txt\n  Link: <https://www.aurasense.app/corner>; rel="canonical"' in R('_headers'), 'search engines and AIs are told of it')
check(os.path.isfile(os.path.join(ROOT, 'corner-share.jpg')), 'the picture shown when it is shared is there')

class S(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p): q = super().translate_path(p); return q + '.html' if not os.path.exists(q) and os.path.exists(q + '.html') else q
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = 'http://127.0.0.1:%d' % srv.server_address[1]
SEE = """()=>{const v=e=>e.offsetParent!==null||e===document.body,small=[],low=[],pale=[];const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 document.querySelectorAll('body *').forEach(e=>{if(!v(e)||e.closest('svg,.small.ring,.ring.small')||!e.getBoundingClientRect().width)return;const s=getComputedStyle(e);
  if([...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())){if(parseFloat(s.fontSize)<15)small.push(e.textContent.trim().slice(0,30)+' '+s.fontSize);
   if(!e.closest('button:disabled')){const dark=e.closest('.btn:not(.quiet),.card.good,.chip[aria-pressed=true]'),c=(s.color.match(/[\\d.]+/g)||[]).map(Number),a=lum(c),b=lum(dark?[91,58,122]:[243,222,210]),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<4.5)pale.push(e.textContent.trim().slice(0,30)+' '+k.toFixed(2))}}
  if(e.matches('button,summary,footer nav a,.mark,input,textarea')&&e.getBoundingClientRect().height<43.5)low.push((e.textContent||e.id).trim().slice(0,30)+' '+Math.round(e.getBoundingClientRect().height))});
 return{small,low,pale,wide:document.documentElement.scrollWidth-innerWidth,steps:[...document.querySelectorAll('.step')].filter(v).map(e=>e.id)}}"""
CLASH = """()=>{const R=document.querySelector('#ring').getBoundingClientRect(),W=[...document.querySelectorAll('#ring .who')],box=e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return q.width?[q.left,q.top,q.right,q.bottom]:null};
 const L=W.map(w=>{const i=w.querySelector('i').getBoundingClientRect(),c=[(i.left+i.right)/2,(i.top+i.bottom)/2];return{n:w.dataset.n,t:[box(w.querySelector('span')),box(w.querySelector('b'))].filter(Boolean),l:[c[0]-17,c[1]-17,c[0]+17,c[1]+17]}});
 const hit=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1,bad=[],m=document.querySelector('#ring .mid').getBoundingClientRect(),c=[m.left+22,m.top+22,m.right-22,m.bottom-22];
 L.forEach((a,i)=>a.t.forEach(t=>{if(t[0]<0||t[2]>innerWidth||t[1]<R.top-3||t[3]>R.bottom+12)bad.push('off: '+a.n);if(hit(t,c))bad.push(a.n+' on the plan');L.forEach((b,j)=>{if(i!==j&&(hit(t,b.l)||b.t.some(u=>hit(t,u))))bad.push(a.n+' on '+b.n)})}));return bad}"""
PLAN = 'We open a small shop in zanzibarquartz street'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None), args=['--no-sandbox'])
    def open_(w=390, h=664, still=True, init=None):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 700, has_touch=w < 700, reduced_motion='reduce' if still else 'no-preference'); g = c.new_page(); g.noise = []; g.asked = []
        g.on('console', lambda m: g.noise.append(m.text) if m.type in ('error', 'warning') else None); g.on('pageerror', lambda e: g.noise.append(str(e))); g.on('request', lambda r: g.asked.append(r.url + ' ' + (r.post_data or '')))
        if init: c.add_init_script(init)
        g.goto(B + '/corner'); return c, g
    pick = lambda g, t: g.click('#who .chip:text-is("%s")' % t); light = lambda g, t: g.click('#ring .who[data-n="%s"]' % t); txt = lambda g, s: g.inner_text(s)
    for w, h in ((390, 664), (360, 640), (320, 568), (820, 1100), (1200, 800)):
        print('All the way through, at %d x %d' % (w, h)); c, g = open_(w, h); marks = []
        def fine(where):
            m = g.evaluate(SEE); marks.append(m['steps']); check(len(m['steps']) == 1 and m['wide'] <= 0 and not m['small'] and not m['low'] and not m['pale'], where + ': one thing at a time, large, clear, and easy to touch', m)
        fine('the question'); r = g.locator('#begin').bounding_box()
        if w == 390: check(r['y'] + r['height'] <= h, 'the question and its button are on the first screen', r)
        g.click('#begin'); check('Write a few words' in txt(g, '#first'), 'it asks for a few words first'); g.fill('#plan', PLAN); g.click('#begin')
        check(txt(g, '#s-touch .plan') == PLAN, 'their own words stay in sight'); g.click('#all-in'); check('Touch at least one' in txt(g, '#enough'), 'it needs at least one light')
        for t in ('Me', 'Neighbours', 'People I’ll never meet'): pick(g, t)
        fine('who it touches'); q = txt(g, '#miss-q'); g.click('#miss-no'); check(q.startswith('Did we miss ') and txt(g, '#miss-q') != q, 'it offers the ones people forget, one at a time')
        g.click('#who .chip:text-is("Someone else…")'); g.fill('#name', 'The <b>bus</b> driver'); g.click('#add'); check(g.locator('#ring .who').count() == 4 and g.locator('#ring b b').count() == 0 and 'bbus/b driver' in txt(g, '#who').replace('The ', ''), 'someone else can be added, and never as more than plain words', txt(g, '#who'))
        g.click('#all-in'); check(txt(g, '#asked-on') == 'They’ve all been asked', 'nobody is marked as not asked until they say so'); light(g, 'Neighbours'); light(g, 'People I’ll never meet'); check(txt(g, '#asked-on') == 'Go on' and g.locator('#ring .who.un').count() == 2, 'a touch makes a light hollow'); fine('who hasn’t been asked'); check(not g.evaluate(CLASH), 'no name lies on another', g.evaluate(CLASH))
        g.click('#asked-on'); check(not g.is_visible('#closed-on'), 'it waits for an answer'); g.click('#ways .way >> nth=1'); fine('can it be closed again'); check('warning sign' in txt(g, '#line'), 'and answers it plainly'); g.click('#closed-on')
        light(g, 'Me'); light(g, 'Neighbours'); check(txt(g, '#dark').startswith('Still dark: people you’ll never meet and '), 'it says who is still in the dark', txt(g, '#dark')); g.fill('#better', 'Half the shelf is free on Fridays'); fine('who is better off'); g.click('#s-better [data-go=seen]')
        fine('around the corner'); a = txt(g, '#r-ask'); check(a == 'Ask your neighbours.\nYou can’t ask people you’ll never meet. Who could speak for them?', 'the next step is a person to ask', a); check('Half the shelf' in txt(g, '#r-good') and txt(g, '#h-good') == 'Not good for everyone yet', 'it doesn’t call it good for everyone until it is')
        check(not g.noise and not [x for x in g.asked if 'zanzibarquartz' in x.lower() or 'friday' in x.lower()] and all(x.startswith((B, 'data:')) for x in g.asked), 'nothing went wrong, and not one word of it was sent', (g.noise, g.asked)); c.close()
    print('Every light it can hold'); names = sorted({x for _, x in MISS} | set(PICK), key=len)
    for w in (320, 360, 390, 1200):
        c, g = open_(w, 700); wrong = []
        for k in range(1, 8):
            for who in (names[-k:], names[:k], names[k:2 * k]):
                g.evaluate("s=>sessionStorage.setItem('as_corner_now',s)", json.dumps({'plan': 'x', 'who': [{'n': x, 'un': 1} for x in who], 'step': 'asked'})); g.reload(); wrong += g.evaluate(CLASH)
        check(not wrong, '%d wide: from one light to seven, every name can be read' % w, wrong); c.close()
    print('Good for everyone'); c, g = open_(still=False); g.click('#tries .chip >> nth=1'); g.wait_for_timeout(120); check('into' in (g.get_attribute('#stage', 'class') or ''), 'each step falls into the cloud'); g.wait_for_timeout(800)
    check(g.is_visible('#s-touch') and not g.is_visible('#s-start') and not (g.get_attribute('#stage', 'class') or ''), 'and the next one comes out of it')
    for t in ('Me', 'My family', 'An AI'): pick(g, t)
    for _ in range(4): g.click('#miss-yes')
    check(g.locator('#who .chip[aria-pressed=true]').count() == 7 and g.locator('#who .chip:disabled').count() >= 3 and not g.is_visible('#miss') and 'Seven is plenty' in txt(g, '#enough'), 'seven is plenty, and it says so')
    check('An AI told to do it' not in txt(g, '#who'), 'it doesn’t ask about the same one twice'); g.reload(); g.wait_for_timeout(200); check(g.is_visible('#s-touch') and g.locator('#who .chip[aria-pressed=true]').count() == 7, 'if the phone loads the page again, nothing is lost')
    g.click('#all-in'); g.wait_for_timeout(850); g.click('#asked-on'); g.wait_for_timeout(850); g.click('#ways .way >> nth=0'); g.click('#closed-on'); g.wait_for_timeout(850)
    for i in range(7): g.locator('#ring .who').nth(i).click()
    check('mutual benefit' in txt(g, '#dark') and g.locator('#ring .who.lit').count() == 7, 'when every light is lit, it says what we call that'); g.click('#s-better [data-go=seen]'); g.wait_for_timeout(850); check(txt(g, '#h-good') == 'Good for everyone' and 'Every light is lit' in txt(g, '#r-good'), 'and only then is it good for everyone'); check(not g.noise, 'nothing went wrong', g.noise); c.close()
    print('Asking someone, and keeping it'); c, g = open_(init="navigator.clipboard.writeText=t=>{window.__c=t;return Promise.resolve()};if(navigator.share)navigator.share=o=>{window.__s=o.text;return Promise.resolve()};else navigator.share=o=>{window.__s=o.text;return Promise.resolve()}")
    g.fill('#plan', PLAN); g.click('#begin'); pick(g, 'Me'); pick(g, 'Neighbours'); g.click('#all-in'); light(g, 'Neighbours'); g.click('#asked-on'); g.click('#ways .way >> nth=3'); g.click('#closed-on'); g.click('#s-better [data-go=seen]'); g.click('#tell'); said = g.evaluate('window.__s||window.__c')
    check(PLAN in said and 'Not asked yet: Neighbours' in said and 'What have I missed?' in said and said.endswith('https://www.aurasense.app/corner'), 'their words, and the question, go to whoever they choose', said)
    check(g.evaluate("localStorage.getItem('as_corners')") is None, 'nothing is kept until they ask'); g.click('#keep'); k = json.loads(g.evaluate("localStorage.getItem('as_corners')")); check(len(k) == 1 and k[0]['plan'] == PLAN and k[0]['who'][1] == {'n': 'Neighbours', 'un': 1, 'lit': 0} and g.is_visible('#later'), 'then it is, on this device', k)
    g.click('#again'); check(g.is_visible('#earlier') and 'has it happened yet?' in txt(g, '#list'), 'it waits on the first page'); g.click('#list .chip'); g.click('#save'); check('Write a few words' in txt(g, '#kept-say'), 'it asks what unfolded'); g.fill('#unfolded', 'They came on the first day'); g.fill('#next-one', 'Knock first'); g.click('#save')
    t = json.loads(g.evaluate("localStorage.getItem('as_tj_mine')")); k = json.loads(g.evaluate("localStorage.getItem('as_corners')")); check(len(t) == 1 and t[0]['choice'] == PLAN and t[0]['unfolded'] == 'They came on the first day' and t[0]['reflection'] == 'Knock first' and t[0]['mine'] == 1 and len(k) == 1 and k[0]['unfolded'] == t[0]['unfolded'], 'what unfolded is one of their own Conscious Trajectories now', (t, k))
    g.fill('#unfolded', 'They came on the first day, with soup'); g.click('#save'); check(len(json.loads(g.evaluate("localStorage.getItem('as_tj_mine')"))) == 1 and len(json.loads(g.evaluate("localStorage.getItem('as_corners')"))) == 1, 'said again, it is changed, not doubled')
    p2 = c.new_page(); err = []; p2.on('pageerror', lambda e: err.append(str(e))); p2.goto(B + '/keep'); s = p2.inner_text('#list'); check('Corners you looked around' in s and 'Your Conscious Trajectories' in s and not err, 'both are shown at what this phone keeps', s); p2.click('button[aria-label="Read Corners you looked around"]'); s = p2.inner_text('#list'); check('Not asked then: Neighbours' in s and 'with soup' in s and 'I don’t know' in s, 'and can be read there', s); p2.close()
    g.click('#forget'); check('for good' in txt(g, '#forget'), 'forgetting asks once more'); g.click('#forget'); check(g.evaluate("localStorage.getItem('as_corners')") is None and g.evaluate("localStorage.getItem('as_tj_mine')") is None and g.is_visible('#s-start') and not g.is_visible('#earlier'), 'and then it is gone'); check(not g.noise, 'nothing went wrong', g.noise); c.close()
    print('Heavy words'); c, g = open_(); g.fill('#plan', 'I don’t want to be here anymore'); check(g.is_visible('#care') and not g.is_visible('#begin') and '988' in txt(g, '#care'), 'are met with a person to turn to, and the page doesn’t go on asking'); g.fill('#plan', 'We’re moving house'); check(not g.is_visible('#care') and g.is_visible('#begin'), 'and ordinary words aren’t'); c.close()
    b.close()
srv.shutdown(); print('%d checks, %d wrong %s' % (n, len(bad), bad)); sys.exit(1 if bad else 0)
