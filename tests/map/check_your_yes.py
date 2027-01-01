# Build 300 · AI may learn from a light only if its giver says yes: by holding for it once it has landed, or on the light's own card. And what the
# opening says is so: a first light names its street or its town, by the same rules as every other. The real page, a pretend map and keeper.
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import check_street_names as S, check_sense_first as F
from check_sense_first import CALLS, DOORS, MARKS, NEAR, HERE, ROWS, after, arrive, phone, pick, send, start, told
n = bad = 0
def ok(what, good, more=''):
    global n, bad; n += 1; bad += (not good); print(('  ok   ' if good else '  FAIL ') + what + ('' if good else '  → ' + str(more)[:600]))
base = S.rpc
def rpc(f, a):
    if f != 'let_ai_learn': return base(f, a)
    a = json.loads(a); CALLS.append((f, a))
    if not DOORS[0]: return {'data': None, 'error': {'code': 'PGRST202', 'message': 'no such door'}}
    if not any(r['id'] == a['p_id'] and r.get('session_id') == a['p_session'] for r in ROWS): return {'data': None, 'error': None}
    m = MARKS.setdefault(a['p_id'], {}); m.pop('ai', None)
    if a['p_yes']: m['ai'] = True
    return {'data': a['p_yes'], 'error': None}
S.rpc = F.S.rpc = rpc
ME = lambda who: who + '-' + 'x' * 16
held = lambda W: W.page.locator('#ash-hw.on').wait_for(timeout=20000)
def card(W, r): W.js("([a,o])=>{if(currentPopup){currentPopup.remove();currentPopup=null;}map.fire('click',{lngLat:{lng:o,lat:a},point:map.project([o,a])});return 1;}", [r['lat'], r['lng']]); W.page.wait_for_timeout(1000)
line = lambda W: W.page.evaluate("()=>{const e=document.querySelector('.pop-ai');return e?e.querySelector('span').textContent+' '+e.querySelector('button').textContent:'';}")
press = lambda W: (W.page.evaluate("()=>document.querySelector('.pop-ai button').click()"), W.page.wait_for_timeout(600))      # the pretend map's card has no place of its own, so the button is pressed by name
OPEN = "try{localStorage.setItem('as_gl_seen','1');}catch(e){}"
def first(who, sense=('Joy', 'joy'), place='point', rows=(), street=True):        # someone's very first light, left from the opening
    keep, S.INIT = S.INIT, OPEN; start(*rows); W = phone(who, named=('Main Street', 'address')); S.INIT = keep
    W.page.goto('http://www.aurasense.app/index-mapbox.html', wait_until='commit'); W.page.wait_for_function("!!window.__H&&document.body.classList.contains('seeking')", timeout=90000); W.page.wait_for_timeout(3500); was = len(ROWS)
    if place != 'point': W.page.evaluate("([a,o,k])=>{window.AS_FIND=async()=>({best:{center:[o,a],place_type:[k],text:'Nanton',place_name:'Nanton'}});}", [HERE[0], HERE[1], place])
    W.page.evaluate("([w,s,k,t])=>window.postMessage({aurasense:'seeking-complete',sense:s,senseKey:k,where:w,here:false,street:t,words:'',doing:null},'*')", [('%s, %s' % HERE) if place == 'point' else 'Nanton', sense[0], sense[1], street]); S.landed(W, was); return W, (ROWS[-1] if len(ROWS) > was else {})

