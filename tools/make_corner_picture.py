"""See around any corner: the picture shown when the page is shared · Build 297 · 31 December 2026.
Draws corner-share.jpg (1200 x 630) from the same drawing that stands in corner.html, so the two can't disagree.
Run from the repository folder:  python3 tools/make_corner_picture.py   (needs playwright, pillow, and a Chrome or Chromium)"""
import io, os, re
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
svg = re.search(r'<svg class="bend".*?</svg>', open(os.path.join(ROOT, 'corner.html'), encoding='utf-8').read(), re.S).group(0)
page = '''<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;display:flex;flex-direction:column;justify-content:center;gap:34px;padding:0 84px;color:#3b2a3a;
font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,"Times New Roman",serif;background:radial-gradient(60% 60% at 8% 6%,#f3c9c0 0%,rgba(243,201,192,0) 70%),radial-gradient(62% 62% at 94% 8%,#dcd2f2 0%,rgba(220,210,242,0) 70%),radial-gradient(60% 60% at 90% 96%,#c9dcf4 0%,rgba(201,220,244,0) 70%),#f6e3d6}
svg{width:650px;height:auto;display:block}h1{margin:0;font-weight:400;font-size:82px;line-height:1.08}p{margin:0;font-size:35px;line-height:1.3}.row{display:flex;gap:52px;align-items:center}.m{letter-spacing:.3em;font-size:25px}</style>
<h1>See around any corner</h1><div class="row">''' + svg + '<div style="display:flex;flex-direction:column;gap:26px"><p>Who does it touch?</p><p>Can it be closed again?</p><p class="m">aurasense</p></div></div>'
with sync_playwright() as p:
    exe = next((x for x in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(x)), None)
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox']); g = b.new_page(viewport={'width': 1200, 'height': 630}); g.set_content(page); shot = g.screenshot(); b.close()
Image.open(io.BytesIO(shot)).convert('RGB').save(os.path.join(ROOT, 'corner-share.jpg'), quality=88, optimize=True)
print('corner-share.jpg', os.path.getsize(os.path.join(ROOT, 'corner-share.jpg')) // 1024, 'KB')
