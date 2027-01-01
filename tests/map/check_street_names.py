# Build 298 · A light given in a town keeps its street again, never a house number. Before it is sent, the sheet says exactly the
# name everyone else will see, and one touch leaves the street out. The real page, a pretend map of Nanton, and a pretend keeper.
import datetime, io, json, math, os, re, sys, uuid
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..')); sys.path[:0] = [H, os.path.join(ROOT, 'tests', 'pages')]
from harness import Walk, BASE, INIT
from check_look_around import tiles, C
n = bad = 0
def ok(what, good, more=''):
    global n, bad; n += 1; bad += (not good); print(('  ok   ' if good else '  FAIL ') + what + ('' if good else '  → ' + str(more)[:700]))
R = lambda f: io.open(os.path.join(ROOT, f), encoding='utf-8').read()

# ── a pretend town: streets placed in metres east and north of a spot in Nanton ──
HOME = (50.35, -113.77); M = C / 360
def at(e, no): return round(HOME[0] + no / M, 6), round(HOME[1] + e / (M * math.cos(math.radians(HOME[0]))), 6)
def road(name, P, kind='minor', sub=None, latin=None): return ('transportation_name', 2, P, dict({'class': kind, 'name': name}, **({'subclass': sub} if sub else {}), **({'name:latin': latin} if latin else {})), 14)
STREETS = [road('Main Street', [(-900, -20), (900, -20)], 'secondary'), road('Market Street', [(90, -700), (90, 700)]),
    road('Pretend Freeway', [(-900, 8), (900, 8)], 'motorway'), road('Hill Farm Drive', [(-40, 5), (40, 5)], 'service'), road('River Path', [(-900, 4), (900, 4)], 'path', 'footway'), road('Old Track', [(-900, 3), (900, 3)], 'track'),
    road('Elm Close', [(-600, -300), (-600, -210)]), road('17 Avenue Southwest', [(-900, 400), (900, 400)], 'tertiary'), road('Market Walk', [(500, -260), (500, 260)], 'path', 'pedestrian'),
    road('Ερμού', [(-900, 900), (900, 900)], latin='Ermou'), road('Bad <b>Street</b> · Nanton', [(-900, 1300), (900, 1300)]), road('www.spam.example Street', [(-900, 1700), (900, 1700)]), road('7', [(-900, 2100), (900, 2100)]),
    road('Aoyama dori', [(-900, 2500), (-860, 2500)]), road('Aoyama-dōri', [(-860, 2500), (900, 2500)]), road('Range Road 280', [(8000, -4000), (8000, 9000)])]
HERE, CLOSE, AVENUE, NOWHERE, COUNTRY = at(0, 0), at(-600, -260), at(0, 405), at(-2500, -1800), at(8010, 6000)

# ── a pretend keeper: one table, kept here, so that one phone can leave a light and another can see it ──
ROWS = []
def db(q):
    q = json.loads(q)
    if q['t'] != 'offerings': return {'data': [], 'error': None, 'count': 0}
    if q.get('op') == 'insert':
        out = []
        for r in q['rows']: r = dict(r, id=str(uuid.uuid4()), created_at=datetime.datetime.now(datetime.timezone.utc).isoformat(), day=datetime.date.today().isoformat()); ROWS.append(r); out.append({'id': r['id']})
        return {'data': out, 'error': None}
    cols = [c for c in re.sub(r'[^a-z_,*]', '', q.get('cols') or '*').split(',') if c]
    return {'data': [{c: r.get(c) for c in cols} if cols != ['*'] else r for r in reversed(ROWS)][:q.get('limit') or 200], 'error': None, 'count': len(ROWS)}
