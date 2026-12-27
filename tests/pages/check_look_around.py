# Build 279 · Look around a home: it finds what is really near, says how far and which way, says plainly what it can't know,
# and no address ever leaves the phone. The map here is a pretend one, made in this file, with everything in a known place.
import functools, http.server, io, json, math, os, re, struct, sys, threading
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); SHOTS = os.environ.get('SHOTS'); n = bad = 0
def R(f): return io.open(os.path.join(ROOT, f), encoding='utf-8').read()
def check(ok, what, more=''):
    global n, bad; n += 1; bad += (not ok); print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else '  → ' + str(more)[:900]))

# ── a pretend map: things placed in metres east and north of a home, cut into squares and packed as the real ones are ──
def var(x):
    o = b''
    while True:
        c = x & 127; x >>= 7
        if x: o += bytes([c | 128])
        else: return o + bytes([c])
def msg(f, b): return var(f << 3 | 2) + var(len(b)) + b
def zz(v): return (v << 1) ^ (v >> 63)
def val(v): return (var(7 << 3) + var(int(v))) if isinstance(v, bool) else (var(4 << 3) + var(v & (2**64 - 1))) if isinstance(v, int) else msg(1, v.encode())
def layer(name, feats):
    keys, vals, out = [], [], b''
    for t, parts, props in feats:
        tags = b''
        for k, v in props.items():
            if k not in keys: keys.append(k)
            if (type(v), v) not in vals: vals.append((type(v), v))
            tags += var(keys.index(k)) + var(vals.index((type(v), v)))
        g, cx, cy = b'', 0, 0
        for P in parts:
            for i, (x, y) in enumerate(P):
                if i == 0: g += var(1 << 3 | 1)
                elif i == 1: g += var((len(P) - 1) << 3 | 2)
                g += var(zz(x - cx)) + var(zz(y - cy)); cx, cy = x, y
            if t == 3: g += var(1 << 3 | 7)
        out += msg(2, msg(2, tags) + var(3 << 3) + var(t) + msg(4, g))
    return msg(3, var(15 << 3) + var(2) + msg(1, name.encode()) + out + b''.join(msg(3, k.encode()) for k in keys) + b''.join(msg(4, val(v)) for _, v in vals) + var(5 << 3) + var(4096))
C = 40075016.686
def world(lat, lng):
    s = math.sin(math.radians(lat)); return lng / 360 + .5, .5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)
def clip_line(P, lo, hi):          # keeps the stretches of a line that touch the square
    out, cur = [], []
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        t0, t1, dx, dy, ok = 0., 1., x1 - x0, y1 - y0, True
        for p, q in ((-dx, x0 - lo), (dx, hi - x0), (-dy, y0 - lo), (dy, hi - y0)):
            if p == 0: ok &= q >= 0
            else:
                r = q / p
                if p < 0: t0 = max(t0, r)
                else: t1 = min(t1, r)
        if ok and t0 < t1:
            a, b = (x0 + t0 * dx, y0 + t0 * dy), (x0 + t1 * dx, y0 + t1 * dy)
            if cur and cur[-1] == a: cur.append(b)
            else:
                if cur: out.append(cur)
                cur = [a, b]
        elif cur: out.append(cur); cur = []
    if cur: out.append(cur)
    return out
def clip_area(P, lo, hi):
    for ax, sg, lim in ((0, 1, lo), (0, -1, hi), (1, 1, lo), (1, -1, hi)):
        Q, inside = [], lambda p: sg * p[ax] >= sg * lim
        for i in range(len(P)):
            a, b = P[i - 1], P[i]
            if inside(a) != inside(b): t = (lim - a[ax]) / (b[ax] - a[ax]); Q.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
            if inside(b): Q.append(b)
        P = Q
        if not P: return []
    return P
def square(things, home, z, x, y):
    N = 2 ** z; hx, hy = world(*home); k = N / (C * math.cos(math.radians(home[0]))); by = {}
    for name, t, P, props, lowest in things:
        if z < lowest: continue
        Q = [(((hx * N + e * k) - x) * 4096, ((hy * N - no * k) - y) * 4096) for e, no in P]
        parts = [Q] if t == 1 and all(0 <= v < 4096 for v in Q[0]) else [] if t == 1 else clip_line(Q, -64, 4160) if t == 2 else [a for a in [clip_area(Q, -64, 4160)] if len(a) > 2]
        parts = [[(round(a), round(b)) for a, b in p] for p in parts]
        parts = [[p for i, p in enumerate(q) if i == 0 or p != q[i - 1]] for q in parts]; parts = [q for q in parts if len(q) >= t]
        if parts: by.setdefault(name, []).append((t, parts, props))
    return b''.join(layer(k2, v) for k2, v in by.items())
