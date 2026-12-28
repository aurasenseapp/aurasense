/* REPORT THIS, AND KNOW WE HEARD · Build 266 · 23 December 2026 · the founder with Claude
   the founder, 23 December: "who hasn't been asked yet?" This is the empty chair made real: a small door on every light and
   every gift, for someone who was never asked. One tap is enough. No name, no email, no sign-up.
   · For the most serious reasons a light is hidden from everyone at once, while a person looks. There are limits, kept by
     the keeper itself, so nobody can use this to hide lights they only dislike. "Hide it on this phone" is there for that.
   · Danger to life always shows a real person first.
   · Whoever tells us holds a private note: a key made here, on their own phone. With it they see the answer, or take it back.
   · Whoever left the light is never told who told us, or whether anyone did.
   Drawn in its own sealed corner of the page, so no page's look can break it. Everything is placed as plain text. */
(function () {
'use strict';
if (window.AS_REPORT) return;
var KEEP = 'as_heard', UNSEEN = 'as_unseen', KEYRE = /^[A-Za-z0-9_-]{22}$/, HOME = 'https://www.aurasense.app', MAIL = 'hello@aurasense.app';
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/* ── small helpers ── */
function make(tag, cls, words) { var e = document.createElement(tag); if (cls) e.className = cls; if (words != null) e.textContent = String(words); return e; }
function add(to) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) to.appendChild(arguments[i]); return to; }
function button(cls, words, go) { var b = make('button', cls, words); b.type = 'button'; b.addEventListener('click', go); return b; }
function link(cls, words, href, out) { var a = make('a', cls, words); a.href = href; if (out) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; }
function lines(cls, list) { var u = make('ul', cls); list.forEach(function (x) { var li = make('li'); (Array.isArray(x) ? x : [x]).forEach(function (y) { li.appendChild(typeof y === 'string' ? document.createTextNode(y) : y); }); u.appendChild(li); }); return u; }
function load(k) { try { var a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function save(k, a) { try { if (a.length) localStorage.setItem(k, JSON.stringify(a)); else localStorage.removeItem(k); return true; } catch (e) { return false; } }
function day(iso) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso)), d = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(iso); if (isNaN(d)) return 'three days from now'; try { return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return String(iso).slice(0, 10); } }
function newKey() { var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-', r = crypto.getRandomValues(new Uint8Array(22)), s = ''; for (var i = 0; i < 22; i++) s += A[r[i] & 63]; return s; }
function phone() { return /iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent) ? 'phone' : 'device'; }
function apple() { return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }

/* ── the notes kept on this phone: the key, what it was about, and the day. Never the words of a light ── */
function notes() { return load(KEEP).filter(function (n) { return n && KEYRE.test(String(n.k)) && typeof n.w === 'string'; }).slice(-20); }
function keepNote(k, what) { var a = notes().filter(function (n) { return n.k !== k; }); a.push({ k: k, w: what, t: Date.now() }); return save(KEEP, a.slice(-20)); }
function dropNote(k) { return save(KEEP, notes().filter(function (n) { return n.k !== k; })); }
function unseen() { return load(UNSEEN).filter(function (x) { return UUID.test(String(x)); }); }
function hideHere(id) { if (!UUID.test(String(id))) return false; var a = unseen(); if (a.indexOf(id) < 0) a.push(id); return save(UNSEEN, a.slice(-300)); }

