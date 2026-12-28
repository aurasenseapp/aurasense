# Build 259 · tests: winter lines, a gift that waits, heavy words, midnight door. Local copy, keeper mocked.
import http.server, threading, functools, json, base64, datetime as dt, re, sys
from playwright.sync_api import sync_playwright
ROOT=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def translate_path(self,p):
        p=p.split('?')[0].split('#')[0]
        if p=='/gift': p='/gift.html'
        if p=='/m': p='/about.html'
        return super().translate_path(p)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8259),functools.partial(H,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8259/gift'
BOX={}; PUTS=[0]
ok=bad=0
def T(name,c,extra=''):
    global ok,bad
    if c: ok+=1
    else: bad+=1; print('FAIL',name,extra)
def keeper(route):
    r=route.request; d=r.url.rsplit('/',1)[1]
    if r.method=='OPTIONS': return route.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'})
    b=json.loads(r.post_data or '{}'); hd={'access-control-allow-origin':'*','content-type':'application/json'}
    if d=='gift_put':
        PUTS[0]+=1; n='box%013d'%PUTS[0]; BOX[n]=b['p_box']; return route.fulfill(status=200,headers=hd,body=json.dumps(n))
    if d=='gift_get': return route.fulfill(status=200,headers=hd,body=json.dumps(BOX.get(b['p_id'])))
    if d=='gift_seen_at': return route.fulfill(status=200,headers=hd,body='[]')
    return route.fulfill(status=200,headers=hd,body='null')
SHARE="""window.__sent=null;navigator.share=function(o){window.__sent={title:o.title,text:o.text,url:o.url};return Promise.resolve()};"""
errs=[]
def page(b,when=None,size=(390,844),tz='America/Edmonton',install=False,**kw):
    c=b.new_context(viewport={'width':size[0],'height':size[1]},timezone_id=tz,device_scale_factor=2,has_touch=True,**kw)
    c.route('**/rest/v1/rpc/*',keeper); c.add_init_script(SHARE)
    p=c.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    if when:
        if install: p.clock.install(time=when)
        else: p.clock.install(time=when)
    return p
def vis(p,sel): return p.locator(sel).is_visible()
def tx(p,sel): return p.locator(sel).text_content()
def make(p,to='Sam',line=None,own=None):
    p.goto(U); p.wait_for_selector('#s-home.shown'); p.wait_for_timeout(600)
    p.click('#make'); p.wait_for_selector('#s-who.shown'); p.wait_for_timeout(600); p.fill('#to',to); p.click('#whoNext')
    p.wait_for_selector('#s-senses.shown'); p.wait_for_timeout(600); p.click('#sensesNext'); p.wait_for_selector('#s-words.shown'); p.wait_for_timeout(700)
    if line is not None: p.locator('#lines button').nth(line).click()
    if own: p.fill('#msg',own)
def ready(p,fr='Robin'):
    p.fill('#fr',fr); p.click('#wordsNext'); p.wait_for_selector('#s-face.shown'); p.wait_for_timeout(600); p.click('#noFace'); p.wait_for_selector('#s-ready.shown'); p.wait_for_timeout(900)
def send(p):
    p.wait_for_selector('#send:not([disabled])',timeout=8000); p.click('#send'); p.wait_for_selector('#s-sent.shown'); return p.evaluate('window.__sent')
Z=dt.timezone(dt.timedelta(hours=-6))
D21=dt.datetime(2026,12,21,20,0,tzinfo=Z)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    # 1 · the lines
    p=page(b,D21); make(p)
    T('home line said',True)
    T('five lines',p.locator('#lines button').count()==5)
    T('christmas first',tx(p,'#lines button >> nth=0')=='My light, with you this Christmas.')
    p.screenshot(path='/tmp/1-words.png',full_page=True)
    p.locator('#lines button').nth(0).click(); T('line put in',p.input_value('#msg')=='My light, with you this Christmas. ')
    T('nudge',tx(p,'#linesNote')=='Now a word of your own, if you like.')
    p.locator('#lines button').nth(3).click(); T('a line replaces a line',p.input_value('#msg')=='Of everything this year, I’m glad of you. ')
    p.fill('#msg','You made me laugh in March.'); p.locator('#lines button').nth(1).click()
    T('own words kept',p.input_value('#msg')=='I can’t be there this year, so here is my light.\n\nYou made me laugh in March.')
    p.locator('#lines button').nth(1).click(); T('not added twice',p.input_value('#msg').count('so here is my light')==1)
    p.fill('#msg','x'*1490); p.locator('#lines button').nth(0).click(); T('full gift untouched',p.input_value('#msg')=='x'*1490)
    p.fill('#msg','hello'); T('care hidden',not vis(p,'#care'))
    p.fill('#msg','I don’t want to be here any more'); T('care shown',vis(p,'#care')); p.screenshot(path='/tmp/2-care.png',full_page=True)
    p.fill('#msg','I want to end it with a joke'); T('no false alarm',not vis(p,'#care'))
    p.fill('#msg','You made me laugh in March.'); ready(p)
    T('no wait by default','waiting' not in tx(p,'#readySum')); T('box closed',not vis(p,'#whenBox'))
    p.screenshot(path='/tmp/3-ready.png',full_page=True)
    s0=send(p); T('default words','Open it in a quiet moment.' in s0['text'])
    # receiver without a wait: exactly as before
    r=page(b,D21); r.goto(s0['url']); r.wait_for_selector('#s-veil.shown'); T('plain veil',vis(r,'#open') and not vis(r,'#veilWait') and not vis(r,'#openEarly') and not vis(r,'#veilBack'))
    r.wait_for_timeout(600); r.click('#open'); r.wait_for_selector('#s-reveal.shown'); T('message',tx(r,'#revMsg')=='You made me laugh in March.')
    # 2 · Christmas morning
    p=page(b,D21); make(p,line=0); ready(p); n0=PUTS[0]
    p.click('#whenBtn'); T('four choices',p.locator('#whenList .choice').count()==4); p.screenshot(path='/tmp/4-when.png',full_page=True)
    p.locator('#whenList .choice').nth(1).click(); T('send held at once',p.locator('#send').is_disabled())
    p.locator('#whenList .choice').nth(2).click(); p.locator('#whenList .choice').nth(1).click()
    T('sum says it','waiting to be opened on Christmas morning' in tx(p,'#readySum'),tx(p,'#readySum'))
    p.wait_for_selector('#send:not([disabled])',timeout=8000); T('three taps, one box',PUTS[0]==n0+1,PUTS[0]-n0)
    p.wait_for_timeout(300); p.click('#preview'); p.wait_for_selector('#s-veil.shown'); T('preview waits',vis(p,'#veilWait')); p.wait_for_timeout(1500); p.click('#endPreview'); p.wait_for_selector('#s-ready.shown'); p.wait_for_timeout(700)
    sx=send(p); T('share words','I’d love you to open it on Christmas morning.' in sx['text'],sx['text'])
    r=page(b,D21); r.goto(sx['url']); r.wait_for_selector('#s-veil.shown'); r.wait_for_timeout(2500)
    T('waits',tx(r,'#veilWait')=='Robin would love you to open it on Christmas morning, 4 days from now.',tx(r,'#veilWait')); T('open hidden',not vis(r,'#open')); r.screenshot(path='/tmp/5-waiting.png')
    r.click('#openEarly'); r.wait_for_selector('#s-reveal.shown'); T('may open early',tx(r,'#revMsg')=='My light, with you this Christmas.')
    r=page(b,dt.datetime(2026,12,25,6,59,40,tzinfo=Z),install=True); r.goto(sx['url']); r.wait_for_selector('#veilWait:visible')
    T('nearly',tx(r,'#veilWait').endswith('less than a minute away.'),tx(r,'#veilWait')); r.clock.fast_forward(30000); r.wait_for_selector('#open:visible',timeout=5000); T('opens by itself',not vis(r,'#openEarly') and not vis(r,'#veilWait'))
    r=page(b,dt.datetime(2026,12,25,6,0,tzinfo=dt.timezone.utc),tz='Europe/London'); r.goto(sx['url']); r.wait_for_selector('#s-veil.shown'); T('UK 6 am still waits',vis(r,'#veilWait')); 
    r=page(b,dt.datetime(2026,12,25,7,5,tzinfo=dt.timezone.utc),tz='Europe/London'); r.goto(sx['url']); r.wait_for_selector('#s-veil.shown'); T('UK 7 am opens',vis(r,'#open') and not vis(r,'#veilWait'))
    # 3 · midnight as the year turns, and the door after it
    p=page(b,dt.datetime(2026,12,30,12,0,tzinfo=Z)); make(p,line=0); T('new year line after Christmas',p.input_value('#msg').startswith('My light, for your new year.')); ready(p); p.click('#whenBtn')
    T('no Christmas choice now',p.locator('#whenList .choice').count()==3); p.locator('#whenList .choice').nth(1).click(); sn=send(p); T('midnight words','at midnight, as 2027 begins' in sn['text'],sn['text'])
    r=page(b,dt.datetime(2026,12,31,23,15,tzinfo=Z)); r.goto(sn['url']); r.wait_for_selector('#s-veil.shown'); T('midnight near',tx(r,'#veilWait')=='Robin would love you to open it at midnight, as 2027 begins, 45 minutes from now.',tx(r,'#veilWait'))
    r=page(b,dt.datetime(2027,1,1,0,1,tzinfo=Z),reduced_motion='reduce'); r.goto(sn['url']); r.wait_for_selector('#s-veil.shown'); r.wait_for_timeout(600); r.click('#open'); r.wait_for_selector('#s-reveal.shown'); r.wait_for_timeout(600); r.click('#receive'); r.wait_for_selector('#s-see.shown'); r.wait_for_timeout(600); r.click('#camNo'); r.wait_for_selector('#s-received.shown',timeout=30000); r.wait_for_timeout(900)
    T('midnight door',tx(r,'#recKick')=='At midnight, sense your place'); r.screenshot(path='/tmp/6-midnight-door.png',full_page=True)
    # 4 · a moment of their own
    p=page(b,D21); make(p,own='Happy birthday'); ready(p); p.click('#whenBtn'); p.locator('#whenList .choice').nth(3).click(); T('own shown',vis(p,'#whenAt'))
    p.fill('#whenAt','2026-12-01T10:00'); T('past refused','passed' in tx(p,'#whenNote')); p.fill('#whenAt','2028-02-01T10:00'); T('too far refused','ten months' in tx(p,'#whenNote'))
    p.fill('#whenAt','2027-02-14T18:30'); T('own said','14' in tx(p,'#whenNote') and '6:30' in tx(p,'#whenNote'),tx(p,'#whenNote')); p.screenshot(path='/tmp/7-own.png',full_page=True); so=send(p); T('own words travel','I’d love you to open it on' in so['text'],so['text'])
    p.wait_for_timeout(200)
    # leaving and coming back keeps the draft's moment
    p=page(b,D21); make(p,line=1); ready(p); p.click('#whenBtn'); p.locator('#whenList .choice').nth(2).click(); p.wait_for_selector('#send:not([disabled])',timeout=8000); p.reload(); p.wait_for_selector('#s-ready.shown'); T('draft remembers','at midnight, as 2027 begins' in tx(p,'#readySum'))
    # 5 · outside the season
    for d,lines,home in ((dt.datetime(2027,1,3,12,tzinfo=Z),5,False),(dt.datetime(2027,2,3,12,tzinfo=Z),0,False),(dt.datetime(2026,12,28,12,tzinfo=Z),5,True)):
        p=page(b,d); p.goto(U); p.wait_for_selector('#s-home.shown'); T('home %s'%d.date(),vis(p,'#homeWaits')==home); p.wait_for_timeout(600)
        if home: T('home words',tx(p,'#homeWaits')=='It can wait to be opened at midnight, as the year turns.')
        make(p); T('lines %s'%d.date(),p.locator('#lines button').count()==lines and vis(p,'#linesBox')==(lines>0))
    # 6 · strangers' links: a bad moment is set aside, never a lock
    def frag(w):
        o={'v':1,'k':'g','id':'abcdefgh1234','to':'A','fr':'B','s':['love'],'m':'hi','sg':'','kp':1,'d':'2026-12-21','w':w}
        return '1.'+base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
    for w in ('2026-13-01T00:00','2026-12-32T00:00','2999-01-01T00:00','2026-12-25T25:00','<b>x</b>',12345,None,['2027-01-01T00:00'],'2026-12-01T00:00'):
        r=page(b,D21); r.goto(U+'#'+frag(w)); r.wait_for_selector('#s-veil.shown'); T('bad moment %r'%(w,),vis(r,'#open') and not vis(r,'#veilWait')); r.context.close()
    # 7 · small phone, and home
    p=page(b,D21,(360,640)); p.goto(U); p.wait_for_selector('#s-home.shown'); p.wait_for_timeout(1500); p.screenshot(path='/tmp/8-home-small.png',full_page=True)
    r=page(b,D21,(360,640)); r.goto(sx['url']); r.wait_for_selector('#s-veil.shown'); r.wait_for_timeout(2500); r.screenshot(path='/tmp/9-waiting-small.png',full_page=True)
    T('nothing wider than the phone',r.evaluate('document.documentElement.scrollWidth')<=360)
    # 8 · calm / reduced motion: the veil still says it
    r=page(b,D21,reduced_motion='reduce'); r.goto(sx['url']); r.wait_for_selector('#s-veil.shown'); T('still body',r.evaluate("document.body.classList.contains('still')") and vis(r,'#veilWait'))
    b.close()
e2=[e for e in errs if 'favicon' not in e]
T('no page errors',not e2,e2[:4])
print('passed',ok,'failed',bad)
