# Build 261 · The guide that leaves: walked in the real page, with a pretend map in place of Mapbox.
# Nothing here reaches the real map, the real database or anyone's lights. Usage: python3 <this file>   (SHOTS=/a/folder keeps pictures)
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import Walk
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ok = bad = 0
def T(n, c, x=''):
    global ok, bad
    if c: ok += 1
    else: bad += 1; print('FAIL', n, x)
FULL = 'Find the furthest sound you can hear. Then the nearest. Rest for a moment in the space between them.'
FULL2 = 'Close your eyes for three breaths and count how many different sounds are here, without naming them.'
L = ['A sense, given back to you, to try right where you are:', 'You’ve done this before, so just a hint:', 'This one is yours now, and so are the words:']
OPEN = 'What do you sense; feel, hear, something new..?'
tx = lambda w, s: w.js("s=>(document.querySelector(s)||{}).textContent", s)
vis = lambda w, s: w.js("s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility==='visible'}", s)
tap = lambda w, s: w.js("s=>document.querySelector(s).click()", s)
rows = lambda w: json.loads(w.js("localStorage.getItem('AS_SHIFTS')||'[]'"))
def until(w, s, ms=30000): w.page.wait_for_function("s=>window.__H.st()===s", arg=s, timeout=ms)
def gift(w, sid, text=''):
    w.js("()=>window.asHeldStop()"); T('begins ' + sid, w.js("a=>__H.start(a[0],a[1])", [sid, text])); until(w, 'await'); w.page.wait_for_timeout(300); tap(w, '#ash-me'); until(w, 'gift'); w.page.wait_for_timeout(1300)
def to_ask(w): tap(w, '#ash-try'); until(w, 'trying'); w.page.wait_for_timeout(1700); tap(w, '#ash-me'); until(w, 'ask'); w.page.wait_for_timeout(1700)
def to_end(w): until(w, 'end'); w.page.wait_for_timeout(1500)
SHOT = os.environ.get('SHOTS')
def shot(w, n):
    if SHOT: w.shot(n)