/* ── the keeper ── */
function ask(door, body) {
  var G = window.AURASENSE_GATE;
  if (!G || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(String(G.url)) || !G.key) return Promise.resolve({ no: 'closed' });
  var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
  return fetch(G.url + '/rest/v1/rpc/' + door, { method: 'POST', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl ? ctl.signal : undefined,
    headers: { apikey: G.key, Authorization: 'Bearer ' + G.key, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
    .then(function (r) { return r.text().then(function (x) { var j = null; try { j = JSON.parse(x); } catch (e) { j = null; }
      if (r.ok) return { yes: j };
      return { no: r.status === 404 ? 'closed' : j && j.code === '53400' ? 'many' : 'refused' }; }); })
    .catch(function () { return { no: 'away' }; }).then(function (x) { clearTimeout(t); return x; });
}

/* ── the words ── */
var THING = { light: 'light', event: 'event', answer: 'answer', gift: 'gift', ai: 'something our AI said', other: 'something else' };
var WHY = [['person', 'It points to someone, or to a home'], ['cruel', 'It’s cruel, or it threatens someone'], ['child', 'It could harm a child'], ['danger', 'Someone may be in danger'], ['other', 'Something else is wrong']];
var SORRY = { away: 'Aurasense can’t be reached just now, so nothing was sent.', many: 'A lot has come in very quickly, so this door is resting for a while.', closed: 'This door isn’t open yet, so nothing was sent.', refused: 'That didn’t go through, so nothing was sent.' };
function restLine(n, what) {
  if (n.state !== 'gone' && n.rest == null) return 'A person will read what you’ve told us.';
  if (n.state === 'gone' || n.rest === 'gone') return what === 'gift' ? 'This gift is no longer kept here.' : 'It’s no longer here.';
  if (what === 'gift') return n.rest === 'shown' ? 'The gift still opens for now, until a person has looked.' : 'This gift no longer opens, for anyone who has its link.';
  if (n.rest === 'looking' || n.rest === 'taken') return 'It’s hidden from everyone now, while a person looks at it.';
  if (n.rest === 'shown') return n.looked ? 'A person has looked at this before, and kept it. Because you asked, a person will look again.' : 'It stays where it is for now. A person will look at it.';
  return 'A person will read what you’ve told us.';
}
function helpLines() {
  return lines('plain', [
    ['In immediate danger: call ', link('', '911', 'tel:911'), ', or your local emergency number.'],
    ['In Canada or the US: call or text ', link('', '988', 'tel:988'), ', any time.'],
    ['Anywhere else: ', link('', 'findahelpline.com', 'https://findahelpline.com', true)]]);
}
function extra(what, why) {
  if (why === 'child') return ['If a child is being hurt or exploited, please tell the police too. Online, in Canada: ', link('', 'cybertip.ca', 'https://www.cybertip.ca', true), '. In the US: ', link('', 'report.cybertip.org', 'https://report.cybertip.org', true), '.'];
  if (what === 'gift') return ['To stop more of these, block the sender in the app it came from. If you feel unsafe, call 911 or your local emergency number.'];
  if (why === 'cruel') return ['If you feel unsafe, call 911 or your local emergency number.'];
  return null;
}
function para(cls, parts) { var p = make('p', cls); parts.forEach(function (x) { p.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); return p; }
function mailLink(o, words) {
  var body = 'What it was: ' + THING[o.what] + (o.target ? '\nIts number: ' + o.target : '') + '\n\nWhat was wrong:\n' + (words || '');
  return link('btn alt', 'Write to ' + MAIL, 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Report this') + '&body=' + encodeURIComponent(body));
}

/* ── the note: where the answer will be ── */
function noteUrl(k) { return HOME + '/tell-us#note=' + k; }
function copy(words, b, was) {
  function done(ok) { b.textContent = ok ? 'Copied' : 'Hold your finger on the link below to copy it'; if (!ok && !b.shown) { b.shown = true; b.parentNode.insertBefore(link('url', words, words), b.nextSibling); } setTimeout(function () { b.textContent = was; }, ok ? 2000 : 6000); }
  function old() { var a = document.createElement('textarea'), ok = false; a.value = words; a.setAttribute('readonly', ''); a.className = 'off-screen'; b.parentNode.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(words).then(function () { done(true); }, function () { done(old()); }); else done(old());
}
function noteKeeper(k, kept) {
  var box = make('div', 'part'), url = noteUrl(k), was = 'Copy my private link', c = button('btn alt', was, function () { copy(url, c, was); });
  add(box, make('h3', '', 'Your answer will wait at a private link'), c);
  if (navigator.share) add(box, button('btn alt', 'Send it to myself', function () { try { navigator.share({ title: 'My note to Aurasense', url: url }).catch(function () {}); } catch (e) {} }));
  add(box, make('p', 'quiet', kept ? 'It’s kept on this ' + phone() + ' too, at aurasense.app/tell-us.' + (apple() ? ' An iPhone can forget that after a week, so the link is safer.' : '') : 'This ' + phone() + ' wouldn’t keep it, so please copy the link.'));
  return box;
}
function moreWords(k) {
  var hold = make('div', 'hold'); hold.appendChild(button('btn alt', 'Add a few words', function () { hold.textContent = ''; var f = moreForm(k); hold.appendChild(f); f.querySelector('textarea').focus(); })); return hold;
}
function moreForm(k) {
  var box = make('div', 'part'), id = 'more-' + k.slice(0, 6), l = make('label', '', 'Anything to add? Only if you’d like to.'), t = make('textarea'), say = make('p', 'quiet');
  l.htmlFor = id; t.id = id; t.rows = 3; t.maxLength = 1000; t.placeholder = 'Please leave out names and addresses.'; say.setAttribute('role', 'status');
  var b = button('btn alt', 'Add these words', function () {
    var w = t.value.trim(); if (!w) { t.focus(); return; } b.disabled = true; say.textContent = 'One moment…';
    ask('tell_us_more', { p_key: k, p_words: w }).then(function (x) { b.disabled = false; say.textContent = x.yes ? 'Added. Thank you.' : x.no === 'away' ? 'Aurasense can’t be reached just now. Please try again.' : 'A person has already looked, so words can’t be added now.'; });
  });
  return add(box, l, t, b, say);
}

/* ── the steps, the same in the sheet and on the page ── */
function heard(root, o, why, k, n, fin) {
  root.textContent = '';
  var h = make('h2', '', 'We’ve heard you.'); h.tabIndex = -1; h.id = 'as-r-t';
  add(root, h, make('p', 'rest', restLine(n, o.what)));
  if (n.state === 'gone') { add(root, make('p', '', 'There’s nothing more to do. Thank you for telling us.'), button('btn go', 'Close', fin)); h.focus(); return; }
  var when = make('p'); add(when, document.createTextNode('A person will look, and you’ll have an answer by '), make('strong', '', day(n.by)), document.createTextNode('.'));
  add(root, when, make('p', '', o.what === 'gift' ? 'Whoever sent it isn’t told. We don’t know who you are, and we don’t ask.' : 'Whoever left it is never told who reported it, or whether anyone did. We don’t know who you are, and we don’t ask.'));
  var x = extra(o.what, why); if (x) add(root, para('care', x));
  add(root, noteKeeper(k, keepNote(k, o.what)), o.said ? null : moreWords(k), button('btn go', 'Close', fin));
  var u = button('text', 'I pressed this by mistake', function () {
    u.disabled = true; ask('tell_us_undo', { p_key: k }).then(function (r) {
      if (!r.yes) { u.disabled = false; u.textContent = 'That didn’t go through. Try again'; return; }
      dropNote(k); root.textContent = ''; var t = make('h2', '', 'Taken back.'); t.tabIndex = -1; t.id = 'as-r-t';
      add(root, t, make('p', '', o.target ? (r.yes.rest === 'shown' ? 'Everything is as it was before.' : 'Your report is gone. Someone else has also told us about this, so a person will still look.') : 'Your words are gone. Nobody will read them.'), button('btn go', 'Close', fin));
      if (o.onUndo && r.yes.rest === 'shown') o.onUndo(); t.focus(); }); });
  add(root, u); h.focus();
}
function send(root, o, why, words, back, fin, key) {
  var k = key || newKey(); root.textContent = '';
  var w = make('p', 'wait', 'One moment…'); w.setAttribute('role', 'status'); add(root, w);
  ask('tell_us', { p_what: o.what, p_target: o.target || null, p_why: why, p_words: words || null, p_key: k }).then(function (r) {
    if (r.yes && r.yes.state) { o.said = !!words; if (o.onSent) o.onSent(); if (o.onHidden && (r.yes.rest === 'looking' || r.yes.rest === 'taken' || r.yes.rest === 'gone')) o.onHidden(); heard(root, o, why, k, r.yes, fin); return; }
    root.textContent = ''; var h = make('h2', '', 'Not sent yet'); h.tabIndex = -1; h.id = 'as-r-t';
    add(root, h, make('p', '', SORRY[r.no] || SORRY.refused), r.no === 'away' || r.no === 'refused' ? button('btn go', 'Try again', function () { send(root, o, why, words, back, fin, k); }) : null,
      make('p', '', 'You can write to us instead, and we’ll act on it in the same way:'), mailLink(o, words), button('text', 'Back', back)); h.focus();
  });
}
function danger(root, o, words, back, fin) {
  root.textContent = ''; var h = make('h2', '', 'First, a real person'); h.tabIndex = -1; h.id = 'as-r-t';
  add(root, h, make('p', '', 'If someone may be in danger now, please don’t wait for us.'), helpLines(),
    make('p', '', o.what === 'gift' || o.what === 'light' || o.what === 'answer' ? 'Aurasense can’t see who left this or where they are, so we can’t call anyone for them. If you know who it is, reaching out to them can help.' : 'Aurasense can’t call anyone for you or for them.'),
    button('btn go', 'Tell Aurasense too', function () { send(root, o, 'danger', words, back, fin); }), button('text', 'Back', back)); h.focus();
}
function reasons(root, o, words, back, fin) {
  WHY.forEach(function (w) { add(root, button('pick', w[1], function () { if (w[0] === 'danger') danger(root, o, words, back, fin); else send(root, o, w[0], words, back, fin); })); });
}

/* ── the sheet: over the map, or over a gift ── */
function open(o) {
  o = o || {}; if (!THING[o.what]) return;
  if (o.target && !(o.what === 'gift' ? /^[A-Za-z0-9_-]{16}$/ : UUID).test(String(o.target))) o.target = null;
  var before = document.activeElement, host = make('div'); host.className = 'as-report-host';
  var sh = host.attachShadow({ mode: 'open' }), css = make('link'), d = document.createElement('dialog'), root = make('div', 'in'); css.rel = 'stylesheet'; css.href = '/report.css';
  d.setAttribute('aria-labelledby', 'as-r-t'); add(d, root); add(sh, css, d); document.body.appendChild(host);
  function fin() { try { d.close(); } catch (e) { gone(); } }
  function gone() { if (!host.parentNode) return; host.remove(); document.documentElement.classList.remove('as-report-open'); try { if (before && before.focus) before.focus({ preventScroll: true }); } catch (e) {} if (o.onClose) o.onClose(); }
  d.addEventListener('close', gone); d.addEventListener('click', function (ev) { if (ev.target === d) fin(); });
  ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown', 'wheel'].forEach(function (t) { host.addEventListener(t, function (ev) { ev.stopPropagation(); }, { passive: true }); });
  function first() {
    root.textContent = ''; var h = make('h2', '', 'Report this ' + (o.back ? 'answer' : THING[o.what] || '')); h.id = 'as-r-t'; h.tabIndex = -1;
    var x = button('x', '✕', fin); x.setAttribute('aria-label', 'Close'); add(root, x, h);
    if (o.words) add(root, make('p', 'which', '“' + String(o.words).slice(0, 90) + (String(o.words).length > 90 ? '…' : '') + '”')); else if (o.label) add(root, make('p', 'which', o.label));
    if (o.back) {   /* an answer to one's own gift: it came to this phone alone, so it can be let go here and now */
      add(root, make('p', '', 'This answer came only to you. Nobody else can open it.'), o.onForget ? button('btn alt', 'Forget it on this ' + phone(), function () { o.onForget(); fin(); }) : null); }
    else if (o.what === 'gift' && !o.target) {   /* an old long link carries the whole gift inside itself: there is nothing kept here to close */
      add(root, make('p', '', 'This gift travels inside its own link, so nothing of it is kept at Aurasense. Delete the message it came in, and it’s gone.')); }
    else if (o.what === 'gift') add(root, make('p', '', 'Its link will stop opening, for everyone. If you may need to show it to someone, take a picture of the screen first.'));
    add(root, make('p', '', 'What’s wrong with it? One tap is enough. No name needed.')); reasons(root, o, '', first, fin);
    if (o.what === 'light' && o.target) {
      var m = make('div', 'mine'); add(m, make('p', '', 'If you’d simply rather not see it:'), button('btn alt', 'Hide it on this ' + phone() + ' only', function () {
        var ok = hideHere(o.target); root.textContent = ''; var t = make('h2', '', ok ? 'Hidden here.' : 'It couldn’t be hidden'); t.id = 'as-r-t'; t.tabIndex = -1;
        add(root, t, make('p', '', ok ? 'You won’t see it on this ' + phone() + ' again. It stays on the map for others, and nobody is told.' : 'This ' + phone() + ' wouldn’t keep the choice.'), button('btn go', 'Close', fin)); t.focus(); if (ok && o.onHidden) o.onHidden(); })); add(root, m); }
    h.focus();
  }
  var shown = false;
  function show() { if (shown) return; shown = true; document.documentElement.classList.add('as-report-open'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); first(); }
  css.addEventListener('load', show); css.addEventListener('error', show); setTimeout(show, 1500);
}

window.AS_REPORT = { open: open, unseen: unseen, notes: notes, dropNote: dropNote, ask: ask, day: day, make: make, add: add, button: button, link: link, lines: lines, para: para, helpLines: helpLines, reasons: reasons, send: send, restLine: restLine, THING: THING, WHY: WHY, KEYRE: KEYRE, phone: phone };
})();
