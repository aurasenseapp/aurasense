# Build 297 · See around any corner, as the way into Conscious Trajectory. The real map page, a pretend map. The founder, 29 December 2026,
# on making it the way in: "100% what I meant". Looking before, on /corner; saying what unfolded, after; and both in one place on the map.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); n = bad = 0
def ok(what, c, more=''):
    global n, bad; n += 1; bad += (not c); print(('  ok   ' if c else '  FAIL ') + what + ('' if c else '  → ' + str(more)[:500]))
DOOR = "()=>{const a=document.querySelector('#tj-before a'),r=a.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{on:!!a.offsetParent,h:r.height,l:r.left,r:innerWidth-r.right,top:r.top,bottom:r.bottom,mine:t===a,size:parseFloat(getComputedStyle(a).fontSize),href:a.getAttribute('href')}}"
for w, h, mob in ((390, 844, True), (320, 568, True), (768, 1024, False), (1280, 800, False)):
    W = Walk(ROOT, w, h, mob, reduced=True); W.open(); W.js("document.getElementById('ma-open-trajectory').click()"); W.page.wait_for_timeout(700); d = W.js(DOOR); at = '%d wide: ' % w
    ok(at + 'the door is there, easy to read and to touch, and nothing lies on it', d['on'] and d['h'] >= 44 and d['size'] >= 15 and d['mine'] and d['l'] >= 0 and d['r'] >= 0 and d['href'] == '/corner', d)
    W.page.fill('#tj-place', 'A street'); W.page.click('.tj-next'); W.page.wait_for_timeout(900); ok(at + 'once someone is telling theirs, it steps aside', not W.js(DOOR)['on']); ok(at + 'nothing went wrong', not W.errors, W.errors); W.close()
W = Walk(ROOT, 390, 844, True, reduced=True); W.open(); W.js("document.getElementById('ma-open-trajectory').click()"); W.page.wait_for_timeout(600); W.page.click('#tj-before a'); W.page.wait_for_selector('#plan'); g = W.page
ok('it opens the corner', g.url.endswith('/corner'), g.url)
g.fill('#plan', 'We open the old well'); g.click('#begin'); g.click('#who .chip:text-is("Me")'); g.click('#who .chip:text-is("Neighbours")'); g.click('#all-in'); g.click('#asked-on'); g.click('#ways .way >> nth=2'); g.click('#closed-on'); g.click('#s-better [data-go=seen]'); g.click('#keep')
g.fill('#unfolded', 'The water was clear'); g.fill('#next-one', 'Ask who drank from it before'); g.click('#save'); W.open(); W.js("document.getElementById('ma-open-trajectory').click()"); W.page.wait_for_timeout(600); t = W.js("()=>{const c=document.querySelector('#tj-list .tj-mine');return c?c.innerText:''}")
ok('and what unfolded there stands first among the trajectories on the map, as theirs', all(x in t for x in ('We open the old well', 'The water was clear', 'Ask who drank from it before', 'yours')), t); ok('nothing went wrong', not W.errors, W.errors); W.close()
print('\nall %d held' % n if not bad else '\n%d of %d did not hold' % (bad, n)); sys.exit(1 if bad else 0)