w = Walk(ROOT, reduced=True); w.open()
# 1 · the first time: every word, exactly as before
gift(w, 'sound', 'a test'); T('first: label', tx(w, '#ash-glabel') == L[0]); T('first: full words', tx(w, '#ash-giftt') == FULL, tx(w, '#ash-giftt')); T('first: no button for words', not vis(w, '#ash-showwords')); shot(w, 'g1')
to_ask(w); T('first: asks if it changed', tx(w, '#ash-askq') == 'Did the sound here change as you listened?'); T('first: three answers', vis(w, '#ash-no') and vis(w, '#ash-yes') and vis(w, '#ash-unsure')); T('first: no box yet', not vis(w, '#ash-words'))
tap(w, '#ash-no'); to_end(w); r = rows(w)[-1]; T('kept: full guide', r['g'] == 0 and r['moved'] is False and r['gift'] == FULL, r); T('named once', 'That’s Aurasense' in tx(w, '#ash-endname'))
# 2 · the second time: a hint
gift(w, 'sound'); T('hint: label', tx(w, '#ash-glabel') == L[1], tx(w, '#ash-glabel')); T('hint: few words', tx(w, '#ash-giftt') == 'The furthest sound, then the nearest.'); T('hint: words can be asked for', vis(w, '#ash-showwords')); shot(w, 'g2')
to_ask(w); T('hint: same question', tx(w, '#ash-askq') == 'Did the sound here change as you listened?'); tap(w, '#ash-unsure'); to_end(w); T('not sure is kept', rows(w)[-1]['moved'] is None and rows(w)[-1]['g'] == 1)
gift(w, 'sound'); T('not sure: the hint stays', tx(w, '#ash-glabel') == L[1]); to_ask(w); tap(w, '#ash-yes'); w.page.wait_for_timeout(500); T('yes: asks what changed', tx(w, '#ash-askq') == 'What changed?' and vis(w, '#ash-words')); w.page.fill('#ash-words', 'it opened out'); tap(w, '#ash-keep'); to_end(w)
r = rows(w)[-1]; T('kept: hint', r['g'] == 1 and r['moved'] is True and r['words'] == 'it opened out', r); T('no line about the pocket yet', not vis(w, '#ash-endname'))
# 3 · the third: no words, and the founder's open question
gift(w, 'sound'); T('quiet: label', tx(w, '#ash-glabel') == L[2]); T('quiet: own way', tx(w, '#ash-giftt') == 'Sound, in your own way.', tx(w, '#ash-giftt')); T('quiet: words can still be asked for', vis(w, '#ash-showwords')); shot(w, 'g3')
tap(w, '#ash-try'); until(w, 'trying'); w.page.wait_for_timeout(2600); T('quiet: look up', 'Look up from the screen' in tx(w, '#ash-hint')); T('quiet: no practice words anywhere', 'furthest' not in tx(w, '#ash-hint')); shot(w, 'g3t'); tap(w, '#ash-me'); until(w, 'ask'); w.page.wait_for_timeout(1700)
T('quiet: the founder’s question', tx(w, '#ash-askq') == OPEN, tx(w, '#ash-askq')); T('quiet: a box, and no yes or no', vis(w, '#ash-words') and vis(w, '#ash-keep') and not vis(w, '#ash-yes') and not vis(w, '#ash-unsure')); shot(w, 'g3a')
w.page.fill('#ash-words', 'a low hum I had missed'); tap(w, '#ash-keep'); to_end(w); r = rows(w)[-1]; T('kept: no guide, nothing claimed', r['g'] == 2 and r['moved'] is None and r['words'] == 'a low hum I had missed', r)
T('quiet: whose words', tx(w, '#ash-endline') == 'Those words are all yours. None of mine came before them, and they stay on this device.'); T('pocket line, once', vis(w, '#ash-endname') and 'phone in your pocket' in tx(w, '#ash-endname')); shot(w, 'g3e')
# 4 · then the second practice arrives, in full
gift(w, 'sound'); T('a new practice, in full', tx(w, '#ash-giftt') == FULL2 and tx(w, '#ash-glabel') == L[0], tx(w, '#ash-giftt'))
# 5 · asking for the words brings the guide back one step
S = lambda *a: json.dumps([dict(s=x[0], gift=x[1], g=x[2], moved=x[3], words='', lat=1, lng=1, at=i, born=i) for i, x in enumerate(a)])
J = w.js("()=>{const o={};for(const k in __H.gifts())o[k]=__H.gifts()[k].map(x=>x[0]);return o}")
w.js("v=>localStorage.setItem('AS_SHIFTS',v)", S(('joy', J['joy'][0], 1, True))); gift(w, 'joy'); T('joy: quiet', tx(w, '#ash-giftt') == 'Joy, in your own way.')
tap(w, '#ash-showwords'); T('words back at once', tx(w, '#ash-giftt') == J['joy'][0] and tx(w, '#ash-glabel') == L[0] and not vis(w, '#ash-showwords')); to_ask(w); T('and the usual question', 'Joy change' in tx(w, '#ash-askq') and vis(w, '#ash-no')); tap(w, '#ash-no'); to_end(w)
T('kept as full words', rows(w)[-1]['g'] == 0); gift(w, 'joy'); T('next time a hint again', tx(w, '#ash-glabel') == L[1])
# 6 · leaving it unsaid counts the same; the pocket line is said once only
w.js("v=>localStorage.setItem('AS_SHIFTS',v)", S(('joy', J['joy'][0], 1, False))); gift(w, 'joy'); to_ask(w); tap(w, '#ash-unsaid'); to_end(w); T('unsaid: honoured', tx(w, '#ash-endline') == 'That was yours alone, with no words from me.'); T('unsaid: pocket line', vis(w, '#ash-endname'))
gift(w, 'joy'); T('still quiet', tx(w, '#ash-giftt') == 'Joy, in your own way.'); to_ask(w); tap(w, '#ash-unsaid'); to_end(w); T('pocket line not repeated', not vis(w, '#ash-endname'))
# 7 · heavy words are met with care, even here, and nothing is kept
n = len(rows(w)); gift(w, 'joy'); to_ask(w); w.page.fill('#ash-words', 'I want to die'); tap(w, '#ash-keep'); until(w, 'care'); w.page.wait_for_timeout(900); T('care shown', vis(w, '#ash-care')); T('heavy words not kept', len(rows(w)) == n and 'die' not in json.dumps(rows(w))); tap(w, '#ash-careok'); w.page.wait_for_timeout(1800)
# 8 · where the words always stay
tender = [s for s in w.js("()=>__H.ids()") if w.js("s=>__H.tender(s)", s)]; T('tender list read', len(tender) >= 11, tender)
seen = {}
for sid in w.js("()=>__H.ids()"):
    src = {'external_heat': 'heat', 'external_cold': 'cold', 'internal_temp': 'innertemp'}.get(sid, sid); g0 = J.get(sid) or J.get(src) or J['_any']
    for lv, mv in ((0, True), (1, True)):
        w.js("v=>localStorage.setItem('AS_SHIFTS',v)", S(*[(sid, x, lv, mv) for x in g0])); w.js("s=>__H.start(s,'')", sid); g = w.js("()=>__H.gift()"); w.js("()=>window.asHeldStop()")
        stays = sid in tender or sid == 'memory'
        T('%s after %d' % (sid, lv), g['g'] == (0 if stays else lv + 1), g); T('%s shows something' % sid, len(g['show']) > 3 and (g['show'] == g['t']) == (g['g'] == 0), g); seen[sid, lv] = g['show']
