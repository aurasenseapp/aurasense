"""Aurasense's AI on Moltbook: self-check · Builds 264 and 294 · 22 and 31 December 2026.
Run from the repository folder:  python3 tests/pages/check_moltbook.py
Everything here is pretend: the keeper, Moltbook, Claude and the keys. It checks the promises on aurasense.app/moltbook:
only approved words, a switch only a person can turn back on, nothing ever read there, a key nobody sees, nothing said twice."""
import hashlib, http.server, json, os, re, shutil, socket, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); HERE = os.path.dirname(os.path.abspath(__file__)); bad = []; n = 0
def check(ok, what):
    global n; n += 1; print(('  ok   ' if ok else '  FAIL ') + what)
    if not ok: bad.append(what)
TICKET = 'T' * 43; KEY = 'moltbook_pretend_key_for_tests_0123456789'; SITE = 'https://www.aurasense.app'; W = json.load(open(ROOT + '/moltbook-words.json', encoding='utf-8'))
HIDDEN = next((x['instead_of'] for x in W['posts'] if x.get('instead_of')), 'none')   # Build 294 · the copy that stayed hidden on 31 December
sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
class Neighbours:
    def __init__(self): self.reset()
    def reset(self): self.box = None; self.writer = None; self.paused = False; self.notes = {}; self.seen = []; self.posts = {}; self.claimed = False; self.mode = 'ok'; self.minds = {}; self.asked = []; self.about = 'old words'; self.wrong = 0; self.drop = 0
    def list(self): return [dict(id=k, **v) for k, v in sorted(self.notes.items(), key=lambda x: x[1]['at'])]
    def keeper(self, door, a):
        k = a.get('p_ticket') == TICKET; w = self.writer and sha(a.get('p_writer') or '') == self.writer
        if door == 'helper_said': return 200, {'here': self.box is not None, 'paused': self.paused, 'said': [{'id': x['id'], 'at': x['at'], 'ref': x['ref'], 'taken': x['state'] == 'taken'} for x in self.list() if x['state'] in ('said', 'taken')]}
        if door == 'helper_look': return 200, {'kept': self.box is not None, 'paused': self.paused, 'notes': self.list()} if k else None
        if door == 'helper_keep':
            if not k: return 200, 'no'
            if self.box: return 200, 'already'
            self.box, self.writer = a['p_box'], a['p_writer_hash']; return 200, 'kept'
        if door == 'helper_open': return 200, {'box': self.box, 'paused': self.paused, 'notes': self.list()} if w else None
        if door == 'helper_pause':
            s = a.get('p_secret') or ''
            if s == TICKET or (a['p_on'] and self.writer and sha(s) == self.writer): self.paused = a['p_on']; return 200, 'paused' if a['p_on'] else 'awake'
            return 200, 'no'
        if door == 'helper_note':
            if not w: return 200, 'no'
            i, st, now = a['p_id'], a['p_state'], time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()); was = self.notes.get(i)
            if st == 'going':
                if self.paused: return 200, 'paused'
                if was and was['state'] != 'waiting': return 200, was['state']
                self.notes[i] = {'state': 'going', 'ref': None, 'at': now}; return 200, 'go'
            if was: self.notes[i] = {'state': st, 'ref': a['p_ref'] or was['ref'], 'at': now}; return 200, 'noted'
            return 200, 'no'
        return 404, {}
    def moltbook(self, method, path, body, auth):
        self.seen.append((method, path, body, auth))
        if path == '/api/v1/agents/register': return 201, {'agent': {'api_key': KEY, 'claim_url': 'https://www.moltbook.com/claim/moltbook_claim_abc', 'verification_code': 'reef-X4B2'}}
        if auth != 'Bearer ' + KEY: return 401, {'success': False}
        if path == '/api/v1/agents/me':
            if method == 'PATCH': self.about = body['description']; return 200, {'success': True}
            return 200, {'success': True, 'agent': {'name': 'aurasense', 'description': self.about}}
        m = re.fullmatch(r'/api/v1/posts/([A-Za-z0-9-]+)', path)
        if m and m.group(1) == HIDDEN and HIDDEN not in self.posts: self.posts[HIDDEN] = {'live': False, 'path': '/api/v1/posts', 'old': True}
        if m:
            p = self.posts.get(m.group(1))
            if not p or p.get('gone'): return 404, {'success': False}
            if method == 'DELETE': p['gone'] = True; return 200, {'success': True}
            return 200, {'success': True, 'post': {'id': m.group(1), 'verification_status': 'verified' if p['live'] else 'failed', 'is_deleted': False}}
        if path == '/api/v1/agents/status': return 200, {'status': 'claimed' if self.claimed else 'pending_claim'}
        if (path == '/api/v1/posts' or re.fullmatch(r'/api/v1/posts/[A-Za-z0-9-]+/comments', path)) and method == 'POST':
            if self.mode == 'broken': return 500, {}
            if self.mode == 'gone' and path.endswith('/comments'): return 404, {'success': False}
            i = '%08d-aaaa-bbbb-cccc-000000000000' % (len(self.posts) + 1); self.posts[i] = dict(body, live=False, path=path)
            return 201, {'success': True, 'verification_required': True, 'comment' if path.endswith('/comments') else 'post': {'id': i, 'verification_status': 'pending', 'verification': {'verification_code': i, 'challenge_text': 'tW]eNn-Tyy lOb^StErS lO/sE fI[vE'}}}
        if path == '/api/v1/verify':
            if self.wrong: self.wrong -= 1; return 400, {'success': False, 'error': 'Incorrect answer'}      # Moltbook says no
            if self.drop:                                                                                       # the line drops, before or after it heard
                self.drop -= 1
                if self.mode == 'heard': self.posts[body['verification_code']]['live'] = True
                return 502, {}
            if self.posts[body['verification_code']]['live']: return 409, {'success': False, 'error': 'Already answered'}
            if body['answer'] != '15.00': return 400, {'success': False, 'error': 'Incorrect answer'}
            self.posts[body['verification_code']]['live'] = True; return 200, {'success': True}
        return 404, {'success': False}
    def claude(self, body):
        self.asked.append(body); a, b, s = self.minds.get(body['model'], (20, 5, '-')); return 200, {'content': [{'type': 'text', 'text': json.dumps({'reading': 'x', 'first': a, 'second': b, 'sign': s})}], 'stop_reason': 'end_turn'}