def box(e, no, w, h=None): h = h or w; return [(e - w / 2, no - h / 2), (e + w / 2, no - h / 2), (e + w / 2, no + h / 2), (e - w / 2, no + h / 2)]
r2 = math.sqrt(.5); HOME = (50.35, -113.77)
THINGS = [
    ('transportation', 2, [(800 * r2 - 6000 * r2, 800 * r2 + 6000 * r2), (800 * r2 + 6000 * r2, 800 * r2 - 6000 * r2)], {'class': 'rail', 'subclass': 'rail'}, 8),
    ('transportation', 2, [(-9000, -1200), (9000, -1200)], {'class': 'trunk', 'ramp': 0}, 5), ('transportation_name', 2, [(-9000, -1200), (9000, -1200)], {'class': 'trunk', 'ref': '2', 'name': 'Pretend Trail'}, 6),
    ('transportation', 2, [(-300, -9000), (-300, 9000)], {'class': 'secondary'}, 9), ('transportation_name', 2, [(-300, -9000), (-300, 9000)], {'class': 'secondary', 'name': 'West <b>Road</b>'}, 9),
    ('transportation', 2, [(-60, -400), (-60, 400)], {'class': 'minor', 'surface': 'unpaved'}, 13), ('transportation_name', 2, [(-60, -400), (-60, 400)], {'class': 'minor', 'name': 'Quiet Lane'}, 14),
    ('transportation', 2, [(100, -900), (900, -900)], {'class': 'motorway', 'brunnel': 'tunnel'}, 5),
    ('aeroway', 2, [(100, 6000), (100, 8200)], {'class': 'runway', 'ref': '18/36'}, 10), ('aerodrome_label', 1, [(500, 7000)], {'class': 'regional', 'name': 'Pretend Airport', 'iata': 'PRT'}, 8),
    ('landuse', 3, box(-2700, 900, 500), {'class': 'quarry'}, 9), ('landcover', 3, box(700, 0, 400, 900), {'class': 'wood', 'subclass': 'wood'}, 7),
    ('water', 3, box(700, -700, 300), {'class': 'lake', 'id': 5}, 6), ('waterway', 2, [(-500, -2000), (-500, 2000)], {'class': 'stream', 'name': 'Pretend Creek'}, 12), ('transportation', 2, [(-3000, 2200), (3000, 2200)], {'class': 'primary'}, 7), ('transportation_name', 2, [(-3000, 2200), (3000, 2200)], {'class': 'primary', 'ref': '533'}, 8), ('landcover', 3, box(0, -500, 700, 500), {'class': 'farmland', 'subclass': 'farmland'}, 9),
    ('poi', 1, [(10, 700)], {'class': 'fire_station', 'subclass': 'fire_station', 'name': 'Hall 1', 'rank': 4}, 14), ('poi', 1, [(180, 150)], {'class': 'beer', 'subclass': 'pub', 'name': 'The Bell', 'rank': 9}, 14), ('poi', 1, [(190, 180)], {'class': 'bar', 'subclass': 'bar', 'name': 'Moon', 'rank': 9}, 14),
    ('building', 3, box(0, 0, 10), {'render_height': 5}, 13), ('building', 3, box(45, 0, 10), {'render_height': 5}, 13), ('building', 3, box(0, 80, 12), {'render_height': 5}, 13), ('building', 3, box(-90, -20, 12), {'render_height': 5}, 13),
    ('transportation_name', 2, [(5000, -200), (5000, 3800)], {'class': 'minor', 'name': 'Long Street'}, 14), ('housenumber', 1, [(5030, 3600)], {'housenumber': '200'}, 14), ('transportation_name', 2, [(-9000, 8000), (-8000, 8000)], {'class': 'tertiary', 'name': 'Far Country Road'}, 12),
    ('housenumber', 1, [(0, 0)], {'housenumber': '12'}, 14), ('place', 1, [(30, 40)], {'class': 'town', 'name': 'Nanton'}, 6)]
def tiles(route, things=THINGS, home=HOME, log=None):
    u = route.request.url
    if log is not None: log.append(u)
    if u.endswith('/planet'): return route.fulfill(json={'tiles': ['https://tiles.openfreemap.org/planet/20990101_000000_pt/{z}/{x}/{y}.pbf']}, headers={'Access-Control-Allow-Origin': '*'})
    z, x, y = map(int, re.search(r'/(\d+)/(\d+)/(\d+)\.pbf$', u).groups()); b = square(things, home, z, x, y)
    return route.fulfill(status=200 if b else 204, body=b, headers={'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/x-protobuf'})
