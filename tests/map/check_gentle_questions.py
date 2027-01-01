# Build 301 · The Soul Search and the Openings: nobody is made to answer, nobody is asked to say they noticed something they didn't, and no question
# about dying is told from one side only. Walked in the real page, with a pretend map. Nothing here reaches the real map.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_street_names as S
n = bad = 0; real = S.Walk
def phone(calm, w, h, mobile): S.Walk = lambda *a, **k: real(*a, **dict(k, reduced=calm)); W = S.phone('newcomer', w, h, mobile, named=('Main Street', 'address')); S.Walk = real; return W
def ok(what, good, more=''):
    global n, bad; n += 1; bad += (not good); print(('  ok   ' if good else '  FAIL ') + what + ('' if good else '  → ' + str(more)[:600]))
def seen(w, sel): return w.js("s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {t:e.textContent.replace(/\\s+/g,' ').trim(),h:e.offsetHeight,l:r.left,r:r.right,b:r.bottom,fs:parseFloat(c.fontSize),vis:c.visibility!=='hidden'&&c.display!=='none'&&r.width>0};}", sel)
def readable(w, sel):                      # how clearly the words stand out from what is really behind them: the page's own light ground, or nearer
    return w.js("""s=>{const e=document.querySelector(s),L=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);});return .2126*v[0]+.7152*v[1]+.0722*v[2];},P=x=>(x.match(/[\\d.]+/g)||[]).map(Number);
      const c=P(getComputedStyle(e).color).slice(0,3);let p=e,b=null;while(p&&!b){const g=getComputedStyle(p),k=P(g.backgroundColor);if(k.length<4&&k.length||k[3]>.9)b=k.slice(0,3);else if(/rgb/.test(g.backgroundImage)){const m=g.backgroundImage.match(/rgba?\\([^)]*\\)/g).map(P).filter(q=>q.length<4||q[3]>.9);if(m.length)b=m.reduce((a,q)=>L(q)<L(a)?q:a).slice(0,3);}p=p.parentElement;}
      if(!b)return -1;const x=L(c),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}""", sel)