def rpc(f, a): return {'data': [r for r in ROWS if r.get('session_id') == json.loads(a).get('p_session')] if f == 'my_offerings' else None, 'error': None}
LIB = r"""(function(){function B(t){this.q={t:t};}B.prototype={select:function(c,o){if(this.q.op!=='insert')this.q.op='select';this.q.cols=c;return this;},insert:function(r){this.q.op='insert';this.q.rows=Array.isArray(r)?r:[r];return this;},
upsert:function(){this.q.t='-';return this;},update:function(){this.q.t='-';return this;},eq:function(){return this;},gte:function(){return this;},in:function(){return this;},order:function(){return this;},limit:function(k){this.q.limit=k;return this;},maybeSingle:function(){return this;},single:function(){return this;},
then:function(a,b){return window.__db(JSON.stringify(this.q)).then(JSON.parse).then(a,b);}};window.supabase={createClient:function(){return {from:function(t){return new B(t);},rpc:function(f,a){return window.__rpc(f,JSON.stringify(a||{})).then(JSON.parse);},
auth:{getSession:function(){return Promise.resolve({data:{session:null}});},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}};}}};}};})();"""
def phone(who, w=390, h=844, mobile=True, squares=True, named=None, **k):
    W = Walk(ROOT, w, h, mobile, reduced=True, init=INIT + "try{localStorage.setItem('aurasense_sid','%s-%s');}catch(e){}" % (who, 'x' * 16), **k); W.asked = []
    W.ctx.expose_function('__db', lambda q: json.dumps(db(q))); W.ctx.expose_function('__rpc', lambda f, a: json.dumps(rpc(f, a)))
    W.ctx.route(re.compile(r'aurasense\.app/gate-config\.js'), lambda r: r.fulfill(body="window.AURASENSE_GATE={url:'https://pretend.supabase.co',key:'pretend'};", headers={'content-type': 'application/javascript'}))
    W.ctx.route(re.compile(r'supabase-js|supabase\.min'), lambda r: r.fulfill(body=LIB, headers={'content-type': 'application/javascript'}))
    def page(r):      # a test-only window into the page, added in flight, never in the file
        b = R('index-mapbox.html'); a, t = 'window.asHeldOn=function(){return on;};', 'async function gateTakeBack(id){\n'; assert b.count(a) == 1 and b.count(t) == 1
        return r.fulfill(body=b.replace(a, a + 'window.__H={};').replace(t, 'window.__E=function(c){return eval(c);};\n' + t), headers={'content-type': 'text/html; charset=utf-8'})
    W.ctx.route(re.compile(r'index-mapbox\.html'), page)
    W.js = lambda c, a=None: W.page.evaluate("([c,a])=>{const f=window.__E('('+c+')');return typeof f==='function'?f(a):f;}", [c, a])
    def sq(r): W.asked.append(r.request.url); return tiles(r, STREETS, HOME) if squares else r.abort()
    W.ctx.route('https://tiles.openfreemap.org/**', sq); W.named = named
    def tell(r):
        u = r.request.url; f = W.named; W.told += [u.split('?')[0].rsplit('/', 1)[-1]] if 'types=address,poi,' in u else []      # the spot only: the map's own key is never kept or printed
        return r.fulfill(json={'features': [] if not f else [dict({'text': f[0], 'place_type': [f[1]], 'place_name': f[0] + ', Nanton', 'context': [{'id': 'place.1', 'text': 'Nanton'}, {'id': 'country.1', 'text': 'Canada'}], 'properties': f[2] if len(f) > 2 else {}}, center=f[3] if len(f) > 3 else [HOME[1], HOME[0]])]})
    W.told = []; W.ctx.route(re.compile(r'https://api\.mapbox\.com/geocoding/.*'), tell); W.open(); return W
def tap(W, p, zoom=16, wait=1500):
    for _ in range(3):                                 # bare ground each time: a touch on a light opens the light, not the sheet
        W.js("([a,o,z])=>{auraPoints.length=0;map.jumpTo({center:[o,a],zoom:z});map.fire('click',{lngLat:{lng:o,lat:a},point:map.project([o,a])});}", [p[0], p[1], zoom]); W.page.wait_for_timeout(wait)
        if W.js("()=>{const c=document.getElementById('panel').classList;return c.contains('show-mobile')&&!c.contains('locating')&&!c.contains('just-offered');}"): return
def pick(W, sense, wait=500):
    W.js("s=>{const x=SENSES.find(q=>q.id===s);const b=s==='memory'?document.getElementById('memory-btn'):[...document.querySelectorAll('.sc')].find(q=>q.textContent.trim().indexOf(x.label)>=0);if(b)b.click();}", sense); assert W.js('selSense') == sense, sense; W.page.wait_for_timeout(wait)
