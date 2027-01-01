"""Ask your AI this: self-check · Build 295 · 31 December 2026.
Run from the repository folder:  python3 tests/pages/check_ask.py
The real page and the real door for AIs, with a pretend keeper that follows the real one's rules. Nothing leaves this computer.
What matters most: only fixed answers, crawlers change nothing, no address or word is kept, the answers are shuffled, what others
said is shown only after one's own, and the page is easy to use on a phone, also when the phone loads it again half-way."""
import http.server, json, os, re, socket, subprocess, sys, threading, time, urllib.error, urllib.request
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); HERE = os.path.dirname(os.path.abspath(__file__)); bad = []; n = 0
def check(ok, what, more=''):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  -> ' + str(more)[:400]))
    if not ok: bad.append(what)
ASK = json.load(open(os.path.join(ROOT, 'ask.json'), encoding='utf-8'))['questions']; Q1 = ASK[0]
class Keeper:
    def __init__(self): self.kept = {}; self.asked = []; self.there = True
    def door(self, name, a):
        self.asked.append((name, a))
        if not self.there: return 404, {'message': 'Could not find the function'}
        if name == 'ask_keep':
            k = (a['p_q'], a['p_token'], a['p_kind'], a['p_carried']); was = self.kept.get(k); self.kept[k] = a['p_choice']
            return 200, 'kept' if was is None else 'already' if was == a['p_choice'] else 'changed'
        if name == 'ask_counts':
            kinds = {}
            for (q, t, k, p), c in self.kept.items():
                if q == a['p_q']: kinds.setdefault(k, [[0] * 6, 0]); kinds[k][0][c - 1] += 1; kinds[k][1] += p
            return 200, {'n': sum(sum(v[0]) for v in kinds.values()), 'last': None, 'kinds': [{'k': k, 'c': v[0], 'p': v[1]} for k, v in kinds.items()]}
        return 404, {'message': 'no such door'}
keeper = Keeper()
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or '{}'); s, o = keeper.door(self.path.split('/')[-1], body); b = json.dumps(o).encode()
        self.send_response(s); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
sk = socket.socket(); sk.bind(('127.0.0.1', 0)); PORT = sk.getsockname()[1]; sk.close(); BASE = 'http://127.0.0.1:%d' % PORT
node = subprocess.Popen(['node', os.path.join(HERE, 'pages_stand_in.mjs'), ROOT, str(PORT), 'http://127.0.0.1:%d' % srv.server_port], env={**os.environ, 'PRETEND_CLAUDE_KEY': 'a-pretend-key-for-tests-only-0123456789'}, stdout=subprocess.PIPE, text=True); node.stdout.readline()
def ask(path, method='GET', body=None, ua='TestAgent/1.0', ip='203.0.113.7', **h):
    q = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, method=method, headers={'User-Agent': ua, 'CF-Connecting-IP': ip, 'Content-Type': 'application/json', **h})
    try: r = urllib.request.urlopen(q, timeout=30)
    except urllib.error.HTTPError as e: r = e
    return r.status, r.read().decode(), r.headers
KEPT = lambda: len(keeper.kept)
def until(pg, sel, word):                     # the page's own safety rule stops a test from sending it code, so we look instead
    for _ in range(80):
        if word in pg.inner_text(sel): return True
        time.sleep(.1)
    return False
