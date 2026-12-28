# Build 287 · "Look around here": after a person looks a place up on the map, one quiet door to what is around it. The real page,
# a pretend map and a pretend address service. the founder's words it answers to: "tell me where the search box for looking around a home
# lives on Aurasense?" (26 December) and "it does look like a spammy advertisement hook" (3 December).
import json, os, re, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); n = bad = 0
def ok(what, c, more=''):
    global n, bad; n += 1; bad += (not c); print(('  ok   ' if c else '  FAIL ') + what + ('' if c else '  → ' + str(more)[:600]))
CX = [{'id': 'region.1', 'text': 'Alberta'}, {'id': 'country.1', 'text': 'Canada'}]
def feat(kind, text, name, at, **k): return dict({'id': kind + '.' + re.sub(r'\W', '', name)[:12], 'type': 'Feature', 'place_type': [kind], 'relevance': 1, 'text': text, 'place_name': name, 'center': at, 'properties': {}, 'context': CX}, **k)
SPOT = [-113.7717, 50.3492]
HOUSE = feat('address', 'Main Street', '12 Main Street, Nanton, Alberta T0L 1R0, Canada', SPOT, address='12'); TOWN = feat('place', 'Nanton', 'Nanton, Alberta, Canada', SPOT); REGION = feat('region', 'Alberta', 'Alberta, Canada', [-115, 55], properties={'short_code': 'CA-AB'})
PARK = feat('poi', 'Pretend Park', 'Pretend Park, Nanton, Alberta, Canada', [-113.768, 50.351]); FAR = feat('place', 'Dinas Powys', 'Dinas Powys, Vale of Glamorgan, Wales, United Kingdom', [-3.214, 51.435], bbox=[-3.24, 51.42, -3.19, 51.45]); COUNTRY = feat('country', 'Iceland', 'Iceland', [-19, 65], bbox=[-24.5, 63.3, -13.5, 66.6])
def service(asked):
    def r(route):
        u = route.request.url; asked.append(u); L = []
        if 'mapbox.places/' in u:
            q = urllib.parse.unquote(u.split('mapbox.places/')[1].split('.json')[0]).lower()
            if 'types=place' in u: L = [TOWN] if q in ('nanton', 'nanton ab', 'nanton, ab') else [FAR] if q == 'dinas powys' else []
            elif 'types=region' in u: L = [REGION] if q == 'alberta' else []
            elif 'main street' in q: L = [HOUSE]
            elif 'pretend park' in q: L = [PARK]
            elif q == 'iceland': L = [COUNTRY]
            elif 'dinas' in q: L = [FAR]
            elif 'nanton' in q: L = [TOWN]
        return route.fulfill(status=200, body=json.dumps({'features': L}), headers={'content-type': 'application/json'})
    return r
def walk(w=390, h=844, mobile=True, **k):
    W = Walk(ROOT, w, h, mobile=mobile, **k); W.asked = []
    W.page.route(re.compile(r'https://api\.mapbox\.com/(geocoding|search)/.*'), service(W.asked)); W.open(wait=1200); return W
NEAR, FARAWAY = 5600, 9200          # a flight of four seconds, or one across an ocean, which comes down in two
def look(W, words, wait=NEAR): W.page.fill('#si', words); (W.page.tap if W.mobile else W.page.click)('#sg'); W.page.wait_for_timeout(wait)
Walk.mobile = property(lambda s: s.page.viewport_size['width'] < 700)
SEE = "()=>{const e=document.getElementById('as-around');if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e),m=[r.left+r.width/2,r.top+r.height/2],t=document.elementFromPoint(m[0],m[1]);return {on:!e.hidden&&s.visibility==='visible'&&+s.opacity>.95,touch:!!t&&(t===e||e.contains(t)),l:r.left,t:r.top,r:r.right,b:r.bottom,h:r.height,words:[...e.children].map(x=>x.textContent),href:e.getAttribute('href'),sizes:[...e.children].map(x=>parseFloat(getComputedStyle(x).fontSize)),z:s.zIndex};}"
def box(W, sel): return W.js("s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {l:r.left,t:r.top,r:r.right,b:r.bottom,on:c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05&&r.height>0};}", sel)
def apart(a, b): return not (a['l'] < b['r'] and b['l'] < a['r'] and a['t'] < b['b'] and b['t'] < a['b'])
lum = lambda h: sum(c * (v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4) for c, v in zip((.2126, .7152, .0722), [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]))

