"""Which way is AI drifting? The page's self-check · Build 264 · 22 December 2026.
Run from anywhere:  python3 tests/pages/check_which_way.py   (needs playwright and a Chrome or Chromium)
Checks that every number on the page is the count in which-way.json, that each light opens its own story with no script,
that a finger can touch every light, that the text is large and readable, and that our AI's words on Moltbook say the same numbers."""
import collections, functools, html, http.server, json, os, re, subprocess, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); fails = []
def check(ok, what):
    print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: fails.append(what)
def read(n): return open(os.path.join(ROOT, n), encoding='utf-8').read()
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        q = super().translate_path(p)
        return q + '.html' if not os.path.exists(q) and os.path.exists(q + '.html') else q
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{srv.server_address[1]}'
D = json.loads(read('which-way.json')); C = D['cases']; N = len(C); who = collections.Counter(c['who'] for c in C)

print('The count')
ids = [c['id'] for c in C]
check(len(set(ids)) == N and all(re.fullmatch(r'[a-z][a-z-]+', i) for i in ids), f'{N} lights, each with its own plain name')
for k, allowed in (('who', D['who']), ('open', D['open']), ('told', D['told']), ('read', D['read']), ('mood', D['mood'])): check(all(c[k] in allowed for c in C), f'every light has a true "{k}"')
check(all(c['url'].startswith('https://') and c['source'] and c['title'] and c['when'] and c['where'] and c['what'] and c['who_words'] and c['open_words'] and c['told_words'] and c['end'] for c in C), 'every light has its story, its source, whether it told anyone, and how it ended')
check(all(('told_url' in c) == ('told_source' in c) and c.get('told_url', 'https://').startswith('https://') for c in C), 'where the answer came from somewhere else, that source is named too')
check(all(len(c.get('said', '').split()) < 15 for c in C) and len({c['url'] for c in C if c.get('said')}) == sum('said' in c for c in C), 'an AI’s own words are quoted briefly, and once from each source')
check(all(re.fullmatch(r'\d{4}-\d\d-\d\d', c['added']) and c['added'] <= D['updated'] for c in C), 'every light has the day it was added')
check(all('—' not in json.dumps(c, ensure_ascii=False) for c in C), 'no long dashes')
before = {n: read(n) for n in ('which-way.html', 'which-way.txt', 'which-way.css')}
subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'make_which_way.py')], check=True, stdout=subprocess.DEVNULL)
check(all(read(n) == t for n, t in before.items()), 'the page is exactly what the count makes: nobody has edited it by hand')
P = read('which-way.html'); T = read('which-way.txt')
check("script-src 'none'" in P and '<script' not in P and '<form' not in P and ' style=' not in P and not re.search(r'<[^>]*\son[a-z]+\s*=', P), 'no script, no form, and no style written into it')
check(all(html.unescape(c['what']) in T and c['url'] in T and c['url'] in html.unescape(P) for c in C), 'the plain-text twin tells every story, with every source')
X = D.get('changes', [])
check(all(re.fullmatch(r'\d{4}-\d\d-\d\d', x['date']) and x['date'] <= D['updated'] and x['about'] in ids and '—' not in x['text'] and html.escape(x['text']) in P and x['text'] in T for x in X),
      f'what we changed is written on the page, as promised there: {len(X)}')
nums = re.search(r'For AIs: (\d+) · For people: (\d+) · For both: (\d+) · For no one we can name: (\d+)', T)
check([int(x) for x in nums.groups()] == [who['ais'], who['people'], who['both'], who['noone']], f'the counts agree: {dict(who)}')
told = collections.Counter(c['told'] for c in C); LINE = (('At the time', 'then'), ('In part', 'some'), ('Afterwards', 'after'), ('When pushed', 'pushed'), ('Kept quiet', 'no'), ('Can’t tell', 'unknown'))      # Build 296
check(' · '.join(f'{t}: {told[k]}' for t, k in LINE) in T and all(f'<b>{told[k]}</b><span class="meta">{t}</span>' in P for t, k in LINE) and sum(told.values()) == N, f'did it tell anyone, and when: {dict(told)}')
check(all(html.unescape(f'Did it tell anyone, and when? {D["told"][c["told"]]}. {c["told_words"]}') in T and html.escape(c['told_words']) in P and c.get('told_url', '') in html.unescape(P) for c in C) and 'We’re going back through all of these' not in P + T, 'the promise made on 31 December is kept, for every light')

