/* Atmosphere: background sound while you read.
 * Free: soundscapes drawn in code (rain, fire, night, ocean, wind), so they need no files and work offline.
 * App: your own music, brought in from the phone through the ArcanaMusic bridge and played from the app's storage.
 * Settings are remembered in localStorage under 'alteria.atm'. */
(function (global) {
  'use strict';
  var KEY = 'alteria.atm';
  var st = { sound: null, vol: 0.5, mvol: 0.7, shuffle: true };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in saved) st[k] = saved[k]; } catch (e) { }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify({ vol: st.vol, mvol: st.mvol, shuffle: st.shuffle })); } catch (e) { } }

  var SOUNDS = [
    { id: 'rain', name: 'Rain', note: 'Steady rain on the window' },
    { id: 'fire', name: 'Fireplace', note: 'A low fire, crackling' },
    { id: 'night', name: 'Night', note: 'Crickets and a soft breeze' },
    { id: 'ocean', name: 'Ocean', note: 'Slow waves on the shore' },
    { id: 'wind', name: 'Wind', note: 'Wind around the house' }
  ];

  /* ---------- the soundscapes ---------- */
  var ctx = null, out = null, live = null;
  function audio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = st.vol; out.connect(ctx.destination);
    return ctx;
  }
  function noiseBuf(kind) {
    var n = ctx.sampleRate * 4, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = b.getChannelData(ch), last = 0, b0 = 0, b1 = 0, b2 = 0;
      for (var i = 0; i < n; i++) {
        var w = Math.random() * 2 - 1;
        if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
        else { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .16; }
      }
    }
    return b;
  }
  function loop(buf) { var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = Math.random(); return s; }
  function filt(type, f, q) { var x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; return x; }
  function gain(v) { var g = ctx.createGain(); g.gain.value = v; return g; }
  function lfo(rate, depth, target) { var o = ctx.createOscillator(), g = gain(depth); o.frequency.value = rate; o.connect(g); g.connect(target); o.start(); return o; }
  // short bursts (drops, crackles, chirps) scheduled a little ahead
  function every(fn, minMs, maxMs) { var on = true; (function tick() { if (!on) return; fn(); setTimeout(tick, minMs + Math.random() * (maxMs - minMs)); })(); return function () { on = false; }; }
  function burst(dest, buf, f, q, dur, peak) {
    var s = ctx.createBufferSource(), bp = filt('bandpass', f, q), g = gain(0), t = ctx.currentTime;
    s.buffer = buf; s.connect(bp); bp.connect(g); g.connect(dest);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.start(t, Math.random() * 3); s.stop(t + dur + 0.05);
  }
  function build(id) {
    var bus = gain(0), stops = [], nodes = [], pink = noiseBuf('pink'), brown = noiseBuf('brown');
    bus.connect(out);
    function bed(buf, chain, v) { var s = loop(buf), g = gain(v), prev = s; chain.forEach(function (c) { prev.connect(c); prev = c; }); prev.connect(g); g.connect(bus); s.start(); nodes.push(s); return g; }
    if (id === 'rain') {
      bed(pink, [filt('highpass', 400), filt('lowpass', 5200)], 0.9);
      bed(brown, [filt('lowpass', 500)], 0.35);
      stops.push(every(function () { burst(bus, pink, 2500 + Math.random() * 4000, 3, 0.03 + Math.random() * 0.05, 0.15 + Math.random() * 0.25); }, 25, 120));
    } else if (id === 'fire') {
      var rumble = bed(brown, [filt('lowpass', 380)], 1.1); nodes.push(lfo(0.13, 0.25, rumble.gain));
      bed(pink, [filt('bandpass', 900, 0.6)], 0.08);
      stops.push(every(function () { burst(bus, pink, 1800 + Math.random() * 3500, 6, 0.015 + Math.random() * 0.03, 0.5 + Math.random() * 0.7); }, 60, 520));
      stops.push(every(function () { burst(bus, brown, 220 + Math.random() * 200, 2, 0.12, 0.6); }, 900, 3200));
    } else if (id === 'night') {
      var breeze = bed(pink, [filt('bandpass', 600, 0.5)], 0.12); nodes.push(lfo(0.07, 0.06, breeze.gain));
      [4300, 4720].forEach(function (f, n) {
        stops.push(every(function () {
          var o = ctx.createOscillator(), g = gain(0), t = ctx.currentTime + Math.random() * 0.1, p = n ? 0.6 : -0.6;
          var pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
          o.frequency.value = f + Math.random() * 60; o.connect(g); if (pan) { pan.pan.value = p; g.connect(pan); pan.connect(bus); } else g.connect(bus);
          for (var k = 0; k < 3; k++) { var s0 = t + k * 0.045; g.gain.setValueAtTime(0, s0); g.gain.linearRampToValueAtTime(0.05, s0 + 0.008); g.gain.linearRampToValueAtTime(0, s0 + 0.03); }
          o.start(t); o.stop(t + 0.2);
        }, 380, 900));
      });
    } else if (id === 'ocean') {
      var lp = filt('lowpass', 900), wave = bed(pink, [lp], 0.2), wave2 = bed(brown, [filt('lowpass', 300)], 0.5);
      nodes.push(lfo(0.09, 0.55, wave.gain), lfo(0.09, 700, lp.frequency), lfo(0.071, 0.3, wave2.gain));
    } else if (id === 'wind') {
      var bp = filt('bandpass', 500, 0.9), w = bed(pink, [bp], 0.9);
      nodes.push(lfo(0.05, 260, bp.frequency), lfo(0.11, 0.45, w.gain), lfo(0.031, 140, bp.frequency));
      bed(brown, [filt('lowpass', 250)], 0.3);
    }
    var t = ctx.currentTime; bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(1, t + 2.5);
    return { stop: function () {
      var t2 = ctx.currentTime; bus.gain.cancelScheduledValues(t2); bus.gain.setValueAtTime(bus.gain.value, t2); bus.gain.linearRampToValueAtTime(0, t2 + 1.2);
      stops.forEach(function (f) { f(); });
      setTimeout(function () { nodes.forEach(function (n) { try { n.stop(); } catch (e) { } }); bus.disconnect(); }, 1400);
    } };
  }
  function playSound(id) {
    if (live) { live.stop(); live = null; }
    if (!id || id === st.sound) { st.sound = null; return; }
    if (!audio()) return;
    out.gain.value = st.vol; live = build(id); st.sound = id;
  }

  /* ---------- your own music (the Android app) ---------- */
  var bridge = global.ArcanaMusic || null, el = null, order = [], at = -1;
  function tracks() { if (!bridge) return []; try { return JSON.parse(bridge.list() || '[]'); } catch (e) { return []; } }
  function player() {
    if (el) return el;
    el = document.createElement('audio'); el.id = 'atm-music'; el.preload = 'none';
    el.addEventListener('ended', function () { next(); });
    document.body.appendChild(el); return el;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function makeOrder(startName) {
    var t = tracks().map(function (x) { return x.name; });
    order = st.shuffle ? shuffle(t) : t;
    if (startName) { var i = order.indexOf(startName); if (i > 0) { order.splice(i, 1); order.unshift(startName); } }
    at = -1;
  }
  function playTrack(name) {
    var t = tracks().filter(function (x) { return x.name === name; })[0]; if (!t) return;
    var a = player(); a.src = t.url; a.volume = st.mvol; a.play().catch(function () { });
  }
  function next() { if (!order.length) makeOrder(); if (!order.length) return; at = (at + 1) % order.length; playTrack(order[at]); changed(); }
  function musicPlaying() { return !!(el && !el.paused && el.src); }
  function nowPlaying() { return musicPlaying() && at >= 0 ? order[at] : ''; }

  var listeners = [];
  function changed() { listeners.forEach(function (f) { try { f(); } catch (e) { } }); }
  global.appMusicAdded = function () { makeOrder(); changed(); };

  // be polite: pause while the app is in the background, carry on when it comes back
  var wasMusic = false, wasCtx = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { wasMusic = musicPlaying(); wasCtx = !!(ctx && ctx.state === 'running' && live); if (wasMusic) el.pause(); if (wasCtx) ctx.suspend(); }
    else { if (wasMusic && el) el.play().catch(function () { }); if (wasCtx && ctx) ctx.resume(); }
  });

  global.Atmosphere = {
    SOUNDS: SOUNDS,
    hasMusic: !!bridge,
    state: function () { return st; },
    sound: function (id) { playSound(id); changed(); },
    setVol: function (v) { st.vol = v; if (out) out.gain.value = v; keep(); },
    setMusicVol: function (v) { st.mvol = v; if (el) el.volume = v; keep(); },
    toggleShuffle: function () { st.shuffle = !st.shuffle; keep(); makeOrder(nowPlaying()); if (musicPlaying()) at = 0; changed(); },
    tracks: tracks,
    addMusic: function () { if (bridge) bridge.pick(); },
    removeTrack: function (name) { if (!bridge) return; if (nowPlaying() === name) { el.pause(); el.removeAttribute('src'); } bridge.remove(name); makeOrder(); changed(); },
    playMusic: function (name) { if (name) { makeOrder(name); at = -1; next(); return; } if (el && el.src && el.paused) { el.play().catch(function () { }); changed(); return; } next(); },
    pauseMusic: function () { if (el) el.pause(); changed(); },
    next: next,
    musicPlaying: musicPlaying,
    nowPlaying: nowPlaying,
    playing: function () { return !!st.sound || musicPlaying(); },
    stopAll: function () { playSound(null); if (el) el.pause(); changed(); },
    onChange: function (f) { listeners.push(f); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
