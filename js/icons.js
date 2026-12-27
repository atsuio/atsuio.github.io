/* One set of line icons, all drawn on the same 24×24 grid and centred on it, so every icon sits
 * the same way in every circle, tab and button (text glyphs like ☉ ☽ ⑨ each sit at a different height). */
(function () {
  var P = {
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
    spark: '<path d="M12 3c.9 4.6 2.4 6.1 7 7-4.6.9-6.1 2.4-7 7-.9-4.6-2.4-6.1-7-7 4.6-.9 6.1-2.4 7-7z"/><path d="M18.5 16.5c.3 1.4.7 1.8 2 2-1.3.3-1.7.7-2 2-.3-1.3-.7-1.7-2-2 1.3-.2 1.7-.6 2-2z"/>',
    moon: '<path d="M15.5 4.2A8 8 0 1 0 19.8 15 6.5 6.5 0 0 1 15.5 4.2z"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="8.5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="15.5" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="12" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/>',
    book: '<path d="M12 6.5C10 5 7 4.6 3.8 5v13.2c3.2-.4 6.2 0 8.2 1.5 2-1.5 5-1.9 8.2-1.5V5C17 4.6 14 5 12 6.5z"/><path d="M12 6.5v13.2"/>',
    me: '<circle cx="12" cy="8.6" r="3.6"/><path d="M4.8 19.6c1.2-3.6 4-5.4 7.2-5.4s6 1.8 7.2 5.4"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.2" r="1.1" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor"/>',
    expand: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',
    hand: '<rect x="6.5" y="3.5" width="11" height="17" rx="1.8"/><path d="M9.5 12.2l1.8 1.8 3.4-3.6"/>',
    deckstack: '<rect x="8" y="4.5" width="10" height="15" rx="1.6"/><path d="M5.6 7.2 5 17.6a1.6 1.6 0 0 0 1.5 1.7"/><path d="M13 9.5l1.2 2.5L13 14.5 11.8 12z"/>',
    bag: '<path d="M5.5 8h13l-1.1 11a2 2 0 0 1-2 1.8H8.6a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.6a3 3 0 0 1 6 0V8"/>',
    wave: '<path d="M3.5 12h2l2-5 3 10 3-13 3 11 2-3h2"/>',
    menu: '<path d="M5 7.5h14M5 12h14M5 16.5h14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
    mail: '<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="m4 7 8 6 8-6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.3M12 18.2v2.3M20.5 12h-2.3M5.8 12H3.5M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6"/><circle cx="12" cy="12" r="6.3"/>',
    // planets, drawn as the classic symbols
    pSun: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
    pMoon: '<path d="M14.5 5.2A7 7 0 1 0 18.8 15 5.6 5.6 0 0 1 14.5 5.2z"/>',
    pVenus: '<circle cx="12" cy="9" r="4.6"/><path d="M12 13.6v7M9 17.6h6"/>',
    pMars: '<circle cx="10.4" cy="13.6" r="4.8"/><path d="M13.8 10.2 19 5M14.6 5H19v4.4"/>',
    pMercury: '<circle cx="12" cy="11.2" r="3.8"/><path d="M12 15v5.6M9.4 18h5.2M8.7 3.6a3.6 3.6 0 0 0 6.6 0"/>'
  };

  /* Astrology symbols drawn as lines rather than font characters. Phones draw ♈ ☿ ♀ from whatever symbol font
   * they have (sometimes as emoji), each at its own size and height, so they never sat centred in their circles.
   * Drawn on the same 24×24 grid; each one's drawn shape is measured once and its middle put on the centre. */
  var A = {
    '♈': '<path d="M12 20V9.5C12 5.6 9.7 4 7.6 4 5.6 4 4.2 5.5 4.2 7.4c0 1.6 1 2.7 2.3 2.9M12 9.5C12 5.6 14.3 4 16.4 4c2 0 3.4 1.5 3.4 3.4 0 1.6-1 2.7-2.3 2.9"/>',
    '♉': '<circle cx="12" cy="14.6" r="5"/><path d="M4.5 4.2c1.6 0 2.6 1.1 3.5 2.6 1 1.6 2.3 2.8 4 2.8s3-1.2 4-2.8c.9-1.5 1.9-2.6 3.5-2.6"/>',
    '♊': '<path d="M5 4.6c4.6 1.6 9.4 1.6 14 0M5 19.4c4.6-1.6 9.4-1.6 14 0M9 5.7v12.6M15 5.7v12.6"/>',
    '♋': '<circle cx="7.4" cy="9.8" r="2.6"/><path d="M4.8 9.8c.3-3.1 3.5-4.9 7.4-4.9 3.1 0 5.4.8 6.8 2.1"/><circle cx="16.6" cy="14.2" r="2.6"/><path d="M19.2 14.2c-.3 3.1-3.5 4.9-7.4 4.9-3.1 0-5.4-.8-6.8-2.1"/>',
    '♌': '<circle cx="7.6" cy="14.4" r="2.8"/><path d="M10.4 14.4c0-3-1.7-4.9-1.7-7A3.6 3.6 0 0 1 12.3 3.8a3.6 3.6 0 0 1 3.6 3.6c0 3-2.9 5.5-2.9 8.6 0 2.4 1.5 3.9 3.4 3.9 1.3 0 2.4-.7 3.1-1.8"/>',
    '♍': '<path d="M4.4 7.4c1 0 1.9.8 1.9 2.1V18M6.3 10c0-1.8 1-2.8 2.2-2.8s2.2 1 2.2 2.8V18M10.7 10c0-1.8 1-2.8 2.2-2.8s2.2 1 2.2 2.8v4.4c0 3 1.5 5 3.6 5.6M15.1 15.4c1-2.3 4.5-2.6 4.5.2 0 1.7-1.1 3.1-3.1 4.4"/>',
    '♎': '<path d="M4 18h16M4 14h5.2a3.8 3.8 0 1 1 5.6 0H20"/>',
    '♏': '<path d="M4.4 7.4c1 0 1.9.8 1.9 2.1V18M6.3 10c0-1.8 1-2.8 2.2-2.8s2.2 1 2.2 2.8V18M10.7 10c0-1.8 1-2.8 2.2-2.8s2.2 1 2.2 2.8v6.4c0 1 .6 1.6 1.6 1.6h3.2M17.6 15.6l2.3 2.4-2.3 2.4"/>',
    '♐': '<path d="M5 19 19 5M11.5 5H19v7.5M7.4 11.6l5 5"/>',
    '♑': '<path d="M4 6c1.6 0 2.6 1.4 3.2 3.4L10 18.4l3-10c.5-1.7 1.7-1.7 2 0 .4 1.8.5 6.4.5 8.6M15.5 17a2.6 2.6 0 1 0 2.6-2.6c-1.6 0-2.6 1.3-2.6 2.6 0 2.2-1.5 3.4-3.5 3.4"/>',
    '♒': '<path d="M4 10.2l2.7-2.6 2.6 2.6L12 7.6l2.7 2.6 2.6-2.6 2.7 2.6M4 16.4l2.7-2.6 2.6 2.6 2.7-2.6 2.7 2.6 2.6-2.6 2.7 2.6"/>',
    '♓': '<path d="M6.2 4.4c3 2 4.4 4.6 4.4 7.6s-1.4 5.6-4.4 7.6M17.8 4.4c-3 2-4.4 4.6-4.4 7.6s1.4 5.6 4.4 7.6M7.6 12h8.8"/>',
    '☉': P.pSun, '☽': P.pMoon, '☿': P.pMercury, '♀': P.pVenus, '♂': P.pMars,
    '♃': '<path d="M5.4 6c2.3-1.7 5.7-1 5.7 2.4 0 2.5-2.5 5.4-5.9 7.8H19.4M15.6 4.4v15.2"/>',
    '♄': '<path d="M8.2 4v11.4M5.6 6.6h5.2M8.2 11.4c1-2 2.8-3.1 4.6-3.1 2.2 0 3.7 1.5 3.7 3.6 0 2.1-1.9 3.5-1.9 5.5 0 1.4 1 2.4 2.5 2.4"/>',
    '♅': '<path d="M7 4v8.4M17 4v8.4M7 8.2h10M12 4.6v8.4"/><circle cx="12" cy="16.6" r="3.4"/><circle cx="12" cy="16.6" r=".9" fill="currentColor"/>',
    '♆': '<path d="M5.8 5.2v3.4a6.2 6.2 0 0 0 12.4 0V5.2M12 4.4v15.4M8.8 16.8h6.4M4.6 6.6l1.2-1.4 1.2 1.4M17 6.6l1.2-1.4 1.2 1.4M10.8 5.8 12 4.4l1.2 1.4"/>',
    '♇': '<circle cx="12" cy="7.4" r="2.6"/><path d="M6.6 6.6a5.4 5.4 0 0 0 10.8 0M12 12.2v7.6M9.2 16.6h5.6"/>',
    '☊': '<path d="M7 16.2V11a5 5 0 0 1 10 0v5.2"/><circle cx="7" cy="18.2" r="2"/><circle cx="17" cy="18.2" r="2"/>',
    '☋': '<path d="M7 7.8V13a5 5 0 0 0 10 0V7.8"/><circle cx="7" cy="5.8" r="2"/><circle cx="17" cy="5.8" r="2"/>',
    '✦': '<path d="M12 3.5c.9 4.8 2.6 6.6 7.5 8.5-4.9 1.9-6.6 3.7-7.5 8.5-.9-4.8-2.6-6.6-7.5-8.5 4.9-1.9 6.6-3.7 7.5-8.5z"/>'
  };
  var mid = {};
  function middle(ch) {
    if (mid[ch]) return mid[ch];
    try {
      var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', '24'); svg.setAttribute('height', '24'); svg.style.cssText = 'position:absolute;left:-99px;top:0;visibility:hidden';
      svg.innerHTML = '<g>' + A[ch] + '</g>'; document.body.appendChild(svg);
      var b = svg.firstChild.getBBox(); svg.remove();
      if (b.width) return (mid[ch] = { dx: 12 - (b.x + b.width / 2), dy: 12 - (b.y + b.height / 2) });
    } catch (e) { }
    return { dx: 0, dy: 0 };
  }
  // The inner drawing for a symbol on the 24×24 grid, already centred; null if it isn't one we draw.
  window.AstroGlyph = function (str) {
    var ch = String(str == null ? '' : str).replace(/[\uFE0E\uFE0F]/g, '').trim();
    if (!A[ch]) return null;
    var m = middle(ch);
    return '<g transform="translate(' + m.dx.toFixed(2) + ' ' + m.dy.toFixed(2) + ')">' + A[ch] + '</g>';
  };
  // As its own little picture, sized to the text around it (lists, headings, chips).
  window.AstroIcon = function (str, cls) {
    var g = window.AstroGlyph(str); if (!g) return String(str);
    return '<svg class="astro-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + g + '</svg>';
  };
  window.Icon = function (name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (P[name] || '') + '</svg>';
  };
})();
