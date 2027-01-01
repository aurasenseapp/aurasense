# Build 299 · While someone types on a phone, they can see what they're typing. The real page and a pretend map, with the two things a phone's
# keyboard can do to a page: cover its foot (every iPhone until Safari 27.3, and the default since), or shrink the window to what is left above it.
# The sizes are an iPhone 17e's, from the founder's own pictures of 1 January 2027: 390 by 797 in all, 401 left above the keyboard.
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import check_street_names as S
from check_street_names import HERE, ROWS, phone, pick, tap
n = bad = 0
def ok(what, good, more=''):
    global n, bad; n += 1; bad += (not good); print(('  ok   ' if good else '  FAIL ') + what + ('' if good else '  → ' + str(more)[:500]))
TALL, LEFT = 797, 401
FAKE = """(()=>{const t=new EventTarget();let kb=0,off=0;const g=(k,f)=>Object.defineProperty(t,k,{get:f});g('width',()=>innerWidth);g('height',()=>innerHeight-kb);g('offsetTop',()=>off);g('offsetLeft',()=>0);g('pageTop',()=>off+scrollY);g('pageLeft',()=>0);g('scale',()=>1);
Object.defineProperty(window,'visualViewport',{configurable:true,get:()=>t});window.__keys=(h,o)=>{kb=h;off=o||0;t.dispatchEvent(new Event('resize'));t.dispatchEvent(new Event('scroll'));};})();"""
def open_keys(W, how, pan=0):
    W.page.set_viewport_size({'width': 390, 'height': LEFT}) if how == 'shrinks' else W.page.evaluate('([h,o])=>window.__keys(h,o)', [TALL - LEFT, pan]); W.page.wait_for_timeout(900)
def shut_keys(W, how):
    W.page.evaluate("()=>document.activeElement&&document.activeElement.blur()"); W.page.set_viewport_size({'width': 390, 'height': TALL}) if how == 'shrinks' else W.page.evaluate('()=>window.__keys(0,0)'); W.page.wait_for_timeout(900)
# is it whole, inside what can be seen, and is it really the thing on top there?
SEEN = """s=>{const e=typeof s==='string'?document.querySelector(s):s;if(!e)return 'not there';const v=visualViewport,r=e.getBoundingClientRect(),top=v.offsetTop,end=v.offsetTop+v.height;
 const b=[Math.round(r.top-top),Math.round(end-r.bottom),Math.round(r.height)];if(!r.width||!r.height)return 'no size '+b;if(r.top<top-1||r.bottom>end+1)return 'out of sight '+b;
 const q=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return q&&(q===e||e.contains(q)||q.contains(e))?'':'covered by '+(q&&(q.id||q.className||q.tagName));}"""
seen = lambda W, s: W.page.evaluate(SEEN, s)
def start(how):
    keep = S.INIT; S.INIT = keep + ('' if how == 'shrinks' else FAKE); W = phone('typist', 390, TALL, True, named=('Main Street', 'address')); S.INIT = keep; return W

if __name__ == '__main__':
    page = open(os.path.join(S.ROOT, 'index-mapbox.html'), encoding='utf-8').read()
    ok('the page asks that a keyboard cover it, never shrink it', re.findall(r'<meta name="viewport"[^>]*>', page[page.index('<!-- Build 299'):])[0].endswith('interactive-widget=resizes-visual">') and 'interactive-widget=resizes-content"' not in page)
    for how in ('covers', 'shrinks'):
        print('A keyboard that ' + how + ' the page'); W = start(how); J = W.js; ROWS.clear(); tap(W, HERE); pick(W, 'sound')
        W.page.locator('#inp').tap(); open_keys(W, how); ok('the box for one’s words can be seen', seen(W, '#inp') == '', seen(W, '#inp'))
        W.page.keyboard.type('Coldest day', delay=30); W.page.wait_for_timeout(300); ok('and what is typed is there to read', W.page.input_value('#inp') == 'Coldest day' and seen(W, '#inp') == '', [W.page.input_value('#inp'), seen(W, '#inp')])
        r = J("()=>{const p=document.getElementById('panel').getBoundingClientRect(),v=visualViewport;return [Math.round(p.top-v.offsetTop),Math.round(v.offsetTop+v.height-p.bottom)];}"); ok('the sheet fills what is left, and no more', r[0] >= 0 and abs(r[1]) <= 1, r)
        W.page.locator('#sbtn').scroll_into_view_if_needed(); W.page.wait_for_timeout(200); ok('the line that says what others will see is within reach', J("()=>{const p=document.getElementById('panel');document.getElementById('seen-by').scrollIntoView({block:'center'});return true;}") and seen(W, '#seen-by') == '', seen(W, '#seen-by'))
        ok('and so is “Offer your sense”', J("()=>{document.getElementById('sbtn').scrollIntoView({block:'nearest'});return true;}") and seen(W, '#sbtn') == '', seen(W, '#sbtn'))
        shut_keys(W, how); r = J("()=>{const p=document.getElementById('panel').getBoundingClientRect();return [Math.round(innerHeight-p.bottom),Math.round(p.height)];}"); ok('when the keyboard goes, the sheet rests at the foot again', abs(r[0]) <= 1 and r[1] > 300, r); ok('with the words still in it', W.page.input_value('#inp') == 'Coldest day')
        W.page.locator('#inp').tap(); open_keys(W, how); W.page.keyboard.press('Enter') if False else None; was = len(ROWS); J("()=>{document.getElementById('sbtn').click();return true;}"); shut_keys(W, how); S.landed(W, was); ok('and they are kept with the light', len(ROWS) == was + 1 and ROWS[-1]['text'] == 'Coldest day', ROWS[-1:]); ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
    print('A keyboard that covers the page while the phone moves it up a little'); W = start('covers'); tap(W, HERE); pick(W, 'sound'); W.page.locator('#inp').tap(); open_keys(W, 'covers', 98); ok('the box can still be seen', seen(W, '#inp') == '', seen(W, '#inp')); W.close()
    for how in ('covers', 'shrinks'):
        print('Searching, with a keyboard that ' + how + ' the page'); W = start(how); W.page.locator('#si').tap(); open_keys(W, how); ok('the search box can be seen', seen(W, '#si') == '', seen(W, '#si')); shut_keys(W, how)
        W.js("()=>{openOfferSheet&&document.getElementById('mobile-offer').click();return true;}"); W.page.wait_for_timeout(900)
        if W.page.locator('#ol-input').is_visible(): W.page.locator('#ol-input').tap(); open_keys(W, how); ok('so can the box that asks where', seen(W, '#ol-input') == '', seen(W, '#ol-input'))
        else: ok('the sheet that asks where could be opened', False, W.js("document.getElementById('panel').className"))
        ok('nothing went wrong on the page', not W.errors, W.errors[:2]); W.close()
    print('\n%d checks, %d wrong' % (n, bad)); sys.exit(1 if bad else 0)
