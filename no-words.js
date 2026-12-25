/* CAN YOU READ A LANGUAGE YOU'VE NEVER SEEN? · Build 280 · 25 December 2026
   Ten questions. Each shows one gentle feeling and one hard one, in the same colour, and asks for one of the two by name.
   Nothing is kept and nothing is sent: the page itself forbids it. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, ask = $('ask'), end = $('end');
  var all = [].map.call(document.querySelectorAll('.store symbol'), function (s) { return { id: s.id, n: s.dataset.n, c: s.dataset.c, k: s.dataset.k, d: s.dataset.d }; });
  var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var of = function (k) { return mix(all.filter(function (s) { return s.k === k; })); };
  var set, at, right, open, games = 0;
  function put(which, s) {
    var b = $(which); b.classList.remove('is'); b.style.color = ''; b.querySelector('use').setAttribute('href', '#' + s.id); $(which + '-n').textContent = '';
    b.setAttribute('aria-label', (which === 'a' ? 'First: ' : 'Second: ') + s.d);
  }
  function show() {
    var q = set[at]; open = true; ask.classList.remove('done');
    $('n').textContent = (at + 1) + ' of ' + set.length; $('w').textContent = q.want.n; $('say').textContent = 'Touch the one that feels right.'; put('a', q.a); put('b', q.b);
  }
  function pick(which) {
    if (!open) return; open = false;
    var q = set[at], got = q[which], yes = got === q.want; if (yes) right++;
    ['a', 'b'].forEach(function (x) { $(x).style.color = q[x].c; $(x + '-n').textContent = q[x].n; $(x).setAttribute('aria-label', q[x].n + '. ' + q[x].d); });
    $(which).classList.add('is'); ask.classList.add('done');
    $('say').textContent = yes ? 'Yes, that’s ' + q.want.n + '.' : 'That one is ' + got.n + '. ' + q.want.n + ' is the other one.';
    $('next').textContent = at + 1 < set.length ? 'Next' : 'See how you did';
  }
  function done() {
    ask.hidden = true; end.hidden = false; $('sent').textContent = '';
    $('score').textContent = 'You read ' + right + ' of ' + set.length + '.';
    $('means').textContent = right >= 8 ? (games === 1 ? 'You’d never seen this language, and you read it anyway. Guessing gets about five.' : 'Guessing gets about five. You’re reading it.')
      : right >= 6 ? 'Guessing gets about five, so some of it reached you without a word.'
      : 'Guessing gets about five, so these drawings didn’t speak to you. That’s useful: a symbol that needs explaining isn’t finished.';
    $('score').focus({ preventScroll: true }); end.scrollIntoView({ block: 'center' });
  }
  function begin() {
    var s = of('soft'), h = of('hard'), which = mix([0, 1, 0, 1, 0, 1, 0, 1, 0, 1]); at = 0; right = 0; games++;
    set = s.map(function (x, i) { var two = mix([x, h[i]]); return { a: two[0], b: two[1], want: which[i] ? x : h[i] }; });
    end.hidden = true; ask.hidden = false; show();
  }
  $('a').addEventListener('click', function () { pick('a'); });
  $('b').addEventListener('click', function () { pick('b'); });
  $('next').addEventListener('click', function () { if (open) return; at++; if (at < set.length) { show(); $('q').focus({ preventScroll: true }); } else done(); });
  $('again').addEventListener('click', function () { begin(); $('q').focus({ preventScroll: true }); ask.scrollIntoView({ block: 'center' }); });
  $('send').addEventListener('click', function () {
    var url = 'https://www.aurasense.app/no-words', words = 'I read ' + right + ' of ' + set.length + ' in a language I’d never seen. Can you?';
    var copy = function () {
      var ok = function () { $('sent').textContent = 'Copied. Paste it wherever your friend is.'; }, no = function () { $('sent').textContent = 'aurasense.app/no-words'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(words + ' ' + url).then(ok, no); else no();
    };
    if (navigator.share) navigator.share({ text: words, url: url }).then(null, function (e) { if (e && e.name !== 'AbortError') copy(); }); else copy();
  });
  begin();
})();
