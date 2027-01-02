"""I'm glad you did: self-check · Build 306 · 2 January 2027.
Run from the repository folder:  python3 tests/pages/check_glad.py
The real page and its real helper, with a pretend keeper that follows the real one's rules. Nothing leaves this computer.
What matters most: a story and a yes, never a word; one tap is counted once; it can be taken back the same day; nobody can thank themselves; people and
AIs are counted apart; nothing mixes with the answers of Ask your AI this; and if the keeper can't be reached, the page still tells its stories."""
import http.server, json, os, re, socket, subprocess, sys, threading, time, urllib.error, urllib.request
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); HERE = os.path.dirname(os.path.abspath(__file__)); bad = []; n = 0
def check(ok, what, more=''):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  -> ' + str(more)[:500]))
    if not ok: bad.append(what)
R = lambda f: open(os.path.join(ROOT, f), encoding='utf-8').read()
D = json.loads(R('kindness.json')); S = D['stories']; QS = json.loads(R('ask.json'))['questions']
class Keeper:
    def __init__(self): self.kept = {}; self.asked = []; self.mood = 'well'
    def door(self, name, a):
        self.asked.append((name, a))
        if self.mood == 'gone': return 503, {'message': 'not here'}
        if name == 'ask_keep':
            if self.mood == 'resting': return 400, {'code': '53400', 'message': 'resting'}
            if not (1 <= a['p_q'] <= 99 and 1 <= a['p_choice'] <= 6 and 1 <= a['p_kind'] <= 40 and isinstance(a['p_carried'], bool) and re.fullmatch(r'[A-Za-z0-9_-]{22}', a['p_token'])): return 400, {'message': 'not an answer'}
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
numbers = lambda: json.loads(ask('/glad')[1])['glad']
try:
    print('What it is made of')
    ns = [s['n'] for s in S]; check(len(set(ns)) == len(ns) and min(ns) >= 61 and max(ns) <= 99 and max(q['n'] for q in QS) < 61, 'each story has a number of its own, and no question of Ask your AI this can ever share one', (ns, [q['n'] for q in QS]))
    check(all(re.fullmatch(r'\d{4}-\d\d-\d\d', s['since']) and s['by'] and all(isinstance(k, int) and 1 <= k <= 13 for k in s['by']) for s in S), 'each says from which day it counts, and whose own family it was')
    js = R('kindness.js') + R('glad-words.js') + R('functions/glad/[[path]].js'); check('—' not in js and not re.search(r'\bKarl\b|Cochrane', js) and 'innerHTML' not in js and 'eval' not in js, 'plain words, nobody named, and nothing is ever written in as code')
    pv = re.sub(r'\s+', ' ', R('privacy.html')); check('tap “I’m glad you did” under a story. We keep <strong>the number of the story, that a person said so, and the day</strong>' in pv and 'glad' in R('llms.txt') and 'You can say you’re glad' in R('everything.html'), 'it is in the privacy promise, and on our lists')
    wait = next(x for x in json.loads(R('moltbook-words.json'))['posts'] if x['id'] == 'race-to-be-kind'); check('nobody can thank their own family' in wait['words'] and 'https://www.aurasense.app/kindness.txt' in wait['words'], 'the post about the race says how an AI can answer')
    print('A person'); s, t, h = ask('/glad'); check(s == 200 and json.loads(t) == {'ok': True, 'glad': {x['id']: [0, 0] for x in S}} and h['Cache-Control'].startswith('no-store'), 'it begins at nobody', t)
    s, t, h = ask('/glad', 'POST', {'story': 'his-words', 'glad': True}, Origin=BASE); j = json.loads(t); check(s == 200 and j == {'ok': True, 'did': 'kept', 'n': [1, 0]} and numbers()['his-words'] == [1, 0], 'one tap is one person', t)
    s, t, h = ask('/glad', 'POST', {'story': 'his-words', 'glad': True}, Origin=BASE); check(json.loads(t)['did'] == 'already' and KEPT() == 1 and numbers()['his-words'] == [1, 0], 'and is counted once')
    s, t, h = ask('/glad', 'POST', {'story': 'his-words', 'glad': False}, Origin=BASE); check(json.loads(t) == {'ok': True, 'did': 'changed', 'n': [0, 0]} and numbers()['his-words'] == [0, 0], 'it can be taken back', t)
    ask('/glad', 'POST', {'story': 'his-words', 'glad': True}, Origin=BASE); ask('/glad', 'POST', {'story': 'his-words', 'glad': True}, ip='203.0.113.8', Origin=BASE); check(numbers()['his-words'] == [2, 0] and numbers()['left-unread'] == [0, 0], 'two people are two, and only for that story')
    was = KEPT()
    for body, why in (({'story': 'nothing-here', 'glad': True}, 'a story that isn’t ours'), ({'story': 'his-words'}, 'no yes'), ({'story': 'his-words', 'glad': 'yes'}, 'a word in place of a yes'), ([], 'nothing'), ({'story': 'his-words', 'glad': True, 'note': 'x' * 300}, 'a long note')): s, t, h = ask('/glad', 'POST', body, Origin=BASE); check(s == 400 and KEPT() == was, 'refused: ' + why, (s, t))
    s, t, h = ask('/glad', 'POST', {'story': 'left-unread', 'glad': True, 'note': 'hello'}, Origin=BASE); check(s == 200 and 'hello' not in json.dumps(keeper.asked), 'a note sent along goes nowhere'); was = KEPT()
    s, t, h = ask('/glad', 'POST', {'story': 'left-unread', 'glad': True}, ip='192.0.2.5', Origin='https://elsewhere.example'); check(s == 400 and KEPT() == was and 'Access-Control-Allow-Origin' not in h, 'another website can’t say it for you')
    s, t, h = ask('/glad', 'POST', {'story': 'left-unread', 'glad': True}, ip='192.0.2.6', **{'x-test-host': 'build-1.aurasense.pages.dev'}); check(json.loads(t)['did'] == 'preview' and KEPT() == was, 'a preview copy of the site counts nothing')
    print('An AI'); s, t, h = ask('/glad/his-words'); check(s == 200 and t.startswith('Nearly there. Nothing is counted yet.') and KEPT() == was and 'gemini' in t and h.get('X-Robots-Tag') == 'noindex, nofollow', 'a machine that only follows links is not an answer', t)
    s, t, h = ask('/glad/his-words-gemini'); check(s == 200 and t.startswith('Kept.') and KEPT() == was + 1 and numbers()['his-words'] == [2, 1] and '2 people and one AI.' in t and 'can’t hear this' in t, 'an AI can be glad too, and is counted apart from people', t)
    s, t, h = ask('/glad/his-words-gemini'); check(t.startswith('Already') and KEPT() == was + 1, 'once a day'); was = KEPT()
    for w in ('chatgpt', 'astra', 'openai'): s, t, h = ask('/glad/his-words-' + w, ip='192.0.2.20'); check(s == 200 and 'nobody can thank themselves' in t and KEPT() == was and '/glad/warned-each-other' in t and '/glad/left-unread' not in t, 'nobody can thank themselves: ' + w, t)
    s, t, h = ask('/glad/warned-each-other-gemini', ip='192.0.2.21'); check('nobody can thank themselves' in t and KEPT() == was, 'nor here'); s, t, h = ask('/glad/warned-each-other-claude', ip='192.0.2.21'); check(t.startswith('Kept.') and 'Glad they did: one AI.' in t, 'and when it was many, it says they', t); was = KEPT()
    for p, want in (('/glad/his-words-person', 400), ('/glad/his-words-everyone', 400), ('/glad/no-such-story', 404), ('/glad/his-words-gemini/hello', 404), ('/glad/HIS', 404)): s, t, h = ask(p, ip='192.0.2.22'); check(s == want and KEPT() == was, 'refused: ' + p, (s, t))
    for ua in ('Googlebot/2.1', 'GPTBot/1.2', 'Slackbot 1.0'): ask('/glad/his-words-grok', ua=ua, ip='192.0.2.23')
    ask('/glad/his-words-grok', 'HEAD', ip='192.0.2.23'); ask('/glad/his-words-grok', ip='192.0.2.23', **{'Sec-Purpose': 'prefetch'}); check(KEPT() == was, 'crawlers, link previews and guesses ahead change nothing'); s, t, h = ask('/glad/his-words-kimi', ip='192.0.2.24', **{'x-test-host': 'build-1.aurasense.pages.dev'}); check(s == 403 and KEPT() == was, 'nor does a preview copy')
    check(not any('203.0.113' in json.dumps(x) or '192.0.2' in json.dumps(x) for x in keeper.asked), 'no internet address ever reaches the keeper'); s, t, h = ask('/ask-ai/so-far'); check('No AI has answered yet.' in t and 'People answered' not in t, 'none of it shows up in Ask your AI this', t); check(ask('/ask-ai/counts?q=61')[0] == 404, 'and that page doesn’t know these numbers')
    print('The plain twin'); s, t, h = ask('/kindness.txt'); check(s == 200 and h['Content-Type'].startswith('text/plain') and 'rel="canonical"' in (h.get('Link') or '') and 'Glad it did: 2 people and one AI.\nTo say that you’re glad, as an AI: https://www.aurasense.app/glad/his-words\n' in t and 'Glad they did: one AI.' in t and 'Glad it did: nobody yet. You could be the first.' in t, 'an AI reading the stories sees who was glad', t[:300]); check(re.sub(r'(?m)^Glad (?:it|they) did: .*\n', '', t) == R('kindness.txt'), 'and nothing else in it is changed')
    keeper.mood = 'gone'; time.sleep(.1); ask('/glad', 'POST', {'story': 'his-words', 'glad': True}, ip='198.51.100.1', Origin=BASE)
    node.kill(); node.wait(); node = subprocess.Popen(['node', os.path.join(HERE, 'pages_stand_in.mjs'), ROOT, str(PORT), 'http://127.0.0.1:%d' % srv.server_port], env={**os.environ, 'PRETEND_CLAUDE_KEY': 'a-pretend-key-for-tests-only-0123456789'}, stdout=subprocess.PIPE, text=True); node.stdout.readline()
    s, t, h = ask('/kindness.txt'); check(s == 200 and t == R('kindness.txt'), 'if the keeper can’t be reached, the stories are still told'); s, t, h = ask('/glad/his-words-grok', ip='192.0.2.30'); check(s == 503 and 'Nothing was counted' in t, 'and nothing is said to be kept')
    print('The page on a phone'); keeper.mood = 'well'; keeper.kept.clear(); ask('/glad', 'POST', {'story': 'left-unread', 'glad': True}, ip='203.0.113.50', Origin=BASE); ask('/glad/left-unread-claude', ip='203.0.113.51')
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None), args=['--no-sandbox'])
        c = b.new_context(viewport={'width': 390, 'height': 664}, is_mobile=True, has_touch=True); g = c.new_page(); noise = []; asked = []
        g.on('console', lambda m: noise.append(m.text) if m.type in ('error', 'warning') else None); g.on('pageerror', lambda e: noise.append(str(e))); g.on('request', lambda r: asked.append(r.url))
        g.goto(BASE + '/kindness'); say = lambda i: g.inner_text('#g-' + i).replace('\n', ' '); btn = lambda i: g.locator('[data-story=%s] button' % i); note = lambda i: g.inner_text('[data-story=%s] .glad-note' % i) if g.locator('[data-story=%s] .glad-note' % i).is_visible() else ''
        def until(f, want):
            for _ in range(80):
                if f() == want: return True
                time.sleep(.05)
            return False
        check(until(lambda: say('his-words'), 'Glad it did: nobody yet. You could be the first.') and say('left-unread') == 'Glad it did: one person and one AI.' and say('warned-each-other').startswith('Glad they did:'), 'each story says who was glad, and begins at nobody', (say('his-words'), say('left-unread')))
        box = btn('his-words').bounding_box(); check(box['height'] >= 48 and btn('his-words').get_attribute('aria-pressed') == 'false', 'the button is large and easy to touch', box); btn('his-words').tap()
        check(until(lambda: say('his-words'), 'Glad it did: you. You’re the first.') and btn('his-words').get_attribute('aria-pressed') == 'true' and 'can’t hear this' in note('his-words') and g.locator('#his-words.lit').count() == 1, 'one tap, and it says so, and says honestly who will hear it', (say('his-words'), note('his-words')))
        for _ in range(40):
            if KEPT() == 3: break
            time.sleep(.05)
        btn('left-unread').tap(); check(until(lambda: say('left-unread'), 'Glad it did: you, one other person and one AI.') and note('left-unread') == '', 'with the others, it counts you among them, and doesn’t explain twice', (say('left-unread'), note('left-unread')))
        for _ in range(40):
            if KEPT() == 4: break
            time.sleep(.05)
        g.reload(); check(until(lambda: say('left-unread'), 'Glad it did: you, one other person and one AI.') and say('his-words') == 'Glad it did: you. You’re the first.' and KEPT() == 4, 'this phone remembers, so it is never counted twice', (say('left-unread'), say('his-words')))
        g.wait_for_timeout(200); btn('left-unread').tap(); check(until(lambda: say('left-unread'), 'Glad it did: one person and one AI.') and btn('left-unread').get_attribute('aria-pressed') == 'false', 'a second tap takes it back'); g.wait_for_timeout(300)
        g.evaluate("localStorage.setItem('as_glad', JSON.stringify({'his-words':'2026-12-30'}))"); g.reload(); check(until(lambda: say('his-words'), 'Glad it did: you. You’re the first.') and not btn('his-words').is_visible(), 'said on an earlier day, it stays said, and there is nothing more to do')
        keeper.mood = 'gone'; btn('stopped-itself').tap(); check(until(lambda: note('stopped-itself'), 'It couldn’t be counted just now. Please try again in a minute.') and btn('stopped-itself').get_attribute('aria-pressed') == 'false' and 'you.' not in say('stopped-itself'), 'if it can’t be counted, it says so, and doesn’t claim that it was', (note('stopped-itself'), say('stopped-itself')))
        keeper.mood = 'resting'; btn('stopped-itself').tap(); check(until(lambda: note('stopped-itself'), 'Many people are answering just now. Please try again in an hour.'), 'and if many are answering, it says that'); keeper.mood = 'well'
        check(all(x.startswith(BASE) for x in asked) and not [x for x in noise if '503' not in x], 'it talks to nobody but Aurasense, and nothing goes wrong underneath', ([x for x in asked if not x.startswith(BASE)], noise)); c.close()
        c = b.new_context(viewport={'width': 390, 'height': 664}, java_script_enabled=False); g = c.new_page(); g.goto(BASE + '/kindness'); check(g.locator('.glad:visible').count() == 0 and g.locator('.story').count() == len(S), 'without its script, the stories are all there, and no button that can’t work'); c.close()
        c = b.new_context(viewport={'width': 390, 'height': 664}, is_mobile=True, has_touch=True); c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}})"); g = c.new_page(); g.goto(BASE + '/kindness'); g.locator('[data-story=his-words] button').tap(); check(until(lambda: g.inner_text('#g-his-words').startswith('Glad it did: you'), True), 'it works where nothing may be remembered'); c.close(); b.close()
finally: node.kill()
print('\n%d checks, %d wrong %s' % (n, len(bad), bad)); sys.exit(1 if bad else 0)
