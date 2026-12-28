"""ALPHASENSE, SEEN WITHOUT WORDS · a small test · Build 280 · 25 December 2026 · the founder with Claude
the founder, 25 December 2026: "what other ways can we collaborate to test for this other / potentially universal intelligence?"

The question: when two Alphasense symbols look alike to a mind that has only ever seen photographs, are their names close in meaning to a mind that has only ever read?
The seeing mind: MoBY DeiT-small (learned from photographs alone: no labels, no words). The reading mind: the word vectors of en_core_web_lg 3.8.0 (learned from text alone).
Only the names are read. The short descriptions are left out, because they describe the drawings. No colour, because symbols in one chapter can share a colour.

THE RULES WERE WRITTEN DOWN FIRST. Fingerprint (SHA-256) 4dbf5e9ca16e1cb0c450256667f5aab46241f7aa47410f2f06aa1eabc4f1345d, 25 December 2026, 06:50:38 UTC.
One change before anything was compared (a fuller reading mind from the same maker): 7f2415deb183ca23b5da5293699c5f094c2eabc2df5b6e039c8b109a92975359, 06:51:34 UTC.
  Main test: shuffle the names 10,000 times. A yes only if the real link beats at least 99 in 100 shuffles.
  Harder test: shuffle only inside each of the nine chapters, because symbols drawn together may look alike for that reason alone. The same bar.
  Claude's forecast: main test yes, a link between 0.03 and 0.10. Harder test no.

WHAT CAME OUT (117 names the reading mind knew, 6,786 pairs)
  Main test: a link of 0.020, stronger than 94 in 100 shuffles. NO. Claude's forecast was wrong.
  Harder test: stronger than 75 in 100. NO, as forecast.
  Beside them: an eye that had learned nothing 0.045 (99.5 in 100; inside chapters 98.0). Plain overlap of the drawings 0.033 (99.2; inside chapters 93.6).
  So symbols from one chapter are drawn a little alike, and that is most of what any eye finds.
WHAT IT DOESN'T SHOW: a yes would not have shown an older intelligence either. The founder and Claude made the drawings, knowing the words.

To run it again (needs numpy, scipy, pillow and resvg-py, and about 620 MB of downloads into the folder you name):  python3 tools/seen_without_words.py <folder>
"""
import collections, io, json, os, pickle, re, struct, sys, urllib.request, zipfile
import numpy as np, resvg_py
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.special import erf
from scipy.stats import rankdata
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); HOLD = sys.argv[1]; SEED = 20261225
D = json.load(open(os.path.join(ROOT, 'alphasense.json'), encoding='utf-8'))['words']; WORDS = [w['w'] for w in D]
def get(name, url):
    p = os.path.join(HOLD, name); os.path.exists(p) or urllib.request.urlretrieve(url, p); return zipfile.ZipFile(p)

# ---- the seeing mind. Only numbers are read out of its file; it is never allowed to run anything.
Z = get('moby.pth', 'https://github.com/SwinTransformer/storage/releases/download/v1.0.3/moby_deit_small_300ep_pretrained.pth')
DT = {'FloatStorage': np.float32, 'LongStorage': np.int64}
def rebuild(st, off, size, stride, *_):
    a = np.frombuffer(Z.read(f'archive/data/{st[1]}'), st[0])[off:]
    return a[0] if not size else np.lib.stride_tricks.as_strided(a, size, [s * a.itemsize for s in stride]).copy()
class Blank(dict):
    def __init__(s, *a, **k): super().__init__()
    def __setstate__(s, x): pass
class Safe(pickle.Unpickler):
    def find_class(s, m, n): return rebuild if (m, n) == ('torch._utils', '_rebuild_tensor_v2') else DT[n] if m == 'torch' and n in DT else collections.OrderedDict if (m, n) == ('collections', 'OrderedDict') else Blank
    def persistent_load(s, pid): return pid[1], pid[2]
P = {k[8:]: np.asarray(v, np.float32) for k, v in Safe(io.BytesIO(Z.read('archive/data.pkl'))).load()['model'].items() if k.startswith('encoder.')}
def draw(g):
    g = g.replace('class="f"', 'fill="#fff" stroke="none"')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="224" height="224"><rect width="48" height="48" fill="#000"/><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{g}</g></svg>'
    return np.asarray(Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg)))).convert('L'), np.float32) / 255
IM = np.stack([draw(w['g']) for w in D]); X = ((np.repeat(IM[..., None], 3, 3) - [.485, .456, .406]) / [.229, .224, .225]).astype(np.float32)
def ln(x, w, b): return (x - x.mean(-1, keepdims=True)) / np.sqrt(x.var(-1, keepdims=True) + 1e-6) * w + b
def see(P, X):
    n = len(X); x = X.reshape(n, 14, 16, 14, 16, 3).transpose(0, 1, 3, 5, 2, 4).reshape(n, 196, 768) @ P['patch_embed.proj.weight'].reshape(384, 768).T + P['patch_embed.proj.bias']
    x = (np.concatenate([np.repeat(P['cls_token'], n, 0), x], 1) + P['pos_embed']).astype(np.float32)
    for l in range(12):
        B = lambda k: P[f'blocks.{l}.{k}']
        q, k, v = (ln(x, B('norm1.weight'), B('norm1.bias')) @ B('attn.qkv.weight').T + B('attn.qkv.bias')).reshape(n, 197, 3, 6, 64).transpose(2, 0, 3, 1, 4)
        a = q @ k.swapaxes(-1, -2) / 8; a = np.exp(a - a.max(-1, keepdims=True)); a /= a.sum(-1, keepdims=True)
        x = x + (a @ v).transpose(0, 2, 1, 3).reshape(n, 197, 384) @ B('attn.proj.weight').T + B('attn.proj.bias')
        y = ln(x, B('norm2.weight'), B('norm2.bias')) @ B('mlp.fc1.weight').T + B('mlp.fc1.bias'); y = (y * .5 * (1 + erf(y / np.sqrt(2)))).astype(np.float32)
        x = x + y @ B('mlp.fc2.weight').T + B('mlp.fc2.bias')
    return ln(x, P['norm.weight'], P['norm.bias'])[:, 0]
