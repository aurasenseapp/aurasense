"""The real pages, a pretend map, and a real practice copy of the keeper (a local Postgres holding the same rules).
   The keeper's own files are private: AURASENSE_KEEPER is the folder that holds keeper.py, fixture.sql and the paste."""
import io, json, os, re, sys, urllib.parse
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0,os.environ.get('AURASENSE_KEEPER','/home/claude/work')); import keeper as K
FAKEMAP=io.open(os.path.join(ROOT,'tests','map','fakemap.js'),encoding='utf-8').read()
_a="this._el.className='mapboxgl-popup';"; _b="Popup.prototype.setHTML=function(h){this._el.innerHTML=h;return this;};"; assert FAKEMAP.count(_a)==1 and FAKEMAP.count(_b)==1
FAKEMAP=FAKEMAP.replace(_a,"this._el.className='mapboxgl-popup aura-popup';this._el.style.cssText='position:absolute';").replace(_b,"Popup.prototype.setHTML=function(h){this._el.innerHTML='<div class=\"mapboxgl-popup-content\"><button class=\"mapboxgl-popup-close-button\">\u00d7</button>'+h+'</div>';return this;};")
BASE='https://www.aurasense.app/'
FAKESB=r"""(function(){function B(t){this.q={t:t,cols:'*',where:[]};}
B.prototype={select:function(c,o){this.q.cols=c||'*';if(this.q.op==='insert')this.q.ret=c;else this.q.op='select';if(o&&o.count)this.q.count=1;return this;},insert:function(r){this.q.op='insert';this.q.rows=Array.isArray(r)?r:[r];return this;},
upsert:function(){this.q.op='none';return this;},eq:function(a,b){this.q.where.push([a,b]);return this;},order:function(c,o){this.q.order=[c,!!(o&&o.ascending)];return this;},limit:function(n){this.q.limit=n;return this;},maybeSingle:function(){return this;},
then:function(a,b){return window.__db(JSON.stringify(this.q)).then(JSON.parse).then(a,b);}};
window.supabase={createClient:function(){return {from:function(t){return new B(t);},rpc:function(f,a){return window.__rpc(f,JSON.stringify(a||{})).then(JSON.parse);},
auth:{getSession:function(){return Promise.resolve({data:{session:null}});},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}};}}};}};})();"""
def db(q,ip='1.1.1.1'):
    q=json.loads(q); t=re.sub(r'[^a-z_]','',q['t'])
    try:
        if q.get('op')=='none': return {'data':None,'error':None}
        if q.get('op')=='insert':
            out=[]
            for r in q['rows']:
                c=list(r); v=K.asanon(f"insert into public.{t} ({','.join(c)}) values ({','.join(K.lit(r[x]) for x in c)}) returning id" if q.get('ret') else f"insert into public.{t} ({','.join(c)}) values ({','.join(K.lit(r[x]) for x in c)})",ip)
                if q.get('ret'): out.append({'id':v})
            return {'data':out,'error':None}
        cols=','.join(re.sub(r'[^a-z_*]','',c) for c in q['cols'].split(',')); w=' where '+' and '.join(f"{re.sub('[^a-z_]','',a)}={K.lit(b)}" for a,b in q['where']) if q['where'] else ''
        o=f" order by {re.sub('[^a-z_]','',q['order'][0])} {'asc' if q['order'][1] else 'desc'}" if q.get('order') else ''
        v=K.asanon(f"select coalesce(jsonb_agg(to_jsonb(x)),'[]') from (select {cols} from public.{t}{w}{o} limit {int(q.get('limit') or 1000)}) x",ip); d=json.loads(v or '[]')
        return {'data':d,'error':None,'count':len(d)}
    except RuntimeError as e: return {'data':None,'error':{'message':str(e)[:200]}}
def frpc(f,a,ip='1.1.1.1'):
    s,j=K.rpc(f,json.loads(a),ip); return {'data':j if s==200 else None,'error':None if s==200 else j}
def global_pw():
    global PW
    if PW is None: PW=sync_playwright().start()