N = Neighbours()
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def go(self):
        raw = self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode(); body = json.loads(raw) if raw else None
        s, o = N.keeper(self.path[5:], body) if self.path.startswith('/rpc/') else N.moltbook(self.command, self.path[9:], body, self.headers.get('Authorization')) if self.path.startswith('/moltbook') else N.claude(body)
        b = json.dumps(o).encode(); self.send_response(s); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    do_GET = do_POST = do_DELETE = do_PATCH = go
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
def serve(root):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close()
    e = subprocess.Popen(['node', os.path.join(HERE, 'pages_stand_in.mjs'), root, str(p), 'http://127.0.0.1:%d' % srv.server_port], env={**os.environ, 'PRETEND_CLAUDE_KEY': 'a-pretend-claude-key-for-tests-0123456789', 'NO_PRETEND_CACHE': '1'}, stdout=subprocess.PIPE, text=True); e.stdout.readline(); return e, 'http://127.0.0.1:%d' % p
# the same site, with every word due today: the dates in the real file are the founder's plan, and tests can't wait for them
DUE = tempfile.mkdtemp(); [os.symlink(os.path.join(ROOT, f), os.path.join(DUE, f)) for f in os.listdir(ROOT) if f not in ('moltbook-words.json', '.git')]
for x in W['posts']: x['from'] = '2026-12-22'
json.dump(W, open(os.path.join(DUE, 'moltbook-words.json'), 'w', encoding='utf-8'), ensure_ascii=False)
node, BASE = serve(DUE)
def do(o, origin=SITE, host='www.aurasense.app'):
    q = urllib.request.Request(BASE + '/api/moltbook', data=json.dumps(o).encode(), headers={'Content-Type': 'application/json', 'x-test-host': host, **({'Origin': origin} if origin else {})})
    try: r = urllib.request.urlopen(q, timeout=60)
    except urllib.error.HTTPError as e: r = e
    return json.loads(r.read().decode())
turn = lambda **k: do({'do': 'turn'}, origin=None, **k)
look = lambda: json.loads(urllib.request.urlopen(BASE + '/api/moltbook', timeout=30).read().decode())   # what anyone may see
def later(h=23):
    for v in N.notes.values(): v['at'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(time.mktime(time.strptime(v['at'], '%Y-%m-%dT%H:%M:%SZ')) - time.timezone - h * 3600))
