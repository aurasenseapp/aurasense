#!/usr/bin/env python3
"""A QUIET REPORT, THE PUBLIC SAMPLE · Build 285 · 26 December 2026 · the founder with Claude
What the page promises: it runs no script, every finding says how it is known, every source has a link, it says what it couldn't find out,
it sells nothing, it claims no one's blessing, and it reads well at every size.   Run: python3 tests/pages/check_quiet_report.py"""
import os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); R = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read(); n = bad = 0
def check(ok, what, more=''):
    global n, bad; n += 1; bad += not ok; print(('  ok   ' if ok else '  FAIL ') + what + ('' if ok else f'  → {more}'))
P = R('quiet-report.html'); body = P[P.index('<body>'):]
check('<script' not in P and "default-src 'none'" in P and 'connect-src' not in P, 'it runs no script and asks for nothing')
check(body.count('class="it"') == 5 and all('class="tag"' in x for x in body.split('class="it"')[1:]), 'every finding says how it is known')
check(all(x in P for x in ('What we couldn’t find out', 'A map can’t hear', 'Nobody has gone there for it', 'It wasn’t made with English Heritage', 'nobody paid for it', 'Meet the AMBAs')), 'it says what it doesn’t know, who made it, and who didn’t')
src = body[body.index('class="src"'):]; check(len(re.findall(r'href="https://', src)) >= 14, 'every source has a link', len(re.findall(r'href="https://', src)))
check(not re.search(r'\$|£|CA\$|Buy|Order now', body), 'it sells nothing'); check('rel="canonical" href="https://www.aurasense.app/quiet-report"' in P and os.path.isfile(os.path.join(ROOT, 'quiet-report-share.jpg')), 'it has one true address, and a picture')
for f, w in (('sitemap.xml', '/quiet-report<'), ('llms.txt', '/quiet-report)'), ('about.html', 'href="/quiet-report"'), ('sense-before-you-sign.html', 'href="/quiet-report"')): check(w in R(f), f'{f} knows about it')
for h in sorted(set(re.findall(r'href="/([a-z-]+)"', P))): check(h == 'm' or os.path.isfile(os.path.join(ROOT, h + '.html')), f'/{h} is there')
check(not re.search(r'Cochrane', P) and '<!--email_off-->' in P, 'nothing private in it, and our address can be read')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w in (320, 390, 768, 1280):
        p = b.new_page(viewport={'width': w, 'height': 844}); p.goto('file://' + os.path.join(ROOT, 'quiet-report.html')); m = p.evaluate("[document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('main p,main li,main h3')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).length, [...document.querySelectorAll('main .btn')].filter(e=>e.getBoundingClientRect().height<47).length]"); check(m == [0, 0, 0], f'{w} wide: large, clear, easy to touch', m)
    b.close()
print('\nALL CLEAR' if not bad else f'\n{bad} of {n} FAILED'); sys.exit(1 if bad else 0)