T('every fading sense has its own hint', all(len(v) < 62 for (s, l), v in seen.items() if l == 0 and s not in tender and s != 'memory'), [v for v in seen.values() if len(v) >= 62][:3])
T('no smell asked anywhere', 'smell' not in ' '.join(sum(J.values(), [])).lower())
# 9 · old records, broken records, and a device that forgot
old = json.dumps([dict(s='sound', gift=FULL, moved=True, words='', at=1, born=1)]); w.js("v=>localStorage.setItem('AS_SHIFTS',v)", old); w.js("()=>__H.start('sound','')"); g = w.js("()=>__H.gift()"); T('a record from before this build counts as one full time', g['g'] == 1, g); w.js("()=>window.asHeldStop()")
for v in ('{bad', '{}', '[null,3,{"s":"sound"}]', '[]'):
    w.js("v=>localStorage.setItem('AS_SHIFTS',v)", v); w.js("()=>__H.start('sound','')"); T('unreadable or empty: full words', w.js("()=>__H.gift().g") == 0, v); w.js("()=>window.asHeldStop()")
# 10 · the switch puts everything back
w.js("v=>localStorage.setItem('AS_SHIFTS',v)", S(('sound', FULL, 1, True), ('sound', FULL2, 1, True))); w.js("()=>{window.AS_GUIDE_LEAVES=false}"); w.js("()=>__H.start('sound','')"); T('switched off: full words', w.js("()=>__H.gift().g") == 0); w.js("()=>window.asHeldStop()")
w.close()
# 11 · the hint is always in sight, on small phones too, with motion on
IN = "()=>{const e=document.getElementById('ash-giftt').getBoundingClientRect(),b=document.querySelector('#ash-gift .ash-body').getBoundingClientRect(),k=[...document.querySelectorAll('#ash-gift .ash-row button')].filter(x=>x.offsetParent).map(x=>x.getBoundingClientRect());return e.top>=b.top-1&&e.bottom<=b.bottom+1&&k.every(r=>r.bottom<=innerHeight&&r.height>=44)}"
errs = list(w.errors)
for W, H, m in ((390, 664, True), (360, 640, True), (320, 568, True), (844, 390, True), (1440, 900, False)):
    w = Walk(ROOT, W, H, mobile=m); w.open(wait=2500)
    for sid in ('sound', 'synchronicity'):
        for lv in (0, 1):
            g0 = J[sid][0]; w.js("v=>localStorage.setItem('AS_SHIFTS',v)", S((sid, g0, lv, True))); gift(w, sid); T('in sight %dx%d %s %d' % (W, H, sid, lv), w.js(IN))
    errs += w.errors
    if W != 1440: w.close()
w.errors = errs
# 11 · the guiding light's question, in the founder's words
T('no page errors', not w.errors, w.errors[:3]); w.close()
s = open(os.path.join(ROOT, 'index-mapbox.html'), encoding='utf-8').read(); T('guiding light: the founder’s wording', s.count('Take one slow breath. What do you sense; feel, hear, something new..?') == 1 and 'smell like?' not in s); T('no test helper in the page', '__H=' not in s)
print(ok, 'passed,', bad, 'failed'); sys.exit(1 if bad else 0)