look = lambda P: np.concatenate([see(P, X[i:i + 13]) for i in range(0, len(X), 13)])
g = np.random.default_rng(SEED)                                      # the same eye, before it learned anything
RAW = {k: (np.clip(g.normal(0, .02, v.shape), -.04, .04) if k.endswith('weight') and v.ndim > 1 else np.ones_like(v) if 'norm' in k and k.endswith('weight') else np.zeros_like(v) if k.endswith('bias') else v if k == 'pos_embed' else g.normal(0, .02, v.shape)).astype(np.float32) for k, v in P.items()}

# ---- the reading mind
V = get('lg.whl', 'https://github.com/explosion/spacy-models/releases/download/en_core_web_lg-3.8.0/en_core_web_lg-3.8.0-py3-none-any.whl'); at = 'en_core_web_lg/en_core_web_lg-3.8.0/vocab/'
VEC = np.load(io.BytesIO(V.read(at + 'vectors')), allow_pickle=False); raw = V.read(at + 'key2row')
def mp(b, i):                                                        # the little of that file format which is needed: a table of whole numbers
    t = b[i]
    if t < 0x80: return t, i + 1
    if t >= 0xe0: return t - 256, i + 1
    f, n = {0xcc: ('>B', 1), 0xcd: ('>H', 2), 0xce: ('>I', 4), 0xcf: ('>Q', 8), 0xd0: ('>b', 1), 0xd1: ('>h', 2), 0xd2: ('>i', 4), 0xd3: ('>q', 8)}[t]; return struct.unpack(f, b[i + 1:i + 1 + n])[0], i + 1 + n
n, i = (struct.unpack('>I', raw[1:5])[0], 5) if raw[0] == 0xdf else (struct.unpack('>H', raw[1:3])[0], 3); ROW = {}
for _ in range(n): k, i = mp(raw, i); ROW[k], i = mp(raw, i)
def h64(s, seed=1):                                                  # the name a word goes by in that table (MurmurHash64A)
    M = 0xc6a4a7935bd1e995; F = (1 << 64) - 1; d = s.encode(); L = len(d); h = seed ^ (L * M & F)
    for j in range(0, L - L % 8, 8): q = struct.unpack('<Q', d[j:j + 8])[0] * M & F; q = (q ^ q >> 47) * M & F; h = (h ^ q) * M & F
    if L % 8: h = (h ^ int.from_bytes(d[L - L % 8:], 'little')) * M & F
    h = (h ^ h >> 47) * M & F; return h ^ h >> 47
STOP = set('the of in and here something new a'.split()); kept, T = [], []
for j, w in enumerate(WORDS):
    vs = [VEC[ROW[h64(q)]] for q in re.split(r"[\s\-/]+", w.lower().replace('’', "'")) if q and q not in STOP and ROW.get(h64(q), -1) >= 0]; vs = [v for v in vs if v.any()]
    if vs: kept.append(j); T.append(np.mean(vs, 0))
kept = np.array(kept); fam = np.array([D[j]['fam'] for j in kept]); K = len(kept); iu = np.triu_indices(K, 1)

# ---- the test
def close(F): F = F - F.mean(0); F = F / np.linalg.norm(F, axis=1, keepdims=True); return F @ F.T
def ranks(L): r = rankdata(L[iu]); r = (r - r.mean()) / r.std(); a = np.zeros((K, K), np.float32); a[iu] = r; return a + a.T
names = ranks(close(np.array(T))); g = np.random.default_rng(SEED); inside = [np.flatnonzero(fam == f) for f in sorted(set(fam))]
soft = np.stack([gaussian_filter(i, 6)[::4, ::4].ravel() for i in IM]); print(K, 'names,', len(iu[0]), 'pairs')
for label, F in (('an eye that learned from photographs', look(P)), ('the same eye before it learned', look(RAW)), ('plain overlap of the drawings', soft)):
    a = ranks(close(F[kept])); real = (a * names).sum() / (K * (K - 1))
    for within in (False, True):
        sh = []
        for _ in range(10000):
            p = np.arange(K)
            if within:
                for f in inside: p[f] = g.permutation(f)
            else: p = g.permutation(K)
            sh.append((a * names[p][:, p]).sum() / (K * (K - 1)))
        print(f'{label:38s} {"inside chapters" if within else "all names":16s} link {real:+.3f}, stronger than {100 * np.mean(np.array(sh) < real):.1f} in 100 shuffles')
