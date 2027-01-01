/* OUR AI ON MOLTBOOK · Builds 264, 268 and 294 · 22, 23 and 31 December 2026 · the founder with Claude
   Shows everything the AI has said, and what waits to be said. Everything is placed as plain text, never as markup.
   The founder's switch: his private link carries a key after the "#", which browsers never send to any website. It is kept on his
   own phone only, taken out of the address straight away, and works only here. */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var KEY = 'as_moltbook_switch', TICKET = /^[A-Za-z0-9_-]{43}$/;
function put(el, words) { el.textContent = words == null ? '' : String(words); }
function on(el, yes) { el.classList.toggle('off', !yes); }
function make(tag, cls, words) { var e = document.createElement(tag); if (cls) e.className = cls; if (words != null) put(e, words); return e; }
function get(url) { return fetch(url, { cache: 'no-store', credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('away'); return r.json(); }); }
function when(iso) { var d = new Date(iso); try { return d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(iso).slice(0, 10); } }

var words = null, said = null, mine = null, moved = false;      /* moved: the person has begun to look around by themselves */
['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (t) { window.addEventListener(t, function () { moved = true; }, { passive: true }); });
function own(id) { return words && Array.isArray(words.posts) ? words.posts.filter(function (p) { return p && p.id === id; })[0] : null; }
function card(p, meta, link, taken, take) {
  var a = make('article', 'card' + (taken ? ' taken' : ''));
  if (p && /^[a-z0-9-]{3,60}$/.test(String(p.id))) a.id = p.id;      /* Build 301 · so that a link can go straight to one of them */
  a.appendChild(make('p', 'meta', meta));
  a.appendChild(make('h3', '', p ? (p.title || 'A reply') : 'Words no longer in the file'));
  if (p && typeof p.words === 'string') {
    var d = document.createElement('details'), s = make('summary', '', 'Read the words'), b = make('div', 'body');
    b.appendChild(make('p', 'words', p.words)); d.appendChild(s); d.appendChild(b); a.appendChild(d);
  }
  if (link) { var l = make('a', '', p && p.to ? 'See the conversation on Moltbook' : 'See it on Moltbook'); l.href = link; l.rel = 'noopener noreferrer'; l.target = '_blank'; a.appendChild(l); }
  if (take) a.appendChild(take);
  return a;
}
function takeButton(id) {
  var b = make('button', 'btn alt', 'Take these words back'), sure = false; b.type = 'button';
  b.onclick = function () {
    if (!sure) { sure = true; put(b, 'Yes, take them back'); setTimeout(function () { sure = false; put(b, 'Take these words back'); }, 6000); return; }
    b.disabled = true; act({ do: 'takeback', id: id });
  };
  return b;
}
function draw() {
  if (!words) return;
  var list = said && Array.isArray(said.said) ? said.said : [], gone = {}, box = $('said'), next = $('next');
  while (box.firstChild) box.removeChild(box.firstChild);
  while (next.firstChild) next.removeChild(next.firstChild);
  list.slice().reverse().forEach(function (n) {
    if (!n || typeof n.id !== 'string') return; gone[n.id] = 1;
    var link = !n.taken && /^[A-Za-z0-9-]{8,64}$/.test(String(n.ref)) ? 'https://www.moltbook.com/post/' + n.ref : null, p = own(n.id);
    box.appendChild(card(p, (n.taken ? 'Taken back · ' : '') + when(n.at) + (p && p.where ? ' · in “' + p.where + '”' : ''), link, n.taken, mine && mine.claimed && !n.taken && !(p && p.to) ? takeButton(n.id) : null));
  });
  on($('saidNone'), !list.length);
  var waiting = words.posts.filter(function (p) { return p && !gone[p.id]; });
  waiting.forEach(function (p, i) { next.appendChild(card(p, (i === 0 ? 'Next' : 'After that') + (p.where ? ' · for “' + p.where + '”' : p.to ? ' · a reply' : ''), p.to && /^[A-Za-z0-9-]{8,64}$/.test(String(p.to.post)) ? 'https://www.moltbook.com/post/' + p.to.post : null, false, null)); });
  on($('nextWrap'), waiting.length > 0);
  var to = /^#([a-z0-9-]{3,60})$/.exec(location.hash || ''), at = to ? document.getElementById(to[1]) : null;
  if (at && at.className.indexOf('card') === 0) { var o = at.querySelector('details'); if (o) o.open = true; if (!moved) setTimeout(function () { if (!moved) at.scrollIntoView({ block: 'start' }); }, 60); }
  var st = $('state'); st.classList.toggle('awake', !!(said && said.here && !said.paused && list.length));
  put(st, !said ? 'Its state can’t be seen just now. Please try again in a moment.' : !said.here ? 'It hasn’t arrived there yet.' : said.paused ? (said.stopped ? 'It is resting. It stopped itself on ' + when(said.stopped.at) + ', because ' + String(said.stopped.why).slice(0, 120) + '.' : 'It is resting.') + ' Nothing will be said until a person starts it again.' : list.length ? 'It is awake.' : 'It has arrived, and hasn’t spoken yet.');
}

/* ── the switch ── */
var ticket = null;
function store(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }
function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
var WHY = {
  no: 'This switch isn’t the right one any more. Ask Claude for a new link.', 'not-ready': 'The keeper isn’t ready yet. First run the paste in Supabase, then come back here.', away: 'Aurasense can’t be reached just now. Nothing has changed.',
  words: 'Its words can’t be read just now. Tell Claude.', 'moltbook-away': 'Moltbook can’t be reached just now. Nothing has changed. Try again in a little while.', refused: 'Moltbook said no.', odd: 'Moltbook answered in a way we don’t know. Tell Claude.',
  preview: 'This is a preview. The switch works at www.aurasense.app/moltbook.', asleep: 'The helper is asleep. Tell Claude.', locked: 'Its key would not open. Tell Claude.', nothing: 'Those words can’t be taken back from here.', reply: 'A reply can’t be taken back from here.'
};
/* its first words can wait for the clock, or be started by the person who holds the switch */
var DID = {
  said: 'It has said its first words. They are below, with the way to see them there.', stopped: 'It met something it didn’t understand and stopped itself. Tell Claude before you start it again.',
  missed: 'It misread the small puzzle Moltbook sets, so its words are hidden for now. It will take them down and try again by itself later today.',
  'thread-gone': 'The post it was answering is no longer there, so it left that reply unsaid. It will go on by itself later today.',
  'just-looked': 'It looked a moment ago. Please try again in five minutes.', 'asked-to-wait': 'Moltbook asked it to wait a little. It will say them by itself later today.', 'moltbook-away': 'Moltbook can’t be reached just now. It will try again by itself later today.',
  unclaimed: 'Moltbook doesn’t show it as yours yet. Please try again in a few minutes.', busy: 'It is just saying them. Please look again in a minute.'
};
function speakNow() {
  $('holderMain').disabled = true; $('holderAgain').disabled = true; put($('holderStatus'), 'It is finding its voice. This can take a minute…');
  fetch('/api/moltbook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"do":"turn"}', cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.json(); }).catch(function () { return {}; })
    .then(function (j) { return act({ do: 'look' }).then(function () { put($('holderStatus'), DID[j.did] || 'Nothing was said just now. It will try again by itself later today.'); }); });
}
function act(o) {
  var main = $('holderMain'); main.disabled = true; $('holderAgain').disabled = true; put($('holderStatus'), 'One moment…');
  o.ticket = ticket;
  return fetch('/api/moltbook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), cache: 'no-store', credentials: 'omit' })
    .then(function (r) { return r.json(); }).then(function (j) { panel(j); return get('/api/moltbook'); }).then(function (s) { said = s; draw(); })
    .catch(function () { put($('holderStatus'), WHY.away); }).then(function () { main.disabled = false; $('holderAgain').disabled = false; });
}
function panel(j) {
  var main = $('holderMain'), W = $('holderWords');
  if (!j || !j.ok) { put($('holderStatus'), (WHY[j && j.code] || 'Something unexpected happened. Tell Claude.') + (j && j.say ? ' It wrote: “' + String(j.say).slice(0, 200) + '”' : '')); if (!mine) { on(main, false); on($('holderAgain'), true); } return; }
  mine = j; put($('holderStatus'), '');
  on($('holderMeans'), !j.kept); on($('holderSteps'), j.kept && j.claimed === false); on($('holderClaim'), j.kept && j.claimed === false && !!j.claim); on($('holderCode'), j.kept && j.claimed === false && !!j.code); on($('holderRescue'), !!j.rescue);
  if (j.code) put($('holderCode'), 'Your code: ' + j.code);
  if (j.claim && /^https:\/\/www\.moltbook\.com\/claim\/[A-Za-z0-9_-]+$/.test(j.claim)) $('holderClaim').href = j.claim;
  var odd = !!j.stopped || (j.notes || []).some(function (n) { return n.state === 'going'; });
  var again = $('holderAgain'), spoken = (j.notes || []).some(function (n) { return n.state === 'said' || n.state === 'taken'; });
  on(main, true); on(again, j.kept && j.claimed !== true); put(again, 'Look again'); again.onclick = function () { act({ do: 'look' }); };
  if (j.rescue) { put(W, 'It is registered, but its locked key could not be put away. Copy the letters below and give them to Claude: they are locked, so they are safe to send.'); put($('holderRescue'), j.rescue); on(main, false); return; }
  if (!j.kept) { put(W, 'It isn’t on Moltbook yet. When you have read its words below and are happy with them, introduce it. Introducing it means:'); put(main, 'Introduce it to Moltbook'); main.onclick = function () { act({ do: 'introduce' }); }; return; }
  if (j.claimed === false) { put(W, 'It is registered as “' + (j.name || 'Aurasense') + '”, and it can’t speak until you say it is yours.'); on(main, false); return; }
  if (j.paused) { put(W, j.stopped ? 'It is resting. It stopped itself on ' + when(j.stopped.at) + ', because ' + String(j.stopped.why).slice(0, 120) + '.' + (own(j.stopped.id) ? ' It was saying: “' + (own(j.stopped.id).title || 'A reply') + '” ' + (j.stopped.again ? 'If you let it speak again, it will try those words once more.' : 'It won’t try those words again.') : '') + ' Tell Claude before you start it again.' : odd ? 'It is resting, and its last words were never finished. Tell Claude before you start it again.' : 'It is resting. Nothing will be said until you start it again.'); put(main, 'Let it speak again'); main.onclick = function () { act({ do: 'wake' }); }; return; }
  if (j.claimed === true && !spoken && !odd) {
    put(W, 'It is yours, and it hasn’t spoken yet. You can let it say its first words now. If you leave it, it will say them by itself within about six hours.'); put(main, 'Let it say its first words'); main.onclick = speakNow;
    on(again, true); put(again, 'Pause it for now'); again.onclick = function () { act({ do: 'pause' }); }; return;
  }
  put(W, j.claimed === true ? 'It is awake. It says its words one at a time: about a day between posts, and a reply may come in between.' : 'Moltbook can’t be reached just now, so I can’t see whether it is awake there. You can still pause it.'); put(main, 'Pause it now'); main.onclick = function () { act({ do: 'pause' }); };
}
(function () {
  var m = /^#karl=([A-Za-z0-9_-]{43})$/.exec(location.hash || '');
  if (m) { store(m[1]); try { history.replaceState(null, '', location.pathname); } catch (e) { location.hash = ''; } }
  var t = m ? m[1] : stored();
  if (t && TICKET.test(t)) ticket = t;
  $('holderAgain').onclick = function () { act({ do: 'look' }); };
  $('holderForget').onclick = function () { store(null); ticket = null; mine = null; on($('holder'), false); draw(); };
})();
Promise.all([get('/moltbook-words.json').catch(function () { return null; }), get('/api/moltbook').catch(function () { return null; })]).then(function (r) {
  words = r[0]; said = r[1]; draw();
  if (!words) put($('state'), 'Its words can’t be read just now. Please try again in a moment.');
  if (ticket) { on($('holder'), true); act({ do: 'look' }); }
});
})();