def gate(w, i): w.js("i=>{questState.done={};questRenderPath();questStart(i);return 1;}", i); w.page.wait_for_timeout(900)
def walk(W, who):
    print(who); w = W
    w.js("()=>{openSoulPage();return 1;}"); w.page.wait_for_timeout(700); t = seen(w, '#quest-sub')['t']
    ok('it says how many gates there really are, and that any question can be passed', t.startswith('Five gates') and 'you can pass any question' in t and w.js("()=>QUEST_LAYERS.length") == 5, t)
    kinds = w.js("()=>QUEST_LAYERS.map(l=>[l.type,(l.questions||l.prompts).length])")
    for i, (kind, many) in enumerate(kinds):
        if kind != 'choice': continue
        gate(w, i); before = w.js("()=>myAuraColors.length"); there = []
        for _ in range(many):
            b = seen(w, '#quest-play .q-pass'); there.append(bool(b) and b['vis'] and b['t'] == 'Pass this one' and b['h'] >= 44 and b['l'] >= 0 and b['r'] <= w.js('()=>innerWidth')); q = seen(w, '#quest-play .q-q')['t']
            w.page.locator('#quest-play .q-pass').click(); w.page.wait_for_function("q=>{const e=document.querySelector('#quest-play .q-q');return e&&e.textContent.replace(/\\s+/g,' ').trim()!==q;}", arg=q, timeout=15000); w.page.wait_for_timeout(250)
        end = seen(w, '#quest-play .q-done-note'); ok('gate %d: every one of its %d questions can be passed, and passing adds nothing' % (i + 1, many), there == [True] * many and end and 'nothing was added' in end['t'] and w.js("()=>myAuraColors.length") == before, [there, end])
    gate(w, 0); w.page.locator('#quest-play .q-opt').first.click(); w.page.wait_for_timeout(1400)
    for _ in range(kinds[0][1] - 1):
        q = seen(w, '#quest-play .q-q')['t']; w.page.locator('#quest-play .q-pass').click(); w.page.wait_for_function("q=>{const e=document.querySelector('#quest-play .q-q');return e&&e.textContent.replace(/\\s+/g,' ').trim()!==q;}", arg=q, timeout=15000); w.page.wait_for_timeout(250)
    end = seen(w, '#quest-play .q-done-note'); ok('one answer among them still brings its colour, and the page says who chose it', end and 'Aurasense chose' in end['t'] and w.js("()=>questState.done.first.length") == 1 and w.page.locator('#quest-play .q-sw').count() == 1, end)
    for i, (kind, many) in enumerate(kinds):
        if kind != 'open': continue
        gate(w, i); there = []
        for k in range(many):
            a, b, c = seen(w, '#quest-play .q-open-btn'), seen(w, '#quest-play .q-pass'), seen(w, '#quest-play .q-steady'); there.append(bool(a and b and c) and b['t'] == 'Nothing came, and that’s fine' and b['h'] >= 44 and c['vis'] and 'Feel your feet on the floor' in c['t'] and c['fs'] >= 14)
            q = seen(w, '#quest-play .q-q')['t']; w.page.locator('#quest-play .q-pass' if k % 2 else '#quest-play .q-open-btn').click(); w.page.wait_for_function("q=>{const e=document.querySelector('#quest-play .q-q');return e&&e.textContent.replace(/\\s+/g,' ').trim()!==q;}", arg=q, timeout=15000); w.page.wait_for_timeout(250)
        ok('gate %d: noticing nothing is an answer, and the steady line stays in sight, all %d times' % (i + 1, many), there == [True] * many, there)
    gate(w, 3); t = seen(w, '#quest-play .q-intro')['t']; ok('nobody is asked to stay longer than is comfortable', 'only as long as it feels all right' in t and w.js("()=>!JSON.stringify(QUEST_LAYERS).includes('longer than is comfortable')"), t)
    for sel, what in (('#quest-play .q-pass', 'the way past'), ('#quest-play .q-steady', 'the steady line')): r = readable(w, sel); ok('%s can be read clearly' % what, r >= 5.5, r)
    w.page.locator('#quest-play .q-pass').focus(); w.page.keyboard.press('Enter'); w.page.wait_for_timeout(1300); ok('a keyboard can pass one too', w.js("()=>questState.qi") == 1, w.js("()=>questState.qi"))
    w.shot('soul-' + who.split()[1]); w.js("()=>{closeSoulPage();return 1;}")
    w.js("()=>{openOpeningsPage();return 1;}"); w.page.wait_for_timeout(900); o = w.js("()=>OPENINGS.map(o=>[o.q,o.t,o.r])"); every = ' '.join(x[1] for x in o)
    ok('there are five, each with four lights that exist', len(o) == 5 and all(len(x[2]) == 4 for x in o) and w.js("()=>OPENINGS.every(o=>o.r.every(n=>!!opWord(n)))"), [x[2] for x in o])
    d = [x for x in o if 'light at the end' in x[0]][0]; ok('the one about dying tells of peace, of fear, and of remembering nothing; and grief may answer it', all(k in d[1] for k in ('remember nothing', 'peace', 'some of fear', 'none can say how it ends')) and 'Grief' in d[2] and 'Release' not in d[2], d)
    ok('nobody is said to hold a view they only wonder about', 'Ivette Fuentes wonders' in every and 'Fuentes reaches' not in every); ok('hurt needs no reason', 'nobody has to find a reason for what hurt them' in every)
    f = seen(w, '#op-foot'); h = w.js("()=>[...document.querySelectorAll('#op-foot a')].map(a=>a.getAttribute('href'))"); ok('and the page says where a person can be reached', h == ['tel:988', 'tel:911', 'https://findahelpline.com'] and f['fs'] >= 14, [h, f]); r = readable(w, '#op-foot'); ok('in words that can be read clearly', r >= 5.5, r)
    w.js("()=>{opGo(3);return 1;}"); w.page.wait_for_timeout(1900); b = w.js("()=>{const c=document.querySelector('.op-card.op-now');const r=[...c.querySelectorAll('.op-res button,.op-a')].map(e=>e.getBoundingClientRect());return [r.length,Math.min(...r.map(x=>x.left)),Math.max(...r.map(x=>x.right)),innerWidth,document.getElementById('open-page').scrollWidth<=innerWidth+1];}"); ok('and nothing falls off the side', b[0] == 5 and b[1] >= 0 and b[2] <= b[3] and b[4], b); w.shot('openings-' + who.split()[1])
    ok('nothing went wrong on the page', not w.errors, w.errors[:3]); w.close()
if __name__ == '__main__':
    walk(phone(False, 390, 844, True), 'a phone'); walk(phone(True, 1280, 800, False), 'a laptop, where motion is kept still')
    print('\n%d checks, %d wrong' % (n, bad)); sys.exit(1 if bad else 0)