if __name__ == '__main__':
    P = R('look-around.html'); J = R('look-around.js'); M = R('map-squares.js')
    print('What it promises, in the page itself')
    check("connect-src 'self' https://tiles.openfreemap.org;" in P and "script-src 'self'" in P and not re.search(r'<script(?! src="/)', P) and not re.search(r'innerHTML|insertAdjacentHTML|document\.write|eval\(|sendBeacon|XMLHttpRequest', J + M), 'it may talk to two places only, and every word is placed as plain text')
    check(len(re.findall(r'https://(?!tiles\.openfreemap)[a-z]', J + M)) == 0 and 'fetch(' not in M, 'no other address is anywhere in its code')
    words = re.sub(r'<!--.*?-->|<style>.*?</style>|<[^>]+>', ' ', P.split('<footer>')[0], flags=re.S); check('—' not in words and '—' not in ''.join(re.findall(r"'[^']*'", J)), 'no long dashes')
    check(all(x in P for x in ('A map can’t hear', 'What a map can’t tell you', '© OpenStreetMap', '© OpenMapTiles', 'OpenFreeMap', 'CC BY 4.0', 'rel="canonical" href="https://www.aurasense.app/look-around"')), 'it says what it can’t know, and who drew the map')
    for f, w in (('sense-before-you-sign.html', '/look-around'), ('about.html', '/look-around'), ('sitemap.xml', 'https://www.aurasense.app/look-around<'), ('llms.txt', 'https://www.aurasense.app/look-around'), ('privacy.html', 'OpenFreeMap')): check(w in R(f), f'{f} knows about it')
    check(os.path.isfile(os.path.join(ROOT, 'look-around-share.jpg')), 'it has a picture for when it is shared')
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, p):
            q = super().translate_path(p); return q if os.path.isfile(q) or not os.path.isfile(q + '.html') else q + '.html'
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = f'http://127.0.0.1:{srv.server_port}'
    from playwright.sync_api import sync_playwright
    MEASURE = '''()=>{const v=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'};return {wide:document.documentElement.scrollWidth-innerWidth,
      small:[...document.querySelectorAll('main p,main li,main button,main label,main input,main h3,main .d')].filter(e=>v(e)&&!e.closest('.credit')&&!e.matches('.credit')&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.textContent.slice(0,30)),
      low:[...document.querySelectorAll('main button,main input,main .btn')].filter(e=>v(e)&&(e.getBoundingClientRect().height<47.5||e.getBoundingClientRect().width<47.5)).map(e=>(e.getAttribute('aria-label')||e.textContent).slice(0,40))}}'''
    def until(p, js, ms=20000):       # the page's own rules forbid a waiting script, so the test asks from outside
        for _ in range(ms // 60):
            if p.evaluate(js): return True
            p.wait_for_timeout(60)
        return False
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        def fresh(w=390, h=844, lang='en-CA', things=THINGS, home=HOME, **k):
            c = b.new_context(viewport={'width': w, 'height': h}, locale=lang, reduced_motion='reduce', **k); asked, noise = [], []
            c.on('request', lambda r: asked.append(r.url)); c.route('https://tiles.openfreemap.org/**', lambda r: tiles(r, things, home)); p = c.new_page()
            p.on('console', lambda m: noise.append(m.text) if m.type in ('error', 'warning') else None); p.on('pageerror', lambda e: noise.append(str(e))); return c, p, asked, noise
        done = lambda p: until(p, "!document.getElementById('seen').hidden && !document.getElementById('seen').classList.contains('wait')"); T = lambda p, s: p.locator(s).inner_text()
        print('A town, a street, and the home'); c, p, asked, noise = fresh(is_mobile=True, has_touch=True, device_scale_factor=2); p.goto(B + '/look-around')
        check(p.locator('#spot').is_hidden() and p.locator('#seen').is_hidden() and not [u for u in asked if 'openfreemap' in u], 'it opens quietly, and asks for no map until a place is chosen')
        p.locator('#q').press_sequentially('Nanton'); p.wait_for_selector('#opts .opt'); o = p.locator('#opts .opt').first.inner_text(); check('Nanton' in o and 'Alberta' in o, 'typing a town finds it, in our own list', o)
        p.locator('#opts .opt').first.tap(); done(p); check(T(p, '#from') == 'From the middle of Nanton, Alberta' and 'middle of town' in T(p, '#msay'), 'it looks around at once, and says it is only the middle of town', [T(p, '#from'), T(p, '#msay')])
        p.fill('#street', '12 quiet ln'); p.wait_for_selector('#ways .opt'); check('Quiet Lane' in p.locator('#ways .opt').first.inner_text(), 'a street is found on the phone itself, short words and all', T(p, '#ways')); p.locator('#ways .opt').first.tap(); done(p)
        typedwords = [u for u in asked if re.search(r'quiet|lane|12', u.split('/planet/')[0] if 'planet' in u else u, re.I) and 'towns/' in u]; check(all(u.startswith((B, 'https://tiles.openfreemap.org/planet')) for u in asked) and not any('uiet' in u for u in asked), 'what was typed went nowhere', [u for u in asked if not u.startswith((B, 'https://tiles'))][:3] + typedwords)
        c.close(); print('What it finds around one home, and whether it is true'); c, p, asked, noise = fresh(is_mobile=True, has_touch=True, device_scale_factor=2); p.goto(B + f'/look-around#{HOME[0]},{HOME[1]}'); done(p); check(T(p, '.more summary') == 'One more, softer or further away', 'what is softer or further is kept, folded away', T(p, '#list')[:600]); p.locator('.more summary').tap(); t = T(p, '#list')
        check(p.evaluate('location.hash') == '' and T(p, '#from') == 'From this spot', 'a spot in a link is read, then taken out of the address', p.evaluate('location.href'))
        check(T(p, '#head') == 'Listen first for the railway, 800 m to the north-east.', 'the first thing to listen for', T(p, '#head'))
        for w in ('A railway, 800 m to the north-east', 'Pretend Trail (2), 1.2 km to the south', 'West <b>Road</b>, 300 m to the west', 'In line with a runway at Pretend Airport, 6 km to the north', 'A quarry or gravel pit, 2.5 km to the west', 'A fire station, 700 m to the north', '2 bars or pubs, the nearest, 250 m to the north-east', 'A gravel road, 60 m to the west', 'Farm fields, 250 m to the south', 'Woods, 500 m to the east', 'A lake or pond, ', 'Pretend Creek, 500 m to the west', 'Highway 533, 2.2 km to the north'): check(w in t, w, t)
        check('In line' in t and 'Pretend Airport, 7' not in t, 'an airport is told once'); check('motorway' not in t.lower() and '900 m to the south' not in t, 'a road in a tunnel is left out')
        check('The next building on the map is 40 m away, with about 2 more within 100 m' in t, 'how close the next building is', t[-700:]); check('The shortest day has 8 hours 1 minute of sun, the longest 16 hours 26 minutes.' in t, 'the length of the days', t)
        check('No industrial area within 2 km' in t and 'No railway' not in t, 'what is not on the map nearby is said plainly', t[-400:]); check(re.search(r'At night, the brightest glow is likely over \w+', t) or 'this town’s own' in t, 'where the sky may glow', t)
        check(p.evaluate("AS_AROUND.glow(40.754, -73.99, [['New York City', 40.714, -74.006, 220], ['Brooklyn', 40.65, -73.95, 220], ['Manhattan', 40.783, -73.966, 220]]).inside.name") == 'Manhattan', 'in a great city, the nearest middle is the one named, never a neighbour')
        check(p.locator('#dots .n').count() == p.locator('.finds li .n:not(.dot)').count() > 9, 'every light in the circle has its line below'); m = p.evaluate(MEASURE); check(m['wide'] <= 0 and not m['small'] and not m['low'] and not noise, 'large, clear, easy to touch, nothing complained', [m, noise[:3]])
        xy = p.evaluate("(()=>{const w=document.getElementById('dots').clientWidth/2,o={};document.querySelectorAll('#list > .finds li').forEach((l,i)=>{const d=document.querySelectorAll('#dots .n')[i];o[l.innerText.split('\\n')[1].split(',')[0]]=[parseFloat(d.style.left)-w,parseFloat(d.style.top)-w]});return o})()")
        check(xy['A railway'][0] > 0 > xy['A railway'][1] and xy['Pretend Trail (2)'][1] > 0 and xy['A gravel road'][0] < 0, 'in the circle, each one lies where it truly lies', xy)
        if SHOTS: p.evaluate('scrollTo(0,0)'); p.screenshot(path=SHOTS + '/around-phone.png', full_page=True)
        print('Moving the map'); p.locator('#in').tap(); bx = p.locator('#map').bounding_box(); p.locator('#map').focus(); [p.keyboard.press('ArrowRight') for _ in range(6)]; check(p.locator('#go').is_visible(), 'moving it offers to look again'); p.locator('#go').tap(); p.wait_for_timeout(200); done(p); check('railway' in T(p, '#head'), 'and it does', T(p, '#head'))
        print('Taking it to the viewing'); p.locator('#take').tap(); p.wait_for_url('**/sense-before-you-sign*'); h = p.evaluate("JSON.parse(localStorage.getItem('as_homes'))"); check(len(h) == 1 and h[0]['m'].get('a2') == 2 and h[0]['t']['a2'].startswith('A railway, ') and h[0]['m'].get('a4') == 2 and 'a10' in h[0]['t'] and h[0]['m'].get('a12') == 2, 'the checklist opens with its first step filled in', h)
        p.locator('#s1 summary').tap(); check(p.input_value('[data-i=a2] .nt').startswith('A railway') and p.locator('[data-i=a2] .no').get_attribute('aria-pressed') == 'true' and p.input_value('#hname').startswith('Home near'), 'and shows it, to change as you like', p.input_value('#hname')); check(all(u.startswith((B, 'https://tiles.openfreemap.org/planet')) for u in asked) and not noise, 'nothing was sent anywhere else', noise[:2]); c.close()
        print('A finger on the map, and where I am now'); c, p, asked, noise = fresh(is_mobile=True, has_touch=True, device_scale_factor=2); p.goto(B + f'/look-around#{HOME[0]},{HOME[1]}'); done(p); d = c.new_cdp_session(p); p.locator('#map').scroll_into_view_if_needed(); p.wait_for_timeout(150); q = p.locator('#map').bounding_box(); mx, my = q['x'] + q['width'] / 2, q['y'] + q['height'] / 2
        def touch(kind, *pts): d.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': k} for k, (x, y) in enumerate(pts)]}); p.wait_for_timeout(16)
        top, was = p.evaluate('scrollY'), re.search(r'West <b>Road</b>, (\d+) m to the west', T(p, '#list')); touch('touchStart', (mx - 75, my - 40)); [touch('touchMove', (mx - 75 + k * 15, my - 40)) for k in range(1, 11)]; touch('touchEnd'); check(p.locator('#go').is_visible() and p.evaluate('scrollY') == top, 'a finger moves the map, and the page stays still', [top, p.evaluate('scrollY')])
        p.wait_for_timeout(500); p.locator('#go').tap(); p.wait_for_timeout(1200); done(p); now = re.search(r'West <b>Road</b>, (\d+) m to the west', T(p, '#list')); check(was and now and 50 < int(was.group(1)) - int(now.group(1)) < 350, 'and the light goes where the finger took it', [was and was.group(0), now and now.group(0)])
        p.locator('#map').scroll_into_view_if_needed(); p.wait_for_timeout(150); q = p.locator('#map').bounding_box(); mx, my = q['x'] + q['width'] / 2, q['y'] + q['height'] / 2; far0 = T(p, '#scale'); touch('touchStart', (mx - 30, my), (mx + 30, my)); [touch('touchMove', (mx - 30 - k * 8, my), (mx + 30 + k * 8, my)) for k in range(1, 9)]; touch('touchEnd'); p.wait_for_timeout(150); check(T(p, '#scale') != far0 and not noise, 'two fingers bring it closer', [far0, T(p, '#scale'), noise[:2]]); c.close()
        c, p, asked, noise = fresh(is_mobile=True, has_touch=True, geolocation={'latitude': HOME[0], 'longitude': HOME[1]}, permissions=['geolocation']); p.goto(B + '/look-around'); p.locator('#here').tap(); done(p); check('Listen first for the railway, 800 m' in T(p, '#head') and all(u.startswith((B, 'https://tiles.openfreemap.org/planet')) for u in asked) and not any(str(HOME[0]) in u for u in asked) and not noise, 'where I am now works, and the spot itself is sent nowhere', [T(p, '#head'), noise[:2]]); c.close()
        c, p, asked, noise = fresh(is_mobile=True, has_touch=True); p.goto(B + '/look-around'); p.locator('#here').tap(); until(p, "/Type a town/.test(document.getElementById('qsay').textContent)"); check('Type a town instead' in T(p, '#qsay') and p.locator('#seen').is_hidden(), 'if the phone keeps it to itself, it says what to do', T(p, '#qsay')); c.close()
        print('Nothing loud, miles, and when the map can’t be reached'); c, p, asked, noise = fresh(lang='en-US', things=[t for t in THINGS if t[0] == 'landcover' and t[3]['class'] == 'wood'], home=HOME); p.goto(B + f'/look-around#{HOME[0]},{HOME[1]}'); done(p); t = T(p, '#list'); check(T(p, '#head') == 'The map shows nothing loud near here.' and 'can’t hear' in T(p, '#sub'), 'quiet is said carefully', [T(p, '#head'), T(p, '#sub')]); check('No railway within 3.1 miles' in t and 'Woods, a third of a mile to the east' in t and 'No other building is on the map within' in t, 'in the United States it speaks in miles', t); c.close()
        strip = [t for t in THINGS if t[0] == 'landcover' and t[3]['class'] == 'wood'] + [('aerodrome_label', 1, [(3900, 3900)], {'class': 'public', 'name': 'Pretend Ranch Aerodrome', 'iata': 'CPR9'}, 8), ('aeroway', 2, [(3600, 4000), (4300, 4100)], {'class': 'runway'}, 10)]
        c, p, asked, noise = fresh(things=strip); p.goto(B + f'/look-around#{HOME[0]},{HOME[1]}'); done(p); t = T(p, '#list'); check(T(p, '#head') == 'The map shows very little to hear near here.' and 'Pretend Ranch Aerodrome, 5.5 km to the north-east' in t and 'Small planes' in t, 'a ranch airstrip far off is no airport, and next to nothing is called next to nothing', [T(p, '#head'), t[:300]]); c.close()
        c, p, asked, noise = fresh(); c.unroute('https://tiles.openfreemap.org/**'); c.route('https://tiles.openfreemap.org/**', lambda r: r.abort()); p.goto(B + f'/look-around#{HOME[0]},{HOME[1]}'); until(p, "/again in a moment/.test(document.getElementById('msay').textContent)"); check(p.locator('#go').is_visible() and p.locator('#seen').is_hidden(), 'if the map can’t be reached it says so, and offers to try again'); c.close()
        c, p, asked, noise = fresh(); p.goto(B + '/look-around'); p.fill('#q', 'https://www.google.com/maps/@50.350123,-113.770456,17z'); p.wait_for_selector('#opts .opt'); check('exact spot' in T(p, '#opts'), 'a spot copied from another map works too'); p.fill('#q', 'nanton'); p.keyboard.press('Enter'); done(p); check(T(p, '#from') == 'From the middle of Nanton, Alberta', 'pressing Enter is enough', T(p, '#qsay')); p.fill('#q', 'Zzyzx'); check(until(p, "/No town/.test(document.getElementById('qsay').textContent)"), 'a town it doesn’t know is said kindly'); c.close()
        print('Two towns with one name, a whole address, and a map that comes back blank')
        ab = dict(timezone_id='America/Edmonton'); c, p, asked, noise = fresh(is_mobile=True, has_touch=True, **ab); p.goto(B + '/look-around'); first = lambda: p.locator('#opts .opt').first.inner_text().replace('\n', ' ')
        def ask(v, key=None): p.fill('#q', ''); p.wait_for_timeout(200); p.fill('#q', v); p.wait_for_timeout(60 if key else 450); key and p.keyboard.press(key); p.wait_for_timeout(500)
        ask('Cochrane', 'Enter'); check(p.locator('#opts .opt').count() == 2 and 'Alberta' in first() and 'Which one is it' in T(p, '#qsay') and p.locator('#spot').is_hidden(), 'two Cochranes: it asks which, and never guesses; the nearer is first', [first(), T(p, '#qsay')])
        p.locator('#opts .opt').first.tap(); p.wait_for_timeout(300); check(p.input_value('#q') == 'Cochrane, Alberta, Canada' and T(p, '#qsay') == '', 'choosing says which one, in full', p.input_value('#q'))
        for v in ('Cochrane AB', 'cochrane alberta', 'Cochrane, AB', 'Cochrane, Al', 'Cochrane, Alberta T4C 1A1', 'Cochrane Alberta Canada'): ask(v); check(p.locator('#opts .opt').count() == 1 and 'Alberta' in first(), f'“{v}” finds the one in Alberta', p.locator('#opts').inner_text())
        ask('Cochrane, Chile', 'Enter'); check(p.input_value('#q').endswith('Chile'), 'and the one in Chile, when that is the one meant', p.input_value('#q'))
        for v in ('12 Quiet Lane, Nanton, AB T0L 1R0', '12 Quiet Lane, Rural Pretend County, Nanton, Alberta', '12 Quiet Lane Nanton AB', '12 Quiet Lane Nanton', 'Quiet Lane, Nanton'):
            ask(v); check('Nanton' in first(), f'“{v}”: the town is found in it', p.locator('#opts').inner_text()); p.locator('#opts .opt').first.tap(); until(p, "/number 12, where|Not quite/.test(document.getElementById('msay').textContent)"); check(p.input_value('#street') == ('12 ' if v[0] == '1' else '') + 'Quiet Lane' and T(p, '#from') == 'From this spot', '   and the light goes to its street, and its door', [p.input_value('#street'), T(p, '#msay')])
        check(not any(re.search(r'uiet|Lane|12%20|T0L', u) for u in asked), 'none of it was sent anywhere'); ask('12 Quiet Lane'); check('Add its town' in T(p, '#qsay'), 'a street alone is asked for its town, kindly', T(p, '#qsay')); ask('Zzqqxx'); check('No town by that name' in T(p, '#qsay'), 'a name nobody knows'); ask('nanton', 'Enter'); check(T(p, '#from') == 'From the middle of Nanton, Alberta', 'one town with that name: Enter is enough'); ask('12 Quiet Lane, Rural Pretend County, Nanton, Alberta T0L 1R0', 'Enter'); check(p.input_value('#q') == 'Nanton, Alberta, Canada' and until(p, "/number 12, where/.test(document.getElementById('msay').textContent)"), 'and for a whole address that names its region too', p.input_value('#q')); check(not [x for x in noise if '404' not in x], 'nothing complained, but for the list of towns beginning with zz, which isn’t there', noise[:2]); c.close()
        print('One button, any shape of address, and the door itself'); c, p, asked, noise = fresh(is_mobile=True, has_touch=True, **ab)
        def find(v): p.goto(B + '/look-around'); p.locator('#q').tap(); p.fill('#q', v); p.locator('#findit').tap(); until(p, "/^(The light|The map|This is|Not quite|Choose)/.test(document.getElementById('msay').textContent)||/Nearly|Which one|No town/.test(document.getElementById('qsay').textContent)"); p.wait_for_timeout(120)
        for v in ('12 Quiet Lane, Nanton, AB T0L 1R0', '12 Quiet Lane Nanton AB T0L 1R0 Canada', '12 Quiet Lane Nanton Alberta T0L1R0', '12 QUIET LN, NANTON AB  T0L 1R0', 'Unit 5, 12 Quiet Lane, Nanton, AB', '4-12 Quiet Ln, Nanton', '12 QuietLane, Nanton'): find(v); check('number 12, where' in T(p, '#msay') and T(p, '#head').startswith('Listen first for the railway, 800 m') and p.input_value('#q') == 'Nanton, Alberta, Canada', f'“{v}”: straight to the door', [T(p, '#msay'), T(p, '#qsay')])
        check(p.evaluate("document.activeElement.id") != 'q', 'the keyboard closes, so that what it found can be seen'); check(p.evaluate("document.getElementById('spot').getBoundingClientRect().top") < 400, 'and the map comes into view')
        find('14 Quiet Lane, Nanton'); check('doesn’t know number 14, so the light is on number 12' in T(p, '#msay'), 'a number the map doesn’t know: the nearest on the same side, and it says so', T(p, '#msay')); find('99 Quiet Lane, Nanton'); check('knows Quiet Lane, but not number 99' in T(p, '#msay'), 'or the street, and it says so', T(p, '#msay')); find('12 Nowhere Lane, Nanton'); check('isn’t found yet, so this is the middle of town' in T(p, '#msay') and 'Look further out' in T(p, '#ways'), 'or the middle of town, says so, and offers to look further', [T(p, '#msay'), T(p, '#ways')]); find('200 Long Street, Nanton'); check('number 200, where' in T(p, '#msay'), 'a small street some way out is found, and followed to its door', T(p, '#msay')); find('77 Far Country Road, Nanton'); check('knows Far Country Road, but not number 77' in T(p, '#msay'), 'and a country road, far from town', T(p, '#msay'))
        find('12 Quiet Lane, Rural Pretend County, AB T0L 1R0'); check('Which town is 12 Quiet Lane in' in T(p, '#qsay'), 'no town in it: it asks which, and remembers the street', T(p, '#qsay')); p.fill('#q', 'Nanton'); p.locator('#findit').tap(); check(until(p, "/number 12, where/.test(document.getElementById('msay').textContent)"), 'and then goes to the door', T(p, '#msay'))
        for v, w in (('10 Downing Street, London SW1A 2AA', 'London, England, United Kingdom'), ('350 5th Ave, New York, NY 10118, USA', 'New York City, New York, United States'), ('1600 Pennsylvania Avenue NW, Washington, DC 20500', 'Washington, D.C., District of Columbia, United States'), ('5 Rue Laurier, Lévis, Québec, Canada', 'Lévis, Quebec, Canada'), ('10 Rue de Rivoli, 75004 Paris, France', 'Paris, Île-de-France, France')): find(v); check(p.input_value('#q') == w, f'“{v}” finds its town', [p.input_value('#q'), T(p, '#qsay')])
        find('221B Baker Street, London'); check('Which one is it' in T(p, '#qsay') and p.locator('#spot').is_hidden(), 'where a town isn’t certain, it asks', T(p, '#qsay')); find(''); p.goto(B + '/look-around'); p.locator('#findit').tap(); check('Type or paste an address' in T(p, '#qsay'), 'nothing typed: it says what to do')
        p.goto(B + '/look-around'); p.locator('#q').tap(); p.evaluate("(()=>{const d=new DataTransfer();d.setData('text','12 Quiet Lane\\nNanton AB  T0L 1R0\\nCanada');document.getElementById('q').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))})()"); check(until(p, "/number 12, where/.test(document.getElementById('msay').textContent)"), 'an address pasted on three lines goes straight there, with nothing to press', T(p, '#msay')); check(not any(re.search(r'uiet|Lane|T0L|owning|ivoli', u) for u in asked), 'and still none of it is sent anywhere'); c.close()
        for zone, word in (('Europe/London', 'England'), ('America/Toronto', 'Ontario')): c, p, asked, noise = fresh(timezone_id=zone); p.goto(B + '/look-around'); ask('London'); check(word in first(), f'London, from {zone}', first()); c.close()
        c, p, asked, noise = fresh(); c.unroute('https://tiles.openfreemap.org/**'); c.route('https://tiles.openfreemap.org/**', lambda r: tiles(r, THINGS, HOME) if r.request.url.endswith('/planet') else r.fulfill(status=200, body=b'', headers={'access-control-allow-origin': '*'})); p.goto(B + f'/look-around#{HOME[0]},{HOME[1]}'); done(p); check(T(p, '#head') == 'The map is blank here.' and 'can’t say whether it’s quiet' in T(p, '#sub') and sum(u.endswith('/planet') for u in asked) == 2, 'a blank map is asked for again, and is never called quiet', [T(p, '#head'), sum(u.endswith('/planet') for u in asked)]); c.close()
        c, p, asked, noise = fresh(); p.add_init_script("let n=0;navigator.geolocation.getCurrentPosition=(ok,no,o)=>setTimeout(()=>{n++;n===1?no({code:3}):o.enableHighAccuracy?no({code:3}):ok({coords:{latitude:%s,longitude:%s}})},50)" % HOME); p.goto(B + '/look-around'); p.locator('#here').click(); done(p); check('railway' in T(p, '#head'), 'indoors, when the exact way is too slow, it asks the quicker way', T(p, '#qsay')); c.close()
        print('Brought from the map (Build 287)')
        def bring(o, raw=None, **k):
            c, p, asked, noise = fresh(is_mobile=True, has_touch=True, device_scale_factor=2, **k)
            c.add_init_script("if(!window.name){window.name='once';sessionStorage.setItem('as_look_at',%s)}" % (json.dumps(raw) if raw is not None else "JSON.stringify(Object.assign({at:Date.now()},%s))" % json.dumps(o))); p.goto(B + '/look-around'); return c, p, asked, noise
        left = "sessionStorage.getItem('as_look_at')"
        c, p, asked, noise = bring({'lat': HOME[0], 'lng': HOME[1], 'town': False, 'near': False, 'name': '12 Quiet Lane, Nanton'}); done(p); check(T(p, '#from') == 'From this spot' and 'railway' in T(p, '#head') and T(p, '#msay').startswith('The light is on 12 Quiet Lane, Nanton.') and p.input_value('#q') == '12 Quiet Lane, Nanton', 'it looks around that very spot at once, and says where the light is', [T(p, '#from'), T(p, '#head'), T(p, '#msay')])
        check(p.evaluate(left) is None and p.url == B + '/look-around' and not any(re.search(r'uiet|50\.35|113\.7', u) for u in asked), 'the spot is let go of at once, and is in no address', [p.url, asked[-3:]]); check(all(u.startswith((B, 'https://tiles.openfreemap.org/planet')) for u in asked) and not noise, 'and no one is told', noise[:3]); check(T(p, '#promise').startswith('Typed here, an address is never sent anywhere.') and 'Mapbox' in T(p, '#promise'), 'the promise stays true: it says who the map asked', T(p, '#promise'))
        m = p.evaluate(MEASURE); check(m['wide'] <= 0 and not m['small'] and not m['low'], 'large, clear, easy to touch', m); p.reload(); p.wait_for_timeout(500); check(p.locator('#spot').is_hidden() and T(p, '#promise').startswith('No address is ever sent anywhere.'), 'opened again, it starts fresh'); c.close()
        c, p, asked, noise = bring({'lat': HOME[0], 'lng': HOME[1], 'town': True, 'near': False, 'name': 'Nanton, Alberta'}); done(p); check(T(p, '#from') == 'From the middle of Nanton, Alberta' and 'middle of town' in T(p, '#msay'), 'a town is told as a town', [T(p, '#from'), T(p, '#msay')]); p.fill('#street', '12 quiet ln'); p.wait_for_selector('#ways .opt'); p.locator('#ways .opt').first.tap(); check(until(p, "/number 12, where/.test(document.getElementById('msay').textContent)"), 'and its streets can be looked through from there', T(p, '#msay')); c.close()
        c, p, asked, noise = bring({'lat': HOME[0], 'lng': HOME[1], 'town': False, 'near': True, 'name': '14 Quiet Lane, Nanton'}); done(p); check('didn’t know that exact number' in T(p, '#msay'), 'a number the map didn’t know is said plainly', T(p, '#msay')); c.close()
        for what, raw in (('old', json.dumps({'lat': 50.35, 'lng': -113.77, 'name': 'x', 'at': 1000})), ('broken', '{oops'), ('not numbers', json.dumps({'lat': '50', 'lng': '1', 'at': 9e15})), ('nowhere on Earth', json.dumps({'lat': 250, 'lng': 999, 'at': 9e15})), ('nothing', 'null')):
            c, p, asked, noise = bring(None, raw); p.wait_for_timeout(400); check(p.locator('#spot').is_hidden() and p.evaluate(left) is None and not noise and T(p, '#promise').startswith('No address is ever sent anywhere.'), f'a spot that is {what} is let go of, and the page opens as usual', noise[:2]); c.close()
        c, p, asked, noise = bring({'lat': HOME[0], 'lng': HOME[1], 'town': False, 'name': '<img src=x onerror=alert(1)>'}); done(p); check('<img' in T(p, '#msay') and p.locator('#spot img').count() == 0, 'its name is only ever words', T(p, '#msay')); c.close()
        print('Every size')
        for w, h in ((320, 568), (360, 640), (768, 1024), (1280, 800)):
            c, p, asked, noise = fresh(w, h); p.goto(B + f'/look-around#{HOME[0]},{HOME[1]}'); done(p); m = p.evaluate(MEASURE); check(m['wide'] <= 0 and not m['small'] and not m['low'] and not noise, f'{w} x {h}: large, clear, easy to touch, nothing too wide', [m, noise[:2]]); c.close()
        c = b.new_context(java_script_enabled=False); p = c.new_page(); p.goto(B + '/look-around'); check('A map can’t hear' not in p.locator('#choose').inner_text() and p.locator('noscript').count() == 1 and p.locator('#q').is_hidden(), 'without its script it points to the checklist'); c.close(); b.close()
    srv.shutdown(); print('\nALL CLEAR' if not bad else f'\n{bad} of {n} FAILED'); sys.exit(1 if bad else 0)
