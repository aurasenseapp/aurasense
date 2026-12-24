"""Build 277 · draws which-way-share.jpg (1200 x 630) and a square picture for posts from the page itself, so they can never disagree with it.
Run after tools/make_which_way.py, from the repository folder:  python3 tools/make_which_way_picture.py [where the square one goes]
Needs Google Chrome, Playwright, and the letters Lora and Inter."""
import io, os, re, random, sys
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))+'/'; SQUARE=sys.argv[1] if len(sys.argv)>1 else '/tmp/which-way-square.jpg'; P=io.open(R+'which-way.html',encoding='utf-8').read(); css=io.open(R+'which-way.css',encoding='utf-8').read()
svg=re.search(r'<svg class="sky".*?</svg>',P,re.S).group(0); N=len(re.findall(r'<a href="#',svg)); print(N,'lights')
keep='\n'.join(l for l in css.split('\n') if re.match(r'\.(sky|ring|c-|o-|dots|glow)',l) and 'hover' not in l and 'focus' not in l and ':has' not in l)
g=random.Random(3); star=lambda w,h,n: ''.join(f'<circle cx="{g.uniform(0,w):.0f}" cy="{g.uniform(0,h):.0f}" r="{g.uniform(.5,1.3):.1f}" fill="#fff" opacity="{g.uniform(.15,.5):.2f}"/>' for _ in range(n))
base=f''':root{{--sans:Inter,sans-serif;--soft:#d9d0f2;--gold:#ffd39a}}*{{box-sizing:border-box;margin:0}}{keep}.tap{{fill:none!important;stroke:none!important}}.sky{{margin:0!important;width:100%!important;overflow:visible}}
body{{background:radial-gradient(ellipse at 70% 45%,#221c49 0,#141130 55%,#0a0918 100%);font-family:Lora,Georgia,serif;color:#f4efff;position:relative;overflow:hidden}}
.st{{position:absolute;inset:0}}.sm{{font-family:Inter,sans-serif}}'''
def page(w,h,body,extra): return f'<!doctype html><meta charset=utf-8><style>{base}body{{width:{w}px;height:{h}px}}{extra}</style><svg class="st" viewBox="0 0 {w} {h}">{star(w,h,70)}</svg>{body}'
share=page(1200,630,f'<div class=l><h1>Which way is AI drifting?</h1><p>{N} times, an AI did something nobody asked for.</p><p class=q>Who was it for?</p></div><div class=r>{svg}</div><p class="sm a">AURASENSE.APP/WHICH-WAY</p>',
 '.l{position:absolute;left:66px;top:146px;width:500px}h1{font-weight:400;font-size:64px;line-height:1.12}p{font-size:31px;line-height:1.36;color:#d5c9f5;margin-top:34px}.q{color:#ffd39a;margin-top:26px}.r{position:absolute;left:622px;top:34px;width:540px}.a{position:absolute;left:66px;top:534px;font-size:20px;letter-spacing:.2em;color:#a79ccb;margin:0}')
x=page(1200,1200,f'<h1>Which way is AI drifting?</h1><div class=r>{svg}</div><p class=q>{N} true stories. Who was each one for?</p><p class="sm a">aurasense.app/which-way</p>',
 'h1{font-weight:400;font-size:80px;line-height:1.1;text-align:center;padding-top:44px}.r{position:absolute;left:150px;top:132px;width:900px}.sky .t-ais,.sky .t-both,.sky .t-people,.sky .t-noone{font-size:17.6px}.q{position:absolute;left:0;right:0;top:1026px;text-align:center;font-size:48px;color:#ffd39a}.a{position:absolute;left:0;right:0;top:1100px;text-align:center;font-size:54px;color:#f4efff}')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,h,(w,hh),q in ((R+'which-way-share.jpg',share,(1200,630),90),(SQUARE,x,(1200,1200),92)):
        p=b.new_page(viewport={'width':w,'height':hh}); p.set_content(h); p.wait_for_timeout(400); p.screenshot(path=name,type='jpeg',quality=q); p.close()
    b.close()
