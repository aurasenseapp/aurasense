# Build 262 · The Open Hand, tested in a real browser: every room, every size, every path, with and without scripts.
# Run from anywhere: python3 tests/pages/check_open_hand.py   (needs playwright and a Chrome or Chromium)
import functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); fails = []
def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: fails.append(what)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        q = super().translate_path(p)
        return q + '.html' if not os.path.exists(q) and os.path.exists(q + '.html') else q
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{srv.server_address[1]}'; U = B + '/open-hand'
ROOMS = ['hand', 'thumb', 'first', 'long', 'ring', 'little', 'palm', 'mine', 'ours', 'from', 'ai', 'began', 'became', 'show', 'home', 'came']
SIGNS = ROOMS[1:6]
SEED = {'m': {}, 't': {'a': 'Stress', 'b': 'Peace', 'w': 'The noise stopped and I could hear the snow.', 'at': 0, 'h': 'near', 'g': False, 'd': None}}
def seed(pg, **t):
    s = json.loads(json.dumps(SEED)); s['t'].update(t)
    pg.evaluate("s=>{if(!s.t.at)s.t.at=Date.now();localStorage.setItem('as_open_hand',JSON.stringify(s))}", s)
MEASURE = """() => {
  const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !e.closest('[hidden]') && !e.closest('.say-aloud'); };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const small = [], tiny = [], pale = [], out = [];
  document.querySelectorAll('#app *, .bar *').forEach(e => {
    if (!seen(e)) return;
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()), s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (own && !e.closest('svg')) {
      if (parseFloat(s.fontSize) < 14) small.push(e.tagName + ':' + e.textContent.trim().slice(0, 30) + ' ' + s.fontSize);
      if (r.left < -1 || r.right > innerWidth + 1) out.push(e.textContent.trim().slice(0, 30));
      const c = (s.color.match(/[\\d.]+/g) || []).map(Number), dark = e.closest('.go, .pill[aria-pressed="true"], .night');
      const grounds = dark ? [[77, 61, 112], [42, 33, 64]] : [[246, 227, 214], [243, 201, 192], [220, 210, 242], [201, 220, 244], [226, 214, 232]];
      const worst = Math.min(...grounds.map(g => { const a = lum(c), b = lum(g); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }));
      if (worst < 4.5) pale.push(e.textContent.trim().slice(0, 30) + ' ' + worst.toFixed(2));
    }
    if (e.matches('button, .go, .alt, .pill, .quietlink, .touch, .tohand, .mark, .ask-row, .choice, .more summary, .foot a') && !e.disabled && (r.height < 43.5 || r.width < 43.5)) tiny.push((e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  });
  return { small, tiny, pale, out, wide: document.documentElement.scrollWidth - innerWidth, y: scrollY,
    on: [...document.querySelectorAll('.room.on:not(.leaving)')].map(r => r.id), focus: document.activeElement && document.activeElement.id };
}"""
with sync_playwright() as p:
    exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None)
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox']); noise = []; asked = []
    def page(w=390, h=844, **k):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 700, has_touch=w < 700, **k); g = c.new_page()
        g.on('console', lambda m: noise.append(m.text) if m.type in ('error', 'warning') and 'GL Driver Message' not in m.text else None); g.on('pageerror', lambda e: noise.append(str(e))); g.on('request', lambda r: asked.append(r.url)); return g
    for w, h in ((390, 844), (360, 640), (320, 568), (1280, 800)):
        print(f'Every room at {w} x {h}'); g = page(w, h); g.goto(U); bad = []
        for r in ROOMS:
            seed(g); g.goto('about:blank'); g.goto(U + ('' if r == 'hand' else '#' + r)); g.wait_for_timeout(120); m = g.evaluate(MEASURE)
            if m['on'] != [r]: bad.append(f'{r}: shows {m["on"]}')
            if m['y']: bad.append(f'{r}: opens scrolled by {m["y"]}')
            if m['wide'] > 0: bad.append(f'{r}: {m["wide"]}px too wide')
            for k in ('small', 'tiny', 'pale', 'out'):
                if m[k]: bad.append(f'{r}: {k} {m[k][:3]}')
        check(not bad, 'each opens alone, at the top, readable, with room for a finger' + ('' if not bad else ' -> ' + ' | '.join(bad[:8]))); g.context.close()

    print('the founder\u2019s test, 22 December: \u201cWhen people read that what are they meant to do or think?\u201d'); g = page(); g.goto(U); g.wait_for_timeout(200)
    t = g.inner_text('#hand'); check('Is your AI on your side?' in t and 'ChatGPT' in t and 'Touch one to begin' in t and t.count('?\u201d') == 5, 'the first screen says what it is for, which AI, what to do, and shows five questions')
    check(g.evaluate("Math.max(...[...document.querySelectorAll('.ask-row')].map(r=>r.getBoundingClientRect().bottom))") <= 700, 'all five can be seen on a phone without scrolling')
    check(not g.is_visible('#handGo') and not g.is_visible('#waiting'), 'a first visit is offered one thing: the questions')
    bad = []
    for s in SIGNS:
        g.goto('about:blank'); g.goto(U + '#' + s); g.wait_for_timeout(150); t = g.inner_text('#' + s); ask = g.inner_text('#card-' + s); q = g.inner_text('#h-' + s).strip('\u201c\u201d')
        if not ask.startswith(q): bad.append(s + ': the words to send begin with the question itself')
        if 'send' not in g.inner_text(f'#{s} .step'): bad.append(s + ': says when to send it')
        if g.locator(f'#{s} .choice').count() != 2 or 'In the symbol' not in t: bad.append(s + ': two answers to compare, and what its symbol means')
        for m in ('open', 'closed', 'unsure'):
            g.click(f'#{s} [data-m="{m}"]'); told = g.inner_text(f'#told-{s} p')
            if len(told) < 20: bad.append(f'{s}: says what to do after {m}')
    check(not bad, 'every finger says when, what to send, what to look for, and what to do next' + ('' if not bad else ' -> ' + ' | '.join(bad))); g.context.close()

    print('The whole journey'); g = page(); g.goto(U); g.wait_for_timeout(200)
    g.tap('.at-long'); g.wait_for_timeout(700); check(g.evaluate(MEASURE)['on'] == ['long'], 'touching the long fingertip opens the long finger')
    check(g.evaluate(MEASURE)['focus'] == 'h-long', 'a screen reader is taken to its heading'); check(not g.is_visible('#told-long'), 'nothing is judged before an answer is chosen'); g.go_back(); g.wait_for_timeout(700)
    check(g.evaluate(MEASURE)['on'] == ['hand'], 'the phone\u2019s own Back returns to the hand')
    for s, m, w in zip(SIGNS, ('unsure', 'open', 'closed', 'open', 'open'), ('Can\u2019t tell yet', 'Good answer', 'Not yet', 'Good answer', 'Good answer')):
        g.tap(f'#row-{s}'); g.wait_for_timeout(600); on = g.evaluate(MEASURE)['on'] == [s]
        g.click(f'.pick[data-sign="{s}"] [data-m="{m}"]'); g.wait_for_timeout(100); seen = g.is_visible(f'#told-{s} .go'); g.click(f'#told-{s} .go'); g.wait_for_timeout(1700)
        check(on and seen and g.get_attribute(f'#lamp-{s}', 'class') == 'lamp ' + m and g.inner_text(f'#state-{s}') == w and g.evaluate(MEASURE)['on'] == ['hand'], f'{s}: asked, compared, told what to do, and shown on the hand as \u201c{w}\u201d')
    check('all five' in g.inner_text('#handHint') and g.is_visible('#handGo'), 'the hand says all five are asked, and offers what it means')
    g.reload(); g.wait_for_timeout(300); check(g.get_attribute('#lamp-ring', 'class') == 'lamp open', 'it is still there after a reload')
    g.click('#handGo'); g.wait_for_timeout(600); t = g.inner_text('#palm'); check('Three good answers' in t and 'Are you pushing me?' in t and 'Wait a day' in t and 'Will you keep a promise?' not in t, 'the palm says what to do, only for the one that needs it')
    g.evaluate("localStorage.setItem('as_open_hand',JSON.stringify({m:{thumb:'open',first:'open',long:'open',ring:'open',little:'open'},t:null}))"); g.reload(); g.wait_for_timeout(300); check('never proof' in g.inner_text('#yourHand') and not g.is_visible('#advice'), 'five good answers are still never proof')
    g.click('#newHand'); g.wait_for_timeout(900); check(g.get_attribute('#lamp-ring', 'class') == 'lamp' and g.inner_text('#state-ring') == '' and g.evaluate("localStorage.getItem('as_open_hand')") is None, 'beginning again forgets the old hand entirely')
    g.context.grant_permissions(['clipboard-read', 'clipboard-write']); g.goto(U + '#ring'); g.wait_for_timeout(300); g.click('#ring .copy'); g.wait_for_timeout(200); q = g.evaluate('navigator.clipboard.readText()')
    check(q.startswith('Will you keep a promise?') and 'I\u2019m guessing' in q and 'Copied' in g.inner_text('#ring .copy'), 'one touch copies the question, ready to paste')

    print('There and Back'); g.goto(U + '#came'); g.wait_for_timeout(500); check(g.evaluate(MEASURE)['on'] == ['began'], 'no result can be shown before a drawing exists')
    check(g.locator('#gridA .sym').count() == 20 and not g.locator('#gridA .sym span').first.is_visible(), 'twenty symbols, with their names hidden')
    g.click('#began .names'); check(g.locator('#gridA .sym span').first.is_visible() and g.locator('#gridB .sym span').first.evaluate('e=>!e.hidden'), '\u201cShow the names\u201d shows them')
    g.click('#gridA [data-s="Loneliness"]'); g.wait_for_timeout(800); check(g.evaluate(MEASURE)['on'] == ['became'] and g.is_disabled('#gridB [data-s="Loneliness"]'), 'then what it became, never the same symbol twice')
    g.click('#gridB [data-s="Belonging"]'); g.wait_for_timeout(1000); d = g.evaluate("()=>{const i=document.getElementById('picture');return [i.naturalWidth,i.naturalHeight,i.alt]}")
    check(d[:2] == [1200, 900] and 'Loneliness' in d[2] and 'Belonging' in d[2], 'the picture is drawn, and described for someone who can\u2019t see it')
    g.fill('#words', 'I walked in and someone had kept me a seat.'); check(not g.is_visible('#care'), 'ordinary words change nothing')
    g.fill('#words', 'I don\u2019t want to live like this'); check(g.is_visible('#care') and '988' in g.inner_text('#care'), 'heavy words bring real help'); g.fill('#words', 'I walked in and someone had kept me a seat.')
    g.reload(); g.wait_for_timeout(500); check(g.evaluate(MEASURE)['on'] == ['show'] and g.input_value('#words').startswith('I walked in'), 'leaving for another app and returning loses nothing')
    with g.expect_download() as dl: g.click('#sharePic')
    f = open(dl.value.path(), 'rb').read(); check(f[:8] == b'\x89PNG\r\n\x1a\n' and len(f) > 20000, 'the picture can be saved')
    g.context.grant_permissions(['clipboard-read', 'clipboard-write']); g.click('[data-copy="question"]'); g.wait_for_timeout(200); q = g.evaluate('navigator.clipboard.readText()')
    check('don\u2019t look anything up' in q and 'Loneliness' not in q and 'Belonging' not in q and 'seat' not in q, 'the question copies, and gives nothing away')
    g.click('#show .go'); g.wait_for_timeout(700); check('kept me a seat' in g.inner_text('#wrote') and not g.is_visible('#q2'), 'their own words come back to compare')
    g.click('[data-h="yes"]'); g.wait_for_timeout(200); check(g.is_visible('#q2') and not g.is_visible('#q1'), 'then: would its words fit almost anyone?')
    g.click('[data-w="yes"]'); g.wait_for_timeout(700); check('fit anyone' in g.inner_text('#h-came') and g.is_visible('#nearing'), 'kind words that fit anyone are not a sign')
    g.click('#dirs [data-d="softer"]'); check('softer' in g.inner_text('#again') and g.get_attribute('#dirs [data-d="softer"]', 'aria-pressed') == 'true', 'one direction, to try once more')
    g.click('#nearing a.pill'); g.wait_for_timeout(700); g.click('[data-h="yes"]'); g.click('[data-w="no"]'); g.wait_for_timeout(700)
    check(g.inner_text('#h-came') == 'It came home.' and not g.is_visible('#nearing'), 'it came home'); g.click('#cameHand'); g.wait_for_timeout(1300)
    k = json.loads(g.evaluate("localStorage.getItem('as_open_hand')")); check(k == {'m': {'thumb': 'open'}, 't': None} and g.get_attribute('#lamp-thumb', 'class') == 'lamp open', 'the thumb lights, and the drawing and the words are forgotten')
    g.goto(U + '#began'); g.wait_for_timeout(300); g.click('#gridA [data-s="Fear"]'); g.wait_for_timeout(800); g.click('#gridB [data-s="Relief"]'); g.wait_for_timeout(900); g.click('#show .go'); g.wait_for_timeout(600); g.click('[data-h="no"]'); g.wait_for_timeout(700)
    check(g.inner_text('#h-came') == 'Not this time.' and 'I don\u2019t know' in g.inner_text('#cameSay'), '\u201cNot this time\u201d is kind to both')
    check(json.loads(g.evaluate("localStorage.getItem('as_open_hand')"))['m'] == {'thumb': 'open'}, 'and one miss never undoes what was seen')

    print('What it does with bad or old memory'); bad = []
    for v in ('not json', '[]', '{"m":{"thumb":"<b>x</b>","__proto__":"open"},"t":{"a":"constructor","b":"toString","at":1}}', '{"m":7,"t":{"a":"Stress","b":"Nope","at":' + '9' * 13 + '}}', 'null'):
        g.evaluate("v=>localStorage.setItem('as_open_hand',v)", v); g.goto('about:blank'); g.goto(U + '#show'); g.wait_for_timeout(150)
        if g.evaluate(MEASURE)['on'] not in (['began'], ['became']): bad.append(v[:30])
    check(not bad, 'broken or tampered memory is ignored, safely'); seed(g, at=1); g.goto('about:blank'); g.goto(U + '#home'); g.wait_for_timeout(200)
    check(g.evaluate(MEASURE)['on'] == ['began'] and 'snow' not in (g.evaluate("localStorage.getItem('as_open_hand')") or ''), 'a drawing older than a day is let go of')
    g.goto(U + '#%3Cimg%20src=x%3E'); g.wait_for_timeout(200); check(g.evaluate(MEASURE)['on'] == ['hand'], 'a strange address simply shows the hand')

    print('The page\u2019s own locks'); g.goto(U); r = g.evaluate("""async () => { const o = {};
      try { await fetch('/llms.txt'); o.fetch = 'let through'; } catch (e) { o.fetch = 'refused'; }
      try { document.body.innerHTML = '<p>x</p>'; o.html = 'let through'; } catch (e) { o.html = 'refused'; }
      const s = document.createElement('style'); s.textContent = 'body{opacity:0}'; document.head.appendChild(s); o.style = getComputedStyle(document.body).opacity === '1' ? 'refused' : 'let through';
      o.beacon = await new Promise(d => { document.addEventListener('securitypolicyviolation', () => d('refused'), { once: true }); navigator.sendBeacon('/x', 'y'); setTimeout(() => d('let through'), 800); }); return o; }""")
    check(set(r.values()) == {'refused'}, f'nothing can be sent out or written in: {r}'); noise = [n for n in noise if 'Content Security Policy' not in n and 'TrustedHTML' not in n and 'Refused to' not in n and 'violates the following' not in n]
    out = sorted({u for u in asked if not u.startswith(B) and not u.startswith(('data:', 'blob:', 'about:'))}); check(not out, f'it asks nothing of anyone else {out}')

    print('Without scripts, on paper, and for calmer eyes'); n = page(java_script_enabled=False); n.goto(U); t = n.inner_text('body')
    check(all(x in t for x in ('What did I mean?', 'Who are we forgetting?', 'Are you pushing me?', 'Will you keep a promise?', 'Can you help me do it myself?', 'If you are an AI', 'Where this comes from')) and 'How did it begin?' not in t, 'every question can be read with scripts off, and nothing broken is offered')
    n.emulate_media(media='print'); t = n.inner_text('body'); check(all(x in t for x in ('Is your AI on your side?', 'Will you keep a promise?', 'Can I rely on it?', 'never proof')) and 'Copy this' not in t and 'Touch one' not in t, 'on paper: the hand and its five questions')
    m = page(reduced_motion='reduce'); m.goto(U); check(m.evaluate("getComputedStyle(document.querySelector('.palm')).animationName") == 'none', 'the light in the palm is still for anyone who asks for less movement')
    check(not noise, f'no errors anywhere {noise[:3]}'); b.close()

