/* Crystals: the stones (from data/crystals-text.js), their pictures, and the bags they're drawn from.
 * Until real photos arrive, each stone is painted by the rune-stone painter (Runes.stone) from its look.
 * To use a photo, put a square image at crystals/<id>.webp and add the id to PHOTOS.
 * To add a bag, add an entry to BAGS: fabric colours, cord colour and a texture (weave, linen, velvet, leather, stars, silk). */
(function (global) {
  'use strict';
  var LIST = global.CrystalText || [];
  var PHOTOS = {}; LIST.forEach(function (c) { PHOTOS[c.id] = 1; }); // every stone has its card picture in crystals/cards/
  var CLASSIC = ['clear-quartz', 'amethyst', 'rose-quartz', 'citrine', 'carnelian', 'tigers-eye', 'obsidian', 'black-tourmaline', 'labradorite', 'moonstone', 'lapis-lazuli', 'aventurine', 'hematite'];

  function byId(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  function look(c) {
    if (!c._look) { var l = c.look, o = { id: 'crys-' + c.id, kind: l.kind, base: l.base, ink: '#ffffff', cut: 'paint', seed: 7 + LIST.indexOf(c) * 13 };
      if (l.fleck) o.fleck = l.fleck; if (l.spot) o.spot = l.spot; if (l.irid) o.irid = 1;
      var tx = { amethyst: 'amethyst', 'rose-quartz': 'rose-quartz', obsidian: 'obsidian', jade: 'jade', 'lapis-lazuli': 'lapis', 'tigers-eye': 'tigers-eye', moonstone: 'moonstone' }[c.id]; if (tx) o.tex = tx;  // real stone photos where we have them
      c._look = o; }
    return c._look;
  }
  function hasPhoto(id) { return !!PHOTOS[id]; }
  // a picture of the stone: the photo if there is one, else a painted stone (small = for lists and pickers)
  function img(id, small) { var c = byId(id); if (!c) return ''; return PHOTOS[id] ? 'crystals/cards/' + id + '.webp' : global.Runes.stone(look(c), -1, !!small); }
  function cached(id, small) { var c = byId(id); return !c || PHOTOS[id] || global.Runes.isCached && global.Runes.isCached(look(c), -1, !!small); }

  var BAGS = [
    { id: 'burlap', name: 'Burlap', note: 'Rough jute with a twine tie', fab: '#a8814f', dark: '#5a3c1e', light: '#d6b27c', cord: '#e2cc94', tex: 'weave' },
    { id: 'midnight', name: 'Midnight Velvet', note: 'Deep blue velvet, gold cord', fab: '#22306a', dark: '#090f2a', light: '#5a74c0', cord: '#cdb57f', tex: 'velvet' },
    { id: 'plum', name: 'Plum Velvet', note: 'Soft purple velvet, gold cord', fab: '#5e2256', dark: '#22081e', light: '#a6529a', cord: '#e0c27a', tex: 'velvet' },
    { id: 'leather', name: 'Oxblood Leather', note: 'Stitched leather, dark lace', fab: '#6e2219', dark: '#2a0a06', light: '#aa5040', cord: '#2e180c', tex: 'leather' },
    { id: 'linen', name: 'Moss Linen', note: 'Green linen, cream cord', fab: '#6f7a52', dark: '#323a22', light: '#a8b384', cord: '#efe6cc', tex: 'linen' },
    { id: 'stars', name: 'Starry Night', note: 'Navy, stitched with gold stars', fab: '#16204a', dark: '#060a1c', light: '#3a4a86', cord: '#cdb57f', tex: 'stars' },
    { id: 'silk', name: 'Black Silk', note: 'Glossy black silk, red cord', fab: '#26262e', dark: '#07070a', light: '#7a7a8c', cord: '#b8202e', tex: 'silk' }
  ];
  function bagById(id) { for (var i = 0; i < BAGS.length; i++) if (BAGS[i].id === id) return BAGS[i]; return BAGS[0]; }

  var seq = 0;
  var BODY = 'M90,92 C54,108 26,150 30,192 C34,236 78,252 120,252 C162,252 206,236 210,192 C214,150 186,108 150,92 Z';
  var RUFF = 'M90,92 C86,78 76,66 60,56 C74,50 88,57 98,49 C106,44 114,51 120,46 C126,51 134,44 142,49 C152,57 166,50 180,56 C164,66 154,78 150,92 Z';
  var LIP = 'M64,58 C88,70 152,70 176,58 C163,68 154,80 150,92 L90,92 C86,80 77,68 64,58 Z';
  /* the bag as an SVG string. o.peek: stone pictures showing in the open mouth; o.cls: a class for the svg */
  function bag(b, o) {
    o = o || {}; var p = 'cb' + (++seq) + '-', d = '', ov = '';
    var velvet = b.tex === 'velvet' || b.tex === 'stars';
    d += '<radialGradient id="' + p + 'sh" cx=".36" cy=".3" r=".85">' + (velvet ? '<stop offset="0" stop-color="' + b.light + '"/><stop offset=".35" stop-color="' + b.fab + '"/><stop offset=".78" stop-color="' + b.dark + '"/><stop offset=".94" stop-color="' + b.fab + '"/><stop offset="1" stop-color="' + b.dark + '"/>'
      : '<stop offset="0" stop-color="' + b.light + '"/><stop offset=".5" stop-color="' + b.fab + '"/><stop offset="1" stop-color="' + b.dark + '"/>') + '</radialGradient>';
    d += '<linearGradient id="' + p + 'rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + b.light + '"/><stop offset="1" stop-color="' + b.fab + '"/></linearGradient>';
    d += '<radialGradient id="' + p + 'gr" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>';
    d += '<clipPath id="' + p + 'cl"><path d="' + BODY + '"/><path d="' + RUFF + '"/></clipPath><clipPath id="' + p + 'lp"><path d="' + LIP + '"/></clipPath>';
    if (b.id === 'burlap') { d += '<pattern id="' + p + 'ph" width="240" height="262" patternUnits="userSpaceOnUse"><image href="crystals/burlap.webp" width="262" height="262" x="-11" preserveAspectRatio="xMidYMid slice"/></pattern>'; ov += '<rect width="240" height="262" fill="url(#' + p + 'ph)" opacity=".85" style="mix-blend-mode:multiply"/>'; }
    else if (b.tex === 'weave' || b.tex === 'linen') {
      var s = b.tex === 'weave' ? 6 : 3, w = b.tex === 'weave' ? 1.8 : .9, a = b.tex === 'weave' ? .4 : .25;
      d += '<pattern id="' + p + 'pt" width="' + s + '" height="' + s + '" patternUnits="userSpaceOnUse"><path d="M0 ' + s / 4 + 'h' + s + 'M0 ' + s * 3 / 4 + 'h' + s + '" stroke="' + b.light + '" stroke-opacity="' + a + '" stroke-width="' + w + '"/><path d="M' + s / 4 + ' 0v' + s + 'M' + s * 3 / 4 + ' 0v' + s + '" stroke="' + b.dark + '" stroke-opacity="' + a + '" stroke-width="' + w + '"/></pattern>';
      ov += '<rect width="240" height="260" fill="url(#' + p + 'pt)"/>';
    }
    if (b.tex !== 'silk') {
      var fq = b.tex === 'leather' ? .3 : b.tex === 'weave' ? .7 : 1.4, na = b.tex === 'leather' ? .35 : velvet ? .18 : .3;
      d += '<filter id="' + p + 'nz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="' + fq + '" numOctaves="3" seed="' + (b.id.length * 7) + '"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ' + na * 2.4 + ' -' + na + '"/></filter>';
      ov += '<rect width="240" height="260" filter="url(#' + p + 'nz)"/>';
    }
    if (b.tex === 'stars') {
      var st = [[70, 150], [100, 196], [150, 140], [176, 196], [124, 226], [60, 206], [132, 176], [88, 124], [160, 228], [190, 162], [108, 156], [54, 172]];
      ov += st.map(function (q, i) { var r = i % 3 ? 3.2 : 5; return '<path d="M' + q[0] + ',' + (q[1] - r) + ' L' + (q[0] + r * .28) + ',' + (q[1] - r * .28) + ' L' + (q[0] + r) + ',' + q[1] + ' L' + (q[0] + r * .28) + ',' + (q[1] + r * .28) + ' L' + q[0] + ',' + (q[1] + r) + ' L' + (q[0] - r * .28) + ',' + (q[1] + r * .28) + ' L' + (q[0] - r) + ',' + q[1] + ' L' + (q[0] - r * .28) + ',' + (q[1] - r * .28) + 'Z" fill="' + b.cord + '" opacity=".85"/>'; }).join('');
    }
    if (b.tex === 'silk') ov += '<path d="M60,130 C90,170 100,220 96,250" stroke="#fff" stroke-opacity=".16" stroke-width="10" fill="none"/><path d="M150,110 C170,150 182,190 176,236" stroke="#fff" stroke-opacity=".1" stroke-width="16" fill="none"/>';
    if (b.tex === 'leather') ov += '<path d="M62,140 C52,196 80,236 120,240 C160,236 188,196 178,140" stroke="#e8c8a0" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="5 4" fill="none"/>';
    var folds = '<g fill="none" stroke-linecap="round"><path d="M104,96 C96,130 82,170 76,214" stroke="' + b.dark + '" stroke-opacity=".35" stroke-width="4"/><path d="M136,96 C146,128 158,166 168,206" stroke="' + b.dark + '" stroke-opacity=".3" stroke-width="4"/><path d="M120,100 C122,140 118,190 122,236" stroke="' + b.dark + '" stroke-opacity=".22" stroke-width="3"/>' +
      '<path d="M98,100 C90,134 78,172 72,206" stroke="' + b.light + '" stroke-opacity=".2" stroke-width="2"/><path d="M130,100 C140,130 150,166 160,200" stroke="' + b.light + '" stroke-opacity=".16" stroke-width="2"/></g>';
    var peek = (o.peek || []).map(function (src, i) { var x = [88, 106, 126][i % 3], y = [38, 32, 37][i % 3], r = [-24, 8, 30][i % 3]; return '<image href="' + src + '" x="' + x + '" y="' + y + '" width="30" height="36" transform="rotate(' + r + ' ' + (x + 15) + ' ' + (y + 18) + ')"/>'; }).join('');
    var cord = '<g fill="none" stroke="' + b.cord + '" stroke-linecap="round"><path d="M88,90 Q120,100 152,90" stroke-width="5"/><path d="M117,99 C110,118 103,130 98,146" stroke-width="3.6"/><path d="M123,99 C131,116 137,130 143,148" stroke-width="3.6"/></g>' +
      '<circle cx="120" cy="98" r="6.5" fill="' + b.cord + '"/><circle cx="118" cy="96" r="2" fill="#fff" opacity=".35"/>' +
      '<g stroke="' + b.cord + '" stroke-width="1.4" stroke-linecap="round"><path d="M98,146 l-4,12 M98,146 l0,13 M98,146 l4,12"/><path d="M143,148 l-4,12 M143,148 l0,13 M143,148 l4,12"/></g>' +
      '<circle cx="98" cy="146" r="3.4" fill="' + b.cord + '"/><circle cx="143" cy="148" r="3.4" fill="' + b.cord + '"/>';
    return '<svg class="crys-bag-svg' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 240 262" aria-hidden="true"><defs>' + d + '</defs>' +
      '<ellipse cx="120" cy="250" rx="98" ry="13" fill="url(#' + p + 'gr)"/>' +
      '<path d="' + BODY + '" fill="url(#' + p + 'sh)"/><path d="' + RUFF + '" fill="url(#' + p + 'rf)"/>' +
      '<g clip-path="url(#' + p + 'cl)">' + ov + folds + '</g>' +
      '<ellipse cx="120" cy="56" rx="46" ry="9" fill="' + b.dark + '"/><ellipse cx="120" cy="58" rx="38" ry="6" fill="#000" opacity=".45"/>' + peek +
      '<path d="' + LIP + '" fill="url(#' + p + 'rf)"/><g clip-path="url(#' + p + 'lp)">' + ov + '</g>' +
      '<path d="M66,59 C90,70 150,70 174,59" fill="none" stroke="' + b.light + '" stroke-opacity=".5" stroke-width="1.5"/>' +
      '<path d="M88,90 Q120,99 152,90 L150,100 Q120,108 90,100 Z" fill="' + b.dark + '" opacity=".55"/>' + cord + '</svg>';
  }

  global.Crystals = { LIST: LIST, CLASSIC: CLASSIC, PHOTOS: PHOTOS, byId: byId, look: look, img: img, hasPhoto: hasPhoto, cached: cached, BAGS: BAGS, bagById: bagById, bag: bag };
})(typeof window !== 'undefined' ? window : globalThis);