print('An address, looked up on a phone'); W = walk()
ok('before anyone looks a place up, it isn’t there at all', W.js(SEE) is None)
look(W, '12 Main Street, Nanton, AB', 5000); ok('while the map is still on its way, it waits', not W.js(SEE)['on']); W.page.wait_for_timeout(FARAWAY - 5000); s = W.js(SEE); ok('when the map lands, the door is there', s and s['on'] and s['touch'], s)
ok('it says what it opens, in the words of the page it opens', s['words'] == ['Look around here', 'What you might hear, see and smell'] and s['href'] == '/look-around', s)
H = io.open(os.path.join(ROOT, 'look-around.html'), encoding='utf-8').read(); ok('and that page says the same', '<h1>Look around a home</h1>' in H and 'see what you might hear, see and smell from it' in H)
ok('no question, no price, no hurry: nothing an advert would say', not re.search(r'[?!$]|free|new|now|move|moving|try|today', ' '.join(s['words']), re.I), s['words'])
ok('easy to touch and to read', s['h'] >= 56 and min(s['sizes']) >= 15, s); css = io.open(os.path.join(ROOT, 'index-mapbox.html'), encoding='utf-8').read(); bg, ink, soft = 'fffaf2', '3d2416', '6b452c'
ok('its words are dark enough (5.5 to 1 is our floor)', 'color:#' + ink in css.split('<style id="b287">')[1][:1600] and '#as-around span{font-size:15px;line-height:1.35;color:#' + soft in css and all((lum(bg) + .05) / (lum(x) + .05) > 5.5 for x in (ink, soft)))
for what, sel in (('the search', '#search-box'), ('the offering', '#mobile-offer'), ('the live feed', '#livefeed-btn'), ('the Mirror’s orb', '#mv-orb')): ok(f'it covers nothing: {what}', apart(s, box(W, sel)), [s, box(W, sel)])
words = W.js("()=>[...document.querySelectorAll('#tabs .tab')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:e.textContent.trim()};}).filter(r=>r.r>r.l)"); ok('nor any of the scales', all(apart(s, x) for x in words) and len(words) >= 5, [x for x in words if not apart(s, x)])
for _ in range(20):
    m = box(W, '#pmsg.show')
    if m: break
    W.page.wait_for_timeout(300)
W.page.wait_for_timeout(700); m = box(W, '#pmsg'); s2 = W.js(SEE); ok('“Nothing has been offered here yet” rests under it, and neither moves the other', 'Nothing has been offered here yet' in W.page.inner_text('#pmsg') and m['t'] >= s2['b'] + 8 and s2['t'] == s['t'] and s2['on'], [m, s2]); W.shot('around_phone')
W.js("()=>{window.__fakeMap.jumpTo({center:[-113.7,50.349],zoom:16});}"); W.page.wait_for_timeout(1500); ok('move far away, and it goes', not W.js(SEE)['on'])
W.js("()=>{window.__fakeMap.jumpTo({center:[-113.7717,50.3492],zoom:16});}"); W.page.wait_for_timeout(8000); ok('come back, and so does it', W.js(SEE)['on'])
W.js("()=>{window.__fakeMap.jumpTo({center:[-113.7717,50.3492],zoom:9});}"); W.page.wait_for_timeout(1500); ok('from high above, it isn’t offered', not W.js(SEE)['on']); W.js("()=>{window.__fakeMap.jumpTo({center:[-113.7717,50.3492],zoom:16});}"); W.page.wait_for_timeout(8000)
for what, on, off in (('a held light', "document.body.classList.add('as-held')", "document.body.classList.remove('as-held')"), ('a light’s own card', "document.body.classList.add('as-card-open')", "document.body.classList.remove('as-card-open')"), ('My Aura', "document.getElementById('myaura-page').classList.add('show')", "document.getElementById('myaura-page').classList.remove('show')"), ('the live feed', "document.getElementById('livefeed-page').classList.add('show')", "document.getElementById('livefeed-page').classList.remove('show')"), ('an offering being made', "document.body.classList.add('panel-live')", "document.body.classList.remove('panel-live')"), ('the Seeking', "document.body.classList.add('seeking')", "document.body.classList.remove('seeking')")):
    W.js('()=>{' + on + '}'); W.page.wait_for_timeout(250); a = W.js(SEE)['on']; W.js('()=>{' + off + '}'); W.page.wait_for_timeout(900); ok(f'it steps aside for {what}, and comes back', not a and W.js(SEE)['on'], [a, W.js(SEE)])

