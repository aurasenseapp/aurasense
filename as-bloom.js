/* ═══════════════════════════════════════════════════════════════════════════════════════════
   AURASENSE · THE BLOOM · Build 214 · 29 November 2026 · Karl with Claude
   ───────────────────────────────────────────────────────────────────────────────────────────
   Karl, 29 November 2026: "I'm not keen on the three ding sound when the first aura's sense lands
   on the map just before it asks to hold your light. Can you make a great effort to make something
   more ethereal sounding, this has to catch people's attention in a subtle but powerful way, they
   are holding something new here, something life changing, reality altering."
   And, having heard four versions: "Can you blend 3 and 4 in some way? I like the start of 3 and
   the bassy woo of 4."

   So every light now opens the way sound 3 (Love) opened, and swells the way sound 4 (Peace) did:
   · it swells in from nothing, and a soft filter opens as it rises, the way light opens
   · the opening is a choir: each of the light's own notes, sung in the bright middle octave where
     sound 3 began, three voices a breath apart
   · then the deep ground swells underneath, the light's own note far below (sound 4's "woo"),
     with its octave above it so a small phone speaker still carries some of it
   · one low voice rises a fifth, like song carried across water (the whale song Karl once heard
     in the Noticing: "the signature of communication capable between all intelligent life")
   · a little stardust settles, never more than two grains a second
   · and all of it rests in a wide, soft space that fades on its own
   The notes stay each sense's own: they are only moved by whole octaves, so every light keeps its
   chord. Nothing repeats faster than three times a second. Calm and the person's own silence are
   kept by the pages that call it: this file only sings when asked. It sends nothing anywhere.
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
  /* the same note, moved by whole octaves until it sits in [lo, hi) */
  function into(f, lo, hi) {
    for (var n = 0; n < 12 && f < lo; n++) f *= 2;
    for (var m = 0; m < 12 && f >= hi; m++) f /= 2;
    return f;
  }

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
      /* about as loud as the bells it replaces (measured), with softer peaks, and never harsh */
      var peak = Math.min(0.75, 0.62 * vol);

      var master = ctx.createGain(), lp = ctx.createBiquadFilter(), dry = ctx.createGain(), wet = ctx.createGain(), space = ctx.createConvolver();
      lp.type = 'lowpass'; lp.Q.value = 0.5;
      lp.frequency.setValueAtTime(560, now);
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

      /* 1 · the opening choir (sound 3's start): every note in the bright middle octave, each as
         three voices a breath apart. It leans back a little as the deep ground arrives. */
      var bright = [];
      fs.forEach(function (f0) {
        var b = into(f0, 440, 900), near = false;
        for (var j = 0; j < bright.length; j++) if (Math.abs(bright[j] / b - 1) < 0.02) near = true;
        if (!near) bright.push(b);
      });
      var choir = ctx.createGain();
      choir.gain.setValueAtTime(1, now); choir.gain.setValueAtTime(1, now + 1.0);
      choir.gain.linearRampToValueAtTime(0.5, now + 2.8);
      choir.connect(master);
      bright.forEach(function (fb, k) {
        [[-6, 'triangle', 0.10], [0, 'sine', 0.34], [6, 'triangle', 0.10]].forEach(function (v) {
          var o = ctx.createOscillator(), g = ctx.createGain(), st = now + k * 0.14;
          o.type = v[1]; o.frequency.value = cents(fb, v[0]);
          g.gain.value = v[2] / bright.length;
          o.connect(g); g.connect(choir); o.start(st); o.stop(END + 0.1);
        });
      });

      /* 2 · the deep ground (sound 4's bass): the light's own note far below, swelling in slowly,
         with its octave above at a third of the strength, so small speakers still carry it */
      var deep = into(root, 64, 128);
      [[deep, 0.48], [deep * 2, 0.17]].forEach(function (p) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(p[1], now + 2.1); g.gain.exponentialRampToValueAtTime(0.0001, END);
        o.connect(g); g.connect(master); o.start(now); o.stop(END + 0.1);
      });

      /* 3 · the woo (sound 4's far voice): a low voice that rises a fifth, like song across water,
         with the slowest of wavers. A faint triangle beside it lets a phone speaker hear it. */
      var st3 = now + 0.35, top = into(root, 230, 460), from = top * 2 / 3;
      var wooBus = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      wooBus.gain.setValueAtTime(0.0001, st3); wooBus.gain.exponentialRampToValueAtTime(0.3, st3 + 1.6); wooBus.gain.exponentialRampToValueAtTime(0.0001, END);
      wooBus.connect(master);
      lfo.type = 'sine'; lfo.frequency.value = 1.3; lg.gain.value = top * 0.004; lfo.connect(lg);
      [['sine', 1], ['triangle', 0.22]].forEach(function (p) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = p[0];
        o.frequency.setValueAtTime(from, st3);
        o.frequency.exponentialRampToValueAtTime(top, st3 + 2.6);
        o.frequency.exponentialRampToValueAtTime(top * 0.985, st3 + 4.6);
        lg.connect(o.frequency);
        g.gain.value = p[1];
        o.connect(g); g.connect(wooBus); o.start(st3); o.stop(END + 0.1);
      });
      lfo.start(st3); lfo.stop(END + 0.1);

      /* 4 · stardust settling: high, quiet, scattered from side to side, two grains a second at most */
      var parts = [2, 3, 4, 5, 6], canPan = typeof ctx.createStereoPanner === 'function', b0 = Math.min.apply(null, bright);
      for (var s = 0; s < 6; s++) {
        var t0 = now + 0.12 + s * 0.5 + Math.random() * 0.2, fr = b0 * parts[Math.floor(Math.random() * parts.length)];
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
