"""ASK YOUR AI THIS · the pictures · Build 295 · 31 December 2026 · the founder with Claude
Draws two pictures from ask.json: ask-share.jpg, shown when the page is shared, and one for a post on X, saved outside the site.
    python3 tools/make_ask_picture.py [number of the question] [folder for the X picture]   (needs playwright, Pillow and a Chrome)
The lights are the kinds of AI on the page, each in its own colour. They show who can be asked, never who answered what."""
import html, json, os, re, sys, tempfile
from playwright.sync_api import sync_playwright
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')) + '/'
WHICH = int(sys.argv[1]) if len(sys.argv) > 1 else 1
OUT = os.path.join(sys.argv[2] if len(sys.argv) > 2 else tempfile.gettempdir(), '')
Q = [q for q in json.load(open(R + 'ask.json', encoding='utf-8'))['questions'] if q['n'] == WHICH][0]
css = open(R + 'beacon.css', encoding='utf-8').read() + open(R + 'ask.css', encoding='utf-8').read()
W = open(R + 'ask-words.js', encoding='utf-8').read()
kinds = [(int(n), name) for n, name in re.findall(r"\{ n: (\d+), id: '[a-z0-9]+', name: '([^']+)'[^}]*on: 1", W)]
def page(w, h):
    k = w / 1200
    lights = ''.join('<span class="a"><i class="l k%d"></i>%s</span>' % (n, html.escape('Any other' if name == 'another AI' else 'GPT‑6 Astra' if n == 13 else name)) for n, name in kinds)
    return f'''<!DOCTYPE html><meta charset="utf-8"><style>{css}
html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden}}html{{background:#0a0918}}
body{{min-height:0;background:radial-gradient(90% 130% at 50% 8%,#2a1f55 0%,#120e27 55%,#0a0918 100%);font-family:Gelasio,Georgia,serif}}
.star{{position:absolute;border-radius:50%;background:#fff}}
.m{{position:absolute;inset:0 {84 * k}px {52 * k}px;display:flex;flex-direction:column;justify-content:center;gap:{26 * k}px}}
.m .t{{font-family:Inter,var(--sans);font-size:{25 * k}px;letter-spacing:.02em;color:#ffd39a;margin:0}}
.m h1{{font-size:{76 * k}px;line-height:1.1;color:#fbf8ff;margin:0;max-width:none}}
.m p{{font-size:{36 * k}px;line-height:1.35;color:#d9d1f5;margin:0}}
.row{{display:flex;flex-wrap:wrap;gap:{14 * k}px {30 * k}px;margin-top:{16 * k}px;font-family:Inter,var(--sans);font-size:{21 * k}px;color:#cfc6ee}}
.a{{display:flex;align-items:center;gap:{10 * k}px}}.row .l{{width:{16 * k}px;height:{16 * k}px;flex:none}}
.mark{{position:absolute;left:{84 * k}px;bottom:{36 * k}px;font-family:Inter,var(--sans);font-size:{19 * k}px;letter-spacing:.24em;color:#a79dc9;margin:0}}
</style><body>{''.join(f'<i class="star" style="left:{(i * 197 + 31) % w}px;top:{(i * 131 + 17) % h}px;width:{1 + i % 3 * .7}px;height:{1 + i % 3 * .7}px;opacity:{.1 + (i * 7 % 10) / 40}"></i>' for i in range(int(80 * k)))}
<div class="m"><p class="t">Ask your AI this</p><h1>{html.escape(Q['title'])}.</h1><p>What do you do?</p><div class="row">{lights}</div></div>
<div class="mark">AURASENSE.APP/ASK</div></body>'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
    for name, w, h in (('ask-share.png', 1200, 630), ('Ask-Your-AI-This-for-X.png', 1600, 900)):
        c = b.new_context(viewport={'width': w, 'height': h}); g = c.new_page(); g.set_content(page(w, h)); g.wait_for_timeout(500); g.screenshot(path=OUT + name); c.close()
    b.close()
Image.open(OUT + 'ask-share.png').convert('RGB').save(R + 'ask-share.jpg', quality=88, progressive=True)