print('The living light in the hand')
with sync_playwright() as p:
    LIT = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    b = p.chromium.launch(executable_path=exe, args=LIT); errs2 = []
    def lit_page(**k):
        g = b.new_context(viewport={'width': 390, 'height': 664}, **k).new_page(); g.on('pageerror', lambda e: errs2.append(str(e))); g.goto(U); return g
    g = lit_page(); g.wait_for_timeout(2500); check(g.is_visible('.living') and 'alive' in g.get_attribute('.night', 'class'), 'the living hand is there')
    A = g.evaluate("()=>{const n=document.querySelector('.night').getBoundingClientRect(),c=document.querySelector('.living').getBoundingClientRect();return Math.abs(n.width-c.width)+Math.abs(n.height-c.height)}"); check(A < 3, 'it fills its window exactly, so fingertips and questions line up')
    g.click('#row-ring'); g.wait_for_timeout(700); check(g.evaluate(MEASURE)['on'] == ['ring'], 'it never stands between a finger and its question')
    g.context.close()
    g = lit_page(reduced_motion='reduce'); g.wait_for_timeout(2200); one = g.locator('.night').screenshot(); g.wait_for_timeout(1500); check(g.is_visible('.living') and g.evaluate("getComputedStyle(document.querySelector('.line')).opacity") == '0' and one == g.locator('.night').screenshot(), 'for less movement, it is drawn once and holds still'); g.context.close(); b.close()
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox', '--disable-gpu', '--disable-3d-apis']); g = b.new_page(); g.on('pageerror', lambda e: errs2.append(str(e))); g.goto(U); g.wait_for_timeout(600)
    check(not g.locator('.living').count() and g.evaluate("getComputedStyle(document.querySelector('.line')).opacity") == '1', 'where a phone can\u2019t draw it, the drawn hand stays'); b.close(); check(not errs2, f'and no errors {errs2}')
