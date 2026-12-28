"""WHICH WAY IS AI DRIFTING? · the pictures · Build 264 · 22 December 2026 · the founder with Claude
Draws two pictures from the page itself, so they show the same lights: which-way-share.jpg, shown when the page is shared,
and one for a post on X, saved outside the site. Run after tools/make_which_way.py, whenever a light is added:
    python3 tools/make_which_way_pictures.py [folder for the X picture]   (needs playwright, Pillow and a Chrome)"""
import json, os, re, sys, tempfile
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')) + '/'
OUT = os.path.join(sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir(), '')
N = len(json.load(open(R + 'which-way.json', encoding='utf-8'))['cases'])
P = open(R + 'which-way.html', encoding='utf-8').read()
svg = re.search(r'<svg class="sky".*?</svg>', P, re.S).group(0)
svg = re.sub(r'<a [^>]*>', '<g>', svg).replace('</a>', '</g>')
css = open(R + 'beacon.css', encoding='utf-8').read() + open(R + 'which-way.css', encoding='utf-8').read().split('/* The light you touched')[0]
def page(w, h, big):
    k = w / 1200
    return f'''<!DOCTYPE html><meta charset="utf-8"><style>{css}
html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden}}
body{{min-height:0;background:radial-gradient(90% 120% at 74% 45%,#231a47 0%,#0f0c22 52%,#0a0918 100%);font-family:Gelasio,Georgia,serif}}
.star{{position:absolute;border-radius:50%;background:#fff}}
.l{{position:absolute;left:{66 * k}px;top:0;bottom:0;width:{(520 if big else 516) * k}px;display:flex;flex-direction:column;justify-content:center;gap:{26 * k}px}}
.l h1{{font-size:{68 * k}px;line-height:1.08;color:#f7f2ff}}
.l p{{font-size:{31 * k}px;line-height:1.36;color:#d3caf2}}.l b{{font-weight:500;color:#ffd39a}}
.mark{{position:absolute;left:{66 * k}px;bottom:{34 * k}px;width:auto;height:auto;font-family:Inter,var(--sans);font-size:{19 * k}px;letter-spacing:.24em;color:#a79dc9}}
.r{{position:absolute;right:{40 * k}px;top:50%;transform:translateY(-50%);width:{(560 if big else 556) * k}px}}
.sky{{width:100%;margin:0}}.sky text{{font-family:Inter,var(--sans);font-size:15px}}.sky .glow{{animation:none;opacity:.95}}
</style><body>{''.join(f'<i class="star" style="left:{(i * 197 + 31) % w}px;top:{(i * 131 + 17) % h}px;width:{1 + i % 3 * .7}px;height:{1 + i % 3 * .7}px;opacity:{.12 + (i * 7 % 10) / 34}"></i>' for i in range(int(90 * k)))}
<div class="l"><h1>Which way is AI drifting?</h1><p>{N} times, an AI did something nobody asked for.</p><p><b>Who was it for?</b></p></div>
<div class="mark">AURASENSE.APP/WHICH-WAY</div><div class="r">{svg}</div></body>'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, w, h, big in (('share.png', 1200, 630, False), ('Which-Way-Is-AI-Drifting-for-X.png', 1600, 900, True)):
        c = b.new_context(viewport={'width': w, 'height': h}); g = c.new_page(); g.set_content(page(w, h, big)); g.wait_for_timeout(500); g.screenshot(path=OUT + name); c.close()
    b.close()
Image.open(OUT + 'share.png').convert('RGB').save(R + 'which-way-share.jpg', quality=88, progressive=True)