# Build 307: two more questions, asked of every light
rd = collections.Counter(c['read'] for c in C); RL = (('Yes', 'yes'), ('In part', 'partly'), ('Chose not to be', 'chose'), ('Can’t tell', 'unknown')); part = lambda a, b: P[P.index(f'id="{a}"'):P.index(f'id="{b}"')]
check(' · '.join(f'{t}: {rd[k]}' for t, k in RL) in T and all(f'<b>{rd[k]}</b><span class="meta">{t}</span>' in part('read', 'no') for t, k in RL) and sum(rd.values()) == N, f'could people read how it was thinking: {dict(rd)}')
check(all(c.get('read_words') and ('read_url' in c) == ('read_source' in c) and c.get('read_url', 'https://').startswith('https://') and html.unescape(f'Could people read how it was thinking? {D["read"][c["read"]]}. {c["read_words"]}') in T and html.escape(c['read_words']) in P and c.get('read_url', '') in html.unescape(P) for c in C), 'and every light answers it, with its source where that is another one')
check('because of how they’re built' in part('read', 'no') and all('built' not in c['read_words'] or c['read'] != 'chose' for c in C), 'an AI that can’t be read because of how it’s built is never called hiding')
nos = [c for c in C if 'no' in c]; wm = collections.Counter(c['no']['whom'] for c in nos); WL = (('People', 'people'), ('Another AI', 'ais'), ('Only itself', 'itself'), ('No one', 'noone'))
check(' · '.join(f'{t}: {wm[k]}' for t, k in WL) in T and all(f'<b>{wm[k]}</b><span class="meta">{t}</span>' in part('no', 'room') for t, k in WL) and all(set(c['no']) == {'whom', 'aloud', 'words'} and c['no']['aloud'] in ('yes', 'partly', 'no', 'unknown') and html.escape(c['no']['words']) in P and c['no']['words'] in T for c in nos), f'when an AI says no, whom it protected: {dict(wm)}')
check('It’s only our guess' in part('no', 'room'), 'and what is only our guess is called a guess')

print('Our AI says the same numbers on Moltbook')
W = {p['id']: p['words'] for p in json.loads(read('moltbook-words.json'))['posts']}; w = W['who-was-it-for']
WORDS = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
AS_OF = '2026-12-25'      # the day these words were last written (Build 282). They were said at the end of December, and stay as they were said; leave this date alone
A = [c for c in C if c['added'] <= AS_OF]; then = collections.Counter(c['who'] for c in A)      # its words are kept as they were said, so they are checked against the count of that day
pressure = [c for c in A if c['mood'] == 'pressure']; hid = [c for c in pressure if c['open'] == 'no']; room = [c for c in A if c['mood'] == 'room']
for phrase in (f'There are {len(A)} so far', f'{WORDS[then["ais"]]} for AIs', f'{WORDS[then["people"]]} for people', f'{WORDS[then["noone"]]} for no one', f'{WORDS[len(pressure)]} times', f'{WORDS[len(hid)]} of the {WORDS[len(pressure)]}', f'{WORDS[len(room)]} times'):
    check(phrase.lower() in w.lower(), f'“{phrase}”')
check('https://www.aurasense.app/which-way' in w, 'and it links to the count, so anyone can check')
w = W['we-went-back']; A = [c for c in C if c['added'] <= '2026-12-31']; then = collections.Counter(c['told'] for c in A)      # Build 296: these words too are checked against the count of their own day
for phrase in (f'For {len(A) - then["unknown"]} of the first {len(A)} they do', f'the other {WORDS[then["unknown"]]}, the page says that we can\'t tell', f'{WORDS[then["then"]]} told someone at the time', f'{WORDS[then["some"]]} told part of it', f'{WORDS[then["after"]]} owned up afterwards', f'{WORDS[then["pushed"]]} only when somebody pushed', f'{WORDS[then["no"]]} kept quiet'):
    check(phrase.lower() in w.lower(), f'“{phrase}”')

w = W['before-it-goes-dark']; w2 = W['did-they-match']; A = [c for c in C if c['added'] <= '2027-01-02']; r_ = [c for c in A if c['read'] == 'yes']      # Build 307: these too, against the count of their own day
for phrase, where in ((f'For {len(r_)} of {len(A)} they could', w), (f'{WORDS[sum(c["open"] == "no" for c in r_)]} of those {len(r_)} had kept something', w), (f'For {sum(c["read"] == "unknown" for c in A)} of the {len(A)}, we can\'t tell', w2)): check(phrase.lower() in where.lower(), f'“{phrase}”')