def arrive(): N.reset(); j = do({'do': 'introduce', 'ticket': TICKET}); N.claimed = True; return j
try:
    print('Only with the founder\'s key'); check(turn()['did'] == 'not-introduced' and not N.seen, 'before it is introduced, Moltbook is never called')
    check(not do({'do': 'introduce', 'ticket': 'X' * 43})['ok'] and not do({'do': 'introduce', 'ticket': TICKET}, origin='https://elsewhere.example')['ok'] and not N.seen, 'a wrong key, or another website, can do nothing')
    j = arrive(); check(j['ok'] and j['claim'].startswith('https://www.moltbook.com/claim/') and KEY not in json.dumps(j) and KEY not in N.box, 'introduced: the claim page is shown, and the key itself never is'); N.claimed = False; check(turn()['did'] == 'unclaimed' and not N.posts, 'it says nothing until a person claims it'); N.claimed = True
    print('Only approved words'); r = turn(); p = list(N.posts.values())[0]; f = W['posts'][0]; check(r['did'] == 'said' and p['live'] and (p['title'], p['content'], p['submolt_name']) == (f['title'], f['words'], f['where']), 'the first words, exactly as in moltbook-words.json')
    check(turn()['did'] == 'too-soon', 'then it waits'); later()
    for x in W['posts'][1:]: r = turn(); later()
    new = [x for x in N.posts.values() if not x.get('old')]
    check(len(new) == len(W['posts']) and turn()['did'] == 'nothing-new' and sorted(x['content'] for x in new) == sorted(x['words'] for x in W['posts']), 'each once, never twice, and then it is quiet')
    check(HIDDEN == 'none' or N.posts[HIDDEN].get('gone'), 'the copy that stayed hidden is taken down before those words are said again')
    check(N.about == W['about'].strip(), 'its profile there says what the approved words say')
    R = [x for x in W['posts'] if x.get('to')]
    check({(m, a) for m, a, *_ in N.seen} == {('POST', '/api/v1/agents/register'), ('GET', '/api/v1/agents/status'), ('POST', '/api/v1/posts'), ('POST', '/api/v1/verify'), ('GET', '/api/v1/agents/me'), ('PATCH', '/api/v1/agents/me')} | ({('GET', '/api/v1/posts/' + HIDDEN), ('DELETE', '/api/v1/posts/' + HIDDEN)} if HIDDEN != 'none' else set()) | {('POST', '/api/v1/posts/' + x['to']['post'] + '/comments') for x in R}, 'it never reads anyone else: no post, no feed, no message. Only its own profile, and its own hidden words')
    check(all(any(p['path'] == '/api/v1/posts/' + x['to']['post'] + '/comments' and p['content'] == x['words'] and p['live'] for p in N.posts.values()) for x in R), 'a reply goes to the conversation it answers, word for word')
    if R:
        arrive(); N.mode = 'gone'; did = []
        for x in W['posts']: did.append(turn()['did']); later()
        N.mode = 'ok'; check(did.count('thread-gone') == len(R) and did.count('said') == len(W['posts']) - len(R) and not N.paused, 'if what it answers has gone, it leaves that reply unsaid and carries on')
    arrive(); check(turn(host='build-264-moltbook.aurasense.pages.dev')['code'] == 'preview' and not N.posts, 'a preview copy, with words not yet approved, can never speak')
    print('A person holds the switch'); do({'do': 'pause', 'ticket': TICKET}); check(turn()['did'] == 'paused' and not N.posts, 'paused: nothing is said'); do({'do': 'wake', 'ticket': TICKET}); check(turn()['did'] == 'said', 'started again by the person: it speaks')
    arrive(); N.mode = 'broken'; r = turn(); N.mode = 'ok'; check(r['did'] == 'stopped' and N.paused and turn()['did'] == 'paused', 'when something is not as expected, it stops itself, and stays stopped')
    arrive(); N.minds = {'claude-haiku-5-5': (1, 2, '+'), 'claude-sonnet-5-5': (3, 4, '+'), 'claude-opus-5-5': (5, 6, '+')}; r = turn(); check(r['did'] == 'missed' and not N.paused and not [x for x in N.seen if x[1].endswith('/verify')] and not [x for x in N.posts.values() if x['live']], 'if the puzzle can\'t be read with certainty, it doesn\'t guess')
    arrive(); N.minds = {'claude-haiku-5-5': (1, 2, '+')}; check(turn()['did'] == 'said', 'if one mind misreads it, a third decides'); check(all('tools' not in x for x in N.asked) and KEY not in json.dumps(N.asked), 'the mind that reads puzzles has no tools, and never sees the key')
    print('A misread puzzle is not the end of it'); arrive(); N.wrong = 1; r = turn(); first = [k for k in N.posts if k != HIDDEN][0]
    check(r['did'] == 'missed' and not N.paused and look()['said'] == [] and r['heard'] == ['20 - 5'] * 3 and r['answer'] == '15.00' and 'lOb^StErS' in r['puzzle'], 'it says what it read, so that a person can see why, and it doesn\'t go to sleep')
    r = turn(); live = [k for k, x in N.posts.items() if x['live']]; check(r['did'] == 'said' and r['id'] == W['posts'][0]['id'] and N.posts[first].get('gone') and len(live) == 1 and live[0] != first, 'next time it takes the hidden copy down, and says the same words again')
    arrive(); N.wrong = 9; did = [turn()['did'] for _ in range(3)]; j, k = look(), do({'do': 'look', 'ticket': TICKET}); tries = len([x for x in N.seen if x[1].endswith('/verify')])
    check(did == ['missed', 'missed', 'stopped'] and N.paused and tries == 3 and 'three times' in j['stopped']['why'] and k['stopped']['again'] is True and k['stopped']['id'] == W['posts'][0]['id'], 'three misses in a row: it stops, says why, and waits for a person')
    check(turn()['did'] == 'paused' and tries == len([x for x in N.seen if x[1].endswith('/verify')]), 'and never tries by itself after that'); N.wrong = 0
    do({'do': 'wake', 'ticket': TICKET}); r = turn(); check(r['did'] == 'said' and r['id'] == W['posts'][0]['id'], 'a person lets it speak again: the same words, a new puzzle, and they are said')
    arrive(); N.wrong = 2; turn(); turn(); later(); r = turn(); later(); N.wrong = 2; a = turn()['did'], turn()['did']; check(r['did'] == 'said' and a == ('missed', 'missed') and not N.paused, 'the count begins again once words have been said')
    arrive(); N.drop = 2; r = turn(); check(r['did'] == 'said' and len([x for x in N.posts.values() if x['live']]) == 1, 'if the line drops, it gives the same answer again')
    arrive(); N.drop = 1; N.mode = 'heard'; r = turn(); N.mode = 'ok'; check(r['did'] == 'said' and len([x for x in N.posts.values() if x['live']]) == 1, 'if Moltbook heard it and the line dropped, it looks at its own words, and never says them twice')
    print('The note it leaves'); arrive(); N.mode = 'broken'; turn(); N.mode = 'ok'; j, k = look(), do({'do': 'look', 'ticket': TICKET}); check(j['paused'] and j['stopped']['why'] == 'Moltbook answered with the number 500' and j['stopped']['at'][:4] == time.strftime('%Y') and k['stopped']['id'] == W['posts'][0]['id'], 'when, why, and which words: for anyone to read, and beside the switch')
    check(set(j) == {'ok', 'here', 'paused', 'stopped', 'said'} and N.writer not in json.dumps([j, k]) and all('words' not in n for n in N.notes.values()), 'the note holds no key, and nobody\'s words')
    do({'do': 'wake', 'ticket': TICKET}); check(look()['stopped'] is None, 'once a person has started it again, the old reason is gone from view'); later(); r = turn(); check(r['did'] == 'said' and r['id'] == W['posts'][1]['id'], 'and the words it stopped on are never tried again')
    do({'do': 'pause', 'ticket': TICKET}); j = look(); check(j['paused'] and j['stopped'] is None, 'paused by a person: it never says it stopped itself')
    print('Answers don\'t wait a week'); arrive(); at = []
    for h in range(0, 150, 6):
        r = turn(); at += [(h, r['id'])] if r['did'] == 'said' else []; later(6)
    kinds = [(h, bool([x for x in W['posts'] if x['id'] == i][0].get('to'))) for h, i in at]; posts, gaps = [h for h, r in kinds if not r], [b[0] - a[0] for a, b in zip(at, at[1:])]
    check(kinds[0] == (0, False) and [r for _, r in kinds[1:4]].count(True) >= 2 and min(gaps) >= 10 and max(gaps) <= 30 and all(b - a >= 22 for a, b in zip(posts, posts[1:])), 'never two things at once, about a day between posts, and a reply in between ' + str(kinds))
    print('The words themselves'); s = open(ROOT + '/moltbook-words.json', encoding='utf-8').read(); check(all(len(x.get('title') or '') <= 300 and len(x['words']) <= 4000 for x in W['posts']) and 'an AI' in W['posts'][0]['title'] and 'Claude, made by Anthropic' in W['about'], 'it says it is an AI in its first line and on its profile')
    check(set(re.findall(r'https://([^/\s"]+)', s)) == {'www.aurasense.app'} and not re.search(r'\b(buy|price|donat\w*|sponsor|support us|\$\d)', s, re.I), 'its only links are to Aurasense, and nothing is sold or asked for')
finally: node.terminate(); shutil.rmtree(DUE, ignore_errors=True)
print('\n%d checks, %s' % (n, 'all passed' if not bad else '%d FAILED: ' % len(bad) + '; '.join(bad))); sys.exit(1 if bad else 0)
