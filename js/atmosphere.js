/* Atmosphere: background sound while you read.
 * Free: ten soundscapes from real recordings, stored in the app so they work offline (credits in CREDITS).
 * App: your own music, brought in from the phone through the ArcanaMusic bridge and played from the app's storage.
 * Settings are remembered in localStorage under 'alteria.atm'. */
(function (global) {
  'use strict';
  var KEY = 'alteria.atm';
  var st = { sound: null, vol: 0.6, mvol: 0.8, shuffle: true };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in saved) st[k] = saved[k]; } catch (e) { }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify({ vol: st.vol, mvol: st.mvol, shuffle: st.shuffle })); } catch (e) { } }

  /* Real recordings, looped seamlessly (sounds/ambient/<id>.ogg). Credits are shown in the Atmosphere sheet. */
  var SOUNDS = [
    { id: 'rain', name: 'Rain', note: 'Steady rain' },
    { id: 'storm', name: 'Storm', note: 'Rain and far-off thunder' },
    { id: 'fire', name: 'Fireplace', note: 'A crackling fire' },
    { id: 'night', name: 'Night', note: 'Crickets after dark' },
    { id: 'ocean', name: 'Ocean', note: 'Waves on the shore' },
    { id: 'wind', name: 'Wind', note: 'Wind around the house' },
    { id: 'stream', name: 'Stream', note: 'Water over stones' },
    { id: 'birds', name: 'Birds', note: 'A morning garden' },
    { id: 'cafe', name: 'Café', note: 'Quiet chatter and cups' },
    { id: 'city', name: 'City', note: 'Streets humming outside' }
  ];
  var CREDITS = [
    ['Rain', 'alex36917 (freesound.org), edited by Porrumentzio', 'CC BY'],
    ['Storm', 'Digifish music (freesound.org), edited by Porrumentzio', 'CC BY'],
    ['Fireplace', 'ezwa (soundbible.com)', 'Public domain'],
    ['Night', 'Lisa Redfern (soundbible.com)', 'Public domain'],
    ['Ocean', 'Luftrum (freesound.org), edited by Porrumentzio', 'CC BY'],
    ['Wind', 'felix.blume (freesound.org), edited by Porrumentzio', 'CC0'],
    ['Stream', 'gluckose (freesound.org)', 'CC0'],
    ['Birds', 'kvgarlic (freesound.org), edited by Porrumentzio', 'CC0'],
    ['Café', 'stephan (soundbible.com)', 'Public domain'],
    ['City', 'gezortenplotz (freesound.org), edited by Porrumentzio', 'CC BY']
  ];
  // sliders feel even when the sound follows a curve: half way sounds like half as loud
  function curve(v) { v = Math.max(0, Math.min(1, +v || 0)); return v * v; }

  /* ---------- the soundscapes ---------- */
  var ctx = null, out = null, live = null, bufs = {};
  function audio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = global.AudioContext || global.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = curve(st.vol);
    // a gentle limiter so nothing ever clips, however loud the slider goes
    var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.25;
    out.connect(lim); lim.connect(ctx.destination);
    return ctx;
  }
  function load(id, done) {
    if (bufs[id]) return done(bufs[id]);
    var x = new XMLHttpRequest(); x.open('GET', 'sounds/ambient/' + id + '.ogg'); x.responseType = 'arraybuffer';
    x.onload = function () { if (!x.response || x.response.byteLength < 1000) return done(null); ctx.decodeAudioData(x.response, function (b) { bufs[id] = b; done(b); }, function () { done(null); }); };
    x.onerror = function () { done(null); };
    x.send();
  }
  function start(id, buf) {
    var src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = buf; src.loop = true; src.connect(g); g.connect(out);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2);
    src.start(t, Math.random() * Math.max(0, buf.duration - 1));
    return { id: id, stop: function () { var t2 = ctx.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(g.gain.value, t2); g.gain.linearRampToValueAtTime(0, t2 + 1.2); try { src.stop(t2 + 1.3); } catch (e) { } } };
  }
  function playSound(id) {
    if (live) { live.stop(); live = null; }
    if (!id || id === st.sound) { st.sound = null; return; }
    if (!audio()) return;
    st.sound = id;
    load(id, function (buf) { if (!buf || st.sound !== id) { if (!buf && st.sound === id) { st.sound = null; changed(); } return; } if (live) live.stop(); live = start(id, buf); });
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
  /* tidy song names: tags from inside the file first, then a cleaned-up file name ("Artist - Title") */
  var JUNK = /\s*[\(\[][^\)\]]*(official|video|audio|lyrics?|visuali[sz]er|hd|hq|4k|explicit|clean|full album|music video)[^\)\]]*[\)\]]/gi;
  function tidy(x) { return String(x || '').replace(/_/g, ' ').replace(JUNK, '').replace(/\s+/g, ' ').trim(); }
  function info(t) {
    var base = tidy(t.name.replace(/\.[^.]+$/, '')), artist = '', title = base, i = base.indexOf(' - ');
    if (i > 0) { artist = base.slice(0, i).trim(); title = base.slice(i + 3).trim(); }
    title = title.replace(/^\d{1,3}\s*[.\-)]?\s+(?=\S)/, '');
    return { name: t.name, url: t.url, title: tidy(t.title) || title || base, artist: tidy(t.artist) || artist || 'Unknown artist', album: tidy(t.album) || '' };
  }
  function library() { return tracks().map(info); }
  var queue = null; // the songs being played through: everything, one artist or one album
  function makeOrder(startName) {
    var t = (queue && queue.length ? queue : tracks().map(function (x) { return x.name; })).slice();
    order = st.shuffle ? shuffle(t) : t;
    if (startName) { var i = order.indexOf(startName); if (i > 0) { order.splice(i, 1); order.unshift(startName); } }
    at = -1;
  }
  function playTrack(name) {
    var t = tracks().filter(function (x) { return x.name === name; })[0]; if (!t) return;
    var a = player(); a.src = t.url; a.volume = curve(st.mvol); a.play().catch(function () { });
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
    CREDITS: CREDITS,
    hasMusic: !!bridge,
    state: function () { return st; },
    sound: function (id) { playSound(id); changed(); },
    setVol: function (v) { st.vol = Math.max(0, Math.min(1, +v || 0)); if (out) out.gain.setTargetAtTime(curve(st.vol), ctx.currentTime, 0.05); keep(); },
    setMusicVol: function (v) { st.mvol = Math.max(0, Math.min(1, +v || 0)); if (el) el.volume = curve(st.mvol); keep(); },
    toggleShuffle: function () { st.shuffle = !st.shuffle; keep(); makeOrder(nowPlaying()); if (musicPlaying()) at = 0; changed(); },
    tracks: tracks,
    library: library,
    info: info,
    playList: function (names, startName) { queue = names && names.length ? names.slice() : null; makeOrder(startName || ''); at = -1; next(); },
    queueing: function () { return queue; },
    addMusic: function () { if (bridge) bridge.pick(); },
    removeTrack: function (name) { if (!bridge) return; if (queue) { queue = queue.filter(function (n) { return n !== name; }); if (!queue.length) queue = null; } if (nowPlaying() === name) { el.pause(); el.removeAttribute('src'); } bridge.remove(name); makeOrder(); changed(); },
    playMusic: function (name) { if (name) { queue = null; makeOrder(name); at = -1; next(); return; } if (el && el.src && el.paused) { el.play().catch(function () { }); changed(); return; } next(); },
    pauseMusic: function () { if (el) el.pause(); changed(); },
    next: next,
    musicPlaying: musicPlaying,
    nowPlaying: nowPlaying,
    playing: function () { return !!st.sound || musicPlaying(); },
    stopAll: function () { playSound(null); if (el) el.pause(); changed(); },
    onChange: function (f) { listeners.push(f); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