PW=None   # one browser driver for as many stages as a test needs
class Stage:
    def __init__(self,w=390,h=844,mobile=True,ip='1.1.1.1',init='',reduced=False,ua=None):
        self.ip=ip; self.calls=[]; self.fail=None; global_pw(); self.br=PW.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu'])
        self.ctx=self.br.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if mobile else 1,is_mobile=mobile,has_touch=mobile,reduced_motion='reduce' if reduced else 'no-preference',**({'user_agent':ua} if ua else {}),locale='en-CA',timezone_id='America/Edmonton')
        self.ctx.route('**/*',self.route); self.ctx.expose_function('__db',lambda q:json.dumps(db(q,self.ip))); self.ctx.expose_function('__rpc',lambda f,a:json.dumps(frpc(f,a,self.ip)))
        if init: self.ctx.add_init_script(init)
        self.errors=[]; self.page=self.new()
    def new(self):
        p=self.ctx.new_page(); p.on('pageerror',lambda e:self.errors.append('PAGEERROR '+str(e)[:300])); p.on('console',lambda m:self.errors.append('CONSOLE '+m.text[:300]) if m.type=='error' and 'Failed to load resource' not in m.text else None); return p
    def route(self,route):
        u=route.request.url
        if u.startswith(BASE):
            p=urllib.parse.urlparse(u).path.lstrip('/'); p={'':'index.html','m':'index-mapbox.html','tell-us':'tell-us.html','desk':'desk.html','keep':'keep.html','gift':'gift.html','moltbook':'moltbook.html','terms':'terms.html','privacy':'privacy.html','about':'about.html'}.get(p,p); fp=os.path.join(ROOT,p)
            if not os.path.isfile(fp) and os.path.isfile(fp+'.html'): p+='.html'; fp+='.html'      # as Cloudflare does (Build 276)
            if not os.path.isfile(fp): return route.fulfill(status=404,body='')
            b=io.open(fp,'rb').read(); x=p.rsplit('.',1)[-1]
            if p=='index-mapbox.html':
                s=b.decode('utf-8'); a='window.asHeldOn=function(){return on;};'; assert s.count(a)==1
                a2='async function gateTakeBack(id){\n'; assert s.count(a2)==1
                b=s.replace(a2,"window.__E=function(c){return eval(c);};\nwindow.__T={pts:function(){return auraPoints.map(function(p){return {id:p.id||null,gateId:p.gateId||null,text:p.text,sense:p.sense,lat:p.lat,lng:p.lng};});},card:function(i){var p=auraPoints[i];showSharedPopup(p.lat,p.lng,p.sense,p.text,'Test Street');},feed:function(){openLiveFeed();},place:function(i){var p=auraPoints[i];openPlaceAura(p.lat,p.lng,'Test Street');},ev:function(id){wevOpenPanel(WORLD_EVENTS.findIndex(function(e){return e._db===id;}));},evs:function(){return WORLD_EVENTS.filter(function(e){return e._db;}).length;},mem:function(){return JSON.parse(JSON.stringify({prof:myProfile,syncs:mySyncs,given:myGiven,soul:questState.done,ops:opState,stories:lsAll(),well:window.wellNotes,mirror:window.mirrorNotes,mine:myOfferings.length}));},put:function(o){if(o.prof)Object.assign(myProfile,o.prof);if(o.syncs)mySyncs.push.apply(mySyncs,o.syncs);if(o.given)myGiven.push.apply(myGiven,o.given);if(o.soul)Object.assign(questState.done,o.soul);if(o.ops)Object.assign(opState,o.ops);},user:function(u){hereUser(u);},down:function(){hereDown();},locked:function(k){return mjLocked(k);},life:function(){openLifeStory();}};\nwindow.__D={pts:function(){return auraPoints.map(function(p){var d=new Date(p.born);return {text:p.text,mine:!!p._mine,day:!!p.day,born:p.born,midnight:new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),words:asDayWords(p.born,p.sense),shape:fieldShape(asShapeSeed(p)).slice(0,4).map(function(q){return q.w.toFixed(3);}).join()};});},feed:function(){openLiveFeed();},label:function(a,b){dropSearchMarker([b,a],'Test Street');return lastSearchLabel.textContent;},events:function(){return WORLD_EVENTS.filter(function(e){return e._db;}).length;}};\n"+a2,1).encode('utf-8')
            return route.fulfill(status=200,body=b,headers={'content-type':{'html':'text/html','js':'application/javascript','css':'text/css','json':'application/json','jpg':'image/jpeg','png':'image/png','webmanifest':'application/json'}.get(x,'text/plain')+('; charset=utf-8' if x in ('html','js','css','json','txt') else '')})
        m=re.match(r'https://[a-z0-9]+\.supabase\.co/rest/v1/rpc/([a-z_]+)',u)
        if m:
            cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'}
            if route.request.method=='OPTIONS': return route.fulfill(status=204,headers=cors)
            if self.fail=='away': return route.abort()
            if self.fail=='closed': return route.fulfill(status=404,headers=cors,body='{"code":"PGRST202"}')
            a=json.loads(route.request.post_data or '{}'); self.calls.append((m.group(1),a)); s,j=K.rpc(m.group(1),a,self.ip); return route.fulfill(status=s,headers=cors,body=json.dumps(j))
        if 'mapbox-gl' in u and u.endswith('.js'): return route.fulfill(status=200,body=FAKEMAP,headers={'content-type':'application/javascript'})
        if 'supabase' in u and 'js' in u: return route.fulfill(status=200,body=FAKESB,headers={'content-type':'application/javascript'})
        if u.endswith('.css') or 'fonts.g' in u: return route.fulfill(status=200,body='',headers={'content-type':'text/css'})
        if 'api.mapbox.com' in u: return route.fulfill(status=200,body='{"features":[]}',headers={'content-type':'application/json'})
        return route.abort()
    def shot(self,n,page=None,full=False): d=os.environ.get('SHOTS','/tmp/shots'); os.makedirs(d,exist_ok=True); p=os.path.join(d,n+'.png'); (page or self.page).screenshot(path=p,full_page=full); return p
    def close(self):
        try: self.br.close()
        except Exception: pass
SEEN="try{localStorage.setItem('as_seeking_seen','1');localStorage.setItem('as_landing_done','1');localStorage.setItem('as_gl_seen','1');localStorage.setItem('aurasense_sid','s-mine-mine-mine');}catch(e){}"
