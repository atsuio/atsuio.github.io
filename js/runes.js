/* Runes: the 24 Elder Futhark glyphs (drawn as strokes, so no font is needed) and the stone sets they are carved on.
 * Each stone is painted once on a canvas (shape, material, shading, carved or inlaid glyph) and cached as an image.
 * To add a stone set, add an entry to SETS: a base palette, a texture kind, and how the glyph is cut. */
(function (global) {
  'use strict';

  // glyph strokes on a 60 x 100 box (polylines; the stave is the vertical line most runes hang from)
  var G = [
    [[[20, 10], [20, 90]], [[20, 36], [44, 14]], [[20, 58], [44, 36]]],                       // Fehu
    [[[16, 90], [16, 10], [44, 38], [44, 90]]],                                                // Uruz
    [[[20, 10], [20, 90]], [[20, 30], [42, 50], [20, 70]]],                                    // Thurisaz
    [[[20, 10], [20, 90]], [[20, 14], [42, 36]], [[20, 36], [42, 58]]],                        // Ansuz
    [[[18, 10], [18, 90]], [[18, 10], [40, 30], [18, 50], [42, 90]]],                          // Raidho
    [[[42, 24], [18, 50], [42, 76]]],                                                          // Kenaz
    [[[14, 18], [46, 82]], [[46, 18], [14, 82]]],                                              // Gebo
    [[[18, 10], [18, 90]], [[18, 10], [40, 30], [18, 50]]],                                    // Wunjo
    [[[14, 10], [14, 90]], [[46, 10], [46, 90]], [[14, 38], [46, 62]]],                        // Hagalaz
    [[[30, 10], [30, 90]], [[16, 40], [44, 60]]],                                              // Nauthiz
    [[[30, 10], [30, 90]]],                                                                    // Isa
    [[[28, 22], [14, 38], [28, 54]], [[32, 46], [46, 62], [32, 78]]],                          // Jera
    [[[30, 10], [30, 90]], [[30, 10], [44, 24]], [[30, 90], [16, 76]]],                        // Eihwaz
    [[[16, 10], [16, 90]], [[16, 10], [38, 28], [46, 12]], [[16, 90], [38, 72], [46, 88]]],     // Perthro
    [[[30, 10], [30, 90]], [[30, 44], [12, 18]], [[30, 44], [48, 18]]],                        // Algiz
    [[[42, 10], [18, 42], [42, 58], [18, 90]]],                                                // Sowilo
    [[[30, 10], [30, 90]], [[12, 32], [30, 10], [48, 32]]],                                    // Tiwaz
    [[[16, 10], [16, 90]], [[16, 10], [40, 30], [16, 50], [40, 70], [16, 90]]],                 // Berkano
    [[[14, 90], [14, 10], [30, 32], [46, 10], [46, 90]]],                                      // Ehwaz
    [[[14, 90], [14, 10], [46, 42]], [[46, 90], [46, 10], [14, 42]]],                          // Mannaz
    [[[22, 10], [22, 90]], [[22, 10], [44, 34]]],                                              // Laguz
    [[[30, 22], [46, 50], [30, 78], [14, 50], [30, 22]]],                                      // Ingwaz
    [[[12, 16], [12, 84], [48, 16], [48, 84], [12, 16]]],                                      // Dagaz
    [[[14, 36], [30, 10], [46, 36]], [[46, 36], [10, 88]], [[14, 36], [50, 88]]]               // Othala
  ];
  var NAMES = ['Fehu', 'Uruz', 'Thurisaz', 'Ansuz', 'Raidho', 'Kenaz', 'Gebo', 'Wunjo', 'Hagalaz', 'Nauthiz', 'Isa', 'Jera', 'Eihwaz', 'Perthro', 'Algiz', 'Sowilo',
    'Tiwaz', 'Berkano', 'Ehwaz', 'Mannaz', 'Laguz', 'Ingwaz', 'Dagaz', 'Othala'];
  var AETTS = [["Freyr's aett", 0], ["Heimdall's aett", 8], ["Tyr's aett", 16]];

  /* stone sets. kind: the texture; cut: how the glyph is made (carve = cut into the stone, inlay = metal set in, paint = painted on) */
  var SETS = [
    { id: 'amethyst', name: 'Amethyst', group: 'Gemstones', kind: 'crystal', base: ['#b58ae0', '#6b3aa0', '#2c1150'], cut: 'inlay', ink: '#e9ecf2', note: 'Purple quartz, silver inlay' },
    { id: 'rose-quartz', name: 'Rose Quartz', group: 'Gemstones', kind: 'crystal', base: ['#fbe0e6', '#e8a6b6', '#a8607a'], cut: 'inlay', ink: '#e8c46a', note: 'Soft pink quartz, gold inlay' },
    { id: 'obsidian', name: 'Obsidian', group: 'Gemstones', kind: 'glass', base: ['#4a4a52', '#141418', '#020203'], cut: 'inlay', ink: '#e0b85a', note: 'Volcanic glass, gold inlay' },
    { id: 'jade', name: 'Jade', group: 'Gemstones', kind: 'cloudy', base: ['#9fd8a8', '#3f8a58', '#13402a'], cut: 'carve', ink: '#0d2a1b', note: 'Green nephrite, carved' },
    { id: 'lapis', name: 'Lapis Lazuli', group: 'Gemstones', kind: 'flecked', base: ['#4f6fd6', '#1d2f8a', '#0a123f'], cut: 'inlay', ink: '#ecc867', fleck: '#e9c35a', note: 'Deep blue with pyrite flecks, gold inlay' },
    { id: 'tigers-eye', name: "Tiger's Eye", group: 'Gemstones', kind: 'banded', base: ['#f0c070', '#a8661e', '#4a2408'], cut: 'carve', ink: '#2a1404', note: 'Golden bands with a silky shine, carved' },
    { id: 'moonstone', name: 'Moonstone', group: 'Gemstones', kind: 'sheen', base: ['#f4f4f6', '#cfd5df', '#8c96aa'], cut: 'inlay', ink: '#9fb7ff', note: 'Milky white with a blue glow' },
    { id: 'river', name: 'River Stone', group: 'Rocks', kind: 'smooth', base: ['#8a8d8f', '#55595c', '#2a2c2e'], cut: 'paint', ink: '#f3efe6', note: 'Smooth gray basalt, painted' },
    { id: 'slate', name: 'Slate', group: 'Rocks', kind: 'layered', base: ['#6a7480', '#3b434d', '#1c2128'], cut: 'carve', ink: '#c9d0d8', note: 'Blue-gray slate, carved' },
    { id: 'granite', name: 'Granite', group: 'Rocks', kind: 'speckled', base: ['#c9c2bb', '#8f8780', '#4f4944'], cut: 'carve', ink: '#2a2522', note: 'Speckled granite, carved' },
    { id: 'marble', name: 'Marble', group: 'Rocks', kind: 'veined', base: ['#ffffff', '#e6e2dc', '#b8b2aa'], cut: 'inlay', ink: '#c9a24a', note: 'White marble, gold inlay' },
    { id: 'sandstone', name: 'Sandstone', group: 'Rocks', kind: 'strata', base: ['#e8c49a', '#c48a58', '#7a4a26'], cut: 'paint', ink: '#8a1e12', note: 'Warm sandstone, ochre paint' }
  ];
  function setById(id) { for (var i = 0; i < SETS.length; i++) if (SETS[i].id === id) return SETS[i]; return SETS[0]; }

  // small seeded random so each rune's stone keeps its own shape
  function rng(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  var W = 200, H = 240; // canvas size of one stone
  function outline(r) {
    // a pebble: an ellipse whose radius wobbles a little
    var pts = [], n = 28, k1 = r() * 6, k2 = r() * 6, a1 = .05 + r() * .04, a2 = .03 + r() * .03;
    for (var i = 0; i < n; i++) {
      var t = i / n * Math.PI * 2, m = 1 + a1 * Math.sin(2 * t + k1) + a2 * Math.sin(3 * t + k2);
      pts.push([W / 2 + Math.cos(t) * W * .42 * m, H / 2 + Math.sin(t) * H * .43 * m]);
    }
    return pts;
  }
  // a flat tile for the photo sets: a rounded rectangle (points flagged so pathFrom draws it with arcs)
  function tileOutline() { return { tile: true, x: W * .09, y: H * .08, w: W * .82, h: H * .84, r: W * .1 }; }
  function pathFrom(ctx, pts) {
    if (pts.tile) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(pts.x, pts.y, pts.w, pts.h, pts.r); else ctx.rect(pts.x, pts.y, pts.w, pts.h); ctx.closePath(); return; }
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], q = pts[(i + 1) % pts.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if (i === 0) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p[0], p[1], mx, my);
    }
    var p0 = pts[0], p1 = pts[1]; ctx.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); ctx.closePath();
  }
  /* photo textures for the stone sets (runes/tex/<id>.webp). Until one has loaded the stone is painted as before;
     when it arrives the cached stones of that set are dropped and a 'runes-tex' event lets the page redraw. */
  var TEX_IDS = ['amethyst', 'rose-quartz', 'obsidian', 'jade', 'lapis', 'tigers-eye', 'moonstone', 'river', 'slate', 'granite', 'marble', 'sandstone'];
  var TEX = {}, cache = {};
  if (typeof Image !== 'undefined') TEX_IDS.forEach(function (id) {
    var im = new Image(); im.onload = function () {
      TEX[id] = im;
      Object.keys(cache).forEach(function (k) { var sid = k.split('|')[0]; if (sid === id || sid === 'crys-' + id || (id === 'lapis' && sid === 'crys-lapis-lazuli')) delete cache[k]; });
      clearTimeout(TEX.t); TEX.t = setTimeout(function () { try { global.dispatchEvent(new Event('runes-tex')); } catch (e) {} }, 120);
    };
    im.src = 'runes/tex/' + id + '.webp';
  });
  function texFor(set) { var id = set.tex || set.id; return TEX[id] || null; }
  function texture(ctx, set, r) {
    var photo = texFor(set);
    if (photo && set.tileMode) {
      // the photo itself, cut out in the stone's shape: barely zoomed, never turned, so it looks like your picture;
      // each rune shows a slightly different part of it
      var zz = H * (1.02 + r() * .12), ox0 = (W - zz) / 2 + (r() - .5) * 24, oy0 = (H - zz) / 2 + (r() - .5) * 12;
      ctx.drawImage(photo, ox0, oy0, zz, zz); return;
    }
    if (photo) {
      // a different piece of the same stone for every rune: turned, shifted and slightly scaled
      ctx.save(); ctx.translate(W / 2 + (r() - .5) * 30, H / 2 + (r() - .5) * 30); ctx.rotate(r() * Math.PI * 2);
      var z = Math.hypot(W, H) * (1.05 + r() * .35); ctx.drawImage(photo, -z / 2, -z / 2, z, z); ctx.restore();
      // the photos are evenly lit; a gentle tone from the light side keeps the stone round
      var tg = ctx.createRadialGradient(W * .38, H * .32, 10, W * .5, H * .55, W * .7); tg.addColorStop(0, 'rgba(255,255,255,.10)'); tg.addColorStop(1, 'rgba(0,0,0,.18)');
      ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H);
      return;
    }
    var b = set.base, g = ctx.createRadialGradient(W * .38, H * .32, 10, W * .5, H * .55, W * .62);
    g.addColorStop(0, b[0]); g.addColorStop(.55, b[1]); g.addColorStop(1, b[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var i, x, y;
    switch (set.kind) {
      case 'crystal': // translucent quartz: soft clouds and a few bright facets
        for (i = 0; i < 9; i++) { x = r() * W; y = r() * H; var cg = ctx.createRadialGradient(x, y, 0, x, y, 20 + r() * 50); cg.addColorStop(0, 'rgba(255,255,255,' + (.08 + r() * .14) + ')'); cg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = cg; ctx.fillRect(0, 0, W, H); }
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (.05 + r() * .07) + ')'; ctx.beginPath(); x = r() * W; y = r() * H * .7; ctx.moveTo(x, y); ctx.lineTo(x + 30 + r() * 40, y + 10 + r() * 30); ctx.lineTo(x + 10, y + 50 + r() * 30); ctx.fill(); }
        ctx.globalCompositeOperation = 'source-over'; break;
      case 'glass': // obsidian: near-black with long glossy streaks
        for (i = 0; i < 5; i++) { ctx.strokeStyle = 'rgba(160,170,190,' + (.05 + r() * .08) + ')'; ctx.lineWidth = 6 + r() * 14; ctx.beginPath(); y = r() * H; ctx.moveTo(-10, y); ctx.bezierCurveTo(W * .3, y - 30, W * .6, y + 30, W + 10, y - 10); ctx.stroke(); }
        break;
      case 'cloudy': // jade: mottled translucent green
        for (i = 0; i < 26; i++) { x = r() * W; y = r() * H; var j = ctx.createRadialGradient(x, y, 0, x, y, 10 + r() * 34); j.addColorStop(0, r() < .5 ? 'rgba(220,255,225,.16)' : 'rgba(5,40,20,.18)'); j.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = j; ctx.fillRect(0, 0, W, H); }
        break;
      case 'flecked': // lapis: white calcite wisps and gold pyrite flecks
        for (i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(230,235,255,' + (.06 + r() * .1) + ')'; ctx.lineWidth = 2 + r() * 6; ctx.beginPath(); x = r() * W; y = r() * H; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40 * (r() - .5), y + 40, x + 60 * (r() - .5), y + 70); ctx.stroke(); }
        for (i = 0; i < 70; i++) { ctx.fillStyle = set.fleck; ctx.globalAlpha = .4 + r() * .6; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
        ctx.globalAlpha = 1; break;
      case 'banded': // tiger's eye: wavy parallel bands that catch the light
        for (i = 0; i < 22; i++) { y = i * H / 18 - 20; ctx.strokeStyle = i % 2 ? 'rgba(255,220,140,.22)' : 'rgba(60,25,5,.25)'; ctx.lineWidth = 4 + r() * 8; ctx.beginPath(); ctx.moveTo(-10, y); for (x = 0; x <= W + 20; x += 20) ctx.lineTo(x, y + Math.sin(x / 26 + i) * 6 + x * .25); ctx.stroke(); }
        var sh = ctx.createLinearGradient(0, 0, W, H); sh.addColorStop(.35, 'rgba(255,230,170,0)'); sh.addColorStop(.5, 'rgba(255,230,170,.35)'); sh.addColorStop(.65, 'rgba(255,230,170,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, W, H);
        break;
      case 'sheen': // moonstone: milky, with a floating blue glow
        var bl = ctx.createRadialGradient(W * .62, H * .38, 5, W * .62, H * .38, W * .45); bl.addColorStop(0, 'rgba(120,170,255,.55)'); bl.addColorStop(1, 'rgba(120,170,255,0)'); ctx.fillStyle = bl; ctx.fillRect(0, 0, W, H);
        for (i = 0; i < 8; i++) { x = r() * W; y = r() * H; var m = ctx.createRadialGradient(x, y, 0, x, y, 30 + r() * 40); m.addColorStop(0, 'rgba(255,255,255,.18)'); m.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = m; ctx.fillRect(0, 0, W, H); }
        break;
      case 'smooth': // river stone: faint grain and a pale mineral line
        for (i = 0; i < 400; i++) { ctx.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; ctx.fillRect(r() * W, r() * H, 1.5, 1.5); }
        ctx.strokeStyle = 'rgba(235,235,230,.35)'; ctx.lineWidth = 3; ctx.beginPath(); y = H * (.25 + r() * .5); ctx.moveTo(-5, y); ctx.bezierCurveTo(W * .3, y + 20, W * .7, y - 25, W + 5, y + 8); ctx.stroke();
        break;
      case 'layered': // slate: fine flat cleavage lines
        for (i = 0; i < 40; i++) { y = r() * H; ctx.strokeStyle = r() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.12)'; ctx.lineWidth = .8 + r() * 1.6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - .5) * 10); ctx.stroke(); }
        break;
      case 'speckled': // granite: black, white and pink grains
        var cols = ['rgba(20,18,18,.8)', 'rgba(250,250,248,.7)', 'rgba(190,120,110,.55)', 'rgba(70,65,62,.7)'];
        for (i = 0; i < 900; i++) { ctx.fillStyle = cols[i % 4]; var s = 1 + r() * 3.2; ctx.fillRect(r() * W, r() * H, s, s * (.6 + r() * .8)); }
        break;
      case 'veined': // marble: soft gray veins
        for (i = 0; i < 5; i++) {
          ctx.strokeStyle = 'rgba(110,105,100,' + (.18 + r() * .25) + ')'; ctx.lineWidth = .8 + r() * 2.4; ctx.beginPath();
          x = r() * W; y = -10; ctx.moveTo(x, y);
          while (y < H + 10) { x += (r() - .5) * 30; y += 12 + r() * 16; ctx.lineTo(x, y); }
          ctx.stroke();
        }
        break;
      case 'flash': // labradorite: dark grey with a band of blue, green and gold that catches the light
        var fl = ctx.createLinearGradient(W * .1, H * .9, W * .9, H * .1);
        fl.addColorStop(.25, 'rgba(60,150,255,0)'); fl.addColorStop(.42, 'rgba(60,150,255,.75)'); fl.addColorStop(.55, 'rgba(70,220,170,.55)'); fl.addColorStop(.68, 'rgba(255,200,60,.5)'); fl.addColorStop(.82, 'rgba(255,200,60,0)');
        ctx.fillStyle = fl; ctx.fillRect(0, 0, W, H);
        for (i = 0; i < 30; i++) { ctx.strokeStyle = 'rgba(10,15,20,' + (.08 + r() * .12) + ')'; ctx.lineWidth = 1 + r() * 2; ctx.beginPath(); y = r() * H; ctx.moveTo(0, y); ctx.lineTo(W, y - W * .6 + (r() - .5) * 20); ctx.stroke(); }
        break;
      case 'fire': // opal: milky, with small patches of colour
        var fc = ['rgba(80,220,140,.5)', 'rgba(80,160,255,.5)', 'rgba(255,140,60,.45)', 'rgba(255,90,170,.4)', 'rgba(250,230,90,.45)'];
        for (i = 0; i < 46; i++) { x = r() * W; y = r() * H; var fp = ctx.createRadialGradient(x, y, 0, x, y, 6 + r() * 16); fp.addColorStop(0, fc[i % 5]); fp.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = fp; ctx.fillRect(0, 0, W, H); }
        break;
      case 'metal': // hematite, pyrite: fine grain under a hard shine
        for (i = 0; i < 500; i++) { ctx.fillStyle = r() < .5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.1)'; ctx.fillRect(r() * W, r() * H, 2, 2); }
        if (set.irid) { var ic = ['rgba(200,80,255,.45)', 'rgba(40,140,255,.45)', 'rgba(255,200,40,.4)', 'rgba(40,220,180,.4)']; for (i = 0; i < 14; i++) { x = r() * W; y = r() * H; var ig = ctx.createRadialGradient(x, y, 0, x, y, 14 + r() * 30); ig.addColorStop(0, ic[i % 4]); ig.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = ig; ctx.fillRect(0, 0, W, H); } }
        break;
      case 'rings': // malachite, agate: wavy bands around a point
        var cx = W * (.2 + r() * .6), cy = H * (.2 + r() * .6);
        for (i = 26; i > 0; i--) { ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,' + (.1 + r() * .14) + ')' : 'rgba(0,0,0,' + (.12 + r() * .16) + ')'; ctx.lineWidth = 3 + r() * 6; ctx.beginPath();
          for (var t = 0; t <= 6.3; t += .2) { var rad = i * 9 * (1 + .08 * Math.sin(t * 3 + i)); x = cx + Math.cos(t) * rad; y = cy + Math.sin(t) * rad * .8; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
          ctx.stroke(); }
        break;
      case 'spots': // dalmatian jasper, unakite, ruby in zoisite: patches of a second colour
        for (i = 0; i < 18; i++) { ctx.fillStyle = set.spot; ctx.globalAlpha = .5 + r() * .4; ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 3 + r() * 12, 3 + r() * 9, r() * 3, 0, 6.3); ctx.fill(); }
        for (i = 0; i < 60; i++) { ctx.fillStyle = set.spot; ctx.globalAlpha = .4 + r() * .4; ctx.fillRect(r() * W, r() * H, 1.5 + r() * 2, 1.5 + r() * 2); }
        ctx.globalAlpha = 1; break;
      case 'strata': // sandstone: warm horizontal bands and sand grain
        for (i = 0; i < 9; i++) { y = r() * H; ctx.fillStyle = r() < .5 ? 'rgba(255,230,190,.16)' : 'rgba(120,60,25,.16)'; ctx.fillRect(0, y, W, 6 + r() * 16); }
        for (i = 0; i < 700; i++) { ctx.fillStyle = r() < .5 ? 'rgba(255,240,210,.12)' : 'rgba(90,45,20,.12)'; ctx.fillRect(r() * W, r() * H, 1.2, 1.2); }
        break;
    }
  }
  function strokeGlyph(ctx, idx, dx, dy) {
    var s = 1.25, ox = W / 2 - 30 * s + (dx || 0), oy = H / 2 - 50 * s + (dy || 0);
    G[idx].forEach(function (line) {
      ctx.beginPath();
      line.forEach(function (p, i) { var x = ox + p[0] * s, y = oy + p[1] * s; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
    });
  }
  /* ---- lit stones: each stone is built as a small surface (a domed pebble, the rune cut into it,
     grain for rough rocks) and lit pixel by pixel, so grooves catch light and polished stones shine ---- */
  var SC = 2; // stones are drawn at twice their layout size so they stay sharp on dense screens
  // sh: how tight the shine is, sp: how strong, ro: surface roughness, tr: light passing through (gems)
  var MAT = {
    crystal: { sh: 90, sp: .95, ro: .12, tr: .55 }, glass: { sh: 140, sp: 1.1, ro: .05, tr: 0 },
    cloudy: { sh: 55, sp: .55, ro: .12, tr: .4 }, flecked: { sh: 45, sp: .55, ro: .25, tr: 0 },
    banded: { sh: 60, sp: .65, ro: .15, tr: .12 }, sheen: { sh: 55, sp: .55, ro: .1, tr: .35 },
    smooth: { sh: 16, sp: .28, ro: .55, tr: 0 }, layered: { sh: 9, sp: .16, ro: 1.1, tr: 0 },
    speckled: { sh: 14, sp: .22, ro: .9, tr: 0 }, veined: { sh: 32, sp: .4, ro: .25, tr: .12 },
    strata: { sh: 6, sp: .07, ro: 1.4, tr: 0 },
    flash: { sh: 70, sp: .8, ro: .1, tr: .1 }, fire: { sh: 80, sp: .8, ro: .1, tr: .3 }, metal: { sh: 40, sp: 1.2, ro: .3, tr: 0 },
    rings: { sh: 50, sp: .6, ro: .15, tr: .05 }, spots: { sh: 30, sp: .4, ro: .3, tr: 0 }
  };
  function mk() { var c = document.createElement('canvas'); c.width = W * SC; c.height = H * SC; return c; }
  function blurred(src, px) { var c = mk(), x = c.getContext('2d'); x.filter = 'blur(' + px + 'px)'; x.drawImage(src, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }
  function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  var LW = { carve: 8.5, inlay: 7.5, paint: 9.5 };

  /* one stone image (data URL). idx = rune 0-23, or -1 for a blank stone (face down).
     setId can also be a look of its own ({id, kind, base, ink, seed...}), as the crystals use */
  function stone(setId, idx, small) {
    var set = typeof setId === 'object' ? setId : setById(setId), sid = set.id;
    var key = sid + '|' + idx + (small ? 's' : ''); if (cache[key]) return cache[key];
    SC = small ? .8 : 2;
    var tileMode = !set.tex && !!TEX[set.id];   // the rune sets with a photo are flat tiles; crystals stay pebbles
    set = tileMode ? Object.assign({}, set, { tileMode: true }) : set;
    var m = MAT[set.kind] || MAT.smooth, r = rng(idx + 3 + (set.seed != null ? set.seed : sid.length * 31)), pts = outline(r);   // every stone is a pebble; photo sets are their photo cut to that shape
    var BW = W * SC, BH = H * SC, N = BW * BH;
    // the pebble's outline
    var mask = mk(), mx = mask.getContext('2d'); mx.scale(SC, SC); mx.fillStyle = '#fff'; pathFrom(mx, pts); mx.fill();
    var md = mx.getImageData(0, 0, BW, BH).data;
    var dome = blurred(mask, 24 * SC);
    // the rune's strokes, sharp and softened
    var gl = mk(), gx = gl.getContext('2d'), gd = null, gs = null, seat = null;
    if (idx >= 0) {
      gx.scale(SC, SC); gx.lineCap = 'round'; gx.lineJoin = 'round'; gx.strokeStyle = '#fff'; gx.lineWidth = LW[set.cut]; strokeGlyph(gx, idx, 0, 0);
      gd = gx.getImageData(0, 0, BW, BH).data; gs = blurred(gl, 1.6 * SC);
      if (set.cut === 'inlay') seat = blurred(gl, 3.5 * SC);
    }
    // colour: the stone's own pattern, with paint or metal laid on
    var al = mk(), ax = al.getContext('2d'); ax.scale(SC, SC); texture(ax, set, r);
    if (idx >= 0 && tileMode) {
      // photo tiles are busy, so the rune gets an outline in the opposite tone to stand out from the stone
      var ik = hexRGB(set.ink || '#ffffff'), light = (ik[0] * .3 + ik[1] * .59 + ik[2] * .11) > 128;
      ax.lineCap = 'round'; ax.lineJoin = 'round';
      ax.strokeStyle = light ? 'rgba(10,8,6,.78)' : 'rgba(250,244,230,.85)'; ax.lineWidth = LW[set.cut] + 5; strokeGlyph(ax, idx, 0, 0);
      ax.strokeStyle = set.ink; ax.lineWidth = LW[set.cut]; ax.globalAlpha = set.cut === 'carve' ? .85 : 1; strokeGlyph(ax, idx, 0, 0); ax.globalAlpha = 1;
    } else if (idx >= 0) {
      ax.lineCap = 'round'; ax.lineJoin = 'round'; ax.strokeStyle = set.ink; ax.lineWidth = LW[set.cut];
      if (set.cut === 'carve') { ax.globalAlpha = .5; strokeGlyph(ax, idx, 0, 0); ax.globalAlpha = 1; }
      else if (set.cut === 'paint') { ax.globalAlpha = .92; strokeGlyph(ax, idx, 0, 0); ax.globalAlpha = 1; }
      else strokeGlyph(ax, idx, 0, 0);
    }
    var ad = ax.getImageData(0, 0, BW, BH).data;
    // fine grain and broad lumps, for rough rocks mostly
    var nz = mk(), nx = nz.getContext('2d'), i, k, nn;
    nx.fillStyle = '#808080'; nx.fillRect(0, 0, BW, BH);
    for (i = 0; i < 260; i++) { var rr = (8 + r() * 34) * SC; nx.fillStyle = r() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.10)'; nx.beginPath(); nx.arc(r() * BW, r() * BH, rr, 0, 6.3); nx.fill(); }
    for (i = 0, nn = 9000 * SC * SC / 4; i < nn; i++) { nx.fillStyle = r() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.35)'; var q = (.6 + r() * 1.6) * SC; nx.fillRect(r() * BW, r() * BH, q, q); }
    var nd = blurred(nz, .9 * SC);

    // height
    var h = new Float32Array(N), A = (tileMode ? 40 : 62) * SC, groove = 7 * SC, ro = m.ro * (tileMode ? .6 : 2.2) * SC;
    for (i = 0, k = 0; i < N; i++, k += 4) {
      var d = dome[k] / 255, v = Math.sqrt(Math.max(0, (d - .5) * 2));
      var hh = A * v + (nd[k] / 255 - .5) * ro;
      if (gs) {
        if (set.cut === 'carve') hh -= gs[k] / 255 * groove;
        else if (set.cut === 'inlay') hh -= seat[k] / 255 * 1.6 * SC - gs[k] / 255 * .9 * SC;
        else hh += gs[k] / 255 * .5 * SC;
      }
      h[i] = hh;
    }
    // light from the upper left, viewed from straight above
    var Lx = -.48, Ly = -.58, Lz = .66, Ll = Math.sqrt(Lx * Lx + Ly * Ly + Lz * Lz); Lx /= Ll; Ly /= Ll; Lz /= Ll;
    var Hx = Lx, Hy = Ly, Hz = Lz + 1, Hl = Math.sqrt(Hx * Hx + Hy * Hy + Hz * Hz); Hx /= Hl; Hy /= Hl; Hz /= Hl;
    var ink = hexRGB(set.ink || '#ffffff'), out = mk(), ox = out.getContext('2d'), img = ox.createImageData(BW, BH), o = img.data;
    for (var y = 1; y < BH - 1; y++) for (var x = 1; x < BW - 1; x++) {
      i = y * BW + x; k = i * 4; var a = md[k + 3]; if (!a) continue;
      var dx = (h[i + 1] - h[i - 1]) * .5, dy = (h[i + BW] - h[i - BW]) * .5, nl = Math.sqrt(dx * dx + dy * dy + 1);
      var Nx = -dx / nl, Ny = -dy / nl, Nz = 1 / nl;
      var dif = Math.max(0, Nx * Lx + Ny * Ly + Nz * Lz), nh = Math.max(0, Nx * Hx + Ny * Hy + Nz * Hz);
      var g = gd ? gd[k] / 255 : 0, metal = set.cut === 'inlay' && g > .4;
      var sh = metal ? 70 : m.sh, sp = metal ? 1.25 : m.sp;
      var spec = Math.pow(nh, sh) * sp, lit = tileMode ? .72 + .42 * dif : .3 + .85 * dif;
      if (tileMode && !metal) spec *= .45;
      if (set.cut === 'carve') lit *= 1 - (gs ? gs[k] / 255 : 0) * .3;
      // gems: light passes in and glows on the side away from the light
      var through = (tileMode ? 0 : m.tr) * Math.max(0, Math.min(1, (x / BW - .45) * .7 + (y / BH - .45) * .8 + .25)) * (dome[k] / 255);
      var fres = Math.pow(1 - Nz, 3) * m.sp * .35;
      for (var c = 0; c < 3; c++) {
        var base = ad[k + c] / 255, sc = metal ? ink[c] / 255 : 1;
        var val = base * lit + base * through * .9 + spec * (metal ? sc : .95) + fres * (.7 + .1 * c);
        o[k + c] = Math.min(255, val * 255);
      }
      o[k + 3] = a;
    }
    ox.putImageData(img, 0, 0);
    // a soft contact shadow underneath
    var fin = mk(), fx = fin.getContext('2d');
    fx.filter = 'blur(' + 5 * SC + 'px) brightness(0)'; fx.globalAlpha = .5; fx.drawImage(mask, 3 * SC, 7 * SC); fx.filter = 'none'; fx.globalAlpha = 1;
    fx.drawImage(out, 0, 0);
    return (cache[key] = fin.toDataURL('image/png'));
  }

  function isCached(setId, idx, small) { var sid = typeof setId === 'object' ? setId.id : setId; return !!cache[sid + '|' + idx + (small ? 's' : '')]; }
  // which runes look the same upside down (no merkstave)
  function canFlip(idx) { var t = global.RuneText && global.RuneText[idx]; return !!(t && t.merk); }

  global.Runes = { NAMES: NAMES, AETTS: AETTS, SETS: SETS, setById: setById, stone: stone, canFlip: canFlip, isCached: isCached, glyphs: G };
})(typeof window !== 'undefined' ? window : globalThis);
