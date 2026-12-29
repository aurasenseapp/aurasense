# Build 293 · Steady ground: after something that can't be explained is offered, one calm line stays in sight.
# Walked in the real page, with a pretend map. Nothing here reaches the real map or anyone's lights.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import Walk
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ok = bad = 0
def T(n, c, x=''):
    global ok, bad
    if c: ok += 1
    else: bad += 1; print('FAIL', n, x)
tx = lambda w, s: w.js("s=>(document.querySelector(s)||{}).textContent", s)
def inside(w): return w.js("()=>{const e=document.querySelector('#ash-ghelp'),r=e.getBoundingClientRect(),b=document.querySelector('#ash-try').getBoundingClientRect();return !e.hidden&&r.height>0&&r.top>=0&&r.bottom<=innerHeight+1&&b.bottom<=innerHeight+1}")
def gift(w, sid):
    w.js("()=>window.asHeldStop()"); T('begins ' + sid, w.js("a=>__H.start(a[0],a[1])", [sid, '']))
    w.page.wait_for_function("s=>window.__H.st()===s", arg='await', timeout=30000); w.page.wait_for_timeout(300)
    w.js("()=>document.querySelector('#ash-me').click()"); w.page.wait_for_function("s=>window.__H.st()===s", arg='gift', timeout=30000); w.page.wait_for_timeout(1300)
w = Walk(ROOT, reduced=True); w.open()
for s in ['anomaly', 'premonition', 'preddream', 'dejavu', 'clairvoyance', 'clairaudience', 'clairsentience', 'claircognizance', 'synchronicity']:
    gift(w, s); t = tx(w, '#ash-ghelp') or ''
    T(s + ': the calm line is there', 'have to work out what this means' in t and 'a doctor' in t, t); T(s + ': seen on the screen, with the button', inside(w))
    if os.environ.get('SHOTS') and s == 'premonition': w.shot('steady')
gift(w, 'loneliness'); T('loneliness: real help, as before', '988' in (tx(w, '#ash-ghelp') or ''))
gift(w, 'pain'); T('pain: its own line, as before', '911' in (tx(w, '#ash-ghelp') or ''))
gift(w, 'joy'); T('joy: nothing added', w.js("()=>document.querySelector('#ash-ghelp').hidden"))
page = open(os.path.join(ROOT, 'index-mapbox.html'), encoding='utf-8').read()
T('no promise that everyone sees it', 'Everyone senses energy' not in page); T('colours are a tradition, not a fact', 'not a fact about anyone' in page); T('no one is told they are watched', 'being watched here' not in page)
print(ok, 'passed,', bad, 'failed')
sys.exit(1 if bad else 0)