print('Through the door'); ask0 = len(W.asked); W.page.tap('#as-around'); W.page.wait_for_url('**/look-around'); W.page.wait_for_timeout(900)
u = W.page.url; ok('it opens the page, and the place is nowhere in the address', u.endswith('/look-around') and '50.3' not in u and 'Main' not in u, u)
ok('the place came along, and was let go of at once', W.page.input_value('#q') == '12 Main Street, Nanton' and W.js("()=>sessionStorage.getItem('as_look_at')") is None and W.page.locator('#spot').is_visible(), W.page.input_value('#q'))
ok('nobody was asked anything more to carry it', len(W.asked) == ask0); t = W.page.inner_text('#promise'); ok('the promise stays true, and says who was asked on the map', t.startswith('Typed here, an address is never sent anywhere.') and 'asks Mapbox' in t, t); ok('no faults', not W.errors, W.errors[:3]); W.close()

print('Other places'); W = walk(); look(W, 'Nanton', FARAWAY); s = W.js(SEE); ok('a town has the door too', s and s['on'], s); k = W.js("()=>{document.getElementById('as-around').addEventListener('click',e=>e.preventDefault());document.getElementById('as-around').click();return JSON.parse(sessionStorage.getItem('as_look_at'));}"); ok('and is carried as a town, with its region', k['town'] is True and k['name'] == 'Nanton, Alberta' and abs(k['lat'] - 50.3492) < 1e-6 and not k['near'], k)
look(W, 'Pretend Park, Nanton'); s = W.js(SEE); W.js("()=>document.getElementById('as-around').click()"); k = W.js("()=>JSON.parse(sessionStorage.getItem('as_look_at'))"); ok('a park, by its name', s['on'] and k['name'] == 'Pretend Park, Nanton' and k['town'] is False, k)
look(W, '99 Main Street, Nanton, AB')
if W.page.locator('#as-pick.lit .ap-r').count(): ok('while it asks which place is meant, the door waits', not W.js(SEE)['on']); W.page.locator('#as-pick .ap-r').first.tap(); W.page.wait_for_timeout(NEAR + 600)
W.js("()=>document.getElementById('as-around').click()"); k = W.js("()=>JSON.parse(sessionStorage.getItem('as_look_at'))"); ok('a number the map doesn’t know is carried as “close by”, never as the door itself', W.js(SEE)['on'] and k['near'] is True and k['name'].startswith('12 Main Street'), k)
look(W, 'Iceland'); ok('a whole country has no door: there is no spot to look around from', not W.js(SEE)['on'])
W.page.fill('#si', 'Dinas Powys'); W.page.tap('#sg'); W.page.wait_for_timeout(2500); a = W.js(SEE)['on']; W.page.wait_for_timeout(6500); ok('on a long flight it waits for the landing', not a and W.js(SEE)['on'], [a, W.js(SEE)]); ok('no faults', not W.errors, W.errors[:3]); W.close()

