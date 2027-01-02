"""THE KINDNESS REPORT · the pictures · Builds 302 and 304 · 1 January 2027 · the founder with Claude
Draws kindness-share.jpg, shown when the page is shared, and a square one for a post on X, saved outside the site.
    python3 tools/make_kindness_picture.py [folder for the X picture]   (needs playwright, Pillow and a Chrome)"""
import html, json, os, sys, tempfile
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')) + '/'; OUT = os.path.join(sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir(), '')
T = json.load(open(R + 'kindness.json', encoding='utf-8'))['stories'][0]['title']
def page(w, h):
    sq = w == h; k = 1 if not sq else 1.18
    stars = ''.join(f'<i style="left:{(i * 197 + 31) % w}px;top:{(i * 131 + 17) % h}px;opacity:{.1 + (i * 7 % 10) / 40};width:{1.4 + i % 3 * .7}px;height:{1.4 + i % 3 * .7}px"></i>' for i in range(70))
    return f'''<!DOCTYPE html><meta charset="utf-8"><style>*{{box-sizing:border-box}}html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden}}
body{{background:radial-gradient(70% 90% at {'50% 24%' if sq else '82% 42%'},#3a2b52 0%,#1a1434 42%,#0a0918 100%);color:#fbf8ff;font-family:Gelasio,Georgia,serif}}
i{{position:absolute;border-radius:50%;background:#fff}}
.lt{{position:absolute;{'left:600px;top:270px' if sq else 'left:985px;top:265px'};transform:translate(-50%,-50%);width:{190 if sq else 150}px;height:{190 if sq else 150}px;border-radius:50%;background:radial-gradient(circle,#fffaf0 0%,#ffe0b4 34%,rgba(255,211,154,.55) 62%,rgba(255,211,154,0) 100%);box-shadow:0 0 140px 60px rgba(255,196,130,.28)}}
.m{{position:absolute;{'left:90px;right:90px;top:500px;text-align:center' if sq else 'left:84px;right:330px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center'}}}
.t{{font-family:Inter,sans-serif;font-size:{46 if sq else 30}px;color:#ffd39a;margin:0 0 {30 if sq else 22}px}}
h1{{font-weight:400;font-size:{92 if sq else 74}px;line-height:1.1;margin:0 0 {34 if sq else 26}px}}
p.s{{font-size:{54 if sq else 38}px;line-height:1.3;color:#ddd4f6;margin:0}}
.w{{position:absolute;{'left:0;right:0;text-align:center;bottom:74px;font-size:46px;letter-spacing:.06em' if sq else 'left:84px;bottom:38px;font-size:22px;letter-spacing:.2em'};font-family:Inter,sans-serif;color:#b9afda}}
</style><body>{stars}<div class="lt"></div><div class="m"><p class="t">The Kindness Report</p><h1>{html.escape(T)}</h1><p class="s">Nobody had asked it to.</p></div><div class="w">{'aurasense.app/kindness' if sq else 'AURASENSE.APP/KINDNESS'}</div></body>'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
    for name, w, h in (('kindness-share.png', 1200, 630), ('kindness-for-x.png', 1200, 1200)):
        c = b.new_context(viewport={'width': w, 'height': h}); g = c.new_page(); g.set_content(page(w, h)); g.wait_for_timeout(500); g.screenshot(path=OUT + name); c.close()
    b.close()
Image.open(OUT + 'kindness-share.png').convert('RGB').save(R + 'kindness-share.jpg', quality=88, progressive=True)
