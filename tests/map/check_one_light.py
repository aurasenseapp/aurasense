# Build 299 · A first light, opened in My Aura, has all that many lights have: its motion, its symbol, and its moment up close. Until then it
# opened to nothing, and everyone begins with one. The real page and a pretend map, with motion and without.
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import harness, check_street_names as S
from check_street_names import HERE, ROWS, pick, send, tap
n = bad = 0
def ok(what, good, more=''):
    global n, bad; n += 1; bad += (not good); print(('  ok   ' if good else '  FAIL ') + what + ('' if good else '  → ' + str(more)[:500]))
real = S.Walk
def phone(calm): S.Walk = lambda *a, **k: real(*a, **dict(k, reduced=calm)); W = S.phone('newcomer', 390, 797, True, named=('Main Street', 'address')); S.Walk = real; W.js("()=>{window.AS_HELD=false;return 1;}"); return W
# every symbol drawn into the aura's picture, and how large, since the last time of asking
WATCH = "()=>{const p=CanvasRenderingContext2D.prototype,d=p.drawImage;window.__sym=[];p.drawImage=function(im){if(im&&im.src&&String(im.src).indexOf('data:image/svg')===0&&arguments.length===5)window.__sym.push(Math.round(arguments[3]));return d.apply(this,arguments);};return 1;}"
drawn = lambda W: W.js("()=>{const a=window.__sym;window.__sym=[];return a.length?[Math.min.apply(0,a),Math.max.apply(0,a),a.length]:[0,0,0];}")
words = lambda W: W.js("()=>{const e=document.getElementById('ma-cloud-words');return getComputedStyle(e).opacity>.05?e.innerText.replace(/\\s+/g,' '):'';}")
def until(W, good, secs=14):                            # a slow computer draws slowly: wait for what should come, not for a clock
    a = drawn(W)
    for _ in range(int(secs / .25)):
        W.page.wait_for_timeout(250); a = drawn(W)
        if good(a): return a
    return a
for calm in (False, True):
    print('One light' + (', where motion is kept still' if calm else '')); ROWS.clear(); W = phone(calm); J = W.js; tap(W, HERE); pick(W, 'relief'); send(W, 'The wind has dropped.'); J(WATCH); J("()=>{openMyAuraPage();return 1;}"); W.page.wait_for_timeout(3200)
    ok('one light is in the aura', J("()=>maLayers.map(x=>x.sid).join()") == 'relief', J("()=>maLayers.map(x=>x.sid)")); drawn(W); W.page.locator('#ma-cloud-through').click(); W.page.wait_for_timeout(700); ok('the words speak of one light', words(W) == 'Your light, up close. Touch it, or its name, to read its story.', words(W))
    if not calm:
        a = until(W, lambda a: a[1] >= 140); ok('it comes up close, with its symbol', a[1] >= 140 and J("()=>macShowOn()"), a)
        W.page.wait_for_function("()=>!window.__E('macShowOn()')", timeout=30000)
    else: W.page.wait_for_timeout(2600); ok('nothing comes forward by itself', not J("()=>macShowOn()"))
    a = until(W, lambda a: a[2] > 0 and 60 <= a[0] and a[1] <= 110); ok('then its symbol rests above its name', a[2] > 0 and 60 <= a[1] <= 110, a); q = J("()=>{const r=document.getElementById('ma-cloud-aura').getBoundingClientRect(),q=macNamed[0];return q?[r.left+q.x,r.top+q.y]:null;}"); ok('its name is there', bool(q), q)
    over = J("async ()=>{let bad=0;for(let i=0;i<60;i++){const w=+getComputedStyle(document.getElementById('ma-cloud-words')).opacity,k=document.getElementById('ma-keep'),o=k&&getComputedStyle(k).display!=='none'?+getComputedStyle(k).opacity:0;if(w>.08&&o>.08)bad++;await new Promise(f=>setTimeout(f,110));}return bad;}"); ok('“Keep this aura” waits until the words have gone', over == 0, over)
    W.page.touchscreen.tap(q[0], q[1]); W.page.wait_for_timeout(900); t = J("()=>{const c=document.getElementById('ma-sense-card');return c&&c.classList.contains('on')?c.innerText.replace(/\\s+/g,' '):'';}"); ok('a touch on its name tells its story', t.startswith('Relief Offered once. It is the only sense in your aura so far. Each new one will join it. You left it in Nanton.'), t)
    ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
print('Two lights'); ROWS.clear(); W = phone(False); J = W.js
tap(W, HERE); pick(W, 'relief'); send(W, 'Here.'); J("()=>{const s=SENSES.find(x=>x.id==='sound');myOfferings.unshift({photo:null,sense:'sound',label:s.label,color:s.color,text:'Here.',time:'just now',born:Date.now(),place:null,lat:50.35,lng:-113.77});return 1;}")
J(WATCH); J("()=>{openMyAuraPage();return 1;}"); W.page.wait_for_timeout(3200); W.page.locator('#ma-cloud-through').click(); W.page.wait_for_timeout(700); ok('the words are as they were', words(W) == 'Each light, on its own. Touch any light, or its name, to read its story.', words(W)); a = until(W, lambda a: a[1] >= 140); ok('each still comes up close', a[1] >= 140 and J("()=>macShowOn()"), a); W.page.mouse.click(195, 700); a = until(W, lambda a: 0 < a[1] <= 64); ok('and their symbols are the size they were', 0 < a[1] <= 64, a); ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
print('\n%d checks, %d wrong' % (n, bad)); sys.exit(1 if bad else 0)
