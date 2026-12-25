"""CAN YOU READ A LANGUAGE YOU'VE NEVER SEEN? · the two pictures · Build 280
Draws no-words-share.jpg (what a shared link shows) and, if a folder is given, no-words-x.jpg (for a post on X).
    python3 tools/make_no_words_pictures.py [folder for the X picture]
The symbols come straight from alphasense.json. Both are drawn in one colour, so colour gives nothing away."""
import json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); D = {w['w']: w['g'] for w in json.load(open(os.path.join(ROOT, 'alphasense.json'), encoding='utf-8'))['words']}
sym = lambda n, s: f'<div class="t" style="width:{s}px;height:{s}px"><svg viewBox="0 0 48 48">{D[n]}</svg></div>'
CSS = '''*{box-sizing:border-box;margin:0}body{background:radial-gradient(120% 70% at 50% 0%,#241a48 0%,#0a0918 68%),#0a0918;color:#f4efff;font-family:Georgia,"DejaVu Serif",serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.r{display:flex;justify-content:center}.t{border-radius:44px;border:3px solid rgba(233,226,255,.3);background:#120f24;padding:22px;color:#f3efff}
svg{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.f{fill:currentColor;stroke:none}.g{color:#ffd39a}'''
WIDE = f'<style>{CSS}body{{width:1200px;height:630px}}h1{{font-weight:400;font-size:60px;line-height:1.12}}.r{{gap:56px;margin:34px 0 26px}}p{{font-size:46px}}</style><h1>Can you read a language<br>you’ve never seen?</h1><div class="r">{sym("Rest", 270)}{sym("Anger", 270)}</div><p>Which one is <b class="g">Rest</b>?</p>'
TALL = f'<style>{CSS}body{{width:1200px;height:1200px}}h1{{font-weight:400;font-size:86px;line-height:1.1}}.r{{gap:52px;margin:56px 0 46px}}p{{font-size:62px;line-height:1.3}}.l{{font-family:"Liberation Sans",Arial,sans-serif;font-size:56px;margin-top:34px}}</style><h1>Can you read a language<br>you’ve never seen?</h1><div class="r">{sym("Anger", 420)}{sym("Rest", 420)}</div><p>One is Rest. One is Anger.</p><p class="l g">aurasense.app/no-words</p>'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, page, w, h, folder in [('no-words-share.jpg', WIDE, 1200, 630, ROOT)] + ([('no-words-x.jpg', TALL, 1200, 1200, sys.argv[1])] if len(sys.argv) > 1 else []):
        p = b.new_page(viewport={'width': w, 'height': h}); p.set_content(page); p.screenshot(path=os.path.join(folder, name), type='jpeg', quality=90); print(name, os.path.getsize(os.path.join(folder, name)))
    b.close()
