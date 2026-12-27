/* Theme packs — the "font" system.
 * Every theme is a folder in themes/ with a theme.js that calls Themes.register({...}).
 * The cards, zodiac signs and numbers stay the same; a theme only changes how they look.
 * Any art file a theme provides replaces the generated look for that one item; anything
 * missing falls back to the generated version, so a pack can be partial.
 */
// one listener for every card image that fails to load (no inline handlers, so the website's security rule can forbid them)
(function () {
  window.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG' || !t.dataset) return;
    if (t.dataset.onerr === 'remove') t.remove();
    else if (t.dataset.fallback && window.Themes && Themes.faceFallback) (t.dataset.fallbackUp && t.parentNode ? t.parentNode : t).outerHTML = Themes.faceFallback(t.dataset.fallback);
  }, true);
})();

(function (global) {
  'use strict';
  var registry = {}, order = [], current = null;

  var DEFAULTS = {
    colors: { bg: '#0b1220', bg2: '#16233b', surface: 'rgba(255,255,255,0.06)', line: 'rgba(255,255,255,0.12)', text: '#e8ecf4', muted: '#8f9bb3', accent: '#c9b27c', accent2: '#6f8fbf' },
    card: { face: '#12203a', ink: '#e6dcc0', edge: '#c9b27c', back: '#0e1a30', backInk: '#c9b27c' },
    fonts: { display: 'Georgia, serif', body: 'system-ui, sans-serif', displayCase: 'none', displaySpacing: '0.02em' },
    frame: 'double', backPattern: 'stars', radius: 10,
    images: {} // optional: frame, back, background, art (folder), artExt
  };

  function merge(a, b) {
    var out = {};
    Object.keys(a).forEach(function (k) { out[k] = (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) ? merge(a[k], (b && b[k]) || {}) : a[k]; });
    Object.keys(b || {}).forEach(function (k) { if (!(k in out)) out[k] = b[k]; else if (typeof b[k] !== 'object' || b[k] === null) out[k] = b[k]; });
    return out;
  }

  function loadScript(src) {
    return new Promise(function (res) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s);
    });
  }

  var Themes = {
    register: function (def) {
      var t = merge(DEFAULTS, def);
      t.base = 'themes/' + def.id + '/';
      if (!registry[def.id]) order.push(def.id);
      registry[def.id] = t;
    },
    // themes/manifest.js lists the installed theme folders
    loadAll: function () {
      var ids = global.THEME_MANIFEST || [];
      return Promise.all(ids.map(function (id) { return registry[id] ? null : loadScript('themes/' + id + '/theme.js'); }))
        // a deck's own lore (lore: 'lore.js' in its theme), shown beside the traditional meanings
        .then(function () { return Promise.all(order.map(function (id) { var t = registry[id]; return Promise.all([t.lore ? loadScript(t.base + t.lore) : null, t.scenes ? loadScript(t.base + t.scenes) : null]); })); });
    },
    list: function () { return order.map(function (id) { return registry[id]; }); },
    get: function (id) { return registry[id]; },
    backTheme: function (t) { return backFor(t || current); },
    current: function () { return current; },
    apply: function (id) {
      current = registry[id] || registry[order[0]];
      var t = current, r = document.documentElement.style, c = t.colors;
      Object.keys(c).forEach(function (k) { r.setProperty('--' + k, c[k]); });
      // solid backs for boxes and fields (no see-through), and secondary text lifted until it reads clearly on them
      var solid = mix(c.bg, c.text, 0.06), solid2 = mix(c.bg, c.text, 0.095), muted = c.muted;
      for (var k = 0; k < 20 && contrast(muted, solid2) < 5.2; k++) muted = mix(muted, c.text, 0.12);
      var acc = c.accent; for (var j = 0; j < 10 && contrast(acc, solid) < 4.6; j++) acc = mix(acc, c.text, 0.08);
      if (acc !== c.accent) r.setProperty('--accent', acc);
      r.setProperty('--solid', solid); r.setProperty('--solid2', solid2); r.setProperty('--hair', mix(c.bg, c.text, 0.13)); r.setProperty('--muted', muted);
      Object.keys(t.card).forEach(function (k) { r.setProperty('--card-' + k, t.card[k]); });
      r.setProperty('--font-display', t.fonts.display);
      r.setProperty('--font-body', t.fonts.body);
      r.setProperty('--display-case', t.fonts.displayCase);
      r.setProperty('--display-spacing', t.fonts.displaySpacing);
      r.setProperty('--radius', t.radius + 'px');
      r.setProperty('--grain', t.artFit === 'scan' ? 0 : (t.grain == null ? (lum(t.card.face) < 0.5 ? 0.22 : 0.1) : t.grain));
      r.setProperty('--bg-image', t.images.background ? 'url("' + new URL(t.base + t.images.background, document.baseURI).href + '")' : 'none');
      r.setProperty('--bg-opacity', t.bgOpacity == null ? 0.35 : t.bgOpacity);
      r.setProperty('--bg-size', t.bgSize || 'cover');
      r.setProperty('--bg-pos', t.bgPos || 'center');
      // optional bundled fonts
      var old = document.getElementById('theme-fonts'); if (old) old.remove();
      if (t.fontFiles && t.fontFiles.length) {
        var st = document.createElement('style'); st.id = 'theme-fonts';
        st.textContent = t.fontFiles.map(function (f) { return '@font-face{font-family:"' + f.family + '";src:url("' + t.base + f.file + '");}'; }).join('');
        document.head.appendChild(st);
      }
      var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.setAttribute('content', c.bg);
      return t;
    },
    artUrl: function (t, key) {
      if (!t.images.art) return null;
      return t.base + t.images.art + key + '.' + (t.images.artExt || 'png');
    },
    rawArt: function (t, key) { return t && t.images.art ? t.base + t.images.art + key + '.' + (t.images.artExt || 'png') : null; }
  };

  /* ---------- Generated artwork (used when a pack has no image for something) ---------- */
  var W = 100, H = 160;
  function sparkle(x, y, s, color, op) {
    x = +(+x).toFixed(2); y = +(+y).toFixed(2); s = +s;
    return '<path d="M' + x + ' ' + (y - s) + 'Q' + x + ' ' + y + ' ' + (x + s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + s) + 'Q' + x + ' ' + y + ' ' + (x - s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - s) + 'Z" fill="' + color + '" opacity="' + (op == null ? 1 : op) + '"/>';
  }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var s = seed || 1; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function c2(t) { return t.card.edge2 || t.card.edge; }

  // gradients + glow filter, namespaced per theme so several themes can sit on one screen
  // color helpers for foil and depth
  function hex(c) { c = String(c || '#888').replace('#', ''); if (c.length === 3) c = c.replace(/(.)/g, '$1$1'); var n = parseInt(c.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function rl(c) { return hex(c).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contrast(a, b) { var x = rl(a), y = rl(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function lum(c) { var x = hex(c); return (0.299 * x[0] + 0.587 * x[1] + 0.114 * x[2]) / 255; }

  // gradients + glow filter, namespaced per theme so several themes can sit on one screen
  function defs(t) {
    var id = t.id, e = t.card.edge, dark = lum(t.card.face) < 0.5;
    return '<defs><linearGradient id="fg-' + id + '" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="' + t.card.face + '"/><stop offset="1" stop-color="' + (t.card.face2 || t.card.face) + '"/></linearGradient>' +
      '<linearGradient id="bk-' + id + '" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="' + t.card.back + '"/><stop offset="1" stop-color="' + (t.card.back2 || t.card.back) + '"/></linearGradient>' +
      // foil: the edge color catching light, for frames, plates and rules
      '<linearGradient id="fo-' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + mix(e, '#ffffff', 0.45) + '"/><stop offset="0.32" stop-color="' + e + '"/><stop offset="0.55" stop-color="' + mix(e, '#000000', 0.3) + '"/><stop offset="0.78" stop-color="' + mix(e, '#ffffff', 0.25) + '"/><stop offset="1" stop-color="' + mix(e, '#000000', 0.2) + '"/></linearGradient>' +
      // the picture window: a touch deeper than the card, with light pooling in the middle
      '<radialGradient id="wg-' + id + '" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="' + mix(t.card.face2 || t.card.face, t.card.edge2 || e, dark ? 0.16 : 0.1) + '"/><stop offset="1" stop-color="' + mix(t.card.face, dark ? '#000000' : t.card.face2 || t.card.face, dark ? 0.35 : 0.5) + '"/></radialGradient>' +
      '<radialGradient id="vg-' + id + '" cx="0.5" cy="0.5" r="0.72"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="' + (dark ? 0.45 : 0.12) + '"/></radialGradient>' +
      '<filter id="gl-' + id + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="' + (t.glowSize || 1.4) + '" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  }
  function foil(t) { return 'url(#fo-' + t.id + ')'; }

  function frameSVG(style, t) {
    var e = foil(t), e2 = c2(t);
    if (t.images.frame) return '<img class="layer" src="' + t.base + t.images.frame + '" alt="">';
    var s = '<svg class="layer" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + defs(t);
    if (style === 'arch') {
      s += '<rect x="2.5" y="2.5" width="95" height="155" rx="5" fill="none" stroke="' + e + '" stroke-width="1.1"/>' +
        '<rect x="4.6" y="4.6" width="90.8" height="150.8" rx="3.6" fill="none" stroke="' + e + '" stroke-width="0.35" opacity="0.8"/>';
      [[50, 4.6], [50, 155.4]].forEach(function (p) { s += '<path d="M' + (p[0] - 2.2) + ' ' + p[1] + ' L' + p[0] + ' ' + (p[1] - 1.6) + ' L' + (p[0] + 2.2) + ' ' + p[1] + ' L' + p[0] + ' ' + (p[1] + 1.6) + 'Z" fill="' + e + '"/>'; });
    } else if (style === 'corners') {
      s += '<rect x="3.5" y="3.5" width="93" height="153" rx="2.5" fill="none" stroke="' + e + '" stroke-width="0.5"/>';
      [[3.5, 3.5, 1, 1], [96.5, 3.5, -1, 1], [3.5, 156.5, 1, -1], [96.5, 156.5, -1, -1]].forEach(function (p) {
        var x = p[0], y = p[1], dx = p[2], dy = p[3];
        s += '<path d="M' + x + ' ' + (y + 11 * dy) + ' L' + x + ' ' + y + ' L' + (x + 11 * dx) + ' ' + y + '" fill="none" stroke="' + e + '" stroke-width="1.3"/>' +
          '<circle cx="' + (x + 3.2 * dx) + '" cy="' + (y + 3.2 * dy) + '" r="0.9" fill="' + e + '"/>';
      });
    } else if (style === 'glow') { // a fine neon line, lit but not blurred into a halo
      s += '<rect x="3" y="3" width="94" height="154" rx="7" fill="none" stroke="' + t.card.edge + '" stroke-width="0.9" filter="url(#gl-' + t.id + ')" opacity="0.9"/>' +
        '<rect x="5.2" y="5.2" width="89.6" height="149.6" rx="5.2" fill="none" stroke="' + e2 + '" stroke-width="0.3" opacity="0.7"/>' +
        sparkle(50, 3, 2.2, e2, 0.9);
    } else if (style === 'cloud') { // soft rounded border, cloud puffs only at the corners
      s += '<rect x="3.5" y="3.5" width="93" height="153" rx="10" fill="none" stroke="' + e + '" stroke-width="0.8"/>' +
        '<rect x="5.6" y="5.6" width="88.8" height="148.8" rx="8.5" fill="none" stroke="' + e2 + '" stroke-width="0.3" opacity="0.8"/>';
      [[4, 156, 1], [96, 156, -1]].forEach(function (p) {
        [[0, 0, 5.5], [6, 2, 4.5], [-1, -6, 4]].forEach(function (q) { s += '<circle cx="' + (p[0] + q[0] * p[2]) + '" cy="' + (p[1] + q[1]) + '" r="' + q[2] + '" fill="' + (t.card.puff || t.card.face2 || t.card.face) + '" stroke="' + e2 + '" stroke-width="0.45"/>'; });
      });
      s += sparkle(50, 3.5, 2.2, t.card.edge);
    } else if (style === 'facet') { // art-deco geometric gold lines
      s += '<rect x="2.5" y="2.5" width="95" height="155" rx="1.5" fill="none" stroke="' + e + '" stroke-width="1.1"/>' +
        '<rect x="5" y="5" width="90" height="150" fill="none" stroke="' + e + '" stroke-width="0.3"/>';
      [[5, 5, 1, 1], [95, 5, -1, 1], [5, 155, 1, -1], [95, 155, -1, -1]].forEach(function (p) {
        var x = p[0], y = p[1], dx = p[2], dy = p[3];
        s += '<path d="M' + x + ' ' + (y + 10 * dy) + ' L' + (x + 5 * dx) + ' ' + (y + 5 * dy) + ' L' + (x + 10 * dx) + ' ' + y + '" fill="none" stroke="' + e + '" stroke-width="0.5"/>' +
          '<path d="M' + (x + 2.4 * dx) + ' ' + (y + 2.4 * dy) + ' l' + (1.6 * dx) + ' 0 l0 ' + (1.6 * dy) + ' l' + (-1.6 * dx) + ' 0z" fill="' + e + '"/>';
      });
    } else if (style === 'orbit') { // thin border with small orbital arcs at the corners
      s += '<rect x="3" y="3" width="94" height="154" rx="3" fill="none" stroke="' + e + '" stroke-width="0.8"/>' +
        '<g fill="none" stroke="' + e + '" stroke-width="0.3" opacity="0.8"><path d="M3 18 A15 15 0 0 0 18 3"/><path d="M82 3 A15 15 0 0 0 97 18"/><path d="M3 142 A15 15 0 0 1 18 157"/><path d="M82 157 A15 15 0 0 1 97 142"/></g>' +
        [[11.5, 11.5], [88.5, 11.5], [11.5, 148.5], [88.5, 148.5]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="0.9" fill="' + t.card.edge + '"/>'; }).join('');
    } else { // double
      s += '<rect x="2.5" y="2.5" width="95" height="155" rx="4" fill="none" stroke="' + e + '" stroke-width="1.3"/>' +
        '<rect x="5" y="5" width="90" height="150" rx="2.5" fill="none" stroke="' + e + '" stroke-width="0.4"/>';
    }
    return s + '</svg>';
  }

  // a card's back can come from another deck: mix any back with any front (Settings → Decks & backs)
  function backFor(t) { var b = Themes.backId && registry[Themes.backId]; return b || t; }
  function backSVG(t, own) {
    if (!own) t = backFor(t);
    if (t.images.back) return '<img class="layer" src="' + t.base + t.images.back + '" alt="">';
    var ink = t.card.backInk, p = t.backPattern, art = t.images.backArt;
    var s = '<svg class="layer" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + defs(t) + '<rect width="100" height="160" rx="5" fill="url(#bk-' + t.id + ')"/>';
    var r = rng(12345);
    // the pattern stays inside the card's inner border instead of running out to the edge
    s += '<clipPath id="bc-' + t.id + '"><rect x="4" y="4" width="92" height="152" rx="4"/></clipPath><g clip-path="url(#bc-' + t.id + ')">';
    if (p === 'rays') {
      for (var i = 0; i < 36; i++) { var a = i * 10 * Math.PI / 180; s += '<line x1="50" y1="80" x2="' + (50 + 120 * Math.cos(a)) + '" y2="' + (80 + 120 * Math.sin(a)) + '" stroke="' + ink + '" stroke-width="' + (i % 2 ? 0.4 : 1.1) + '" opacity="0.5"/>'; }
      if (!art) s += '<circle cx="50" cy="80" r="15" fill="' + t.card.back + '" stroke="' + ink + '" stroke-width="1.2"/><circle cx="50" cy="80" r="9" fill="none" stroke="' + ink + '" stroke-width="0.6"/>';
    } else if (p === 'grid') {
      for (var x = -160; x < 260; x += 12) { s += '<line x1="' + x + '" y1="0" x2="' + (x + 160) + '" y2="160" stroke="' + ink + '" stroke-width="0.4" opacity="0.5"/><line x1="' + x + '" y1="160" x2="' + (x + 160) + '" y2="0" stroke="' + ink + '" stroke-width="0.4" opacity="0.5"/>'; }
      if (!art) s += '<rect x="35" y="65" width="30" height="30" transform="rotate(45 50 80)" fill="' + t.card.back + '" stroke="' + ink + '" stroke-width="1"/><circle cx="50" cy="80" r="5" fill="' + ink + '" opacity="0.8"/>';
    } else if (p === 'facets') {
      var pts = []; for (var k = 0; k < 26; k++) pts.push([r() * 100, r() * 160]);
      pts.forEach(function (a, ai) { pts.slice(ai + 1).forEach(function (b) { var d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 30) s += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + ink + '" stroke-width="0.35" opacity="0.55"/>'; }); });
      for (var g = 0; g < 9; g++) { var gy = r() * 160, gx = r() * 80; s += '<rect x="' + gx.toFixed(1) + '" y="' + gy.toFixed(1) + '" width="' + (6 + r() * 16).toFixed(1) + '" height="0.9" fill="' + (g % 2 ? c2(t) : (t.card.glitch || ink)) + '" opacity="0.7"/>'; }
    } else if (p === 'orbits') {
      [16, 26, 36, 46, 58].forEach(function (rr, i) { s += '<circle cx="50" cy="80" r="' + rr + '" fill="none" stroke="' + ink + '" stroke-width="' + (i % 2 ? 0.3 : 0.6) + '" opacity="0.6"' + (i === 3 ? ' stroke-dasharray="1.5 1.5"' : '') + '/>'; });
      s += '<g stroke="' + ink + '" stroke-width="0.3" opacity="0.5"><line x1="0" y1="80" x2="100" y2="80"/><line x1="50" y1="0" x2="50" y2="160"/><line x1="0" y1="30" x2="100" y2="130"/><line x1="100" y1="30" x2="0" y2="130"/></g>';
      for (var q = 0; q < 40; q++) s += '<circle cx="' + (r() * 100).toFixed(1) + '" cy="' + (r() * 160).toFixed(1) + '" r="' + (r() * 0.5 + 0.15).toFixed(2) + '" fill="' + ink + '" opacity="0.7"/>';
    } else if (p === 'thorns') { // creeping briar from the corners: one corner drawn, mirrored to all four so it is symmetrical
      var q = '';
      for (var v = 0; v < 3; v++) {
        var d = 'M0 0', px = 0, py = 0;
        for (var sg = 0; sg < 4; sg++) {
          var nx = px + 10 + r() * 6, ny = py + 15 + r() * 7, mx = (px + nx) / 2 + (r() - .5) * 14, my = (py + ny) / 2 + (r() - .5) * 8;
          if (nx > 46) nx = 46; if (ny > 76) ny = 76;
          d += ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + nx.toFixed(1) + ' ' + ny.toFixed(1);
          q += '<path d="M' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ' l2.6 -1.2 l-1.6 1.4z" fill="' + ink + '" opacity="0.8"/>';
          px = nx; py = ny;
        }
        q += '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="' + (0.9 - v * 0.2).toFixed(2) + '" opacity="' + (0.85 - v * 0.15).toFixed(2) + '"/>';
      }
      s += '<g>' + q + '</g><g transform="translate(100 0) scale(-1 1)">' + q + '</g><g transform="translate(0 160) scale(1 -1)">' + q + '</g><g transform="translate(100 160) scale(-1 -1)">' + q + '</g>';
      if (!art) s += '<circle cx="50" cy="80" r="13" fill="' + t.card.back + '" stroke="' + ink + '" stroke-width="1"/><path d="M50 70 C55 76 55 84 50 90 C45 84 45 76 50 70z" fill="none" stroke="' + ink + '" stroke-width="0.8"/><circle cx="50" cy="80" r="2" fill="' + ink + '"/>';
    } else if (p === 'phases') { // a column of moon phases over faint stars
      for (var k3 = 0; k3 < 50; k3++) s += '<circle cx="' + (r() * 100).toFixed(1) + '" cy="' + (r() * 160).toFixed(1) + '" r="' + (r() * 0.5 + 0.15).toFixed(2) + '" fill="' + ink + '" opacity="' + (r() * 0.5 + 0.2).toFixed(2) + '"/>';
      [-3, -2, -1, 1, 2, 3].forEach(function (k, i) {
        var cy = 80 + (k > 0 ? k - .5 : k + .5) * 22, rr = 4.6, f = Math.abs(k) / 3.2;
        s += '<circle cx="50" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + ink + '" stroke-width="0.4" opacity="0.7"/>' +
          '<path d="M50 ' + (cy - rr) + ' A' + rr + ' ' + rr + ' 0 0 ' + (k < 0 ? 1 : 0) + ' 50 ' + (cy + rr) + ' A' + (rr * f).toFixed(2) + ' ' + rr + ' 0 0 ' + (k < 0 ? 0 : 1) + ' 50 ' + (cy - rr) + 'z" fill="' + ink + '" opacity="0.85"/>';
      });
      s += '<line x1="50" y1="8" x2="50" y2="152" stroke="' + ink + '" stroke-width="0.25" opacity="0.4"/>';
    } else if (p === 'web') { // a spider's web strung from the top corners
      [[4, 4], [96, 4], [50, 156]].forEach(function (c, ci) {
        var spokes = 7, rings = 6, base = ci === 0 ? 0 : ci === 1 ? Math.PI / 2 : Math.PI;
        var ang = function (j) { return base + (ci === 2 ? Math.PI : Math.PI / 2) * j / (spokes - 1) * (ci === 2 ? 1 : 1); };
        for (var j = 0; j < spokes; j++) { var a2 = ci === 2 ? Math.PI + Math.PI * j / (spokes - 1) : ang(j); s += '<line x1="' + c[0] + '" y1="' + c[1] + '" x2="' + (c[0] + 60 * Math.cos(a2)).toFixed(1) + '" y2="' + (c[1] + 60 * Math.sin(a2)).toFixed(1) + '" stroke="' + ink + '" stroke-width="0.3" opacity="0.6"/>'; }
        for (var rg = 1; rg <= rings; rg++) {
          var rad = rg * 8.5, d2 = '';
          for (var j2 = 0; j2 < spokes; j2++) { var a3 = ci === 2 ? Math.PI + Math.PI * j2 / (spokes - 1) : ang(j2); d2 += (j2 ? ' Q' + (c[0] + rad * .86 * Math.cos(a3 - .13)).toFixed(1) + ' ' + (c[1] + rad * .86 * Math.sin(a3 - .13)).toFixed(1) + ' ' : 'M') + (c[0] + rad * Math.cos(a3)).toFixed(1) + ' ' + (c[1] + rad * Math.sin(a3)).toFixed(1); }
          s += '<path d="' + d2 + '" fill="none" stroke="' + ink + '" stroke-width="0.28" opacity="0.55"/>';
        }
      });
    } else if (p === 'waves') { // deep water: layered swells and a few drifting lights
      for (var wv = 0; wv < 22; wv++) { var wy = 6 + wv * 7, amp = 2 + (wv % 3); s += '<path d="M-5 ' + wy + ' q12.5 ' + (-amp) + ' 25 0 t25 0 t25 0 t25 0 t25 0" fill="none" stroke="' + ink + '" stroke-width="' + (wv % 3 ? 0.25 : 0.5) + '" opacity="' + (0.25 + (wv % 4) * 0.12).toFixed(2) + '"/>'; }
      for (var bl = 0; bl < 18; bl++) s += '<circle cx="' + (r() * 100).toFixed(1) + '" cy="' + (r() * 160).toFixed(1) + '" r="' + (r() * 0.7 + 0.25).toFixed(2) + '" fill="' + c2(t) + '" opacity="0.8"/>';
      if (!art) s += '<circle cx="50" cy="80" r="14" fill="' + t.card.back + '" stroke="' + ink + '" stroke-width="0.9"/><path d="M41 82 q4.5 -5 9 0 t9 0" fill="none" stroke="' + ink + '" stroke-width="0.9"/><path d="M43 77 q3.5 -4 7 0 t7 0" fill="none" stroke="' + ink + '" stroke-width="0.6"/><circle cx="50" cy="72" r="1.2" fill="' + c2(t) + '"/>';
    } else if (p === 'clouds') {
      for (var cc = 0; cc < 14; cc++) { var cy = cc < 7 ? 150 + r() * 14 : r() * 12, cx = r() * 100; s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (8 + r() * 10).toFixed(1) + '" fill="' + ink + '" opacity="0.13"/>'; }
      for (var st = 0; st < 14; st++) s += sparkle((r() * 90 + 5).toFixed(1), (r() * 140 + 10).toFixed(1), (r() * 1.6 + 0.6).toFixed(2), ink, 0.75);
    } else { // stars
      for (var k2 = 0; k2 < 70; k2++) s += '<circle cx="' + (r() * 100).toFixed(1) + '" cy="' + (r() * 160).toFixed(1) + '" r="' + (r() * 0.7 + 0.2).toFixed(2) + '" fill="' + ink + '" opacity="' + (r() * 0.6 + 0.3).toFixed(2) + '"/>';
      if (!art) s += '<circle cx="50" cy="80" r="16" fill="none" stroke="' + ink + '" stroke-width="0.6" opacity="0.7"/><path d="M57 70 A12 12 0 1 0 57 90 A9.5 9.5 0 1 1 57 70 Z" fill="' + ink + '"/>';
    }
    s += '</g>';
    if (art) {
      var fo = foil(t);
      s += '<circle cx="50" cy="80" r="37" fill="' + (t.card.back2 || t.card.back) + '" opacity="0.55"/><circle cx="50" cy="80" r="37" fill="none" stroke="' + fo + '" stroke-width="0.9"/><circle cx="50" cy="80" r="34.6" fill="none" stroke="' + fo + '" stroke-width="0.3"/>';
      for (var tk = 0; tk < 48; tk++) { var ta = tk * 7.5 * Math.PI / 180, r1 = tk % 4 ? 37.6 : 37.4, r2 = tk % 4 ? 38.8 : 40.2; s += '<line x1="' + (50 + r1 * Math.cos(ta)).toFixed(2) + '" y1="' + (80 + r1 * Math.sin(ta)).toFixed(2) + '" x2="' + (50 + r2 * Math.cos(ta)).toFixed(2) + '" y2="' + (80 + r2 * Math.sin(ta)).toFixed(2) + '" stroke="' + fo + '" stroke-width="' + (tk % 4 ? 0.25 : 0.5) + '"/>'; }
      s += '<image href="' + t.base + art + '" x="20" y="50" width="60" height="60" preserveAspectRatio="xMidYMid meet"/>' + sparkle(50, 33, 2.4, t.card.edge) + sparkle(50, 127, 2.4, t.card.edge);
    }
    s += '<rect width="100" height="160" rx="5" fill="url(#vg-' + t.id + ')"/><rect x="3" y="3" width="94" height="154" rx="4" fill="none" stroke="' + foil(t) + '" stroke-width="1"/><rect x="5.4" y="5.4" width="89.2" height="149.2" rx="3" fill="none" stroke="' + foil(t) + '" stroke-width="0.3"/></svg>';
    return s;
  }

  // suit icons (24x24, stroked)
  function suitPath(suit) {
    switch (suit) {
      case 'wands': return '<path d="M12 2v20M12 6c2.5-.5 3.5-2 3.5-4M12 10c-2.5-.5-3.5-2-3.5-4M12 14c2.5-.5 3.5-2 3.5-4"/>';
      case 'cups': return '<path d="M5.5 3h13v3.5a6.5 6.5 0 0 1-13 0zM12 13v6M8 21h8"/>';
      case 'swords': return '<path d="M12 1.5l2 3v11h-4v-11zM6.5 15.5h11M12 15.5v5"/><circle cx="12" cy="21.6" r="1.2"/>';
      case 'pentacles':
        var pts = [];
        for (var i = 0; i < 5; i++) { var a = (-90 + i * 144) * Math.PI / 180; pts.push((12 + 7.2 * Math.cos(a)).toFixed(2) + ' ' + (12 + 7.2 * Math.sin(a)).toFixed(2)); }
        return '<circle cx="12" cy="12" r="9.5"/><path d="M' + pts.join(' L') + ' Z"/>';
    }
    return '';
  }
  // solid, gilded suit emblems for card faces: they read at small sizes and look engraved, not clip-art
  function suitEmblem(suit, ink) {
    switch (suit) {
      case 'cups': return '<path d="M5 3.4 H19 C19 9.6 16 12.6 12 12.6 C8 12.6 5 9.6 5 3.4 Z"/><ellipse cx="12" cy="3.4" rx="7" ry="1" fill="none" stroke="' + ink + '" stroke-width="0.45"/><circle cx="12" cy="14.1" r="1.4"/><path d="M11.2 15.2 H12.8 V18.2 H11.2 Z"/><path d="M7.4 21 C8 19 10 18.2 12 18.2 C14 18.2 16 19 16.6 21 Z"/>';
      case 'swords': return '<path d="M12 0 L14.1 3.4 V16 H9.9 V3.4 Z"/><path d="M12 3.4 V15.4" fill="none" stroke="' + ink + '" stroke-width="0.5"/><path d="M7.2 16 C8.4 17.4 15.6 17.4 16.8 16 L16.2 17.9 C14.6 18.6 9.4 18.6 7.8 17.9 Z"/><path d="M11 18.4 H13 V21.4 H11 Z"/><path d="M12 21.2 L13.6 22.6 L12 24 L10.4 22.6 Z"/>';
      case 'wands': return '<path d="M10.2 23.4 C10.6 16 10.8 9 11 3.6 H13 C13.2 9 13.4 16 13.8 23.4 Z"/><path d="M10.6 9.2 H13.4 M10.4 15.6 H13.6" fill="none" stroke="' + ink + '" stroke-width="0.5"/><path d="M13 5.8 C16.6 2.6 20.4 3.4 21.2 5.6 C18.6 7.4 15.6 7.2 13 6.6 Z"/><path d="M11 10.8 C7.4 7.6 3.6 8.4 2.8 10.6 C5.4 12.4 8.4 12.2 11 11.6 Z"/><path d="M13 13.4 C16.2 11 19.4 11.6 20.2 13.4 C17.8 15 15.2 14.8 13 14.2 Z"/><path d="M12 0.4 C13.6 1.6 13.6 3.2 12 4 C10.4 3.2 10.4 1.6 12 0.4 Z"/>';
      case 'pentacles':
        var pts = []; for (var i = 0; i < 5; i++) { var a = (-90 + i * 144) * Math.PI / 180; pts.push((12 + 6.6 * Math.cos(a)).toFixed(2) + ' ' + (12 + 6.6 * Math.sin(a)).toFixed(2)); }
        return '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="8.1" fill="none" stroke="' + ink + '" stroke-width="0.5"/><path d="M' + pts.join(' L') + ' Z" fill="none" stroke="' + ink + '" stroke-width="0.8" stroke-linejoin="round"/>';
    }
    return '';
  }
  function suitIcon(suit, size, color, x, y, t) {
    if (t) { // on a card: gilded and solid, with a fine dark edge
      var dark = lum(t.card.face) < 0.5, edgeInk = dark ? mix(t.card.face, '#000000', 0.4) : mix(t.card.ink, t.card.face, 0.15);
      var fl = t.faceStyle === 'glow' ? ' filter="url(#gl-' + t.id + ')"' : '';
      return '<svg x="' + (x - size / 2) + '" y="' + (y - size / 2) + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" overflow="visible" fill="' + foil(t) + '" stroke="' + edgeInk + '" stroke-width="0.35"' + fl + '>' + suitEmblem(suit, edgeInk) + '</svg>';
    }
    var f = t && t.faceStyle === 'glow' ? ' filter="url(#gl-' + t.id + ')"' : '';
    return '<svg x="' + (x - size / 2) + '" y="' + (y - size / 2) + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" overflow="visible" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"' + f + '>' + suitPath(suit) + '</svg>';
  }
  var PIPS = {
    1: [[50, 80]], 2: [[50, 50], [50, 110]], 3: [[50, 45], [50, 80], [50, 115]],
    4: [[34, 52], [66, 52], [34, 108], [66, 108]], 5: [[34, 52], [66, 52], [50, 80], [34, 108], [66, 108]],
    6: [[34, 45], [66, 45], [34, 80], [66, 80], [34, 115], [66, 115]],
    7: [[34, 45], [66, 45], [50, 62], [34, 80], [66, 80], [34, 115], [66, 115]],
    8: [[34, 45], [66, 45], [50, 62], [34, 80], [66, 80], [50, 98], [34, 115], [66, 115]],
    9: [[34, 42], [66, 42], [34, 66], [66, 66], [50, 80], [34, 94], [66, 94], [34, 118], [66, 118]],
    10: [[34, 40], [66, 40], [50, 52], [34, 66], [66, 66], [34, 94], [66, 94], [50, 108], [34, 120], [66, 120]]
  };
  var BODY_GLYPH = function (name) { var b = global.AstroText.bodies[name]; if (b) return b.glyph; var s = global.AstroText.signs.filter(function (x) { return x.name === name; })[0]; return s ? s.glyph : '✦'; };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // letter-spacing adds space after the last letter too, which pushes centered text left: shift it back by half
  function spacingShift(t, size) {
    var m = /^(-?[\d.]+)(em|px)?$/.exec(String(t.fonts.displaySpacing || '').trim()); if (!m) return 0;
    return (m[2] === 'px' ? +m[1] : +m[1] * size) / 2;
  }
  function textEl(x, y, size, str, t, extra, color) {
    var dx = String(str).length > 1 ? spacingShift(t, size) : 0, n = String(str).length;
    // too wide for the card (long names, wide letters): squeeze it to fit between the frame's edges
    var est = n * size * ((t.fonts.displayCase === 'uppercase' ? 0.74 : 0.56) + (parseFloat(t.fonts.displaySpacing) || 0)), fit = est > 60 ? ' textLength="' + Math.min(est, 84).toFixed(1) + '" lengthAdjust="spacingAndGlyphs"' : '';
    if (fit) dx = 0;
    return '<text class="lbl"' + fit + ' x="' + (x + dx).toFixed(2) + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" fill="' + (color || t.card.ink) + '" style="font-family:var(--font-display);letter-spacing:var(--display-spacing);text-transform:var(--display-case)" ' + (extra || '') + '>' + esc(str) + '</text>';
  }
  // the big number or sign in a circle: no letter spacing, lining figures (some serif fonts drop 3/7/9 below the line)
  function bigEl(x, y, size, str, t, extra, color) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" fill="' + (color || t.card.ink) + '" style="font-family:var(--font-display);letter-spacing:0;font-variant-numeric:lining-nums;font-feature-settings:\'lnum\' 1" ' + (extra || '') + '>' + esc(str) + '</text>';
  }
  // Centre a symbol by its ink, not by the font's line box: every font and every glyph (digits, ♈, ☿…)
  // sits at a different height, so measure the actual drawn shape once and place its middle on (x, cy).
  var inkCache = {}, inkCtx = null;
  function inkOffset(str, family) {
    var probe = /^\d+$/.test(str) ? 'H' : str, k = family + '|' + probe;
    if (inkCache[k]) return inkCache[k];
    try {
      inkCtx = inkCtx || document.createElement('canvas').getContext('2d');
      inkCtx.font = '100px ' + family; var m = inkCtx.measureText(probe);
      if (m.actualBoundingBoxAscent == null) return { dy: .35, dx: 0 };
      var r = { dy: (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 200, dx: probe === 'H' ? 0 : (m.width / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 - (-m.actualBoundingBoxLeft)) / 100 };
      // only remember it once the font has actually loaded
      if (!document.fonts || document.fonts.check('100px ' + family, probe)) inkCache[k] = r;
      return r;
    } catch (e) { return { dy: .35, dx: 0 }; }
  }
  // the big center symbol, styled per theme; (x, cy) is where its middle goes
  // a drawn symbol (see icons.js) placed with its middle on (x, cy)
  function drawnEl(x, cy, size, g, t, extra, color) {
    var k = size / 24;
    return '<g transform="translate(' + (x - 12 * k).toFixed(2) + ' ' + (cy - 12 * k).toFixed(2) + ') scale(' + k.toFixed(4) + ')" fill="none" stroke="' + (color || t.card.ink) + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:' + (color || t.card.ink) + '" ' + (extra || '') + '>' + g + '</g>';
  }
  function glyphEl(x, cy, size, str, t) {
    var g = global.AstroGlyph && global.AstroGlyph(str);
    if (g) {
      size *= 0.95;
      if (t.faceStyle === 'glow') return drawnEl(x, cy, size, g, t, 'filter="url(#gl-' + t.id + ')"');
      if (t.faceStyle === 'glitch') return drawnEl(x - 1.3, cy, size, g, t, 'opacity="0.75"', t.card.glitch || '#9b5cff') + drawnEl(x + 1.3, cy + 0.4, size, g, t, 'opacity="0.7"', t.card.glitch2 || '#36d6e7') + drawnEl(x, cy, size, g, t);
      return drawnEl(x, cy, size, g, t);
    }
    var o = inkOffset(String(str), t.fonts.display), y = +(cy + o.dy * size).toFixed(2); x = +(x + o.dx * size).toFixed(2);
    if (t.faceStyle === 'glow') return bigEl(x, y, size, str, t, 'filter="url(#gl-' + t.id + ')"');
    if (t.faceStyle === 'glitch') {
      return bigEl(x - 1.3, y, size, str, t, 'opacity="0.75"', t.card.glitch || '#9b5cff') + bigEl(x + 1.3, y + 0.4, size, str, t, 'opacity="0.7"', t.card.glitch2 || '#36d6e7') + bigEl(x, y, size, str, t);
    }
    return bigEl(x, y, size, str, t);
  }
  // decoration behind the center symbol
  function centerDeco(t, cx, cy, rad, seed) {
    var e = t.card.edge, e2 = c2(t), s = '';
    switch (t.faceStyle) {
      case 'glow':
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="none" stroke="' + e + '" stroke-width="0.9" filter="url(#gl-' + t.id + ')"/>';
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rad + 4) + '" fill="none" stroke="' + e2 + '" stroke-width="0.25" opacity="0.6"/>' + sparkle(cx + rad + 2, cy - rad + 2, 1.8, e2, 0.9);
        return s;
      case 'rays':
        for (var i = 0; i < 16; i++) {
          var a = i * 22.5 * Math.PI / 180, l = i % 2 ? rad * 0.35 : rad * 0.6, w = 0.16;
          var x1 = cx + Math.cos(a - w) * rad, y1 = cy + Math.sin(a - w) * rad, x2 = cx + Math.cos(a + w) * rad, y2 = cy + Math.sin(a + w) * rad, x3 = cx + Math.cos(a) * (rad + l), y3 = cy + Math.sin(a) * (rad + l);
          s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + x3.toFixed(1) + ' ' + y3.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'Z" fill="' + e + '" opacity="0.75"/>';
        }
        return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + (t.card.sun || t.card.face) + '" stroke="' + e + '" stroke-width="0.8"/>';
      case 'glitch':
        var pts = [];
        for (var k = 0; k < 6; k++) { var b = (k * 60 - 90) * Math.PI / 180; pts.push((cx + Math.cos(b) * rad).toFixed(1) + ' ' + (cy + Math.sin(b) * rad).toFixed(1)); }
        s += '<path d="M' + pts.join(' L') + 'Z" fill="none" stroke="' + e + '" stroke-width="0.8"/>';
        s += '<path d="M' + pts[0] + ' L' + pts[3] + ' M' + pts[1] + ' L' + pts[4] + ' M' + pts[2] + ' L' + pts[5] + '" stroke="' + e + '" stroke-width="0.25" opacity="0.6"/>';
        var r = rng(seed);
        for (var g = 0; g < 4; g++) {
          var gy = cy - rad + r() * rad * 2, left = r() < 0.5, gw = 4 + r() * 12;
          s += '<rect x="' + (left ? cx - rad - gw - 2 + r() * 6 : cx + rad + 2 - r() * 6).toFixed(1) + '" y="' + gy.toFixed(1) + '" width="' + gw.toFixed(1) + '" height="' + (0.7 + r() * 1.1).toFixed(1) + '" fill="' + (g % 3 === 0 ? (t.card.glitch2 || '#36d6e7') : (t.card.glitch || '#9b5cff')) + '" opacity="0.85"/>';
        }
        return s;
      case 'orbit':
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="none" stroke="' + e + '" stroke-width="0.8"/>';
        s += '<g fill="none" stroke="' + e + '" stroke-width="0.4" opacity="0.85"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rad * 1.45) + '" ry="' + (rad * 0.5) + '" transform="rotate(-28 ' + cx + ' ' + cy + ')"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rad * 1.3) + '" ry="' + (rad * 0.42) + '" transform="rotate(32 ' + cx + ' ' + cy + ')" stroke-dasharray="1.2 1.2"/></g>';
        s += '<circle cx="' + (cx + rad * 1.2) + '" cy="' + (cy - rad * 0.65) + '" r="1.3" fill="' + e + '"/><circle cx="' + (cx - rad * 1.05) + '" cy="' + (cy + rad * 0.55) + '" r="1" fill="' + e + '"/>';
        return s + sparkle(cx, cy - rad - 6, 2.4, e);
      default:
        return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="none" stroke="' + e + '" stroke-width="0.7" opacity="0.8"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (rad + 5) + '" fill="none" stroke="' + e + '" stroke-width="0.3" opacity="0.6"/>';
    }
  }

  /* ---------- A real tarot card's anatomy ----------
   * numeral cartouche at the top, a framed picture window, a title plate at the bottom. Every drawn deck
   * uses it, so they read as tarot cards rather than playing cards (no corner index, no pip grid). */
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  var WIN = { x: 10, y: 22, w: 80, h: 107 };
  function windowPath(t) {
    var x = WIN.x, y = WIN.y, r = x + WIN.w, b = y + WIN.h;
    if (t.frame === 'arch' || t.frame === 'cloud') return 'M' + x + ' ' + b + ' V' + (y + 22) + ' A40 22 0 0 1 ' + r + ' ' + (y + 22) + ' V' + b + ' Z';
    if (t.frame === 'facet') return 'M' + (x + 5) + ' ' + y + ' H' + (r - 5) + ' L' + r + ' ' + (y + 5) + ' V' + (b - 5) + ' L' + (r - 5) + ' ' + b + ' H' + (x + 5) + ' L' + x + ' ' + (b - 5) + ' V' + (y + 5) + ' Z';
    return 'M' + (x + 2) + ' ' + y + ' H' + (r - 2) + ' Q' + r + ' ' + y + ' ' + r + ' ' + (y + 2) + ' V' + (b - 2) + ' Q' + r + ' ' + b + ' ' + (r - 2) + ' ' + b + ' H' + (x + 2) + ' Q' + x + ' ' + b + ' ' + x + ' ' + (b - 2) + ' V' + (y + 2) + ' Q' + x + ' ' + y + ' ' + (x + 2) + ' ' + y + ' Z';
  }
  // a quiet texture inside the window, in the deck's own motif
  function windowTexture(t, seed) {
    var e = t.card.edge, e2 = c2(t), s = '', r = rng(seed || 7), cx = 50, cy = 75;
    switch (t.faceStyle) {
      case 'orbit':
        [18, 30, 44].forEach(function (rr, i) { s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + e + '" stroke-width="0.25" opacity="' + (0.35 - i * 0.07) + '"' + (i === 1 ? ' stroke-dasharray="1 1.4"' : '') + '/>'; });
        for (var q = 0; q < 26; q++) s += '<circle cx="' + (10 + r() * 80).toFixed(1) + '" cy="' + (22 + r() * 107).toFixed(1) + '" r="' + (r() * 0.35 + 0.12).toFixed(2) + '" fill="' + e + '" opacity="' + (r() * 0.5 + 0.25).toFixed(2) + '"/>';
        return s;
      case 'rays':
        for (var i = 0; i < 24; i++) { var a = i * 15 * Math.PI / 180; s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 90 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + 90 * Math.sin(a)).toFixed(1) + '" stroke="' + e + '" stroke-width="' + (i % 2 ? 0.2 : 0.45) + '" opacity="0.22"/>'; }
        return s;
      case 'glitch':
        var pts = []; for (var k = 0; k < 14; k++) pts.push([10 + r() * 80, 22 + r() * 107]);
        pts.forEach(function (p1, i1) { pts.slice(i1 + 1).forEach(function (p2) { if (Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) < 30) s += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="' + e + '" stroke-width="0.22" opacity="0.28"/>'; }); });
        return s;
      case 'glow':
        for (var st = 0; st < 30; st++) s += '<circle cx="' + (10 + r() * 80).toFixed(1) + '" cy="' + (22 + r() * 107).toFixed(1) + '" r="' + (r() * 0.45 + 0.12).toFixed(2) + '" fill="' + (st % 3 ? e2 : e) + '" opacity="' + (r() * 0.55 + 0.2).toFixed(2) + '"/>';
        return s;
      default:
        for (var d = 0; d < 18; d++) s += '<circle cx="' + (10 + r() * 80).toFixed(1) + '" cy="' + (22 + r() * 107).toFixed(1) + '" r="' + (r() * 0.35 + 0.12).toFixed(2) + '" fill="' + e + '" opacity="' + (r() * 0.4 + 0.15).toFixed(2) + '"/>';
        return s;
    }
  }
  function plate(t, title) {
    var e = foil(t), size = Math.min(6.4, 64 / (String(title).length * (t.fonts.displayCase === 'uppercase' ? 0.82 : 0.62)));
    return '<path d="M15 134 H85 L88 141 L85 148 H15 L12 141 Z" fill="' + (t.card.plate || 'none') + '" stroke="' + e + '" stroke-width="0.55"/>' +
      '<path d="M17.5 136 H82.5 M17.5 146 H82.5" stroke="' + e + '" stroke-width="0.18" opacity="0.7"/>' +
      textEl(50, 141 + size * 0.36, size, title, t);
  }
  function cartouche(t, inner) {
    var e = foil(t);
    return '<path d="M38 9 H62 L64.5 13.75 L62 18.5 H38 L35.5 13.75 Z" fill="' + (t.card.plate || 'none') + '" stroke="' + e + '" stroke-width="0.5"/>' + inner;
  }
  // the shell every drawn card shares: card ground, picture window, cartouche, plate
  function shell(t, top, title, seed) {
    var id = t.id, wp = windowPath(t);
    var s = '<svg class="layer" viewBox="0 0 100 160" overflow="hidden">' + defs(t) + '<clipPath id="wc-' + id + '"><path d="' + wp + '"/></clipPath>' +
      '<rect width="100" height="160" rx="5" fill="url(#fg-' + id + ')"/><rect width="100" height="160" rx="5" fill="url(#vg-' + id + ')"/>' +
      '<path d="' + wp + '" fill="url(#wg-' + id + ')"/>' +
      '<g clip-path="url(#wc-' + id + ')">' + windowTexture(t, seed) + '</g>' +
      '<path d="' + wp + '" fill="none" stroke="' + foil(t) + '" stroke-width="0.6"/>' +
      '<path d="' + wp + '" fill="none" stroke="' + t.card.edge + '" stroke-width="0.2" opacity="0.6" transform="translate(50 75.5) scale(0.955 0.97) translate(-50 -75.5)"/>';
    if (top != null) s += cartouche(t, top);
    if (title) s += plate(t, title);
    return s;
  }
  function headgear(rank, t) {
    var f = foil(t);
    switch (rank) {
      case 14: return '<path d="M38 56 L40 44 L44.5 50 L50 41 L55.5 50 L60 44 L62 56 Z" fill="' + f + '"/><rect x="38" y="56.5" width="24" height="2.6" rx="0.6" fill="' + f + '"/>'; // King: tall crown
      case 13: return '<path d="M40 57 L41.5 48 L46 53 L50 46 L54 53 L58.5 48 L60 57 Z" fill="' + f + '"/><circle cx="50" cy="44" r="1.6" fill="' + f + '"/><rect x="40" y="57.3" width="20" height="2" rx="0.6" fill="' + f + '"/>'; // Queen: crown with an orb
      case 12: return '<path d="M41 59 V50 A9 9 0 0 1 59 50 V59 Z" fill="none" stroke="' + f + '" stroke-width="1.1"/><path d="M42.5 53 H57.5 M50 41 V44 M50 41 C53 39 57 40 59 43" fill="none" stroke="' + f + '" stroke-width="0.9"/>'; // Knight: helm with a plume
      default: return '<path d="M41 58 C41 50 59 50 59 58 Z" fill="' + f + '"/><path d="M57 52 C62 46 63 42 60 39" fill="none" stroke="' + f + '" stroke-width="0.9"/>'; // Page: cap with a feather
    }
  }
  // pips arranged the way old tarot decks do: a line, a triangle, a lozenge, then a ring around a center
  function pipPositions(n) {
    var cx = 50, cy = 76;
    if (n === 2) return [[cx, 52], [cx, 100]];
    if (n === 3) return [[cx, 50], [34, 98], [66, 98]];
    if (n === 4) return [[cx, 44], [30, 76], [70, 76], [cx, 108]];
    var out = [];
    for (var i = 0; i < n; i++) { var a = (-90 + i * 360 / n) * Math.PI / 180; out.push([cx + 27 * Math.cos(a), cy + 38 * Math.sin(a)]); }
    return out;
  }

  function generatedFace(card, t) {
    var ink = t.card.ink, seed = hash(card.id + t.id), s;
    if (card.arcana === 'major') {
      s = shell(t, textEl(50, 16, 5.6, card.numeral, t), card.name, seed);
      s += centerDeco(t, 50, 74, 21, seed);
      s += glyphEl(50, 74, 26, BODY_GLYPH(card.astro), t);
    } else if (!card.court) {
      s = shell(t, textEl(50, 16, card.rank === 1 ? 4.6 : 5.6, card.rank === 1 ? 'ACE' : ROMAN[card.rank], t), card.name, seed);
      if (card.rank === 1) { s += centerDeco(t, 50, 75, 23, seed); s += suitIcon(card.suit, 34, ink, 50, 75, t); }
      else {
        var pips = pipPositions(card.rank), size = card.rank <= 4 ? 21 : card.rank <= 6 ? 18.5 : card.rank <= 8 ? 16 : 14.5;
        if (card.rank >= 5) s += '<circle cx="50" cy="76" r="5.5" fill="none" stroke="' + foil(t) + '" stroke-width="0.5"/>' + sparkle(50, 76, 3, t.card.edge);
        pips.forEach(function (p) { s += suitIcon(card.suit, size, ink, p[0], p[1], t); });
      }
    } else {
      s = shell(t, '<g transform="translate(46.2 10.2) scale(0.32)">' + '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + ink + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + suitPath(card.suit) + '</svg></g>', card.name, seed);
      s += headgear(card.rank, t);
      s += centerDeco(t, 50, 85, 20, seed);
      s += suitIcon(card.suit, 26, ink, 50, 85, t);
    }
    return s + '</svg>';
  }

  // artFit 'window': the art sits in a window above the card's name, on the plain card color (for art
  // that is painted without a title or border, such as Skeleton Deco). If the image is missing, the drawn face returns.
  function windowFace(card, t) {
    // sized to fit between the frame's corner marks (about 64 of the card's 100 units)
    var nameSize = Math.min(7, 64 / (card.name.length * 0.78));
    return '<svg class="layer" viewBox="0 0 100 160" overflow="hidden">' + defs(t) + '<rect width="100" height="160" rx="5" fill="url(#fg-' + t.id + ')"/>' +
      (card.numeral ? textEl(50, 13, 5.5, card.numeral, t) : '') + textEl(50, 141, nameSize, card.name, t) + '</svg>';
  }

  // living-card layers made from the painting itself (tools/make_fx.py): a glow copy of what's lit, and a video loop
  function hasFX(t, id, kind) { var f = (window.THEME_FX || {})[t.id]; return !!(f && f[kind] && f[kind].indexOf(id) >= 0); }
  function livingLayers(card, t, art) {
    if (!t.motion || !art) return '';
    var s = '', base = t.base, d = (hash(card.id) % 17) / 10;
    if (hasFX(t, card.id, 'glow')) {
      var g = base + 'glow/' + card.id + '.webp';
      s += '<img class="layer art window glow bloom" src="' + g + '" alt="" style="animation-delay:-' + d + 's" data-onerr="remove">' +
        '<img class="layer art window glow" src="' + g + '" alt="" style="animation-delay:-' + d + 's" data-onerr="remove">';
    }
    if (hasFX(t, card.id, 'loops')) s += '<video class="layer art window loop" muted loop playsinline preload="none" poster="' + art + '" data-src="' + base + 'loops/' + card.id + '.mp4"></video>';
    return s;
  }

  // A tarot card element. faceUp controls the flip state.
  // The label template: every deck that isn't a historical scan gets the same name plate, in the same place and
  // shape as the drawn decks' own plate, filled in from the card's name, so a new deck is just 78 pictures.
  // The text shrinks to fit (never cut off); it stays upright when the card is reversed.
  function hasPlate(t) { return t.namePlate === true || (t.namePlate !== false && t.artFit === 'scan' && !t.publicDomain); }
  function plateColors(t) { return { bg: t.plate && t.plate.bg || t.card.face, ink: t.plate && t.plate.ink || t.card.ink, edge: t.plate && t.plate.edge || t.card.edge, font: t.fonts.display }; }
  function plateText(name) {
    var n = name.length, size = Math.min(5.6, 66 / (n * 0.8));       // uppercase letters run about 0.8 of their size wide
    return { size: size, squeeze: n * size * 0.8 > 66 ? 66 : 0 };
  }
  function namePlate(card, t) {
    var c = plateColors(t), name = String(card.name).toUpperCase(), f = plateText(name);
    return '<svg class="name-plate" viewBox="0 0 100 160" aria-hidden="true">' +
      '<path d="M15 134 H85 L88 141 L85 148 H15 L12 141 Z" fill="' + c.bg + '" stroke="' + c.edge + '" stroke-width="0.7"/>' +
      '<path d="M17.5 136 H82.5 M17.5 146 H82.5" stroke="' + c.edge + '" stroke-width="0.22" opacity="0.7"/>' +
      '<text x="50" y="' + (141 + f.size * 0.36).toFixed(2) + '" text-anchor="middle" font-size="' + f.size.toFixed(2) + '" font-weight="600" fill="' + c.ink + '"' +
      (f.squeeze ? ' textLength="' + f.squeeze + '" lengthAdjust="spacingAndGlyphs"' : '') + ' style="font-family:' + esc(c.font).replace(/"/g, "'") + ';letter-spacing:0.06em">' + esc(name) + '</text></svg>';
  }
  Themes.hasPlate = hasPlate;
  Themes.cardHTML = function (card, opts) {
    opts = opts || {};
    var t = opts.theme || current, art = Themes.artUrl(t, card.id), win = !!art && t.artFit === 'window';
    // a scanned historical card is the whole card: its own border and title, nothing drawn over it
    var face = art && t.artFit === 'scan'
      ? '<img class="layer art scan" src="' + art + '" alt="" data-fallback="' + card.id + '">'
      : win
      ? '<div class="layer win-face">' + windowFace(card, t) + '<img class="layer art window" src="' + art + '" alt="" data-fallback="' + card.id + '" data-fallback-up="1">' + livingLayers(card, t, art) + '</div>' + frameSVG(t.frame, t)
      : generatedFace(card, t) + (art ? '<img class="layer art" src="' + art + '" alt="" data-onerr="remove">' : '') + frameSVG(t.frame, t);
    return '<div class="card' + (opts.faceUp ? ' up' : '') + (opts.reversed ? ' rev' : '') + (t.motion && art ? ' alive' : '') + (opts.cls ? ' ' + opts.cls : '') + '"' + (opts.attrs || '') + '>' +
      '<div class="card-inner"><div class="card-side card-back">' + backSVG(opts.backOf ? registry[opts.backOf] || t : opts.backTheme || t, !!opts.backOf) + '</div>' +
      '<div class="card-side card-face"><div class="face-rot">' + face + '</div>' + (art && hasPlate(t) ? namePlate(card, t) : '') + (t.motion && t.motion.motes && art ? motionFX(card, t) : '') + '</div></div></div>';
  };

  /* ---------- Living cards (a pack sets motion: true) ----------
   * Painted art can't move by itself, so the card gets three light touches drawn over it, all in CSS:
   * a glint that sweeps across the gold now and then, motes that drift by suit (embers rising for Wands,
   * tears falling for Cups, silver flecks for Swords, gold dust for Pentacles and the Major Arcana), and depth:
   * the painting shifts a little against the frame as the phone tilts. Off with reduced motion or Light motion. */
  var MOTES = { wands: 'ember', cups: 'tear', swords: 'steel', pentacles: 'dust' };
  function motionFX(card, t) {
    var kind = MOTES[card.suit] || 'dust', seed = hash(card.id), s = '<div class="fx fx-' + kind + '" aria-hidden="true"><i class="glint" style="animation-delay:' + ((seed % 50) / 10) + 's"></i>';
    for (var i = 0; i < 7; i++) {
      var r = hash(card.id + i);
      s += '<i class="mote" style="left:' + (14 + r % 72) + '%;animation-delay:-' + ((r >> 8) % 90) / 10 + 's;animation-duration:' + (5 + (r >> 4) % 50 / 10) + 's;--dx:' + ((r >> 12) % 24 - 12) + 'px"></i>';
    }
    return s + '</div>';
  }
  /* Video loops play only on face-up cards that are on screen, at most four at a time (the biggest win),
   * and load only when first needed. The painting stays underneath, so nothing changes until a clip is ready. */
  (function () {
    if (typeof document === 'undefined' || !window.IntersectionObserver) return;
    var visible = new Set(), queued = 0;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }); sync(); }, { threshold: 0.3 });
    function sync() {
      queued = 0;
      var still = document.documentElement.classList.contains('still');
      var want = Array.prototype.filter.call(document.querySelectorAll('video.loop'), function (v) {
        if (!v.isConnected) return false; var c = v.closest('.card'); return !still && c && c.classList.contains('up') && visible.has(v);
      }).sort(function (a, b) { return b.getBoundingClientRect().width - a.getBoundingClientRect().width; }).slice(0, 4);
      document.querySelectorAll('video.loop').forEach(function (v) {
        if (want.indexOf(v) >= 0) {
          if (!v.src) { v.src = v.getAttribute('data-src'); v.onerror = function () { v.remove(); }; v.onplaying = function () { v.classList.add('playing'); }; }
          var p = v.play(); if (p && p.catch) p.catch(function () { });
        } else if (!v.paused) v.pause();
      });
    }
    function later() { if (!queued) queued = setTimeout(sync, 120); }
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(function (n) { if (n.querySelectorAll) n.querySelectorAll('video.loop').forEach(function (v) { io.observe(v); }); }); });
      later();
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  })();

  // depth: the phone's tilt (or the mouse, in a browser) nudges every painting a few pixels
  (function () {
    var root = document.documentElement, tx = 0, ty = 0, raf = 0;
    function apply() { raf = 0; root.style.setProperty('--tilt-x', tx.toFixed(2) + 'px'); root.style.setProperty('--tilt-y', ty.toFixed(2) + 'px'); }
    function set(x, y) { return; /* turned off everywhere: paintings stay still (kept here in case it comes back) */ tx = Math.max(-6, Math.min(6, x)); ty = Math.max(-6, Math.min(6, y)); if (!raf) raf = requestAnimationFrame(apply); }
    // measured from how the phone is being held right now (a slowly following rest angle), so a painting sits
    // centred while the phone is still and only drifts while it moves, however the phone is tipped
    var g0 = null, b0 = null;
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      if (g0 === null) { g0 = e.gamma; b0 = e.beta; }
      g0 += (e.gamma - g0) * 0.03; b0 += (e.beta - b0) * 0.03;
      set(-(e.gamma - g0) / 4, -(e.beta - b0) / 5);
    });
    window.addEventListener('mousemove', function (e) { set((innerWidth / 2 - e.clientX) / innerWidth * 10, (innerHeight / 2 - e.clientY) / innerHeight * 10); });
  })();

  // Same frame + colors used for zodiac signs and numerology numbers, so one pack skins everything.
  Themes.symbolCardHTML = function (o) {
    var t = current, art = o.artKey ? Themes.artUrl(t, o.artKey) : null, seed = hash(String(o.big) + (o.top || '') + t.id);
    var top = o.top ? textEl(50, 16, Math.min(4.8, 24 / (String(o.top).length * 0.62)), o.top, t) : null;
    var s = shell(t, top, o.bottom || '', seed);
    var bs = o.bigSize || 34, inner = o.inner;
    s += centerDeco(t, 50, 75, 23, seed);
    s += inner ? inner : glyphEl(50, 75, bs * 0.85, o.big, t);
    s += '</svg>';
    return '<div class="card up symbol' + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '><div class="card-inner"><div class="card-side card-face">' +
      s + (art ? '<img class="layer art" src="' + art + '" alt="" data-onerr="remove">' : '') + frameSVG(t.frame, t) + '</div></div></div>';
  };

  /* Element cards (data/elements.js): the classical alchemical symbols, gilded, in the deck's own style. */
  function elementSymbol(id, t) {
    var f = foil(t), g = t.faceStyle === 'glow' ? ' filter="url(#gl-' + t.id + ')"' : '', a = ' fill="none" stroke="' + f + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"' + g;
    switch (id) {
      case 'fire': return '<path d="M50 57 L67 87 H33 Z"' + a + '/>';
      case 'water': return '<path d="M33 63 H67 L50 93 Z"' + a + '/>';
      case 'air': return '<path d="M50 57 L67 87 H33 Z M38.5 77 H61.5"' + a + '/>';
      case 'earth': return '<path d="M33 63 H67 L50 93 Z M38.5 73 H61.5"' + a + '/>';
      default: // spirit: a wheel of eight spokes
        var s = '<circle cx="50" cy="75" r="14"' + a + '/><circle cx="50" cy="75" r="3"' + a + '/>';
        for (var i = 0; i < 8; i++) { var an = i * 45 * Math.PI / 180; s += '<path d="M' + (50 + 4.5 * Math.cos(an)).toFixed(2) + ' ' + (75 + 4.5 * Math.sin(an)).toFixed(2) + ' L' + (50 + 12.5 * Math.cos(an)).toFixed(2) + ' ' + (75 + 12.5 * Math.sin(an)).toFixed(2) + '" fill="none" stroke="' + f + '" stroke-width="1.1"' + g + '/>'; }
        return s;
    }
  }
  Themes.elementCardHTML = function (el, o) {
    o = o || {};
    return Themes.symbolCardHTML({ top: o.top === false ? null : 'Element', bottom: o.bottom === false ? null : el.name, big: el.id, inner: elementSymbol(el.id, current), artKey: 'element-' + el.id, cls: o.cls, attrs: o.attrs });
  };

  Themes.faceFallback = function (id) { var c = window.TarotData && TarotData.byId(id); return c ? generatedFace(c, current) : ''; };

  // a card's layers as standalone SVG/image sources, for drawing it into a shared image
  function standalone(svg, t) {
    return svg.replace('<svg class="layer" ', '<svg xmlns="http://www.w3.org/2000/svg" ')
      .replace(/var\(--font-display\)/g, t.fonts.display.replace(/"/g, "'")).replace(/var\(--display-spacing\)/g, t.fonts.displaySpacing).replace(/var\(--display-case\)/g, t.fonts.displayCase);
  }
  Themes.shareLayers = function (card, t) {
    t = t || current;
    var art = Themes.artUrl(t, card.id), win = !!art && t.artFit === 'window';
    var scan = !!art && t.artFit === 'scan';
    return { plate: hasPlate(t) ? plateColors(t) : null, face: standalone(win ? windowFace(card, t) : generatedFace(card, t), t), art: art, win: win, scan: scan, frame: scan ? '' : standalone(frameSVG(t.frame, t), t), back: standalone(backSVG(t), t) };
  };

  Themes.backSVGString = function () { return backSVG(current).replace('class="layer" ', 'xmlns="http://www.w3.org/2000/svg" '); };

  Themes.suitIcon = function (suit, size, color) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + suitPath(suit) + '</svg>'; };
  Themes.bodyGlyph = BODY_GLYPH;

  global.Themes = Themes;
})(window);
