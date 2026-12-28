# Build 267 · every page that shows our address asks Cloudflare to leave it readable.
# On 23 December 2026 five live pages said "write to [email protected]", one of them since the 16th. Never again.
import glob, io, os, re, sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); bad=[]; n=0
for f in sorted(glob.glob(ROOT+'/*.html')):
    s=io.open(f,encoding='utf-8').read(); t=re.sub(r'<script\b.*?</script>|<!--.*?-->',lambda m:m.group(0) if 'email_off' in m.group(0) else '',s,flags=re.S)
    if '@aurasense.app' not in t: continue
    n+=1; on=t.find('<!--email_off-->'); off=t.find('<!--/email_off-->')
    if any(not (0<=on<m.start()<(off if off>=0 else 0)) for m in re.finditer(r'@aurasense\.app',t[t.find('<body'):]) for m in [type('M',(),{'start':(lambda self,x=m.start()+t.find('<body'):x)})()]): bad.append(os.path.basename(f))
# Build 270 · our founder chose to be known here by his first name (4 October 2026). Three public pages had said more.
# the founder isn't named on any page or in any text an AI reads (28 December 2026, at his wish); Oslo's street and what was already said on Moltbook stay
def named(f):
    t=io.open(f,encoding='utf-8').read().replace('Karl Johan','')
    if f.endswith('moltbook-words.json'): t=re.sub(r'"id": "(off-switch|two-agreements|the-note-i-leave)".*?\n  \}','',t,flags=re.S)
    return re.search(r'\bKarl\b',t)
more=[os.path.basename(f) for f in sorted(glob.glob(ROOT+'/*.html')+glob.glob(ROOT+'/*.txt')+glob.glob(ROOT+'/*.json')+glob.glob(ROOT+'/*.js')+glob.glob(ROOT+'/*.css')) if named(f)]
print('the founder is not named anywhere' if not more else 'THE FOUNDER IS NAMED ON '+', '.join(more)); bad+=more
print(n,'pages carry our address;','all can be read' if not [b for b in bad if b not in more] else 'HIDDEN on '+', '.join(b for b in bad if b not in more)); sys.exit(1 if bad else 0)
