# Build 260 · A light returned: tests from both sides, against a real copy of the keeper (Postgres)
import http.server, threading, functools, json, subprocess, datetime as dt, sys, os
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); D='/tmp/pg260'; SH='/tmp/'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def translate_path(self,p):
        p=p.split('?')[0].split('#')[0]; p={'/gift':'/gift.html','/m':'/about.html'}.get(p,p); return super().translate_path(p)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8260),functools.partial(H,directory=ROOT)); threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8260/gift'; ok=bad=0; errs=[]
def T(n,c,x=''):
    global ok,bad
    if c: ok+=1
    else: bad+=1; print('FAIL',n,x)
def pg(sql,role='anon'):
    r=subprocess.run(['psql','-h',D,'-p','5460','-U','postgres','-q','-t','-A','-v','ON_ERROR_STOP=1'],input="set test.fp='t%d'; set role %s; %s"%(os.getpid()+PUT[0]//20,role,sql),capture_output=True,text=True)
    return r.stdout.strip() if r.returncode==0 else None
PUT=[0]; CALLS=[]
def lit(v): return 'null' if v is None else "'"+str(v).replace("'","''")+"'"
def arr(a): return "array["+",".join(lit(x) for x in a)+"]::text[]"
MODE={'back':'ok'}
def keeper(route):
    r=route.request; d=r.url.rsplit('/',1)[1]; h={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'}
    if r.method=='OPTIONS': return route.fulfill(status=204,headers=h)
    b=json.loads(r.post_data or '{}'); CALLS.append(d); PUT[0]+=1
    if d.startswith('gift_back') and MODE['back']=='missing': return route.fulfill(status=404,headers=h,body='{"code":"PGRST202"}')
    if d=='gift_back_put' and MODE['back']=='down': return route.abort()
    q={'gift_put':lambda:"select to_json(gift_put(%s))"%lit(b['p_box']),'gift_get':lambda:"select coalesce(to_json(gift_get(%s)),'null')"%lit(b['p_id']),
       'gift_back_put':lambda:"select to_json(gift_back_put(%s,%s))"%(lit(b['p_gift']),lit(b['p_box'])),
       'gift_back_list':lambda:"select coalesce(json_agg(t),'[]') from gift_back_list(%s) t"%arr(b['p_gifts']),
       'gift_back_get':lambda:"select coalesce(to_json(gift_back_get(%s::uuid)),'null')"%lit(b['p_back'])}.get(d)
    if d=='gift_seen_at': return route.fulfill(status=200,headers=h,body='[]')
    if not q: return route.fulfill(status=200,headers=h,body='null')
    o=pg(q()); return route.fulfill(status=200 if o is not None else 400,headers=h,body=o if o is not None else '{}')
SHARE="window.__n=0;window.__sent=null;navigator.share=function(o){window.__n++;window.__sent={title:o.title,text:o.text,url:o.url};return Promise.resolve()};"
Z=dt.timezone(dt.timedelta(hours=-6)); NOW=dt.datetime(2026,12,22,10,0,tzinfo=Z)
def ctx(b,size=(390,844),**kw):
    c=b.new_context(viewport={'width':size[0],'height':size[1]},timezone_id='America/Edmonton',device_scale_factor=2,has_touch=True,**kw)
    c.route('**/rest/v1/rpc/*',keeper); c.add_init_script(SHARE); return c
def page(c,when=NOW):
    p=c.new_page(); p.on('pageerror',lambda e:errs.append(str(e))); p.clock.install(time=when); return p
vis=lambda p,s:p.locator(s).is_visible(); tx=lambda p,s:p.locator(s).text_content()
def give(p,to='Sam',fr='Robin',photo=False):
    p.goto(U); p.wait_for_selector('#s-home.shown'); p.wait_for_timeout(600); p.click('#make'); p.wait_for_selector('#s-who.shown'); p.wait_for_timeout(600); p.fill('#to',to); p.click('#whoNext')
    p.wait_for_selector('#s-senses.shown'); p.wait_for_timeout(600); p.click('#sensesNext'); p.wait_for_selector('#s-words.shown'); p.wait_for_timeout(600); p.fill('#msg','Hello'); p.fill('#fr',fr); p.click('#wordsNext')
    p.wait_for_selector('#s-face.shown'); p.wait_for_timeout(600); p.click('#noFace'); p.wait_for_selector('#s-ready.shown'); p.wait_for_timeout(700); p.wait_for_selector('#send:not([disabled])',timeout=9000); p.click('#send'); p.wait_for_selector('#s-sent.shown'); return p.evaluate('window.__sent')
def receive(p,url,still=True):
    p.goto(url); p.wait_for_selector('#s-veil.shown',timeout=9000); p.wait_for_timeout(600); p.click('#open'); p.wait_for_selector('#s-reveal.shown'); p.wait_for_timeout(600); p.click('#receive'); p.wait_for_selector('#s-see.shown'); p.wait_for_timeout(600); p.click('#camNo'); p.wait_for_selector('#s-received.shown',timeout=40000); p.wait_for_timeout(700); p.click('#sendBack'); p.wait_for_selector('#s-answer.shown'); p.wait_for_timeout(900)
RM={'reduced_motion':'reduce'}
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    G=ctx(b); g=page(G); s=give(g); g.wait_for_timeout(600)
    T('giver told where to look','it will be waiting for you on this page' in tx(g,'#sentLine'),tx(g,'#sentLine')); T('no tell button for a giver',not vis(g,'#sentTell'))
    kept=json.loads(g.evaluate("localStorage.getItem('as_gifts')")); T('the opening key stays on the phone',len(kept[0]['bk'])>150); T('the key is not in the link',kept[0]['bk'][:40] not in s['url'])
    R=ctx(b,**RM); r=page(R); receive(r,s['url'])
    T('says it lands',tx(r,'#aNext')=='One tap, and it lands with Robin by itself.',tx(r,'#aNext')); r.locator('#grid2 .sense').nth(4).click(); r.fill('#amsg','It made my whole day.'); r.screenshot(path=SH+'260-answer.png',full_page=True); r.fill('#amsg','It made my whole day. <b>x</b>')
    n0=PUT[0]; CALLS.clear(); r.wait_for_timeout(1200); T('nothing made ready needlessly','gift_put' not in CALLS)
    r.click('#asend'); r.wait_for_selector('#s-sent.shown',timeout=9000); T('landed, one tap',tx(r,'#sentTitle')=='It has landed.'); T('no share sheet',r.evaluate('window.__n')==0); T('where',tx(r,'#sentLine')=='Your light is waiting on Robin’s gift page.'); r.wait_for_timeout(800); r.screenshot(path=SH+'260-landed.png',full_page=True)
    T('tell offered',tx(r,'#sentTell')=='Tell Robin it’s there'); r.click('#sentTell'); r.wait_for_timeout(300); t=r.evaluate('window.__sent'); T('the message carries the light itself',t['url'].startswith(U+'#2.') and 'my light has come back to you' in t['text'],t); T('told once',not vis(r,'#sentTell'))
    # the giver comes back
    g=page(G,NOW+dt.timedelta(days=3)); g.goto(U); g.wait_for_selector('#homeBack:visible',timeout=9000); T('met first',tx(g,'#homeBack').startswith('A light has come back from Sam'),tx(g,'#homeBack')); T('make steps back','second' in g.get_attribute('#make','class')); g.wait_for_timeout(900); g.screenshot(path=SH+'260-home.png',full_page=True)
    T('in the list too','New: this light came back to you' in tx(g,'#keptList')); g.click('#homeBack'); g.wait_for_selector('#s-veil.shown'); T('from Sam',tx(g,'#veilFor')=='From Sam'); g.wait_for_timeout(600); g.click('#open'); g.wait_for_selector('#s-reveal.shown'); T('their words, as words',tx(g,'#revMsg')=='It made my whole day. <b>x</b>' and g.locator('#revMsg b').count()==0)
    g=page(G,NOW+dt.timedelta(days=4)); g.goto(U); g.wait_for_selector('#homeBack:visible',timeout=5000); CALLS.clear(); g.wait_for_timeout(1500); T('collected once only','gift_back_get' not in CALLS,CALLS); T('one in the list',tx(g,'#keptList').count('An answer from Sam')==1)
    # after it is received it is no longer new; the message's copy is the same light, not a second one
    g.goto(t['url']); g.wait_for_selector('#s-veil.shown',timeout=9000); g.wait_for_timeout(600); g.click('#open'); g.wait_for_selector('#s-reveal.shown'); g.wait_for_timeout(600); g.click('#receive'); g.wait_for_selector('#s-see.shown'); g.wait_for_timeout(600); g.click('#camNo'); g.wait_for_selector('#s-received.shown',timeout=60000); g.goto('about:blank'); g.goto(U); g.wait_for_selector('#s-home.shown'); g.wait_for_timeout(1200); T('no longer new',not vis(g,'#homeBack')); T('still one',tx(g,'#keptList').count('An answer from Sam')==1); T('make is first again','primary' in g.get_attribute('#make','class'))
    # someone the gift was passed on to cannot read what came back
    X=ctx(b,**RM); x=page(X); x.goto(s['url']); x.wait_for_selector('#s-veil.shown',timeout=9000); x.goto('about:blank'); x.goto(U); x.wait_for_selector('#s-home.shown'); x.wait_for_timeout(1200); T('a passed-on gift shows no answer',not vis(x,'#homeBack'))
    # with the fake camera's picture
    P=ctx(b,**RM); p=page(P); p.goto(s['url']); p.wait_for_selector('#s-veil.shown',timeout=9000); p.wait_for_timeout(600); p.click('#open'); p.wait_for_selector('#s-reveal.shown'); p.wait_for_timeout(600); p.click('#receive'); p.wait_for_selector('#s-see.shown'); p.wait_for_timeout(600); p.click('#camYes'); p.wait_for_selector('#s-received.shown',timeout=60000); p.wait_for_timeout(700); p.click('#sendBack'); p.wait_for_selector('#s-answer.shown'); p.wait_for_timeout(900); p.locator('#grid2 .sense').first.click(); p.fill('#aname','Ana')
    if vis(p,'#aPic'): p.click('#aPic')
    p.click('#asend'); p.wait_for_selector('#s-sent.shown',timeout=9000); T('picture lands too',tx(p,'#sentTitle')=='It has landed.')
    g=page(G,NOW+dt.timedelta(days=5)); g.goto(U); g.wait_for_selector('#homeBack:visible',timeout=9000); T('second light from Ana','Ana' in tx(g,'#homeBack')); L=[y for y in json.loads(g.evaluate("localStorage.getItem('as_gifts')")) if y.get('fresh')]; T('with its picture',L and L[-1]['link'].count('.')==2)
    # the keeper has not learned the doors yet: exactly as before
    MODE['back']='missing'; G2=ctx(b); g=page(G2); s2=give(g); g.wait_for_timeout(500); T('nothing promised','waiting for you' not in tx(g,'#sentLine')); R2=ctx(b,**RM); r=page(R2); receive(r,s2['url']); T('old words','Your phone will then ask' in tx(r,'#aNext')); r.locator('#grid2 .sense').first.click(); r.wait_for_timeout(900); r.click('#asend'); r.wait_for_selector('#s-sent.shown',timeout=9000); T('old way still sends',r.evaluate('window.__n')==1 and tx(r,'#sentTitle')=='Sent.'); T('no tell',not vis(r,'#sentTell'))
    # the keeper goes away in the very moment of sending
    MODE['back']='down'; R3=ctx(b,**RM); r=page(R3); receive(r,s['url']); r.locator('#grid2 .sense').first.click(); r.click('#asend'); r.wait_for_selector('#aStatus:has-text("could not land")',timeout=9000); r.wait_for_timeout(2500); T('and the words stay','could not land' in tx(r,'#aStatus'),tx(r,'#aStatus')); T('said plainly','Your phone will then ask' in tx(r,'#aNext')); r.wait_for_timeout(900); r.click('#asend'); r.wait_for_selector('#s-sent.shown',timeout=9000); T('falls back to a message',r.evaluate('window.__n')==1)
    # a gift made before today has no return address
    MODE['back']='ok'; R4=ctx(b,**RM); r=page(R4); 
    old=r.evaluate; 
    import base64
    o={'v':1,'k':'g','id':'oldgift12345','to':'Sam','fr':'Robin','s':['love'],'m':'hi','sg':'','kp':1,'d':'2026-12-01'}
    receive(r,U+'#1.'+base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')); T('older gifts as before','Your phone will then ask' in tx(r,'#aNext'))
    # rubbish left beside the gift is set aside quietly
    name=kept[0]['lk']; pg("select gift_back_put(%s,repeat('A',300))"%lit(name)); g=page(G,NOW+dt.timedelta(days=6)); g.goto(U); g.wait_for_selector('#s-home.shown'); g.wait_for_timeout(1800); T('rubbish not shown',tx(g,'#keptList').count('An answer from')==2,tx(g,'#keptList')); CALLS.clear(); g.reload(); g.wait_for_selector('#s-home.shown'); g.wait_for_timeout(1500); T('and not asked for again','gift_back_get' not in CALLS)
    # a draft keeps its keys through a reload; preview sends nothing
    c=ctx(b,(360,640)); p=page(c); p.goto(U); p.wait_for_selector('#s-home.shown'); p.wait_for_timeout(600); p.click('#make'); p.wait_for_selector('#s-who.shown'); p.wait_for_timeout(700); k1=json.loads(p.evaluate("sessionStorage.getItem('as_gift_draft')"))['pk']; p.reload(); p.wait_for_selector('#s-who.shown'); p.wait_for_timeout(500); T('draft keeps its address',len(k1)==87 and json.loads(p.evaluate("sessionStorage.getItem('as_gift_draft')"))['pk']==k1)
    b.close()
e=[x for x in errs]; T('no page errors',not e,e[:3]); print('passed',ok,'failed',bad)