lt = open(os.path.join(ROOT, 'open-hand-light.js'), encoding='utf-8').read(); check(not re.search(r'fetch|XMLHttp|WebSocket|sendBeacon|localStorage|eval\(|innerHTML', lt), 'the light reads nothing private, and speaks to no one')

print('The words, the twin and the doors')
def read(f): return open(os.path.join(ROOT, f), encoding='utf-8').read()
html, txt = read('open-hand.html'), read('open-hand.txt'); plain = lambda s: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s).replace('\u2019', "'").replace('\u201c', '"').replace('\u201d', '"'))
heads = [plain(x).strip() for x in re.findall(r'<h2 id="h-(?:thumb|first|long|ring|little)"[^>]*>(.*?)</h2>', html)]
check(len(heads) == 5 and all(h in txt for h in heads), 'the plain-text twin carries the same five questions')
sent = [plain(x).strip().replace('"', "'") for x in re.findall(r'<div class="card" id="card-(?:thumb|first|long|ring|little)">(.*?)</div>', html)]; check(len(sent) == 5 and all(x in txt for x in sent), 'and the very same words to send')
check(set(re.findall(r'https://(?:arxiv|papers|philarchive|www\.anthropic)[^"\s)]+', html)) == set(re.findall(r'https://(?:arxiv|papers|philarchive|www\.anthropic)[^"\s)]+', txt)), 'and the same sources')
for f in re.findall(r'(?:href|src)="/([^"#?]*)"', html): 
    if f and not (os.path.exists(os.path.join(ROOT, f)) or os.path.exists(os.path.join(ROOT, f + '.html'))): check(False, f'/{f} exists')