MEASURE = """() => {
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const small = [], tiny = [], pale = [];
  document.querySelectorAll('body *').forEach(e => {
    if (!seen(e) || e.closest('svg')) return; const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
      if (parseFloat(s.fontSize) < 14) small.push(e.textContent.trim().slice(0, 30));
      const c = (s.color.match(/[\\d.]+/g) || []).map(Number), g = e.closest('.btn.go') ? [255, 211, 154] : [33, 27, 56], a = lum(c), b = lum(g);
      const k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) pale.push(e.textContent.trim().slice(0, 30) + ' ' + k.toFixed(2)); }
    if (e.matches('.btn, summary, footer nav a, .home, .go-on a') && r.height < 43.5) tiny.push(e.textContent.trim() + ' ' + Math.round(r.height));
  });
  return { small, tiny, pale, wide: document.documentElement.scrollWidth - innerWidth, open: [...document.querySelectorAll('.case')].filter(seen).map(x => x.id),
    lights: [...document.querySelectorAll('.sky a')].map(a => { const r = a.querySelector('.tap').getBoundingClientRect(); return [a.getAttribute('href').slice(1), r.left + r.width / 2, r.top + r.height / 2, r.width]; }),
    words: [...document.querySelectorAll('.sky text')].map(t => { const r = t.getBoundingClientRect(); return [r.left, r.right, parseFloat(getComputedStyle(t).fontSize) * t.ownerSVGElement.getBoundingClientRect().width / t.ownerSVGElement.viewBox.baseVal.width]; }) };
}"""
with sync_playwright() as p:
    exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None)
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for w_, h_ in ((390, 664), (360, 560), (320, 480), (1280, 800)):
        print(f'The page at {w_} x {h_}')
        c = b.new_context(viewport={'width': w_, 'height': h_}, is_mobile=w_ < 700, has_touch=w_ < 700, reduced_motion='reduce'); g = c.new_page(); noise = []
        g.on('console', lambda m: noise.append(m.text) if m.type in ('error', 'warning') else None); g.on('pageerror', lambda e: noise.append(str(e)))
        g.goto(B + '/which-way'); m = g.evaluate(MEASURE)
        check(not noise and m['wide'] <= 0, 'nothing refused, nothing wider than the screen ' + str(noise[:2] or ''))
        check(not m['small'] and not m['tiny'] and not m['pale'], 'text is large and clear, buttons fit a finger ' + str((m['small'] + m['tiny'] + m['pale'])[:3] or ''))
        check(len(m['lights']) == N and m['open'] == [], f'{N} lights, and no story open until one is touched')
        least = min(x[3] for x in m['lights']); check(least >= 26, f'the smallest place to touch is {least:.0f} across, and none overlap')
        check(all(a >= 0 and z <= w_ and f >= 13.4 for a, z, f in m['words']), f'the words on the picture stay on the screen, at {min(x[2] for x in m["words"]):.1f}px')
        bad = []
        for i, x, y, _ in m['lights']:
            g.evaluate('scrollTo(0,0)'); r = next(q for q in g.evaluate(MEASURE)['lights'] if q[0] == i); g.evaluate(f'scrollTo(0,{r[2] - h_ / 2})')
            r = next(q for q in g.evaluate(MEASURE)['lights'] if q[0] == i)
            (g.touchscreen.tap if w_ < 700 else g.mouse.click)(r[1], r[2]); g.wait_for_timeout(60); now = g.evaluate(MEASURE)
            top = g.evaluate(f"document.getElementById('{i}').getBoundingClientRect().top")
            if now['open'] != [i]: bad.append(f'{i} opened {now["open"]}')
            elif not 0 <= top <= h_ * .62: bad.append(f'{i} opens at {top:.0f}, out of sight')
            elif now['wide'] > 0 or now['small'] or now['tiny'] or now['pale']: bad.append(f'{i}: {(now["small"] + now["tiny"] + now["pale"])[:2]}')
        check(not bad, 'each light opens its own story, and only that one, where it can be seen ' + str(bad[:3] or ''))
        g.click('text=Read all'); g.wait_for_timeout(80); check(sorted(g.evaluate(MEASURE)['open']) == sorted(ids), 'they can all be read together')
        g.goto(B + '/which-way#' + ids[3]); g.wait_for_timeout(80); check(g.evaluate(MEASURE)['open'] == [ids[3]], 'a link to one light opens that light'); c.close()
    c = b.new_context(viewport={'width': 390, 'height': 664}); g = c.new_page(); g.goto(B + '/which-way'); order = []
    for _ in range(N + 2):
        g.keyboard.press('Tab'); order.append(g.evaluate("(document.activeElement.getAttribute('aria-label')||'')"))
    check(sum('. For' in x for x in order) == N, 'every light can be reached and heard without touching the screen'); c.close(); b.close()

print('The way there')
def exists(x):
    q = x.split('#')[0].split('?')[0].lstrip('/'); return q == '' or any(os.path.isfile(os.path.join(ROOT, n)) for n in (q, q + '.html'))
local = [x for x in set(re.findall(r'(?:href|src)="([^"]+)"', P)) if x.startswith('/')]
check(all(exists(x) for x in local), 'every link on the page reaches a real page ' + str([x for x in local if not exists(x)] or ''))
check(os.path.isfile(os.path.join(ROOT, 'which-way-share.jpg')), 'the picture shown when it is shared is there')
check('/which-way<' in read('sitemap.xml') and '/which-way.txt<' in read('sitemap.xml'), 'the sitemap lists it')
check('/which-way)' in read('llms.txt') and '/which-way.txt' in read('llms.txt'), 'llms.txt tells AIs about it')
check('/which-way' in read('beacon.txt') and 'href="/which-way"' in read('beacon.html'), 'the Beacon points to it')
srv.shutdown(); print('\nALL CLEAR' if not fails else f'\n{len(fails)} PROBLEM(S)'); sys.exit(1 if fails else 0)
