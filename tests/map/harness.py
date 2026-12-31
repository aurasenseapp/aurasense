"""Serves the real page (never a changed copy) with a pretend map and a pretend address service."""
import io, json, os, re, urllib.parse
from playwright.sync_api import sync_playwright
FAKEMAP=io.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fakemap.js'),encoding='utf-8').read()
BASE='http://www.aurasense.app/'
def router(root):
    def r(route):
        url=route.request.url.replace('https://www.aurasense.app/',BASE)      # a link followed from the page: Chrome asks for the secure address first (Build 295)
        if url.startswith(BASE):
            p=urllib.parse.urlparse(url).path.lstrip('/') or 'index-mapbox.html'
            if p=='gate-config.js': return route.fulfill(status=200,body='/* no gate in tests */',headers={'content-type':'application/javascript'})
            fp=os.path.join(root,p)
            if not os.path.isfile(fp) and os.path.isfile(fp+'.html'): fp+='.html'; p+='.html'      # as Cloudflare does (Build 276)
            if os.path.isfile(fp):
                b=io.open(fp,'rb').read()
                if p=='index-mapbox.html':
                    s=b.decode('utf-8'); a='window.asHeldOn=function(){return on;};'
                    assert s.count(a)==1
                    # test-only window into the page, added in flight, never in the file
                    b=s.replace(a,a+"window.__H={start:function(sid,text){var ap={lat:51.19,lng:-114.47,sense:sid,text:text||'',born:Date.now()};myOfferings.unshift({sense:sid,label:lab(sid),lat:ap.lat,lng:ap.lng,born:ap.born});return window.asHeld(ap,sid,text||'');},st:function(){return st;},gift:function(){return GIFT;},ids:function(){return SENSES.map(function(x){return x.id;});},gifts:function(){return GIFTS;},tender:function(x){return asTender(x);}};").encode('utf-8')
                ct={'html':'text/html','js':'application/javascript','css':'text/css','json':'application/json','jpg':'image/jpeg','png':'image/png'}.get(p.rsplit('.',1)[-1],'text/plain')
                return route.fulfill(status=200,body=b,headers={'content-type':ct+('; charset=utf-8' if ct.startswith(('text','application')) else '')})
            return route.fulfill(status=404,body='')
        if 'mapbox-gl' in url and url.endswith('.js'): return route.fulfill(status=200,body=FAKEMAP,headers={'content-type':'application/javascript'})
        if url.endswith('.css') or 'fonts.g' in url: return route.fulfill(status=200,body='',headers={'content-type':'text/css'})
        if 'api.mapbox.com' in url: return route.fulfill(status=200,body='{"features":[]}',headers={'content-type':'application/json'})
        if 'supabase' in url: return route.fulfill(status=200,body='/* no gate */',headers={'content-type':'application/javascript'})
        return route.abort()
    return r
INIT="try{localStorage.setItem('as_seeking_seen','1');localStorage.setItem('as_landing_done','1');localStorage.setItem('as_gl_seen','1');}catch(e){}"
class Walk:
    def __init__(self,root,w=390,h=844,mobile=True,reduced=False,init=INIT,store=None):
        self.pw=sync_playwright().start(); X='/usr/bin/google-chrome'; self.br=self.pw.chromium.launch(args=['--disable-gpu','--no-sandbox'],**({'executable_path':X} if os.path.exists(X) else {}))
        self.ctx=self.br.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if mobile else 1,is_mobile=mobile,has_touch=mobile,reduced_motion='reduce' if reduced else 'no-preference')
        self.ctx.route('**/*',router(root)); self.ctx.add_init_script(init); self.page=self.ctx.new_page(); self.errors=[]
        self.page.on('pageerror',lambda e:self.errors.append('PAGEERROR '+str(e)[:300]))
    def open(self,q='?map=1',wait=3000): self.page.goto(BASE+'index-mapbox.html'+q,wait_until='commit',timeout=90000); self.page.wait_for_function('!!window.__H',timeout=90000); self.page.wait_for_timeout(wait); return self.page
    def js(self,c,a=None): return self.page.evaluate(c,a) if a is not None else self.page.evaluate(c)
    def shot(self,n): d=os.environ.get('SHOTS') or '/tmp'; os.makedirs(d,exist_ok=True); p=os.path.join(d,n+'.png'); self.page.screenshot(path=p); return p
    def close(self):
        try: self.br.close(); self.pw.stop()
        except Exception: pass
