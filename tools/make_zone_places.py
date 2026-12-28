#!/usr/bin/env python3
"""WHERE A PHONE'S CLOCK SAYS IT IS · Build 283 · 25 December 2026 · the founder with Claude
Makes /towns/zones.json: the main place of each time zone, so that when two towns share a name the nearer one is listed first.
It is looked up on the phone itself, and nothing about the phone is sent. From the tz database, which is in the public domain.
Run it when a new time zone is made:  python3 tools/make_zone_places.py"""
import json, os, re
Z = '/usr/share/zoneinfo/'
def deg(s):
    n = len(s) - 1; k = 2 if n in (4, 6) else 3; v = int(s[1:1 + k]) + int(s[1 + k:3 + k]) / 60 + (int(s[3 + k:]) / 3600 if n > k + 2 else 0)
    return round(-v if s[0] == '-' else v, 1)
out = {}
for f in ('zone1970.tab', 'zone.tab'):
    for l in open(Z + f, encoding='utf-8'):
        if l[0] == '#': continue
        _, at, name = l.rstrip('\n').split('\t')[:3]; a, b = re.match(r'([+-]\d+)([+-]\d+)$', at).groups(); out[name] = [deg(a), deg(b)]
links = [l.split()[1:3] for l in open(Z + 'tzdata.zi', encoding='utf-8') if l.startswith('L ')]
for _ in range(3):
    for target, alias in links:
        if target in out: out.setdefault(alias, out[target])
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'towns', 'zones.json')
open(p, 'w').write(json.dumps(out, separators=(',', ':'), sort_keys=True)); print(len(out), 'time zones,', os.path.getsize(p), 'bytes')
