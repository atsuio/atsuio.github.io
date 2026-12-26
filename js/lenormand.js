/* Lenormand: 36 symbol drawings (line art on a 100 x 100 box) and three deck styles that dress them.
 * A card is built as one SVG: background, frame, number, playing-card inset, the symbol, and the name.
 * To add a deck style, add an entry to STYLES. */
(function (global) {
  'use strict';
  // each symbol: an SVG fragment drawn with stroke="currentColor" (filled parts use class "f")
  var S = [
    // 1 Rider: a horse's head
    '<path d="M28 88 L36 60 Q28 44 36 30 L44 16 L50 27 Q64 28 74 42 Q77 47 73 52 Q66 52 60 49 Q57 56 62 88"/><path d="M44 16 L46 30 M50 27 L44 36 M40 34 L36 46"/><circle class="f" cx="60" cy="38" r="2.2"/>',
    // 2 Clover
    '<path d="M50 48 Q36 36 38 26 Q40 16 50 24 Q60 16 62 26 Q64 36 50 48 Z"/><path transform="rotate(118 50 48)" d="M50 48 Q36 36 38 26 Q40 16 50 24 Q60 16 62 26 Q64 36 50 48 Z"/><path transform="rotate(-118 50 48)" d="M50 48 Q36 36 38 26 Q40 16 50 24 Q60 16 62 26 Q64 36 50 48 Z"/><path d="M50 48 Q54 70 64 86"/>',
    // 3 Ship
    '<path d="M16 64 L84 64 L72 80 L28 80 Z"/><path d="M50 16 V64 M50 20 L74 58 L50 58 M48 24 L30 56 L48 56"/><path d="M50 16 L60 20 L50 24"/><path d="M12 88 Q22 84 32 88 T52 88 T72 88 T92 88"/>',
    // 4 House
    '<path d="M18 50 L50 20 L82 50"/><path d="M26 44 V84 H74 V44"/><path d="M44 84 V62 H56 V84"/><path d="M32 54 H40 V62 H32 Z M60 54 H68 V62 H60 Z"/><path d="M64 34 V22 H70 V40"/>',
    // 5 Tree
    '<path d="M50 88 V56 M50 66 L40 58 M50 62 L60 54"/><path d="M50 14 Q72 14 74 36 Q82 44 72 54 Q64 62 50 58 Q36 62 28 54 Q18 44 26 36 Q28 14 50 14 Z"/><path d="M36 88 H64"/>',
    // 6 Clouds
    '<path d="M22 52 Q14 52 14 44 Q14 36 24 36 Q26 24 40 26 Q48 16 60 24 Q74 22 74 36 Q84 38 82 46 Q80 52 72 52 Z"/><path d="M34 74 Q26 74 26 66 Q28 60 36 60 Q40 52 52 56 Q60 50 68 58 Q78 58 78 66 Q78 74 70 74 Z"/>',
    // 7 Snake
    '<path d="M24 84 Q14 72 28 66 Q46 60 62 66 Q80 70 76 54 Q72 40 52 44 Q30 48 28 34 Q28 20 46 20 Q56 20 60 26"/><path d="M60 26 Q66 22 70 26 Q68 32 62 30 Z"/><path d="M70 26 L78 24 M78 24 L80 20 M78 24 L82 26"/>',
    // 8 Coffin
    '<path d="M40 12 H60 L70 32 L62 88 H38 L30 32 Z"/><path d="M50 30 V62 M40 42 H60"/>',
    // 9 Bouquet
    '<circle cx="38" cy="32" r="10"/><circle cx="60" cy="28" r="10"/><circle cx="50" cy="46" r="9"/><circle class="f" cx="38" cy="32" r="3"/><circle class="f" cx="60" cy="28" r="3"/><circle class="f" cx="50" cy="46" r="2.6"/><path d="M42 54 L50 88 L58 54 M50 56 V88"/><path d="M42 72 Q34 66 36 78 Q42 78 50 72 Q58 78 64 78 Q66 66 58 72"/>',
    // 10 Scythe
    '<path d="M60 88 Q52 52 44 16"/><path d="M45 20 Q70 16 88 32 Q68 28 47 30"/><path d="M50 52 L60 48"/>',
    // 11 Whip (a birch rod and a whip crossed)
    '<path d="M24 86 L62 22"/><path d="M62 22 Q76 18 78 30 Q80 44 66 46 Q54 48 58 60 Q62 70 74 66"/><path d="M76 86 L40 24 M40 24 L36 16 M44 30 L50 22 M50 40 L58 34"/>',
    // 12 Birds: two birds on a branch
    '<path d="M14 72 Q50 62 86 70"/><path d="M28 66 Q26 52 36 48 Q44 46 46 54 Q46 62 36 66 Z M36 48 L32 42 M46 52 L52 50"/><path d="M56 64 Q54 50 64 46 Q72 44 74 52 Q74 60 64 64 Z M74 50 L80 48 M60 46 L56 40"/><circle class="f" cx="40" cy="52" r="1.6"/><circle class="f" cx="69" cy="50" r="1.6"/>',
    // 13 Child
    '<circle cx="50" cy="28" r="12"/><path d="M50 40 L34 78 H66 Z"/><path d="M40 54 L28 62 M60 54 L72 62 M44 78 V88 M56 78 V88"/>',
    // 14 Fox
    '<path d="M22 20 L36 40 Q50 34 64 40 L78 20 L76 46 Q74 66 50 82 Q26 66 24 46 Z"/><path d="M36 58 Q50 74 64 58"/><circle class="f" cx="40" cy="52" r="2.4"/><circle class="f" cx="60" cy="52" r="2.4"/><circle class="f" cx="50" cy="76" r="2.6"/>',
    // 15 Bear
    '<circle cx="50" cy="52" r="28"/><circle cx="28" cy="28" r="9"/><circle cx="72" cy="28" r="9"/><path d="M40 62 Q50 72 60 62 Q60 54 50 54 Q40 54 40 62 Z"/><circle class="f" cx="50" cy="58" r="3"/><circle class="f" cx="40" cy="44" r="2.4"/><circle class="f" cx="60" cy="44" r="2.4"/>',
    // 16 Stars
    '<path d="M50 14 L58 40 L86 40 L63 56 L72 82 L50 66 L28 82 L37 56 L14 40 L42 40 Z"/><path d="M20 16 L22 22 L28 22 L23 26 L25 32 L20 28 L15 32 L17 26 L12 22 L18 22 Z M80 72 L82 77 L87 77 L83 80 L85 85 L80 82 L75 85 L77 80 L73 77 L78 77 Z"/>',
    // 17 Stork
    '<path d="M30 46 Q30 34 46 36 L70 46 Q60 56 46 56 Q34 56 30 46 Z"/><path d="M34 42 Q28 22 36 18 Q42 16 42 24"/><path d="M42 22 L58 28"/><path d="M48 56 L44 88 M56 56 L60 88 M44 88 H38 M60 88 H66"/><path d="M60 46 L82 40"/>',
    // 18 Dog
    '<path d="M30 30 Q30 18 44 18 H58 Q72 18 72 34 V52 Q72 66 58 70 H44 Q30 66 30 52 Z"/><path d="M30 30 Q20 34 22 54 Q26 60 30 52 M72 30 Q82 34 80 54 Q76 60 72 52"/><circle class="f" cx="42" cy="40" r="2.6"/><circle class="f" cx="60" cy="40" r="2.6"/><path d="M46 52 Q51 58 56 52 Q51 48 46 52 Z M51 56 V62"/><path d="M38 70 L36 88 M64 70 L66 88"/>',
    // 19 Tower
    '<path d="M36 88 V30 H64 V88"/><path d="M32 30 V20 H38 V26 H44 V20 H50 V26 H56 V20 H62 V26 H68 V20 V30 H32"/><path d="M46 88 V74 Q50 68 54 74 V88"/><path d="M46 44 Q50 38 54 44 V52 H46 Z"/><path d="M26 88 H74"/>',
    // 20 Garden: a gate with flowers
    '<path d="M28 88 V44 Q50 20 72 44 V88"/><path d="M36 88 V50 Q50 34 64 50 V88"/><path d="M14 88 H86"/><circle cx="18" cy="70" r="5"/><circle cx="82" cy="70" r="5"/><path d="M18 75 V88 M82 75 V88"/>',
    // 21 Mountain
    '<path d="M8 84 L38 30 L52 52 L64 36 L92 84 Z"/><path d="M30 44 L38 30 L46 44 L41 40 L37 46 L33 40 Z M58 44 L64 36 L70 46"/>',
    // 22 Crossroads
    '<path d="M44 88 L48 56 L30 18 M56 88 L52 56 L70 18"/><path d="M50 56 V40"/><path d="M50 30 V44 M44 30 H64 L68 34 L64 38 H44 Z"/>',
    // 23 Mice
    '<path d="M24 66 Q22 46 46 44 Q66 42 74 58 Q66 70 46 70 Q30 70 24 66 Z"/><circle cx="66" cy="46" r="7"/><circle class="f" cx="70" cy="56" r="2"/><path d="M74 58 L82 60 M74 60 L80 64"/><path d="M24 66 Q10 70 14 80 Q18 88 30 84"/><path d="M38 70 L36 76 M54 70 L56 76"/>',
    // 24 Heart
    '<path d="M50 84 Q18 62 16 40 Q16 20 34 20 Q46 20 50 32 Q54 20 66 20 Q84 20 84 40 Q82 62 50 84 Z"/>',
    // 25 Ring
    '<circle cx="50" cy="58" r="24"/><circle cx="50" cy="58" r="18"/><path d="M42 32 L50 20 L58 32 Z"/><path d="M42 32 H58"/>',
    // 26 Book
    '<path d="M50 30 Q34 22 14 26 V78 Q34 74 50 82 Q66 74 86 78 V26 Q66 22 50 30 Z"/><path d="M50 30 V82"/><path d="M22 38 Q32 36 42 40 M22 48 Q32 46 42 50 M58 40 Q68 36 78 38 M58 50 Q68 46 78 48"/>',
    // 27 Letter
    '<path d="M14 30 H86 V74 H14 Z"/><path d="M14 30 L50 56 L86 30 M14 74 L40 50 M86 74 L60 50"/><circle cx="50" cy="58" r="5"/>',
    // 28 Man
    '<circle cx="50" cy="38" r="14"/><path d="M36 22 H64 M40 22 V8 H60 V22"/><path d="M22 88 Q24 58 50 56 Q76 58 78 88"/><path d="M44 58 L50 70 L56 58"/>',
    // 29 Woman
    '<circle cx="50" cy="36" r="13"/><path d="M38 30 Q40 16 50 16 Q60 16 62 30"/><circle cx="50" cy="13" r="5"/><path d="M22 88 Q26 58 50 54 Q74 58 78 88"/><path d="M40 60 Q50 72 60 60"/>',
    // 30 Lily
    '<path d="M50 88 V48"/><path d="M50 48 Q40 22 50 12 Q60 22 50 48 Z"/><path d="M50 48 Q30 40 22 22 Q38 22 50 48 Z M50 48 Q70 40 78 22 Q62 22 50 48 Z"/><path d="M50 74 Q36 64 30 70 Q40 74 50 74 Z M50 66 Q64 58 70 62 Q62 66 50 66 Z"/>',
    // 31 Sun
    '<circle cx="50" cy="50" r="18"/><path d="M50 14 V24 M50 76 V86 M14 50 H24 M76 50 H86 M24 24 L31 31 M69 69 L76 76 M24 76 L31 69 M69 31 L76 24"/>',
    // 32 Moon
    '<path d="M62 14 Q32 20 32 50 Q32 80 62 86 Q38 74 38 50 Q38 26 62 14 Z"/><path d="M72 30 L74 35 L79 35 L75 38 L77 43 L72 40 L67 43 L69 38 L65 35 L70 35 Z"/>',
    // 33 Key
    '<circle cx="34" cy="34" r="16"/><circle cx="34" cy="34" r="6"/><path d="M45 45 L82 82 M70 70 L62 78 M78 78 L70 86"/>',
    // 34 Fish
    '<path d="M16 50 Q40 24 66 42 L84 30 L80 50 L84 70 L66 58 Q40 76 16 50 Z"/><circle class="f" cx="30" cy="46" r="2.6"/><path d="M42 40 Q46 50 42 60 M52 42 Q56 50 52 58"/>',
    // 35 Anchor
    '<circle cx="50" cy="18" r="6"/><path d="M50 24 V84"/><path d="M36 34 H64"/><path d="M20 58 Q22 82 50 84 Q78 82 80 58"/><path d="M20 58 L14 64 M20 58 L26 64 M80 58 L74 64 M80 58 L86 64"/>',
    // 36 Cross
    '<path d="M44 12 H56 V34 H74 V46 H56 V88 H44 V46 H26 V34 H44 Z"/>'
  ];
  var STYLES = [
    { id: 'parlor', name: 'Parlor', note: 'Cream card and engraved lines, like the 1800s originals' },
    { id: 'midnight', name: 'Midnight', note: 'Navy card with gold line art' },
    { id: 'bloom', name: 'Bloom', note: 'Bold white symbols on a color for every card', pairs: 'glitch-monarch' },
    // drawn decks made to match the drawn tarot decks; pal = the card's colors, deco = the extra ornament on the frame
    { id: 'nightshade', name: 'Nightshade', note: 'Plum line art on black with briar corners, a companion to Nightshade', pairs: 'nightshade', deco: 'thorns',
      pal: { bg1: '#1d1127', bg2: '#09070c', frame: '#8c5aa8', ink: '#c9a6dc', name: '#e6dcef', num: '#a7c46a', insetBg: '#0c0910', red: '#d98aa8', black: '#d9cfe0', sw: 2.3 } },
    { id: 'obsidian-moon', name: 'Obsidian Moon', note: 'Cold silver on black glass, a companion to Obsidian Moon', pairs: 'obsidian-moon', deco: 'arch',
      pal: { bg1: '#141820', bg2: '#060709', frame: '#b9c3d1', ink: '#dfe5ee', name: '#e8ebf0', num: '#b9c3d1', insetBg: '#08090c', red: '#e6a3a3', black: '#dfe5ee', sw: 2.1 } },
    { id: 'crimson-vigil', name: 'Crimson Vigil', note: 'Candle gold on oxblood, a companion to Crimson Vigil', pairs: 'crimson-vigil', deco: 'double',
      pal: { bg1: '#2b0a0e', bg2: '#0d0506', frame: '#a3242c', ink: '#d9b46a', name: '#efe0c6', num: '#c9a050', insetBg: '#120708', red: '#e2696f', black: '#efe0c6', sw: 2.4 } },
    { id: 'deep-tide', name: 'Deep Tide', note: 'Glowing sea-green lines in dark water, a companion to Deep Tide', pairs: 'deep-tide', deco: 'waves', glow: true,
      pal: { bg1: '#0c2329', bg2: '#030a0c', frame: '#3f8f94', ink: '#8fe3d4', name: '#dfeeee', num: '#7fd6c8', insetBg: '#051013', red: '#f0a08c', black: '#d5ecea', sw: 2.1 } },
    { id: 'ash-iron', name: 'Ash & Iron', note: 'Gunmetal lines and rust on charcoal, a companion to Ash & Iron', pairs: 'ash-iron', deco: 'rivets',
      pal: { bg1: '#1d1c1c', bg2: '#0b0b0c', frame: '#7f8389', ink: '#c4c7cc', name: '#e7e3de', num: '#b5532e', insetBg: '#111112', red: '#d0704a', black: '#e7e3de', sw: 2.6 } },
    { id: 'orbit', name: 'Orbit', note: 'Gold lines over a violet night with orbit rings, a companion to Gilded Orbit', pairs: 'gilded-orbit', deco: 'orbit',
      pal: { bg1: '#2b1d57', bg2: '#0a0914', frame: '#d6ae5d', ink: '#ecce82', name: '#f2ecdf', num: '#9a7fe0', insetBg: '#0a0914', red: '#f09a9a', black: '#f2ecdf', sw: 2.2 } }
  ];
  STYLES[0].pairs = 'bone-ember'; STYLES[1].pairs = 'blue-hour';
  function styleById(id) { for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return STYLES[i]; return STYLES[0]; }
  function suitOf(inset) { return /[♥♦]/.test(inset) ? 'red' : 'black'; }

  // small frame ornaments for the drawn companion decks (kept off the number, inset and name)
  function decoSVG(kind, c) {
    var g = '<g fill="none" stroke="' + c + '" stroke-width=".6" opacity=".75">', e = '</g>';
    if (kind === 'thorns') return g + [[5, 145, 1, -1], [95, 145, -1, -1]].map(function (p) { var x = p[0], y = p[1], dx = p[2], dy = p[3]; return '<path d="M' + x + ' ' + y + ' q' + (8 * dx) + ' ' + (-2 * -dy) + ' ' + (14 * dx) + ' ' + (10 * dy) + ' M' + (x + 6 * dx) + ' ' + (y + 1.5 * dy) + ' l' + (1.5 * dx) + ' ' + (-2 * -dy) + ' M' + (x + 11 * dx) + ' ' + (y + 5 * dy) + ' l' + (2 * dx) + ' ' + (-1 * -dy) + '"/>'; }).join('') + e;
    if (kind === 'arch') return g + '<path d="M14 118 V40 Q14 22 50 22 Q86 22 86 40 V118" opacity=".55"/>' + e;
    if (kind === 'double') return g + '<rect x="8" y="8" width="84" height="134" rx="3" opacity=".6"/>' + [[8, 8], [92, 8], [8, 142], [92, 142]].map(function (p) { return '<rect x="' + (p[0] - 1.6) + '" y="' + (p[1] - 1.6) + '" width="3.2" height="3.2" transform="rotate(45 ' + p[0] + ' ' + p[1] + ')" fill="' + c + '"/>'; }).join('') + e;
    if (kind === 'waves') return g + [118, 122].map(function (y) { return '<path d="M8 ' + y + ' q5 -2.4 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t4 0" opacity=".45"/>'; }).join('') + e;
    if (kind === 'rivets') return g + [[9, 26], [91, 26], [9, 124], [91, 124], [9, 75], [91, 75]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.3" fill="' + c + '" stroke="none"/>'; }).join('') + '<path d="M5 30 H12 M88 30 H95 M5 120 H12 M88 120 H95"/>' + e;
    if (kind === 'orbit') return g + '<ellipse cx="50" cy="64" rx="40" ry="14" transform="rotate(-18 50 64)" opacity=".35"/><ellipse cx="50" cy="64" rx="34" ry="34" opacity=".25" stroke-dasharray="1 2.5"/><circle cx="86" cy="54" r="1.4" fill="' + c + '" stroke="none"/>' + e;
    return '';
  }
  /* one card as SVG. c = { n, name, inset } */
  function card(c, styleId) {
    var st = styleId || 'parlor', id = 'L' + c.n + st, sym = S[c.n - 1], red = suitOf(c.inset) === 'red';
    var bg, frame, ink, fillInk, nameCol, numCol, insetBg, insetCol, sw, defs = '';
    var so = styleById(st), P = so.pal, deco = '';
    if (P) {
      defs = '<linearGradient id="g' + id + '" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="' + P.bg1 + '"/><stop offset="1" stop-color="' + P.bg2 + '"/></linearGradient>' +
        (so.glow ? '<filter id="gl' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' : '');
      bg = 'url(#g' + id + ')'; frame = P.frame; ink = P.ink; fillInk = P.ink; nameCol = P.name; numCol = P.num; insetBg = P.insetBg; insetCol = red ? P.red : P.black; sw = P.sw;
      deco = decoSVG(so.deco, frame);
    } else if (st === 'midnight') {
      defs = '<linearGradient id="g' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2540"/><stop offset="1" stop-color="#0a0f1e"/></linearGradient>';
      bg = 'url(#g' + id + ')'; frame = '#c9a85a'; ink = '#e2c37a'; fillInk = '#e2c37a'; nameCol = '#e8d29a'; numCol = '#c9a85a'; insetBg = '#0d1428'; insetCol = red ? '#e88a7a' : '#e8d29a'; sw = 2.3;
    } else if (st === 'bloom') {
      var hue = (c.n * 47) % 360;
      defs = '<linearGradient id="g' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + hue + ',55%,58%)"/><stop offset="1" stop-color="hsl(' + ((hue + 30) % 360) + ',60%,42%)"/></linearGradient>';
      bg = 'url(#g' + id + ')'; frame = 'rgba(255,255,255,.5)'; ink = '#ffffff'; fillInk = '#ffffff'; nameCol = '#ffffff'; numCol = 'rgba(255,255,255,.85)'; insetBg = 'rgba(255,255,255,.92)'; insetCol = red ? '#c8323c' : '#1c1c24'; sw = 3.4;
    } else {
      defs = '<radialGradient id="g' + id + '" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#f6eedb"/><stop offset="1" stop-color="#e2d2ad"/></radialGradient>';
      bg = 'url(#g' + id + ')'; frame = '#5a4024'; ink = '#2a1d10'; fillInk = '#2a1d10'; nameCol = '#2a1d10'; numCol = '#5a4024'; insetBg = '#fffaf0'; insetCol = red ? '#a8231e' : '#1a1410'; sw = 2.5;
    }
    var rank = c.inset.slice(0, -1), suit = c.inset.slice(-1);
    return '<svg class="len-svg" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + c.n + ' ' + c.name + '">' +
      '<defs>' + defs + '</defs>' +
      '<rect x="1" y="1" width="98" height="148" rx="7" fill="' + bg + '" stroke="' + frame + '" stroke-width="1.2"/>' +
      (st === 'bloom' ? '' : '<rect x="5" y="5" width="90" height="140" rx="4.5" fill="none" stroke="' + frame + '" stroke-width=".6" opacity=".8"/>') + deco +
      '<text x="10" y="17" font-family="Georgia, serif" font-size="10" fill="' + numCol + '">' + c.n + '</text>' +
      '<g transform="translate(74 8)"><rect width="18" height="22" rx="2.5" fill="' + insetBg + '" stroke="' + frame + '" stroke-width=".5"/>' +
      '<text x="9" y="10" text-anchor="middle" font-family="Georgia, serif" font-size="8" font-weight="bold" fill="' + insetCol + '">' + rank + '</text>' +
      '<text x="9" y="19" text-anchor="middle" font-size="8" fill="' + insetCol + '">' + suit + '</text></g>' +
      '<g transform="translate(14 28) scale(.72)" fill="none" stroke="' + ink + '" stroke-width="' + (sw / .72).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"' + (so.glow ? ' filter="url(#gl' + id + ')"' : '') + ' style="--fi:' + fillInk + '">' +
      sym.replace(/class="f"/g, 'fill="' + fillInk + '" stroke="none"') + '</g>' +
      '<text x="50" y="136" text-anchor="middle" font-family="' + (st === 'bloom' ? 'system-ui, sans-serif' : 'Georgia, serif') + '" font-size="' + (c.name.length > 8 ? 10 : 11.5) + '" letter-spacing="' + (st === 'bloom' ? '.5' : '1.2') + '" fill="' + nameCol + '">' + c.name.toUpperCase() + '</text></svg>';
  }
  /* painted decks: art files lenormand/<id>/01.webp ... 36.webp, registered from lenormand/decks.js */
  function addDeck(d) { d.painted = true; STYLES.push(d); }
  // a deck whose art carries its own lettered title (Nebulon): the picture is the whole card, in its own shape
  function titledCard(c, st) {
    var p = st.plate || {}, edge = p.edge || '#8a7a5a', id = 'T' + c.n + st.id, h = st.h || 160;
    return '<svg class="len-svg painted" viewBox="0 0 100 ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + c.n + ' ' + c.name + '">' +
      '<defs><clipPath id="c' + id + '"><rect x="1" y="1" width="98" height="' + (h - 2) + '" rx="6"/></clipPath></defs>' +
      '<g clip-path="url(#c' + id + ')"><image href="' + st.art + (c.n < 10 ? '0' : '') + c.n + '.' + (st.ext || 'webp') + '" x="0" y="0" width="100" height="' + h + '" preserveAspectRatio="xMidYMid slice"/></g>' +
      '<rect x="1" y="1" width="98" height="' + (h - 2) + '" rx="6" fill="none" stroke="' + edge + '" stroke-width="1"/></svg>';
  }
  function paintedCard(c, st) {
    if (st.titled) return titledCard(c, st);
    var p = st.plate || {}, bg = p.bg || '#14161a', ink = p.ink || '#ece6da', edge = p.edge || '#8a7a5a', id = 'P' + c.n + st.id;
    var nm = c.name.toUpperCase(), fs = nm.length > 8 ? 8.6 : 9.6;
    return '<svg class="len-svg painted" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + c.n + ' ' + c.name + '">' +
      '<defs><clipPath id="c' + id + '"><rect x="1" y="1" width="98" height="148" rx="7"/></clipPath></defs>' +
      '<g clip-path="url(#c' + id + ')"><rect width="100" height="150" fill="' + bg + '"/>' +
      '<image href="' + st.art + (c.n < 10 ? '0' : '') + c.n + '.' + (st.ext || 'webp') + '" x="0" y="0" width="100" height="150" preserveAspectRatio="xMidYMid slice"/>' +
      '<rect x="0" y="124" width="100" height="26" fill="' + bg + '" opacity=".88"/><line x1="0" y1="124" x2="100" y2="124" stroke="' + edge + '" stroke-width=".8"/>' +
      '<text x="50" y="140.5" text-anchor="middle" font-family="Georgia, serif" font-size="' + fs + '" letter-spacing="1.1" fill="' + ink + '">' + nm + '</text>' +
      '<g transform="translate(5 5)"><rect width="15" height="13" rx="2.5" fill="' + bg + '" opacity=".85" stroke="' + edge + '" stroke-width=".5"/>' +
      '<text x="7.5" y="9.6" text-anchor="middle" font-family="Georgia, serif" font-size="8" fill="' + ink + '">' + c.n + '</text></g></g>' +
      '<rect x="1" y="1" width="98" height="148" rx="7" fill="none" stroke="' + edge + '" stroke-width="1.2"/></svg>';
  }
  var drawn = card;
  // a painted deck still missing a card falls back to a drawn style for that card (st.missing, st.fallback)
  card = function (c, styleId) { var st = styleById(styleId || 'parlor'); if (st.painted && st.missing && st.missing.indexOf(c.n) > -1) return drawn(c, st.fallback || 'midnight'); return st.painted ? paintedCard(c, st) : drawn(c, st.id); };
  global.Lenormand = { STYLES: STYLES, styleById: styleById, card: card, symbols: S, addDeck: addDeck };
})(typeof window !== 'undefined' ? window : globalThis);