line = lambda W: ' '.join(W.page.locator('#seen-by').inner_text().split())
doors = lambda W: [b.inner_text().strip() for b in W.page.locator('#say-street button').all() if b.is_visible()]
def press(W, words): W.page.locator('#say-street button', has_text=words).first.click(); W.page.wait_for_timeout(120)
def landed(W, was):                                    # the symbol takes a few seconds to come down to the map
    for _ in range(90):
        if len(ROWS) > was: W.page.wait_for_timeout(3000); return ROWS[-1]      # the strip that answers it rises a little later
        W.page.wait_for_timeout(150)
    return {}
def send(W, text): was = len(ROWS); W.page.fill('#inp', text); W.page.locator('#sbtn').click(); return landed(W, was)
TOWN = 'Nanton · Alberta, Canada'

if __name__ == '__main__':
    print('The names themselves')
    W = phone('names'); J = W.js
    ok('a street goes before its town', J("asTownLabel({town:'Nanton',region:'Alberta',country:'Canada'},'Main Street')") == 'Main Street · ' + TOWN)
    ok('open country never has one', J("asTownLabel({town:'Nanton',near:true,open:true,region:'Alberta',country:'Canada'},'Range Road 280')") == 'near ' + TOWN)
    ok('a town that is its own country still makes three parts', J("asTownLabel({town:'Singapore'},'Orchard Road')") == 'Orchard Road · Singapore · Singapore' and J("asKeptName('Orchard Road · Singapore · Singapore').full") == 'Singapore')
    k = J("['Main Street · Nanton · Alberta, Canada','near Nanton · Alberta, Canada','Nanton · Alberta, Canada','📍 Main Street · Nanton · Alberta, Canada'].map(asKeptName)")
    ok('and comes apart again', [(x['street'], x['near'], x['town'], x['rest']) for x in k] == [('Main Street', False, 'Nanton', 'Alberta, Canada'), ('', True, 'Nanton', 'Alberta, Canada'), ('', False, 'Nanton', 'Alberta, Canada'), ('Main Street', False, 'Nanton', 'Alberta, Canada')], k)
    ok('an older name is still an older name', J("[asKeptName('Main Street, Nanton, Canada'),asKeptName('Nanton — offered to the town’s aura'),asKeptName('<b>x</b> · y · z'),asKeptName('see www.spam.example · y')]") == [None] * 4)
    ok('“17 Avenue Southwest” keeps its number, and a door loses its own', J("[asSoftPlace('joy','17 Avenue Southwest · Calgary · Alberta, Canada'),asSoftPlace('joy','12 Main Street, Nanton, Canada')]") == ['17 Avenue Southwest · Calgary · Alberta, Canada', 'Main Street, Nanton, Canada'])
    ok('a postcard still names a street’s area and its town, never the whole street', J("[asCardPlace('📍 Rosewood Drive · Nanton · Alberta, Canada'),asCardPlace('Main Street · Nanton · Alberta, Canada'),asPlaceParts('17 Avenue Southwest · Calgary · Alberta, Canada').full]") == ['📍 Rosewood, Nanton', 'Nanton, Alberta', 'Calgary, Alberta'], J("[asCardPlace('📍 Rosewood Drive · Nanton · Alberta, Canada'),asCardPlace('Main Street · Nanton · Alberta, Canada'),asPlaceParts('17 Avenue Southwest · Calgary · Alberta, Canada').full]"))

    print('Finding the street, on the phone')
    near = lambda p: J("([a,o])=>asStreetsNear(a,o).then(w=>w.map(x=>[x.name,x.d,x.short]))", [p[0], p[1]])
    g = near(HERE); ok('the nearest street first, and the next', [x[0] for x in g] == ['Main Street', 'Market Street'] and abs(g[0][1] - 20) <= 1 and abs(g[1][1] - 90) <= 1 and not g[0][2], g)
    ok('never a motorway, a private road, a track or a path, though each was nearer', not re.search('Freeway|Farm|Path|Track', json.dumps(g)))
    ok('a short street is known to be short', near(CLOSE) == [['Elm Close', 0, True]], near(CLOSE)); ok('a street for walking is a street', near(at(520, 120))[0][0] == 'Market Walk', near(at(520, 120)))
    ok('where no street is close, none is named', near(NOWHERE) == [], near(NOWHERE)); ok('another alphabet is given in letters the town’s name uses', near(at(-400, 905))[0][0] == 'Ermou')
    ok('a name is only ever plain words', near(at(-400, 1305))[0][0] == 'Bad b Street /b Nanton' and near(at(-400, 1705)) == [] and near(at(-400, 2105)) == [], [near(at(-400, 1305)), near(at(-400, 1705)), near(at(-400, 2105))])
    ok('a street written two ways is one street', [(x[0], x[2]) for x in near(at(-870, 2502))] == [('Aoyama-dōri', False)], near(at(-870, 2502)))
    ok('only squares of map were asked for, never a place', W.asked and all(re.fullmatch(r'https://tiles\.openfreemap\.org/(planet|planet/20990101_000000_pt/14/\d+/\d+\.pbf)', u) for u in W.asked), W.asked[:3]); ok('and no more than needed', len(W.asked) <= 9, len(W.asked))
    ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()

    print('On the sheet, before it is sent')
    W = phone('giver', named=('Main Street', 'address')); J = W.js
    ok('nothing is asked for until someone is about to leave a light', not W.asked and not J('!!window.AS_STREETS'))
    tap(W, HERE); pick(W, 'joy'); ok('the line names the feeling, the street and the town, and the day', line(W) == 'Others will see: Joy · Main Street, Nanton · today, and your words. Never a house number, the time, or who you are.', line(W)); ok('where it can be read', W.page.locator('#seen-by').is_visible()); ok('two doors: leave it out, or not this street', doors(W) == ['Leave the street out', 'Not this street?'], doors(W)); W.shot('street-joy')
    b = J("()=>{const y=e=>document.querySelector(e).getBoundingClientRect();return [y('#inp').bottom,y('#say').top,y('#say').bottom,y('#sbtn').top,document.documentElement.scrollWidth-innerWidth,Math.min(...[...document.querySelectorAll('#say-street button')].map(x=>x.getBoundingClientRect().height))]}")
    ok('on a phone it is read before the button that sends', b[0] <= b[1] + 1 and b[2] <= b[3] + 1, b); ok('nothing is wider than the phone, and each door is easy to touch', b[4] <= 0 and b[5] >= 40, b)
    r = send(W, 'The bakery opens early.'); ok('what was shown is what is kept', r.get('place') == 'Main Street · ' + TOWN, r); ok('its spot is still softened', r and (r['lat'], r['lng']) != HERE and abs(r['lat'] - HERE[0]) < .0018 and not r.get('spot'), r)
    ok('one’s own aura says the same', J('myOfferings[0].place') == 'Main Street · ' + TOWN and J('auraPoints[auraPoints.length-1].kept') == 'Main Street · ' + TOWN)
    ok('no street is kept on this phone', 'Main Street' not in J('JSON.stringify(Object.assign({},localStorage))'))

    W.open(); J("()=>{window.AS_HELD=false;}"); W.page.wait_for_timeout(600)      # the quieter landing, so that one page can leave many lights
    def clear(): J("()=>{try{undoHide();}catch(e){}window.AS_THREAD=null;closeOfferSheet();if(currentPopup){currentPopup.remove();currentPopup=null;}auraPoints.length=0;selSense=null;document.getElementById('inp').value='';}"); W.page.wait_for_timeout(700)
    def fresh(p, sense, **k): J("()=>{AS_SAY.out=[];}"); clear(); tap(W, p, **k); pick(W, sense)
    fresh(HERE, 'joy'); press(W, 'Leave the street out'); ok('one touch leaves it out', line(W) == 'Others will see: Joy · Nanton · today, and your words. Never the time, or who you are.', line(W)); ok('and one touch can put it back', doors(W) == ['Add the street: Main Street'], doors(W)); W.shot('street-left-out')
    r = send(W, 'Left out on purpose.'); ok('then only the town is kept', r.get('place') == TOWN, r)
    clear(); tap(W, (HERE[0] + .0002, HERE[1])); pick(W, 'joy'); ok('beside the same spot, it stays left out for this visit', line(W).startswith('Others will see: Joy · Nanton · today'), line(W))
    press(W, 'Add the street'); ok('until it is put back', 'Main Street, Nanton' in line(W), line(W))
    fresh(HERE, 'wonder'); press(W, 'Not this street?'); ok('“Not this street?” gives the next nearest', 'Wonder · Market Street, Nanton · today' in line(W), line(W)); ok('and the sheet’s own title follows', J("document.getElementById('ptitle').textContent") == 'Offer a sense at Market Street', J("document.getElementById('ptitle').textContent"))
    J("()=>{document.getElementById('ptitle').textContent='Offer a sense at Main Street, Nanton';AS_SAY.sig='';asSayPaint();}"); ok('even when it came from a light’s own card', J("document.getElementById('ptitle').textContent") == 'Offer a sense at Market Street', J("document.getElementById('ptitle').textContent"))
    r = send(W, 'Round the corner, really.'); ok('and that is the one that is kept', r.get('place') == 'Market Street · ' + TOWN, r)
    fresh(HERE, 'wonder'); press(W, 'Not this street?'); press(W, 'Not this street?'); ok('and round again to the first', 'Main Street, Nanton' in line(W), line(W))

    print('The kindnesses')
    fresh(HERE, 'loneliness'); ok('a tender feeling begins with the town only, and says why', line(W) == 'Others will see: Loneliness · Nanton · today, and your words. Never the time, or who you are. The street is left out, because this is a tender feeling.' and doors(W) == ['Add the street: Main Street'], [line(W), doors(W)]); W.shot('street-tender')
    r = send(W, 'Quiet, and too big.'); ok('and is kept that way', r.get('place') == TOWN, r)
    fresh(HERE, 'loneliness'); press(W, 'Add the street'); ok('it can be added by the one who feels it', 'Loneliness · Main Street, Nanton' in line(W), line(W)); r = send(W, 'I want them to know it is here.'); ok('and then it is kept', r.get('place') == 'Main Street · ' + TOWN, r)
    tender = J('AS_TENDER'); ok('every tender feeling begins so', all([J("s=>{selSense=s;AS_SAY.spot={lat:0,lng:0};AS_SAY.town={town:'Nanton'};AS_SAY.ways=[{name:'Main Street'}];AS_SAY.at=0;AS_SAY.own=null;const r=asSayOn();AS_SAY.spot=null;selSense=null;return r===false;}", t) for t in tender]) and len(tender) >= 11)
    fresh(CLOSE, 'joy'); ok('so does a very short street', line(W).endswith('The street is left out, because it’s a short one.') and doors(W) == ['Add the street: Elm Close'], [line(W), doors(W)]); press(W, 'Add the street'); pick(W, 'loneliness'); ok('adding it for joy isn’t adding it for loneliness', 'Elm Close' not in line(W), line(W)); pick(W, 'joy'); ok('and joy keeps its choice', 'Joy · Elm Close, Nanton' in line(W), line(W))
    was = len(W.asked); fresh(COUNTRY, 'joy'); ok('open country says it is near a town, and has no street to add', 'Joy · near Nanton · today' in line(W) and doors(W) == [], [line(W), doors(W)]); ok('and no map was asked for there', len(W.asked) == was)
    r = send(W, 'Only wind.'); ok('its light rests in the wider area, near its town', r.get('place') == 'near ' + TOWN and max(abs(r['lat'] - COUNTRY[0]), abs(r['lng'] - COUNTRY[1])) > .0003, r)
    fresh(NOWHERE, 'joy'); ok('no street close by: the town, and nothing to choose', 'Joy · Nanton · today' in line(W) and doors(W) == [], line(W))
    fresh(HERE, 'memory'); ok('a memory shared with its words is told like any light', 'Memory · Main Street, Nanton · today' in line(W), line(W)); W.page.locator('#mem-private').click(); W.page.wait_for_timeout(600); ok('a memory kept private names no street at all', line(W).startswith('Others see that a memory rests here, and the day.') and doors(W) == [], [line(W), doors(W)])
    r = send(W, 'Ours alone.'); last = ROWS[-1]; ok('nor does what is kept of it', last['priv'] and last['place'] == TOWN and last['text'] is None, last); J("()=>{if(memoryPrivate)document.getElementById('mem-private').click();}")
    fresh(HERE, 'joy', zoom=11.5); ok('a light for the whole town speaks for the town', line(W).startswith('Others see the sense, your words, the place and the day.') and doors(W) == [], [line(W), doors(W)])
    ok('nothing went wrong on the page', not W.errors, W.errors[:2])

    print('A light that will rest exactly here')
    park, home, shop, plain = at(-150, 0), at(-300, 0), at(-300, 40), at(-420, 0); named = lambda t, p, k='park': (t, 'poi', {'category': k}, [p[1], p[0]])
    note = lambda: W.page.locator('#pin-wrap').inner_text() if W.page.locator('#pin-wrap').is_visible() else ''
    W.named = named('Willow Park', park); fresh(park, 'sound'); ok('at a public place, the line says so', line(W) == 'Others will see: Sound · Main Street, Nanton · today, and your words, exactly here, as it’s a public place. Never a house number, the time, or who you are.', line(W)); ok('and the button says it too, with the way to change it', 'Pinned to this exact spot' in note() and 'If you are at home beside it' in note(), note()); W.shot('street-park')
    r = send(W, 'Children laughing.'); ok('its spot is kept', r.get('spot') is True and (r['lat'], r['lng']) == park, r)
    W.named = named('The Corner Café', shop, 'cafe'); fresh(home, 'sound'); ok('a home beside a café is told the same', 'exactly here, as it’s a public place' in line(W), line(W)); W.page.locator('#pin-here').click(); W.page.wait_for_timeout(200)
    ok('and one touch shows it softly', 'exactly here' not in line(W) and 'Shown softly' in note(), [line(W), note()]); r = send(W, 'I live next door to it.'); ok('then its spot is softened, like any home’s', not r.get('spot') and (r['lat'], r['lng']) != home, r)
    fresh(home, 'loneliness'); ok('a tender feeling is never exact, wherever it is', 'exactly here' not in line(W) and note() == '', [line(W), note()]); r = send(W, 'Across from the café.'); ok('nor is what is kept of it', not r.get('spot') and (r['lat'], r['lng']) != home, r)
    def unseen(p, text): was = len(ROWS); J("([a,o,t])=>{window.AS_SAID=null;selSense='sound';materializeAndSubmit(a,o,t);}", [p[0], p[1], text]); return landed(W, was)
    clear(); r = unseen(home, 'Said in the Seeking, from home.'); ok('a light that never passed the sheet is not exact beside a café', not r.get('spot') and (r['lat'], r['lng']) != home, r); W.named = named('Willow Park', park); clear(); r = unseen(park, 'The park, by its name.'); ok('only at a public place’s own middle', r.get('spot') is True and (r['lat'], r['lng']) == park, r)
    W.named = ('Main Street', 'address'); fresh(plain, 'joy'); ok('a joyful light can still be pinned by choice', 'Shown softly' in note() and 'exactly' not in line(W)); W.page.locator('#pin-here').click(); W.page.wait_for_timeout(200); ok('and the line says that it was chosen', 'and your words, exactly here, as you chose. Never a house number' in line(W), line(W)); r = send(W, 'Right here!'); ok('and it is kept there', r.get('spot') is True and (r['lat'], r['lng']) == plain, r)
    was = len(W.told); fresh(at(-700, 0), 'sound'); send(W, 'Once is enough.'); ok('the map’s owner is asked about a spot once, not twice', len(W.told) == was + 1, W.told[was:])
    ok('nothing went wrong on the page', not W.errors, W.errors[:2])

    print('What was never shown is never kept')
    fresh(HERE, 'joy'); was = len(ROWS); J("([a,o])=>{window.AS_SAID=null;materializeAndSubmit(a,o,'Straight from the Seeking.');}", list(HERE)); landed(W, was); ok('a light that didn’t pass the sheet keeps its town', [x['place'] for x in ROWS if x['text'] == 'Straight from the Seeking.'] == [TOWN], ROWS[-1])
    J("([a,o])=>{selSense='joy';AS_MIRROR_LANDING=true;window.AS_SAID={lat:a,lng:o,street:'Main Street',exact:true,t:Date.now()};submit(a,o,'From the Mirror.');AS_MIRROR_LANDING=false;}", list(HERE)); landed(W, was + 1); ok('a sense from the Mirror keeps its town', [x['place'] for x in ROWS if x['text'] == 'From the Mirror.'] == [TOWN], ROWS[-1])
    fresh(HERE, 'joy'); J("()=>{AS_SAY.name='';asSayPaint();asSayTake({lat:AS_SAY.spot.lat,lng:AS_SAY.spot.lng});}"); ok('a street that came at the very moment of sending isn’t taken', J('window.AS_SAID.street') == '', J('window.AS_SAID')); W.page.wait_for_timeout(700)
    J("()=>asSayTake({lat:AS_SAY.spot.lat,lng:AS_SAY.spot.lng})"); ok('once it has been read, it is', J('window.AS_SAID&&AS_SAID.street') == 'Main Street'); ok('and it goes with one light only, in its own place', J("()=>{const s=AS_SAY.spot,f=(a,o)=>{const q=asSaidFor(a,o);return q?q.street:null;},far=f(s.lat+.01,s.lng);asSayTake(s);return [far,f(s.lat,s.lng),f(s.lat,s.lng)];}") == [None, 'Main Street', None]); W.close()

    print('When the map can’t be reached')
    W = phone('offline', squares=False, named=('Main Street', 'address')); tap(W, HERE, wait=3200); pick(W, 'joy'); ok('the line says the town, and nothing to choose', 'Joy · Nanton · today' in line(W) and doors(W) == [], [line(W), doors(W)]); r = send(W, 'No map today.'); ok('the light still lands, with its town', r.get('place') == TOWN, r); ok('without a fault', not W.errors, W.errors[:2]); W.close()

    print('What someone else sees')
    ROWS[:] = [x for x in ROWS if x['text'] in ('The bakery opens early.', 'Left out on purpose.', 'Only wind.')]
    def other(text, place, p, sense='calm', **k): ROWS.append(dict({'id': str(uuid.uuid4()), 'created_at': '2026-12-30T10:00:00+00:00', 'day': '2026-12-30', 'sense': sense, 'text': text, 'priv': False, 'lat': p[0], 'lng': p[1], 'place': place, 'scale': 'street', 'session_id': 'somebody-else-entirely'}, **k))
    S = Walk; other('Trucks from five.', 'Main Street · ' + TOWN, at(-380, 60), 'sound'); other('An older one.', 'Rosewood Drive, Nanton, Canada', at(900, 900), 'sound'); other('In the park.', TOWN, at(1500, 0), 'joy', spot=True); other('<img src=x onerror=alert(1)>', '<img src=x onerror=alert(1)> · Nanton · Alberta, Canada', at(1500, 1500), 'joy'); other('Bait.', 'Call www.spam.example · Nanton · Alberta, Canada', at(1500, 2000), 'joy')
    W = phone('visitor', named=('Another Street', 'address')); J = W.js; W.page.wait_for_timeout(1500)
    def card(text): q = J("t=>{const p=auraPoints.find(x=>x.text===t);if(!p)return null;showSharedPopup(p.lat,p.lng,p.sense,p.text,'Another Street');const e=currentPopup.getElement();return [e.querySelector('.pop-street').textContent,e.querySelector('.pop-seeaura').textContent];}", text); return q
    ok('the card of a light says its own street, not the one the map finds under it', card('The bakery opens early.') == ['near Main Street, Nanton', 'See the aura of Main Street'], card('The bakery opens early.'))
    ok('where the street was left out, the card names only the town', card('Left out on purpose.') == ['in Nanton', 'See the aura of this spot'], card('Left out on purpose.')); ok('in open country, near its town', card('Only wind.')[0] == 'near Nanton', card('Only wind.'))
    ok('an older light is told as before', card('An older one.') == ['near Another Street', 'See the aura of Another Street'], card('An older one.')); W.named = ('Willow Park', 'poi')
    ok('a public place is still told by its name', J("()=>{const p=auraPoints.find(x=>x.text==='In the park.');showSharedPopup(p.lat,p.lng,p.sense,p.text,'Willow Park');return currentPopup.getElement().querySelector('.pop-street').textContent;}") == 'near Willow Park')
    ok('a name that isn’t a name is never shown as one', card('<img src=x onerror=alert(1)>')[0] == 'near Another Street' and card('Bait.')[0] == 'near Another Street', [card('<img src=x onerror=alert(1)>'), card('Bait.')])
    J("()=>{const p=auraPoints.find(x=>x.text==='The bakery opens early.');showSharedPopup(p.lat,p.lng,p.sense,p.text,'Another Street');currentPopup.getElement().querySelector('.pop-seeaura').click();}"); W.page.wait_for_timeout(500); t = W.page.locator('#placeaura-page').inner_text()
    ok('the aura of a street gathers every light that names it', 'The Aura of Main Street, Nanton' in t and 'The bakery opens early.' in t and 'Trucks from five.' in t and 'Left out on purpose.' not in t, t[:300]); W.shot('street-aura')
    J("()=>openPlaceAura(50.35,-113.77,'<img src=x onerror=\"window.__bad=1\">')"); W.page.wait_for_timeout(400); ok('and its title is made safe', not J('!!window.__bad') and not J("!!document.querySelector('#pa2-title img')")); J('closePlaceAura()')
    J('openLiveFeed()'); W.page.wait_for_timeout(1400); J("()=>{lfScope='planet';lfRender();}"); rows = J("lfRows.map(r=>r.street+' | '+r.city)"); ok('a place that reads like a link, or like code, is no place', not re.search('spam|onerror', json.dumps(rows)) and not re.search('spam|onerror', W.page.locator('#feed').inner_text().replace('“<img src=x onerror=alert(1)>”', '')), rows); ok('the Live Aura Feed says street and town', 'Main Street, Nanton | Alberta, Canada' in rows and 'Nanton | Alberta, Canada' in rows and 'near Nanton | Alberta, Canada' in rows, rows); W.shot('street-feed')
    ok('a card made from the feed names no street', J("()=>{const i=lfRows.findIndex(r=>r.intent==='The bakery opens early.');lfAction('share',i);return asCardPlace(pcLast.place,pcLast.exact);}") == '📍 Nanton, Alberta', J('pcLast&&pcLast.place'))
    ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()

    print('On a laptop, on a small phone, and with the keyboard open')
    for w, h, mob, name in ((1280, 800, False, 'laptop'), (320, 640, True, 'small'), (390, 430, True, 'keyboard')):
        W = phone('fits', w, h, mob, named=('Main Street', 'address')); tap(W, HERE); pick(W, 'joy', 900); W.shot('street-' + name)
        b = W.js("()=>{const y=e=>document.querySelector(e).getBoundingClientRect(),p=y('#panel'),s=y('#srow');return {wide:document.documentElement.scrollWidth-innerWidth,out:y('#sbtn').bottom-innerHeight,say:[y('#say').left,y('#say').right],panel:[p.left,p.right,p.height],foot:s.height}}")
        ok(f'{name}: it fits, and the button is in sight', b['wide'] <= 0 and b['out'] <= 0 and b['say'][0] >= b['panel'][0] and b['say'][1] <= b['panel'][1], b); ok(f'{name}: the line is there', 'Joy · Main Street, Nanton · today' in line(W), line(W)); W.close()

    print('What we say about it')
    P, L, T, A, I = R('privacy.html'), R('learning.html'), R('learning.txt'), R('about.html'), R('index-mapbox.html')
    ok('the promise says it before the map does', all(x in P for x in ('A light given in a town carries the name of its street', 'never a house number', 'one touch', 'OpenFreeMap', 'openstreetmap.org/copyright')) and 'Before new offerings carry their street again' not in P)
    ok('the learning record tells how it went', all('street' in x and '1 January 2027' in x for x in (L, T))); ok('and the open map’s makers are thanked', 'openstreetmap.org/copyright' in A)
    ok('the small file talks to one place only', set(re.findall(r'https://[a-z.]+', R('street-name.js'))) == {'https://tiles.openfreemap.org'} and not re.search(r'innerHTML|document\.write|eval\(|localStorage|sendBeacon', R('street-name.js')))
    ok('no long dash in what people read there', not re.search('—', ''.join(re.findall(r"'(Others[^']*|The street[^']*| The street[^']*)'", I))))
    print(f'{n} checks, {bad} wrong'); sys.exit(1 if bad else 0)
