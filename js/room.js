/* =====================================================================================
 * The reading table: the surface, a mat or cover laid on it, and the light in the room.
 * Everything here is drawn in code (SVG noise and CSS gradients), so it costs no downloads.
 *
 * Painted art can replace any of them later: drop a WebP into
 *   art/table/<id>.webp   (a tileable or full-screen table surface, ~1080×1920)
 *   art/mat/<id>.webp     (a mat or cloth, ~1200×1200, any shape on a transparent background)
 * and add `img: true` to its entry below. The drawn version stays underneath as the fallback.
 *
 * None of this touches the draw: the cards are shuffled by T.shuffle() before any animation plays.
 * ===================================================================================== */
(function () {
  function svgUrl(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  function noise(w, h, freq, oct, seed, matrix, type) {
    return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><filter id="f" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="' + (type || 'fractalNoise') + '" baseFrequency="' + freq + '" numOctaves="' + oct + '" seed="' + seed + '" stitchTiles="stitch"/>' +
      '<feColorMatrix type="matrix" values="' + matrix + '"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>');
  }
  // a fine speckle that makes flat colour read as a material
  var GRAIN = noise(220, 220, '0.9', 2, 4, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0');
  var WEAVE = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="6" height="6"><path d="M0 1.5h6M0 4.5h6" stroke="#fff" stroke-opacity=".05"/><path d="M1.5 0v6M4.5 0v6" stroke="#000" stroke-opacity=".12"/></svg>');

  // the wood: smooth noise stretched along the grain, folded into growth rings, with fine fibres and plank seams on top
  function wood(r, g, b, seed) {
    var rings = '0 .35 .8 1 .7 .3 .1 .45 .9 .75 .35 .15 .55 1 .6 .2 0';
    var fig = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="1000"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.0018" numOctaves="3" seed="' + seed + '" stitchTiles="stitch"/>' +
      '<feComponentTransfer><feFuncR type="table" tableValues="' + rings + '"/></feComponentTransfer>' +
      '<feColorMatrix type="matrix" values="' + (r * .55) + ' 0 0 0 ' + (r * .45) + '  ' + (g * .55) + ' 0 0 0 ' + (g * .45) + '  ' + (b * .55) + ' 0 0 0 ' + (b * .45) + '  0 0 0 0 1"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>');
    var fib = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="1000"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.5 0.008" numOctaves="2" seed="' + (seed + 5) + '" stitchTiles="stitch"/>' +
      '<feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.4 0 0 0 .75"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>');
    return ['linear-gradient(90deg, rgba(0,0,0,.55) 0 1.5px, rgba(255,255,255,.05) 1.5px 3px, transparent 3px 100%) 0 0 / 133px 100%',
      'linear-gradient(90deg, rgba(0,0,0,.18), transparent 30%, rgba(0,0,0,.1) 70%, rgba(0,0,0,.22)) 0 0 / 133px 100%',
      fib + ' 0 0 / 400px 1000px', fig + ' 0 0 / 400px 1000px'].join(', ');
  }
  // stone with veins: turbulence creases picked out as thin bright lines
  function stone(base, vein, a, seed) {
    var veins = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700"><filter id="v" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="turbulence" baseFrequency="0.0055" numOctaves="5" seed="' + seed + '" stitchTiles="stitch"/>' +
      '<feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.4 0 0 0 1"/>' +
      '<feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0 0 0 .1 ' + a + ' 1"/></feComponentTransfer>' +
      '<feComposite in="SourceGraphic" operator="in"/></filter><rect width="100%" height="100%" fill="' + vein + '" filter="url(#v)"/></svg>');
    var cloud = noise(700, 700, '0.004', 3, seed + 3, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .22 0 0 0 -.06');
    return veins + ' 0 0 / 700px 700px, ' + cloud + ' 0 0 / 700px 700px, ' + base;
  }

  var SURFACES = [
    { id: 'none', name: 'No table', note: 'Just the deck’s own background' },
    { id: 'walnut', name: 'Walnut', bg: function () { return wood(0.30, 0.17, 0.09, 7) + ', #1b110a'; } },
    { id: 'ebony', name: 'Ebony', bg: function () { return wood(0.14, 0.105, 0.095, 3) + ', #0b0807'; } },
    { id: 'marble', name: 'Black marble', bg: function () { return stone('#0d0c0f', '#d9c49a', .55, 21); } },
    { id: 'slate', name: 'Slate', bg: function () { return noise(300, 300, '0.02', 4, 5, '0 0 0 0 .2  0 0 0 0 .23  0 0 0 0 .27  .5 0 0 0 0') + ' 0 0 / 300px 300px, ' + GRAIN + ', #121519'; } },
    { id: 'velvet', name: 'Velvet', bg: function () { return 'radial-gradient(120% 80% at 30% 20%, rgba(80,110,170,.18), transparent 60%), ' + GRAIN + ', #0c1424'; } }
  ];

  // a corner flourish for the altar cloth (drawn once, mirrored into four corners)
  var CORNER = function (c) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="none" stroke="' + c + '" stroke-width="1.3">' +
      '<path d="M6 58V12a6 6 0 0 1 6-6h46"/><path d="M14 58V20a6 6 0 0 1 6-6h38" stroke-opacity=".5"/>' +
      '<circle cx="12" cy="12" r="3.2" fill="' + c + '"/><path d="M22 30c6-10 14-12 22-8M30 22c-10 6-12 14-8 22" stroke-opacity=".8"/>' +
      '<path d="M24 24l5 5" stroke-opacity=".7"/></svg>';
  };
  function corners(c) {
    var s = CORNER(c);
    // four orientations, positioned in the corners of the mat
    function rot(a) { return svgUrl(s.replace(/(<svg[^>]*>)/, '$1<g transform="rotate(' + a + ' 32 32)">').replace('</svg>', '</g></svg>')); }
    return [rot(0) + ' left 4px top 4px / 54px no-repeat', rot(90) + ' right 4px top 4px / 54px no-repeat', rot(270) + ' left 4px bottom 4px / 54px no-repeat', rot(180) + ' right 4px bottom 4px / 54px no-repeat'];
  }
  function starfield(seed) {
    var s = seed, rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, dots = '';
    for (var i = 0; i < 70; i++) dots += '<circle cx="' + (rnd() * 400).toFixed(1) + '" cy="' + (rnd() * 400).toFixed(1) + '" r="' + (rnd() < .12 ? 1.4 : .6 + rnd() * .5).toFixed(2) + '" fill="#fff" fill-opacity="' + (.35 + rnd() * .6).toFixed(2) + '"/>';
    var lines = '';
    for (var k = 0; k < 4; k++) { var x = rnd() * 360 + 20, y = rnd() * 360 + 20, d = 'M' + x.toFixed(0) + ' ' + y.toFixed(0); for (var j = 0; j < 4; j++) { x += (rnd() - .5) * 70; y += (rnd() - .5) * 70; d += 'L' + x.toFixed(0) + ' ' + y.toFixed(0); } lines += '<path d="' + d + '" stroke="#fff" stroke-opacity=".18" stroke-width=".7" fill="none"/>'; }
    return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">' + lines + dots + '</svg>');
  }
  var RING = svgUrl((function () {
    var t = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none" stroke="#d9c49a"><circle cx="200" cy="200" r="186" stroke-opacity=".35"/><circle cx="200" cy="200" r="168" stroke-opacity=".22"/><circle cx="200" cy="200" r="120" stroke-opacity=".12" stroke-dasharray="2 6"/>';
    for (var i = 0; i < 72; i++) { var a = i * 5 * Math.PI / 180, r1 = i % 6 ? 180 : 172; t += '<path stroke-opacity=".35" d="M' + (200 + Math.cos(a) * r1).toFixed(1) + ' ' + (200 + Math.sin(a) * r1).toFixed(1) + 'L' + (200 + Math.cos(a) * 186).toFixed(1) + ' ' + (200 + Math.sin(a) * 186).toFixed(1) + '"/>'; }
    return t + '</svg>';
  })());


  /* painted cloths: drawn once on a canvas (the same painting dresses the 3D cloth) */
  function prng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function blotches(x, W, D, r, n, size, cols) {
    for (var i = 0; i < n; i++) { var px = r() * W, py = r() * D, rad = size * (.4 + r()), g = x.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, cols[i % cols.length]); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
  }
  function grain(x, W, D, r, n, a) { for (var i = 0; i < n; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(0,0,0,' + a * 1.4 + ')'; x.fillRect(r() * W, r() * D, 1.4, 1.4); } }
  var PAINT = {
    // the 24 runes of the Elder Futhark in a ring, as if stitched in faded gold
    runering: function (x, W, D) {
      var r = prng(11), g = x.createRadialGradient(W / 2, D * .45, 0, W / 2, D * .45, Math.max(W, D) * .7); g.addColorStop(0, '#20232c'); g.addColorStop(1, '#0b0c10');
      x.fillStyle = g; x.fillRect(0, 0, W, D); blotches(x, W, D, r, 40, Math.min(W, D) * .2, ['rgba(60,70,90,.18)', 'rgba(0,0,0,.25)']); grain(x, W, D, r, W * D / 90, .05);
      var R = Math.min(W, D) * .35, cx = W / 2, cy = D / 2, ink = 'rgba(214,186,120,', G = window.Runes && window.Runes.glyphs;
      x.strokeStyle = ink + '.42)'; x.lineWidth = Math.max(1.2, R * .006);
      [1.12, 1.08, .86, .82, .3].forEach(function (k) { x.beginPath(); x.arc(cx, cy, R * k, 0, 7); x.stroke(); });
      // three interlocked rings at the heart (the Norns' knot of past, present and becoming)
      x.strokeStyle = ink + '.3)'; for (var t = 0; t < 3; t++) { var a = t * 2.094 - 1.571; x.beginPath(); x.arc(cx + Math.cos(a) * R * .12, cy + Math.sin(a) * R * .12, R * .16, 0, 7); x.stroke(); }
      if (G) { x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = ink + '.6)'; x.lineWidth = Math.max(1.6, R * .012);
        var gs = R * .0021; for (var i = 0; i < 24; i++) { var an = i / 24 * Math.PI * 2 - Math.PI / 2; x.save(); x.translate(cx + Math.cos(an) * R * .97, cy + Math.sin(an) * R * .97); x.rotate(an + Math.PI / 2); x.scale(gs * 1.6, gs * 1.6);
          G[i].forEach(function (ln) { x.beginPath(); ln.forEach(function (p, k) { var px = (p[0] - 30), py = (p[1] - 50); if (k) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke(); }); x.restore(); } }
      for (i = 0; i < 48; i++) { var an2 = i / 48 * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(an2) * R * .82, cy + Math.sin(an2) * R * .82); x.lineTo(cx + Math.cos(an2) * R * (i % 2 ? .79 : .76), cy + Math.sin(an2) * R * (i % 2 ? .79 : .76)); x.strokeStyle = ink + '.3)'; x.stroke(); }
    },
    // tanned hide: warm brown, uneven, with darker scars and a soft nap
    hide: function (x, W, D) {
      var r = prng(23); x.fillStyle = '#5b3a22'; x.fillRect(0, 0, W, D);
      blotches(x, W, D, r, 90, Math.min(W, D) * .18, ['rgba(150,100,60,.25)', 'rgba(30,15,6,.3)', 'rgba(110,70,40,.25)']);
      x.strokeStyle = 'rgba(25,12,5,.25)'; for (var i = 0; i < 14; i++) { x.lineWidth = .8 + r() * 1.5; x.beginPath(); var px = r() * W, py = r() * D; x.moveTo(px, py); x.quadraticCurveTo(px + (r() - .5) * 120, py + (r() - .5) * 60, px + (r() - .5) * 200, py + (r() - .5) * 90); x.stroke(); }
      grain(x, W, D, r, W * D / 40, .06);
      var v = x.createRadialGradient(W / 2, D / 2, Math.min(W, D) * .3, W / 2, D / 2, Math.max(W, D) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = v; x.fillRect(0, 0, W, D);
    },
    // birch bark: pale, with dark lenticel dashes running across and a few peeling curls
    birch: function (x, W, D) {
      var r = prng(37); x.fillStyle = '#d8d2c4'; x.fillRect(0, 0, W, D);
      blotches(x, W, D, r, 50, Math.min(W, D) * .15, ['rgba(255,252,240,.35)', 'rgba(150,140,120,.2)', 'rgba(200,170,130,.15)']);
      for (var i = 0; i < W * D / 2600; i++) { var px = r() * W, py = r() * D, len = 6 + r() * 40, th = 1 + r() * 3.5; x.fillStyle = 'rgba(30,25,20,' + (.35 + r() * .5) + ')'; x.beginPath(); x.ellipse(px, py, len / 2, th / 2, (r() - .5) * .08, 0, 7); x.fill(); }
      for (i = 0; i < 8; i++) { var cx = r() * W, cy = r() * D, w = 30 + r() * 80; x.fillStyle = 'rgba(70,55,40,.5)'; x.beginPath(); x.ellipse(cx, cy, w, 4 + r() * 5, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(200,150,110,.55)'; x.beginPath(); x.ellipse(cx, cy - 2, w * .9, 2 + r() * 3, 0, 0, 7); x.fill(); }
      for (i = 0; i < 60; i++) { x.strokeStyle = 'rgba(120,110,95,.15)'; x.lineWidth = .6; x.beginPath(); var yy = r() * D; x.moveTo(0, yy); x.lineTo(W, yy + (r() - .5) * 6); x.stroke(); }
      var v = x.createRadialGradient(W / 2, D / 2, Math.min(W, D) * .35, W / 2, D / 2, Math.max(W, D) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,15,10,.45)'); x.fillStyle = v; x.fillRect(0, 0, W, D);
    },
    // forest floor: deep moss, pale lichen and the odd fallen needle
    moss: function (x, W, D) {
      var r = prng(53); x.fillStyle = '#1f3219'; x.fillRect(0, 0, W, D);
      blotches(x, W, D, r, 140, Math.min(W, D) * .1, ['rgba(90,130,50,.28)', 'rgba(5,15,5,.35)', 'rgba(60,95,40,.3)', 'rgba(140,150,70,.14)']);
      for (var i = 0; i < W * D / 25; i++) { x.fillStyle = r() < .55 ? 'rgba(130,180,80,' + (.08 + r() * .14) + ')' : 'rgba(0,10,0,.18)'; x.fillRect(r() * W, r() * D, 1.5, 1.5); }
      for (i = 0; i < 12; i++) { var px = r() * W, py = r() * D, rad = 3 + r() * 12; x.fillStyle = 'rgba(190,200,160,' + (.2 + r() * .25) + ')'; for (var k = 0; k < 7; k++) { x.beginPath(); x.arc(px + (r() - .5) * rad * 1.6, py + (r() - .5) * rad * 1.6, rad * (.3 + r() * .4), 0, 7); x.fill(); } }
      x.strokeStyle = 'rgba(120,80,40,.5)'; x.lineWidth = 1.2; for (i = 0; i < 30; i++) { var a = r() * 6.3, nx = r() * W, ny = r() * D; x.beginPath(); x.moveTo(nx, ny); x.lineTo(nx + Math.cos(a) * 16, ny + Math.sin(a) * 16); x.stroke(); }
      var v = x.createRadialGradient(W / 2, D / 2, Math.min(W, D) * .3, W / 2, D / 2, Math.max(W, D) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = v; x.fillRect(0, 0, W, D);
    }
  };
  var painted = {};
  function paintedBg(id) {
    if (!painted[id]) { var c = document.createElement('canvas'); c.width = 900; c.height = 900; PAINT[id](c.getContext('2d'), 900, 900); painted[id] = 'url("' + c.toDataURL('image/jpeg', .86) + '") center / cover no-repeat'; }
    return painted[id];
  }

  var MATS = [
    { id: 'none', name: 'Bare table' },
    { id: 'altar', name: 'Altar cloth', bg: function () { return corners('#d9b36a').concat([WEAVE, 'radial-gradient(90% 70% at 50% 40%, rgba(255,255,255,.07), transparent 70%)', '#3a0d14']).join(', '); }, edge: '#d9b36a' },
    { id: 'starchart', name: 'Star chart', bg: function () { return [RING + ' center / min(96%, 420px) no-repeat', starfield(7) + ' 0 0 / 400px', 'radial-gradient(80% 70% at 50% 45%, #18264a, #0a1124 75%)'].join(', '); }, edge: 'rgba(217,196,154,.55)' },
    { id: 'silk', name: 'Silk', bg: function () { return ['linear-gradient(115deg, transparent 20%, rgba(255,255,255,.10) 32%, transparent 44%, rgba(255,255,255,.06) 60%, transparent 72%)', 'linear-gradient(200deg, rgba(0,0,0,.35), transparent 40%, rgba(0,0,0,.3))', '#1c2b4a'].join(', '); }, edge: '#b9c6e0' },
    { id: 'runering', name: 'Rune circle', bg: function () { return paintedBg('runering'); }, edge: 'rgba(214,186,120,.55)' },
    { id: 'hide', name: 'Tanned hide', bg: function () { return paintedBg('hide'); }, edge: '#c79a5e' },
    { id: 'birch', name: 'Birch bark', bg: function () { return paintedBg('birch'); }, edge: '#5a4a36' },
    { id: 'moss', name: 'Forest floor', bg: function () { return paintedBg('moss'); }, edge: '#a7b77a' },
    { id: 'baize', name: 'Green baize', bg: function () { return [GRAIN, 'radial-gradient(90% 80% at 50% 40%, #1f5a3a, #0e2d1d 80%)'].join(', '); }, edge: '#c9a75a' }
  ];

  var LIGHTS = [
    { id: 'soft', name: 'Soft' },
    { id: 'candle', name: 'Candlelight' },
    { id: 'moon', name: 'Moonlight' },
    { id: 'spot', name: 'Spotlight' }
  ];
  var SHUFFLES = [
    { id: 'riffle', name: 'Riffle', note: 'Split and bridged' },
    { id: 'overhand', name: 'Overhand', note: 'Lifted and dropped in chunks' },
    { id: 'wash', name: 'Table wash', note: 'Swirled face down on the table' }
  ];

  var VIEWS = [{ id: '3d', name: '3D table', note: 'Look around the table, lean in to each card' }, { id: 'flat', name: 'Flat', note: 'Lighter on older phones' }];
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  function settings(S) { var r = S.room || {}; return { surface: r.surface || 'walnut', mat: r.mat || 'altar', light: r.light || 'candle', shuffle: r.shuffle || 'riffle', view: r.view || '3d' }; }

  function ensure() {
    var el = document.getElementById('room');
    if (!el) {
      el = document.createElement('div'); el.id = 'room'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="room-surface"></div><div class="room-light"></div>';
      document.body.insertBefore(el, document.body.firstChild);
      var top = document.createElement('div'); top.id = 'room-glow'; top.setAttribute('aria-hidden', 'true');
      document.body.appendChild(top);
    }
    return el;
  }
  var lastKey = '';
  // show or hide the table; called on every render
  function apply(S, on) {
    var r = settings(S), el = ensure(), surf = byId(SURFACES, r.surface), mat = byId(MATS, r.mat);
    var show = on && surf.id !== 'none';
    document.body.classList.toggle('at-table', !!on);
    document.body.classList.toggle('has-surface', !!show);
    document.body.setAttribute('data-light', on ? r.light : '');
    document.body.setAttribute('data-mat', on ? mat.id : 'none');
    var key = surf.id + '|' + mat.id;
    if (key !== lastKey) {
      lastKey = key;
      var sEl = el.firstChild;
      sEl.style.background = surf.bg ? (surf.img ? 'url("art/table/' + surf.id + '.webp") center / cover no-repeat, ' : '') + surf.bg() : 'none';
      document.documentElement.style.setProperty('--mat-bg', mat.bg ? (mat.img ? 'url("art/mat/' + mat.id + '.webp") center / 100% 100% no-repeat, ' : '') + mat.bg() : 'none');
      document.documentElement.style.setProperty('--mat-edge', mat.edge || 'transparent');
    }
  }

  window.Room = { PAINT: PAINT, SURFACES: SURFACES, MATS: MATS, LIGHTS: LIGHTS, SHUFFLES: SHUFFLES, VIEWS: VIEWS, settings: settings, apply: apply, byId: byId };
})();
