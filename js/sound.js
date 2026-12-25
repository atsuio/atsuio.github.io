/* Alteria sounds.
 * Real recordings win: drop a short file into www/sounds/ named after the sound (flip, major, rev, pick, tick,
 * deal, shuffle) as .ogg, .m4a or .mp3, and it's used instead of the drawn-in-code version below.
 * The code versions are kept small and quiet on purpose: soft paper and table sounds, no tones,
 * so nothing sounds synthetic if no recordings are added.
 *   flip / major / rev: a card turning over (a Major lands a little heavier) · pick: sliding one out of the fan
 *   tick: the fan under your finger · deal: a card set down · shuffle: a riffle and bridge */
(function () {
  var ctx = null, noise = null, master = null, samples = {}, KINDS = ['flip', 'major', 'rev', 'pick', 'tick', 'deal', 'shuffle'];
  function init() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.42;
    // a gentle low cut and high cut so nothing is boomy or hissy
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 120;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000;
    master.connect(hp); hp.connect(lp); lp.connect(ctx.destination);
    // pink-ish noise sounds like paper; white noise sounds like static
    var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .25; }
    noise = b;
    var list = window.ARCANA_SOUNDS || {}; Object.keys(list).forEach(function (k) { loadSample(k, list[k]); });
    return ctx;
  }
  function loadSample(kind, file) {
    try {
      var x = new XMLHttpRequest(); x.open('GET', 'sounds/' + file); x.responseType = 'arraybuffer';
      x.onload = function () { if (x.response && x.response.byteLength > 200) ctx.decodeAudioData(x.response, function (buf) { samples[kind] = buf; }, function () { }); };
      x.send();
    } catch (e) { }
  }
  function playSample(kind, t) {
    var buf = samples[kind]; if (!buf) return false;
    var s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = 0.96 + Math.random() * 0.08;
    var g = ctx.createGain(); g.gain.value = 1.6; s.connect(g); g.connect(master); s.start(t); return true;
  }
  // filtered noise with a quick attack and a natural decay
  function brush(t, dur, freq, q, vol, type) {
    var s = ctx.createBufferSource(); s.buffer = noise;
    var f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.004, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 1.6); s.stop(t + dur + 0.02);
  }
  function sweep(t, dur, f0, f1, q, vol) {
    var s = ctx.createBufferSource(); s.buffer = noise;
    var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 1.6); s.stop(t + dur + 0.02);
  }
  // a card touching the cloth: a soft, low, very short pat
  function pat(t, vol) { brush(t, 0.045, 420, 0.7, vol, 'lowpass'); brush(t, 0.02, 2600, 0.9, vol * 0.35); }
  var lastTick = 0;
  var drawn = {
    tick: function (t) { var n = performance.now(); if (n - lastTick < 55) return; lastTick = n; brush(t, 0.012, 3400, 1.2, 0.05); },
    pick: function (t) { sweep(t, 0.14, 1600, 2600, 0.9, 0.11); },
    flip: function (t) { sweep(t, 0.09, 2400, 1500, 0.8, 0.13); pat(t + 0.085, 0.2); },
    major: function (t) { sweep(t, 0.11, 2200, 1300, 0.8, 0.14); pat(t + 0.1, 0.3); brush(t + 0.1, 0.12, 160, 0.7, 0.16, 'lowpass'); },
    rev: function (t) { sweep(t, 0.16, 1500, 2300, 0.8, 0.12); pat(t + 0.15, 0.2); },
    deal: function (t) { sweep(t, 0.07, 2600, 1800, 0.8, 0.08); pat(t + 0.06, 0.16); },
    shuffle: function (t) {
      // the riffle: many tiny flicks that speed up, then the cards bridged back together
      var x = 0; for (var i = 0; i < 42; i++) { x += 0.026 - i * 0.00035; brush(t + x, 0.008, 3000 + Math.random() * 1500, 1.4, 0.05 + Math.random() * 0.03); }
      sweep(t + x + 0.06, 0.28, 900, 2400, 0.7, 0.09);
    }
  };
  window.ArcanaSound = {
    play: function (kind) {
      try {
        if (!init()) return; if (ctx.state === 'suspended') ctx.resume();
        var t = ctx.currentTime + 0.01; kind = drawn[kind] ? kind : 'flip';
        if (!playSample(kind, t)) drawn[kind](t);
      } catch (e) { }
    }
  };
})();
