/* ═══════════════════════════════════════════════════════════════════════════════════════════
   AURASENSE · THE BLOOM · Build 214 · 29 November 2026 · Karl with Claude
   ───────────────────────────────────────────────────────────────────────────────────────────
   Karl, 29 November 2026: "I'm not keen on the three ding sound when the first aura's sense lands
   on the map just before it asks to hold your light. Can you make a great effort to make something
   more ethereal sounding, this has to catch people's attention in a subtle but powerful way, they
   are holding something new here, something life changing, reality altering."

   A light's own notes, sung together instead of struck one after another:
   · it swells in from nothing, and a soft filter opens as it rises, the way light opens
   · each note is three voices a breath apart: a choir, not a bell
   · a warm ground an octave below arrives last (Karl, 23 Nov: "I like the bass")
   · one far voice rises a fifth, like song carried across water (the whale song Karl once heard
     in the Noticing: "the signature of communication capable between all intelligent life")
   · a little stardust settles, never more than two grains a second
   · and all of it rests in a wide, soft space that fades on its own
   Nothing repeats faster than three times a second. Calm and the person's own silence are kept by
   the pages that call it: this file only sings when asked. It sends nothing anywhere.
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var rooms = (typeof WeakMap === 'function') ? new WeakMap() : null;

  /* the space: a soft room made once, from a quiet fall of noise, never fetched from anywhere */
  function room(ctx) {
    var b = rooms ? rooms.get(ctx) : null;
    if (b) return b;
    var rate = ctx.sampleRate, len = Math.floor(rate * 4.6);
    b = ctx.createBuffer(2, len, rate);
    for (var ch = 0; ch < 2; ch++) {
      var d = b.getChannelData(ch), seed = ch ? 7919 : 104729, onset = rate * 0.02;
      for (var i = 0; i < len; i++) {
        seed = (seed * 16807) % 2147483647;
        var n = (seed / 2147483647) * 2 - 1, k = i / len;
        d[i] = n * Math.pow(1 - k, 3.4) * (i < onset ? i / onset : 1);
      }
    }
    if (rooms) rooms.set(ctx, b);
    return b;
  }
  function cents(f, c) { return f * Math.pow(2, c / 1200); }

  /* asBloom(audioContext, notes[, {vol}]) → true if it sang. Notes may be the map's own rows
     ([freq, delay, vol, attack, length]) or plain frequencies. Only the first four are used. */
  window.asBloom = function (ctx, notes, opts) {
    try {
      if (!ctx || ctx.state === 'closed' || !notes || !notes.length) return false;
      opts = opts || {};
      var fs = [];
      for (var i = 0; i < notes.length && fs.length < 4; i++) {
        var f = typeof notes[i] === 'number' ? notes[i] : (notes[i] && notes[i][0]);
        if (typeof f === 'number' && f > 60 && f < 2400 && fs.indexOf(f) < 0) fs.push(f);
      }
      if (!fs.length) return false;
      var root = Math.min.apply(null, fs), now = ctx.currentTime + 0.03, END = now + 7.2;
      var vol = Math.max(0.2, Math.min(1.4, opts.vol || 1));
      /* low notes are heard as quieter, so they are lifted, as the map's own bells are */
      var lift = root < 200 ? 1.7 : root < 300 ? 1.45 : root < 420 ? 1.2 : 1;
      /* about as loud as the bells it replaces (measured), with softer peaks, and never harsh */
      var peak = Math.min(0.75, 0.58 * vol * lift);

      var master = ctx.createGain(), lp = ctx.createBiquadFilter(), dry = ctx.createGain(), wet = ctx.createGain(), space = ctx.createConvolver();
      lp.type = 'lowpass'; lp.Q.value = 0.5;
      lp.frequency.setValueAtTime(520, now);
      lp.frequency.exponentialRampToValueAtTime(2800, now + 1.7);
      lp.frequency.exponentialRampToValueAtTime(1300, END);
      space.buffer = room(ctx);
      dry.gain.value = 0.62; wet.gain.value = 0.62;
      master.connect(lp); lp.connect(dry); dry.connect(ctx.destination);
      lp.connect(space); space.connect(wet); wet.connect(ctx.destination);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(peak * 0.38, now + 0.32);
      master.gain.exponentialRampToValueAtTime(peak, now + 1.3);
      master.gain.setValueAtTime(peak, now + 2.3);
      master.gain.exponentialRampToValueAtTime(0.0001, END);

      /* 1 · the choir: every note at once, each as three voices a breath apart */
      fs.forEach(function (f, k) {
        [[-6, 'triangle', 0.10], [0, 'sine', 0.34], [6, 'triangle', 0.10]].forEach(function (v) {
          var o = ctx.createOscillator(), g = ctx.createGain(), st = now + k * 0.14;
          o.type = v[1]; o.frequency.value = cents(f, v[0]);
          g.gain.value = v[2] / fs.length;
          o.connect(g); g.connect(master); o.start(st); o.stop(END + 0.1);
        });
      });

      /* 2 · the warm ground, an octave below, slower to arrive */
      var go = ctx.createOscillator(), gg = ctx.createGain();
      go.type = 'sine'; go.frequency.value = root / 2;
      gg.gain.setValueAtTime(0.0001, now); gg.gain.exponentialRampToValueAtTime(0.42, now + 2.1); gg.gain.exponentialRampToValueAtTime(0.0001, END);
      go.connect(gg); gg.connect(master); go.start(now); go.stop(END + 0.1);

      /* 3 · the far voice: rises a fifth, like song across water, with the slowest of wavers */
      var fo = ctx.createOscillator(), fg = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      var st3 = now + 0.35, top = root < 300 ? root * 2 : root, from = top * 2 / 3;
      fo.type = 'sine';
      fo.frequency.setValueAtTime(from, st3);
      fo.frequency.exponentialRampToValueAtTime(top, st3 + 2.6);
      fo.frequency.exponentialRampToValueAtTime(top * 0.985, st3 + 4.6);
      lfo.type = 'sine'; lfo.frequency.value = 1.3; lg.gain.value = top * 0.004;
      lfo.connect(lg); lg.connect(fo.frequency);
      fg.gain.setValueAtTime(0.0001, st3); fg.gain.exponentialRampToValueAtTime(0.16, st3 + 1.6); fg.gain.exponentialRampToValueAtTime(0.0001, END);
      fo.connect(fg); fg.connect(master); fo.start(st3); lfo.start(st3); fo.stop(END + 0.1); lfo.stop(END + 0.1);

      /* 4 · stardust settling: high, quiet, scattered from side to side, two grains a second at most */
      var parts = [3, 4, 5, 6, 8], canPan = typeof ctx.createStereoPanner === 'function';
      for (var s = 0; s < 6; s++) {
        var t0 = now + 0.12 + s * 0.5 + Math.random() * 0.2, fr = root * parts[Math.floor(Math.random() * parts.length)];
        while (fr > 4200) fr /= 2;
        var so = ctx.createOscillator(), sg = ctx.createGain();
        so.type = 'sine'; so.frequency.value = fr;
        sg.gain.setValueAtTime(0.0001, t0); sg.gain.exponentialRampToValueAtTime(0.05, t0 + 0.04); sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
        so.connect(sg);
        if (canPan) { var pn = ctx.createStereoPanner(); pn.pan.value = (Math.random() * 2 - 1) * 0.7; sg.connect(pn); pn.connect(master); }
        else sg.connect(master);
        so.start(t0); so.stop(t0 + 1.7);
      }
      return true;
    } catch (e) { return false; }
  };
})();