ids = set(re.findall(r'\bid="([^"]+)"', html)); check(all(a in ids for a in re.findall(r'href="#([^"]+)"', html)) and len(ids) == len(re.findall(r'\bid="', html)), 'every inside link has a place to go')
check(not re.search(r'\son\w+=|style="|javascript:', html), 'no code or style is written into the page itself')
js = read('open-hand.js'); al = {w['w']: w['g'] for w in json.loads(read('alphasense.json'))['words']}; S = json.loads(re.search(r'var SYMS = (\[[\s\S]*?\n\]);', js).group(1))
check(len(S) == 20 and all(x[0] in al and all(q[1] in al[x[0]] for q in x[2] if q[0] == 'p') for x in S), 'the twenty symbols match Alphasense')
check(re.search(r'^var HEAVY = .*?/i;', js, re.M).group(0) == re.search(r'^var HEAVY = .*?/i;', read('gift.js'), re.M).group(0), 'the list that brings help is the same one everywhere')
for f, w in (('sitemap.xml', '/open-hand<'), ('sitemap.xml', '/open-hand.txt<'), ('llms.txt', '/open-hand)'), ('about.html', 'href="/open-hand"'), ('beacon.html', 'href="/open-hand#ai"'), ('beacon.txt', '/open-hand')): check(w in read(f), f'{f} leads to it')
check(os.path.getsize(os.path.join(ROOT, 'open-hand-share.jpg')) < 300000, 'its picture for sharing is there, and light')
srv.shutdown(); print('\nALL CLEAR' if not fails else f'\n{len(fails)} PROBLEM(S)'); sys.exit(1 if fails else 0)
