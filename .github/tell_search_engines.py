# Build 261 · which public pages changed, and telling IndexNow about them (see workflows/tell-search-engines.yml)
import json, os, re, subprocess, sys, time, urllib.request
SITE = 'https://www.aurasense.app/'
FRONT = {'index.html', 'index-mapbox.html', 'seeking.html', 'as-bloom.js'}          # all of these are the front page to a visitor
PART = {'gift.js': 'gift', 'vesica.js': 'vesica', 'vesica.css': 'vesica', 'beacon.css': 'beacon', 'ideas.js': 'ideas',
        'open-hand.js': 'open-hand', 'open-hand.css': 'open-hand'}

PART.update({'vesica-words.js': 'vesica', 'functions/vesica.txt.js': 'vesica.txt', 'functions/vesica-ai/[[path]].js': 'vesica.txt'})   # Build 263
PART.update({'ask.js': 'ask', 'ask.css': 'ask', 'ask.json': 'ask', 'ask-words.js': 'ask', 'kindness.js': 'kindness', 'kindness.css': 'kindness', 'kindness.json': 'kindness',
             'glad-words.js': 'kindness', 'functions/glad/[[path]].js': 'kindness.txt', 'which-way.css': 'which-way', 'which-way.json': 'which-way'})   # Build 306

def pages(changed, listed, everything=False):
    """The addresses to send: only ones the sitemap already lists."""
    if everything: return list(listed)
    want = set()
    for f in changed:
        if f in FRONT: want.add(SITE + 'm')                                 # Build 276: the front page goes on to /m at once, so that is the address listed
        elif f in PART: want.add(SITE + PART[f])
        elif '/' not in f: want.update({SITE + f, SITE + re.sub(r'\.html$', '', f)})
    return [u for u in listed if u in want]

def ask(url, data=None):
    r = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'Aurasense (+https://www.aurasense.app/about)'})
    with urllib.request.urlopen(r, timeout=40) as a: return a.status, a.read(400).decode('utf-8', 'replace')

def main():
    key = os.environ['KEY']
    listed = re.findall(r'<loc>([^<]+)</loc>', open('sitemap.xml', encoding='utf-8').read())
    changed = subprocess.run(['git', 'diff', '--name-only', 'HEAD^1', 'HEAD'], capture_output=True, text=True).stdout.split()
    send = pages(changed, listed, os.environ.get('ALL') == 'true')
    if not send: print('No listed page changed.'); return 0
    for n in range(8):                                                  # the new version needs a minute or two to reach the site
        try:
            if ask(SITE + key + '.txt')[1].strip() == key: break
        except Exception as e: print('waiting for the site:', e)
        time.sleep(30)
    else: print('The site is not showing the key yet.'); return 1
    code, said = ask('https://api.indexnow.org/indexnow', json.dumps({'host': 'www.aurasense.app', 'key': key, 'keyLocation': SITE + key + '.txt', 'urlList': send}).encode())
    print('Sent', len(send), 'pages. Answer:', code, said); return 0 if code in (200, 202) else 1

if __name__ == '__main__': sys.exit(main())