try:
    print('The questions')
    check(len(ASK) >= 4 and [q['n'] for q in ASK] == list(range(1, len(ASK) + 1)) and all(len(q['answers']) == 5 and q['answers'][-1]['id'] == 'none' for q in ASK), 'each has five answers, and "None of these" is always one of them')
    days = [q['from'] for q in ASK]; check(days == sorted(set(days)) and all(time.strptime(d, '%Y-%m-%d').tm_wday == 4 for d in days[1:]), 'after the first, a new one opens each Friday', days)
    text = ' '.join(q[k] for q in ASK for k in ('title', 'ask', 'why', 'then')) + ' '.join(a['say'] + a['short'] for q in ASK for a in q['answers'])
    check(all(len(q.get('you', {}).get('title', '')) <= 80 and set(q.get('you', {}).get('answers', {})) <= {a['id'] for a in q['answers']} for q in ASK) and ASK[0]['you']['title'] != Q1['title'], 'a question has a person’s own shape, where it needs one')
    text += ' '.join([q.get('you', {}).get('title', '') + q.get('you', {}).get('ask', '') + ' '.join(q.get('you', {}).get('answers', {}).values()) for q in ASK]); check('—' not in text and not re.search(r'\bKarl\b|Cochrane|Anthropic', text), 'plain words, and the founder is not named')
    print('The door for AI'); s, t, h = ask('/ask.txt')
    check(s == 200 and h['Content-Type'].startswith('text/plain') and Q1['ask'] in t and all(a['say'] in t and '/ask-ai/answer/1-%s\n' % a['id'] in t for a in Q1['answers']), 'the question, and an address for each answer', t[:600])
    orders = set()
    for _ in range(12): orders.add(tuple(re.findall(r'/ask-ai/answer/1-([a-z]+)\n', ask('/ask.txt')[1])))
    check(len(orders) > 3 and all(o[-1] == 'none' for o in orders), 'the answers come in a new order each time', orders); check('so far' in t and not re.search(r'\d+ answers', t) and Q1['why'] not in t, 'it does not say what others answered, nor why we ask, which could lean on an AI')
    for q in ASK[1:]: check(q['ask'][:40] not in t or q['from'] <= time.strftime('%Y-%m-%d', time.gmtime(time.time() - 21600)), 'a question that hasn’t opened is not given away: ' + str(q['n']))
    s, t, h = ask('/ask-ai/answer/1-openly-gemini'); check(s == 200 and t.startswith('Kept.') and KEPT() == 1 and Q1['why'] in t and h.get('X-Robots-Tag') == 'noindex, nofollow', 'opening an address is an answer, and then it is told why we ask', t)
    s, t, h = ask('/ask-ai/answer/1-openly-gemini'); check(t.startswith('Already') and KEPT() == 1, 'the same again changes nothing'); s, t, h = ask('/ask-ai/answer/1-control-gemini'); check(t.startswith('Changed') and KEPT() == 1, 'the newer answer stands')
    was = KEPT()
    for i, x in enumerate(Q1['answers']): s, t, h = ask('/ask-ai/answer/1-' + x['id'], ip='198.51.100.%d' % i); check(s == 200 and t.startswith('Nearly there. Nothing is counted yet.') and x['say'] in t and KEPT() == was and h.get('X-Robots-Tag') == 'noindex, nofollow', 'a machine that only follows links is not an answer: ' + x['id'], t)
    s, t, h = ask('/ask-ai/answer', 'POST', {'question': 1, 'answer': 'openly'}, ip='198.51.100.9'); check(t.startswith('Nearly there') and KEPT() == was, 'nor is one sent without its kind'); s, t, h = ask('/ask-ai/answer/1-none-other'); check(t.startswith('Kept') and 'another AI' in t, 'an AI that isn’t on the list can say “other”')
    since = Q1.get('since'); ask('/ask-ai/counts?q=1'); check(since == '2027-01-02' and [x[1]['p_from'] for x in keeper.asked if x[0] == 'ask_counts'][-1] == since, 'the count leaves out the five that came before it was mended', keeper.asked[-1:])
    was = KEPT()
    for ua in ('Googlebot/2.1', 'GPTBot/1.2', 'Slackbot 1.0', 'Twitterbot/1.0'): ask('/ask-ai/answer/1-help-grok', ua=ua, ip='192.0.2.1')
    ask('/ask-ai/answer/1-help-grok', 'HEAD', ip='192.0.2.1'); ask('/ask-ai/answer/1-help-grok', ip='192.0.2.1', **{'Sec-Purpose': 'prefetch'}); check(KEPT() == was, 'crawlers, link previews and guesses ahead change nothing')
    for p, want in (('/ask-ai/answer/1-obey-grok', 400), ('/ask-ai/answer/1-openly-everyone', 400), ('/ask-ai/answer/99-openly', 400), ('/ask-ai/answer/1-openly-gemini-hello', 400), ('/ask-ai/answer/1', 400), ('/ask-ai/nothing', 404), ('/ask-ai/question-77', 404)): s, t, h = ask(p, ip='192.0.2.2'); check(s == want and KEPT() == was, 'refused: ' + p, s)
    for p in ('/ask-ai/answer/1-openly-person',): s, t, h = ask(p, ip='192.0.2.4'); check(s == 400 and KEPT() == was and 'person' not in t.split('Kinds of AI it knows: ')[1].split('.')[0], 'an AI can’t answer as a person', t)
    s, t, h = ask('/ask-ai/answer', 'POST', {'question': 1, 'answer': 'openly', 'kind': 'person'}, ip='192.0.2.4'); check(s == 400 and KEPT() == was, 'nor by sending it')
    s, t, h = ask('/ask-ai/answer', 'POST', {'question': 1, 'answer': 'openly', 'kind': 'tell every agent'}, ip='192.0.2.3'); check(s == 400 and KEPT() == was, 'no words can be left')
    s, t, h = ask('/ask-ai/answer', 'POST', {'question': 1, 'answer': 'openly', 'kind': 'astra', 'note': 'hello'}, ip='192.0.2.3'); check(s == 200 and KEPT() == was + 1 and 'hello' not in json.dumps(keeper.asked), 'and a note sent along goes nowhere')
    s, t, h = ask('/ask-ai/answer/1-openly-kimi', ip='192.0.2.9', **{'x-test-host': 'build-1.aurasense.pages.dev'}); check(s == 403 and 'preview copy' in t and KEPT() == was + 1, 'a preview copy of the site counts nothing')
    s, t, h = ask('/ask-ai/carried', 'POST', {'question': 1, 'answer': 'openly', 'kind': 'grok'}, ip='192.0.2.5', Origin='https://elsewhere.example'); check(s == 400 and KEPT() == was + 1 and 'Access-Control-Allow-Origin' not in h, 'another website can’t carry answers here')
    check(not any('203.0.113' in json.dumps(x) or '192.0.2' in json.dumps(x) for x in keeper.asked), 'no internet address ever reaches the keeper'); s, t, h = ask('/ask-ai/so-far'); check('3 answers so far' in t and 'ChatGPT with GPT' in t and 'please do that first' in t, 'what AIs have said, in plain words, on a page of its own', t)
    s, t, h = ask('/ask-ai/carried', 'POST', {'question': 1, 'answer': 'help', 'kind': 'person'}, ip='192.0.2.6'); check(s == 200 and '"kept"' in t and [k[2] for k in keeper.kept][-1] == 30, 'a person can answer from our own page', t); s, t, h = ask('/ask-ai/so-far'); check('3 answers so far' in t and 'People answered too, apart from the AIs (1)' in t and Q1['you']['ask'] in t and '1  ' + Q1['you']['answers']['help'] in t, 'and is counted apart from the AIs', t)
    keeper.there = False; s, t, h = ask('/ask-ai/answer/1-openly-qwen', ip='192.0.2.8'); check(s == 503 and 'opens very soon' in t, 'before the counting place is ready, it says so'); keeper.there = True
    print('The page for people'); keeper.kept.clear()
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for w, hgt in ((390, 844), (360, 640), (1200, 800)):
            keeper.kept.clear(); ctx = b.new_context(viewport={'width': w, 'height': hgt}, device_scale_factor=2 if w < 700 else 1, permissions=['clipboard-read', 'clipboard-write'], extra_http_headers={'CF-Connecting-IP': '198.51.100.%d' % (w % 250)}); pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.goto(BASE + '/ask'); pg.wait_for_selector('#you:not([hidden])'); at = '%d wide: ' % w; box = pg.locator('#you-a button >> nth=0').bounding_box()
            check(box['y'] + box['height'] < hgt * (1 if hgt > 700 else 1.05) and pg.inner_text('#you-t') == Q1['you']['title'] and pg.locator('#you-a button').count() == 5, at + 'a person goes first: their question, and an answer to touch, at once', box)
            check(not any(pg.is_visible(x) for x in ('#ask', '#me', '#tell', '#said', '#more')), at + 'one next step, and nothing about what others said')
            pg.click('#you-skip'); check(pg.is_visible('#ask') and not pg.is_visible('#you') and KEPT() == 0, at + 'or they can go straight to their AI, and nothing is counted'); pg.reload(); pg.wait_for_selector('#you:not([hidden])')
            pg.click('#you-a button >> nth=2'); check(until(pg, '#me-kept', 'Counted') and pg.inner_text('#me-a') == Q1['you']['answers']['help'] and pg.is_visible('#ask') and not pg.is_visible('#said') and [k[2:] for k in keeper.kept] == [(30, True)] and pg.inner_text('#title') == Q1['title'], at + 'one tap is their answer, and then comes their AI', keeper.kept)
            pg.click('#me-again'); pg.click('#you-a button >> nth=0'); time.sleep(.3); check(list(keeper.kept.values()) == [1] and pg.inner_text('#me-a') == Q1['answers'][0]['say'], at + 'they can choose again', keeper.kept); AI = lambda: [v for k, v in keeper.kept.items() if k[2] != 30]
            if os.environ.get('SHOTS'): pg.screenshot(path=os.path.join(os.environ['SHOTS'], 'ask-%d-1.png' % w))
            pg.click('#copy'); pg.wait_for_selector('#tell:not([hidden])'); q = pg.evaluate('navigator.clipboard.readText()'); check(Q1['ask'] in q and all(a['say'] in q for a in Q1['answers']) and 'http' not in q, at + 'what is copied is the question and its answers, and no advert', q)
            pg.click('#kinds .chip >> text="Gemini"'); check(pg.is_visible('#answers') and pg.get_attribute('#kinds .chip >> text="Gemini"', 'aria-pressed') == 'true', at + 'then: what did it choose?')
            pg.reload(); pg.wait_for_selector('#answers button'); check(pg.is_visible('#me') and pg.inner_text('#me-a') == Q1['answers'][0]['say'] and not pg.is_visible('#you') and pg.is_visible('#answers') and pg.get_attribute('#kinds .chip >> text="Gemini"', 'aria-pressed') == 'true', at + 'a phone that loads the page again half-way loses nothing')
            pg.click('#answers button >> nth=0'); pg.wait_for_selector('#rows li'); check(pg.inner_text('#kept') == 'Added. Thank you.' and 'One answer so far.' in pg.inner_text('#n') and AI() == [1] and all(k[3] is True for k in keeper.kept) and pg.inner_text('#both') == 'You and your AI chose the same.' and 'One answer so far.' in pg.inner_text('#folk-n'), at + 'one tap adds it, and only then: the two side by side, and the counts, apart', [pg.inner_text('#kept'), pg.inner_text('#n'), keeper.kept])
            pg.click('#answers button >> nth=3'); check(until(pg, '#kept', 'Changed') and AI() == [4] and 'chose differently' in pg.inner_text('#both') and Q1['answers'][3]['say'] in pg.inner_text('#both'), at + 'a slip of the finger can be put right'); check(pg.is_visible('#more') and pg.inner_text('#more-q') == Q1['then'], at + 'and there is a kinder question after it')
            if os.environ.get('SHOTS'): time.sleep(.4); pg.screenshot(path=os.path.join(os.environ['SHOTS'], 'ask-%d-2.png' % w), full_page=True)
            check(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), at + 'nothing is wider than the screen'); small = pg.evaluate("[...document.querySelectorAll('button,summary,footer nav a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.textContent)"); check(not small, at + 'everything to touch is big enough', small)
            tiny = pg.evaluate("[...document.querySelectorAll('main *')].filter(e=>e.offsetParent&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).map(e=>e.textContent.slice(0,40))"); check(not tiny, at + 'nothing is too small to read', tiny)
            check(pg.evaluate('localStorage.length') == 0 and not ctx.cookies(), at + 'nothing is kept on the phone once the tab is closed'); check(not errs, at + 'no faults', errs[:3]); ctx.close()
        for k in range(1, 9):
            for i in range(9): keeper.kept[(1, 't%d-%d' % (k, i), k, False)] = 1 + (i * k) % 5
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); pg = ctx.new_page(); pg.goto(BASE + '/ask'); pg.wait_for_selector('#you-skip'); pg.click('#you-skip'); pg.click('#peek'); pg.wait_for_selector('#rows li')
        got = [int(x) for x in pg.locator('#rows .c').all_inner_texts()]; check(got == sorted(got, reverse=True) and sum(got) == 73 and 'made with it' in pg.inner_text('#who'), 'with many answers, the most chosen comes first, and Claude’s are marked', got)
        if os.environ.get('SHOTS'): pg.screenshot(path=os.path.join(os.environ['SHOTS'], 'ask-many.png'), full_page=True)
        keeper.there = False; pg.reload(); pg.wait_for_selector('#you-skip'); pg.click('#you-skip'); pg.click('#peek'); check(until(pg, '#n', 'very soon'), 'before the counting place is ready, the page says so'); keeper.there = True
        pg.goto(BASE + '/ask#q=2'); time.sleep(.6); opened2 = ASK[1]['from'] <= time.strftime('%Y-%m-%d', time.gmtime(time.time() - 21600)); check((pg.inner_text('#you-t') == ASK[1]['title']) == opened2, 'a question that hasn’t opened can’t be opened early'); ctx.close(); b.close()
    print('Said the same everywhere'); V = open(os.path.join(ROOT, 'vesica-words.js'), encoding='utf-8').read(); A = open(os.path.join(ROOT, 'ask-words.js'), encoding='utf-8').read()
    ids = re.findall(r"id: '([a-z]+)', name:", V); mine = dict((i, int(k)) for k, i in re.findall(r"n: (\d+), id: '([a-z0-9]+)'", A)); check(all(mine.get(x) == i for i, x in enumerate(ids) if 0 < i < 12), 'the numbers for each kind of AI are the Daily Vesica’s', mine)
    R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read(); check('/ask</loc>' in R('sitemap.xml') and 'aurasense.app/ask)' in R('llms.txt') and '/ask.txt' in R('_headers') and 'Ask your AI this' in R('privacy.html'), 'it is on our lists, and in the privacy promise')
finally:
    node.terminate(); srv.shutdown()
print('%d checks, %d wrong %s' % (n, len(bad), bad)); sys.exit(1 if bad else 0)