if __name__ == '__main__':
    print('Once a light has landed'); start(); W = phone('giver'); arrive(W); pick(W, 'sound'); r = send(W, 'A hum.'); held(W)
    ok('the question says what a yes would do', W.page.locator('#ash-hw').inner_text().split('\n') == ['Hold here to enable mutual benefit with AI', 'It lets AI learn from this light. Only if you wish.'], W.page.locator('#ash-hw').inner_text())
    b = W.js("()=>{const e=document.getElementById('ash-hws').getBoundingClientRect(),p=document.getElementById('ash-hw').getBoundingClientRect();return [e.left>=p.left,e.right<=p.right+1,p.left>=0,p.right<=innerWidth,Math.round(e.height)];}"); ok('and it fits', b[:4] == [True] * 4 and b[4] < 44, b)
    ok('nothing is said for anyone before they hold', told('let_ai_learn') == [] and 'ai' not in MARKS.get(r['id'], {}), told('let_ai_learn')); after(W); W.page.wait_for_timeout(500)
    ok('the hold is the yes', told('let_ai_learn') == [{'p_id': r['id'], 'p_session': ME('giver'), 'p_yes': True}] and MARKS[r['id']].get('ai') is True, told('let_ai_learn')); ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
    print('Someone who doesn’t hold'); start(); W = phone('giver'); arrive(W); pick(W, 'sound'); r = send(W, 'A hum.'); held(W); W.page.mouse.click(20, 780); W.page.wait_for_timeout(600)
    for _ in range(3):
        if W.js("()=>document.getElementById('ash').classList.contains('on')"): W.page.keyboard.press('Escape'); W.page.wait_for_timeout(1500)
    ok('their light stays with people', told('let_ai_learn') == [] and 'ai' not in MARKS.get(r['id'], {}), told('let_ai_learn')); W.close()
    print('Someone whose words say they may be in danger'); start(); W = phone('giver'); arrive(W); pick(W, 'sound'); W.js("()=>{window.__heavy=1;return 1;}"); r = send(W, 'I want to end my life.'); W.page.wait_for_timeout(5200)
    ok('is never asked', not W.page.locator('#ash-hw.on').count() and told('let_ai_learn') == [], [W.page.locator('#ash-hw.on').count(), told('let_ai_learn')]); W.close()

    print('On one’s own light'); rows = [F.at(40, 40), 'sound', 'A hum.', 3, {'sid': ME('giver')}]; L = start(tuple(rows)); W = phone('giver'); W.js("([a,o])=>{map.jumpTo({center:[o,a],zoom:16});return 1;}", list(HERE)); W.page.wait_for_timeout(1200); card(W, L[0])
    ok('it says that AI may not', line(W) == 'May AI learn from this light? No Change to yes', line(W)); press(W); ok('a yes can be given later', line(W) == 'May AI learn from this light? Yes Change to no' and told('let_ai_learn')[-1]['p_yes'] is True and MARKS[L[0]['id']].get('ai') is True, [line(W), told('let_ai_learn')])
    press(W); ok('and taken back as easily', line(W) == 'May AI learn from this light? No Change to yes' and told('let_ai_learn')[-1]['p_yes'] is False and 'ai' not in MARKS[L[0]['id']], [line(W), told('let_ai_learn')]); h = W.js("()=>{const e=document.querySelector('.pop-ai');e.closest('.mapboxgl-popup').classList.add('aura-popup');const b=e.querySelector('button').getBoundingClientRect();return [b.height,b.width];}"); ok('with room for a thumb', h[0] >= 40 and h[1] >= 60, h); ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
    L = start((F.at(40, 40), 'sound', 'A hum.', 3)); W = phone('looker'); W.js("([a,o])=>{map.jumpTo({center:[o,a],zoom:16});return 1;}", list(HERE)); W.page.wait_for_timeout(1200); card(W, L[0]); ok('on someone else’s light, there is nothing to change', line(W) == '' and W.page.locator('.aura-popup, .mapboxgl-popup').count() > 0, line(W)); W.close()

    print('With no signal'); start(); W = phone('giver'); W.js("()=>{window.__db=()=>Promise.reject(new Error('no signal'));return 1;}"); arrive(W); pick(W, 'sound'); was = len(ROWS); W.page.fill('#inp', 'A hum.'); W.page.locator('#sbtn').click(); after(W); q = W.page.evaluate("JSON.parse(localStorage.getItem('aurasense_gate_q')||'[]')")
    ok('the yes waits with the light', len(q) == 1 and q[0].get('_m', [0, 0, 0])[2] == 1 and len(ROWS) == was, q); W.open(); W.page.wait_for_timeout(2500); m = told('let_ai_learn'); ok('and goes with it, when it can', len(ROWS) == was + 1 and len(m) == 1 and m[0]['p_id'] == ROWS[-1]['id'] and m[0]['p_yes'] is True and not any(k in ROWS[-1] for k in ('_m', '_k')), [ROWS[-1:], m]); ok('nothing is left waiting', W.page.evaluate("localStorage.getItem('aurasense_gate_q')") is None); W.close()
    print('A keeper that hasn’t got the new doors yet'); DOORS[0] = False; start(); W = phone('giver'); arrive(W); pick(W, 'sound'); send(W, 'A hum.'); t = after(W); ok('holding works as it always did', bool(t) and not W.errors, [t, W.errors[:2]]); W.close(); DOORS[0] = True

    print('The opening')
    W, r = first('newcomer'); ok('a first light names its street and its town', r.get('place', '').startswith('Main Street · Nanton'), r.get('place')); ok('and it’s asked the same question', after(W) != '' and told('let_ai_learn') and told('let_ai_learn')[-1]['p_id'] == r['id'], told('let_ai_learn')); ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
    W, r = first('newcomer', sense=('Loneliness', 'loneliness')); ok('a tender one names only its town', r.get('place', '').startswith('Nanton') or 'Main Street' not in r.get('place', 'Main Street'), r.get('place')); W.close()
    W, r = first('newcomer', street=False); ok('the street can be left out', bool(r) and 'Main Street' not in r.get('place', 'Main Street'), r.get('place')); W.close()
    W, r = first('newcomer', place='place'); ok('a whole town stays a town', bool(r) and 'Main Street' not in r.get('place', 'Main Street'), r.get('place')); W.close()
    keep, S.INIT = S.INIT, OPEN; start(); W = phone('reader'); S.INIT = keep; W.page.goto('http://www.aurasense.app/index-mapbox.html', wait_until='commit'); W.page.wait_for_function("!!window.__H&&document.body.classList.contains('seeking')", timeout=90000); W.page.wait_for_timeout(3500); fr = [f for f in W.page.frames if 'seeking' in f.url][0]
    said = lambda: fr.evaluate("()=>[document.querySelector('#honest p').textContent,document.getElementById('hStreet').textContent]"); t = said(); ok('it says so, before anything is sent', t == ['Others will see this feeling on the map, with its street or town, and the day. Never a house number, or who left it. People can learn from it, as you may learn from others, in mutual benefit. So can AI, but only if you say yes, once it has landed.', 'Leave the street out'], t)
    fr.evaluate("()=>document.getElementById('hStreet').click()"); t = said(); ok('one touch leaves the street out, and the sentence says so', 'with its town, and the day' in t[0] and t[1] == 'Add the street' and fr.evaluate('()=>state.noStreet===true'), t); fr.evaluate("()=>document.getElementById('hStreet').click()"); ok('and another puts it back', said()[1] == 'Leave the street out' and 'street or town' in said()[0] and fr.evaluate('()=>state.noStreet===false')); ok('with one build number on the screen, not two', fr.evaluate("()=>getComputedStyle(document.getElementById('skBuild')).display") == 'none')
    W.page.evaluate("()=>{const d=document.createElement('div');d.id='pretend-globe';d.style.cssText='position:absolute;inset:0;z-index:0;font:700 17px Arial;color:#fff;text-shadow:0 0 3px #000;line-height:34px;word-spacing:26px;padding:60px 6px';d.textContent=Array(9).fill('Somalia Nigeria Chad Kenya Sudan Libya Egypt Iran Syria Greece Spain Morocco Algeria').join(' ');document.getElementById('map').appendChild(d);}")
    fr.evaluate("()=>{document.getElementById('seek').classList.remove('on');document.getElementById('typed').classList.add('on','naming');}"); W.page.wait_for_timeout(4200); W.shot('opening-words'); b = fr.evaluate("()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),a=r('#hStreet'),c=r('#honest a'),p=r('#honest p');return [a.height,c.height,Math.abs(a.top-c.top),p.bottom<=a.top+1,Math.max(a.bottom,c.bottom)<=innerHeight];}"); ok('both are large enough to touch, side by side, and all of it fits', b[0] >= 44 and b[1] >= 44 and b[2] < 2 and b[3] and b[4], b); ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
    print('\n%d checks, %d wrong' % (n, bad)); sys.exit(1 if bad else 0)
