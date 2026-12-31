# Build 295 · THE MENU on the map: one door to every room. The real page, a pretend map. The founder, 31 December 2026: "it shows that 13
# rooms made for people have no door on the living map, so hardly anyone can find them." It must be easy to touch, cover nothing, and step
# aside for everything that is a person's own moment.
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); n = bad = 0
def ok(what, c, more=''):
    global n, bad; n += 1; bad += (not c); print(('  ok   ' if c else '  FAIL ') + what + ('' if c else '  → ' + str(more)[:600]))
ME = "()=>{const e=document.getElementById('as-menu'),r=e.getBoundingClientRect(),s=getComputedStyle(e),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {on:s.display!=='none'&&s.visibility==='visible'&&+s.opacity>.95,touch:t===e,l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height,size:parseFloat(s.fontSize)};}"
# everything a person could touch or read that rests in the same corner
NEAR = """()=>{const m=document.getElementById('as-menu').getBoundingClientRect(),out=[];
 for(const e of document.querySelectorAll('button,a,input,[role=button],#build-stamp,#mv-orb,#pmsg.show,#aw-card,#undo-pill,#wbal,#wev-livenote,#place-mini,.mapboxgl-ctrl-group')){if(e.id==='as-menu'||e.closest('#as-menu'))continue;const s=getComputedStyle(e),r=e.getBoundingClientRect();
  if(!r.width||!r.height||s.visibility!=='visible'||s.display==='none')continue;let o=1,p=e;while(p&&p.nodeType===1){o*=+getComputedStyle(p).opacity;p=p.parentElement;}if(o<.05)continue;
  if(r.left<m.right+3&&m.left<r.right+3&&r.top<m.bottom+3&&m.top<r.bottom+3)out.push((e.id||e.className||e.tagName)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));}return out;}"""
# the map's own + and − come with the real map only, so the test draws them where the real map does, with its own numbers (Mapbox GL's stylesheet)
CTRL = """()=>{const c=document.createElement('div');c.className='mapboxgl-ctrl-bottom-left';c.style.cssText='position:absolute;left:0;bottom:0;pointer-events:none';c.innerHTML='<div class="mapboxgl-ctrl mapboxgl-ctrl-group" style="margin-left:10px;clear:both;float:left;background:#fff;pointer-events:auto"><button style="width:29px;height:29px;display:block">+</button><button style="width:29px;height:29px;display:block">−</button></div><div class="mapboxgl-ctrl" style="margin:0 0 -4px -4px;clear:both;float:left;width:88px;height:23px;background:rgba(255,255,255,.4)" id="logo"></div>';document.getElementById('map').appendChild(c);}"""
def lit(W, want=True):
    for _ in range(40):
        if W.js(ME)['on'] == want: return True
        W.page.wait_for_timeout(100)
    return False
ONLY = [int(x) for x in sys.argv[1:]]
for w, h, mob in ((390, 844, True), (360, 640, True), (320, 568, True), (768, 1024, False), (1280, 800, False)):
    if ONLY and w not in ONLY: continue
    print('%d wide' % w); W = Walk(ROOT, w, h, mobile=mob); W.open(wait=2500); W.js(CTRL); W.page.wait_for_timeout(300); tap = W.page.tap if mob else W.page.click
    m = W.js(ME); ok('the menu is there, and a touch reaches it', m['on'] and m['touch'], m); ok('large enough to touch and to read', m['w'] >= 60 and m['h'] >= 48 and m['size'] >= 16, m); ok('all of it is on the screen', m['l'] >= 0 and m['b'] <= h and m['r'] <= w, m)
    ok('it covers nothing, and nothing covers it', not W.js(NEAR), W.js(NEAR)); ok('and every scale of the map can be touched, World too', W.js("()=>[...document.querySelectorAll('#tabs .tab')].filter(e=>e.offsetParent).every(e=>{const r=e.getBoundingClientRect();return [.2,.5,.8].every(k=>{const t=document.elementFromPoint(r.left+r.width*k,r.top+r.height/2);return t&&e.contains(t);});})")) if w > 700 else None; ok('the makers of the map can still be read', W.js("()=>{const a=document.getElementById('as-menu').getBoundingClientRect(),b=document.getElementById('logo').getBoundingClientRect();return a.bottom<=b.top+1||a.left>=b.right;}")); W.shot('menu-%d' % w)
    for what, on, off in (('a held light', "document.body.classList.add('as-held')", "document.body.classList.remove('as-held')"), ('a light’s own card', "document.body.classList.add('as-card-open')", "document.body.classList.remove('as-card-open')"), ('My Aura', "document.getElementById('myaura-page').classList.add('show')", "document.getElementById('myaura-page').classList.remove('show')"), ('the first arrival', "document.body.classList.add('seeking')", "document.body.classList.remove('seeking')")):
        W.js('()=>{' + on + '}'); a = lit(W, False); W.js('()=>{' + off + '}'); ok(f'it steps aside for {what}, and comes back', a and lit(W, True))
    if W.page.is_visible('#livefeed-btn'):          # on a wide screen the feed has a place of its own
        tap('#livefeed-btn'); ok('it steps aside for the live feed', lit(W, False)); W.js("()=>{const p=document.getElementById('livefeed-page');if(p)p.classList.remove('show');}"); ok('and comes back', lit(W, True))
    if mob:
        tap('#mobile-offer'); W.page.wait_for_timeout(1500); ok('while a sense is being offered, it is out of the way', not W.js(ME)['on'], W.js(ME)); W.shot('menu-%d-offer' % w)
    W.close(); W = Walk(ROOT, w, h, mobile=mob); W.open(wait=2500); W.js(CTRL); tap = W.page.tap if mob else W.page.click
    for t in W.page.query_selector_all('#tabs .tab'):
        if (t.text_content() or '').strip().startswith('World') and t.is_visible(): (t.tap if mob else t.click)(); break
    W.page.wait_for_timeout(5000); m = W.js(ME); ok('looking at the whole world, it covers nothing', m['on'] and m['touch'] and not W.js(NEAR), [m, W.js(NEAR)]); W.shot('menu-%d-world' % w)
    tap('#as-menu'); W.page.wait_for_timeout(1500); ok('one touch, and everything is there', W.page.url.endswith('/everything') and W.page.inner_text('h1') == 'What brought you here?', W.page.url); W.page.go_back(); W.page.wait_for_timeout(2500); ok('and back again to the map', 'index-mapbox' in W.page.url); ok('nothing went wrong', not W.errors, W.errors[:3]); W.close()
print(f'\n{bad} of {n} FAILED' if bad else f'\nall {n} held'); sys.exit(1 if bad else 0)