print('One question, asked once'); W = walk(); p = W.page; P = "()=>{const q=document.getElementById('panel');return {open:q.classList.contains('show-mobile'),asks:q.classList.contains('locating'),title:document.getElementById('ptitle').textContent,boxes:[...document.querySelectorAll('input')].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>40&&r.height>0&&c.visibility==='visible'&&/town/i.test(e.placeholder||'')&&!!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===e;}).map(e=>e.id)};}"
def close(): p.evaluate("()=>document.getElementById('sheet-close').click()"); p.wait_for_timeout(700)
def touch(a): W.js("a=>window.__fakeMap.fire('click',{lngLat:{lng:a[0],lat:a[1],wrap(){return this;}},point:{x:200,y:400},originalEvent:new MouseEvent('click')})", a); p.wait_for_timeout(1300)
def offer(words): p.evaluate("()=>{const q=document.getElementById('panel');const c=[...q.querySelectorAll('.sc')];(c.find(e=>/Joy/.test(e.textContent))||c[0]).click();}"); p.wait_for_timeout(800); p.fill('#inp', words); p.evaluate("()=>document.getElementById('sbtn').click()"); p.wait_for_timeout(6500); return W.js("w=>{const o=window.AS_MAP_VIEW.mine().find(x=>x.text===w);return o?[o.lng,o.lat]:null;}", words)
def metres(a, b): import math; return round(math.hypot((a[1] - b[1]) * 111320, (a[0] - b[0]) * 111320 * math.cos(math.radians(50.35)))) if a else 10 ** 9
p.tap('#mobile-offer'); p.wait_for_timeout(700); d = W.js(P); ok('with no place chosen, the offering still asks where', d['open'] and d['asks'] and d['boxes'] == ['ol-input'], d); close()
look(W, 'Nanton', FARAWAY); look(W, 'Pretend Park, Nanton'); d = W.js(P); ok('a search finds the place, and nothing else opens by itself', not d['open'] and d['boxes'] == ['si'] and W.page.input_value('#si') == 'Pretend Park, Nanton', d); W.shot('around_once')
p.tap('#mobile-offer'); p.wait_for_timeout(900); d = W.js(P); ok('“Offer an aurasense” then knows the place, and doesn’t ask again', d['open'] and not d['asks'] and d['title'] == 'Offer a sense at Pretend Park', d); ok('while a sense is offered, the door steps aside', not W.js(SEE)['on'])
at = offer('Children laughing.'); ok('and the light rests there', metres(at, PARK['center']) < 160, [at, metres(at, PARK['center'])]); W.close()
W = walk(); p = W.page; look(W, 'Nanton', FARAWAY); OLD = [-113.80, 50.36]; touch(OLD); close(); look(W, 'Pretend Park, Nanton'); p.tap('#mobile-offer'); p.wait_for_timeout(900); at = offer('The swings.'); ok('a spot touched earlier no longer keeps the light of a newer search', metres(at, PARK['center']) < 160 and metres(at, OLD) > 2000, [at, metres(at, PARK['center']), metres(at, OLD)]); W.close()
W = walk(); p = W.page; look(W, 'Nanton', FARAWAY); touch(OLD); close(); look(W, 'Nanton'); p.tap('#mobile-offer'); p.wait_for_timeout(900); at = offer('A quiet town.'); ok('nor of a newer town', metres(at, SPOT) < 400 and metres(at, OLD) > 1500, [at, metres(at, SPOT), metres(at, OLD)]); W.close()
W = walk(); p = W.page; look(W, 'Nanton', FARAWAY); p.tap('#mobile-offer'); p.wait_for_timeout(700); p.fill('#ol-input', 'Pretend Park, Nanton'); p.tap('#ol-go'); p.wait_for_timeout(11500); d = W.js(P); ok('a search made from inside the offering keeps the offering open, at that place', d['open'] and not d['asks'] and d['title'] == 'Offer a sense at Pretend Park', d); at = offer('Warm benches.'); ok('and its light rests there', metres(at, PARK['center']) < 160, [at, metres(at, PARK['center'])]); ok('no faults', not W.errors, W.errors[:3]); W.close()

print('Every size')
for w, h, mob in ((320, 568, True), (360, 640, True), (768, 1024, True), (1280, 800, False)):
    W = walk(w, h, mob); look(W, '12 Main Street, Nanton, AB', FARAWAY); s = W.js(SEE); others = [box(W, x) for x in ('#search-box', '#mobile-offer', '#livefeed-btn', '#logo')]; words = W.js("()=>[...document.querySelectorAll('#tabs .tab')].filter(e=>e.offsetParent).map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom};}).filter(r=>r.r>r.l)")
    ok(f'{w} by {h}: there, whole, and covering nothing', s['on'] and s['touch'] and s['l'] >= 4 and s['r'] <= w - 4 and all(apart(s, o) for o in others if o and o['on']) and all(apart(s, x) for x in words), [s, others, [x for x in words if not apart(s, x)]]); W.shot(f'around_{w}'); ok('no faults', not W.errors, W.errors[:2]); W.close()
W = walk(reduced=True); look(W, '12 Main Street, Nanton, AB', FARAWAY); ok('for anyone who asks for less motion, it doesn’t even fade', W.js("()=>getComputedStyle(document.getElementById('as-around')).transitionDuration") in ('0s', '') and W.js(SEE)['on']); W.close()

print('What else this build says'); R = lambda f: io.open(os.path.join(ROOT, f), encoding='utf-8').read(); P = R('privacy.html')
ok('the privacy promise says who finds a place on the map', 'When you search for a place on the map, what you type goes to Mapbox,' in P and 'finding the places you search for on it' in P and 'and the places you search for on it' in P)
for f in ('learning.html', 'learning.txt'): ok(f'{f} owns all three slips', all(x in R(f) for x in ('We hadn’t said who helps the map find a place.', 'They would be owed it, which is not the same.', 'A light could land on the wrong place.')))
W = walk(); W.js('()=>{}'); ex = W.page.evaluate("()=>{const l=document.getElementById('tj-list');return document.documentElement.innerHTML.includes('an example, not a real person')}"); ok('the three made-up trajectories say they are examples', ex and css.count('{ex:1,place:') == 3); W.close()
print('\nALL CLEAR · %d checks' % n if not bad else f'\n{bad} of {n} FAILED'); sys.exit(1 if bad else 0)
