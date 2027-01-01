/* Alteria — app screens. Plain JS, no frameworks, works fully offline. */
(function () {
  'use strict';
  var A = window.Astro, AT = window.AstroText, NT = window.NumerologyText, N = window.Numerology, T = window.Tarot, TH = window.Themes;

  /* ---------- state ---------- */
  var KEY = 'arcana.v1';
  // the deck new people start on (anyone who already picked a deck keeps theirs)
  var DEFAULT_DECK = 'nebulon';
  var S = { tab: 'today', profile: { name: '', birthDate: '', birthTime: '', city: '', lat: '', lon: '', utcOffset: '' },
    theme: (window.THEME_MANIFEST || []).indexOf(DEFAULT_DECK) >= 0 ? DEFAULT_DECK : (window.THEME_MANIFEST || [])[0], reversals: true, useRising: false, horoSign: null, dailyFlip: '', journal: [], starsTab: 'horo', system: 'western', vedicTab: 'rashifal', rashiSel: null, numSystem: 'pythagorean', seenGuides: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) { Object.keys(saved).forEach(function (k) { S[k] = saved[k]; }); } } catch (e) { }
  // card collecting was removed: clear anything an older version saved for it
  ['col', 'collect', 'packs', 'shards', 'streak', 'lastDailyPack', 'packsInit', 'pity', 'packsOpened', 'packDeck'].forEach(function (k) { delete S[k]; });
  // decks made for the old per-theme looks that were retired (Dec 20): anyone using one moves to Blue Hour
  if (['dreamglow', 'sunrise-halo', 'morning-glass'].indexOf(S.theme) >= 0) S.theme = 'blue-hour';
  if (['dreamglow', 'sunrise-halo', 'morning-glass'].indexOf(S.back) >= 0) S.back = '';
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  var TAGLINE = 'The power isn’t in the method. It’s in you.'; // Lazy's bio line: on Today, Settings › About and the website's About page
  var R = { spreadId: 'ppf', mode: null, stepShown: null, draw: null, revealed: [], question: '', saved: false }; // current tarot reading (not persisted)
  if (S.lastSpread && window.Spreads && window.Spreads.some(function (x) { return x.id === S.lastSpread; })) R.spreadId = S.lastSpread;

  /* ---------- helpers ---------- */
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dateKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function longDate(d) { return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); }
  function signIdx(name) { return A.SIGNS.indexOf(name); }
  function hasBirth() { return /^\d{4}-\d{2}-\d{2}$/.test(S.profile.birthDate || ''); }
  function chart() {
    if (!hasBirth()) return null;
    var p = S.profile;
    return A.birthChart({ date: p.birthDate, time: p.birthTime, utcOffset: p.utcOffset === '' ? 0 : p.utcOffset, lat: p.lat, lon: p.lon });
  }
  function mySign() {
    var c = chart(); if (!c) return null;
    if (S.useRising && c.angles) return c.angles.asc.index;
    return c.bodies[0].signIndex;
  }
  function kundli() {
    if (!hasBirth()) return null;
    var p = S.profile;
    return window.Vedic.kundli({ date: p.birthDate, time: p.birthTime, utcOffset: p.utcOffset === '' ? 0 : p.utcOffset, lat: p.lat, lon: p.lon });
  }
  function myRashi() { var k = kundli(); return k ? k.moonRashi : null; }
  function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
  /* ---------- privacy ----------
   * On while recording (Rec) or when switched on by hand. Private values are left out of the page itself,
   * not covered, so a recording can never catch them. */
  var APP_NAME = 'Alteria'; // the one place the name lives in the app's words
  var DISCLAIMER = APP_NAME + ' is built for self-reflection, creative framing, and entertainment, not future prediction or guaranteed outcomes. Spreads and placements offer perspectives to think with. Nothing in this app replaces licensed medical, mental health, legal, or financial advice.';
  function disclaimerHTML() { return '<div class="panel disclaimer"><div class="small accent">Before you read</div><p class="small">' + esc(DISCLAIMER) + '</p></div>'; }
  var unlocked = false; // PIN entered this session
  function recording() { return document.body.classList.contains('clean'); }
  function privOn() { return !!S.privacy || recording(); }
  function pinHash(pin) { var str = 'arcana|' + pin, h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function locked() { return !!S.pin && !unlocked; }
  function body(list, n) { return list.filter(function (b) { return b.name === n; })[0]; }

  function moonSVG(elong, size) {
    var r = size / 2 - 1, cx = size / 2, cy = size / 2, e = elong * Math.PI / 180;
    var rx = Math.abs(Math.cos(e)) * r, waxing = elong < 180, illum = (1 - Math.cos(e)) / 2;
    var d;
    if (waxing) d = 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + ' A' + rx + ' ' + r + ' 0 0 ' + (illum < 0.5 ? 0 : 1) + ' ' + cx + ' ' + (cy - r) + ' Z';
    else d = 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 0 ' + cx + ' ' + (cy + r) + ' A' + rx + ' ' + r + ' 0 0 ' + (illum < 0.5 ? 1 : 0) + ' ' + cx + ' ' + (cy - r) + ' Z';
    return '<svg class="moon" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" style="fill:var(--surface);stroke:var(--line)"/>' +
      (illum > 0.01 ? '<path d="' + d + '" style="fill:var(--accent)"/>' : '') + '</svg>';
  }

  /* Chart wheel. Ascendant on the left like a printed chart; if no ascendant, 0° Aries on the left. */
  // a drawn astrology symbol with its middle on (x, y) inside an SVG (font symbols never sat centred)
  function wheelGlyph(x, y, size, ch, color) {
    var g = window.AstroGlyph && AstroGlyph(ch), k = size / 24;
    if (!g) return '<text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="' + size + '" style="fill:' + color + ';font-family:var(--font-display)">' + ch + '</text>';
    return '<g transform="translate(' + (x - 12 * k).toFixed(1) + ' ' + (y - 12 * k).toFixed(1) + ') scale(' + k.toFixed(3) + ')" style="color:' + color + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + g + '</g>';
  }
  function wheelSVG(bodies, asc) {
    var size = 340, c = size / 2, start = asc == null ? 0 : asc;
    function pt(lon, r) { var t = (180 + lon - start) * Math.PI / 180; return [c + r * Math.cos(t), c - r * Math.sin(t)]; }
    var s = '<svg class="wheel" viewBox="0 0 ' + size + ' ' + size + '">';
    s += '<circle cx="' + c + '" cy="' + c + '" r="166" style="fill:none;stroke:var(--accent);stroke-width:1.2"/>';
    s += '<circle cx="' + c + '" cy="' + c + '" r="136" style="fill:none;stroke:var(--line)"/>';
    s += '<circle cx="' + c + '" cy="' + c + '" r="64" style="fill:none;stroke:var(--line)"/>';
    for (var i = 0; i < 12; i++) {
      var a = pt(i * 30, 136), b = pt(i * 30, 166), g = pt(i * 30 + 15, 151);
      s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" style="stroke:var(--accent);stroke-width:.8"/>';
      s += wheelGlyph(g[0], g[1], 17, AT.signs[i].glyph, 'var(--accent)');
    }
    if (asc != null) {
      var l = pt(asc, 166), rr = pt(asc + 180, 166);
      s += '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + rr[0] + '" y2="' + rr[1] + '" style="stroke:var(--muted);stroke-width:.8;stroke-dasharray:3 3"/>';
      s += '<text x="' + (l[0] + 8) + '" y="' + (l[1] - 6) + '" font-size="10" style="fill:var(--muted)">ASC</text>';
    }
    // aspects
    var ASP = [[180, 'var(--accent)', 7], [90, 'var(--accent)', 6], [120, 'var(--accent2)', 6], [60, 'var(--accent2)', 4]];
    for (var x = 0; x < bodies.length; x++) for (var y = x + 1; y < bodies.length; y++) {
      var diff = Math.abs(bodies[x].lon - bodies[y].lon); if (diff > 180) diff = 360 - diff;
      ASP.forEach(function (as) {
        if (Math.abs(diff - as[0]) <= as[2]) {
          var p1 = pt(bodies[x].lon, 64), p2 = pt(bodies[y].lon, 64);
          s += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" style="stroke:' + as[1] + ';stroke-width:.8;opacity:.75"/>';
        }
      });
    }
    // planets, nudged inward when crowded
    var sorted = bodies.slice().sort(function (a, b) { return a.lon - b.lon; }), lastLon = -99, ring = 0;
    sorted.forEach(function (bd) {
      ring = (bd.lon - lastLon < 9) ? (ring + 1) % 3 : 0; lastLon = bd.lon;
      var r = 116 - ring * 20, p = pt(bd.lon, r), tk1 = pt(bd.lon, 136), tk2 = pt(bd.lon, 129);
      s += '<line x1="' + tk1[0] + '" y1="' + tk1[1] + '" x2="' + tk2[0] + '" y2="' + tk2[1] + '" style="stroke:var(--text);stroke-width:1.2"/>';
      s += wheelGlyph(p[0], p[1], 17, AT.bodies[bd.name].glyph, 'var(--text)');
    });
    return s + '</svg>';
  }

  /* ---------- guides ---------- */
  function guideKey() {
    if (S.tab === 'stars') return S.system === 'vedic' ? 'vedic-' + S.vedicTab : 'western-' + S.starsTab.replace('horo', 'horo');
    if (S.tab === 'numbers') return 'num-' + S.numSystem;
    if (S.tab === 'tarot' && (S.sys === 'runes' || S.sys === 'crystals' || S.sys === 'lenormand' || S.sys === 'dreams')) return S.sys;
    return S.tab;
  }
  function guideBtn() { return '<button class="iconbtn hide-clean guide-btn" data-act="guide" aria-label="Guide">' + Icon('info') + '<span class="gl"> Guide</span></button>'; }
  function guideHint() {
    var k = guideKey(), g = window.Guides[k];
    if (!g || (S.seenGuides || {})[k]) return '';
    return '<div class="panel row hint hide-clean"><div class="grow" data-act="guide"><b>New to this?</b> <span class="accent">Start here \u203A</span><div class="small muted">' + esc(g.intro) + '</div></div><button class="iconbtn" data-act="dismissHint">\u2715</button></div>';
  }
  function guideHTML(k, lessonsFirst) {
    var g = window.Guides[k]; if (!g) return '';
    function qa(list) { return list.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join(''); }
    // lessons: longer reads, paragraphs split on blank lines
    function lessons(list) { return list.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary>' + x[1].split('\n\n').map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</details>'; }).join(''); }
    var les = g.lessons && g.lessons.length ? '<h2>Lessons</h2><div class="panel guide lessons">' + lessons(g.lessons) + '</div>' : '';
    return '<h1 class="center">' + esc(lessonsFirst && g.learnTitle ? g.learnTitle : g.title) + '</h1><p class="center muted">' + esc(g.intro) + '</p>' + (lessonsFirst ? les : '') +
      '<h2>New to this</h2><div class="panel guide">' + qa(g.basics) + '</div>' + (lessonsFirst ? '' : les) +
      (g.deeper && g.deeper.length ? '<h2>Going deeper</h2><div class="panel guide">' + qa(g.deeper) + '</div>' : '') +
      (g.glossary && g.glossary.length ? '<h2>Glossary</h2><div class="panel sky">' + g.glossary.map(function (t) { return '<div class="r"><div class="n accent" style="width:120px">' + esc(t[0]) + '</div><div class="s">' + esc(t[1]) + '</div></div>'; }).join('') + '</div>' : '') +
      '<div class="btns"><button class="btn" data-act="closeSheet">Got it</button></div>';
  }

  /* ---------- sheet (bottom drawer) ---------- */
  var sheetOpen = false, sheetAt = 0;
  function openSheet(html) {
    closeSheet(true);
    var bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.setAttribute('data-act', 'closeSheet');
    var sh = document.createElement('div'); sh.className = 'sheet'; sh.innerHTML = '<div class="grab"></div><div class="inner">' + html + '</div>';
    document.body.appendChild(bg); document.body.appendChild(sh);
    requestAnimationFrame(function () { bg.classList.add('show'); sh.classList.add('show'); });
    sheetOpen = true; sheetAt = Date.now();
  }
  function closeSheet(instant) {
    var bg = $('.sheet-bg'), sh = $('.sheet');
    if (!bg && !sh) return;
    if (instant) { if (bg) bg.remove(); if (sh) sh.remove(); }
    else { if (bg) bg.classList.remove('show'); if (sh) sh.classList.remove('show'); setTimeout(function () { if (bg) bg.remove(); if (sh) sh.remove(); }, 300); }
    sheetOpen = false;
  }

  // Swipe the card of the day sideways to turn it over (a tap still works too)
  (function () {
    var x0 = null, y0 = 0, done = false, swiped = 0;
    document.addEventListener('pointerdown', function (e) { var c = e.target.closest && e.target.closest('#daily'); x0 = c && !c.classList.contains('up') ? e.clientX : null; y0 = e.clientY; done = false; });
    document.addEventListener('pointermove', function (e) {
      if (x0 == null || done) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        done = true; x0 = null; swiped = Date.now(); var c = $('#daily'); if (c && !c.classList.contains('up')) actions.flipDaily(c);
      }
    });
    document.addEventListener('pointerup', function () { x0 = null; });
    document.addEventListener('pointercancel', function () { x0 = null; });
    // the finger lifting after a swipe isn't a tap: don't open the card straight away
    document.addEventListener('click', function (e) { if (Date.now() - swiped < 600 && e.target.closest && e.target.closest('#daily')) { e.stopPropagation(); e.preventDefault(); } }, true);
    document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('#daily')) e.preventDefault(); });
  })();

  // Swipe a sheet down to close it (from its top, or anywhere once it's scrolled to the top). The page behind never moves.
  (function () {
    var sh = null, y0 = 0, x0 = 0, t0 = 0, dy = 0, drag = false, live = false;
    document.addEventListener('touchstart', function (e) {
      sh = e.target.closest && e.target.closest('.sheet.show'); drag = false; live = false; dy = 0;
      if (!sh || e.touches.length > 1) { sh = null; return; }
      if (e.target.closest('input[type=range], input, textarea, select')) { sh = null; return; }
      var onGrab = !!e.target.closest('.grab') || (e.touches[0].clientY - sh.getBoundingClientRect().top) < 36;
      if (!onGrab && sh.scrollTop > 0) { sh = null; return; }
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = Date.now(); live = true;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (e.target.closest && e.target.closest('.sheet-bg')) { e.preventDefault(); return; }
      if (!sh || !live) return;
      var d = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
      if (!drag) { if (d > 8 && d > dx && sh.scrollTop <= 0) { drag = true; sh.style.transition = 'none'; } else if (d < -4 || dx > 12) { live = false; return; } else return; }
      e.preventDefault(); dy = Math.max(0, d); sh.style.transform = 'translateY(' + dy + 'px)';
      var bg = $('.sheet-bg'); if (bg) bg.style.opacity = String(Math.max(0.2, 1 - dy / 500));
    }, { passive: false });
    function end() {
      if (!sh) return; var s2 = sh; sh = null;
      if (!drag) return; drag = false;
      var fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6;
      s2.style.transition = ''; var bg = $('.sheet-bg'); if (bg) bg.style.opacity = '';
      if (dy > 110 || fast) { s2.style.transform = ''; closeSheet(); }
      else s2.style.transform = '';
    }
    document.addEventListener('touchend', end, { passive: true });
    document.addEventListener('touchcancel', end, { passive: true });
  })();

  // The Atlas opens each upright entry by describing the Rider-Waite-Smith picture. Other decks show their own
  // picture (themes/<id>/scenes.js) or just the meaning, so the words match the card on screen.
  var SCENE_N = { 'major-01': 2, 'major-07': 3, 'major-16': 2, 'wands-05': 2, 'swords-02': 2, 'swords-08': 2, 'swords-10': 2 };
  function atlasUp(id, text) {
    var t = TH.current();
    if (t.id === 'rider-waite-smith' || t.rwsScenes) return text;
    var parts = text.replace(/a\.m\./g, 'a\u2024m\u2024').split(/(?<=[.!?])\s+(?=[A-Z])/);
    var rest = parts.slice(SCENE_N[id] || 1).join(' ').replace(/\u2024/g, '.');
    var own = (window.DECK_SCENES || {})[t.id];
    return ((own && own[id] ? own[id] + ' ' : '') + rest).trim();
  }

  // the meaning of a card: what sits one step below the picture in the card view
  function meaningHTML(card, reversed, pos, L, tab) {
    var h = '<h1 class="center">' + esc(card.name) + '</h1>' + (stalkerBadge(card) ? '<p class="center">' + stalkerBadge(card) + '</p>' : '');
    h += '<p class="center small">' + (pos ? '<span class="badge">' + esc(pos.label) + '</span>' : '') + '<span class="badge accent">' + (reversed ? 'Reversed' : 'Upright') + '</span></p>';
    if (pos && pos.hint) h += '<p class="center muted small">' + esc(pos.hint) + '</p>';
    if (L) h += '<div class="seg"><button class="' + (tab !== 'lore' ? 'on' : '') + '" data-act="inspectTab" data-tab="trad">Traditional</button><button class="' + (tab === 'lore' ? 'on' : '') + '" data-act="inspectTab" data-tab="lore">Deck lore</button></div>';
    if (L && tab === 'lore') return h + '<div class="panel deco gilt"><p>' + esc(L.cards[card.id]) + '</p><p class="small muted">' + esc(L.intro) + '</p></div>';
    h += '<p class="center accent small">' + esc(card.keywords) + '</p>';
    h += '<div class="panel center"><p>' + esc(reversed ? card.reversed : card.upright) + '</p></div>';
    var revOff = !reversed && !S.reversals ? ' <button class="rev-off" data-act="revOffInfo" aria-label="Reversed cards are off. Tap to learn more">off</button>' : '';
    h += '<p class="small muted cv-flip"><b>' + (reversed ? 'Upright' : 'Reversed') + ':</b>' + revOff + ' ' + esc(reversed ? card.upright : card.reversed) + '</p>';
    var AC = window.AtlasCards && AtlasCards[card.id];
    if (AC) h += '<details class="atlas-more panel" open><summary>In depth · from The Arcane Atlas</summary>' +
      '<p><b>' + (reversed ? 'Reversed' : 'Upright') + '.</b> ' + esc(reversed ? AC.rev : atlasUp(card.id, AC.up)) + '</p>' +
      '<p class="small"><b>' + (reversed ? 'Upright' : 'Reversed') + '.</b>' + revOff + ' ' + esc(reversed ? atlasUp(card.id, AC.up) : AC.rev) + '</p>' +
      (AC.themes ? '<p class="small"><b>Themes.</b> ' + esc(AC.themes) + '</p>' : '') +
      (AC.spread ? '<p class="small"><b>In a spread.</b> ' + esc(AC.spread) + '</p>' : '') +
      (bookLink('tarot', card.name, 'Read ' + card.name + ' in the Tarot book') || '<p class="small muted center">The whole book is in Library › Books.</p>') + '</details>';
    var tags = [];
    if (card.arcana === 'major') {
      tags.push(AT.bodies[card.astro] ? 'Planet: ' + card.astro : 'Sign: ' + card.astro);
      tags.push('Number ' + card.number + (card.number > 9 ? ' → ' + N.reduce(card.number, false) : ''));
    } else {
      tags.push(card.element); tags.push(card.elementSigns); if (!card.court) tags.push('Number ' + card.rank);
      tags.push(card.suitName + ': ' + card.domain);
    }
    return h + '<p class="center card-tags">' + tags.map(function (t) { return '<span class="badge">' + esc(t) + '</span>'; }).join('') + '</p>';
  }
  /* ---------- one card view everywhere: the picture fills the screen; scroll (or tap Meaning) for what it means ---------- */
  var CV = null;
  /* ---------- mixed deck: each card in a reading comes from a different deck ---------- */
  function themeById(id) { return id ? TH.list().filter(function (x) { return x.id === id; })[0] : null; }
  function mixChoices() { return TH.list().filter(function (t) { return t.images && t.images.art && !t.publicDomain; }); }
  function mixPool() {
    var ok = mixChoices().map(function (t) { return t.id; });
    var pick = (S.mixDecks || ok).filter(function (id) { return ok.indexOf(id) > -1; });
    return pick.length ? pick : ok;
  }
  function mixDeck() { if (!S.mix) return null; var p = mixPool(); return p[T.int(p.length)]; }
  // mixed readings pull faces from other decks: load and decode them once at the deal and keep them,
  // so each re-render (every reveal) finds them ready instead of flashing while they load
  var faceKeep = [];
  function keepFaces(draw) {
    faceKeep = [];
    (draw || []).forEach(function (d) { var t = themeOf(d); if (!t) return; var u = TH.artUrl(t, d.card.id); if (!u) return; var im = new Image(); im.src = u; if (im.decode) im.decode().catch(function () { }); faceKeep.push(im); });
  }
  function themeOf(d) { return d && d.deck ? themeById(d.deck) || undefined : undefined; }
  function openCard(card, reversed, pos, themeId) {
    if (!card) return;
    CV = { card: card, rev: !!reversed, pos: pos || null, theme: themeId || null };
    closeSheet(true); if ($('#stage') && !$('#stage .card-view')) pushStage(); stage(cardViewHTML()); bindZoom();
  }
  function cardViewHTML() {
    var t = CV.theme ? TH.list().filter(function (x) { return x.id === CV.theme; })[0] : null;
    var L = !t || t.id === TH.current().id ? loreFor(CV.card) : null, fromDeck = t && t.id !== TH.current().id && S.mix ? '<p class="small muted center cv-deck">From the ' + esc(t.name) + ' deck</p>' : '';
    return '<div class="stage-in card-view"><div class="cv-image"><div class="zoom" id="zoom"><div class="zoom-in">' +
      TH.cardHTML(CV.card, { faceUp: true, theme: t || undefined }) + '</div></div>' +
      '</div>' +
      '<div class="cv-meaning" id="cv-meaning">' + speakBtn('reading') + fromDeck + meaningHTML(CV.card, CV.rev, CV.pos, L, S.inspectTab) +
      shopCardLink(t || TH.current(), CV.card) +
      '<div class="btns">' + (window.ARCHIVE ? '' : '<button class="btn ghost" data-act="shareCard">Share</button>') + '<button class="btn" data-act="stageClose">Close</button></div></div></div>';
  }

  /* ---------- screens ---------- */
  // the card of the day is fixed for the date. Once it has been turned over upright it stays upright for the day,
  // so switching reversed cards on later doesn't flip what you already saw (switching them off still sets any card upright)
  function todayCard(dk) {
    var dc = T.dailyCard(dk, S.profile.name, S.reversals), seen = S.dailySeen;
    if (seen && seen.d === dk && seen.id === dc.card.id && !seen.rev && dc.reversed) dc = { position: dc.position, card: dc.card, reversed: false };
    return dc;
  }
  function markSeen(dk, dc) { S.dailySeen = { d: dk, id: dc.card.id, rev: !!dc.reversed }; }
  /* what the person has chosen to show: any practice can be switched off in Settings */
  function shown(k) { return k === 'shop' || !(S.off && S.off[k]); }
  function readSystems() { return SYSTEMS.filter(function (x) { return shown(x[0]); }); }
  // the element of the day is the element of the card of the day (its suit, or a Major's sign; planet cards are Spirit),
  // shown once the card is turned over so it doesn't give the card away. With tarot switched off it falls back to a daily pick.
  function dayElementHTML(dc, flipped) {
    if (shown('tarot') && !flipped) return '<div class="panel row deco el-day el-wait"><div class="grow small muted center">Turn over your card to see its element.</div></div>';
    var el = shown('tarot') ? Elements.byId(Elements.ofCard(dc.card)) : Elements.daily(dateKey(), S.profile.name);
    if (!el) return '';
    return '<div class="panel row deco el-day" data-act="elementInfo" data-id="' + el.id + '" role="button"><div class="el-mini">' + TH.elementCardHTML(el, { top: false, bottom: false }) + '</div>' +
      '<div class="grow"><div class="small muted">' + (shown('tarot') ? 'Your card’s element' : 'Element of the day') + '</div><h3>' + esc(el.name) + '</h3><div class="small accent">' + esc(el.keywords) + '</div><div class="small">' + esc(el.today) + '</div></div></div>';
  }
  var screens = {};

  /* ---------- Today: the card of the day up top, and everything else as four small tiles that open on a tap ---------- */
  function todayCtx() {
    var now = new Date(), sky = A.positions(now), phase = A.moonPhase(now), moon = body(sky, 'Moon');
    var si = mySign(); if (si == null) si = S.horoSign == null ? signIdx(body(sky, 'Sun').sign) : S.horoSign;
    return { now: now, sky: sky, phase: phase, moon: moon, hz: window.Horoscope.forSign(si, now) };
  }
  function todayMoonHTML(c) {
    var now = c.now, phase = c.phase, moon = c.moon;
    return '<div class="panel row deco">' + moonSVG(phase.elongation, 48) + '<div class="grow"><h3>' + phase.name + '</h3>' +
      '<div class="small muted">' + Math.round(phase.illumination * 100) + '% lit · Moon in ' + moon.sign + '</div>' +
      '<div class="small">' + esc(AT.phases[phase.name]) + '</div>' + nextMoonsHTML(now) +
      (S.system === 'vedic' ? (function () { var pc = window.Vedic.panchang(now); return '<div class="small muted">' + pc.paksha + ' ' + (pc.tithiNum === 15 ? (pc.paksha === 'Shukla' ? 'Purnima' : 'Amavasya') : window.VedicText.tithis[pc.tithiNum - 1]) + ' · ' + window.VedicText.nakshatras[pc.nakshatra.index][0] + ' nakshatra</div>'; })() : '') +
      '</div></div>';
  }
  function todayHoroHTML(c) {
    var now = c.now, hz = c.hz, h = '';
    if (S.system === 'vedic') {
      var vr = myRashi(); if (vr == null) vr = S.rashiSel == null ? window.Vedic.panchang(now).moonRashi : S.rashiSel;
      var v = window.Horoscope.vedicForRashi(vr, now);
      h += '<h2>' + AstroIcon(AT.signs[vr].glyph) + ' ' + v.rashi.name + ' <span class="small muted">rashifal</span></h2>';
      h += '<div class="panel"><p><b>Today:</b> ' + esc(v.today) + ' <span class="badge' + (v.todayGood ? ' accent' : '') + '">' + (v.todayGood ? 'favorable' : 'mixed') + '</span></p>' +
        '<p class="small">' + esc(v.jupiter) + '</p>' + (v.saturn ? '<p class="small"><b>Shani:</b> ' + esc(v.saturn) + '</p>' : '') +
        (myRashi() == null ? '<p class="small accent" data-act="tab" data-tab="me">Add your birth details for your Moon sign ›</p>' : '') + '</div>';
    } else {
    h += '<h2>' + AstroIcon(hz.sign.glyph) + ' ' + hz.sign.name + '</h2>';
    h += '<div class="panel deco horo">' + horoRows(hz, false) +
      (mySign() == null ? '<p class="small accent" data-act="tab" data-tab="me">Add your birthday for your own sign ›</p>' : '') + '</div>';
    }

    if (hz.retro.length) h += '<div class="panel small">' + hz.retro.map(function (r) { return '<p>↺ ' + esc(r) + '</p>'; }).join('') + '</div>';
    return h;
  }
  function todayNumHTML(c) {
    var now = c.now, h = '';
    if (hasBirth()) {
      var pd = N.personalDay(S.profile.birthDate, now);
      h += '<div class="panel row deco"><div class="big-num">' + pd + '</div><div class="grow"><h3>Personal Day ' + pd + '</h3><div class="small">' + esc(NT.personalDay[pd]) + '</div>' +
        '<div class="small muted">Personal Year ' + N.personalYear(S.profile.birthDate, now) + ' · ' + esc(NT.personalYear[N.personalYear(S.profile.birthDate, now)]) + '</div></div></div>';
    } else {
      var ud = N.universalDay(now);
      h += '<div class="panel row deco"><div class="big-num">' + ud + '</div><div class="grow"><h3>Universal Day ' + ud + '</h3><div class="small">' + esc(NT.personalDay[ud]) + '</div></div></div>';
    }
    return h;
  }
  function glanceTile(act, icon, label, value, sub) {
    return '<button class="glance" data-act="' + act + '"><span class="gl-ic">' + icon + '</span><span class="gl-txt"><span class="gl-l">' + esc(label) + '</span><span class="gl-v">' + esc(value) + '</span>' + (sub ? '<span class="gl-s">' + esc(sub) + '</span>' : '') + '</span></button>';
  }
  function glanceHTML(c, dc, flipped) {
    var t = [];
    if (shown('stars')) t.push(glanceTile('glMoon', moonSVG(c.phase.elongation, 30), 'Moon', c.phase.name, 'in ' + c.moon.sign));
    if (window.Elements) {
      var el = shown('tarot') ? (flipped ? Elements.byId(Elements.ofCard(dc.card)) : null) : Elements.daily(dateKey(c.now), S.profile.name);
      t.push(el ? glanceTile('glEl', '<span class="gl-el">' + TH.elementCardHTML(el, { top: false, bottom: false }) + '</span>', shown('tarot') ? 'Card’s element' : 'Element', el.name, el.keywords.split(' · ')[0])
        : glanceTile('glEl', '<span class="gl-q">?</span>', 'Card’s element', 'Hidden', 'turn your card'));
    }
    if (shown('stars')) {
      if (S.system === 'vedic') { var vr = myRashi(); if (vr == null) vr = S.rashiSel == null ? window.Vedic.panchang(c.now).moonRashi : S.rashiSel; t.push(glanceTile('glHoro', AstroIcon(AT.signs[vr].glyph), 'Rashifal', window.Horoscope.vedicForRashi(vr, c.now).rashi.name, 'today')); }
      else t.push(glanceTile('glHoro', AstroIcon(c.hz.sign.glyph), 'Horoscope', c.hz.sign.name, c.hz.retro.length ? c.hz.retro.length + ' retrograde' + (c.hz.retro.length > 1 ? 's' : '') : 'today'));
    }
    if (shown('numbers')) {
      var n = hasBirth() ? N.personalDay(S.profile.birthDate, c.now) : N.universalDay(c.now);
      t.push(glanceTile('glNum', '<span class="gl-num">' + n + '</span>', hasBirth() ? 'Personal day' : 'Universal day', NT.personalDay[n].split('.')[0], ''));
    }
    return t.length ? '<h2 class="glance-h">At a glance</h2><div class="glance-grid">' + t.join('') + '</div>' : '';
  }
  screens.today = function () {
    var c = todayCtx(), now = c.now;
    var dk = dateKey(now), dc = todayCard(dk), flipped = S.dailyFlip === dk;
    if (flipped && !(S.dailySeen && S.dailySeen.d === dk)) markSeen(dk, dc);
    var h = '<div class="topbar"><div class="today-head"><h1>Today</h1><div class="date">' + esc(longDate(now)) + '</div></div></div>' +
      '<p class="tagline today-tag">' + TAGLINE + '</p>' + guideHint();
    h += capsuleBanner() + weekStrip(now);
    if (shown('tarot')) {
      h += '<h2 class="center">Card of the Day</h2>';
      h += '<div class="hero-card">' + TH.cardHTML(dc.card, { faceUp: flipped, reversed: dc.reversed, cls: 'tap', attrs: ' data-act="flipDaily" id="daily"' }) + '</div>';
      h += '<div id="daily-info" class="center">' + dailyInfo(dc, flipped) + '</div>';
    }
    h += '<div id="glance">' + glanceHTML(c, dc, flipped) + '</div>';
    h += '<p class="fine" data-act="showDisclaimer" role="button">For reflection and entertainment · <span class="accent">more</span></p>';
    return h;
  };
  // how today's card, the Moon and the day's number fit together
  function todayBridge(dc) {
    try {
      var now = new Date(), moon = body(A.positions(now), 'Moon'), personal = hasBirth();
      var n = personal ? N.personalDay(S.profile.birthDate, now) : N.universalDay(now);
      var lines = window.Synthesis.today(dc.card, dc.reversed, moon.sign, AT.signs, n, personal);
      return '<div class="panel deco gilt bridge fade-in"><div class="small accent" style="letter-spacing:.08em;text-transform:uppercase">How today fits together</div><p>' + esc(lines[0]) + '</p><p>' + esc(lines[1]) + '</p></div>';
    } catch (e) { return ''; }
  }
  /* ---------- spreads made here: Freestyle (any number of cards) and the reader's own designs.
     They join window.Spreads, so the picker, the layout and the journal treat them like any other. ---------- */
  function freeSpread() {
    var n = Math.max(1, Math.min(12, S.freeN || 5)), per = n <= 4 ? n : (n <= 6 ? 3 : 4), pos = [];
    for (var i = 0; i < n; i++) pos.push({ label: 'Card ' + (i + 1), hint: 'Read it your way', x: i % per, y: Math.floor(i / per) });
    return { id: 'freestyle', cat: 'quick', name: 'Freestyle', blurb: 'As many cards as you like, no set positions.', made: true, free: true,
      about: 'Draw from one to twelve cards with no positions at all, and read them however you like.',
      howTo: 'Read the cards as a group first: what repeats, which suits lead, how the pictures talk to each other. Then go card by card in the order they were drawn.',
      positions: pos };
  }
  function syncSpreads() {
    var base = (window.Spreads || []).filter(function (x) { return !x.made; });
    var mine = (S.customSpreads || []).map(function (c) { return Object.assign({ cat: 'custom', made: true, mine: true, blurb: 'Your own spread.', about: 'A spread you designed.', howTo: 'Read the positions in the order you numbered them.' }, c); });
    window.Spreads = base.concat([freeSpread()], mine);
    var G = window.SpreadGroups || [], hasCustom = G.some(function (g) { return g[0] === 'custom'; });
    if (mine.length && !hasCustom) G.push(['custom', 'Your spreads']);
    if (!mine.length && hasCustom) window.SpreadGroups = G.filter(function (g) { return g[0] !== 'custom'; });
  }

  /* ---------- the spread designer: tap squares on a grid to place cards, name each position, save ---------- */
  var DS = null, DSC = 5, DSR = 4;
  function dsHTML() {
    var at = {}; DS.pos.forEach(function (p, i) { at[p.x + ',' + p.y] = i; });
    var h = '<div class="stage-in book-view ds"><div class="bk-head"><button class="iconbtn back" data-act="dsClose" aria-label="Close">' + BACK_SVG + '</button><div class="grow"><div class="small muted">Spread designer</div><h1>' + (DS.id ? 'Edit your spread' : 'Design a spread') + '</h1></div></div>';
    h += '<label for="dsName">Name</label><input id="dsName" maxlength="40" placeholder="My spread" value="' + esc(DS.name || '') + '">';
    h += '<p class="small muted">Tap a square to place a card, tap it again to take it away. Cards are numbered in the order you place them, which is the order you\u2019ll read them.</p>';
    h += '<div class="ds-grid" style="--c:' + DSC + '">';
    for (var y = 0; y < DSR; y++) for (var x = 0; x < DSC; x++) {
      var k = at[x + ',' + y];
      h += '<button class="ds-cell' + (k != null ? ' on' : '') + '" data-act="dsCell" data-x="' + x + '" data-y="' + y + '" aria-label="' + (k != null ? 'Card ' + (k + 1) + ', remove' : 'Place a card') + '">' + (k != null ? '<span>' + (k + 1) + '</span>' : '+') + '</button>';
    }
    h += '</div>';
    if (DS.pos.length) {
      h += '<h2>The positions</h2><div class="panel ds-pos">' + DS.pos.map(function (p, i) {
        return '<div class="ds-row"><div class="num">' + (i + 1) + '</div><div class="grow"><input class="ds-l" data-i="' + i + '" maxlength="30" placeholder="What this card is about" value="' + esc(p.label || '') + '"><input class="ds-h small" data-i="' + i + '" maxlength="50" placeholder="A few more words (optional)" value="' + esc(p.hint || '') + '"></div></div>';
      }).join('') + '</div>';
    }
    h += '<div class="btns"><button class="btn block" data-act="dsSave"' + (DS.pos.length ? '' : ' disabled') + '>Save spread</button></div>';
    if (DS.id) h += '<div class="btns"><button class="btn ghost" data-act="dsDelete">Delete this spread</button></div>';
    h += '<p class="center"><button class="linkbtn" data-act="bookTo" data-id="tarot" data-t="Why Spreads Work">How to design a good spread \u203A</button></p></div>';
    return h;
  }
  function dsRead() {
    var n = $('#dsName'); if (n) DS.name = n.value;
    document.querySelectorAll('.ds-l').forEach(function (el) { DS.pos[+el.getAttribute('data-i')].label = el.value; });
    document.querySelectorAll('.ds-h').forEach(function (el) { DS.pos[+el.getAttribute('data-i')].hint = el.value; });
  }
  function dsShow() { var st = $('#stage'), top = st ? st.scrollTop : 0; stage(dsHTML()); st = $('#stage'); if (st) st.scrollTop = top; }

  /* ---------- dreams: a journal, symbol lookup from the Dreams book, and cards pulled on a dream ---------- */
  var DREAM_MOODS = [['calm', 'Calm'], ['happy', 'Happy'], ['scary', 'Scary'], ['sad', 'Sad'], ['confusing', 'Confusing'], ['strange', 'Strange'], ['exciting', 'Exciting']];
  var DE = null; // the dream being written or edited
  function dreamRx(k) { return new RegExp('\\b' + (k.slice(-1) === '*' ? k.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:s|es|ed|d|ing)?\\b'), 'i'); }
  var DREAM_RX = null;
  function dreamRxAll() {
    if (DREAM_RX) return DREAM_RX;
    var keys = []; window.DreamText.forEach(function (e) { e.keys.forEach(function (k) { keys.push(k); }); });
    keys.sort(function (a, b) { return b.length - a.length; });
    DREAM_RX = new RegExp(keys.map(function (k) { return dreamRx(k).source; }).join('|'), 'gi'); return DREAM_RX;
  }
  function dreamEntryFor(word) {
    for (var i = 0; i < window.DreamText.length; i++) { var e = window.DreamText[i]; for (var j = 0; j < e.keys.length; j++) if (new RegExp('^(?:' + dreamRx(e.keys[j]).source + ')$', 'i').test(word.trim())) return i; }
    return -1;
  }
  function dreamSymbols(text) {
    var found = [], rx = dreamRxAll(), m; rx.lastIndex = 0; text = ' ' + (text || '') + ' ';
    while ((m = rx.exec(text))) { var i = dreamEntryFor(m[0]); if (i >= 0 && found.indexOf(i) < 0) found.push(i); if (m[0] === '') rx.lastIndex++; }
    return found;
  }
  // the dream's own words, with any symbol from the book underlined and tappable
  function dreamMarked(text) {
    var rx = dreamRxAll(), out = '', last = 0, m; rx.lastIndex = 0;
    while ((m = rx.exec(text))) {
      if (!m[0]) { rx.lastIndex++; continue; }
      var i = dreamEntryFor(m[0]); out += esc(text.slice(last, m.index));
      out += i >= 0 ? '<button class="dr-mark" data-act="dreamSym" data-i="' + i + '">' + esc(m[0]) + '</button>' : esc(m[0]);
      last = m.index + m[0].length;
    }
    return (out + esc(text.slice(last))).replace(/\n/g, '<br>');
  }
  function dreamList() { return (S.dreams || []).slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : b.at - a.at; }); }
  function dreamTitle(d) { if (d.t && d.t.trim()) return d.t.trim(); var w = (d.x || '').trim().split(/\s+/); return w.length > 1 || w[0] ? w.slice(0, 6).join(' ') + (w.length > 6 ? '\u2026' : '') : 'Untitled dream'; }
  function moodName(k) { var m = DREAM_MOODS.filter(function (x) { return x[0] === k; })[0]; return m ? m[1] : ''; }
  function dreamDate(dk) { var p = dk.split('-'); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }
  function dreamRow(d) {
    var syms = dreamSymbols(d.x).slice(0, 3).map(function (i) { return window.DreamText[i].name; });
    return '<div class="item" role="button" data-act="dreamOpen" data-id="' + d.id + '"><div class="grow"><div>' + esc(dreamTitle(d)) + (d.lucid ? ' <span class="dr-tag">lucid</span>' : '') + (d.rec ? ' <span class="dr-tag">recurring</span>' : '') + '</div>' +
      '<div class="small muted">' + esc(dreamDate(d.d)) + (d.mood ? ' \u00B7 ' + esc(moodName(d.mood)) : '') + (d.cards ? ' \u00B7 cards pulled' : '') + '</div>' +
      (syms.length ? '<div class="small accent">' + esc(syms.join(' \u00B7 ')) + '</div>' : '') + '</div><div class="chev">\u203A</div></div>';
  }
  function dreamResults(q) {
    q = (q || '').trim().toLowerCase(); if (!q) return '';
    var hits = window.DreamText.map(function (e, i) { return [e, i]; }).filter(function (x) { return x[0].name.toLowerCase().indexOf(q) >= 0 || x[0].keys.some(function (k) { return k.replace('*', '').indexOf(q) === 0 || q.indexOf(k.replace('*', '')) === 0; }) || x[0].text.toLowerCase().indexOf(q) >= 0; });
    if (!hits.length) return '<p class="small muted center">Nothing for \u201C' + esc(q) + '\u201D in the book yet. Ask yourself what it means to you: that\u2019s always the first question.</p>';
    return '<div class="panel reading-list">' + hits.slice(0, 8).map(function (x) { return '<div class="item" role="button" data-act="dreamSym" data-i="' + x[1] + '"><div class="grow"><div>' + esc(x[0].name) + '</div><div class="small muted">' + esc(x[0].text.length > 90 ? x[0].text.slice(0, 88) + '\u2026' : x[0].text) + '</div></div><div class="chev">\u203A</div></div>'; }).join('') + '</div>';
  }
  function dreamPatterns(list) {
    if (list.length < 3) return '';
    var cnt = {}, moods = {}, lucid = 0, rec = 0;
    list.forEach(function (d) { dreamSymbols(d.x).forEach(function (i) { cnt[i] = (cnt[i] || 0) + 1; }); if (d.mood) moods[d.mood] = (moods[d.mood] || 0) + 1; if (d.lucid) lucid++; if (d.rec) rec++; });
    var top = Object.keys(cnt).filter(function (k) { return cnt[k] > 1; }).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 5);
    var mk = Object.keys(moods).sort(function (a, b) { return moods[b] - moods[a]; })[0];
    var h = '<h2>What keeps coming up</h2><div class="panel">';
    h += top.length ? '<div class="dr-chips">' + top.map(function (i) { return '<button class="chip" data-act="dreamSym" data-i="' + i + '">' + esc(window.DreamText[i].name) + ' \u00D7' + cnt[i] + '</button>'; }).join('') + '</div>' : '<p class="small muted" style="margin:0 0 6px">No symbol has come up twice yet.</p>';
    var bits = [list.length + ' dreams written down']; if (mk) bits.push('mostly ' + moodName(mk).toLowerCase()); if (lucid) bits.push(lucid + ' lucid'); if (rec) bits.push(rec + ' recurring');
    return h + '<div class="small muted">' + esc(bits.join(' \u00B7 ')) + '</div></div>';
  }
  function dreamsScreen() {
    var list = dreamList();
    var h = '<div class="topbar"><h1>Dreams</h1><div class="row" style="gap:6px"></div></div>' + sysSeg();
    h += '<div class="dr-lead"><div class="dr-lead-t">Write it down before it fades.</div><p class="muted">Dreams slip away within minutes of waking. Get the pictures and the feeling down first; make sense of it later.</p></div>';
    h += '<button class="btn block" data-act="dreamNew">Write down a dream</button>';
    h += '<h2>Look up a symbol</h2><input id="dreamQ" type="search" placeholder="Teeth, water, a house, being chased\u2026" autocomplete="off"><div id="dreamRes"></div>';
    var quick = ['Teeth falling out', 'Falling', 'Water', 'Being chased'];
    h += '<div class="dr-chips dr-quick">' + quick.map(function (nm) { var i = -1; window.DreamText.forEach(function (e, k) { if (e.name === nm) i = k; }); return i < 0 ? '' : '<button class="chip" data-act="dreamSym" data-i="' + i + '">' + esc(nm === 'Teeth falling out' ? 'Teeth' : nm) + '</button>'; }).join('') + '</div>';
    h += '<details class="dr-all"><summary>All ' + window.DreamText.length + ' symbols</summary><div class="dr-chips">' + window.DreamText.map(function (e, i) { return '<button class="chip" data-act="dreamSym" data-i="' + i + '">' + esc(e.name) + '</button>'; }).join('') + '</div></details>';
    h += dreamPatterns(list);
    h += '<h2>Your dream journal</h2>';
    h += list.length ? '<div class="panel reading-list">' + list.map(dreamRow).join('') + '</div>' : '<p class="small muted center">Nothing here yet. Your first dream will show up here, with any symbols from the book picked out.</p>';
    h += '<p class="link-row"><button class="btn ghost sm" data-act="openBook" data-id="dreams">Read the Dreams book \u203A</button></p>';
    return h;
  }
  function dreamEditHTML() {
    var h = '<div class="stage-in book-view dr-edit"><div class="bk-head"><button class="iconbtn back" data-act="dreamCancel" aria-label="Close">' + BACK_SVG + '</button><div class="grow"><div class="small muted">Dream journal</div><h1>' + (DE.id ? 'Edit dream' : 'A new dream') + '</h1></div></div>';
    h += '<label for="drDate">When</label><input id="drDate" type="date" value="' + esc(DE.d) + '" max="' + dateKey() + '">';
    h += '<label for="drText">What happened?</label><textarea id="drText" rows="8" placeholder="Write it as it comes: places, people, colors, what you felt. Don\u2019t tidy it up.">' + esc(DE.x || '') + '</textarea>';
    h += '<label for="drTitle">Give it a name (optional)</label><input id="drTitle" maxlength="60" placeholder="The flooded house" value="' + esc(DE.t || '') + '">';
    h += '<label>How did it feel?</label><div class="dr-chips">' + DREAM_MOODS.map(function (m) { return '<button class="chip' + (DE.mood === m[0] ? ' on' : '') + '" data-act="dreamMood" data-id="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="panel" style="margin-top:12px"><div class="toggle"><div>I knew I was dreaming<div class="small muted">A lucid dream</div></div><div class="switch' + (DE.lucid ? ' on' : '') + '" data-act="dreamFlag" data-id="lucid" role="switch" aria-checked="' + !!DE.lucid + '"></div></div>' +
      '<div class="toggle"><div>I\u2019ve had this dream before<div class="small muted">A recurring dream</div></div><div class="switch' + (DE.rec ? ' on' : '') + '" data-act="dreamFlag" data-id="rec" role="switch" aria-checked="' + !!DE.rec + '"></div></div></div>';
    return h + '<div class="btns"><button class="btn block" data-act="dreamSave">Save dream</button></div></div>';
  }
  function dreamRead() {
    var t = $('#drTitle'), x = $('#drText'), d = $('#drDate');
    if (t) DE.t = t.value; if (x) DE.x = x.value; if (d && d.value) DE.d = d.value;
  }
  // a destructive button asks once more: the first tap relabels it, a second tap within 4 seconds goes ahead
  function confirmTwice(el, label) {
    if (el.getAttribute('data-armed') && Date.now() - +el.getAttribute('data-armed') < 4000) return true;
    var was = el.textContent; el.setAttribute('data-armed', Date.now()); el.textContent = label; el.classList.add('armed');
    setTimeout(function () { if (el.isConnected) { el.removeAttribute('data-armed'); el.textContent = was; el.classList.remove('armed'); } }, 4000);
    return false;
  }
  function dreamById(id) { return (S.dreams || []).filter(function (d) { return d.id === id; })[0]; }
  function dreamViewHTML(d) {
    var syms = dreamSymbols(d.x), sp = spreadById('dream');
    var h = '<div class="stage-in book-view dr-view"><div class="bk-head"><button class="iconbtn back" data-act="dreamClose" aria-label="Close">' + BACK_SVG + '</button><div class="grow"><div class="small muted">' + esc(dreamDate(d.d)) + '</div><h1>' + esc(dreamTitle(d)) + '</h1></div></div>';
    var meta = []; if (d.mood) meta.push(moodName(d.mood)); if (d.lucid) meta.push('Lucid'); if (d.rec) meta.push('Recurring'); if (d.moon) meta.push(d.moon + ' moon');
    if (meta.length) h += '<div class="dr-chips">' + meta.map(function (m) { return '<span class="dr-tag">' + esc(m) + '</span>'; }).join('') + '</div>';
    h += '<div class="panel dr-text">' + (d.x ? dreamMarked(d.x) : '<span class="muted">No words written down.</span>') + '</div>';
    if (syms.length) h += '<h2>Symbols in this dream</h2><p class="small muted">From the Dreams book. Treat each one as a question to ask, not an answer.</p><div class="panel reading-list">' + syms.map(function (i) { var e = window.DreamText[i]; return '<div class="item" role="button" data-act="dreamSym" data-i="' + i + '"><div class="grow"><div>' + esc(e.name) + '</div><div class="small muted">' + esc(e.text) + '</div></div></div>'; }).join('') + '</div>';
    h += '<h2>Cards on this dream</h2>';
    if (d.cards) {
      h += '<div class="dr-cards">' + d.cards.map(function (c, k) { var card = window.TarotData.byId(c.id), pos = sp.positions[k] || {}; return '<button class="dr-card" data-act="dreamCard" data-id="' + d.id + '" data-i="' + k + '"><div class="dr-c">' + TH.cardHTML(card, { faceUp: true, reversed: c.rev }) + '</div><div class="small"><b>' + esc(pos.label || '') + '</b></div><div class="small muted">' + esc(card.name) + (c.rev ? ' (rev.)' : '') + '</div></button>'; }).join('') + '</div>';
      h += '<p class="small muted center">The Dream Reading spread. Tap a card for its meaning in this position.</p>';
    } else h += '<p class="small muted">Pull the four-card Dream Reading spread on this dream: its theme, its message, what it reflects in your life, and what to do with it. The cards are saved with the dream.</p><div class="btns"><button class="btn ghost block" data-act="dreamPull" data-id="' + d.id + '">Pull cards on this dream</button></div>';
    h += '<div class="btns"><button class="btn ghost" data-act="dreamEdit" data-id="' + d.id + '">Edit</button><button class="btn ghost" data-act="dreamDelete" data-id="' + d.id + '">Delete</button></div>';
    return h + '</div>';
  }
  function dreamSymSheet(i) {
    var e = window.DreamText[i]; if (!e) return;
    openSheet('<div class="small muted center">' + (e.kind === 'common' ? 'A common dream' : 'A dream symbol') + '</div><h1 class="center">' + esc(e.name) + '</h1><p>' + esc(e.text) + '</p>' +
      '<p class="small muted">Dream meanings are prompts, not rules. What this image means to you, and how it felt, matters most.</p>' +
      '<div class="btns"><button class="btn ghost" data-act="openBook" data-id="dreams">Open the Dreams book</button><button class="btn" data-act="closeSheet">Got it</button></div>');
  }

  /* ---------- card quizzes: built from the card meanings already in the app, so they work offline ---------- */
  var QZ = null;
  var QZ_MODES = [['pic', 'Name the card', 'See a card, pick its name'], ['kw', 'Match the keywords', 'Read the keywords, pick the card'], ['mean', 'Match the meaning', 'Read a meaning, pick the card'], ['ur', 'Upright or reversed?', 'Read a meaning, say which way up']];
  var QZ_SCOPES = [['all', 'All 78 tarot'], ['major', 'Major Arcana'], ['wands', 'Wands'], ['cups', 'Cups'], ['swords', 'Swords'], ['pentacles', 'Pentacles'], ['len', 'Lenormand'], ['runes', 'Runes']];
  // Lenormand has no reversals, so "Upright or reversed?" is for tarot and runes only
  function qzModeOk(mode, scope) { return !(mode === 'ur' && scope === 'len'); }
  function qzRand(n) { return T && T.int ? T.int(n) : Math.floor(Math.random() * n); }
  function qzShuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = qzRand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function qzPool(scope) {
    if (scope === 'len') return (window.LenormandText || []).map(function (c) { return { kind: 'len', id: 'l' + c.n, n: c.n, c: c, name: c.name, keywords: (window.LenormandPlain && LenormandPlain.words[c.n] || [''])[0], upright: lenQuizText(c) }; });
    if (scope === 'runes') return (window.RuneText || []).map(function (r, i) { return { kind: 'rune', id: 'r' + i, i: i, name: r.name, keywords: r.gloss, upright: r.up, reversed: r.merk }; });
    var D = window.TarotData.DECK; return D.filter(function (c) { return scope === 'all' || (scope === 'major' ? c.arcana === 'major' : c.suit === scope); });
  }
  // the picture for "Name the card", with the name taken off so it doesn't give the answer away
  function qzPicHTML(c) {
    if (c.kind === 'rune') return '<div class="qz-card rune"><img src="' + Runes.stone(runeSet().id, c.i, true) + '" alt=""></div>';
    if (c.kind === 'len') {
      var st = lenStyle(), so = Lenormand.styleById(st); if (so && so.titled) st = 'parlor';   // lettered art would show the name
      var svg = Lenormand.card(c.c, st), nm = c.name.toUpperCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      svg = svg.replace(new RegExp('<text[^>]*>(' + nm + '|' + c.n + ')</text>', 'g'), '').replace(/aria-label="[^"]*"/, 'aria-label="A Lenormand card"');
      return '<div class="qz-card len">' + svg + '</div>';
    }
    return '<div class="qz-card hide-name">' + TH.cardHTML(c, { faceUp: true }) + '</div>';
  }
  function qzMake(mode, scope) {
    var pool = qzPool(scope), all = scope === 'len' || scope === 'runes' ? pool : window.TarotData.DECK;
    var picks = qzShuffle(mode === 'ur' ? pool.filter(function (c) { return c.reversed; }) : pool).slice(0, 10);
    return picks.map(function (c) {
      if (mode === 'ur') { var rev = qzRand(2) === 1; return { card: c, rev: rev, opts: ['Upright', c.kind === 'rune' ? 'Merkstave' : 'Reversed'], ans: rev ? 1 : 0 }; }
      // wrong answers come from the same group first, so the choice really tests you
      var near = qzShuffle(pool.filter(function (x) { return x.id !== c.id; }));
      if (near.length < 3) near = near.concat(qzShuffle(all.filter(function (x) { return x.id !== c.id && near.indexOf(x) < 0; })));
      var opts = qzShuffle([c].concat(near.slice(0, 3)));
      return { card: c, opts: opts.map(function (x) { return x.name; }), ans: opts.indexOf(c) };
    });
  }
  function qzStartHTML() {
    var h = '<div class="stage-in book-view qz"><div class="bk-head"><button class="iconbtn back" data-act="qzClose" aria-label="Close">' + BACK_SVG + '</button><div class="grow"><div class="small muted">Library</div><h1>Card quizzes</h1></div></div>';
    h += '<p class="muted">Ten questions at a time, from the card meanings in Alteria. Pick what to practise.</p>';
    var ICO = {
      pic: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="11" r="3"/><path d="M9 17h6"/>',
      kw: '<path d="M4 7h10M4 12h16M4 17h7"/><circle cx="18" cy="7" r="1.6"/>',
      mean: '<path d="M7 7h4v4c0 3-2 5-4 5M14 7h4v4c0 3-2 5-4 5"/>',
      ur: '<path d="M8 4v16M8 4 4.5 7.5M8 4l3.5 3.5M16 20V4M16 20l-3.5-3.5M16 20l3.5-3.5"/>'
    };
    h += '<h2>Choose a quiz</h2><div class="qz-grid">' + QZ_MODES.filter(function (m) { return qzModeOk(m[0], QZ.scope); }).map(function (m) {
      var on = QZ.mode === m[0];
      return '<button class="qz-tile' + (on ? ' on' : '') + '" data-act="qzMode" data-id="' + m[0] + '" aria-pressed="' + on + '">' +
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[m[0]] + '</svg>' +
        '<span class="qz-tt">' + m[1] + '</span><span class="qz-ts">' + m[2] + '</span>' + (on ? '<span class="qz-on" aria-hidden="true">✓</span>' : '') + '</button>';
    }).join('') + '</div>';
    h += '<h2>Which cards</h2><div class="qz-chips">' + QZ_SCOPES.map(function (x) { return '<button class="chip' + (QZ.scope === x[0] ? ' on' : '') + '" data-act="qzScope" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var best = (S.quizBest || {})[QZ.mode + ':' + QZ.scope];
    h += '<div class="qz-best">' + (best != null ? 'Your best here: <b>' + best + ' / 10</b>' : 'No score here yet') + '</div>';
    return h + '<div class="btns"><button class="btn block" data-act="qzGo">Start</button></div></div>';
  }
  function qzQHTML() {
    var q = QZ.qs[QZ.i], c = q.card, h = '<div class="stage-in book-view qz"><div class="bk-head"><button class="iconbtn back" data-act="qzClose" aria-label="Close">' + BACK_SVG + '</button><div class="grow"><div class="small muted">Question ' + (QZ.i + 1) + ' of ' + QZ.qs.length + ' · ' + QZ.score + ' right</div><h1>' + esc((QZ_MODES.filter(function (m) { return m[0] === QZ.mode; })[0] || [])[1] || '') + '</h1></div></div>';
    h += '<div class="qz-bar"><i style="width:' + (QZ.i / QZ.qs.length * 100) + '%"></i></div>';
    if (QZ.mode === 'pic') h += '<p class="center muted">Which ' + (c.kind === 'rune' ? 'rune' : 'card') + ' is this?</p>' + qzPicHTML(c);
    else if (QZ.mode === 'kw') h += '<p class="center muted">Which ' + (c.kind === 'rune' ? 'rune' : 'card') + ' ' + (c.kind ? 'means this' : 'has these keywords') + '?</p><div class="panel qz-prompt"><b>' + esc(c.keywords) + '</b></div>';
    else if (QZ.mode === 'mean') h += '<p class="center muted">Which ' + (c.kind === 'rune' ? 'rune' : 'card') + ' means this' + (c.kind === 'len' ? '' : ', upright') + '?</p><div class="panel qz-prompt">“' + esc(c.upright) + '”</div>';
    else h += '<p class="center muted">Is this <b>' + esc(c.name) + '</b> ' + (c.kind === 'rune' ? 'upright or merkstave (upside down)' : 'upright or reversed') + '?</p><div class="panel qz-prompt">“' + esc(q.rev ? c.reversed : c.upright) + '”</div>';
    h += '<div class="qz-opts' + (q.opts.length === 2 ? ' two' : '') + '">' + q.opts.map(function (o, k) {
      var cls = q.pick == null ? '' : (k === q.ans ? ' right' : (k === q.pick ? ' wrong' : ' dim'));
      return '<button class="qz-opt' + cls + '" data-act="qzPick" data-i="' + k + '"' + (q.pick != null ? ' disabled' : '') + '>' + esc(o) + '</button>';
    }).join('') + '</div>';
    if (q.pick != null) {
      h += '<div class="panel qz-why"><div class="small muted">' + (q.pick === q.ans ? 'Right.' : 'Not quite. It\u2019s ' + esc(q.opts[q.ans]) + '.') + '</div><b>' + esc(c.name) + '</b> · <span class="small">' + esc(c.keywords) + '</span>' +
        (QZ.mode === 'ur' ? '<div class="small" style="margin-top:6px">Upright: ' + esc(c.upright) + '<br>' + (c.kind === 'rune' ? 'Merkstave' : 'Reversed') + ': ' + esc(c.reversed) + '</div>' : '<div class="small" style="margin-top:6px">' + esc(c.upright) + '</div>') + '</div>';
      h += '<div class="btns"><button class="btn block" data-act="qzNext">' + (QZ.i + 1 < QZ.qs.length ? 'Next question' : 'See your score') + '</button></div>';
    }
    return h + '</div>';
  }
  function qzEndHTML() {
    var s = QZ.score, msg = s === 10 ? 'A perfect round.' : s >= 8 ? 'You know these well.' : s >= 5 ? 'Getting there.' : 'Every reader starts here.';
    var h = '<div class="stage-in book-view qz"><div class="bk-head"><button class="iconbtn back" data-act="qzClose" aria-label="Close">' + BACK_SVG + '</button><div class="grow"><div class="small muted">Card quizzes</div><h1>Your score</h1></div></div>';
    h += '<div class="qz-score"><b>' + s + '</b><span>/ 10</span></div><p class="center">' + msg + (QZ.newBest ? ' New best!' : '') + '</p>';
    var miss = QZ.qs.filter(function (q) { return q.pick !== q.ans; });
    if (miss.length) h += '<h2>Worth another look</h2><div class="panel reading-list">' + miss.map(function (q) { var k = q.card.kind; return '<div class="item"' + (k === 'rune' ? '' : ' role="button" ' + (k === 'len' ? 'data-act="lenInfo" data-n="' + q.card.n + '"' : 'data-act="libCard" data-id="' + q.card.id + '"')) + '><div class="grow"><div>' + esc(q.card.name) + '</div><div class="small muted">' + esc(q.card.keywords) + '</div></div><div class="chev">›</div></div>'; }).join('') + '</div>';
    return h + '<div class="btns"><button class="btn block" data-act="qzGo">Play again</button></div><div class="btns"><button class="btn ghost" data-act="qzMenu">Change quiz</button></div></div>';
  }
  function qzShow(html) { stage(html); var st = $('#stage'); if (st) st.scrollTop = 0; }

  /* ---------- flashcards: flip a card, say whether you knew it. Cards you miss come back a few cards later,
     and the app keeps a tally so you can practise just the ones that trip you up. ---------- */
  var FC = null;
  var FC_SETS = [['all', 'All 78 tarot'], ['major', 'Major Arcana'], ['wands', 'Wands'], ['cups', 'Cups'], ['swords', 'Swords'], ['pentacles', 'Pentacles'], ['len', 'Lenormand'], ['runes', 'Runes']];
  var FC_WAYS = [['mean', 'What does it mean?', 'See the card, recall its meaning'], ['card', 'Which card is it?', 'Read the meaning, recall the card']];
  function fcItems(set) {
    if (set === 'len') return (window.LenormandText || []).map(function (c) { return { key: 'l:' + c.n, kind: 'len', c: c, name: c.n + ' · ' + c.name, kw: (window.LenormandPlain && LenormandPlain.words[c.n] || [''])[0], up: lenText(c), prompt: lenQuizText(c) }; });
    if (set === 'runes') return (window.RuneText || []).map(function (r, i) { return { key: 'r:' + i, kind: 'rune', i: i, c: r, name: r.name, kw: r.gloss, up: r.up, rev: r.merk }; });
    return qzPool(set).map(function (c) { return { key: 't:' + c.id, kind: 'tarot', c: c, name: c.name, kw: c.keywords, up: c.upright, rev: c.reversed, astro: c.astro }; });
  }
  function fcStats() { return S.fcStats = S.fcStats || {}; }
  function fcMissed(set) { var st = fcStats(); return fcItems(set).filter(function (x) { var v = st[x.key]; return v && v[1] > 0; }); }
  function fcArt(x) {
    if (x.kind === 'len') return '<div class="fc-art len">' + Lenormand.card(x.c, lenStyle()) + '</div>';
    if (x.kind === 'rune') return '<div class="fc-art rune"><img src="' + Runes.stone(runeSet().id, x.i, true) + '" alt=""></div>';
    return '<div class="fc-art">' + TH.cardHTML(x.c, { faceUp: true }) + '</div>';
  }
  function fcHead(sub, title) { return '<div class="stage-in book-view qz fc"><div class="bk-head"><button class="iconbtn back" data-act="fcClose" aria-label="Close">' + BACK_SVG + '</button><div class="grow"><div class="small muted">' + sub + '</div><h1>' + title + '</h1></div></div>'; }
  function fcStartHTML() {
    var h = fcHead('Library', 'Flashcards');
    h += '<p class="muted">Tap a card to flip it, then say whether you knew it. Cards you miss come back a few cards later.</p>';
    h += '<h2>Practise</h2><div class="qz-grid">' + FC_WAYS.map(function (m) {
      var on = FC.way === m[0];
      return '<button class="qz-tile' + (on ? ' on' : '') + '" data-act="fcWay" data-id="' + m[0] + '" aria-pressed="' + on + '"><span class="qz-tt">' + m[1] + '</span><span class="qz-ts">' + m[2] + '</span>' + (on ? '<span class="qz-on" aria-hidden="true">✓</span>' : '') + '</button>';
    }).join('') + '</div>';
    h += '<h2>Which cards</h2><div class="qz-chips">' + FC_SETS.map(function (x) { return '<button class="chip' + (FC.set === x[0] ? ' on' : '') + '" data-act="fcSet" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var items = fcItems(FC.set), st = fcStats(), known = items.filter(function (x) { var v = st[x.key]; return v && v[2]; }).length, miss = fcMissed(FC.set).length;
    h += '<div class="qz-best">' + items.length + ' cards · ' + known + ' known last time' + (miss ? ' · ' + miss + ' you’ve missed before' : '') + '</div>';
    if (FC.set === 'all' || FC.set === 'major' || ['wands', 'cups', 'swords', 'pentacles'].indexOf(FC.set) >= 0) h += '<div class="toggle fc-tog"><div>Include reversed meanings<div class="small muted">Shown on the back of each card</div></div><div class="switch' + (FC.rev ? ' on' : '') + '" data-act="fcRev" role="switch" aria-checked="' + !!FC.rev + '"></div></div>';
    h += '<div class="btns"><button class="btn block" data-act="fcGo">Start with all ' + items.length + '</button></div>';
    if (miss) h += '<div class="btns"><button class="btn ghost block" data-act="fcGo" data-only="miss">Just the ' + miss + ' I’ve missed</button></div>';
    if (Object.keys(st).length) h += '<p class="center"><button class="linkbtn small" data-act="fcReset">Clear my flashcard history</button></p>';
    return h + '</div>';
  }
  function fcBackHTML(x) {
    var h = '<div class="fc-name">' + esc(x.name) + '</div>' + (x.kw ? '<div class="fc-kw">' + esc(x.kw) + '</div>' : '');
    if (x.kind === 'tarot' && x.astro) h += '<div class="small muted fc-astro">Astrology: ' + esc(x.astro) + '</div>';
    h += '<div class="fc-m"><span class="small muted">' + (x.kind === 'len' ? 'Meaning' : 'Upright') + '</span><p>' + esc(x.up) + '</p></div>';
    if (x.rev && (x.kind === 'rune' || FC.rev)) h += '<div class="fc-m"><span class="small muted">' + (x.kind === 'rune' ? 'Merkstave (upside down)' : 'Reversed') + '</span><p>' + esc(x.rev) + '</p></div>';
    return h;
  }
  function fcCardHTML() {
    var x = FC.q[0], total = FC.total, done = FC.done, h = fcHead(done + ' of ' + total + ' known' + (FC.again ? ' · ' + FC.again + ' to see again' : ''), FC.way === 'mean' ? 'What does it mean?' : 'Which card is it?');
    h += '<div class="qz-bar"><i style="width:' + (done / total * 100) + '%"></i></div>';
    h += '<div class="fc-card' + (FC.flipped ? ' flipped' : '') + '" data-act="fcFlip" role="button" aria-label="' + (FC.flipped ? 'Card back' : 'Tap to flip') + '">';
    if (!FC.flipped) {
      if (FC.way === 'mean') h += fcArt(x) + '<div class="fc-front-name">' + esc(x.name) + '</div>';
      else h += '<div class="fc-prompt">' + (x.kw ? '<div class="fc-kw big">' + esc(x.kw) + '</div>' : '') + '<p>“' + esc(x.prompt || x.up) + '”</p></div>';
      h += '<div class="fc-hint small muted">Tap to flip</div>';
    } else {
      if (FC.way === 'card') h += fcArt(x);
      h += '<div class="fc-back">' + fcBackHTML(x) + '</div>';
    }
    h += '</div>';
    if (FC.flipped) h += '<div class="fc-btns"><button class="btn ghost" data-act="fcAns" data-ok="0">Again</button><button class="btn" data-act="fcAns" data-ok="1">Got it</button></div>';
    else h += '<div class="fc-btns"><button class="btn block" data-act="fcFlip">Flip</button></div>';
    return h + '</div>';
  }
  function fcEndHTML() {
    var h = fcHead('Flashcards', 'Round done');
    h += '<div class="qz-score"><b>' + FC.first + '</b><span>/ ' + FC.total + '</span></div><p class="center">known on the first try</p>';
    var tough = FC.missedNow.filter(function (k, i, a) { return a.indexOf(k) === i; });
    if (tough.length) {
      var byKey = {}; fcItems(FC.set).forEach(function (x) { byKey[x.key] = x; });
      h += '<h2>Took another look</h2><div class="panel reading-list">' + tough.map(function (k) { var x = byKey[k]; return x ? '<div class="item"><div class="grow"><div>' + esc(x.name) + '</div><div class="small muted">' + esc(x.kw || '') + '</div></div></div>' : ''; }).join('') + '</div>';
    }
    return h + '<div class="btns"><button class="btn block" data-act="fcGo">Go again</button></div><div class="btns"><button class="btn ghost" data-act="fcMenu">Change cards</button></div></div>';
  }
  function fcShow(html) { qzShow(html); }

  /* ---------- a reading as a story: one card per screen, progress bars along the top. Swipe or tap the
     right side to go on, the left side to go back. The full list stays on the page underneath. ---------- */
  var ST = null;
  function storyOpen(slides) {
    if (!slides || !slides.length) return;
    ST = { s: slides, i: 0 }; stage('<div class="story" id="story" data-act="storyTap">' + storyInner() + '</div>'); haptic('pick');
    var el = $('#story'), x0 = null, y0 = null;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { ST.swiped = Date.now(); storyGo(dx < 0 ? 1 : -1); }
    }, { passive: true });
  }
  function storyInner() {
    var sl = ST.s[ST.i], n = ST.s.length;
    return '<div class="st-top"><div class="st-bars">' + ST.s.map(function (x, k) { return '<i class="' + (k < ST.i ? 'done' : k === ST.i ? 'now' : '') + '"></i>'; }).join('') + '</div>' +
      '<button class="st-close" data-act="storyClose" aria-label="Close">✕</button></div>' +
      '<div class="st-slide fade-in" aria-live="polite">' +
      (sl.kicker ? '<div class="st-kicker">' + esc(sl.kicker) + '</div>' : '') +
      (sl.art ? '<div class="st-art' + (sl.artCls ? ' ' + sl.artCls : '') + '">' + sl.art + '</div>' : '') +
      (sl.title ? '<h1 class="st-title">' + esc(sl.title.replace(/ \((reversed|upright)\)$/i, '')) + '</h1>' + (/ \(reversed\)$/i.test(sl.title) ? '<div class="st-tag">Reversed</div>' : '') : '') +
      (sl.sub ? '<div class="st-sub accent">' + esc(sl.sub) + '</div>' : '') +
      (sl.body ? '<div class="st-body">' + sl.body + '</div>' : '') + '</div>' +
      '<div class="st-nav">' + (ST.i > 0 ? '<button class="btn ghost sm" data-act="storyPrev">‹ Back</button>' : '<span></span>') +
      '<span class="small muted">' + (ST.i + 1) + ' / ' + n + '</span>' +
      (ST.i < n - 1 ? '<button class="btn sm" data-act="storyNext">Next ›</button>' : '<button class="btn sm" data-act="storyClose">Done</button>') + '</div>';
  }
  function storyGo(d) {
    if (!ST) return; var i = ST.i + d; if (i < 0 || i >= ST.s.length) return;
    ST.i = i; var el = $('#story'); if (el) { el.innerHTML = storyInner(); el.scrollTop = 0; } haptic('tick');
  }
  function storyEnd(extra) {
    return (extra || '') + '<p class="small muted center" style="margin-top:14px">The whole reading is on the page, with the journal and sharing.</p>';
  }
  function tarotStory() {
    var sp = spreadById(R.spreadId), tp = topicById(R.topic), A0 = R.ask && R.ask.spread === sp.id ? R.ask : null, slides = [];
    var intro = (A0 ? '<p>You came in ' + esc(A0.moodText) + ', thinking about ' + esc(A0.areaText) + '.</p>' : '') +
      '<p class="muted">' + R.draw.length + ' card' + (R.draw.length > 1 ? 's' : '') + '. Take them one at a time.</p>';
    slides.push({ kicker: sp.name, title: R.question ? '“' + R.question + '”' : (tp ? tp.name : R.topic === 'own' && R.topicOwn ? R.topicOwn : 'Your reading'), body: intro, art: miniLayout(sp, 90), artCls: 'st-layout' });
    if (sp.yesNo) slides.push({ kicker: 'The answer', title: R.draw[0].reversed ? 'Leans no' : 'Leans yes', body: '<p class="muted">' + esc(R.draw[0].card.name) + (R.draw[0].reversed ? ' landed reversed.' : ' landed upright.') + '</p>' });
    R.draw.forEach(function (d, i) {
      var c = d.card, AC = window.AtlasCards && AtlasCards[c.id];
      slides.push({ kicker: (i + 1) + ' · ' + d.position.label + (d.position.hint ? ' — ' + d.position.hint : ''),
        art: TH.cardHTML(c, { theme: themeOf(d), faceUp: true, reversed: d.reversed }), artCls: 'st-card',
        title: c.name + (d.reversed ? ' (reversed)' : ''), sub: c.keywords,
        body: '<p>' + esc(d.reversed ? c.reversed : c.upright) + '</p>' + (AC && AC.spread ? '<p class="small muted"><b>In a spread.</b> ' + esc(AC.spread) + '</p>' : '') });
    });
    if (R.draw.length > 1) slides.push({ kicker: 'Putting it together', body: storyEnd(readingTogether(sp)) });
    return slides;
  }
  function runeStory() {
    var sp = runeSpread(), slides = [{ kicker: sp.name, title: RR.q ? '“' + RR.q + '”' : 'Your runes', body: '<p class="muted">' + esc(sp.blurb) + '</p>' }];
    var list = RR.draw.map(function (d, k) { return { d: d, k: k }; }).filter(function (x) { return x.d.face !== false; });
    if (sp.cast) list.sort(function (a, b) { return a.d.dist - b.d.dist; });
    list.forEach(function (x) {
      var t = runeText(x.d.i), where = sp.cast ? (x.d.dist < .22 ? 'Near the center' : x.d.dist < .36 ? 'Middle ground' : 'At the edge') : sp.positions[x.k].label + ' — ' + sp.positions[x.k].hint;
      slides.push({ kicker: where, art: stoneImg(x.d, 'big'), artCls: 'st-stone', title: t.name + (x.d.merk ? ' (merkstave)' : ''), sub: t.gloss, body: '<p>' + esc(x.d.merk ? t.merk : t.up) + '</p>' });
    });
    slides.push({ kicker: window.RunesPlain ? RunesPlain.t.title : 'Putting it together', body: storyEnd('<div class="len-plain">' + runePlainHTML(sp, RR.draw) + '</div>') });
    return slides;
  }
  function lenStory() {
    var sp = lenSpread(), cards = LR.draw.map(lenCard), slides = [{ kicker: sp.name, title: LR.q ? '“' + LR.q + '”' : 'Your cards', body: '<p class="muted">' + esc(sp.blurb) + '</p>' }];
    var one = function (c, kick, extra) { return { kicker: kick, art: Lenormand.card(c, lenStyle()), artCls: 'st-len', title: c.n + ' · ' + c.name, sub: 'Playing card ' + c.inset, body: '<p>' + esc(lenText(c)) + '</p>' + (extra || '') }; };
    if (sp.gt) {
      var qi = LR.draw.indexOf(lenQ()), near = lenNear(qi);
      slides.push(one(cards[qi], 'Your card · in the house of the ' + lenCard(qi + 1).name, '<p class="small muted">That house is about ' + esc(lenShort(lenCard(qi + 1))).toLowerCase() + '.</p>'));
      near.forEach(function (k) { slides.push(one(cards[k], 'Touching your card · house of the ' + lenCard(k + 1).name)); });
    } else cards.forEach(function (c, k) { slides.push(one(c, (k + 1) + ' of ' + cards.length + ((sp.id === 'line5' && k === 2) || (sp.id === 'box9' && k === 4) ? ' · the heart of it' : ''))); });
    slides.push({ kicker: window.LenormandPlain ? LenormandPlain.t.title : 'Putting it together', body: storyEnd('<div class="len-plain">' + lenPlainHTML(sp, LR.draw, sp.gt ? LR.draw.indexOf(lenQ()) : -1) + '</div>') });
    return slides;
  }
  /* ---------- Read it to me: the phone's own voice (Android) or the browser's (website), offline ---------- */
  var SPK = { on: false };
  var SPK_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var SPK_STOP = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
  function speakOK() { return !!(window.ArcanaSpeak || window.speechSynthesis); }
  function speakRate() { return S.speakRate || 1; }
  function speakBtn(scope) {
    if (!speakOK()) return '';
    return '<button class="btn ghost block speak-btn' + (SPK.on ? ' on' : '') + '" data-act="speak" data-scope="' + scope + '">' + (SPK.on ? SPK_STOP + ' Stop reading' : SPK_ICON + ' Read it to me') + '</button>';
  }
  function speakSync() { document.querySelectorAll('.speak-btn').forEach(function (b) { b.classList.toggle('on', SPK.on); b.innerHTML = SPK.on ? SPK_STOP + ' Stop reading' : SPK_ICON + ' Read it to me'; }); }
  // sentences joined into pieces of a safe length for the speech engine
  function speakParts(text) {
    var out = [], cur = '';
    (text.replace(/\s+/g, ' ').trim().match(/[^.!?…]+[.!?…]*["”’)]*\s*/g) || []).forEach(function (sn) {
      if ((cur + sn).length > 380 && cur) { out.push(cur.trim()); cur = ''; }
      cur += sn;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  // what to read: a book page's title and text, or a reading from its "Read it to me" button down
  // an element's words as they'd be read: buttons and fields left out, a pause after each heading, line and paragraph
  // (and the written case, not the CSS capitals: "In plain words", not "IN PLAIN WORDS")
  function speakOf(el) {
    var c = el.cloneNode(true);
    c.querySelectorAll('button, input, select, textarea, .btns, .chips, svg, img').forEach(function (x) { x.remove(); });
    // a folded section is read by its title only, the way it looks on screen
    c.querySelectorAll('details:not([open])').forEach(function (d) { [].slice.call(d.children).forEach(function (x) { if (x.tagName !== 'SUMMARY') x.remove(); }); });
    c.querySelectorAll('p, h1, h2, h3, h4, li, div, br, td, summary').forEach(function (x) { x.appendChild(document.createTextNode('. ')); });
    if (/^(P|H[1-4]|LI|DIV)$/.test(c.tagName)) c.appendChild(document.createTextNode('. '));
    return c.textContent.replace(/[›‹→·]/g, ', ');
  }
  function speakText(btn) {
    var bits = [];
    if (btn.getAttribute('data-scope') === 'book') {
      var v = btn.closest('.book-view') || document;
      var t = v.querySelector('.rd-title'), a = v.querySelector('.bk-text');
      if (t) bits.push(speakOf(t)); if (a) bits.push(speakOf(a));
    } else {
      for (var el = btn.nextElementSibling; el; el = el.nextElementSibling) {
        if (el.querySelector('textarea, input') || el.matches('textarea, input')) { if (bits.length && /^H[1-4]$/.test(el.previousElementSibling && el.previousElementSibling.tagName)) bits.pop(); break; }   // the journal box: the reading is over
        if (el.matches('.btns, button, .t3d-wrap, #t3d-host, select, .chips, .link-row, .speak-btn')) continue;
        var tx = speakOf(el).trim(); if (tx) bits.push(tx);
      }
    }
    return bits.join(' ').replace(/(\s*[.,]\s*){2,}/g, function (m) { return /\./.test(m) ? '. ' : ', '; }).replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim();
  }
  function speakStart(text) {
    var parts = speakParts(text); if (!parts.length) return;
    SPK.on = true; speakSync();
    if (window.ArcanaSpeak) { try { ArcanaSpeak.speak(JSON.stringify(parts), speakRate()); return; } catch (e) {} }
    var ss = window.speechSynthesis; ss.cancel();
    parts.forEach(function (p, i) {
      var u = new SpeechSynthesisUtterance(p); u.rate = speakRate();
      if (i === parts.length - 1) { u.onend = function () { window.ArcanaSpeakEvent('done'); }; }
      u.onerror = function () { window.ArcanaSpeakEvent('done'); };
      ss.speak(u);
    });
  }
  function speakStop() {
    if (!SPK.on) return; SPK.on = false; speakSync();
    try { if (window.ArcanaSpeak) ArcanaSpeak.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }
  window.ArcanaSpeakEvent = function (w) {
    SPK.on = false; speakSync();
    if (w === 'fail') appToast('Your phone’s voice isn’t set up. Look for “Text-to-speech” in your phone’s settings.');
  };
  // leaving the page (no "Read it to me" button left on screen) stops the voice
  new MutationObserver(function () { if (SPK.on && !document.querySelector('.speak-btn')) speakStop(); }).observe(document.body, { childList: true, subtree: true });

  function storyBtn(act, what) { return '<button class="btn block story-btn" data-act="' + act + '">Read it ' + (what || 'card') + ' by ' + (what || 'card') + '</button>' + speakBtn('reading'); }

  /* ---------- guided ask: what it's about, what's going on, how it feels. Alteria picks the spread and words
     the question. Nothing here leaves the phone. ---------- */
  var ASK_AREAS = [
    { id: 'love', name: 'Love', text: 'love', ask: 'What do I need to know about love right now?' },
    { id: 'work', name: 'Work', text: 'work', ask: 'What do I need to know about my work right now?' },
    { id: 'money', name: 'Money', text: 'money', ask: 'What do I need to know about my money right now?' },
    { id: 'choice', name: 'A choice', text: 'a choice in front of you', ask: 'What should I weigh in this choice?' },
    { id: 'people', name: 'Family & friends', text: 'the people around you', ask: 'What do I need to know about the people around me?' },
    { id: 'self', name: 'Myself', text: 'yourself', ask: 'What do I need to know about myself right now?' }
  ];
  var ASK_MOODS = [
    { id: 'flame', name: 'The Flame', feel: 'Fired up, restless', text: 'fired up',
      art: '<path d="M50 86c-16 0-24-11-24-23 0-14 12-20 14-34 8 6 12 14 12 22 4-4 6-10 6-16 10 8 16 18 16 28 0 12-8 23-24 23z"/><path d="M50 86c-7 0-11-5-11-11 0-7 6-10 8-17 5 4 7 9 7 13 2-2 3-4 3-7 4 4 6 8 6 11 0 6-5 11-13 11z"/>' },
    { id: 'fog', name: 'The Fog', feel: 'Unclear, unsure', text: 'unsure',
      art: '<circle cx="64" cy="30" r="10"/><path d="M14 48c8-5 14 5 22 0s14 5 22 0 14 5 22 0M20 62c8-5 14 5 22 0s14 5 22 0 14 5 18 2M14 76c8-5 14 5 22 0s14 5 22 0 14 5 22 0"/>' },
    { id: 'knot', name: 'The Knot', feel: 'Stuck, tangled', text: 'stuck',
      art: '<path d="M22 60c0-20 34-30 34-8s-30 20-14 30 30-14 22-28S30 34 44 26s34 4 34 26"/><path d="M14 60h8M78 52h8"/>' },
    { id: 'weight', name: 'The Weight', feel: 'Heavy, tired', text: 'weighed down',
      art: '<path d="M50 12v20"/><path d="M34 40h32l8 40H26z"/><path d="M42 40c0-5 3-8 8-8s8 3 8 8"/><path d="M14 88h72"/>' },
    { id: 'tide', name: 'The Tide', feel: 'Hopeful, open', text: 'hopeful',
      art: '<path d="M30 58a20 20 0 0 1 40 0"/><path d="M50 26v-8M30 34l-5-5M70 34l5-5M20 50h-6M80 50h6"/><path d="M12 68c8-6 14 6 22 0s14 6 22 0 14 6 22 0 8 2 10 0M18 80c8-6 14 6 22 0s14 6 22 0 14 6 20 0"/>' },
    { id: 'cross', name: 'The Crossroads', feel: 'Torn, pulled two ways', text: 'torn',
      art: '<path d="M50 90V56M50 56L24 28M50 56l26-28"/><path d="M16 30l8-2 2 8M84 30l-8-2-2 8"/><circle cx="50" cy="56" r="3"/>' }
  ];
  // which spread suits what it's about and how it feels
  var ASK_PICK = {
    love: { _: 'love', flame: 'new-love', fog: 'love', knot: 'obstacle', weight: 'heal', tide: 'new-love', cross: 'stay-go' },
    work: { _: 'career', flame: 'project', fog: 'sao', knot: 'obstacle', weight: 'sao', tide: 'career', cross: 'two-paths' },
    money: { _: 'money', flame: 'project', fog: 'sao', knot: 'obstacle', weight: 'money', tide: 'money', cross: 'two-paths' },
    choice: { _: 'two-paths', flame: 'do-dont', fog: 'do-dont', knot: 'stay-go', weight: 'sao', tide: 'two-paths', cross: 'two-paths' },
    people: { _: 'friends', flame: 'friends', fog: 'friends', knot: 'obstacle', weight: 'friends', tide: 'friends', cross: 'do-dont' },
    self: { _: 'mbs', flame: 'focus', fog: 'mbs', knot: 'obstacle', weight: 'self-love', tide: 'self-love', cross: 'do-dont' }
  };
  var AK = null;
  function askArt(svgInner, size) { return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svgInner + '</svg>'; }
  function askHTML() {
    var steps = 3, h = '<div class="story ask"><div class="ask-sky" aria-hidden="true"></div><div class="st-bars">' + [0, 1, 2].map(function (k) { return '<i class="' + (k < AK.step ? 'done' : k === AK.step ? 'now' : '') + '"></i>'; }).join('') + '</div>' +
      '<button class="st-close" data-act="askClose" aria-label="Close">✕</button><div class="st-slide fade-in ask-slide">';
    if (AK.step === 0) {
      h += askHead(1, 'What’s this about?', 'Pick the closest one.') + '<div class="ask-grid">' + ASK_AREAS.map(function (a) {
        return '<button class="ask-tile' + (AK.area === a.id ? ' on' : '') + '" data-act="askArea" data-id="' + a.id + '">' + (TOPIC_ICON[a.id] ? topicIcon(a.id, 34) : askArt(a.id === 'people' ? '<circle cx="36" cy="34" r="10"/><circle cx="66" cy="38" r="8"/><path d="M18 80c0-14 8-24 18-24s18 10 18 24M52 80c0-12 6-20 14-20s14 8 14 20"/>' : '<circle cx="50" cy="34" r="12"/><path d="M26 84c0-16 10-28 24-28s24 12 24 28"/><path d="M50 10v6M30 18l4 4M70 18l-4 4"/>', 34)) + '<span>' + esc(a.name) + '</span></button>';
      }).join('') + '</div>';
    } else if (AK.step === 1) {
      h += askHead(2, 'What’s going on?', 'A sentence or two, if you like. It never leaves your phone.') +
        '<textarea id="askText" rows="4" placeholder="' + esc(askArea().ask) + '">' + esc(AK.text || '') + '</textarea>' +
        '<div class="btns"><button class="btn block" data-act="askNext">Next</button></div><button class="ask-skip" data-act="askNext">Skip</button>';
    } else {
      h += askHead(3, 'How does it feel?', 'Pick the card that fits.') + '<div class="mood-row">' + ASK_MOODS.map(function (m) {
        return '<button class="mood-card' + (AK.mood === m.id ? ' on' : '') + '" data-act="askMood" data-id="' + m.id + '"><i class="mc-frame"></i><div class="mood-art">' + askArt(m.art, 58) + '</div><b>' + esc(m.name) + '</b><span>' + esc(m.feel) + '</span></button>';
      }).join('') + '</div><div class="btns"><button class="btn block" data-act="askGo"' + (AK.mood ? '' : ' disabled') + '>Ask the cards</button></div>';
    }
    h += '</div>' + (AK.step > 0 ? '<div class="st-nav"><button class="btn ghost sm" data-act="askBack">‹ Back</button><span></span><span></span></div>' : '') + '</div>';
    return h;
  }
  function askHead(n, title, sub) {
    return '<div class="st-kicker">Step ' + n + ' of 3</div><h1 class="st-title">' + esc(title) + '</h1>' +
      '<div class="ask-orn" aria-hidden="true"><i></i><b></b><i></i></div><p class="muted ask-sub">' + esc(sub) + '</p>';
  }
  function askArea() { return ASK_AREAS.filter(function (a) { return a.id === AK.area; })[0] || ASK_AREAS[0]; }
  function askMood() { return ASK_MOODS.filter(function (m) { return m.id === AK.mood; })[0]; }
  function askShow() { var st = $('#stage'); if (st) { st.innerHTML = askHTML(); st.scrollTop = 0; } else stage(askHTML()); }

  /* ---------- topics: people think in questions, not spread names. Each tile opens the spread made for it ---------- */
  var TOPIC_ICON = {
    love: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    work: '<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16"/>',
    money: '<circle cx="12" cy="12" r="8"/><path d="M14.5 9.2c-.6-.8-1.5-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.4-2.6-1.2M12 6.5v11"/>',
    yesno: '<path d="M12 4v16M6 8h12M6 8l-3 6a3 3 0 0 0 6 0zM18 8l-3 6a3 3 0 0 0 6 0z"/>',
    choice: '<path d="M12 21v-7M12 14l-6-6M12 14l6-6M6 8V4M6 4L4 6M6 4l2 2M18 8V4M18 4l-2 2M18 4l2 2"/>',
    stuck: '<path d="M8 8a4 4 0 1 1 4 4 4 4 0 1 0 4 4"/><circle cx="8" cy="8" r="1.3"/><circle cx="16" cy="16" r="1.3"/>'
  };
  var TOPICS = [
    { id: 'love', name: 'Love', spread: 'love', ask: 'What do I need to know about this relationship?' },
    { id: 'work', name: 'Work', spread: 'career', ask: 'Where is my work heading?' },
    { id: 'money', name: 'Money', spread: 'money', ask: 'How can I steady my money?' },
    { id: 'yesno', name: 'Yes or no', spread: 'yesno', ask: 'Ask something with a yes-or-no answer' },
    { id: 'choice', name: 'A choice', spread: 'two-paths', ask: 'Which way should I go?' },
    { id: 'stuck', name: 'Feeling stuck', spread: 'obstacle', ask: 'What is keeping me stuck?' }
  ];
  function topicById(id) { return TOPICS.filter(function (t) { return t.id === id; })[0]; }
  function topicIcon(id, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TOPIC_ICON[id] || '') + '</svg>'; }
  function topicSelHTML() {
    var cur = topicById(R.topic), on = R.topic === 'own' && R.topicOwn ? 'own' : cur && cur.spread === R.spreadId ? cur.id : '';
    return '<div class="topic-row"><label for="topicSel">About</label><select id="topicSel"><option value="">Anything</option>' +
      TOPICS.map(function (t) { return '<option value="' + t.id + '"' + (on === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') +
      (R.topicOwn ? '<option value="own"' + (on === 'own' ? ' selected' : '') + '>' + esc(R.topicOwn) + '</option>' : '') +
      '<option value="edit">' + (R.topicOwn ? 'Type something else…' : 'Type your own…') + '</option></select></div>';
  }
  function askEntryHTML() { return '<button class="ask-entry" data-act="askStart">Not sure what to ask? Let Alteria guide you ›</button>'; }
  function topicTiles() { return topicSelHTML() + askEntryHTML(); }

  /* ---------- the week around today ---------- */
  function dayAt(base, off) { var d = new Date(base); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off); return d; }
  function weekStrip(now) {
    var h = '<div class="week-strip" role="list">';
    for (var k = -3; k <= 3; k++) {
      var d = dayAt(now, k), ph = A.moonPhase(d);
      h += '<button role="listitem" class="wk-day' + (k === 0 ? ' on' : '') + '" ' + (k === 0 ? '' : 'data-act="weekDay" data-t="' + d.getTime() + '"') + ' aria-label="' + esc(longDate(d)) + '">' +
        '<span class="wk-d">' + esc(d.toLocaleDateString(undefined, { weekday: 'short' })) + '</span><span class="wk-n">' + d.getDate() + '</span>' + moonSVG(ph.elongation, 14) + '</button>';
    }
    return h + '</div>';
  }
  // the next new and full moon, found by stepping forward until the Moon crosses 0° or 180° from the Sun
  var moonNextCache = {};
  function nextMoons(now) {
    var key = dateKey(now); if (moonNextCache[key]) return moonNextCache[key];
    var out = {}, t = now.getTime(), prev = A.moonPhase(now).elongation, step = 3 * 3600 * 1000;
    for (var i = 1; i < 300 && !(out.full && out['new']); i++) {
      var d = new Date(t + i * step), e = A.moonPhase(d).elongation;
      if (!out.full && prev < 180 && e >= 180) out.full = d;
      if (!out['new'] && e < prev - 180) out['new'] = d;
      prev = e;
    }
    return (moonNextCache[key] = out);
  }
  function nextMoonsHTML(now) {
    var n = nextMoons(now), f = function (d) { return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
    var list = [];
    if (n.full) list.push([n.full, 'Full Moon ' + f(n.full)]); if (n['new']) list.push([n['new'], 'New Moon ' + f(n['new'])]);
    list.sort(function (a, b) { return a[0] - b[0]; });
    return list.length ? '<div class="small muted">Next: ' + list.map(function (x) { return x[1]; }).join(' · ') + '</div>' : '';
  }
  // a look at another day: its moon, its horoscope and numbers, and (for days gone by) the card it gave
  function dayPeek(d) {
    var ph = A.moonPhase(d), moon = body(A.positions(d), 'Moon'), past = dateKey(d) < dateKey(new Date());
    var h = '<h1 class="center">' + esc(longDate(d)) + '</h1>';
    h += '<div class="panel row deco">' + moonSVG(ph.elongation, 40) + '<div class="grow"><h3>' + ph.name + '</h3><div class="small muted">' + Math.round(ph.illumination * 100) + '% lit · Moon in ' + moon.sign + '</div></div></div>';
    if (shown('tarot')) {
      if (past) { var dc = T.dailyCard(dateKey(d), S.profile.name, S.reversals); h += '<h2>That day’s card</h2><div class="panel row"><div style="width:56px;flex:none">' + TH.cardHTML(dc.card, { faceUp: true, reversed: dc.reversed }) + '</div><div class="grow"><b>' + esc(dc.card.name) + (dc.reversed ? ' (reversed)' : '') + '</b><div class="small">' + esc(dc.reversed ? dc.card.reversed : dc.card.upright) + '</div></div></div>'; }
      else h += '<p class="small muted center">That day’s card turns up on the morning itself.</p>';
    }
    if (shown('stars') && S.system !== 'vedic') {
      var si = mySign(); if (si == null) si = S.horoSign == null ? signIdx(body(A.positions(d), 'Sun').sign) : S.horoSign;
      var hz = window.Horoscope.forSign(si, d);
      h += '<h2>' + AstroIcon(hz.sign.glyph) + ' ' + hz.sign.name + '</h2><div class="panel deco horo">' + horoRows(hz, false) + '</div>';
    }
    if (shown('numbers')) {
      var n = hasBirth() ? N.personalDay(S.profile.birthDate, d) : N.universalDay(d);
      h += '<div class="panel row deco"><div class="big-num">' + n + '</div><div class="grow"><h3>' + (hasBirth() ? 'Personal' : 'Universal') + ' Day ' + n + '</h3><div class="small">' + esc(NT.personalDay[n]) + '</div></div></div>';
    }
    openSheet(h + '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>');
  }
  // one line to carry from the card of the day
  function todayLineHTML(dc) {
    var L = window.CardLines && CardLines[dc.card.id]; if (!L) return '';
    return '<div class="today-line fade-in" data-act="copyLine" role="button"><div class="small muted">Today’s line</div><p>' + esc(L[dc.reversed ? 1 : 0]) + '</p></div>';
  }
  function dailyInfo(dc, flipped) {
    if (!flipped) return '<p class="muted small">Tap the card to reveal</p>';
    return '<h3 class="fade-in">' + esc(dc.card.name) + (dc.reversed ? ' <span class="small muted">(reversed)</span>' : '') + '</h3>' +
      '<p class="small accent fade-in">' + esc(dc.card.keywords) + '</p><p class="fade-in">' + esc(dc.reversed ? dc.card.reversed : dc.card.upright) + '</p>' +
      '<p class="daily-more"><button class="btn ghost" data-act="dailyMore">More about this card</button></p>' +
      todayLineHTML(dc) + (function (b) { return b ? '<details class="panel fold-today"><summary>How today fits together</summary>' + b.replace(/^<div[^>]*><div class="small accent"[^>]*>How today fits together<\/div>/, '<div>') + '</details>' : ''; })(todayBridge(dc));
  }

  function spreadById(id) { return window.Spreads.filter(function (s) { return s.id === id; })[0] || window.Spreads[0]; }
  function groupName(cat) { var g = (window.SpreadGroups || []).filter(function (x) { return x[0] === cat; })[0]; return g ? g[1] : ''; }

  // a small drawing of a spread's layout; numbered shows each position's order
  function miniLayout(sp, w, numbered) {
    var maxX = 0, maxY = 0;
    sp.positions.forEach(function (p) { maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); });
    var cw = 10, ch = 15, gx = 2.2, gy = 4, W = maxX * (cw + gx) + cw, H = maxY * (ch + gy) + ch;
    var s = '<svg class="mini-layout" viewBox="-1 -1 ' + (W + 2) + ' ' + (H + 2) + '" width="' + w + '" aria-hidden="true">';
    sp.positions.forEach(function (p, i) {
      var x = p.x * (cw + gx), y = p.y * (ch + gy);
      s += '<g' + (p.cross ? ' transform="rotate(90 ' + (x + cw / 2) + ' ' + (y + ch / 2) + ')"' : '') + '><rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" rx="1.4" fill="' + (p.cross ? 'var(--surface)' : 'none') + '" stroke="var(--accent)" stroke-width="0.8"/></g>';
      if (numbered && !p.cross) s += '<text x="' + (x + cw / 2) + '" y="' + (y + ch / 2 + 2.6) + '" text-anchor="middle" font-size="7" fill="var(--text)">' + (i + 1) + '</text>';
    });
    return s + '</svg>';
  }

  /* ---------- Read: tarot, runes or Lenormand ---------- */
  var CRYS_ON = !!(window.Crystals && Crystals.LIST.length) && !(window.ARCHIVE && (ARCHIVE.hideSections || []).indexOf('crystals') >= 0);
  var SYSTEMS = [['tarot', 'Tarot'], ['runes', 'Runes']].concat(CRYS_ON ? [['crystals', 'Crystals']] : [], window.LenormandText ? [['lenormand', 'Lenormand']] : [], window.DreamText ? [['dreams', 'Dreams']] : []);
  var SYS_NOTE = { tarot: '78 cards', runes: 'Elder Futhark stones', crystals: 'Crystal cards', lenormand: '36 cards', dreams: 'Journal & symbols' };
  // a dropdown rather than a row of tabs: easier to see everything once there are more than three
  function sysSeg() {
    var list = readSystems(); if (list.length < 2) return '';
    return '<div class="sys-pick"><label for="sysSel">Reading with</label><select id="sysSel">' + list.map(function (x) {
      return '<option value="' + x[0] + '"' + ((S.sys || 'tarot') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>';
    }).join('') + '</select></div>';
  }

  /* ---------- runes ---------- */
  var RUNE_SPREADS = [
    { id: 'one', name: 'Single Rune', blurb: 'One rune for the day or a simple question.', positions: [{ label: 'Your rune', hint: 'The message', x: 0, y: 0 }] },
    { id: 'norns', name: 'The Three Norns', blurb: 'What has been, what is, what is becoming.', positions: [
      { label: 'Urd', hint: 'What has been', x: 0, y: 0 }, { label: 'Verdandi', hint: 'What is', x: 1, y: 0 }, { label: 'Skuld', hint: 'What is becoming', x: 2, y: 0 }] },
    { id: 'cross', name: 'Five-Rune Cross', blurb: 'The heart of a matter, from every side.', positions: [
      { label: 'Center', hint: 'The heart of the matter', x: 1, y: 1 }, { label: 'Left', hint: 'What led here', x: 0, y: 1 }, { label: 'Right', hint: 'Where it can go', x: 2, y: 1 },
      { label: 'Above', hint: 'Guidance', x: 1, y: 0 }, { label: 'Below', hint: 'What lies hidden', x: 1, y: 2 }] },
    { id: 'cast', name: 'Casting Nine', blurb: 'Nine runes cast on the cloth. Read the ones that land face up.', cast: 9, positions: [] }
  ];
  var RR = { spread: 'norns', draw: null, q: '', fan: null, picked: [] };
  // a rune stone for the table: the stone picture, turned upside down when it fell merkstave
  function runeFace(set, d) {
    var k = 'r|' + set + '|' + d.i + '|' + (d.merk ? 1 : 0);
    return sysFaceCache[k] || (sysFaceCache[k] = loadImg(Runes.stone(set, d.i)).then(function (im) {
      if (!im) return null; var c = canvasOf(im.width, im.height), x = c.getContext('2d');
      if (d.merk) { x.translate(im.width, im.height); x.rotate(Math.PI); }
      x.drawImage(im, 0, 0); return c;
    }));
  }
  function runeCfg() {
    var sp = runeSpread(), set = runeSet().id, all = []; for (var i = 0; i < 24; i++) all.push(i);
    var n = sp.cast || sp.positions.length;
    // a cast is decided before the stones are stirred, so the table can lay out where each one lands
    var plan = sp.cast ? (RR.draw || RR.castPlan || (RR.castPlan = drawRunes())) : null;
    return { sys: 'runes', noun: 'stone', look: set, n: n, deckN: 24, cardW: .05, cardH: .06, stones: true, dealAll: !!sp.cast, dealtOpen: !!sp.cast,
      layout: sp.cast ? plan.map(function (d) { return { x: d.x * 5, y: d.y * 3.4, label: '' }; })
        : sp.positions.map(function (p) { return { x: p.x, y: p.y, label: p.label }; }),
      labels: sp.cast ? [] : sp.positions.map(function (p) { return p.label; }),
      items: function () { return all; },
      // a cast throws the stones where they fall (and some land face down); a spread lays out the ones you chose
      make: function (ids) { if (sp.cast) { RR.castPlan = null; return plan; } return ids.map(function (idx) { return { i: idx, merk: !!S.reversals && Runes.canFlip(idx) && T.random() < .5, rot: 0 }; }); },
      up: function (i) { var d = RR.draw[i]; return d.face !== false && !!RR.revealed[i]; },
      back: function () { return imgCanvas(Runes.stone(set, -1), 400, 480); },
      face: function (i) { return runeFace(set, RR.draw[i]); },
      open: function (i) { actions.runeInfo({ getAttribute: function () { return String(i); } }); },
      mount: function () { sysMount(RR, runeCfg()); } };
  }
  function runeSpread() { var id = S.runeSpread || 'norns'; return RUNE_SPREADS.filter(function (x) { return x.id === id; })[0] || RUNE_SPREADS[1]; }
  function runeSet() { return Runes.setById(S.runeSet || 'river'); }
  function runeText(i) { return (window.RuneText || [])[i] || { name: Runes.NAMES[i], gloss: '', up: '', merk: null }; }
  function stoneImg(d, cls) {
    var src = Runes.stone(runeSet().id, d.face === false ? -1 : d.i, cls === 'mini');
    return '<img class="rune-stone' + (cls ? ' ' + cls : '') + (d.merk ? ' merk' : '') + (d.face === false ? ' down' : '') + '" src="' + src + '" alt="' + (d.face === false ? 'A rune face down' : esc(runeText(d.i).name) + (d.merk ? ', merkstave' : '')) + '" style="' + (d.rot ? '--r:' + d.rot + 'deg;' : '') + '">';
  }
  /* ---------- Runes in plain words: one possible reading of the whole draw ---------- */
  function runePlainHTML(sp, draw) {
    var RP = window.RunesPlain; if (!RP) return '';
    var T = RP.t, fill = function (tpl, o) { return tpl.replace(/\{(\w)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
    var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    var list = function (a) { return a.length < 2 ? a.join('') : a.length === 2 ? a[0] + ' ' + T.and + ' ' + a[1] : a.slice(0, -1).join('; ') + '; ' + T.and + ' ' + a[a.length - 1]; };
    var W = function (d) { var w = RP.words[d.i]; return d.merk && w[1] ? w[1] : w[0]; };
    var lean = function (d) { var w = RP.words[d.i]; return d.merk && w[1] ? -1 : w[2]; };
    var named = function (d) { return runeText(d.i).name + (d.merk ? ' ' + T.merkNote : '') + ' (' + W(d) + ')'; };
    var p = function (x) { return '<p>' + esc(x) + '</p>'; }, h3 = function (x) { return '<h3>' + esc(x) + '</h3>'; };
    var up = draw.filter(function (d) { return d.face !== false; }), out = h3(T.shortVersion), endD = null;
    if (sp.id === 'one') { var d0 = draw[0]; out += p(fill(T.one, { a: runeText(d0.i).name + (d0.merk ? ' ' + T.merkNote : ''), b: W(d0) })) + p(lean(d0) > 0 ? T.oneGood : lean(d0) < 0 ? T.oneHard : T.oneMixed); }
    else if (sp.id === 'norns') {
      out += p(fill(T.nornsPast, { a: named(draw[0]) })) + p(fill(T.nornsNow, { a: named(draw[1]) })) + p(fill(T.nornsNext, { a: named(draw[2]) }));
      out += p(fill(T.nornsTogether, { a: W(draw[0]), b: W(draw[1]), c: W(draw[2]) })); endD = draw[2];
    } else if (sp.id === 'cross') {
      out += p(fill(T.crossHeart, { a: named(draw[0]) })) + p(fill(T.crossWay, { a: W(draw[1]), b: W(draw[2]) })) + p(fill(T.crossAbove, { a: W(draw[3]) })) + p(fill(T.crossBelow, { a: W(draw[4]) })); endD = draw[2];
    } else if (sp.cast) {
      var c = up.filter(function (d) { return d.dist < .22; }), m = up.filter(function (d) { return d.dist >= .22 && d.dist < .36; }), e = up.filter(function (d) { return d.dist >= .36; });
      out += p(c.length ? fill(T.castCenter, { a: list(c.map(named)) }) : T.castNoCenter);
      if (m.length) out += p(fill(T.castMiddle, { a: list(m.map(named)) }));
      if (e.length) out += p(fill(T.castEdge, { a: list(e.map(named)) }));
      var down = draw.length - up.length; if (down) out += '<p class="small muted">' + esc(down === 1 ? T.castDownOne : fill(T.castDown, { a: down })) + '</p>';
    }
    // what stands out: the aett most runes come from, blocked runes, runes that can't be reversed
    var pats = [];
    if (up.length >= 3) { var ae = [0, 0, 0]; up.forEach(function (d) { ae[Math.floor(d.i / 8)]++; }); var top = ae.indexOf(Math.max.apply(null, ae)); if (ae[top] * 2 > up.length) pats.push(T['aett' + top]); }
    if (up.filter(function (d) { return d.merk; }).length >= 2) pats.push(T.manyMerk);
    if (up.length >= 3 && up.filter(function (d) { return !RP.words[d.i][1]; }).length >= 2) pats.push(T.manyStill);
    if (pats.length) out += h3(T.patternsTitle) + pats.map(p).join('');
    var found = [];
    for (var a = 0; a < up.length; a++) for (var b = 0; b < up.length; b++) { if (a === b) continue; var mm = !up[a].merk && !up[b].merk && RP.pairs[up[a].i + '+' + up[b].i]; if (mm && found.length < 3) found.push('<p><b>' + esc(runeText(up[a].i).name + ' + ' + runeText(up[b].i).name) + ':</b> ' + esc(mm) + '.</p>'); }
    if (found.length) out += h3(T.pairsTitle) + found.join('');
    var sum = up.reduce(function (s2, d) { return s2 + lean(d); }, 0), bl = [sum > 0 ? T.leanGood : sum < 0 ? T.leanHard : T.leanMixed];
    if (endD) bl.push(fill(lean(endD) > 0 ? T.endGood : lean(endD) < 0 ? T.endHard : T.endPlain, { a: W(endD) }));
    if (sp.id !== 'one') out += h3(T.bottomLine) + bl.map(p).join('');
    return out + '<p class="small muted">' + esc(T.disclaimer) + '</p>';
  }
  // Lenormand card text without the example pairs ("Rider + Letter: ..."), which live in the book
  function lenText(c) { return c.text.replace(/\s*[A-Z][a-z]+ \+ [A-Z][a-z]+: [^.]+\./g, '').trim(); }
  // for quizzes and flashcards: the meaning without its second sentence, which names the card's picture
  function lenQuizText(c) { var s = lenText(c).split('. '); return s.length > 2 ? [s[0]].concat(s.slice(2)).join('. ') : lenText(c); }
  function runesScreen() {
    var sp = runeSpread(), set = runeSet();
    var h = '<div class="topbar"><h1>Runes</h1><div class="row" style="gap:6px">' + '</div></div>';
    h += sysSeg();
    if (!RR.draw) {
      if (RR.fan && use3d()) return h + (RR.q ? '<p class="center"><i>“' + esc(RR.q) + '”</i></p>' : '') + sysFanHTML(RR, runeCfg(), 'rune3d');
      h += '<div class="panel rune-pick"><label class="small muted" for="runeSpreadSel">Spread</label><select id="runeSpreadSel" class="spread-sel">' + RUNE_SPREADS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sp.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select><p class="small muted" style="margin:8px 0 0">' + esc(sp.blurb) + '</p></div>';
      h += '<label for="rq">Your question (optional)</label><input id="rq" placeholder="What do I need to know about…" value="' + esc(RR.q) + '">';
      h += no3dNote();
      if (use3d()) h += t3dHost(sp.cast ? 'Tap the stones to stir them, then they’re cast' : 'Tap the stones to stir them', false, runeCfg().mount); else h += '<div class="table-stage rune-bag-stage"><button class="rune-bag" data-act="runeDraw" aria-label="Draw from the bag">' +
        [3, 11, 16, 23, 0].map(function (i, k) { return '<img src="' + Runes.stone(set.id, i) + '" style="--k:' + k + '" alt="">'; }).join('') +
        '</button><div class="mat-hint">' + (sp.cast ? 'Tap the stones to cast' : 'Tap the stones to draw') + '</div></div>';
      h += '<button class="btn block" data-act="runeDraw">' + (use3d() ? (sp.cast ? 'Stir and cast' : 'Stir the stones') : sp.cast ? 'Cast the runes' : 'Draw from the bag') + '</button>';
      h += '<div class="panel row rune-set-row" data-act="runeSets" role="button"><img src="' + Runes.stone(set.id, 0, true) + '" alt=""><div class="grow"><div>' + esc(set.name) + '</div><div class="small muted">' + esc(set.note) + '</div></div><span class="muted">Change ›</span></div>';
      h += '<p class="link-row"><button class="btn ghost sm" data-act="openBook" data-id="runes">Read about the runes ›</button></p>';
      return h;
    }
    if (RR.q) h += '<p class="center"><i>“' + esc(RR.q) + '”</i></p>';
    if (use3d() && RR.revealed) {
      h += t3dHost('Tap a stone to turn it · tap again to lean in · pinch to zoom', true, runeCfg().mount);
      var turn = RR.draw.some(function (d, k) { return d.face !== false && !RR.revealed[k]; }) ? sysTurnHTML(RR, 'rune3d', 'stone') : ''; if (turn) return h + turn;
    } else {
    h += '<div class="table-stage rune-stage' + (sp.cast ? ' cast' : '') + '"><div class="rune-field" style="' + runeFieldSize(sp) + '">';
    RR.draw.forEach(function (d, k) {
      var x = sp.cast ? d.x : sp.positions[k].x, y = sp.cast ? d.y : sp.positions[k].y;
      h += '<button class="rune-at' + (d.face === false ? ' is-down' : '') + '" style="left:' + (sp.cast ? x * 100 + '%' : 'calc(' + x + ' * var(--u))') + ';top:' + (sp.cast ? y * 100 + '%' : 'calc(' + y + ' * var(--u))') + ';--d:' + (k * 140) + 'ms" data-act="runeInfo" data-k="' + k + '">' + stoneImg(d) +
        (sp.cast ? (d.face === false ? '<span class="lbl down-lbl">face down</span>' : '') : '<span class="lbl">' + esc(sp.positions[k].label) + '</span>') + '</button>';
    });
    h += '</div></div>';
    }
    var shown = RR.draw.map(function (d, k) { return { d: d, k: k }; }).filter(function (x) { return x.d.face !== false; });
    if (sp.cast) {
      shown.sort(function (a, b) { return a.d.dist - b.d.dist; });
      var downN = 9 - shown.length;
      h += '<p class="center small muted">' + shown.length + ' of 9 landed face up' + (downN ? '. The ' + (downN === 1 ? 'one' : downN) + ' that landed face down (dimmed, showing ' + (downN === 1 ? 'its' : 'their') + ' plain back) ' + (downN === 1 ? 'sits' : 'sit') + ' this one out' : '') + '. Runes near the center speak to the heart of the question; those at the edge, to outside influences.</p>';
    }
    h += storyBtn('storyRunes', 'rune');
    if (aboutOther(RR.q)) h += otherNote('runes');
    h += '<h2>' + esc(window.RunesPlain ? RunesPlain.t.title : '') + '</h2><div class="panel len-read len-plain">' + runePlainHTML(sp, RR.draw) + '</div>';
    h += '<div class="reading-list panel">' + shown.map(function (x) {
      var t = runeText(x.d.i), where = sp.cast ? (x.d.dist < .22 ? 'Near the center' : x.d.dist < .36 ? 'Middle ground' : 'At the edge') : sp.positions[x.k].label + ' · ' + sp.positions[x.k].hint;
      return '<div class="item" data-act="runeInfo" data-k="' + x.k + '" role="button"><div class="rune-mini">' + stoneImg(x.d, 'mini') + '</div><div class="grow"><div class="small muted">' + esc(where) + '</div><div>' + esc(t.name) + ' <span class="small muted">· ' + esc(t.gloss) + (x.d.merk ? ' · merkstave' : '') + '</span></div><div class="small">' + esc(x.d.merk ? t.merk : t.up) + '</div></div></div>';
    }).join('') + '</div>';
    h += sysJournalHTML(RR.saved);
    h += '<div class="btns"><button class="btn ghost" data-act="runeAgain">New reading</button></div>';
    return h;
  }
  function runeFieldSize(sp) {
    if (sp.cast) return '';
    var w = 0, hh = 0; sp.positions.forEach(function (p) { w = Math.max(w, p.x); hh = Math.max(hh, p.y); });
    return '--cols:' + (w + 1) + ';--rows:' + (hh + 1);
  }
  function drawRunes() {
    var sp = runeSpread(), n = sp.cast || sp.positions.length, bag = []; for (var i = 0; i < 24; i++) bag.push(i);
    for (i = bag.length - 1; i > 0; i--) { var j = T.int(i + 1), t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
    var placed = [];
    return bag.slice(0, n).map(function (idx, k) {
      var d = { i: idx, merk: !!S.reversals && Runes.canFlip(idx) && T.random() < .5, rot: Math.round((T.random() - .5) * 24) };
      if (sp.cast) {
        // scatter on the cloth, keeping stones apart; about two in three land face up
        var tries = 0, x, y, clash;
        do {
          var a = T.random() * Math.PI * 2, r = Math.sqrt(T.random()) * .4; x = .5 + Math.cos(a) * r; y = .5 + Math.sin(a) * r * .92; tries++;
          clash = placed.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < .17; });
        } while (clash && tries < 80);
        placed.push([x, y]);
        d.x = x; d.y = y; d.dist = Math.hypot(x - .5, y - .5); d.face = k === 0 || T.random() < .68; d.rot = Math.round((T.random() - .5) * 70);
      }
      return d;
    });
  }
  function runeInfoHTML(d) {
    var t = runeText(d.i), aett = d.i < 8 ? "Freyr's aett" : d.i < 16 ? "Heimdall's aett" : "Tyr's aett";
    return '<div class="center rune-big">' + stoneImg(d, 'big') + '</div><h2 class="center">' + esc(t.name) + '</h2><p class="center small muted">' + esc(t.gloss) + ' · sound ' + esc(t.sound) + ' · ' + aett + (d.merk ? ' · <b>merkstave</b>' : '') + '</p>' +
      '<div class="panel"><p>' + esc(d.merk ? t.merk : t.up) + '</p></div>' +
      (t.merk ? '<p class="small muted"><b>' + (d.merk ? 'Upright' : 'Merkstave') + ':</b> ' + esc(d.merk ? t.up : t.merk) + '</p>' : '<p class="small muted">' + esc(t.name) + ' looks the same either way up, so it has no merkstave.</p>') +
      bookLink('runes', t.name, 'Read ' + t.name + ' in the Runes book') +
      '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>';
  }
  function runeSetsHTML() {
    var cur = runeSet().id, h = '<h2 class="center">Rune stones</h2>';
    ['Gemstones', 'Rocks'].forEach(function (g) {
      h += '<h3>' + g + '</h3><div class="stone-grid">' + Runes.SETS.filter(function (x) { return x.group === g; }).map(function (x) {
        return '<button class="' + (x.id === cur ? 'on' : '') + '" data-act="runeSet" data-id="' + x.id + '"><img src="' + Runes.stone(x.id, 17, true) + '" alt=""><span>' + esc(x.name) + '</span></button>';
      }).join('') + '</div>';
    });
    return h;
  }

  /* ---------- crystals: a deck of crystal cards ---------- */
  var CRYS_SPREADS = [
    { id: 'one', name: 'One Stone', blurb: 'One stone for the day or a simple question.', positions: [{ label: 'Your stone', hint: 'The message', x: 0 }] },
    { id: 'three', name: 'Three Stones', blurb: 'Where you are, what to do, and what\u2019s ahead.', positions: [
      { label: 'Where you are', hint: 'Where things stand now', x: 0 }, { label: 'What to do', hint: 'The advice', x: 1 }, { label: 'What\u2019s ahead', hint: 'Where this is heading', x: 2 }] }
  ];
  var CRYS_ZONES = { core: ['Centre', 'The heart of the question'], mind: ['Mind', 'Thoughts, plans and worries'], work: ['Work', 'Work, money and effort'],
    home: ['Home', 'Home, family, body and rest'], heart: ['Heart', 'Love, friends and feelings'], out: ['Outside', 'Not in play this time'] };
  var CRYS_ZONE_ORDER = ['core', 'mind', 'work', 'home', 'heart', 'out'];
  var CR = { draw: null, q: '', saved: false, busy: false, fan: null, picked: [] };
  function crysCfg() {
    var sp = crysSpread(), stones = crysStones();
    return { sys: 'crystals', look: stones.join(','), n: sp.positions.length, deckN: stones.length, cardW: .07, cardH: .105,
      layout: sp.positions.map(function (p) { return { x: p.x, y: 0, label: p.label }; }), labels: sp.positions.map(function (p) { return p.label; }),
      items: function () { return stones; }, make: function (ids) { return ids.map(function (id) { return { id: id, rot: 0 }; }); },
      back: function () { return imgCanvas('crystals/back.webp', 512, 768); }, face: function (i) { return crysFace(CR.draw[i].id); },
      open: function (i) { actions.crysInfo({ getAttribute: function () { return String(i); } }); },
      mount: function () { sysMount(CR, crysCfg()); } };
  }
  function crysSpread() { var id = S.crysSpread || 'three'; return CRYS_SPREADS.filter(function (x) { return x.id === id; })[0] || CRYS_SPREADS[1]; }
  function crysBagStyle() { return Crystals.bagById(S.crysBag || 'burlap'); }
  function crysStones() { var l = (S.crysStones || []).filter(function (id) { return Crystals.byId(id); }); return l.length >= 7 ? l : Crystals.CLASSIC.slice(); }
  function crysName(id) { var c = Crystals.byId(id); return c ? c.name : id; }
  // a crystal as a card: its picture with the name on a band at the bottom
  function crysCard(id, cls) {
    var c = Crystals.byId(id); if (!c) return '';
    return '<span class="crys-card' + (cls ? ' ' + cls : '') + '"><img src="' + Crystals.img(id) + '" alt="" decoding="async"><b>' + esc(c.name) + '</b></span>';
  }
  function crysImg(id, cls, rot) {
    var c = Crystals.byId(id); if (!c) return '';
    return '<img class="crys-stone' + (cls ? ' ' + cls : '') + (Crystals.hasPhoto(id) ? ' photo' : '') + '" src="' + Crystals.img(id, cls === 'mini') + '" alt="' + esc(c.name) + '"' + (rot ? ' style="--r:' + rot + 'deg"' : '') + '>';
  }
  // the first sentence of a stone's traditional meaning, lower-cased to sit inside a sentence
  function crysTrad(c, inSentence) { var t = (c.trad.match(/^[^.]+/) || [''])[0]; return inSentence ? t.charAt(0).toLowerCase() + t.slice(1) : t + '.'; }
  function crysZone(x, y) {
    var dx = x - .5, dy = y - .5, r = Math.hypot(dx, dy);
    if (r < .15) return 'core'; if (r > .4) return 'out';
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'work' : 'heart') : (dy < 0 ? 'mind' : 'home');
  }
  function drawCrystals() {
    var sp = crysSpread(), n = sp.cast || sp.positions.length, bag = crysStones().slice(), placed = [];
    for (var i = bag.length - 1; i > 0; i--) { var j = T.int(i + 1), t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
    return bag.slice(0, n).map(function (id, k) {
      var d = { id: id, rot: Math.round((T.random() - .5) * 40) };
      if (sp.cast) {
        var tries = 0, x, y, clash;
        do {
          var a = T.random() * Math.PI * 2, r = Math.sqrt(T.random()) * .43; x = .5 + Math.cos(a) * r; y = .5 + Math.sin(a) * r; tries++;
          clash = placed.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < .15; });
        } while (clash && tries < 90);
        placed.push([x, y]); d.x = x; d.y = y; d.zone = crysZone(x, y); d.rot = Math.round((T.random() - .5) * 120);
      }
      return d;
    });
  }
  function crysPos(sp, d, k) { return sp.cast ? { label: CRYS_ZONES[d.zone][0], hint: CRYS_ZONES[d.zone][1] } : sp.positions[k]; }
  function crysCircleSVG() {
    var l = function (a) { var c = Math.cos(a), s = Math.sin(a); return '<line x1="' + (50 + c * 15) + '" y1="' + (50 + s * 15) + '" x2="' + (50 + c * 40) + '" y2="' + (50 + s * 40) + '"/>'; };
    return '<svg class="crys-circle" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" class="cc-out"/><circle cx="50" cy="50" r="15" class="cc-core"/><g class="cc-line">' + [1, 3, 5, 7].map(function (q) { return l(q * Math.PI / 4); }).join('') + '</g>' +
      '<g class="cc-lbl"><text x="50" y="16">MIND</text><text x="81" y="51.2">WORK</text><text x="50" y="87">HOME</text><text x="19" y="51.2">HEART</text><text x="50" y="51.2" class="cc-c">CENTRE</text></g></svg>';
  }
  function crysPlainHTML(sp, draw) {
    var p = function (x) { return '<p>' + x + '</p>'; }, nm = function (d) { var c = Crystals.byId(d.id); return '<b>' + esc(c.name) + '</b> (' + esc(crysTrad(c, true)) + ')'; }, out = '';
    var list = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
    if (sp.id === 'one') { var c0 = Crystals.byId(draw[0].id); out += p('<b>' + esc(c0.name) + '</b> came up. Traditionally it stands for ' + esc(crysTrad(c0, true)) + '.') + p('Its question for you: <i>' + esc(c0.ask) + '</i>'); }
    else if (sp.id === 'three') { out += p('Where you are: ' + nm(draw[0]) + '.') + p('What to do: ' + nm(draw[1]) + '.') + p('What\u2019s ahead: ' + nm(draw[2]) + '.') + p('Start with the middle stone. Its question is the one to sit with: <i>' + esc(Crystals.byId(draw[1].id).ask) + '</i>'); }
    else {
      var by = {}; draw.forEach(function (d) { (by[d.zone] = by[d.zone] || []).push(d); });
      out += p(by.core ? 'In the centre, the heart of it: ' + list(by.core.map(nm)) + '.' : 'Nothing landed in the centre, so no one theme leads. Look at which side holds the most stones.');
      ['mind', 'work', 'home', 'heart'].forEach(function (z) { if (by[z]) out += p(CRYS_ZONES[z][0] + ' (' + CRYS_ZONES[z][1].toLowerCase() + '): ' + list(by[z].map(nm)) + '.'); });
      var most = ['mind', 'work', 'home', 'heart'].sort(function (a, b) { return (by[b] || []).length - (by[a] || []).length; })[0];
      if (by[most] && by[most].length >= 3) out += p('Three or more stones fell on the ' + CRYS_ZONES[most][0] + ' side. That part of life is asking for attention.');
      if (by.out) out += '<p class="small muted">' + esc(list(by.out.map(function (d) { return crysName(d.id); }))) + (by.out.length === 1 ? ' rolled' : ' rolled') + ' outside the circle and ' + (by.out.length === 1 ? 'sits' : 'sit') + ' this one out.</p>';
    }
    return out + '<p class="small muted">Crystals have no proven powers. Use these as prompts for thinking things through, the way the Crystals book explains.</p>';
  }
  function crystalsScreen() {
    var sp = crysSpread(), stones = crysStones();
    var h = '<div class="topbar"><h1>Crystals</h1><div class="row" style="gap:6px"></div></div>';
    h += sysSeg();
    if (!CR.draw) {
      if (CR.fan && use3d()) return h + (CR.q ? '<p class="center"><i>“' + esc(CR.q) + '”</i></p>' : '') + sysFanHTML(CR, crysCfg(), 'crys3d');
      h += '<div class="panel rune-pick"><label class="small muted" for="crysSpreadSel">Spread</label><select id="crysSpreadSel" class="spread-sel">' + CRYS_SPREADS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sp.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select><p class="small muted" style="margin:8px 0 0">' + esc(sp.blurb) + '</p></div>';
      h += '<label for="cq">Your question (optional)</label><input id="cq" placeholder="What do I need to know about…" value="' + esc(CR.q) + '">';
      var n = sp.positions.length;
      h += no3dNote();
      if (use3d()) h += t3dHost('Tap the deck to shuffle', false, crysCfg().mount); else h += '<div class="table-stage len-deck-stage"><button class="len-deck crys-deck" data-act="crysDraw" aria-label="Draw">' + [0, 1, 2].map(function (k) { return '<span style="--k:' + k + '"><img src="crystals/back.webp" alt=""></span>'; }).join('') + '</button><div class="mat-hint">Tap the deck to draw</div></div>';
      h += '<button class="btn block" data-act="crysDraw">' + (use3d() ? 'Shuffle' : 'Draw ' + (n === 1 ? 'a card' : n + ' cards')) + '</button>';
      h += '<div class="panel row rune-set-row crys-set-row" data-act="crysSets" role="button"><img class="crys-back-mini" src="crystals/back.webp" alt=""><div class="grow"><div>Crystal deck</div><div class="small muted">' + stones.length + ' cards in it' + (S.crysStones && S.crysStones.length >= 7 ? '' : ', the classic set') + '</div></div><span class="muted">Change ›</span></div>';
      h += '<p class="link-row"><button class="btn ghost sm" data-act="openBook" data-id="crystals">Read about crystals ›</button></p>';
      return h;
    }
    if (CR.q) h += '<p class="center"><i>“' + esc(CR.q) + '”</i></p>';
    var cols = sp.cast ? 0 : sp.positions.length;
    if (use3d() && CR.revealed) {
      h += t3dHost('Tap a card to turn it · tap again to lean in · pinch to zoom', true, crysCfg().mount);
      var turn = sysTurnHTML(CR, 'crys3d'); if (turn) return h + turn;
    } else {
    h += '<div class="table-stage crys-stage' + (sp.cast ? ' cast' : '') + '"><div class="crys-field" style="' + (cols ? '--cols:' + cols : '') + '">' +
      (sp.cast ? crysCircleSVG() : '');
    CR.draw.forEach(function (d, k) {
      var x = sp.cast ? d.x : sp.positions[k].x, pos = crysPos(sp, d, k), st;
      if (sp.cast) st = 'left:' + (x * 100) + '%;top:' + (d.y * 100) + '%;--fx:calc(' + (.5 - x).toFixed(3) + ' * var(--fw));--fy:calc(' + (-.06 - d.y).toFixed(3) + ' * var(--fw));';
      else st = 'left:calc(' + x + ' * var(--u));--fx:calc(' + ((cols / 2) - (x + .5)).toFixed(2) + ' * var(--u));--fy:calc(-1.05 * var(--u));';
      h += '<button class="crys-at' + (d.zone === 'out' ? ' is-out' : '') + '" style="' + st + '--d:' + (k * 160) + 'ms" data-act="crysInfo" data-k="' + k + '">' + crysCard(d.id) +
        (sp.cast ? '' : '<span class="lbl">' + esc(pos.label) + '</span>') + '</button>';
    });
    h += '</div></div>';
    }
    if (sp.cast) { var outN = CR.draw.filter(function (d) { return d.zone === 'out'; }).length; h += '<p class="center small muted">' + (7 - outN) + ' of 7 landed in the circle' + (outN ? '. The ' + (outN === 1 ? 'one' : outN) + ' outside (dimmed) ' + (outN === 1 ? 'sits' : 'sit') + ' this one out' : '') + '. Tap a stone to read it.</p>'; }
    else if (!use3d()) h += '<p class="center small muted">Tap a card to read it.</p>';
    else h += '<p class="center small muted">Tap a card to lean in · tap it again to read it.</p>';
    h += speakBtn('reading');
    if (aboutOther(CR.q)) h += otherNote();
    h += '<h2>What the stones say</h2><div class="panel len-read len-plain">' + crysPlainHTML(sp, CR.draw) + '</div>';
    var rows = CR.draw.map(function (d, k) { return { d: d, k: k }; });
    if (sp.cast) rows.sort(function (a, b) { return CRYS_ZONE_ORDER.indexOf(a.d.zone) - CRYS_ZONE_ORDER.indexOf(b.d.zone); });
    h += '<div class="reading-list panel">' + rows.map(function (x) {
      var c = Crystals.byId(x.d.id), pos = crysPos(sp, x.d, x.k);
      return '<div class="item' + (x.d.zone === 'out' ? ' dim' : '') + '" data-act="crysInfo" data-k="' + x.k + '" role="button"><div class="rune-mini">' + crysCard(x.d.id, 'mini') + '</div><div class="grow"><div class="small muted">' + esc(pos.label + ' · ' + pos.hint) + '</div><div>' + esc(c.name) + '</div><div class="small">' + esc(crysTrad(c)) + '</div></div></div>';
    }).join('') + '</div>';
    h += sysJournalHTML(CR.saved);
    h += '<div class="btns"><button class="btn ghost" data-act="crysAgain">New reading</button></div>';
    return h;
  }
  function crysInfoHTML(d, pos) {
    var c = Crystals.byId(d.id);
    return '<div class="center rune-big">' + crysCard(d.id, 'big') + '</div><h2 class="center">' + esc(c.name) + '</h2><p class="center small muted">' + esc(c.what) + '</p>' +
      (pos ? '<p class="center small accent">' + esc(pos.label) + ' · ' + esc(pos.hint) + '</p>' : '') +
      '<div class="panel"><p><b>Traditionally:</b> ' + esc(c.trad) + '</p><p class="crys-ask"><i>' + esc(c.ask) + '</i></p></div>' +
      bookLink('crystals', c.name, 'Read ' + c.name + ' in the Crystals book') +
      '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>';
  }
  function crysSetsHTML() {
    var mine = crysStones(), h = '<h2 class="center">Your crystal deck</h2>';
    h += '<h3>Cards in the deck · <span id="crysCount">' + mine.length + '</span></h3><p class="small muted">Tap a crystal to put its card in the deck or take it out. Use the stones you own, if you like (at least 7).</p><div class="stone-grid crys-pick">';
    h += Crystals.LIST.map(function (c) { var ready = Crystals.cached(c.id, true); return '<button class="' + (mine.indexOf(c.id) >= 0 ? 'on' : '') + '" data-act="crysStone" data-id="' + c.id + '" aria-pressed="' + (mine.indexOf(c.id) >= 0) + '"><img ' + (ready ? 'src="' + Crystals.img(c.id, true) + '"' : 'data-crys="' + c.id + '"') + ' alt=""><span>' + esc(c.name) + '</span></button>'; }).join('') + '</div>';
    return h + '<div class="btns"><button class="btn ghost" data-act="crysClassic">Back to the classic 13</button><button class="btn" data-act="closeSheet">Done</button></div>';
  }
  // paints the picker's stones a few at a time so the sheet opens straight away
  function crysFill() {
    var el = document.querySelector('img[data-crys]'); if (!el) return;
    var id = el.getAttribute('data-crys'); el.removeAttribute('data-crys'); el.src = Crystals.img(id, true);
    setTimeout(crysFill, 0);
  }
  function crysOpenSets() { openSheet(crysSetsHTML()); setTimeout(crysFill, 60); }

  /* ---------- Lenormand ---------- */
  var LEN_SPREADS = [
    { id: 'line3', name: 'Line of Three', blurb: 'Three cards read as one sentence.', cols: 3, rows: 1 },
    { id: 'line5', name: 'Line of Five', blurb: 'Five in a row; the middle card is the heart of it.', cols: 5, rows: 1 },
    { id: 'box9', name: 'Nine-Card Box', blurb: 'Three rows of three: rows, columns, diagonals and corners.', cols: 3, rows: 3 },
    { id: 'gt', name: 'Grand Tableau', blurb: 'All 36 cards in four rows of nine. Each spot is a house; start from your own card and read what lands near it.', cols: 9, rows: 4, gt: true }
  ];
  var LR = { draw: null, q: '', fan: null, picked: [] };
  // a Lenormand deck's back: the back of the tarot deck it was made to match, else the tarot back in use
  function lenBackSrc() {
    var st = Lenormand.styleById(lenStyle()), t = st.pairs && TH.get(st.pairs);
    return t && t.images && t.images.back ? t.base + t.images.back : backSrc();
  }
  function lenCfg() {
    var sp = lenSpread(), st = Lenormand.styleById(lenStyle()), n = sp.cols * sp.rows, ah = st.painted && st.titled ? (st.h || 160) / 100 : 1.5;
    var W = n > 9 ? 320 : 512, H = Math.round(W * ah), all = [];
    for (var i = 1; i <= 36; i++) all.push(i);
    return { sys: 'lenormand', look: st.id, n: n, deckN: 36, dealAll: !!sp.gt && !S.gtPick, cardW: .07, cardH: +(0.07 * ah).toFixed(4),
      layout: Array.apply(null, Array(n)).map(function (x, k) { return { x: k % sp.cols, y: Math.floor(k / sp.cols), label: '' }; }), labels: [],
      items: function () { return all; }, make: function (ns) { return ns.slice(); },
      back: function () { return imgCanvas(lenBackSrc(), W, H); },
      face: function (k) { var c = lenCard(LR.draw[k]); return svgCanvas(Lenormand.card(c, st.id), W, H, st.id + '|' + c.n); },
      open: function (k) { actions.lenInfo({ getAttribute: function (a) { return a === 'data-n' ? String(LR.draw[k]) : String(k); } }); },
      mount: function () { sysMount(LR, lenCfg()); } };
  }
  // the up to eight spots touching spot k on the 9-wide grid
  function lenNear(k) {
    if (k < 0) return []; var r = Math.floor(k / 9), c = k % 9, out = [];
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; var rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 4 && cc >= 0 && cc < 9) out.push(rr * 9 + cc); }
    return out;
  }
  function lenQ() { return S.lenQ || 29; }
  function lenSpread() { var id = S.lenSpread || 'line3'; return LEN_SPREADS.filter(function (x) { return x.id === id; })[0] || LEN_SPREADS[0]; }
  // the Lenormand deck follows the tarot deck when a matching one exists, unless the reader picked one themselves
  function lenMatch() { var t = TH.current().id, m = Lenormand.STYLES.filter(function (x) { return x.pairs === t; })[0]; return m ? m.id : ''; }
  function lenStyle() { return Lenormand.styleById(S.lenOwn ? S.lenStyle : (lenMatch() || S.lenStyle || 'parlor')).id; }
  function lenCard(n) { return LenormandText[n - 1]; }
  function lenFirst(c) { var t = lenShort(c).split(', ')[0]; return t.charAt(0).toUpperCase() + t.slice(1); }
  function lenShort(c) { return c.text.split('. ')[0].replace(/\.$/, ''); }
  // the example pairs written into the Atlas ("Rider + Letter: a message is on its way.")
  var LEN_PAIRS = null;
  function lenPairs() {
    if (LEN_PAIRS) return LEN_PAIRS; LEN_PAIRS = {};
    LenormandText.forEach(function (c) { (c.text.match(/([A-Z][a-z]+) \+ ([A-Z][a-z]+): ([^.]+)\./g) || []).forEach(function (m) { var x = m.match(/([A-Z][a-z]+) \+ ([A-Z][a-z]+): ([^.]+)\./); LEN_PAIRS[x[1] + '+' + x[2]] = x[3]; }); });
    return LEN_PAIRS;
  }
  function lenPairHTML(a, b) {
    var known = lenPairs()[a.name + '+' + b.name];
    return '<div class="len-pair"><b>' + esc(a.name) + ' + ' + esc(b.name) + '</b> ' + (known ? esc(known.charAt(0).toUpperCase() + known.slice(1)) + '.' : '<span class="muted">' + esc(lenFirst(a)) + ', shaped by ' + esc(lenFirst(b)).toLowerCase() + '.</span>') + '</div>';
  }
  /* ---------- Lenormand in plain words: one possible reading of the whole spread, built from the cards and where they fell ---------- */
  function lenPlainHTML(sp, draw, qi) {
    var LP = window.LenormandPlain; if (!LP) return '';
    var T = LP.t, W = function (n) { return LP.words[n][0]; }, lean = function (n) { return LP.words[n][1]; };
    var fill = function (tpl, o) { return tpl.replace(/\{(\w)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
    var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    var list = function (a) { return a.length < 2 ? a.join('') : a.length === 2 ? a[0] + ' ' + T.and + ' ' + a[1] : a.slice(0, -1).join('; ') + '; ' + T.and + ' ' + a[a.length - 1]; };
    var path = function (a) { return a.join(', ' + T.then + ' '); };
    var nm = function (n) { return lenCard(n).name; };
    var p = function (x) { return '<p>' + esc(x) + '</p>'; }, h3 = function (x) { return '<h3>' + esc(x) + '</h3>'; };
    var out = h3(T.shortVersion), seq = draw.slice();
    var row = function (label, ns) { return '<p><b>' + esc(label) + '.</b> ' + ns.map(function (n) { return esc(nm(n)) + ': ' + esc(W(n)) + '.'; }).join(' ') + '</p>'; };
    var both = function (a, b) { return a + ', along with ' + b; };
    if (sp.id === 'line3') out += row(T.l3Start, [draw[0]]) + row(T.l3Mid, [draw[1]]) + row(T.l3End, [draw[2]]) + p(fill(T.l3Story, { a: W(draw[0]), b: W(draw[1]), c: W(draw[2]) }));
    else if (sp.id === 'line5') out += row(T.l5Heart, [draw[2]]) + row(T.l5Past, [draw[0], draw[1]]) + row(T.l5Next, [draw[3], draw[4]]) +
      p(fill(T.l5Story, { a: both(W(draw[0]), W(draw[1])), c: W(draw[2]), d: W(draw[3]), e: W(draw[4]) }));
    else if (sp.id === 'box9') {
      out += p(fill(T.boxHeart, { a: W(draw[4]) })) + p(fill(T.boxTop, { a: list([0, 1, 2].map(function (k) { return W(draw[k]); })) })) +
        p(fill(T.boxMid, { a: list([3, 4, 5].map(function (k) { return W(draw[k]); })) })) + p(fill(T.boxBottom, { a: list([6, 7, 8].map(function (k) { return W(draw[k]); })) })) +
        p(fill(T.boxCorners, { a: list([0, 2, 6, 8].map(function (k) { return W(draw[k]); })) }));
    } else if (sp.gt && qi >= 0) {
      var me = draw[qi], row = Math.floor(qi / 9), col = qi % 9, at = function (r, c) { return draw[r * 9 + c]; };
      out += p(fill(T.gtYou, { a: nm(me) }) + ' ' + (col <= 1 ? T.gtAhead : col >= 7 ? T.gtBehind : T.gtMiddle));
      out += p(me === qi + 1 ? T.gtOwnHouse : fill(T.gtHouse, { a: nm(qi + 1), b: W(qi + 1) }));
      out += h3(T.aroundYou) + p(T.aroundIntro) + '<ul class="plain-list">' + lenNear(qi).map(function (k) { return '<li><b>' + esc(nm(draw[k])) + ':</b> ' + esc(W(draw[k])) + '</li>'; }).join('') + '</ul>';
      var fwd = []; for (var c = col + 1; c < 9; c++) fwd.push(at(row, c));
      var back = []; for (c = Math.max(0, col - 3); c < col; c++) back.push(at(row, c));
      out += h3(T.pathForward);
      if (fwd.length) out += p(T.pathIntro) + '<p class="plain-path">' + fwd.map(function (n) { return esc(nm(n)); }).join(' → ') + '</p>' + p(cap(path(fwd.map(W))) + '.');
      else out += p(T.noPath);
      if (back.length) out += h3(T.behindYou) + p(cap(path(back.map(W))) + '.');
      var up = [], dn = []; for (var r = 0; r < row; r++) up.push(at(r, col)); for (r = row + 1; r < 4; r++) dn.push(at(r, col));
      if (up.length) out += p(fill(T.onYourMind, { a: list(up.map(W)) }));
      if (dn.length) out += p(fill(T.underYou, { a: list(dn.map(W)) }));
      var tops = Object.keys(LP.topics).map(Number).filter(function (n) { return n !== me; }).map(function (n) {
        var k = draw.indexOf(n), d = Math.max(Math.abs(Math.floor(k / 9) - row), Math.abs(k % 9 - col));
        return { d: d, line: fill(d <= 1 ? T.topicNear : d <= 3 ? T.topicClose : T.topicFar, { a: LP.topics[n], b: nm(n) }) };
      }).sort(function (a, b) { return a.d - b.d; });
      out += h3(T.topicsTitle) + tops.map(function (x) { return p(x.line); }).join('');
      out += h3(T.corners) + p(fill(T.cornersLine, { a: [0, 8, 27, 35].map(function (k) { return nm(draw[k]); }).join(', ') }) + ' ' + cap(list([0, 8, 27, 35].map(function (k) { return W(draw[k]); }))) + '.');
      seq = fwd.length ? [me].concat(fwd) : [me].concat(dn);
    }
    // bottom line: a few well-known patterns first, then how the line ends and how the whole spread leans
    var bl = [], pos = function (n) { return seq.indexOf(n); }, near = function (a, b) {
      if (sp.gt) { var i = draw.indexOf(a), j = draw.indexOf(b); return Math.max(Math.abs(Math.floor(i / 9) - Math.floor(j / 9)), Math.abs(i % 9 - j % 9)) <= 1; }
      return draw.indexOf(a) >= 0 && draw.indexOf(b) >= 0 && Math.abs(draw.indexOf(a) - draw.indexOf(b)) <= 2;
    };
    if (draw.indexOf(21) >= 0 && (pos(21) >= 0 || !sp.gt)) bl.push(near(21, 33) ? T.mountainKey : T.mountain);
    if (pos(8) >= 0) { var after = seq.slice(pos(8) + 1).filter(function (n) { return lean(n) > 0 || n === 17; }); if (after.length) bl.push(fill(T.coffinAfter, { a: W(after[0]) })); }
    if (near(6, 31) && (pos(6) >= 0 || !sp.gt)) bl.push(T.cloudsSun);
    var sum = (sp.gt ? seq : draw).reduce(function (a, n) { return a + lean(n); }, 0);
    var pool = sp.gt ? seq : draw, good = pool.filter(function (n) { return lean(n) > 0; }).map(nm), hard = pool.filter(function (n) { return lean(n) < 0; }).map(nm);
    var names = function (a) { return a.length ? list(a.slice(0, 4)) : 'none'; };
    bl.push(!good.length && !hard.length ? T.leanNeutral : !hard.length ? fill(T.leanOnlyGood, { a: names(good) }) : !good.length ? fill(T.leanOnlyHard, { a: names(hard) }) :
      good.length > hard.length + 1 ? fill(T.leanGoodN, { a: names(good), b: names(hard) }) : hard.length > good.length + 1 ? fill(T.leanHardN, { a: names(hard), b: names(good) }) : fill(T.leanMixed, { a: names(good), b: names(hard) }));
    var last = seq[seq.length - 1];
    if (last != null) bl.push(fill(lean(last) > 0 ? T.endGood : lean(last) < 0 ? T.endHard : T.endPlain, { a: W(last), b: nm(last) }));
    // pairs the book has a meaning for, among cards that sit next to each other
    var PR = lenPairs(), adj = [];
    if (sp.gt) { if (qi >= 0) lenNear(qi).forEach(function (k) { adj.push([draw[qi], draw[k]]); }); }
    else if (sp.id === 'box9') [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]].forEach(function (x) { adj.push([draw[x[0]], draw[x[1]]]); });
    else for (var i = 0; i < draw.length - 1; i++) adj.push([draw[i], draw[i + 1]]);
    var found = [];
    adj.forEach(function (x) { [[x[0], x[1]], [x[1], x[0]]].forEach(function (y) { var m = PR[nm(y[0]) + '+' + nm(y[1])]; if (m && found.length < 4 && !found.some(function (f) { return f[0] === y[0] && f[1] === y[1]; })) found.push([y[0], y[1], m]); }); });
    if (found.length) out += h3(T.pairsTitle) + found.map(function (f) { return '<p><b>' + esc(nm(f[0]) + ' + ' + nm(f[1])) + ':</b> ' + esc(f[2]) + '.</p>'; }).join('');
    out += h3(T.bottomLine) + bl.map(p).join('') + '<p class="small muted">' + esc(T.disclaimer) + '</p>';
    return out;
  }
  function lenScreen() {
    var sp = lenSpread();
    var h = '<div class="topbar"><h1>Lenormand</h1><div class="row" style="gap:6px"></div></div>' + sysSeg();
    if (!LR.draw) {
      if (LR.fan && use3d()) return h + (LR.q ? '<p class="center"><i>“' + esc(LR.q) + '”</i></p>' : '') + sysFanHTML(LR, lenCfg(), 'len3d');
      h += '<div class="panel rune-pick"><label class="small muted" for="lenSpreadSel">Spread</label><select id="lenSpreadSel" class="spread-sel">' + LEN_SPREADS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sp.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select><p class="small muted" style="margin:8px 0 0">' + esc(sp.blurb) + '</p></div>';
      if (sp.gt && use3d()) h += '<div class="panel row"><div class="grow small">Laying out the 36</div><div class="seg mini-seg">' + [[0, 'All at once'], [1, 'Pick each']].map(function (x) { return '<button class="' + (!!S.gtPick === !!x[0] ? 'on' : '') + '" data-act="gtPick" data-n="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
      if (sp.gt) h += '<div class="panel row"><div class="grow small">Your card in the spread</div><div class="seg mini-seg">' + [[29, 'Woman'], [28, 'Man']].map(function (x) { return '<button class="' + (lenQ() === x[0] ? 'on' : '') + '" data-act="lenQ" data-n="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
      h += '<label for="lq">Your question (optional)</label><input id="lq" placeholder="What do I need to know about…" value="' + esc(LR.q) + '">';
      h += no3dNote();
      if (use3d()) h += t3dHost('Tap the deck to shuffle', false, lenCfg().mount); else h += '<div class="table-stage len-deck-stage"><button class="len-deck" data-act="lenDraw" aria-label="Draw">' + [31, 24, 3].map(function (n, k) { return '<span style="--k:' + k + '">' + Lenormand.card(lenCard(n), lenStyle()) + '</span>'; }).join('') + '</button><div class="mat-hint">Tap the deck to draw</div></div>';
      h += '<button class="btn block" data-act="lenDraw">' + (use3d() ? 'Shuffle' : 'Draw ' + (sp.cols * sp.rows) + ' cards') + '</button>';
      h += '<div class="panel row rune-set-row" data-act="lenStyles" role="button"><span class="len-thumb">' + Lenormand.card(lenCard(33), lenStyle()) + '</span><div class="grow"><div>' + esc(Lenormand.styleById(lenStyle()).name) + ' deck</div><div class="small muted">' + esc(Lenormand.styleById(lenStyle()).note) + '</div></div><span class="muted">Change ›</span></div>';
      h += '<p class="link-row"><button class="btn ghost sm" data-act="openBook" data-id="lenormand">Read about Lenormand ›</button></p>';
      return h;
    }
    if (LR.q) h += '<p class="center"><i>“' + esc(LR.q) + '”</i></p>';
    var qi = sp.gt ? LR.draw.indexOf(lenQ()) : -1, near = sp.gt ? lenNear(qi) : [];
    if (use3d() && LR.revealed) {
      h += t3dHost('Tap a card to turn it · tap again to lean in · pinch to zoom', true, lenCfg().mount);
      var turn = sysTurnHTML(LR, 'len3d'); if (turn) return h + turn;
    } else h += '<div class="table-stage len-stage' + (sp.gt ? ' gt' : '') + '"><div class="len-grid" style="--cols:' + sp.cols + '">' + LR.draw.map(function (n, k) {
      var focus = (sp.id === 'line5' && k === 2) || (sp.id === 'box9' && k === 4) || k === qi;
      return '<button class="len-at' + (focus ? ' focus' : '') + (near.indexOf(k) >= 0 ? ' near' : '') + '" style="--d:' + (sp.gt ? k * 25 : k * 110) + 'ms" data-act="lenInfo" data-n="' + n + '" data-k="' + k + '">' + Lenormand.card(lenCard(n), lenStyle()) + '</button>';
    }).join('') + '</div></div>';
    var cards = LR.draw.map(lenCard), out = '';
    h += storyBtn('storyLen');
    if (aboutOther(LR.q)) h += otherNote();
    h += '<h2>' + esc(window.LenormandPlain ? LenormandPlain.t.title : '') + '</h2><div class="panel len-read len-plain">' + lenPlainHTML(sp, LR.draw, qi) + '</div>';
    if (sp.gt) {
      var qc = cards[qi], house = lenCard(qi + 1);
      out += '<h3>Your card</h3><p>' + esc(qc.name) + ' landed in the <b>house of the ' + esc(house.name) + '</b>, spot ' + (qi + 1) + ': ' + esc(lenShort(house)).toLowerCase() + '. That theme colors the whole reading.</p>';
      out += '<h3>Touching your card</h3><p class="small muted">The cards right around you are the matters closest to you now.</p>' + near.map(function (k) { return '<div class="len-pair"><b>' + esc(cards[k].name) + '</b> <span class="small muted">in the house of the ' + esc(lenCard(k + 1).name) + '</span><br>' + esc(lenShort(cards[k])) + '.</div>'; }).join('');
      var row = Math.floor(qi / 9);
      out += '<p class="small muted" style="margin-top:10px">Cards to the left of yours lean toward the past, to the right toward the future. Tap any card to see its house.</p>';
      h += '<div class="panel len-read">' + out + '</div>';
      h += sysJournalHTML(LR.saved);
      h += '<div class="btns"><button class="btn ghost" data-act="lenAgain">New reading</button></div>';
      return h;
    }
    if (sp.rows === 1) {
      out += '<h3>Reading the line</h3>';
      for (var i = 0; i < cards.length - 1; i++) out += lenPairHTML(cards[i], cards[i + 1]);
      if (sp.id === 'line5') out += '<p class="small muted">The heart of it is <b>' + esc(cards[2].name) + '</b>: ' + esc(lenShort(cards[2])).toLowerCase() + '.</p>';
    } else {
      out += '<p class="small"><b>The heart of it: ' + esc(cards[4].name) + '.</b> ' + esc(lenShort(cards[4])) + '.</p>';
      [['Top row', [0, 1, 2]], ['Middle row', [3, 4, 5]], ['Bottom row', [6, 7, 8]], ['Diagonal', [0, 4, 8]], ['Diagonal', [2, 4, 6]], ['Corners', [0, 2, 6, 8]]].forEach(function (g) {
        out += '<div class="len-pair"><b>' + g[0] + ':</b> ' + g[1].map(function (k) { return esc(cards[k].name); }).join(' · ') + '</div>';
      });
    }
    h += '<div class="panel len-read">' + out + '</div>';
    h += '<div class="reading-list panel">' + cards.map(function (c) { return '<div class="item" data-act="lenInfo" data-n="' + c.n + '" role="button"><span class="len-thumb">' + Lenormand.card(c, lenStyle()) + '</span><div class="grow"><div>' + c.n + ' · ' + esc(c.name) + ' <span class="small muted">' + esc(c.inset) + '</span></div><div class="small">' + esc(lenText(c)) + '</div></div></div>'; }).join('') + '</div>';
    h += sysJournalHTML(LR.saved);
    h += '<div class="btns"><button class="btn ghost" data-act="lenAgain">New reading</button></div>';
    return h;
  }
  // save a rune or Lenormand reading: a note and done (tarot keeps its fuller panel)
  function sysJournalRow(j, i) {
    var thumb = '', names = '';
    if (j.sys === 'runes' && window.Runes) { var f = j.runes.filter(function (r) { return r.face !== false; }); thumb = f.length ? '<img class="rune-stone mini" src="' + Runes.stone(runeSet().id, f[0].i, true) + '" alt="">' : ''; names = f.map(function (r) { return runeText(r.i).name + (r.merk ? ' (merk.)' : ''); }).join(' · '); }
    if (j.sys === 'crystals' && window.Crystals) { thumb = j.stones.length ? crysImg(j.stones[0].id, 'mini') : ''; names = j.stones.map(function (x) { return crysName(x.id); }).join(' · '); }
    if (j.sys === 'lenormand' && window.Lenormand) { thumb = '<span class="len-thumb">' + Lenormand.card(lenCard(j.len[0]), lenStyle()) + '</span>'; names = j.len.length > 9 ? 'All 36 cards' : j.len.map(function (n) { return lenCard(n).name; }).join(' · '); }
    return '<div class="item" data-act="openJournal" data-i="' + i + '"><div class="mini sys-mini">' + thumb + '</div><div class="grow"><div>' + esc(j.spreadName) + ' <span class="small muted">· ' + sysLabel(j.sys) + '</span></div>' +
      '<div class="small muted">' + new Date(j.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + (j.about && !privOn() ? ' · ' + esc(j.about) : '') + (j.q && !privOn() ? ' · “' + esc(j.q) + '”' : '') + '</div><div class="small accent">' + esc(names) + '</div>' + (j.note ? '<div class="small muted">✎</div>' : '') + '</div></div>';
  }
  /* ---------- My Journal: the first book on the shelf. Readings, dreams and free entries together, with
     patterns, search and filters. Lives in the app only (the website keeps nothing). ---------- */
  var JV = { q: '', kind: 'all', tag: '', day: '' };
  var JR_PROMPTS = ['What has been on your mind most this week?', 'What are you grateful for today?', 'What would you tell yourself a year ago?',
    'What is something you keep putting off, and why?', 'Describe a moment today you want to remember.', 'What drained you lately, and what filled you back up?',
    'What are you hoping for right now?', 'Who made a difference to you recently?', 'What did you learn about yourself this month?',
    'What would make tomorrow a good day?', 'What are you holding on to that you could let go of?', 'Where did you feel most like yourself this week?',
    'What question do you wish someone would ask you?', 'What is something small that went right?', 'What does rest look like for you right now?'];
  var NOTE_MOODS = [['calm', 'Calm'], ['happy', 'Happy'], ['hopeful', 'Hopeful'], ['tired', 'Tired'], ['anxious', 'Anxious'], ['sad', 'Sad'], ['angry', 'Angry'], ['proud', 'Proud']];
  function noteMoodName(k) { var m = NOTE_MOODS.concat(DREAM_MOODS).filter(function (x) { return x[0] === k; })[0]; return m ? m[1] : ''; }
  function dreamTime(d) { if (d.at) return d.at; var p = (d.d || '').split('-'); return p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2], 8).getTime() : 0; }
  // every entry in one list, newest first, each with the words it can be found by
  function jrItems() {
    var out = [];
    (S.journal || []).forEach(function (j, i) {
      var kind = j.sys || 'tarot', names = [];
      if (!j.sys) names = j.cards.map(function (c) { var k = window.TarotData.byId(c.id); return k ? k.name : ''; });
      else if (j.sys === 'runes') names = j.runes.map(function (r) { var t = runeText(r.i); return t ? t.name : ''; });
      else if (j.sys === 'crystals') names = j.stones.map(function (x) { return crysName(x.id); });
      else if (j.sys === 'lenormand') names = j.len.map(function (n) { return lenCard(n).name; });
      out.push({ kind: kind, t: j.t, tags: j.tags || [], row: function () { return jReadingRow(j, i); }, words: [j.spreadName, j.q, j.about, j.note, j.later].concat(names, j.tags || []).join(' ') });
    });
    (S.dreams || []).forEach(function (d) {
      out.push({ kind: 'dream', t: dreamTime(d), tags: [d.mood ? moodName(d.mood) : '', d.lucid ? 'Lucid' : '', d.rec ? 'Recurring' : ''].filter(Boolean),
        row: function () { return dreamRow(d).replace('data-act="dreamOpen"', 'data-act="jrDream"'); }, words: [dreamTitle(d), d.x, moodName(d.mood)].join(' ') });
    });
    (S.notes || []).forEach(function (n) {
      out.push({ kind: 'note', t: n.t, tags: (n.tags || []).concat(n.mood ? [noteMoodName(n.mood)] : []), row: function () { return noteRow(n); }, words: [n.title, n.x, n.prompt, noteMoodName(n.mood)].concat(n.tags || []).join(' ') });
    });
    return out.sort(function (a, b) { return b.t - a.t; });
  }
  function noteTitle(n) { if (n.title && n.title.trim()) return n.title.trim(); var w = (n.x || '').trim().split(/\s+/); return w[0] ? w.slice(0, 7).join(' ') + (w.length > 7 ? '…' : '') : 'Untitled entry'; }
  function noteRow(n) {
    return '<div class="item" role="button" data-act="noteOpen" data-id="' + n.id + '"><div class="mini jr-ic">' + Icon('book') + '</div><div class="grow"><div>' + esc(noteTitle(n)) + ' <span class="small muted">· Entry</span></div>' +
      '<div class="small muted">' + new Date(n.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + (n.mood ? ' · ' + esc(noteMoodName(n.mood)) : '') + '</div>' +
      ((n.tags || []).length ? '<div class="small accent">' + n.tags.map(esc).join(' · ') + '</div>' : '') + '</div><div class="chev">›</div></div>';
  }
  function jrCountLine() {
    var r = (S.journal || []).length, d = (S.dreams || []).length, n = (S.notes || []).length;
    var parts = [[r, 'reading'], [d, 'dream'], [n, 'entry', 'entries']].filter(function (x) { return x[0]; }).map(function (x) { return x[0] + ' ' + (x[0] === 1 ? x[1] : x[2] || x[1] + 's'); });
    return parts.length ? parts.join(' · ') : 'Readings, dreams and your own entries, all in one place';
  }
  function dayKeyOf(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // days in a row (ending today or yesterday) with at least one entry
  function jrStreak(days) {
    var n = 0, d = new Date(); d.setHours(12, 0, 0, 0);
    if (!days[dayKeyOf(d.getTime())]) d.setDate(d.getDate() - 1);
    while (days[dayKeyOf(d.getTime())]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function jrCalendar(days) {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), len = new Date(y, m + 1, 0).getDate();
    var h = '<div class="jr-cal-h small muted">' + now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</div><div class="jr-cal">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (x) { return '<b>' + x + '</b>'; }).join('');
    for (var i = 0; i < first; i++) h += '<span></span>';
    for (var dd = 1; dd <= len; dd++) {
      var k = y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + dd).slice(-2), n = days[k] || 0;
      h += n ? '<button class="on' + (JV.day === k ? ' sel' : '') + (n > 2 ? ' lots' : '') + '" data-act="jrDay" data-id="' + k + '">' + dd + '</button>' : '<span' + (dd === now.getDate() ? ' class="today"' : '') + '>' + dd + '</span>';
    }
    return h + '</div>';
  }
  // what keeps coming back: cards, runes, stones, dream symbols and moods
  function jrPatterns(items) {
    var days = {}; items.forEach(function (it) { var k = dayKeyOf(it.t); days[k] = (days[k] || 0) + 1; });
    var count = function (arr) { var c = {}; arr.forEach(function (x) { if (x) c[x] = (c[x] || 0) + 1; }); return Object.keys(c).map(function (k) { return [k, c[k]]; }).filter(function (x) { return x[1] > 1; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5); };
    var cards = [], runes = [], stones = [], len = [], syms = [], moods = [];
    (S.pulls || []).forEach(function (p) { var c = window.TarotData.byId(p.id); if (c) cards.push(c.name); });
    if (!cards.length) (S.journal || []).forEach(function (j) { if (!j.sys) j.cards.forEach(function (c) { var k = window.TarotData.byId(c.id); if (k) cards.push(k.name); }); });
    (S.journal || []).forEach(function (j) {
      if (j.sys === 'runes') j.runes.forEach(function (r) { var t = runeText(r.i); if (t) runes.push(t.name); });
      if (j.sys === 'crystals') j.stones.forEach(function (x) { stones.push(crysName(x.id)); });
      if (j.sys === 'lenormand' && j.len.length <= 9) j.len.forEach(function (n) { len.push(lenCard(n).name); });
    });
    (S.dreams || []).forEach(function (d) { dreamSymbols(d.x).forEach(function (i) { syms.push(window.DreamText[i].name); }); if (d.mood) moods.push(moodName(d.mood)); });
    (S.notes || []).forEach(function (n) { if (n.mood) moods.push(noteMoodName(n.mood)); });
    var streak = jrStreak(days), month = Object.keys(days).filter(function (k) { return k.slice(0, 7) === dayKeyOf(Date.now()).slice(0, 7); }).reduce(function (a, k) { return a + days[k]; }, 0);
    var h = '<div class="jr-stats"><div><b>' + streak + '</b><span>day' + (streak === 1 ? '' : 's') + ' in a row</span></div><div><b>' + month + '</b><span>this month</span></div><div><b>' + items.length + '</b><span>in all</span></div></div>';
    h += jrCalendar(days);
    var line = function (label, list) { return list.length ? '<p class="jr-pat"><b>' + label + '</b> ' + list.map(function (x) { return '<button class="chip" data-act="jrFind" data-id="' + esc(x[0]) + '">' + esc(x[0]) + ' <i>×' + x[1] + '</i></button>'; }).join('') + '</p>' : ''; };
    var pats = line('Cards that keep coming up', count(cards)) + line('Runes', count(runes)) + line('Stones', count(stones)) + line('Lenormand', count(len)) + line('In your dreams', count(syms)) + line('Moods', count(moods));
    h += pats || '<p class="small muted">Patterns show up here once a card, symbol or mood comes back more than once.</p>';
    return h;
  }
  function jrListHTML() {
    var items = jrItems(), q = JV.q.trim().toLowerCase();
    var shown = items.filter(function (it) {
      if (JV.kind === 'readings' && !/^(tarot|runes|crystals|lenormand)$/.test(it.kind)) return false;
      if (JV.kind !== 'all' && JV.kind !== 'readings' && it.kind !== JV.kind) return false;
      if (JV.tag && it.tags.indexOf(JV.tag) < 0) return false;
      if (JV.day && dayKeyOf(it.t) !== JV.day) return false;
      if (q && (it.words || '').toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (!items.length) return '<p class="small muted center">Nothing here yet. Save a reading, write down a dream, or start an entry, and it lands here.</p>';
    if (!shown.length) return '<p class="small muted center">Nothing matches that. <button class="linkish" data-act="jrClear">Show everything</button></p>';
    var h = '', month = '';
    shown.forEach(function (it) {
      var m = new Date(it.t).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      if (m !== month) { if (month) h += '</div>'; month = m; h += '<h3 class="jr-month">' + esc(m) + '</h3><div class="panel reading-list">'; }
      h += it.row();
    });
    return h + '</div>' + (JV.q || JV.kind !== 'all' || JV.tag || JV.day ? '<p class="center small muted">' + shown.length + ' of ' + items.length + ' · <button class="linkish" data-act="jrClear">Show everything</button></p>' : '');
  }
  function journalHTML() {
    var h = '<div class="stage-in book-view jr-view"><div class="rd-bar"><button class="iconbtn back" data-act="stageClose" aria-label="Back to the library">' + BACK_SVG + '</button><span class="rd-where small muted">My Journal</span></div>';
    h += '<h1 class="rd-title center">My Journal</h1>';
    if (locked()) return h + lockHTML() + '</div>';
    if (privOn()) return h + '<div class="panel center small muted">Your journal is hidden while private mode is on.</div></div>';
    h += '<div class="jr-new"><button class="btn" data-act="noteNew">New entry</button><button class="btn ghost" data-act="jrGo" data-id="dreams">Write down a dream</button><button class="btn ghost" data-act="jrGo" data-id="tarot">Do a reading</button></div>';
    var items = jrItems();
    if (items.length) {
      h += foldHTML('jr-patterns', 'Patterns', 'What keeps coming back', '<div class="panel">' + jrPatterns(items) + '</div>', true);
      var tags = {}; items.forEach(function (it) { it.tags.forEach(function (t) { tags[t] = 1; }); });
      h += '<input id="jrSearch" type="search" autocomplete="off" placeholder="Search a card, a word, a dream…" value="' + esc(JV.q) + '">';
      h += '<div class="chips jr-kinds">' + [['all', 'All'], ['readings', 'Readings'], ['tarot', 'Tarot'], ['runes', 'Runes'], ['crystals', 'Crystals'], ['lenormand', 'Lenormand'], ['dream', 'Dreams'], ['note', 'Entries']].filter(function (k) {
        return k[0] === 'all' || k[0] === 'readings' || items.some(function (it) { return it.kind === k[0]; });
      }).map(function (k) { return '<button class="chip' + (JV.kind === k[0] ? ' on' : '') + '" data-act="jrKind" data-id="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
      var tl = Object.keys(tags).sort();
      if (tl.length) h += '<div class="chips jr-tags">' + tl.map(function (t) { return '<button class="chip sm' + (JV.tag === t ? ' on' : '') + '" data-act="jrTag" data-id="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
      if (JV.day) h += '<p class="small center">Showing ' + esc(new Date(JV.day + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })) + ' · <button class="linkish" data-act="jrDay" data-id="' + JV.day + '">all days</button></p>';
    }
    h += '<div id="jrList">' + jrListHTML() + '</div>';
    h += '<h2>Keep it safe</h2><div class="panel jr-safe">' +
      '<div class="toggle"><div>PIN lock<div class="small muted">' + (S.pin ? 'On: your journal and details ask for your PIN' : 'Keep your journal behind a PIN') + '</div></div><div class="switch' + (S.pin ? ' on' : '') + '" data-act="pinStart"></div></div>' +
      '<div class="btns"><button class="btn ghost sm" data-act="backupStart">Back up everything</button><button class="btn ghost sm" data-act="exportPdf">Print or save as PDF</button></div>' +
      '<p class="small muted">Your journal stays on this phone and is never sent anywhere. A backup is a locked file you can keep somewhere safe and restore on a new phone.</p></div>';
    return h + '</div>';
  }
  function jrRefresh(keepScroll) { var st = $('#stage'); if (!st || !st.querySelector('.jr-view')) return; var y = st.scrollTop; stage(journalHTML()); if (keepScroll !== false) st.scrollTop = y; }
  // a free entry: write without a reading, with a mood, tags and a prompt if you want one
  var NE = null;
  function noteEditHTML() {
    var n = NE, isNew = !n.id;
    var h = '<div class="stage-in book-view jr-view"><div class="rd-bar"><button class="iconbtn back" data-act="noteBack" aria-label="Back to the journal">' + BACK_SVG + '</button><span class="rd-where small muted">' + (isNew ? 'New entry' : new Date(n.t).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })) + '</span></div>';
    h += '<input id="neTitle" class="ne-title" placeholder="Title (optional)" value="' + esc(n.title || '') + '">';
    h += '<div class="ne-prompt"><span class="small accent">' + esc(n.prompt || 'Write anything. Or tap for a prompt.') + '</span> <button class="linkish small" data-act="notePrompt">' + (n.prompt ? 'Another' : 'Give me a prompt') + '</button></div>';
    h += '<textarea id="neText" rows="10" placeholder="Start writing…">' + esc(n.x || '') + '</textarea>';
    h += '<div class="small muted">How are you feeling?</div><div class="chips">' + NOTE_MOODS.map(function (m) { return '<button class="chip' + (n.mood === m[0] ? ' on' : '') + '" data-act="noteMood" data-id="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="small muted">What’s it about? (tap any)</div><div class="chips tags">' + JOURNAL_TAGS.map(function (t) { var on = (n.tags || []).indexOf(t) >= 0; return '<button class="chip' + (on ? ' on' : '') + '" data-act="noteTag" data-id="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    h += '<div class="btns">' + (isNew ? '' : '<button class="btn ghost" data-act="noteDelete">Delete</button>') + '<button class="btn" data-act="noteSave">Save</button></div>';
    return h + '</div>';
  }
  function noteKeep() { if (!NE) return; var t = $('#neTitle'), x = $('#neText'); if (t) NE.title = t.value; if (x) NE.x = x.value; }

  // the website keeps your details in this browser only: on a shared or library computer, wipe them before you go
  function clearSiteHTML() {
    return '<div class="panel clear-site"><b>On a shared computer?</b><p class="small muted">Your birth details and settings are kept in this browser only, never sent anywhere. Clear them before you leave a library or borrowed computer.</p>' +
      '<div class="btns"><button class="btn ghost sm" data-act="clearSite">Clear my details from this browser</button></div></div>';
  }
  function jReadingRow(j, i) {
    if (j.sys) return sysJournalRow(j, i);
      var first = window.TarotData.byId(j.cards[0].id);
      return '<div class="item" data-act="openJournal" data-i="' + i + '"><div class="mini">' + TH.cardHTML(first, { theme: themeOf(j.cards[0]), faceUp: true, reversed: j.cards[0].rev }) + '</div><div class="grow"><div>' + esc(j.spreadName) + '</div>' +
        '<div class="small muted">' + new Date(j.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + (j.q && !privOn() ? ' · “' + esc(j.q) + '”' : '') + '</div>' +
        '<div class="small accent">' + j.cards.map(function (c) { return esc(window.TarotData.byId(c.id).name); }).join(' · ') + '</div>' +
        (j.real || (j.tags && j.tags.length) || j.note ? '<div class="small muted">' + [j.real ? '✋︎ own deck' : ''].concat(j.tags || []).filter(Boolean).map(esc).join(' · ') + (j.note ? ' · ✎' : '') + (j.later ? ' · looked back' : '') + '</div>' : '') + '</div></div>';
  }
  function sysLabel(k) { return k === 'runes' ? 'Runes' : k === 'crystals' ? 'Crystals' : 'Lenormand'; }
  function sysJournalHTML(saved) {
    if (window.ARCHIVE) return '<p class="center small muted feel-hint">' + esc(FEEL_HINT) + '</p>';
    if (saved) return '<p class="center small muted">Saved to your journal.</p>';
    return '<h2>Journal it</h2><div class="panel journal-it deco">' + feelRow(SYSFEEL.v, 'sysFeel') + '<label for="jnote2" class="small accent">What does this bring to mind?</label><textarea id="jnote2" rows="3" placeholder="A line or two is plenty"></textarea><button class="btn block" data-act="sysSave">Save to journal</button></div>';
  }
  // the deck list for Lenormand, with "match my tarot deck" first
  // a section that folds open and shut; remembers its state (S.setOpen), and starts open when it holds what's in use
  function foldHTML(key, title, note, body, inUse) {
    var o = S.setOpen || {}, open = key in o ? o[key] : !!inUse;
    return '<details class="set-group" data-key="' + key + '"' + (open ? ' open' : '') + '><summary><span class="sg-t">' + esc(title) + '</span>' + (note ? '<span class="sg-n">' + esc(note) + '</span>' : '') + '</summary><div class="sg-body">' + body + '</div></details>';
  }
  function lenNoteOf(x) { var t = x.pairs && TH.get && TH.get(x.pairs); return (t && t.description) || x.note || ''; }
  function lenNameOf(x) { var t = x.pairs && TH.get && TH.get(x.pairs); return (t && t.name) || x.name; }
  function lenDeckButtons(act) {
    var auto = !S.lenOwn, m = lenMatch(), cur = lenStyle(), autoDeck = Lenormand.styleById(m || S.lenStyle || 'parlor').id;
    var h = '<button class="panel len-style' + (auto ? ' on' : '') + '" data-act="' + act + '" data-id="auto"><span class="len-fan">' + [1, 24, 31].map(function (n) { return Lenormand.card(lenCard(n), autoDeck); }).join('') + '</span><span class="grow"><b>Match my tarot deck</b><br><span class="small muted">' +
      (m ? esc(TH.current().name) + ' uses the ' + esc(Lenormand.styleById(m).name) + ' deck. It changes when you change tarot decks.' : 'Uses a matching deck when your tarot deck has one. ' + esc(TH.current().name) + ' doesn\u2019t yet, so this uses ' + esc(Lenormand.styleById(autoDeck).name) + '.') + '</span></span></button>';
    var one = function (x) {
      return '<button class="panel len-style' + (!auto && x.id === cur ? ' on' : '') + '" data-act="' + act + '" data-id="' + x.id + '"><span class="len-fan">' + [1, 24, 31].map(function (n) { return Lenormand.card(lenCard(n), x.id); }).join('') + '</span><span class="grow"><b>' + esc(lenNameOf(x)) + '</b><br><span class="small muted">' + esc(lenNoteOf(x)) + '</span></span></button>';
    };
    var man = window.THEME_MANIFEST || [], pos = function (x) { var i = man.indexOf(x.pairs); return i < 0 ? 99 : i; };
    var cust = Lenormand.STYLES.filter(function (x) { return x.painted; }).sort(function (a, b) { return pos(a) - pos(b); }), drawn = Lenormand.STYLES.filter(function (x) { return !x.painted; });
    var has = function (l) { return !auto && l.some(function (x) { return x.id === cur; }); };
    if (cust.length) h += foldHTML('len-custom', 'Custom Lenormand', '', cust.map(one).join(''), has(cust));
    return h + foldHTML('len-drawn', 'Simple Lenormand', '', drawn.map(one).join(''), has(drawn));
  }
  // Library: the Lenormand decks as a grid of card stacks, laid out like the tarot decks above them.
  // Painted decks follow their tarot partner's place and name; the chosen deck's note shows under its grid.
  function lenLibHTML() {
    var auto = !S.lenOwn, m = lenMatch(), cur = lenStyle(), man = window.THEME_MANIFEST || [];
    var nameOf = function (x) { var t = x.pairs && TH.get && TH.get(x.pairs); return (t && t.name) || x.name; };
    var stack = function (id, on, act, label) {
      return '<button class="len-box' + (on ? ' on' : '') + '" data-act="openLen" data-id="' + id + '" aria-label="' + esc(label) + '"><span class="lb-stack">' + Lenormand.card(lenCard(31), id === 'auto' ? Lenormand.styleById(m || S.lenStyle || 'parlor').id : id) + '</span><span class="lb-name">' + esc(label) + '</span></button>';
    };
    var cust = Lenormand.STYLES.filter(function (x) { return x.painted; }).sort(function (a, b) { var ia = man.indexOf(a.pairs), ib = man.indexOf(b.pairs); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    var drawn = Lenormand.STYLES.filter(function (x) { return !x.painted; });
    var has = function (l) { return !auto && l.some(function (x) { return x.id === cur; }); };
    var note = function (l) { var x = !auto && l.filter(function (y) { return y.id === cur; })[0]; return x ? '<p class="small muted lb-note"><b>' + esc(nameOf(x)) + '</b> · ' + esc(lenNoteOf(x)) + '</p>' : ''; };
    var grid = function (l) { return '<div class="box-grid len-grid">' + l.map(function (x) { return stack(x.id, !auto && x.id === cur, 'lenStyleLib', nameOf(x)); }).join('') + '</div>'; };
    var h = '<div class="panel len-style' + (auto ? ' on' : '') + '" data-act="lenStyleLib" data-id="auto" role="button"><span class="grow"><b>Match my tarot deck</b><br><span class="small muted">' +
      (m ? esc(TH.current().name) + ' uses its own Lenormand deck. It changes when you change tarot decks.' : esc(TH.current().name) + ' has no Lenormand deck yet, so this uses ' + esc(Lenormand.styleById(Lenormand.styleById(S.lenStyle || 'parlor').id).name) + '.') + '</span></span>' + (auto ? '<span class="accent">✓</span>' : '') + '</div>';
    if (cust.length) h += foldHTML('len-custom', 'Custom Lenormand', '', grid(cust), has(cust));
    return h + foldHTML('len-drawn', 'Simple Lenormand', '', grid(drawn), has(drawn));
  }
  function lenStylesHTML() { return '<h2 class="center">Lenormand decks</h2>' + lenDeckButtons('lenStyle'); }

  screens.tarot = function () {
    var rsys = readSystems(); if (rsys.length && !rsys.some(function (x) { return x[0] === (S.sys || 'tarot'); })) S.sys = rsys[0][0];
    if (S.sys === 'runes' && window.Runes) return runesScreen();
    if (S.sys === 'crystals' && CRYS_ON) return crystalsScreen();
    if (S.sys === 'lenormand' && window.Lenormand) return lenScreen();
    if (S.sys === 'dreams' && window.DreamText) return dreamsScreen();
    var sp = spreadById(R.spreadId), n = sp.positions.length;
    // once cards are dealt (or being chosen), the header shrinks to one bar so the whole spread fits on screen
    if (R.draw || R.fan) {
      var hc = '<div class="spread-bar"><div class="mini-wrap" data-act="spreadAbout" role="button" aria-label="How to read ' + esc(sp.name) + '">' + miniLayout(sp, 30) + '</div>' +
        '<div class="grow" data-act="spreadAbout"><div class="sb-name">' + esc(sp.name) + '</div><div class="small muted">' + n + ' card' + (n > 1 ? 's' : '') + ' · tap for how to read it</div></div>' +
        '<button class="iconbtn" data-act="spreadPicker">Change</button><button class="iconbtn" data-act="recToggle" aria-label="Recording mode">' + '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>' + '</button><button class="iconbtn hide-clean" data-act="roomSheet" aria-label="Reading table">' + TABLE_ICON + '</button>' + liveBtn() + '</div>' + liveBar();
      if (R.fan) return hc + (R.question ? '<p class="center"><i>“' + esc(R.question) + '”</i></p>' : '') + (use3d() ? fan3dHTML(sp) : fanHTML(sp));
      return tarotDealt(sp, n, hc);
    }
    var h = '<div class="topbar"><h1>Tarot</h1><div class="row" style="gap:6px">' + '<button class="iconbtn" data-act="recToggle" aria-label="Recording mode">' + '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>' + '</button><button class="iconbtn hide-clean" data-act="roomSheet" aria-label="Reading table">' + TABLE_ICON + '</button>' + liveBtn() + '</div></div>' + liveBar() + guideHint();
    var fresh = !R.draw && !R.fan && !R.real, guided = R.ask && R.ask.spread === R.spreadId;
    // reading-with and topic side by side when both are there
    if (fresh && !guided) { var ss = sysSeg(); h += ss ? '<div class="pick-row">' + ss + topicSelHTML() + '</div>' + askEntryHTML() : topicTiles(); }
    else h += sysSeg();
    if (fresh && guided) h += '<div class="panel row ask-note"><div class="grow"><div class="small muted">Guided</div><div>You’re feeling <b>' + esc(R.ask.moodText) + '</b> about ' + esc(R.ask.areaText) + '. This spread fits.</div></div><button class="iconbtn" data-act="askClear" aria-label="Back to topics">✕</button></div>';
    // the chosen spread, with a way to learn about it or change it
    h += '<div class="panel row spread-pick deco"><div class="mini-wrap" data-act="spreadAbout">' + miniLayout(sp, 56) + '</div>' +
      '<div class="grow" data-act="spreadAbout"><div class="small muted">' + esc(groupName(sp.cat)) + ' · ' + n + ' card' + (n > 1 ? 's' : '') + '</div><h3>' + esc(sp.name) + '</h3><div class="small muted">' + esc(sp.blurb) + '</div></div></div>' +
      '<div class="btns" style="margin-top:0"><button class="btn ghost sm" data-act="spreadAbout">How to read it</button><button class="btn ghost sm" data-act="spreadPicker">Change spread</button></div>' +
      (sp.free && !R.draw && !R.fan ? '<div class="panel row free-count"><div class="grow small">How many cards?</div><button class="iconbtn" data-act="freeAdj" data-d="-1" aria-label="Fewer">−</button><b class="fc-n">' + n + '</b><button class="iconbtn" data-act="freeAdj" data-d="1" aria-label="More">+</button></div>' : '');
    if (!R.draw && R.fan) return h + (R.question ? '<p class="center"><i>“' + esc(R.question) + '”</i></p>' : '') + fanHTML(sp);
    if (!R.draw && R.real) return h + (R.question ? '<p class="center"><i>“' + esc(R.question) + '”</i></p>' : '') + realHTML(sp);
    if (!R.draw) {
      h += no3dNote();
      var tp = topicById(R.topic);
      h += '<label for="q">Your question (optional)</label><input id="q" placeholder="' + esc(tp && tp.spread === R.spreadId ? tp.ask : 'What do I need to know about…') + '" value="' + esc(R.question) + '">';
      if (use3d()) h += t3dHost('Tap the deck to shuffle');
      else h += '<div class="table-stage deck-stage"><div class="mat-hint">Tap the deck to shuffle</div><div id="deck" class="hero-card deck-stack" data-act="draw" role="button" tabindex="0" aria-label="Shuffle the deck" style="width:38%;--back:' + backCssSmall().replace(/"/g, '&quot;') + '"><i></i><i></i><i></i>' + washCards() + TH.cardHTML(window.TarotData.DECK[0], { cls: 'tap', attrs: ' data-act="draw" role="button" aria-label="Shuffle the deck"' }) + '</div></div>';
      h += '<button class="btn block" data-act="draw">Shuffle</button>';
      h += '<div class="panel row real-entry" data-act="realStart" role="button"><div class="real-ico" aria-hidden="true">' + Icon('hand') + '</div><div class="grow"><div>Log a real pull</div><div class="small muted">Read with your own deck? Enter the cards you drew and get the same reading here.</div></div><span class="muted">›</span></div>';
      h += '<p class="link-row"><button class="btn ghost sm" data-act="learnTarot">Learn to read tarot ›</button></p>';
      return h;
    }
    return tarotDealt(sp, n, h);
  };
  function tarotDealt(sp, n, h) {
    if (R.topic === 'own' && R.topicOwn) h += '<p class="center small muted">About: ' + esc(R.topicOwn) + '</p>';
    if (R.question) h += '<p class="center"><i>“' + esc(R.question) + '”</i></p>';
    if (R.isReal) h += '<p class="center small accent">✋︎ From your own deck</p>';
    h += no3dNote();
    var cut = -1;
    if (use3d()) {
      R.small = n > 6;
      h += t3dHost('Tap a card to turn it · tap again to lean in · pinch to zoom', true); cut = h.length;
    } else h += layoutSpread(sp);
    function done(x) { return cut < 0 ? x : x.slice(0, cut) + drawerHTML(x.slice(cut), all) ; }
    if (R.small) h += focusStrip(sp);
    var left = R.revealed.filter(function (x) { return !x; }).length, all = left === 0;
    if (!all) {
      if (R.mode === 'step') h += stepPanel(sp);
      else if (n === 1) h += '<p class="center muted small">Tap the card to turn it over</p>';
      else {
        h += '<p class="center muted small">' + (left === n ? 'How do you want to turn them over?' : 'Tap a card, or:') + '</p>';
        h += '<div class="btns"><button class="btn ghost" data-act="revealStep">One by one</button>' + (left > 1 ? '<button class="btn ghost" data-act="revealAll">Reveal all</button>' : '') + '</div>';
      }
      h += '<div class="btns"><button class="btn ghost" data-act="newReading">Start over</button></div>';
      return done(h);
    }
    h += storyBtn('storyTarot');
    if (aboutOther(R.question, R.topic === 'love' || sp.cat === 'love' || (R.ask && /people/.test(R.ask.areaText)))) h += otherNote();
    if (sp.yesNo) h += '<div class="panel center"><h3>' + (R.draw[0].reversed ? 'Leans no' : 'Leans yes') + '</h3><p class="small muted">' + esc(R.draw[0].card.name) + (R.draw[0].reversed ? ' reversed' : ' upright') + '</p></div>';
    h += '<div class="reading-list panel">' + R.draw.map(function (d, i) {
      return '<div class="item" data-act="cardInfo" data-i="' + i + '" role="button"><div class="num">' + (i + 1) + '</div><div class="grow"><div class="small muted">' + esc(d.position.label) + ' · ' + esc(d.position.hint) + '</div><div>' + esc(d.card.name) + (d.reversed ? ' <span class="small muted">(reversed)</span>' : '') + '</div><div class="small accent">' + esc(d.card.keywords) + '</div>' + (recentCount(d.card.id, 14) >= 3 ? '<div class="small stalker-inline">' + ordinal(recentCount(d.card.id, 14)) + ' pull in two weeks</div>' : '') + '</div></div>';
    }).join('') + '</div>';
    (R.clar || []).forEach(function (c) {
      h += '<div class="panel clar-card item" data-act="clarOpen" data-k="' + c.k + '" role="button"><div class="num">+</div><div class="grow"><div class="small muted">Clarifier for ' + esc(R.draw[c.i].position.label) + '</div><div>' + esc(c.card.name) + (c.reversed ? ' <span class="small muted">(reversed)</span>' : '') + '</div><div class="small accent">' + esc(c.card.keywords) + '</div></div></div>';
    });
    h += '<div class="btns"><button class="btn ghost" data-act="clarifyAsk">Draw a clarifier</button></div>';
    if (n > 1) h += readingTogether(sp);
    if (!R.saved) h += journalPanel(); else h += '<p class="center small muted">Saved to your journal' + (R.jBack ? ' · we’ll bring it back ' + (R.jBack === 7 ? 'in a week' : 'in a month') : '') + '</p>';
    h += (window.ARCHIVE ? '' : '<div class="btns"><button class="btn ghost" data-act="shareReading">Share</button></div>') +
      '<div class="btns" style="margin-top:8px"><button class="btn block" data-act="newReading">New reading</button></div>';
    return done(h);
  };
  // the 3D reading's drawer: a short strip under the full-height table; swipe it up to read over the table
  function drawerHTML(inner, all) {
    var open = !!R.drawerOpen;
    return '<div class="t3d-drawer' + (open ? ' open' : '') + '" id="t3d-drawer"><div class="dr-grab" data-act="drawerToggle" role="button" aria-expanded="' + open + '" aria-label="' + (open ? 'Show the table' : 'Show the reading') + '"><i></i><span>' +
      (open ? 'Swipe down for the table' : all ? 'Swipe up for the reading' : 'Swipe up for more') + '</span></div><div class="dr-body">' + inner + '</div></div>';
  }
  // after each render: the drawer lives on the page itself (not inside the screen's fade), and the table fills the space above its strip
  function placeDrawer(prev) {
    var dr = $('#app #t3d-drawer'), host = $('#t3d-host');
    if (!dr || !host) return;
    document.body.appendChild(dr);
    if (prev) { dr.querySelector('.dr-body').scrollTop = prev.top; }
    fitTable();
  }
  function fitTable() {
    var dr = $('body > #t3d-drawer'), host = $('#t3d-host'); if (!dr || !host) return;
    var tabs = $('nav.tabs'), tabH = tabs ? tabs.offsetHeight : 0;
    dr.style.bottom = tabH + 'px';
    var was = dr.classList.contains('open'); if (was) dr.classList.add('measure');
    var cap = Math.round(innerHeight * .34), peek = Math.min(dr.scrollHeight, cap);
    dr.classList.toggle('fits', dr.scrollHeight <= cap);
    dr.classList.remove('measure');
    var top = host.getBoundingClientRect().top + scrollY;
    var hgt = Math.max(300, innerHeight - top - peek - tabH);
    if (Math.abs(host.offsetHeight - hgt) > 2) { host.style.height = hgt + 'px'; if (window.Table3D) Table3D.resize(); }
    dr.style.setProperty('--peek', peek + 'px');
  }
  function setDrawer(open) {
    var dr = $('body > #t3d-drawer'); if (!dr) return; R.drawerOpen = open;
    dr.classList.toggle('open', open); var g = dr.querySelector('.dr-grab'); g.setAttribute('aria-expanded', open); g.setAttribute('aria-label', open ? 'Show the table' : 'Show the reading');
    g.querySelector('span').textContent = open ? 'Swipe down for the table' : 'Swipe up for the reading';
    if (!open) dr.querySelector('.dr-body').scrollTop = 0;
  }
  window.addEventListener('resize', function () { fitTable(); });
  // swipe on the handle (or down on the reading when it's scrolled to the top)
  (function () {
    var y0 = null, onGrab = false;
    document.addEventListener('touchstart', function (e) { var dr = e.target.closest && e.target.closest('#t3d-drawer'); if (!dr) { y0 = null; return; } onGrab = !!e.target.closest('.dr-grab'); var b = dr.querySelector('.dr-body'); y0 = (onGrab || (dr.classList.contains('open') && b.scrollTop <= 0) || !dr.classList.contains('open')) ? e.touches[0].clientY : null; }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (y0 == null) return; var dy = e.touches[0].clientY - y0, dr = $('body > #t3d-drawer'); if (!dr) return;
      if (dy < -40 && !dr.classList.contains('open')) { setDrawer(true); y0 = null; }
      else if (dy > 50 && dr.classList.contains('open') && (onGrab || dr.querySelector('.dr-body').scrollTop <= 0)) { setDrawer(false); y0 = null; }
    }, { passive: true });
  })();

  // big spreads: a swipeable strip with every position's full name, and its card once turned over
  function focusStrip(sp) {
    return '<div class="focus-strip" role="list">' + R.draw.map(function (d, i) {
      var up = R.revealed[i];
      return '<button class="fs-item' + (up ? ' up' : '') + '" data-act="focusPos" data-i="' + i + '" role="listitem"><b>' + (i + 1) + '</b><span class="fs-l">' + esc(d.position.label) + '</span>' +
        '<span class="fs-c">' + (up ? esc(d.card.name) + (d.reversed ? ' ↺' : '') : 'face down') + '</span></button>';
    }).join('') + '</div>';
  }
  // revealing one by one: bring the next card into view (the 3D camera leans in, the flat table scrolls to it)
  function followNext() {
    if (R.mode !== 'step' || !R.draw) return;
    var i = R.revealed.indexOf(false); if (i < 0) return;
    if (window.Table3D && Table3D.active()) { Table3D.focus(i); return; }
    var el = document.querySelectorAll('.spread .slot')[i]; if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function showStep() { var el = document.querySelector('.panel.step') || document.querySelector('h2'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

  // one card at a time: what the position means, then the card, then on to the next
  function stepPanel(sp) {
    var i = R.revealed.indexOf(false), shown = R.stepShown;
    if (shown != null && R.revealed[shown]) {
      var d = R.draw[shown], next = R.revealed.indexOf(false);
      return '<div class="panel step fade-in"><div class="small muted">Card ' + (shown + 1) + ' of ' + R.draw.length + ' · ' + esc(d.position.label) + '</div>' +
        '<h3>' + esc(d.card.name) + (d.reversed ? ' <span class="small muted">(reversed)</span>' : '') + '</h3>' + stalkerBadge(d.card) +
        '<p class="small muted">' + esc(d.position.hint) + '</p><p class="small accent">' + esc(d.card.keywords) + '</p>' +
        '<p>' + esc(d.reversed ? d.card.reversed : d.card.upright) + '</p>' +
        '<div class="btns"><button class="btn ghost" data-act="cardInfo" data-i="' + shown + '">More</button>' +
        (next >= 0 ? '<button class="btn" data-act="stepNext">Next card</button>' : '') + '</div></div>';
    }
    var p = sp.positions[i];
    return '<div class="panel step fade-in"><div class="small muted">Card ' + (i + 1) + ' of ' + R.draw.length + '</div><h3>' + esc(p.label) + '</h3>' +
      '<p class="small muted">' + esc(p.hint) + '</p><div class="btns"><button class="btn" data-act="stepFlip">Turn it over</button></div></div>';
  }

  // patterns across the whole spread, in plain words
  var RANK_MEANING = { 1: 'new beginnings (Aces)', 2: 'balance and choices (Twos)', 3: 'growth and teamwork (Threes)', 4: 'stability, or standing still (Fours)', 5: 'conflict and change (Fives)', 6: 'harmony and repair (Sixes)', 7: 'challenge and assessment (Sevens)', 8: 'movement and mastery (Eights)', 9: 'nearing completion (Nines)', 10: 'the end of a cycle (Tens)' };
  var SUIT_MEANING = { wands: 'Wands: action, drive and passion', cups: 'Cups: feelings and relationships', swords: 'Swords: thoughts, conflict and truth', pentacles: 'Pentacles: money, work, body and home' };
  // a reading about someone else: the cards speak to your side of it, not to what's in the other person
  var OTHER_RE = /\b(he|she|him|her|his|hers|they|them|their|ex|partner|boyfriend|girlfriend|bf|gf|husband|wife|spouse|crush|lover|someone|somebody|soulmate|the one|relationship|dating|date)\b/i;
  function aboutOther(q, love) { return !!love || OTHER_RE.test(q || ''); }
  function otherNote(what) {
    return '<div class="panel other-note"><p><b>A note on readings about another person.</b> The ' + (what || 'cards') + ' speak to your side of things: what you feel, what you notice, what you might do. ' +
      'They can’t tell you what’s in someone else’s head or heart. Use the reading to get clear on yourself, and leave the big decisions about a real person to what they actually say and do.</p></div>';
  }
  function readingTogether(sp) {
    var n = R.draw.length, majors = 0, rev = 0, courts = 0, suits = { wands: 0, cups: 0, swords: 0, pentacles: 0 }, ranks = {};
    R.draw.forEach(function (d) {
      var c = d.card; if (d.reversed) rev++;
      if (c.arcana === 'major') majors++; else { suits[c.suit]++; if (c.court) courts++; else ranks[c.rank] = (ranks[c.rank] || 0) + 1; }
    });
    var notes = [];
    if (majors >= Math.max(2, Math.ceil(n / 2))) notes.push('<b>' + majors + ' of ' + n + ' are Major Arcana.</b> Big life themes are at work here, more than day-to-day details.');
    else if (majors === 0 && n >= 3) notes.push('<b>No Major Arcana.</b> This is about everyday choices you have a lot of control over.');
    var top = Object.keys(suits).sort(function (a, b) { return suits[b] - suits[a]; })[0];
    if (suits[top] >= Math.max(2, Math.ceil(n / 3)) && suits[top] > 1) notes.push('<b>Mostly ' + SUIT_MEANING[top].split(':')[0] + '</b> (' + suits[top] + ' cards). The energy is in ' + SUIT_MEANING[top].split(': ')[1] + '.');
    var missing = Object.keys(suits).filter(function (k) { return !suits[k]; });
    if (n >= 6 && missing.length && missing.length < 4) notes.push('<b>Missing:</b> ' + missing.map(function (k) { return SUIT_MEANING[k].split(':')[0]; }).join(', ') + '. Ask whether that part of life needs attention, or is simply not part of this question.');
    Object.keys(ranks).forEach(function (r) { if (ranks[r] >= 2) notes.push('<b>' + ranks[r] + ' cards share the number ' + r + ':</b> a theme of ' + RANK_MEANING[r] + '.'); });
    if (courts >= 2) notes.push('<b>' + courts + ' court cards.</b> Other people, or roles you play, are a big part of this.');
    if (rev >= Math.ceil(n / 2) && rev > 0) notes.push('<b>' + rev + ' reversed.</b> Energy may be blocked, delayed or turned inward. Look for what’s holding things back.');
    if (!notes.length) notes.push('A balanced spread: no single suit, number or kind of card dominates. Read each position on its own merits, then look at how neighbors connect.');
    return '<h2>Reading it together</h2><div class="panel together deco gilt">' + notes.map(function (x) { return '<p>' + x + '</p>'; }).join('') + elementBalance() +
      '<p class="small muted"><b>How this spread reads:</b> ' + esc(sp.howTo) + '</p></div>';
  }

  // how much of each element the drawn cards carry
  function elementBalance() {
    if (!window.Elements) return '';
    var count = {}; R.draw.forEach(function (d) { var e = Elements.ofCard(d.card); count[e] = (count[e] || 0) + 1; });
    var top = Elements.list.slice().sort(function (a, b) { return (count[b.id] || 0) - (count[a.id] || 0); })[0];
    return '<div class="el-balance">' + Elements.list.map(function (el) {
      var c = count[el.id] || 0;
      return '<div class="el-cell' + (c ? '' : ' none') + '" data-act="elementInfo" data-id="' + el.id + '" role="button" aria-label="' + el.name + ': ' + c + '">' + TH.elementCardHTML(el, { top: false, bottom: false }) + '<div class="el-n">' + c + '</div><div class="el-l">' + el.name + '</div></div>';
    }).join('') + '</div>' + (R.draw.length > 1 && count[top.id] > 1 ? '<p class="small"><b>Leaning ' + top.name + ':</b> ' + esc(top.gift) + '</p>' : '');
  }

  /* ---------- choosing your cards: the deck fanned out face down ---------- */
  // touch and sound together: each kind has its own feel (a Major lands heavier, a reversed card drags)
  var BUZZ = { tick: 6, pick: 18, flip: 14, major: [30, 60, 45], rev: [10, 25, 10, 25, 20], shuffle: [6, 20, 6, 20, 6, 20, 6, 20, 6, 20, 6], deal: [10, 80, 10, 80, 10] };
  function haptic(kind) {
    if (S.sound !== false && window.ArcanaSound) ArcanaSound.play(kind);
    if (S.buzz === false) return;
    try { if (window.ArcanaHaptics) { ArcanaHaptics.feel(kind); return; } } catch (e) { }
    if (window.ARCHIVE && kind === 'tick') return; // in a browser, a buzz for every card passed under the finger stutters the fan
    try { if (navigator.vibrate) navigator.vibrate(BUZZ[kind] || 30); } catch (e) { }
  }
  function flipFeel(card, rev) { haptic(card && card.arcana === 'major' ? 'major' : rev ? 'rev' : 'flip'); }
  var FAN_SPAN = 72, FAN_TOP = 52, FAN_R = 300; // degrees across the arc, card top, distance to the arc's pivot (px)
  // the fan shows the card back 78 times: give it one small ready-made picture, not a drawing the phone redraws per card
  // the card back as a picture source: a painted back is its own file; a drawn one is an SVG
  function backFile() { var b = TH.backTheme(TH.current()); return b.images && b.images.back ? b.base + b.images.back : ''; }
  function backSrc() { return backFile() || svgSrc(TH.backSVGString()); }
  function backCss() { var f = backFile(); return f ? 'url("' + new URL(f, document.baseURI).href + '")' : 'url("data:image/svg+xml,' + encodeURIComponent(TH.backSVGString()) + '")'; }
  // One small copy of the card back, shared by the fan, the shuffle wash and the deck stack.
  // A full 800x1200 painted back scaled down on dozens of moving cards makes the phone lag.
  var smallBack = {}, smallKeep = {};
  function backKey() { return TH.current().id + '|' + (S.back || ''); }
  // made once per deck/back: a small data-URL copy, kept decoded in memory so moving cards never reload it (a blob URL could reload and flicker)
  function warmBack() {
    var k = backKey();
    if (smallBack[k] !== undefined) return;
    smallBack[k] = false;
    loadImg(backSrc()).then(function (im) {
      if (!im) return; var c = document.createElement('canvas'); c.width = 240; c.height = 384; c.getContext('2d').drawImage(im, 0, 0, 240, 384);
      var url; try { url = c.toDataURL('image/webp', .85); } catch (e) { return; }
      if (url.indexOf('data:image/webp') !== 0) url = c.toDataURL('image/png');
      var keep = new Image(); keep.src = url; smallKeep[k] = keep;
      var done = function () {
        smallBack[k] = url;
        // only the resting deck takes the new copy right away; a fan or shuffle already moving keeps the image it started with
        if (backKey() === k) { var d = document.getElementById('deck'); if (d) d.style.setProperty('--back', 'url("' + url + '")'); }
      };
      if (keep.decode) keep.decode().then(done, done); else keep.onload = done;
    });
  }
  function backCssSmall() { var k = backKey(); if (smallBack[k]) return 'url("' + smallBack[k] + '")'; warmBack(); return backCss(); }
  function fanBack() { return backCssSmall(); }
  function fanHTML(sp) {
    var n = sp.positions.length, got = R.picked.length, back = fanBack();
    var h = '<div class="fan-head center"><div class="small muted">' + (got < n ? 'Choose card ' + (got + 1) + ' of ' + n + (got < n ? ' · ' + esc(sp.positions[got].label) : '') : 'Done') + '</div>' +
      '<div class="small muted">Slide along the cards, lift your finger on the one that calls to you</div></div>';
    h += '<div class="table-stage fan-stage"><div class="fan" id="fan" style="--back:' + back.replace(/"/g, '&quot;') + '">';
    R.fan.forEach(function (c, i) {
      var a = -FAN_SPAN / 2 + FAN_SPAN * i / (R.fan.length - 1), picked = R.picked.indexOf(i) >= 0;
      h += '<i class="fc' + (picked ? ' gone' : '') + '" style="--a:' + a.toFixed(2) + 'deg;--d:' + (i * 0.008).toFixed(3) + 's" data-i="' + i + '"></i>';
    });
    h += '</div><div class="fan-tray">' + sp.positions.map(function (p, i) { return '<div class="slot-mini' + (i < got ? ' filled' : '') + '"><b>' + (i + 1) + '</b><span>' + esc(p.label) + '</span></div>'; }).join('') + '</div></div>';
    h += '<div class="btns"><button class="btn ghost sm" data-act="cancelFan">Back</button><button class="btn ghost sm" data-act="pickForMe">Choose for me</button></div>';
    setTimeout(bindFan, 0);
    return h;
  }
  function fanIndexAt(fan, x, y) {
    var r = fan.getBoundingClientRect(), px = r.left + r.width / 2, py = r.top + FAN_TOP + FAN_R; // the arc's pivot, far below
    var ang = Math.atan2(x - px, py - y) * 180 / Math.PI, n = R.fan.length;
    // the end cards sit at the screen's edges, where a thumb can't reach (and the phone's back gesture lives).
    // So the whole fan is reached a little inside the edges: the angle a finger 44px from the edge makes
    // counts as the last card, and the rest spread evenly in between.
    var lim = Math.min(FAN_SPAN / 2, Math.atan2(r.width / 2 - 44, Math.max(40, py - y)) * 180 / Math.PI);
    var i = Math.round((ang / lim + 1) / 2 * (n - 1));
    return Math.max(0, Math.min(n - 1, i));
  }
  function bindFan() {
    var fan = $('#fan'); if (!fan || fan._bound) return; fan._bound = true;
    var down = false;
    function lift(i) {
      if (i === R.lift) return;
      // skip cards already taken: lift the nearest free one
      if (i >= 0 && R.picked.indexOf(i) >= 0) { var j = i; while (j < R.fan.length && R.picked.indexOf(j) >= 0) j++; i = j < R.fan.length ? j : -1; }
      var old = fan.querySelector('.fc.up'); if (old) old.classList.remove('up');
      R.lift = i; if (i >= 0) { fan.querySelector('.fc[data-i="' + i + '"]').classList.add('up'); haptic('tick'); }
    }
    fan.addEventListener('pointerdown', function (e) { down = true; fan.setPointerCapture(e.pointerId); lift(fanIndexAt(fan, e.clientX, e.clientY)); });
    fan.addEventListener('pointermove', function (e) { if (down) lift(fanIndexAt(fan, e.clientX, e.clientY)); });
    fan.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      var i = R.lift; if (i < 0) return;
      var sp = spreadById(R.spreadId); if (R.picked.length >= sp.positions.length) return;
      R.picked.push(i); R.lift = -1; haptic('pick');
      var el = fan.querySelector('.fc[data-i="' + i + '"]'); el.classList.remove('up'); el.classList.add('taken');
      var slot = document.querySelectorAll('.fan-tray .slot-mini')[R.picked.length - 1]; if (slot) slot.classList.add('filled');
      var head = document.querySelector('.fan-head .small');
      if (head) head.textContent = R.picked.length < sp.positions.length ? 'Choose card ' + (R.picked.length + 1) + ' of ' + sp.positions.length + ' · ' + sp.positions[R.picked.length].label : 'Laying them out…';
      if (R.picked.length >= sp.positions.length) setTimeout(function () { finishPick(sp); }, 650);
    });
    fan.addEventListener('pointercancel', function () { down = false; lift(-1); });
  }
  function playShuffle(deck) {
    ['riffle', 'overhand', 'wash-on'].forEach(function (c) { deck.classList.remove(c); });
    void deck.offsetWidth;
    var st = window.Room ? Room.settings(S).shuffle : 'riffle';
    deck.classList.add(st === 'wash' ? 'wash-on' : st);
  }
  /* ---------- the 3D table ---------- */
  function use3d() {
    if (R.no3d || !window.Table3D || !window.Room || Room.settings(S).view === 'flat') return false;
    if (!Table3D.supported()) { R.no3d = true; R.no3dWhy = 'This phone’s web view has WebGL turned off'; return false; }
    return true;
  }
  function no3dNote() { return R.no3dWhy && Room.settings(S).view !== 'flat' ? '<p class="center small muted">3D table unavailable: ' + esc(R.no3dWhy) + '</p>' : ''; }
  var faceCache = {};
  function faceCanvas(d) {
    var k = (d.deck || TH.current().id) + '|' + d.card.id + '|' + (d.reversed ? 1 : 0);
    if (!faceCache[k]) faceCache[k] = (function () {
      // twice the old size, so card faces on the 3D table stay sharp up close
      var c = document.createElement('canvas'); c.width = 1024; c.height = 2048; var ctx = c.getContext('2d'); ctx.scale(2, 2048 / 819.2);
      return drawCard(ctx, d, 0, 0, 512, false, true).then(function () { return c; });
    })();
    return faceCache[k];
  }
  var backCache = {};
  function backCanvas() {
    var k = TH.current().id + '|' + (S.back || '');
    if (!backCache[k]) backCache[k] = loadImg(backSrc()).then(function (im) { if (!im) return null; var c = document.createElement('canvas'); c.width = 1024; c.height = 2048; c.getContext('2d').drawImage(im, 0, 0, 1024, 2048); return c; });
    return backCache[k];
  }
  function t3dHost(hint, tall, fn) {
    setTimeout(fn || mount3d, 0);
    return '<div class="t3d-wrap' + (tall ? ' tall' : '') + '" id="t3d-host"><div class="t3d-hint">' + hint + '</div><button class="t3d-btn" data-act="t3dHome" aria-label="Show the whole table">' + Icon('expand') + '</button></div>';
  }
  // one table from the closed deck to the finished reading; each phase just tells it where things stand
  function mount3d() {
    var host = $('#t3d-host'); if (!host) return;
    var sp = R.roomSp || spreadById(R.spreadId), t = TH.current(), n = sp.positions.length;
    if (!R.tableKey) R.tableKey = String(Date.now());
    var phase = R.draw ? 'reading' : R.fan ? 'fan' : 'deck';
    var o = {
      key: R.tableKey + '|' + sp.id + '|' + t.id + '|' + (S.back || ''), phase: phase, room: Room.settings(S), quality: 'high' /* "Living cards" off only stops card animations; it must not make the table blurry */, back: backCanvas(), n: n,
      layout: sp.positions.map(function (p, i) { return { x: p.x, y: p.y, cross: !!p.cross, label: (n > 3 ? (i + 1) + ' · ' : '') + p.label }; }),
      picked: phase === 'fan' ? R.picked.slice() : (R.lastPicked || []),
      onDeckTap: function () { actions.draw(); },
      onCandleTap: function () { actions.roomSheet(); },
      onBookTap: function () { openSheet(spreadAboutHTML(sp)); },
      onHover: function () { haptic('tick'); },
      onPick: function (i) { fan3dPick(sp, i); },
      onReveal: function (i) {
        R.revealed[i] = true; flipFeel(R.draw[i].card, R.draw[i].reversed);
        if (R.mode === 'step') R.stepShown = i;
        setTimeout(function () { render(); if (R.mode === 'step') showStep(); }, 750);
      },
      onOpen: function (i) { actions.cardInfo({ getAttribute: function () { return String(i); } }); },
      onDealTick: function () { if (S.sound !== false && window.ArcanaSound) ArcanaSound.play('tick'); }
    };
    if (LIVE.guest) { o.watch = true; o.onDeckTap = o.onCandleTap = o.onPick = o.onReveal = o.onHover = null; o.onBookTap = null; }
    if (phase === 'reading') {
      o.deal = !!R.justDealt;
      o.cards = R.draw.map(function (d, i) { return { spin: d.reversed && !TH.shareLayers(d.card, themeOf(d) || t).art, up: R.revealed[i], face: faceCanvas(d) }; });
      R.justDealt = false;
    }
    var ok = false;
    try { ok = Table3D.show(host, o); } catch (e) { R.no3dWhy = String(e && e.message || e).slice(0, 160); }
    if (!ok) { R.no3d = true; R.no3dWhy = R.no3dWhy || 'WebGL couldn’t start'; render(); return; }
    setTimeout(function () { var hint = $('.t3d-hint'); if (hint) hint.classList.add('gone'); }, 4500);
  }
  /* ---------- the 3D table for the card systems beyond tarot (crystals, Lenormand) ----------
     X is the system's reading state (CR or LR); cfg says what its deck and cards are. Same steps as tarot:
     tap the deck to shuffle, choose from the fan, the cards are dealt, tap to turn them. */
  function sysPhase(X) { return X.draw ? 'reading' : X.fan ? 'fan' : 'deck'; }
  function sysMount(X, cfg) {
    var host = $('#t3d-host'); if (!host) return;
    if (!X.tableKey) X.tableKey = String(Date.now());
    var phase = sysPhase(X), n = cfg.n;
    var o = {
      key: X.tableKey + '|' + cfg.sys + '|' + cfg.look + '|' + n, phase: phase, room: Room.settings(S), quality: 'high',
      back: cfg.back(), n: n, deckN: cfg.deckN, cardW: cfg.cardW, cardH: cfg.cardH, layout: cfg.layout, stones: !!cfg.stones,
      picked: phase === 'fan' ? X.picked.slice() : (X.lastPicked || []),
      onDeckTap: function () { sysShuffle(X, cfg); },
      onCandleTap: function () { actions.roomSheet(); },
      onBookTap: function () { actions.openBook({ getAttribute: function () { return cfg.sys; } }); },
      onHover: function () { haptic('tick'); },
      onPick: function (i) { sysPick(X, cfg, i); },
      onReveal: function (i) { X.revealed[i] = true; haptic('flip'); setTimeout(render, 750); },
      onOpen: function (i) { cfg.open(i); },
      onDealTick: function () { if (S.sound !== false && window.ArcanaSound) ArcanaSound.play('tick'); }
    };
    if (phase === 'reading') {
      o.deal = !!X.justDealt;
      o.cards = X.draw.map(function (d, i) { return { spin: false, up: cfg.up ? cfg.up(i) : !!X.revealed[i], face: cfg.face(i) }; });
      X.justDealt = false;
    }
    var ok = false;
    try { ok = Table3D.show(host, o); } catch (e) { R.no3dWhy = String(e && e.message || e).slice(0, 160); }
    if (!ok) { R.no3d = true; R.no3dWhy = R.no3dWhy || 'WebGL couldn’t start'; render(); return; }
    setTimeout(function () { var hint = $('.t3d-hint'); if (hint) hint.classList.add('gone'); }, 4500);
  }
  function sysShuffle(X, cfg) {
    if (X.shuffling || !(window.Table3D && Table3D.active() && Table3D.phase() === 'deck')) return;
    X.shuffling = true;
    // the order is decided here, before the animation; the animation only shows it
    var order = cfg.items().slice();
    for (var i = order.length - 1; i > 0; i--) { var j = T.int(i + 1), t = order[i]; order[i] = order[j]; order[j] = t; }
    haptic('shuffle');
    Table3D.shuffle(Room.settings(S).shuffle, function () {
      X.shuffling = false;
      // a spread that uses the whole deck (the Grand Tableau) is dealt straight from the top, with no choosing
      if (cfg.dealAll) { X.picked = order.map(function (x, k) { return k; }); X.fan = order; sysFinish(X, cfg); return; }
      X.fan = order; X.picked = []; render();
    });
  }
  function sysPick(X, cfg, i) {
    if (!X.fan || X.picked.length >= cfg.n || X.picked.indexOf(i) >= 0) return;
    X.picked.push(i); haptic('pick');
    var slot = document.querySelectorAll('.fan-tray .slot-mini')[X.picked.length - 1]; if (slot) slot.classList.add('filled');
    var head = document.querySelector('.fan-head .small');
    if (head) head.textContent = X.picked.length < cfg.n ? 'Choose ' + (cfg.noun || 'card') + ' ' + (X.picked.length + 1) + ' of ' + cfg.n + (cfg.labels[X.picked.length] ? ' · ' + cfg.labels[X.picked.length] : '') : 'Laying them out…';
    if (X.picked.length >= cfg.n) setTimeout(function () { sysFinish(X, cfg); }, 500);
  }
  function sysFinish(X, cfg) {
    X.draw = cfg.make(X.picked.map(function (i) { return X.fan[i]; }));
    X.lastPicked = X.picked.slice(); X.fan = null; X.picked = []; X.revealed = X.draw.map(function () { return !!cfg.dealtOpen; });
    X.saved = false; SYSFEEL.v = ""; X.justDealt = true; haptic('deal'); render();
  }
  function sysPickForMe(X, cfg) {
    if (!X.fan) return; var left = [];
    for (var i = 0; i < X.fan.length; i++) if (X.picked.indexOf(i) < 0) left.push(i);
    while (X.picked.length < cfg.n) X.picked.push(left.splice(T.int(left.length), 1)[0]);
    sysFinish(X, cfg);
  }
  function sysReset(X) { X.castPlan = null; X.draw = null; X.fan = null; X.picked = []; X.revealed = null; X.lastPicked = null; X.tableKey = null; X.shuffling = false; }
  // the choosing screen: whose turn, the table, the slots filling up
  function sysFanHTML(X, cfg, act) {
    var got = X.picked.length, n = cfg.n;
    var h = '<div class="fan-head center"><div class="small muted">' + (got < n ? 'Choose ' + (cfg.noun || 'card') + ' ' + (got + 1) + ' of ' + n + (cfg.labels[got] ? ' · ' + esc(cfg.labels[got]) : '') : 'Laying them out…') + '</div></div>';
    h += t3dHost('Slide along the ' + (cfg.noun || 'card') + 's · lift your finger on the one that calls to you', true, cfg.mount);
    if (n <= 9) h += '<div class="fan-tray">' + cfg.labels.slice(0, n).map(function (l, i) { return '<div class="slot-mini' + (i < got ? ' filled' : '') + '"><b>' + (i + 1) + '</b><span>' + esc(l || 'Card ' + (i + 1)) + '</span></div>'; }).join('') + '</div>';
    h += '<div class="btns"><button class="btn ghost sm" data-act="' + act + '" data-do="back">Back</button><button class="btn ghost sm" data-act="' + act + '" data-do="pick">Choose for me</button></div>';
    return h;
  }
  // after the deal: until every card is turned, only the table and the ways to turn them
  function sysTurnHTML(X, act, noun) {
    noun = noun || 'card';
    var left = X.revealed.filter(function (x) { return !x; }).length;
    if (!left) return '';
    return '<p class="center muted small">' + (X.draw.length === 1 ? 'Tap the ' + noun + ' to turn it over' : 'Tap a ' + noun + ' to turn it' + (left > 1 ? ', or:' : '')) + '</p>' +
      (left > 1 ? '<div class="btns"><button class="btn ghost" data-act="' + act + '" data-do="all">Reveal all</button></div>' : '') +
      '<div class="btns"><button class="btn ghost" data-act="' + act + '" data-do="over">Start over</button></div>';
  }
  function sysAct(X, cfg, el) {
    var w = el.getAttribute('data-do');
    if (w === 'back') { X.fan = null; X.picked = []; render(); }
    else if (w === 'pick') sysPickForMe(X, cfg);
    else if (w === 'over') { sysReset(X); render(); window.scrollTo(0, 0); }
    else if (w === 'all') {
      X.draw.forEach(function (d, i) { if (!X.revealed[i]) setTimeout(function () { if (window.Table3D) Table3D.flip(i); }, i * 140); });
      X.revealed = X.draw.map(function () { return true; }); haptic('flip');
      setTimeout(render, X.draw.length * 140 + 700);
    }
  }
  // drawing a card's face for the table: a picture to cover the card, or an SVG card (with its pictures inlined)
  var sysFaceCache = {};
  function canvasOf(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function coverDraw(ctx, im, w, h) { var r = Math.max(w / im.width, h / im.height), iw = im.width * r, ih = im.height * r; ctx.drawImage(im, (w - iw) / 2, (h - ih) / 2, iw, ih); }
  function imgCanvas(src, w, h) {
    var k = 'i|' + src + '|' + w;
    return sysFaceCache[k] || (sysFaceCache[k] = loadImg(src).then(function (im) { if (!im) return null; var c = canvasOf(w, h); coverDraw(c.getContext('2d'), im, w, h); return c; }));
  }
  function svgCanvas(svg, w, h, key) {
    var k = 's|' + key + '|' + w;
    return sysFaceCache[k] || (sysFaceCache[k] = (function () {
      var hrefs = []; svg.replace(/href="([^"#][^"]*)"/g, function (m, u) { if (!/^data:/.test(u)) hrefs.push(u); return m; });
      return Promise.all(hrefs.map(function (u) { return loadImg(u).then(function (im) { if (!im) return [u, u]; var c = canvasOf(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); return [u, c.toDataURL('image/jpeg', .9)]; }); }))
        .then(function (pairs) {
          var x = svg; pairs.forEach(function (p) { x = x.split('href="' + p[0] + '"').join('href="' + p[1] + '"'); });
          x = x.replace('<svg ', '<svg width="' + w + '" height="' + h + '" ');
          return loadImg(svgSrc(x));
        }).then(function (im) { if (!im) return null; var c = canvasOf(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h); return c; });
    })());
  }
  // a crystal card: the stone's picture with its name on a band at the bottom (as on the flat table)
  function crysFace(id) {
    var c = Crystals.byId(id), W = 512, H = 768, k = 'c|' + id;
    return sysFaceCache[k] || (sysFaceCache[k] = loadImg(Crystals.img(id)).then(function (im) {
      var cv = canvasOf(W, H), x = cv.getContext('2d');
      x.fillStyle = '#111'; x.fillRect(0, 0, W, H); if (im) coverDraw(x, im, W, H);
      var g = x.createLinearGradient(0, H * .78, 0, H); g.addColorStop(0, 'rgba(8,8,14,0)'); g.addColorStop(.35, 'rgba(8,8,14,.82)'); g.addColorStop(1, 'rgba(8,8,14,.86)');
      x.fillStyle = g; x.fillRect(0, H * .78, W, H * .22);
      x.fillStyle = '#f3e9d2'; x.textAlign = 'center'; x.textBaseline = 'middle';
      var fs = 46; x.font = '500 ' + fs + 'px Georgia, serif'; while (x.measureText(c.name).width > W * .9 && fs > 24) { fs -= 2; x.font = '500 ' + fs + 'px Georgia, serif'; }
      x.fillText(c.name, W / 2, H * .925);
      x.strokeStyle = 'rgba(214,174,93,.85)'; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
      return cv;
    }));
  }

  function fan3dPick(sp, i) {
    if (!R.fan || R.picked.length >= sp.positions.length) return;
    R.picked.push(i); haptic('pick');
    var slot = document.querySelectorAll('.fan-tray .slot-mini')[R.picked.length - 1]; if (slot) slot.classList.add('filled');
    var head = document.querySelector('.fan-head .small');
    if (head) head.textContent = R.picked.length < sp.positions.length ? 'Choose card ' + (R.picked.length + 1) + ' of ' + sp.positions.length + ' · ' + sp.positions[R.picked.length].label : 'Laying them out…';
    if (R.picked.length >= sp.positions.length) setTimeout(function () { finishPick(sp); }, 500);
  }
  function fan3dHTML(sp) {
    var n = sp.positions.length, got = R.picked.length;
    var h = '<div class="fan-head center"><div class="small muted">' + (got < n ? 'Choose card ' + (got + 1) + ' of ' + n + ' · ' + esc(sp.positions[got].label) : 'Laying them out…') + '</div></div>';
    h += t3dHost('Slide along the cards · lift your finger on the one that calls to you', true);
    h += '<div class="fan-tray">' + sp.positions.map(function (p, i) { return '<div class="slot-mini' + (i < got ? ' filled' : '') + '"><b>' + (i + 1) + '</b><span>' + esc(p.label) + '</span></div>'; }).join('') + '</div>';
    h += '<div class="btns"><button class="btn ghost sm" data-act="cancelFan">Back</button><button class="btn ghost sm" data-act="pickForMe">Choose for me</button></div>';
    return h;
  }
  function matOn() { return S.tab === 'tarot' && window.Room && Room.settings(S).mat !== 'none'; }
  function dealSounds(n) {
    if (S.sound === false || !window.ArcanaSound) return;
    var gap = n > 6 ? 70 : 110;
    for (var i = 1; i < Math.min(n, 12); i++) setTimeout(function () { ArcanaSound.play('tick'); }, i * gap + 200);
  }
  function finishPick(sp) {
    R.clar = null; R.draw = R.picked.map(function (i, k) { return { position: sp.positions[k], card: R.fan[i], reversed: S.reversals && T.random() < 0.5, deck: mixDeck() }; });
    keepFaces(R.draw);
    R.lastPicked = R.picked.slice(); R.fan = null; R.picked = []; R.revealed = R.draw.map(function () { return false; }); R.saved = false; R.mode = null; R.stepShown = null; R.justDealt = true;
    logPulls(R.draw, 'reading');
    haptic('deal'); render();
  }

  /* ---------- a real pull: the cards you drew from your own deck, entered one position at a time ---------- */
  var REAL_SUITS = [['major', 'Majors'], ['wands', 'Wands'], ['cups', 'Cups'], ['swords', 'Swords'], ['pentacles', 'Pentacles']];
  function realHTML(sp) {
    var n = sp.positions.length, got = R.real.picks.length, used = R.real.picks.map(function (p) { return p.id; });
    var h = '<div class="real-head center"><div class="small muted">Your own deck</div><h3>' + (got < n ? 'Card ' + (got + 1) + ' of ' + n + ' · ' + esc(sp.positions[got].label) : 'All in') + '</h3>' +
      (got < n ? '<div class="small muted">' + esc(sp.positions[got].hint) + '</div>' : '') + '</div>';
    h += '<div class="chips real-suits">' + REAL_SUITS.map(function (x) { return '<button class="chip' + (R.real.suit === x[0] ? ' on' : '') + '" data-act="realSuit" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="seg real-way" role="radiogroup" aria-label="Which way up"><button class="' + (R.real.rev ? '' : 'on') + '" data-act="realWay" data-id="up" role="radio" aria-checked="' + !R.real.rev + '">Upright</button>' +
      '<button class="' + (R.real.rev ? 'on' : '') + '" data-act="realWay" data-id="rev" role="radio" aria-checked="' + R.real.rev + '">Reversed ↺</button></div>';
    var cards = window.TarotData.DECK.filter(function (c) { return R.real.suit === 'major' ? c.arcana === 'major' : c.suit === R.real.suit; });
    h += '<div class="real-grid">' + cards.map(function (c) {
      var short = c.arcana === 'major' ? '<b>' + c.numeral + '</b><span>' + esc(c.name.replace(/^The /, '')) + '</span>' : '<b>' + esc(c.rankName) + '</b>';
      return '<button class="real-card' + (used.indexOf(c.id) >= 0 ? ' used' : '') + '" data-act="realPick" data-id="' + c.id + '"' + (used.indexOf(c.id) >= 0 ? ' disabled' : '') + ' aria-label="' + esc(c.name) + '">' + short + '</button>';
    }).join('') + '</div>';
    h += '<div class="fan-tray">' + sp.positions.map(function (p, i) {
      var pk = R.real.picks[i], c = pk && window.TarotData.byId(pk.id);
      return '<div class="slot-mini' + (pk ? ' filled' : '') + '"><b>' + (i + 1) + '</b><span>' + (c ? esc(c.name) + (pk.rev ? ' ↺' : '') : esc(p.label)) + '</span></div>';
    }).join('') + '</div>';
    h += '<div class="btns"><button class="btn ghost sm" data-act="realCancel">Back</button>' + (got ? '<button class="btn ghost sm" data-act="realUndo">Undo last</button>' : '') + '</div>';
    return h;
  }
  function finishReal(sp) {
    R.clar = null; R.draw = R.real.picks.map(function (p, k) { return { position: sp.positions[k], card: window.TarotData.byId(p.id), reversed: p.rev }; });
    R.real = null; R.isReal = true; R.revealed = R.draw.map(function () { return true; }); R.saved = false; R.mode = null; R.stepShown = null; R.justDealt = false;
    logPulls(R.draw, 'real'); haptic('deal'); render(); window.scrollTo(0, 0);
  }

  /* ---------- journal: one-tap tags, a question from the cards, and a look back in a week or a month ---------- */
  // how the card felt to see: the reaction is the reading
  var FEELINGS = ['Relieved', 'Hopeful', 'Calm', 'Excited', 'Surprised', 'Uneasy', 'Sad', 'Confused', 'Annoyed', 'Nothing much'];
  var FEEL_HINT = 'Notice how you felt the moment you saw it. That reaction tells you more than the card’s meaning does.';
  var SYSFEEL = { v: '' };
  function feelRow(cur, act) {
    return '<div class="small accent">How did you feel when you saw it?</div><div class="chips tags">' + FEELINGS.map(function (f) {
      return '<button class="chip' + (cur === f ? ' on' : '') + '" data-act="' + act + '" data-id="' + esc(f) + '" aria-pressed="' + (cur === f) + '">' + esc(f) + '</button>'; }).join('') + '</div>';
  }
  var JOURNAL_TAGS = ['Love', 'Work', 'Money', 'Family', 'Friends', 'Self', 'Health', 'Creative', 'Spiritual', 'A decision'];
  var SUIT_PROMPTS = {
    major: ['%c is a big card. What larger change might it be pointing at?', 'Where is “%k” already showing up in your life?', 'If %c were advice from a friend, what would they be telling you?'],
    wands: ['%c is about drive. What are you itching to start, or tired of pushing?', 'Where does your energy go right now, and is it the place you want?', 'What would you do this week if you weren’t afraid of looking foolish?'],
    cups: ['%c speaks to feelings. What feeling sits underneath this question?', 'Who comes to mind when you look at %c?', 'What would let your heart feel lighter about this?'],
    swords: ['%c is about thinking. Which thought keeps looping?', 'What’s the hard truth here that you already half know?', 'What would you say to this if it were someone else’s problem?'],
    pentacles: ['%c is about the practical. What small step could you take tomorrow?', 'Where does “%k” touch your money, body or home?', 'What are you building slowly, and is it worth the patience?']
  };
  function cardPrompt(draw) {
    // the card the reading turns on: a single card, else the first Major, else the first card
    var d = draw.filter(function (x) { return x.card.arcana === 'major'; })[0] || draw[0], c = d.card;
    var list = SUIT_PROMPTS[c.arcana === 'major' ? 'major' : c.suit], i = (c.number || c.rank || 0) % list.length;
    var kw = String(c.keywords).split(/[,·]/)[0].trim().toLowerCase();
    var q = list[i].replace('%c', c.name + (d.reversed ? ' (reversed)' : '')).replace('%k', kw);
    return q;
  }
  function keepNote() { var n = $('#jnote'); if (n && R.j) R.j.note = n.value; }
  // the reading journal and sharing are app-only: the website simply leaves them out
  function journalPanel() {
    if (window.ARCHIVE) return '<p class="center small muted feel-hint">' + esc(FEEL_HINT) + '</p>';
    var J = R.j || (R.j = { tags: [], note: '', back: 0 });
    var h = '<h2>Journal it</h2><div class="panel journal-it deco">' + feelRow(J.feel, 'jFeel');
    h += '<div class="small muted">What’s it about? (tap any)</div><div class="chips tags">' + JOURNAL_TAGS.map(function (t) {
      return '<button class="chip' + (J.tags.indexOf(t) >= 0 ? ' on' : '') + '" data-act="jTag" data-id="' + esc(t) + '" aria-pressed="' + (J.tags.indexOf(t) >= 0) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    h += '<label for="jnote" class="small accent">' + esc(cardPrompt(R.draw)) + '</label><textarea id="jnote" rows="3" placeholder="A line or two is plenty">' + esc(J.note) + '</textarea>';
    h += '<div class="small muted">Look back at this reading</div><div class="chips">' + [[0, 'No'], [7, 'In a week'], [30, 'In a month']].map(function (x) {
      return '<button class="chip' + (J.back === x[0] ? ' on' : '') + '" data-act="jBack" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<button class="btn block" data-act="saveReading">Save to journal</button></div>';
    return h;
  }
  // a time a reminder may go off: same day count later, but never at night
  function lookBackTime(t, days) {
    var d = new Date(t + days * DAY), hr = d.getHours();
    if (hr < 9) d.setHours(9, 0, 0, 0); else if (hr >= 21) d.setHours(20, 30, 0, 0);
    return d.getTime();
  }
  function dueCapsule() {
    var now = Date.now();
    return (S.journal || []).map(function (j, i) { return { j: j, i: i }; }).filter(function (x) { return x.j.backAt && x.j.backAt <= now && !x.j.backSeen; })[0];
  }
  function capsuleBanner() {
    var x = dueCapsule(); if (!x) return '';
    var j = x.j, days = Math.max(1, Math.round((Date.now() - j.t) / DAY));
    return '<div class="panel capsule deco gilt" data-act="openJournal" data-i="' + x.i + '" role="button"><div class="small accent">Time capsule · ' + days + ' days ago</div>' +
      '<div>' + (j.q && !privOn() ? '“' + esc(j.q) + '”' : j.about && !privOn() ? esc(j.about) : esc(j.spreadName)) + '</div><div class="small muted">' + j.cards.map(function (c) { return esc(window.TarotData.byId(c.id).name); }).join(' · ') + '</div>' +
      '<div class="small">How did it turn out? Tap to look back.</div></div>';
  }
  function remindNative(j) {
    try { if (window.ArcanaRemind && j.backAt) ArcanaRemind.at(String(j.t), j.backAt, 'Time capsule', (j.q ? '“' + j.q + '”' : j.spreadName) + ' · how did it turn out?'); } catch (e) { }
  }

  /* ---------- the grimoire, exported: Markdown to keep anywhere, a printable page for PDF, and a locked backup ---------- */
  function fmtDate(t) { return new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }); }
  function pullStats() {
    var since = Date.now() - 90 * DAY, n = {}, suits = { major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 }, tot = 0;
    (S.pulls || []).forEach(function (p) { if (p.t < since) return; n[p.id] = (n[p.id] || 0) + 1; var c = window.TarotData.byId(p.id); if (c) { suits[c.arcana === 'major' ? 'major' : c.suit]++; tot++; } });
    var top = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 5).map(function (id) { return [window.TarotData.byId(id).name, n[id]]; });
    return { top: top, suits: suits, tot: tot };
  }
  function grimoireMarkdown() {
    var L = ['# My Alteria grimoire', '', '_Exported ' + fmtDate(Date.now()) + ' · ' + S.journal.length + ' saved reading' + (S.journal.length === 1 ? '' : 's') + '_', ''];
    var st = pullStats();
    if (st.tot) {
      L.push('## The last 90 days', '', st.tot + ' cards pulled. Majors ' + st.suits.major + ' · Wands ' + st.suits.wands + ' · Cups ' + st.suits.cups + ' · Swords ' + st.suits.swords + ' · Pentacles ' + st.suits.pentacles, '');
      L.push('Most often: ' + st.top.map(function (x) { return x[0] + ' (' + x[1] + ')'; }).join(', '), '');
    }
    S.journal.forEach(function (j) {
      var sp = spreadById(j.spread);
      L.push('## ' + fmtDate(j.t) + ' · ' + j.spreadName + (j.real ? ' · own deck' : ''), '');
      if (j.q) L.push('> ' + j.q, '');
      j.cards.forEach(function (c, k) {
        var card = window.TarotData.byId(c.id), pos = sp && sp.positions[k];
        L.push('- **' + (pos ? pos.label + ':** ' : '** ') + card.name + (c.rev ? ' (reversed)' : '') + ' · ' + (c.rev ? card.reversed : card.upright));
      });
      L.push('');
      if (j.feel) L.push('Felt: ' + j.feel, '');
      if (j.tags && j.tags.length) L.push('Tags: ' + j.tags.join(', '), '');
      if (j.note) L.push((j.prompt ? '_' + j.prompt + '_\n\n' : '') + j.note, '');
      if (j.later) L.push('**Looking back (' + fmtDate(j.laterAt) + '):** ' + j.later, '');
    });
    return L.join('\n');
  }
  function grimoireHTML() {
    var t = TH.current(), st = pullStats();
    var css = '@page{margin:16mm}body{font-family:Georgia,serif;color:#1d1813;line-height:1.45;margin:0}h1{font-weight:normal;letter-spacing:.12em;text-transform:uppercase;text-align:center;border-bottom:2px solid #b48a3c;padding-bottom:8px}' +
      'h2{font-weight:normal;color:#7a5a1e;border-bottom:1px solid #d9c49a;margin-top:26px;page-break-after:avoid}.meta{text-align:center;color:#776a58;font-style:italic}.q{font-style:italic;border-left:3px solid #b48a3c;padding-left:10px}' +
      '.entry{page-break-inside:avoid}table{width:100%;border-collapse:collapse}td{padding:5px 6px;vertical-align:top;border-bottom:1px solid #eee3cc;font-size:13px}td.p{width:28%;color:#7a5a1e}.tags{font-size:12px;color:#776a58}.note{background:#faf5ea;padding:8px 10px;border-radius:6px}.prompt{font-size:12px;color:#7a5a1e;font-style:italic}';
    var h = '<!doctype html><html><head><meta charset="utf-8"><title>Alteria grimoire</title><style>' + css + '</style></head><body><h1>My grimoire</h1><p class="meta">Exported ' + esc(fmtDate(Date.now())) + ' · ' + S.journal.length + ' readings · ' + esc(t.name) + ' deck</p>';
    if (st.tot) h += '<h2>The last 90 days</h2><p>' + st.tot + ' cards pulled. Majors ' + st.suits.major + ' · Wands ' + st.suits.wands + ' · Cups ' + st.suits.cups + ' · Swords ' + st.suits.swords + ' · Pentacles ' + st.suits.pentacles + '</p><p>Most often: ' + st.top.map(function (x) { return esc(x[0]) + ' (' + x[1] + ')'; }).join(', ') + '</p>';
    S.journal.forEach(function (j) {
      var sp = spreadById(j.spread);
      h += '<div class="entry"><h2>' + esc(fmtDate(j.t)) + ' · ' + esc(j.spreadName) + (j.real ? ' · own deck' : '') + '</h2>' + (j.q ? '<p class="q">' + esc(j.q) + '</p>' : '') + '<table>' +
        j.cards.map(function (c, k) { var card = window.TarotData.byId(c.id), pos = sp && sp.positions[k]; return '<tr><td class="p">' + esc(pos ? pos.label : '') + '</td><td><b>' + esc(card.name) + (c.rev ? ' (reversed)' : '') + '</b><br>' + esc(c.rev ? card.reversed : card.upright) + '</td></tr>'; }).join('') + '</table>';
      if (j.tags && j.tags.length) h += '<p class="tags">' + j.tags.map(esc).join(' · ') + '</p>';
      if (j.note) h += '<div class="note">' + (j.prompt ? '<div class="prompt">' + esc(j.prompt) + '</div>' : '') + esc(j.note) + '</div>';
      if (j.later) h += '<p><b>Looking back:</b> ' + esc(j.later) + '</p>';
      h += '</div>';
    });
    return h + '</body></html>';
  }
  function fileStamp() { return dateKey(new Date()); }
  function downloadText(text, name, mime) {
    if (window.ArcanaExport) { var r = ArcanaExport.saveFile(text, name, mime); appToast(r === 'saved' ? 'Saved to Download/Alteria' : r === 'ok' ? 'Saved to Download/Alteria' : 'Couldn’t save it'); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  var restoreText = null;
  window.appRestoreFile = function (text) {
    restoreText = text; var ok = false; try { ok = JSON.parse(text).arcana === 'backup'; } catch (e) { }
    if (!ok) { openSheet('<h2 class="center">That isn’t an Alteria backup</h2><p class="center small muted">Pick the .arcana file you saved.</p><div class="btns"><button class="btn" data-act="closeSheet">OK</button></div>'); return; }
    openSheet('<h2 class="center">Restore a backup</h2><label for="bp1">Passphrase</label><input id="bp1" type="password" autocomplete="off"><p id="bperr" class="small" style="color:var(--accent)"></p>' +
      '<p class="small muted">This replaces everything on this phone (journal, pulls, settings) with the backup.</p><div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="restoreGo">Restore</button></div>');
  };

  /* ---------- Home-screen widgets: the app hands them 30 days of Card of the Day and sky, worked out here ---------- */
  var widgetSig = '';
  function syncWidgets(force) {
    if (!window.ArcanaWidgets) return;
    try {
      var t = TH.current(), today = dateKey(), personal = hasBirth();
      var sig = [t.id, S.back, today, S.profile.name, S.profile.birthDate, S.reversals, S.dailyFlip].join('|');
      if (!force && sig === widgetSig) return; widgetSig = sig;
      var days = [];
      for (var k = 0; k < 30; k++) {
        var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + k);
        var dk = dateKey(d), dc = todayCard(dk), ph = A.moonPhase(d), moon = body(A.positions(d), 'Moon');
        var n = personal ? N.personalDay(S.profile.birthDate, d) : N.universalDay(d);
        days.push({ d: dk, id: dc.card.id, name: dc.card.name, numeral: dc.card.numeral || '', kw: dc.card.keywords, rev: !!dc.reversed,
          upright: dc.card.upright, reversed: dc.card.reversed,
          moon: { name: ph.name, illum: ph.illumination, elong: ph.elongation, sign: moon.sign, line: AT.phases[ph.name] },
          num: n, numLabel: (personal ? 'Personal Day ' : 'Universal Day ') + n, numLine: NT.personalDay[n] });
      }
      ArcanaWidgets.update(JSON.stringify({
        deck: t.id, deckName: t.name, art: t.images.art ? t.base + t.images.art : '', artExt: (t.images.artExt || 'png').split('?')[0], artFit: t.artFit || '',
        backImg: TH.backTheme(t).images.back ? (TH.backTheme(t).base + TH.backTheme(t).images.back).split('?')[0] : '',
        colors: { bg: t.colors.bg, bg2: t.colors.bg2, text: t.colors.text, muted: t.colors.muted, accent: t.colors.accent,
          face: t.card.face, face2: t.card.face2 || t.card.face, back: TH.backTheme(t).card.back, back2: TH.backTheme(t).card.back2 || TH.backTheme(t).card.back, edge: t.card.edge, ink: t.card.ink, backInk: TH.backTheme(t).card.backInk },
        flipped: S.dailyFlip || '', days: days }));
    } catch (e) { }
  }
  // the widget may have turned today's card over: the app follows
  function widgetFlipSync() {
    if (!window.ArcanaWidgets) return;
    try { var f = ArcanaWidgets.flipped(), dk = dateKey(); if (f === dk && S.dailyFlip !== dk) { S.dailyFlip = dk; markSeen(dk, todayCard(dk)); logPulls([todayCard(dk)], 'daily'); } } catch (e) { }
  }
  // opened from a widget: straight to today's card
  window.appOpen = function (what) {
    if (/^journal:\d+$/.test(what || '')) {
      var t = +what.slice(8), k = (S.journal || []).map(function (j) { return j.t; }).indexOf(t);
      closeSheet(true); go('me'); if (k >= 0) { var el = document.createElement('i'); el.setAttribute('data-i', k); actions.openJournal(el); }
      return;
    }
    if (what === 'today') { widgetFlipSync(); closeSheet(true); if ($('#stage')) closeStage(); go('today'); return; }
    if (what !== 'daily') return;
    widgetFlipSync(); closeSheet(true); if ($('#stage')) closeStage();
    S.tab = 'today'; save(); render(); window.scrollTo(0, 0);
    var dc = todayCard(dateKey());
    openCard(dc.card, dc.reversed, { label: 'Card of the Day', hint: longDate(new Date()) });
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { var before = S.dailyFlip; widgetFlipSync(); if (S.dailyFlip !== before) render(); } });

  /* ---------- Grimoire: every card pulled is remembered, to spot patterns ---------- */
  var DAY = 864e5;
  function logPulls(list, src) {
    S.pulls = S.pulls || []; var t = Date.now();
    list.forEach(function (d) { S.pulls.push({ t: t, id: d.card.id, rev: !!d.reversed, src: src }); });
    var cut = Date.now() - KEEP_DAYS * DAY;
    if (S.pulls.length && S.pulls[0].t < cut) S.pulls = S.pulls.filter(function (p) { return p.t >= cut; });
    if (S.pulls.length > 20000) S.pulls = S.pulls.slice(-20000);
    save();
  }
  function recentCount(id, days) { var since = Date.now() - days * DAY; return (S.pulls || []).filter(function (p) { return p.id === id && p.t >= since; }).length; }
  function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  // "4th pull in two weeks", for a card that keeps coming back
  function stalkerBadge(card) {
    var n = recentCount(card.id, 14);
    return n >= 3 ? '<button class="stalker" data-act="cardHistory" data-id="' + card.id + '">' + ordinal(n) + ' pull in two weeks ›</button>' : '';
  }
  function cardHistoryHTML(card) {
    var since = Date.now() - 60 * DAY, pulls = (S.pulls || []).filter(function (p) { return p.id === card.id && p.t >= since; }).reverse();
    var js = (S.journal || []).map(function (j, i) { return { j: j, i: i }; }).filter(function (x) { return x.j.cards.some(function (c) { return c.id === card.id; }); });
    var h = '<div style="width:34%;margin:0 auto 8px">' + TH.cardHTML(card, { faceUp: true }) + '</div><h1 class="center">' + esc(card.name) + '</h1>' +
      '<p class="center muted">' + recentCount(card.id, 14) + ' times in the last two weeks · ' + recentCount(card.id, 30) + ' in 30 days</p>' +
      '<div class="panel deco gilt"><p class="small">A card that keeps returning is usually a theme you haven’t finished with. What has ' + esc(card.name) + ' been pointing at each time? <i>' + esc(card.keywords) + '</i>.</p></div>';
    if (js.length) h += '<h2>Saved readings with it</h2><div class="panel reading-list">' + js.slice(0, 20).map(function (x) {
      return '<div class="item" data-act="openJournal" data-i="' + x.i + '"><div class="grow"><div>' + esc(x.j.spreadName) + '</div><div class="small muted">' + new Date(x.j.t).toLocaleDateString() + (x.j.q && !privOn() ? ' · “' + esc(x.j.q) + '”' : '') + '</div></div></div>';
    }).join('') + '</div>';
    h += '<h2>When it came up</h2><div class="panel sky">' + pulls.slice(0, 20).map(function (p) {
      return '<div class="r"><div class="n" style="width:110px">' + new Date(p.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + '</div><div class="s">' + ({ daily: 'Card of the Day', reading: 'Reading', real: 'Real deck' }[p.src] || '') + (p.rev ? ' · reversed' : '') + '</div></div>';
    }).join('') + '</div>';
    return h + '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>';
  }
  // the last 30 days of pulls by suit, as one bar
  // how far back the patterns look: a day up to five years (the pull log keeps five years)
  var RANGES = [[1, 'Today', 'Your day'], [7, '7 days', 'Your week'], [14, '2 weeks', 'Your last two weeks'], [30, '30 days', 'Your last 30 days'], [182, '6 months', 'Your last six months'],
    [365, '1 year', 'Your year'], [730, '2 years', 'Your last 2 years'], [1095, '3 years', 'Your last 3 years'], [1461, '4 years', 'Your last 4 years'], [1826, '5 years', 'Your last 5 years']];
  var KEEP_DAYS = 1826;
  function rangeNow() { var d = S.patternDays || 30; return RANGES.filter(function (r) { return r[0] === d; })[0] || RANGES[3]; }
  function rangeChips() {
    var d = rangeNow()[0], oldest = (S.pulls || []).length ? S.pulls[0].t : Date.now(), age = (Date.now() - oldest) / DAY;
    // only offer ranges the history can fill (plus the next one up), so a new user isn't shown five empty years
    return '<div class="chips range-chips">' + RANGES.filter(function (r, i) { return r[0] <= 30 || r[0] <= age || (i > 0 && RANGES[i - 1][0] <= age) || r[0] === d; }).map(function (r) {
      return '<button class="chip' + (r[0] === d ? ' on' : '') + '" data-act="patternRange" data-d="' + r[0] + '">' + r[1] + '</button>';
    }).join('') + '</div>';
  }
  function heatbarHTML() {
    var rg = rangeNow(), since = rg[0] === 1 ? new Date(new Date().setHours(0, 0, 0, 0)).getTime() : Date.now() - rg[0] * DAY, list = (S.pulls || []).filter(function (p) { return p.t >= since; });
    var head = '<h2>' + rg[2] + '</h2>' + rangeChips();
    if (list.length < 5) return head + '<div class="panel small muted">' + (list.length ? 'Only ' + list.length + ' card' + (list.length > 1 ? 's' : '') + ' in this stretch. Pull a few more' : 'Pull a few cards') + ' and your patterns show up here: which suits keep coming, and what that says.</div>';
    var k = { major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 }, rev = 0;
    list.forEach(function (p) { var c = window.TarotData.byId(p.id); if (!c) return; k[c.arcana === 'major' ? 'major' : c.suit]++; if (p.rev) rev++; });
    var n = list.length, names = { major: 'Major Arcana', wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' };
    var top = Object.keys(k).sort(function (a, b) { return k[b] - k[a]; })[0];
    var say = { major: 'Big life themes are in charge right now; this is a turning-point stretch.', wands: 'Your head is full of drive, ambition and maybe anger: where is all that fire going?', cups: 'Feelings and relationships are taking up the most room. Be gentle with yourself.', swords: 'Your mind is busy: decisions, conflict, overthinking. What would quiet it?', pentacles: 'Money, work and the body keep coming up. Practical matters want your attention.' }[top];
    var h = head + '<div class="panel deco"><div class="heatbar">' + Object.keys(k).filter(function (x) { return k[x]; }).map(function (x) {
      return '<i class="hb-' + x + '" style="flex:' + k[x] + '" title="' + names[x] + '"></i>'; }).join('') + '</div>' +
      '<div class="heat-legend">' + Object.keys(k).map(function (x) { return '<span><i class="hb-' + x + '"></i>' + names[x] + ' ' + Math.round(k[x] / n * 100) + '%</span>'; }).join('') + '</div>' +
      '<p class="small" style="margin-top:10px"><b>' + n + ' cards, mostly ' + names[top] + '.</b> ' + say + (rev / n > 0.5 ? ' More than half came up reversed: something is being held back.' : '') + '</p></div>';
    return h;
  }

  /* ---------- Inspect: the card full screen, zoomable, with the deck's own lore ---------- */
  function loreFor(card) { var L = (window.DECK_LORE || {})[TH.current().id]; return L && L.cards[card.id] ? L : null; }
  function bindZoom() {
    var z = $('#zoom'); if (!z) return; var inner = z.firstChild, sc = 1, tx = 0, ty = 0, pts = {}, start = null, lastTap = 0;
    // at normal size a drag on the picture scrolls the page like anywhere else; once zoomed in, it moves the picture
    function apply() { inner.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')'; z.style.touchAction = sc > 1 ? 'none' : 'pan-y'; }
    apply();
    z.addEventListener('pointerdown', function (e) {
      if (sc > 1) z.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var now = Date.now(); if (Object.keys(pts).length === 1 && now - lastTap < 300) { sc = sc > 1 ? 1 : 2.4; tx = ty = 0; inner.style.transition = 'transform .25s'; apply(); setTimeout(function () { inner.style.transition = ''; }, 260); } lastTap = now;
      start = { sc: sc, tx: tx, ty: ty, pts: JSON.parse(JSON.stringify(pts)) };
    });
    z.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length >= 2 && start && start.pts[ids[0]] && start.pts[ids[1]]) {
        var d0 = Math.hypot(start.pts[ids[0]].x - start.pts[ids[1]].x, start.pts[ids[0]].y - start.pts[ids[1]].y), d1 = Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y);
        sc = Math.max(1, Math.min(5, start.sc * d1 / Math.max(d0, 1))); apply();
      } else if (ids.length === 1 && sc > 1 && start && start.pts[ids[0]]) {
        tx = start.tx + pts[ids[0]].x - start.pts[ids[0]].x; ty = start.ty + pts[ids[0]].y - start.pts[ids[0]].y; apply();
      }
    });
    function up(e) { delete pts[e.pointerId]; start = { sc: sc, tx: tx, ty: ty, pts: JSON.parse(JSON.stringify(pts)) }; if (sc === 1) { tx = ty = 0; apply(); } }
    z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
  }

  /* ---------- Share reading: a vertical 1080 x 1920 image of the spread, made on the phone ---------- */
  function loadImg(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function svgSrc(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  function wrapText(ctx, text, x, y, maxW, lh, maxLines) {
    var words = String(text).split(' '), line = '', n = 0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = words[i]; if (++n >= maxLines - 1) { line = words.slice(i).join(' '); break; } }
      else line = test;
    }
    if (line) { while (ctx.measureText(line).width > maxW && line.length > 3) line = line.slice(0, -4) + '…'; ctx.fillText(line, x, y); y += lh; }
    return y;
  }
  function roundClip(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.clip(); }
  function drawCard(ctx, d, x, y, w, rot, noShadow) {
    var t = themeOf(d) || TH.current(), L = TH.shareLayers(d.card, t), h = w * 1.6;
    return Promise.all([L.scan ? null : loadImg(svgSrc(L.face)), L.art ? loadImg(L.art) : null, L.frame ? loadImg(svgSrc(L.frame)) : null]).then(function (im) {
      ctx.save(); ctx.translate(x + w / 2, y + h / 2); if (rot) ctx.rotate(Math.PI / 2);
      if (!noShadow) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = w * .12; ctx.shadowOffsetY = w * .05; }
      if (im[0]) ctx.drawImage(im[0], -w / 2, -h / 2, w, h);
      ctx.shadowColor = 'transparent';
      if (im[1] && L.scan) {
        // a scanned card fills the whole card, turned over if reversed
        // cover the card like the app does (crop, never stretch)
        var iw = im[1].width, ih = im[1].height, sc = Math.max(w / iw, h / ih), sw = w / sc, shh = h / sc;
        ctx.save(); if (d.reversed) ctx.rotate(Math.PI); roundClip(ctx, -w / 2, -h / 2, w, h, w * .05); ctx.drawImage(im[1], (iw - sw) / 2, (ih - shh) / 2, sw, shh, -w / 2, -h / 2, w, h); ctx.restore();
        if (L.plate) {
          // the name plate, upright, the same shape and place as on screen (card units: 100 × 160)
          var X = function (v) { return -w / 2 + w * v / 100; }, Y = function (v) { return -h / 2 + h * v / 160; };
          ctx.save(); ctx.fillStyle = L.plate.bg; ctx.strokeStyle = L.plate.edge; ctx.lineWidth = Math.max(1, w * .007);
          ctx.beginPath(); ctx.moveTo(X(15), Y(134)); ctx.lineTo(X(85), Y(134)); ctx.lineTo(X(88), Y(141)); ctx.lineTo(X(85), Y(148)); ctx.lineTo(X(15), Y(148)); ctx.lineTo(X(12), Y(141)); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = L.plate.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          var name = d.card.name.toUpperCase(), fs = h * 5.6 / 160, fam = L.plate.font.replace(/"/g, '');
          ctx.font = '600 ' + fs + 'px ' + fam;
          while (ctx.measureText(name).width > w * .66 && fs > 4) { fs -= .25; ctx.font = '600 ' + fs + 'px ' + fam; }
          ctx.fillText(name, 0, Y(141) + fs * .04); ctx.restore();
        }
      } else if (im[1]) {
        // the painting in its window (2:3 art inside the frame), turned over if the card is reversed
        var aw = w * .88, ah = h * .715, ax = -w / 2 + w * .06, ay = -h / 2 + h * .095, s2 = Math.min(aw / im[1].width, ah / im[1].height);
        var dw = im[1].width * s2, dh = im[1].height * s2;
        ctx.save(); ctx.translate(ax + aw / 2, ay + ah - dh / 2); if (d.reversed && L.win) ctx.rotate(Math.PI);
        ctx.drawImage(im[1], -dw / 2, -dh / 2, dw, dh); ctx.restore();
      }
      if (im[2]) ctx.drawImage(im[2], -w / 2, -h / 2, w, h);
      ctx.restore();
    });
  }
  // a 1080x1920 story-sized canvas in the current look, with the frame and the app's name
  var REC = false;
  function shareCanvas() {
    var t = TH.current(), W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d'), c = t.colors, disp = t.fonts.display.replace(/"/g, ''), body = t.fonts.body.replace(/"/g, '');
    var g = ctx.createRadialGradient(W / 2, 640, 40, W / 2, 640, 1100); g.addColorStop(0, c.bg2); g.addColorStop(1, c.bg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = c.accent; ctx.globalAlpha = .6; ctx.lineWidth = 2; ctx.strokeRect(40, 40, W - 80, H - 80); ctx.lineWidth = 1; ctx.strokeRect(52, 52, W - 104, H - 104); ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.fillStyle = c.accent; ctx.font = '500 30px ' + disp; ctx.fillText('A L T E R I A', W / 2, 128);
    return { cv: cv, ctx: ctx, t: t, c: c, disp: disp, body: body, W: W, H: H };
  }
  function shareFooter(o, line) {
    var ctx = o.ctx; ctx.textAlign = 'center'; ctx.fillStyle = o.c.accent; ctx.globalAlpha = .85; ctx.font = '500 28px ' + o.disp;
    ctx.fillText(line, o.W / 2, o.H - 92); ctx.globalAlpha = 1;
  }
  function sendImage(url, name, el, label) {
    if (el) { el.disabled = false; el.textContent = label || 'Share'; }
    if (window.ArcanaShare) { ArcanaShare.image(url.split(',')[1], name); return; }
    var download = function () { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
    // in a phone browser, open the share sheet with the picture; otherwise save it
    try {
      var bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var file = new File([arr], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function (e) { if (e && e.name !== 'AbortError') download(); });
        return;
      }
    } catch (e) { }
    download();
  }
  // one card, big, with its meaning (used from the card page)
  function shareCardImage(card, reversed, deckId) {
    var o = shareCanvas(), ctx = o.ctx, c = o.c, W = o.W, d = { card: card, reversed: !!reversed, deck: deckId };
    var cw = 500, x = (W - cw) / 2, y = 150;   // a slightly smaller card leaves room for the full meaning
    return drawCard(ctx, d, x, y, cw, false).then(function () {
      var yy = y + cw * 1.6 + 90; ctx.textAlign = 'center';
      ctx.fillStyle = c.text; ctx.font = '500 58px ' + o.disp; ctx.fillText(card.name.toUpperCase(), W / 2, yy);
      if (reversed) { ctx.fillStyle = c.accent; ctx.font = '30px ' + o.body; ctx.fillText('Reversed', W / 2, yy + 48); yy += 40; }
      ctx.fillStyle = c.muted; ctx.font = '30px ' + o.body; yy = wrapText(ctx, card.keywords, W / 2, yy + 56, W - 220, 40, 2) + 24;
      ctx.fillStyle = c.text; ctx.font = '32px ' + o.body; wrapText(ctx, reversed ? card.reversed : card.upright.replace(/^In the traditional image,[\s\S]*?(?=The card stands for)/, ''), W / 2, yy + 20, W - 200, 46, 12);
      var t = themeOf(d) || o.t; shareFooter(o, 'MADE WITH ALTERIA  ·  ' + t.name.toUpperCase() + ' DECK');
      return o.cv.toDataURL('image/png');
    });
  }
  // today's horoscope for one sign
  function shareHoroImage(si) {
    var o = shareCanvas(), ctx = o.ctx, c = o.c, W = o.W, hz = window.Horoscope.forSign(si, new Date());
    ctx.textAlign = 'center';
    ctx.fillStyle = c.accent; ctx.font = '170px ' + o.body; ctx.fillText(hz.sign.glyph, W / 2, 360);
    ctx.fillStyle = c.text; ctx.font = '500 84px ' + o.disp; ctx.fillText(hz.sign.name.toUpperCase(), W / 2, 490);
    ctx.fillStyle = c.muted; ctx.font = '30px ' + o.body; ctx.fillText(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }), W / 2, 550);
    var y = 680; ctx.fillStyle = c.text; ctx.font = 'italic 46px ' + o.disp; y = wrapText(ctx, hz.today, W / 2, y, W - 200, 62, 4) + 70;
    ctx.textAlign = 'left'; var lx = 130, lw = W - 260;
    [['MOOD', hz.mood], ['LOVE & MONEY', hz.love], ['DRIVE', hz.drive], ['MIND', hz.mind], ['THIS MONTH', hz.month]].forEach(function (r) {
      if (!r[1] || y > o.H - 260) return;
      ctx.fillStyle = c.accent; ctx.font = '500 32px ' + o.disp; ctx.fillText(r[0], lx, y); y += 52;
      ctx.fillStyle = c.text; ctx.font = '38px ' + o.body; y = wrapText(ctx, r[1], lx, y, lw, 52, 4) + 50;
    });
    shareFooter(o, 'MADE WITH ALTERIA  ·  BUILT FROM TODAY\u2019S REAL SKY');
    return Promise.resolve(o.cv.toDataURL('image/png'));
  }
  function shareReading() {
    var sp = spreadById(R.spreadId), t = TH.current(), W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d'), c = t.colors, disp = t.fonts.display.replace(/"/g, ''), body = t.fonts.body.replace(/"/g, '');
    var g = ctx.createRadialGradient(W / 2, 640, 40, W / 2, 640, 1100); g.addColorStop(0, c.bg2); g.addColorStop(1, c.bg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // a hairline border with deco corners
    ctx.strokeStyle = c.accent; ctx.globalAlpha = .6; ctx.lineWidth = 2; ctx.strokeRect(40, 40, W - 80, H - 80); ctx.lineWidth = 1; ctx.strokeRect(52, 52, W - 104, H - 104); ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.fillStyle = c.accent; ctx.font = '500 30px ' + disp; ctx.fillText('A L T E R I A', W / 2, 128);
    ctx.fillStyle = c.text; ctx.font = '500 62px ' + disp; ctx.fillText(sp.name.toUpperCase(), W / 2, 218);
    ctx.fillStyle = c.muted; ctx.font = '30px ' + body; ctx.fillText(new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }), W / 2, 270);
    var top = 320;
    if (R.question) { ctx.fillStyle = c.text; ctx.font = 'italic 34px ' + disp; top = wrapText(ctx, '“' + R.question + '”', W / 2, 330, W - 220, 44, 2) + 10; }
    // the spread, laid out as in the app, fitted into the middle of the image
    var maxX = 0, maxY = 0; sp.positions.forEach(function (p) { maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); });
    var n = sp.positions.length, areaW = W - (n <= 3 ? 140 : 200), areaH = n > 6 ? 1080 : n > 3 ? 820 : 640, gapR = .16, lblR = .2;
    var cw = Math.min(areaW / (maxX + 1 + maxX * gapR), areaH / ((maxY + 1) * 1.6 + maxY * (gapR + lblR) + lblR), 300);
    var gap = cw * gapR, row = cw * 1.6 + gap + cw * lblR, sw = maxX * (cw + gap) + cw, sx = (W - sw) / 2, sy = top + 30;
    var jobs = sp.positions.map(function (p, i) {
      var x = sx + p.x * (cw + gap), y = sy + p.y * row;
      return drawCard(ctx, R.draw[i], x, y, cw, p.cross).then(function () {
        if (p.cross) return;
        ctx.fillStyle = c.muted; ctx.font = Math.max(18, cw * .11) + 'px ' + body; ctx.textAlign = 'center';
        ctx.fillText((sp.positions.length > 3 ? (i + 1) + ' · ' : '') + p.label, x + cw / 2, y + cw * 1.6 + cw * .14 + 6);
      });
    });
    return Promise.all(jobs).then(function () {
      var y = sy + maxY * row + cw * 1.6 + cw * lblR + 80;
      ctx.textAlign = 'left'; var lx = 120, lw = W - 240, few = n <= 5;
      if (n > 5) {
        // big spreads: every card in two tidy columns, so nothing gets cut off
        var colW = lw / 2, rows = Math.ceil(n / 2), rh = Math.min(46, (H - 200 - y) / rows);
        R.draw.forEach(function (d, i) {
          var cx = lx + (i < rows ? 0 : colW), cy = y + (i % rows) * rh, name = d.card.name + (d.reversed ? ' ↺' : '');
          ctx.fillStyle = c.accent; ctx.font = '500 26px ' + disp; ctx.fillText((i + 1) + '.', cx, cy);
          ctx.fillStyle = c.text; ctx.font = '28px ' + body;
          while (ctx.measureText(name).width > colW - 70 && name.length > 4) name = name.slice(0, -2);
          ctx.fillText(name, cx + 50, cy);
        });
        if (R.draw.some(function (d) { return d.reversed; })) { ctx.fillStyle = c.muted; ctx.font = '22px ' + body; ctx.fillText('↺ = reversed', lx, y + rows * rh + 4); }
        y = H;
      }
      R.draw.forEach(function (d, i) {
        if (y > H - 300) return;
        ctx.fillStyle = c.accent; ctx.font = '500 26px ' + disp; ctx.fillText((i + 1) + '. ' + d.position.label.toUpperCase(), lx, y);
        ctx.fillStyle = c.text; ctx.font = '32px ' + body; ctx.fillText(d.card.name + (d.reversed ? ' (reversed)' : ''), lx + 330, y);
        if (few) { ctx.fillStyle = c.muted; ctx.font = '26px ' + body; wrapText(ctx, d.card.keywords, lx + 330, y + 36, W - lx - 330 - 110, 30, 1); y += 30; }
        y += 52;
      });
      // the reading-it-together notes, as far as they fit
      if (n > 1 && y < H - 420) {
        var tmp = document.createElement('div'); tmp.innerHTML = readingTogether(sp);
        var notes = Array.prototype.map.call(tmp.querySelectorAll('.together p'), function (p) { return p.textContent; }).filter(function (x) { return x.indexOf('How this spread reads') !== 0; });
        y += 26; ctx.fillStyle = c.accent; ctx.font = '500 28px ' + disp; ctx.fillText('READING IT TOGETHER', lx, y); y += 46;
        ctx.fillStyle = c.text; ctx.font = '29px ' + body;
        notes.forEach(function (x) { if (y < H - 230) y = wrapText(ctx, x, lx, y, lw, 40, 3) + 14; });
      }
      ctx.textAlign = 'center'; ctx.fillStyle = c.accent; ctx.globalAlpha = .85; ctx.font = '500 28px ' + disp;
      ctx.fillText('MADE WITH ALTERIA  ·  ' + t.name.toUpperCase() + ' DECK', W / 2, H - 92); ctx.globalAlpha = 1;
      return cv.toDataURL('image/png');
    });
  }

  function spreadAboutHTML(sp) {
    var n = sp.positions.length, all = window.Spreads, k = all.indexOf(sp), prev = all[(k - 1 + all.length) % all.length], next = all[(k + 1) % all.length];
    var nav = '<div class="sa-nav"><button class="iconbtn" data-act="spreadAboutGo" data-id="' + prev.id + '" aria-label="Previous spread: ' + esc(prev.name) + '">‹</button>' +
      '<div class="grow"><label for="saSel" class="sr-only">Read about a spread</label><select id="saSel">' + (window.SpreadGroups || [['', '']]).map(function (g) {
        var list = all.filter(function (x) { return (window.SpreadGroups ? x.cat === g[0] : true); }); if (!list.length) return '';
        return (g[1] ? '<optgroup label="' + esc(g[1]) + '">' : '') + list.map(function (x) { return '<option value="' + x.id + '"' + (x === sp ? ' selected' : '') + '>' + esc(x.name) + (x.id === R.spreadId ? ' (in use)' : '') + '</option>'; }).join('') + (g[1] ? '</optgroup>' : '');
      }).join('') + '</select></div>' +
      '<button class="iconbtn" data-act="spreadAboutGo" data-id="' + next.id + '" aria-label="Next spread: ' + esc(next.name) + '">›</button></div>';
    return nav + '<div class="center">' + miniLayout(sp, Math.min(220, 60 + n * 14), true) + '</div><h1 class="center">' + esc(sp.name) + '</h1>' +
      '<p class="center small muted">' + esc(groupName(sp.cat)) + ' · ' + n + ' card' + (n > 1 ? 's' : '') + '</p>' +
      '<div class="panel"><p><b>What it’s for.</b> ' + esc(sp.about) + '</p><p><b>How to read it.</b> ' + esc(sp.howTo) + '</p></div>' +
      '<h2>The positions</h2><div class="panel reading-list">' + sp.positions.map(function (p, i) {
        return '<div class="item"><div class="num">' + (i + 1) + '</div><div class="grow"><div>' + esc(p.label) + '</div><div class="small muted">' + esc(p.hint) + '</div></div></div>';
      }).join('') + '</div>' +
      '<p class="center"><button class="linkbtn" data-act="bookTo" data-id="tarot" data-t="Why Spreads Work">Why spreads work ›</button></p>' +
      '<div class="btns">' + (sp.id === R.spreadId ? '' : '<button class="btn ghost" data-act="spreadUse" data-id="' + sp.id + '">Use this spread</button>') + '<button class="btn" data-act="closeSheet">Got it</button></div>';
  }

  function spreadPickerHTML() {
    var fav = S.favSpreads || [];
    var h = '<h1 class="center">Choose a spread</h1><p class="center small muted">' + window.Spreads.length + ' spreads. Tap ⓘ to learn how each one reads, ☆ to keep it at the top.</p>';
    h += '<div class="btns" style="margin-top:4px"><button class="btn ghost sm" data-act="dsNew">+ Design your own spread</button></div>';
    var own = (window.SpreadGroups || []).filter(function (g) { return g[0] === 'custom'; });
    var groups = own.concat([['__fav', 'Favorites']], (window.SpreadGroups || []).filter(function (g) { return g[0] !== 'custom'; }));
    groups.forEach(function (g) {
      var list = g[0] === '__fav' ? fav.map(function (id) { return window.Spreads.filter(function (s) { return s.id === id; })[0]; }).filter(Boolean) : window.Spreads.filter(function (s) { return s.cat === g[0]; });
      if (!list.length) return;
      h += '<h2>' + esc(g[1]) + '</h2><div class="panel reading-list">' + list.map(function (s) {
        var n = s.positions.length;
        return '<div class="item spread-item' + (s.id === R.spreadId ? ' on' : '') + '"><div class="mini-wrap" data-act="spreadUse" data-id="' + s.id + '">' + miniLayout(s, 40) + '</div>' +
          '<div class="grow" data-act="spreadUse" data-id="' + s.id + '" role="button"><div>' + esc(s.name) + (s.id === R.spreadId ? ' <span class="accent small">✓</span>' : '') + '</div><div class="small muted">' + n + ' card' + (n > 1 ? 's' : '') + ' · ' + esc(s.blurb) + '</div></div>' +
          '<button class="iconbtn fav-btn' + (fav.indexOf(s.id) >= 0 ? ' on' : '') + '" data-act="favSpread" data-id="' + s.id + '" aria-label="' + (fav.indexOf(s.id) >= 0 ? 'Remove from favorites' : 'Add to favorites') + '">' + (fav.indexOf(s.id) >= 0 ? '★' : '☆') + '</button>' +
          (s.mine ? '<button class="iconbtn" data-act="dsEdit" data-id="' + s.id + '" aria-label="Edit ' + esc(s.name) + '">✎</button>' : '<button class="iconbtn" data-act="spreadInfo" data-id="' + s.id + '" aria-label="About ' + esc(s.name) + '">ⓘ</button>') + '</div>';
      }).join('') + '</div>';
    });
    return h + '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>';
  }

  /* Cards as big as the screen allows: the largest width that fits the screen's width and the height left
   * under the header, so a spread sits on one screen. Very tall spreads stop shrinking at a readable size
   * and scroll instead. */
  function layoutSpread(sp) {
    var mat = matOn(), W = Math.min(window.innerWidth, 560) - 32 - (mat ? 24 : 0), maxX = 0, maxY = 0, n = sp.positions.length;
    sp.positions.forEach(function (p) { maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); });
    var k = n === 1 ? 1 : 1.1; // space between cards, in card sizes
    // room under the compact header and above the tab bar, leaving the buttons just below the fold
    var Hroom = Math.max(320, window.innerHeight - 64 - 96 - (R.question ? 30 : 0) - (mat ? 24 : 0));
    var byW = W / (maxX * k + 1);
    var lblR = 0.17;
    var byH = Hroom / ((maxY * k + 1) * (1.6 + lblR));
    var cw = Math.min(n === 1 ? 230 : 170, byW, Math.max(byH, 74));
    var small = cw < 78; R.small = small; // small cards: just a number under each; the strip below has the names
    var lbl = Math.round(cw * lblR) < 18 ? 18 : Math.round(cw * lblR);
    var ch = cw * 1.6, stepX = k * cw, stepY = k * (ch + lbl);
    var width = maxX * stepX + cw, height = maxY * stepY + ch + lbl;
    var nextI = R.mode === 'step' ? R.revealed.indexOf(false) : -1;
    var h = '<div class="table-stage" data-k="' + esc(R.draw.map(function (d) { return d.card.id + (d.reversed ? 'r' : ''); }).join(',')) + '"><div class="spread" style="width:' + width.toFixed(1) + 'px;height:' + height.toFixed(1) + 'px">';
    sp.positions.forEach(function (p, i) {
      var d = R.draw[i], x = p.x * stepX, y = p.y * stepY, fly = '';
      if (R.justDealt) {
        // each card leaves the top of the deck (above the spread, in the middle) and lands in its place
        var dx = width / 2 - cw / 2 - x, dy = -Math.max(160, y + ch * .9), dr = ((i % 2 ? 1 : -1) * (8 + (i * 7) % 9));
        if (p.cross) { var t = dx; dx = dy; dy = -t; }
        fly = ';--dx:' + dx.toFixed(0) + 'px;--dy:' + dy.toFixed(0) + 'px;--dr:' + dr + 'deg;--dd:' + (i * (n > 6 ? 0.07 : 0.11)).toFixed(2) + 's';
      }
      h += '<div class="slot' + (p.cross ? ' cross' : '') + (i === nextI && R.stepShown == null ? ' next' : '') + '" style="left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + cw.toFixed(1) + 'px' + fly + '">' +
        TH.cardHTML(d.card, { theme: themeOf(d), backTheme: TH.current(), faceUp: R.revealed[i], reversed: d.reversed, cls: 'tap' + (R.justDealt ? ' deal' : ''), attrs: ' data-act="reveal" data-i="' + i + '" role="button" aria-label="' + esc(p.label) + (R.revealed[i] ? ': ' + esc(d.card.name) : ', face down') + '" style="animation-delay:' + (i * 0.06) + 's"' }) +
        '<div class="lbl' + (small ? ' num' : '') + '">' + (small ? (i + 1) : (n > 3 ? (i + 1) + ' · ' : '') + esc(p.label)) + '</div></div>';
    });
    if (R.justDealt) dealSounds(n);
    R.justDealt = false; // deal in once; later redraws (each flip) don't replay it
    return h + '</div></div>';
  }

  /* ---------- horoscope as scannable rows ---------- */
  // "text (Venus in Scorpio)" -> text, "Venus in Scorpio"
  function splitWhere(x) { var m = /^(.*)\s\(([^)]+)\)$/.exec(x || ''); return m ? [m[1], m[2]] : [x, '']; }
  function horoRow(glyph, label, text, sub) {
    return '<div class="hrow"><div class="hg" aria-hidden="true">' + glyph + '</div><div class="grow"><div class="hl">' + esc(label) + (sub ? ' <span class="hs">' + esc(sub) + '</span>' : '') + '</div><div class="ht">' + esc(text) + '</div></div></div>';
  }
  function horoRows(hz, full) {
    var love = splitWhere(hz.love), drive = splitWhere(hz.drive);
    return '<div class="hlead">' + esc(hz.today) + '</div>' +
      horoRow(Icon('pMoon'), 'Mood', hz.mood, 'Moon in ' + hz.moonSign) +
      horoRow(Icon('pVenus'), 'Love & money', love[0], love[1]) +
      horoRow(Icon('pMars'), 'Drive', drive[0], drive[1]) +
      (full ? horoRow(Icon('pMercury'), 'Mind', hz.mind, '') : '') +
      horoRow(Icon('pSun'), 'This month', hz.month, '');
  }

  /* ---------- App icon ---------- */
  function iconState() {
    if (!window.ArcanaIcons) return null;
    try { return { list: JSON.parse(ArcanaIcons.list()), current: ArcanaIcons.current() }; } catch (e) { return null; }
  }
  // the three home-screen icon looks (Android only)
  var ICON_LOOKS = {
    'default': { name: 'Eye', note: 'Alteria’s eye, from the Nebulon Fool' },
    crescent: { name: 'Crescent', note: 'Gold moon and star' },
    plain: { name: 'Plain', note: 'A quiet star, for keeping the app low-key' }
  };
  function iconName(key) { return (ICON_LOOKS[key] || ICON_LOOKS['default']).name; }
  function iconTile(key) {
    if (key === 'crescent') return '<svg viewBox="0 0 108 108" aria-hidden="true"><circle cx="54" cy="54" r="54" fill="#0A1020"/><path fill="#CDB57F" d="M64,28a28,28 0,1 0,0 52a22,22 0,1 1,0 -52z"/><path fill="#CDB57F" d="M74,40l2.5,7.5 7.5,2.5 -7.5,2.5 -2.5,7.5 -2.5,-7.5 -7.5,-2.5 7.5,-2.5z"/></svg>';
    if (key === 'plain') return '<svg viewBox="0 0 108 108" aria-hidden="true"><circle cx="54" cy="54" r="54" fill="#4A5060"/><path fill="#F2F2F2" d="M54,34 L58.5,49.5 L74,54 L58.5,58.5 L54,74 L49.5,58.5 L34,54 L49.5,49.5 Z"/></svg>';
    return '<img src="icons/alteria-eye.png" alt="">';
  }
  function iconPickerHTML() {
    var ic = iconState(); if (!ic) return '';
    var keys = ['default', 'crescent', 'plain'].filter(function (k) { return ic.list.indexOf(k) >= 0; });
    var h = '<h1 class="center">App icon</h1><p class="center small muted">Your home screen updates in a few seconds. On some phones you may need to add the icon to the home screen again.</p>';
    h += '<div class="icon-grid">' + keys.map(function (k) { return iconCell(k, ic.current); }).join('') + '</div>';
    return h + '<div class="btns"><button class="btn" data-act="closeSheet">Done</button></div>';
  }
  function iconCell(k, cur) {
    var L = ICON_LOOKS[k];
    return '<button class="icon-cell' + (k === cur ? ' on' : '') + '" data-act="iconSet" data-k="' + esc(k) + '" aria-label="' + esc(L.name + ': ' + L.note) + (k === cur ? ', in use' : '') + '"><div class="icon-tile">' + iconTile(k) + '</div><div class="cap">' + esc(L.name) + '</div></button>';
  }

  function systemChips() {
    return '<div class="chips">' + [['western', 'Western'], ['vedic', 'Vedic (Jyotish)']].map(function (x) { return '<button class="chip' + (S.system === x[0] ? ' on' : '') + '" data-act="system" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  screens.stars = function () {
    if (S.system === 'vedic') return vedicStars();
    var h = '<div class="topbar"><h1>Stars</h1></div>' + systemChips() + '<div class="seg">' +
      [['horo', 'Horoscopes'], ['sky', 'Sky now'], ['chart', 'Birth chart']].map(function (t) { return '<button class="' + (S.starsTab === t[0] ? 'on' : '') + '" data-act="starsTab" data-id="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + guideHint();
    var now = new Date();
    if (S.starsTab === 'horo') {
      var sel = S.horoSign; if (sel == null) { sel = mySign(); if (sel == null) sel = signIdx(A.positions(now)[0].sign); }
      h += '<div class="grid g4">' + AT.signs.map(function (s, i) {
        return '<div class="pick' + (i === sel ? ' sel' : '') + '" data-act="pickSign" data-i="' + i + '">' + TH.symbolCardHTML({ big: s.glyph, bigSize: 40, artKey: 'sign-' + s.name.toLowerCase() }) + '<div class="cap' + (i === sel ? ' accent' : '') + '">' + s.name + '</div></div>';
      }).join('') + '</div>';
      var hz = window.Horoscope.forSign(sel, now);
      h += '<div class="panel deco horo fade-in"><h3>' + AstroIcon(hz.sign.glyph) + ' ' + hz.sign.name + ' <span class="small muted">' + hz.sign.dates + '</span></h3>' +
        '<p class="small muted">' + hz.sign.element + ' · ' + hz.sign.modality + ' · ruled by ' + hz.sign.ruler + '</p>' +
        '<div class="small muted" style="margin:8px 0 2px">Today · ' + esc(hz.todayTopic) + '</div>' + horoRows(hz, true) +
        '<p class="small muted" style="margin-top:10px">' + esc(hz.sign.about) + '</p>' + (window.ARCHIVE ? '' : '<div class="btns"><button class="btn ghost small" data-act="shareHoro" data-i="' + sel + '">Share</button></div>') + '</div>';
      h += '<p class="fine">Built from today’s real planet positions using solar houses.</p>';
    } else if (S.starsTab === 'sky') {
      var sky = A.positions(now), ph = A.moonPhase(now);
      h += '<p class="small muted center">' + esc(now.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })) + '</p>';
      h += wheelSVG(sky, null);
      h += '<div class="panel row">' + moonSVG(ph.elongation, 40) + '<div class="grow"><h3>' + ph.name + '</h3><div class="small muted">' + Math.round(ph.illumination * 100) + '% lit</div></div></div>';
      h += '<div class="panel sky">' + sky.map(function (b) {
        return '<div class="r" data-act="bodyInfo" data-n="' + b.name + '"><div class="g">' + AstroIcon(AT.bodies[b.name].glyph) + '</div><div class="n">' + b.name + '</div><div class="s">' + b.text + (b.retrograde ? '<span class="rx">Rx</span>' : '') + '</div></div>';
      }).join('') + '</div>';
    } else {
      var c = chart();
      if (!c) return h + '<div class="panel center"><p>Add your birth date (and time + place for your rising sign).</p><button class="btn" data-act="tab" data-tab="me">Set up profile</button></div>';
      var sun = c.bodies[0], moon = c.bodies[1];
      var big = [['Sun', sun.sign], ['Moon', moon.sign]]; if (c.angles) big.push(['Rising', c.angles.asc.sign]);
      h += '<div class="grid g3">' + big.map(function (b) {
        var s = AT.signs[signIdx(b[1])];
        return '<div data-act="signInfo" data-n="' + b[1] + '">' + TH.symbolCardHTML({ top: b[0], big: s.glyph, bigSize: 40, bottom: b[1], artKey: 'sign-' + b[1].toLowerCase() }) + '</div>';
      }).join('') + '</div>';
      h += wheelSVG(c.bodies, c.angles ? c.angles.ascendant : null);
      if (!c.hasTime) h += '<p class="small muted center">No birth time, so planets are shown for noon. Add a time and place for your rising sign and houses.</p>';
      h += '<div class="panel sky">' + c.bodies.map(function (b) {
        return '<div class="r" data-act="bodyInfo" data-n="' + b.name + '"><div class="g">' + AstroIcon(AT.bodies[b.name].glyph) + '</div><div class="n">' + b.name + '</div><div class="s">' + b.text + (b.retrograde ? '<span class="rx">Rx</span>' : '') + (b.house ? ' · H' + b.house : '') + '</div></div>';
      }).join('') + (c.angles ? '<div class="r"><div class="g">↑</div><div class="n">Rising</div><div class="s">' + c.angles.asc.text + '</div></div><div class="r"><div class="g">MC</div><div class="n">Midheaven</div><div class="s">' + c.angles.mc.text + '</div></div>' : '') + '</div>';
      h += '<div class="toggle panel"><div><div>Use rising sign for horoscopes</div><div class="small muted">Many astrologers read daily horoscopes by rising sign</div></div><div class="switch' + (S.useRising ? ' on' : '') + '" data-act="useRising"></div></div>';
    }
    return h;
  };

  /* ---------- Vedic (Jyotish) ---------- */
  var VT = window.VedicText, V = window.Vedic;
  var NODE_GLYPH = { Rahu: '☊︎', Ketu: '☋︎' };
  function grahaGlyph(n) { return NODE_GLYPH[n] || AT.bodies[n].glyph; }
  function grahaRow(g, showHouse) {
    var r = VT.rashis[g.signIndex], nk = VT.nakshatras[g.nakshatra.index];
    return '<div class="r" data-act="grahaInfo" data-n="' + g.name + '"><div class="g">' + AstroIcon(grahaGlyph(g.name)) + '</div><div class="n">' + VT.grahas[g.name].sk + '</div><div class="s">' +
      g.degree + '°' + pad(g.minute) + '′ ' + r.name + (g.retrograde && g.name !== 'Rahu' && g.name !== 'Ketu' ? '<span class="rx">R</span>' : '') +
      (showHouse && g.house ? ' · H' + g.house : '') + '<div class="small">' + nk[0] + ' ' + g.nakshatra.pada + '</div></div></div>';
  }

  // South Indian chart: signs sit in fixed boxes, Lagna is marked with a diagonal
  function southChart(k) {
    var size = 340, c = size / 4;
    var POS = { 11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0], 3: [3, 1], 4: [3, 2], 5: [3, 3], 6: [2, 3], 7: [1, 3], 8: [0, 3], 9: [0, 2], 10: [0, 1] };
    var s = '<svg class="wheel" viewBox="-2 -2 ' + (size + 4) + ' ' + (size + 4) + '">';
    s += '<rect x="0" y="0" width="' + size + '" height="' + size + '" style="fill:var(--surface);stroke:var(--accent);stroke-width:1.4"/>';
    s += '<rect x="' + c + '" y="' + c + '" width="' + 2 * c + '" height="' + 2 * c + '" style="fill:var(--bg);stroke:var(--accent);stroke-width:1"/>';
    for (var i = 1; i < 4; i++) {
      s += '<line x1="' + i * c + '" y1="0" x2="' + i * c + '" y2="' + c + '" style="stroke:var(--accent)"/><line x1="' + i * c + '" y1="' + 3 * c + '" x2="' + i * c + '" y2="' + size + '" style="stroke:var(--accent)"/>';
      s += '<line x1="0" y1="' + i * c + '" x2="' + c + '" y2="' + i * c + '" style="stroke:var(--accent)"/><line x1="' + 3 * c + '" y1="' + i * c + '" x2="' + size + '" y2="' + i * c + '" style="stroke:var(--accent)"/>';
    }
    for (var si = 0; si < 12; si++) {
      var p = POS[si], x = p[0] * c, y = p[1] * c;
      s += '<text x="' + (x + 5) + '" y="' + (y + 13) + '" font-size="9" style="fill:var(--muted)">' + VT.rashis[si].name + '</text>';
      var items = [];
      if (k.lagna && k.lagna.signIndex === si) {
        s += '<line x1="' + x + '" y1="' + (y + c - 22) + '" x2="' + (x + 22) + '" y2="' + (y + c) + '" style="stroke:var(--accent);stroke-width:1.2"/>';
        items.push('<tspan style="fill:var(--accent)">La</tspan>');
      }
      k.grahas.forEach(function (g) { if (g.signIndex === si) items.push(VT.grahas[g.name].abbr + (g.retrograde && g.name !== 'Rahu' && g.name !== 'Ketu' ? 'ᴿ' : '')); });
      items.forEach(function (it, n) {
        s += '<text x="' + (x + 10 + (n % 2) * 36) + '" y="' + (y + 34 + Math.floor(n / 2) * 18) + '" font-size="14" style="fill:var(--text);font-family:var(--font-display)">' + it + '</text>';
      });
    }
    s += '<text x="' + size / 2 + '" y="' + (size / 2 - 6) + '" text-anchor="middle" font-size="18" style="fill:var(--accent);font-family:var(--font-display);letter-spacing:var(--display-spacing);text-transform:var(--display-case)">Rasi</text>';
    s += '<text x="' + size / 2 + '" y="' + (size / 2 + 16) + '" text-anchor="middle" font-size="11" style="fill:var(--muted)">' + (privOn() ? 'your chart' : esc(k.date.toISOString().slice(0, 10))) + '</text>';
    return s + '</svg>';
  }

  function vedicStars() {
    var now = new Date();
    var h = '<div class="topbar"><h1>Stars</h1></div>' + systemChips() + '<div class="seg">' +
      [['rashifal', 'Rashifal'], ['panchang', 'Panchang'], ['kundli', 'Kundli']].map(function (t) { return '<button class="' + (S.vedicTab === t[0] ? 'on' : '') + '" data-act="vedicTab" data-id="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + guideHint();
    if (S.vedicTab === 'rashifal') {
      var sel = S.rashiSel; if (sel == null) sel = myRashi(); if (sel == null) sel = V.panchang(now).moonRashi;
      h += '<p class="small muted">Vedic daily readings go by your <b>Moon sign</b> (rashi), not your Sun sign.' + (myRashi() == null ? ' <span class="accent" data-act="tab" data-tab="me">Add your birth details to find yours ›</span>' : '') + '</p>';
      h += '<div class="grid g4">' + VT.rashis.map(function (r, i) {
        return '<div class="pick' + (i === sel ? ' sel' : '') + '" data-act="pickRashi" data-i="' + i + '">' + TH.symbolCardHTML({ big: AT.signs[i].glyph, bigSize: 40, artKey: 'sign-' + r.western.toLowerCase() }) + '<div class="cap' + (i === sel ? ' accent' : '') + '">' + r.name + '</div></div>';
      }).join('') + '</div>';
      var v = window.Horoscope.vedicForRashi(sel, now);
      h += '<div class="panel fade-in"><h3>' + AstroIcon(AT.signs[sel].glyph) + ' ' + v.rashi.name + ' <span class="small muted">' + v.rashi.western + ' · lord ' + VT.grahas[v.rashi.lord].sk + '</span></h3>' +
        '<p><b>Today</b> (Chandra in ' + v.moonIn + ', your ' + ord(v.moonHouse) + ' house) <span class="badge' + (v.todayGood ? ' accent' : '') + '">' + (v.todayGood ? 'favorable' : 'mixed') + '</span></p><p>' + esc(v.today) + '</p>' +
        '<p class="small">' + esc(v.sun) + '</p><p class="small">' + esc(v.jupiter) + '</p>' + (v.saturn ? '<p class="small"><b>Shani:</b> ' + esc(v.saturn) + '</p>' : '') + '</div>';
      h += '<p class="fine">Gochar (transits) counted from the Moon sign, sidereal zodiac, Lahiri ayanamsa.</p>';
    } else if (S.vedicTab === 'panchang') {
      var p = V.panchang(now), nk = VT.nakshatras[p.nakshatra.index], vara = VT.varas[p.vara];
      var tithiName = p.tithiNum === 15 ? (p.paksha === 'Shukla' ? 'Purnima' : 'Amavasya') : VT.tithis[p.tithiNum - 1];
      h += '<p class="small muted center">' + esc(now.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })) + '</p>';
      h += '<div class="grid g3">' +
        '<div>' + TH.symbolCardHTML({ top: 'Tithi', big: String(p.tithiNum), bigSize: 40, bottom: tithiName }) + '<div class="cap">' + p.paksha + ' paksha</div></div>' +
        '<div data-act="nakInfo" data-i="' + p.nakshatra.index + '">' + TH.symbolCardHTML({ top: 'Nakshatra', big: String(p.nakshatra.index + 1), bigSize: 40, bottom: nk[0], artKey: 'nak-' + (p.nakshatra.index + 1) }) + '<div class="cap">pada ' + p.nakshatra.pada + '</div></div>' +
        '<div>' + TH.symbolCardHTML({ top: 'Vara', big: grahaGlyph(vara[1]), bigSize: 38, bottom: vara[0] }) + '<div class="cap">' + VT.grahas[vara[1]].sk + '’s day</div></div></div>';
      h += '<div class="panel sky">' +
        '<div class="r"><div class="n">Tithi</div><div class="s">' + p.paksha + ' ' + tithiName + '</div></div>' +
        '<div class="r" data-act="nakInfo" data-i="' + p.nakshatra.index + '"><div class="n">Nakshatra</div><div class="s">' + nk[0] + ' (pada ' + p.nakshatra.pada + ') · ' + nk[1] + '</div></div>' +
        '<div class="r"><div class="n">Yoga</div><div class="s">' + VT.yogas[p.yoga] + '</div></div>' +
        '<div class="r"><div class="n">Karana</div><div class="s">' + p.karana + '</div></div>' +
        '<div class="r"><div class="n">Vara</div><div class="s">' + vara[0] + ' (' + vara[1] + ')</div></div>' +
        '<div class="r"><div class="n">Chandra</div><div class="s">' + VT.rashis[p.moonRashi].name + '</div></div>' +
        '<div class="r"><div class="n">Surya</div><div class="s">' + VT.rashis[p.sunRashi].name + '</div></div></div>';
      h += '<h2>Grahas now</h2><div class="panel sky">' + V.positions(now).map(function (g) { return grahaRow(g, false); }).join('') + '</div>';
      h += '<p class="fine">A traditional panchang day starts at sunrise. These are the values for this moment. Ayanamsa ' + V.ayanamsa(now).toFixed(2) + '° (Lahiri).</p>';
    } else {
      var k = kundli();
      if (!k) return h + '<div class="panel center"><p>Add your birth date, time and place to cast your kundli.</p><button class="btn" data-act="tab" data-tab="me">Set up profile</button></div>';
      var jn = VT.nakshatras[k.janmaNakshatra.index];
      h += '<div class="grid g3">' +
        (k.lagna ? '<div>' + TH.symbolCardHTML({ top: 'Lagna', big: AT.signs[k.lagna.signIndex].glyph, bigSize: 40, bottom: VT.rashis[k.lagna.signIndex].name, artKey: 'sign-' + A.SIGNS[k.lagna.signIndex].toLowerCase() }) + '</div>' : '<div class="panel small center muted lagna-missing">Add birth time for Lagna</div>') +
        '<div>' + TH.symbolCardHTML({ top: 'Chandra', big: AT.signs[k.moonRashi].glyph, bigSize: 40, bottom: VT.rashis[k.moonRashi].name, artKey: 'sign-' + A.SIGNS[k.moonRashi].toLowerCase() }) + '</div>' +
        '<div data-act="nakInfo" data-i="' + k.janmaNakshatra.index + '">' + TH.symbolCardHTML({ top: 'Nakshatra', big: String(k.janmaNakshatra.index + 1), bigSize: 40, bottom: jn[0], artKey: 'nak-' + (k.janmaNakshatra.index + 1) }) + '</div></div>';
      h += southChart(k);
      if (!k.hasTime) h += '<p class="small muted center">No birth time, so noon is used. Add a time and place for Lagna and houses.</p>';
      h += '<div class="panel sky">' + k.grahas.map(function (g) { return grahaRow(g, true); }).join('') + '</div>';
      var cd = V.currentDasha(k.dashas, now);
      if (cd) {
        var f = function (d) { return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }); };
        h += '<h2>Vimshottari dasha</h2><div class="panel"><p><b>' + VT.grahas[cd.maha.lord].sk + ' Mahadasha</b> <span class="small muted">' + f(cd.maha.start) + ' – ' + f(cd.maha.end) + '</span></p>' +
          '<p class="small">' + esc(VT.dasha[cd.maha.lord]) + '</p>' +
          '<p><b>' + VT.grahas[cd.antar.lord].sk + ' Antardasha</b> <span class="small muted">' + f(cd.antar.start) + ' – ' + f(cd.antar.end) + '</span></p>' +
          (cd.next ? '<p class="small muted">Next: ' + VT.grahas[cd.next.lord].sk + ' Mahadasha from ' + f(cd.next.start) + '</p>' : '') + '</div>';
        h += '<div class="panel sky">' + k.dashas.filter(function (d) { return d.end > k.date && d.start < new Date(k.date.getTime() + 100 * 365.25 * 864e5); }).map(function (d) {
          var cur = d === cd.maha;
          return '<div class="r"><div class="n' + (cur ? ' accent' : '') + '">' + VT.grahas[d.lord].sk + '</div><div class="s">' + f(d.start < k.date ? k.date : d.start) + ' – ' + f(d.end) + (cur ? ' <span class="badge accent">now</span>' : '') + '</div></div>';
        }).join('') + '</div>';
      }
      h += '<p class="fine">Sidereal zodiac · Lahiri ayanamsa · whole-sign houses · mean nodes</p>';
    }
    return h;
  }

  function chaldeanNumbers() {
    var p = S.profile, C = N.chaldean, now = new Date();
    var mool = C.moolank(p.birthDate), bhag = C.bhagyank(p.birthDate), nam = C.namank(p.name);
    var PL = VT.numerologyPlanets;
    function card(label, n, sub) { return '<div data-act="vnumInfo" data-n="' + n + '" data-l="' + label + '">' + TH.symbolCardHTML({ top: label, big: String(n), bigSize: 44, bottom: VT.grahas[PL[n]].sk, artKey: 'num-' + n }) + '<div class="cap">' + sub + '</div></div>'; }
    var h = '<div class="grid g3">' + card('Moolank', mool, 'Psychic number') + card('Bhagyank', bhag, 'Destiny number') + card('Namank', nam.number, 'Name number') + '</div>';
    h += '<div class="panel"><p><b>Moolank ' + mool + '</b> (ruled by ' + VT.grahas[PL[mool]].sk + '): ' + esc(NT.numbers[mool].about) + '</p>' +
      '<p class="small muted">Moolank comes from your birth day and shapes how you see yourself. Bhagyank comes from your full birth date and is the path life pushes you toward. Namank is the vibration of the name you use.</p>' +
      '<p><b>Bhagyank ' + bhag + '</b> (' + VT.grahas[PL[bhag]].sk + '): ' + esc(NT.numbers[bhag].keywords) + '</p>' +
      '<p><b>Namank ' + nam.number + '</b> (' + VT.grahas[PL[nam.number]].sk + '): ' + esc(NT.numbers[nam.number].keywords) + (nam.number === mool || nam.number === bhag ? ' <span class="badge accent">in harmony</span>' : '') + '</p></div>';
    if (!privOn()) h += '<h2>The math</h2><div class="panel"><p class="small muted">The Chaldean system gives letters values from 1 to 8 (9 is sacred and is never assigned).</p><div class="letters">' +
      C.breakdown(p.name).map(function (l) { return '<span>' + l.letter + '<b>' + l.value + '</b></span>'; }).join('') + '</div>' +
      '<p class="small muted" style="margin-top:10px">Name total ' + nam.total + ' → ' + nam.number + ' · Birth date digits → ' + bhag + ' · Day ' + Number(p.birthDate.split('-')[2]) + ' → ' + mool + '</p></div>';
    return h;
  }

  // the deeper layer: life stages (pinnacles + challenges), karmic debt, karmic lessons, maturity
  function numMoreHTML(p, now) {
    var M = NT.more; if (!M) return '';
    var f = function (t, o) { return t.replace(/\{(\w)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); };
    var age = now.getFullYear() - +p.birthDate.slice(0, 4) - ((now.getMonth() + 1) * 100 + now.getDate() < +p.birthDate.slice(5, 7) * 100 + +p.birthDate.slice(8, 10) ? 1 : 0);
    var mat = N.maturity(p.birthDate, p.name);
    var h = '<h2>' + esc(M.maturity) + '</h2><div class="panel row"><div style="width:64px;flex:none">' + TH.symbolCardHTML({ big: String(mat), bigSize: 40, artKey: 'num-' + mat }) + '</div><div class="grow"><b>' + mat + ' · ' + esc(NT.numbers[mat].title) + '</b><div class="small muted">' + esc(M.maturityAbout) + '</div><div class="small">' + esc(NT.numbers[mat].about) + '</div></div></div>';
    h += '<h2>' + esc(M.stages) + '</h2><p class="small muted">' + esc(M.stagesIntro) + '</p><div class="panel num-stages">' + N.pinnacles(p.birthDate).map(function (s, i) {
      var here = age >= s.from && (s.to == null || age <= s.to);
      var when = s.to == null ? f(M.agesLast, { a: s.from, c: s.fromYear }) : f(M.ages, { a: s.from, b: s.to, c: s.fromYear, d: s.toYear });
      if (privOn()) when = when.replace(/ \(.*\)/, '');
      return '<div class="num-stage' + (here ? ' here' : '') + '"><div class="ns-head"><b>' + (i + 1) + '</b><span>' + esc(when) + '</span>' + (here ? '<em>' + esc(M.now) + '</em>' : '') + '</div>' +
        '<p><b>' + esc(M.pinnacle) + ' ' + s.n + ':</b> ' + esc(NT.pinnacle[s.n]) + '</p><p class="small"><b>' + esc(M.challenge) + ' ' + s.challenge + ':</b> ' + esc(NT.challenge[s.challenge]) + '</p></div>';
    }).join('') + '</div>';
    var kd = N.karmicDebt(p.birthDate, p.name), lines = [];
    ['lifePath', 'expression', 'soulUrge', 'personality', 'birthday'].forEach(function (k) { (kd[k] || []).forEach(function (n) { lines.push('<p><b>' + esc(f(M.debtIn, { a: n, b: NT.labels[k].name })) + '</b> ' + esc(NT.debt[n]) + '</p>'); }); });
    var les = N.karmicLessons(p.name);
    h += '<h2>' + esc(M.karmic) + '</h2><div class="panel"><h3>' + esc(M.debtTitle) + '</h3>' + (lines.length ? lines.join('') : '<p class="small muted">' + esc(M.noDebt) + '</p>') +
      '<h3>' + esc(M.lessonsTitle) + '</h3>' + (les.length ? '<p class="small muted">' + esc(M.lessonsIntro) + '</p>' + les.map(function (n) { return '<p><b>' + n + ':</b> ' + esc(NT.lesson[n]) + '</p>'; }).join('') : '<p class="small muted">' + esc(M.noLessons) + '</p>') + '</div>';
    return h;
  }
  /* ---------- Numerology tools: angel numbers, a name tester, the birth grid ---------- */
  var AN = window.AngelNumbers;
  function angelResultHTML(q) {
    var r = AN && AN.read(q);
    if (!r) return '<p class="small muted center">Type a number you keep seeing, or tap one above.</p>';
    return '<div class="angel-res"><div class="angel-n">' + esc(r.n) + '</div><div class="accent">' + esc(r.title) + '</div><p>' + (r.built ? r.meaning : esc(r.meaning)) + '</p><p class="small"><b>A question to ask:</b> ' + esc(r.ask) + '</p></div>';
  }
  function nameResultHTML(name) {
    name = String(name || '').trim();
    if (!/[a-z]/i.test(name)) return '<p class="small muted center">Try a nickname, a pen name, a business name or a handle.</p>';
    var t = function (n) { return esc((NT.numbers[n] || {}).title || ''); };
    var rows = [['Expression', N.expression(name), 'every letter: how the name comes across'], ['Soul Urge', N.soulUrge(name), 'the vowels: what it wants'], ['Personality', N.personality(name), 'the consonants: the first impression']];
    var h = '<div class="name-res">' + rows.map(function (r) { return '<div class="name-num"><b>' + r[1] + '</b><span>' + r[0] + '</span><i>' + t(r[1]) + '</i></div>'; }).join('') + '</div>';
    try { var c = N.chaldean.namank(name); if (c && c.number) h += '<p class="small muted center">Chaldean name number: <b>' + c.number + '</b> · ' + t(c.number) + '</p>'; } catch (e) {}
    return h + '<p class="small muted center">' + rows.map(function (r) { return r[0] + ' is ' + r[2]; }).join('. ') + '.</p>';
  }
  function birthGridHTML(date) {
    var c = AN.birthGrid(date), h = '<div class="lo-shu">';
    AN.grid.forEach(function (row) { row.forEach(function (d) {
      h += '<div class="sq' + (c[d] ? ' on' : '') + (c[d] > 2 ? ' lots' : '') + '"><small>' + d + '</small><b>' + (c[d] ? new Array(c[d] + 1).join(String(d)) : '') + '</b></div>';
    }); });
    h += '</div>';
    var has = [], none = [];
    for (var d = 1; d <= 9; d++) (c[d] ? has : none).push(d);
    h += '<div class="panel">';
    AN.planes.forEach(function (p) {
      var row = AN.grid[p.row], n = row.filter(function (d) { return c[d]; }).length;
      if (n === 3) h += '<p><b>' + p.name + ' row full (' + row.join('-') + '):</b> ' + esc(p.full) + '.</p>';
      else if (!n) h += '<p><b>' + p.name + ' row empty (' + row.join('-') + '):</b> ' + esc(p.empty) + '.</p>';
    });
    h += '<p><b>What you have:</b> ' + has.map(function (d) { return d + ' (' + esc(AN.gridDigit[d].has) + (c[d] > 1 ? ', ×' + c[d] : '') + ')'; }).join('; ') + '.</p>';
    if (none.length) h += '<p><b>Missing:</b> ' + none.map(function (d) { return d + ' (' + esc(AN.gridDigit[d].none) + ')'; }).join('; ') + '.</p>';
    return h + '<p class="small muted">Your birth date’s digits placed on the Lo Shu square. Zeros have no square. An empty square is something you build on purpose, not a flaw.</p></div>';
  }
  function numToolsHTML(withGrid) {
    if (!AN) return '';
    var h = '<h2>Angel numbers</h2><div class="panel"><input id="angelIn" inputmode="numeric" maxlength="8" placeholder="111, 444, 1212…" value="' + esc(S.angelQ || '') + '">' +
      '<div class="chips angel-chips">' + ['111', '222', '444', '777', '1111', '1212'].map(function (n) { return '<button class="chip" data-act="angelPick" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<div id="angelOut">' + angelResultHTML(S.angelQ) + '</div></div>';
    h += '<h2>Try a name</h2><div class="panel"><input id="nameIn" autocomplete="off" placeholder="Any name" value="' + esc(S.nameQ || '') + '"><div id="nameOut">' + nameResultHTML(S.nameQ) + '</div></div>';
    if (withGrid && !privOn()) h += '<h2>Your birth grid</h2>' + birthGridHTML(S.profile.birthDate);
    return h;
  }

  screens.numbers = function () {
    var p = S.profile, now = new Date();
    var h = '<div class="topbar"><h1>Numerology</h1></div>';
    if ((!p.name || !hasBirth()) && privOn()) return h + '<div class="panel center"><p>Private details are hidden right now.</p></div>';
    if (!p.name || !hasBirth()) {
      h += '<div class="panel"><p>Numerology uses your <b>full birth name</b> and <b>birth date</b>.</p>' +
        '<label>Full birth name</label><input data-field="name" value="' + esc(p.name) + '" placeholder="First Middle Last">' +
        '<label>Birth date</label><input type="date" data-field="birthDate" value="' + esc(p.birthDate) + '">' +
        '<div class="btns"><button class="btn" data-act="rerender">Show my numbers</button></div></div>';
      return h + numToolsHTML(false);
    }
    h += '<div class="seg">' + [['pythagorean', 'Western (Pythagorean)'], ['chaldean', 'Indian (Chaldean)']].map(function (t) { return '<button class="' + (S.numSystem === t[0] ? 'on' : '') + '" data-act="numSystem" data-id="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += guideHint();
    if (S.numSystem === 'chaldean') return h + chaldeanNumbers() + numToolsHTML(true);
    var core = { lifePath: N.lifePath(p.birthDate), expression: N.expression(p.name), soulUrge: N.soulUrge(p.name), personality: N.personality(p.name), birthday: N.birthday(p.birthDate) };
    var lp = core.lifePath;
    h += '<div class="hero-card" style="width:44%" data-act="numInfo" data-k="lifePath">' + TH.symbolCardHTML({ top: 'Life Path', big: String(lp), bigSize: 46, bottom: NT.numbers[lp].title, artKey: 'num-' + lp }) + '</div>';
    h += '<p class="center accent small">' + esc(NT.numbers[lp].keywords) + '</p><p class="center">' + esc(NT.numbers[lp].about) + '</p>';
    h += '<div class="grid g4" style="margin-top:14px">' + ['expression', 'soulUrge', 'personality', 'birthday'].map(function (k) {
      var n = core[k];
      return '<div data-act="numInfo" data-k="' + k + '">' + TH.symbolCardHTML({ big: String(n), bigSize: 44, artKey: 'num-' + n }) + '<div class="cap">' + NT.labels[k].name + '</div></div>';
    }).join('') + '</div>';
    var py = N.personalYear(p.birthDate, now), pm = N.personalMonth(p.birthDate, now), pd = N.personalDay(p.birthDate, now);
    h += '<h2>Your cycles right now</h2><div class="panel">' +
      '<p><b>Personal Year ' + py + ':</b> ' + esc(NT.personalYear[py]) + '</p>' +
      '<p><b>Personal Month ' + pm + ':</b> ' + esc(NT.personalYear[pm].replace('year', 'month')) + '</p>' +
      '<p><b>Personal Day ' + pd + ':</b> ' + esc(NT.personalDay[pd]) + '</p></div>';
    h += numToolsHTML(true);
    h += numMoreHTML(p, new Date());
    if (!privOn()) h += '<h2>The math</h2><div class="panel"><p class="small muted">Each letter has a value from 1 to 9. Vowels (outlined) make your Soul Urge, and consonants make your Personality.</p><div class="letters">' +
      N.breakdown(p.name).map(function (l) { return '<span class="' + (l.vowel ? 'v' : '') + '">' + l.letter + '<b>' + l.value + '</b></span>'; }).join('') + '</div>' +
      '<p class="small muted" style="margin-top:10px">Life Path: ' + esc(p.birthDate) + ' → month, day and year are each reduced, then added together and reduced again (11, 22 and 33 stay as master numbers) → <b>' + lp + '</b></p></div>';
    if (!privOn()) h += '<p class="link-row"><button class="btn ghost sm" data-act="tab" data-tab="me">Edit name or birthday ›</button></p>';
    return h;
  };

  screens.me = function () {
    var p = S.profile;
    var h = '<div class="topbar"><div class="row" style="gap:4px">' + meBack() + '<h1>Me</h1></div></div>';
    if (locked()) return h + lockHTML();
    if (privOn()) {
      h += '<h2>Your details</h2><div class="panel vault"><div class="vault-row"><span>Birth name</span><b>Hidden</b></div><div class="vault-row"><span>Birth date</span><b>Hidden</b></div>' +
        '<div class="vault-row"><span>Birth time</span><b>Hidden</b></div><div class="vault-row"><span>Birthplace</span><b>Hidden</b></div>' +
        (recording() ? '<p class="small muted">Hidden while you record. Stop recording to see them.</p>' : '<div class="btns"><button class="btn ghost sm" data-act="privacyOff">Show my details</button></div>') + '</div>';
    } else {
    h += '<h2>Your details</h2><div class="panel">' +
      '<label>Full birth name (for numerology)</label><input data-field="name" value="' + esc(p.name) + '" placeholder="First Middle Last">' +
      '<div class="two"><div><label>Birth date</label><input type="date" data-field="birthDate" value="' + esc(p.birthDate) + '"></div>' +
      '<div><label>Birth time (if known)</label><input type="time" data-field="birthTime" value="' + esc(p.birthTime) + '"></div></div>' +
      '<label>Birthplace</label><select data-field="city"><option value="">Choose a city…</option>' +
      window.Cities.list.map(function (c) { return '<option' + (c.name === p.city ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') +
      '<option value="custom"' + (p.city === 'custom' ? ' selected' : '') + '>Somewhere else (enter coordinates)</option></select>';
    if (p.city === 'custom') h += '<div class="two"><div><label>Latitude (N +, S −)</label><input inputmode="decimal" data-field="lat" value="' + esc(p.lat) + '"></div><div><label>Longitude (E +, W −)</label><input inputmode="decimal" data-field="lon" value="' + esc(p.lon) + '"></div></div>';
    var offs = []; for (var o = -12; o <= 14; o += 0.5) offs.push(o);
    h += '<label>Time zone at birth (UTC offset)</label><select data-field="utcOffset"><option value="">—</option>' + offs.map(function (o) {
      var lab = 'UTC' + (o >= 0 ? '+' : '−') + Math.floor(Math.abs(o)) + (o % 1 ? ':30' : '');
      return '<option value="' + o + '"' + (String(p.utcOffset) === String(o) ? ' selected' : '') + '>' + lab + '</option>';
    }).join('') + '</select><p class="small muted">Filled in automatically from the city and date, including daylight saving. Double-check it for older birth dates.</p></div>';
    }

    if (window.ARCHIVE) h += clearSiteHTML();
    h += heatbarHTML();
    if (!window.ARCHIVE) h += '<h2>Journal</h2>'; // no reading journal on the website
    if (window.ARCHIVE) { }
    else if (!S.journal.length) h += '<p class="small muted">Saved readings show up here.</p>';
    else h += '<div class="panel jr-open-row" data-act="openMyJournal" role="button"><div class="grow"><b>My Journal</b><div class="small muted">' + jrCountLine() + '</div></div><span class="accent">Open ›</span></div>';

    h += '<p class="fine" data-act="showDisclaimer" role="button">For reflection and entertainment · <span class="accent">more</span></p>';
    return h;
  };


  var TABLE_ICON = '<svg class="ti" viewBox="0 0 28 20" width="22" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">' +
    '<path d="M2 9.5h24l-2.2 2.5H4.2z"/><path d="M5.5 12v7M22.5 12v7M9 12v4.5M19 12v4.5" stroke-linecap="round"/>' +
    '<path d="M7.2 8.6l1.2-6.4 4 .8-1.2 6.2z" fill="currentColor" fill-opacity=".25"/><path d="M12.3 8.8V1.5h4v7.3z" fill="currentColor" fill-opacity=".45"/><path d="M17.4 8.8l.9-6.4 4 .6-.9 6.1z" fill="currentColor" fill-opacity=".25"/></svg>';
  function washCards() {
    var h = '<span class="wash" aria-hidden="true" style="--back:' + backCssSmall().replace(/"/g, '&quot;') + '">';
    for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2; h += '<b style="--tx:' + (Math.cos(a) * 70).toFixed(0) + '%;--ty:' + (Math.sin(a) * 38).toFixed(0) + '%;--rot:' + ((i * 47) % 180 - 90) + 'deg;--wd:' + (i * 0.03).toFixed(2) + 's"></b>'; }
    return h + '</span>';
  }
  function roomSheetHTML() {
    var r = Room.settings(S);
    function row(title, key, list, sw) {
      return '<h3 class="room-h">' + title + '</h3><div class="room-row">' + list.map(function (o) {
        return '<button class="room-opt' + (r[key] === o.id ? ' on' : '') + '" data-act="roomSet" data-k="' + key + '" data-id="' + o.id + '" aria-pressed="' + (r[key] === o.id) + '"><span class="sw ' + key + '-sw ' + key + '-' + o.id + '"' + (sw ? sw(o) : '') + '></span><span class="small">' + esc(o.name) + '</span></button>';
      }).join('') + '</div>';
    }
    return '<h1 class="center">Your table</h1><p class="center small muted">How the reading looks. The cards are shuffled the same fair way whatever you pick here.</p>' +
      row('Table', 'surface', Room.SURFACES, function (o) { return o.bg ? ' style="background:' + o.bg().replace(/"/g, '&quot;') + '"' : ''; }) +
      row('Cloth', 'mat', Room.MATS, function (o) { return o.bg ? ' style="background:' + o.bg().replace(/"/g, '&quot;') + '"' : ''; }) +
      row('Light', 'light', Room.LIGHTS) +
      row('Shuffle', 'shuffle', Room.SHUFFLES) +
      row('View', 'view', Room.VIEWS) +
      '<div class="btns"><button class="btn" data-act="closeSheet">Done</button></div>';
  }
  function lockHTML() {
    return '<div class="panel vault center lock"><div class="lock-ic" aria-hidden="true">' + Icon('lock') + '</div><h3>Your private details are locked</h3><p class="small muted">Birth details, journal and backups</p>' +
      '<input id="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="PIN" aria-label="PIN">' +
      '<div class="btns"><button class="btn" data-act="unlock">Unlock</button></div><p id="pinmsg" class="small muted"></p></div>';
  }
  function subTop(title) { return '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="settings" aria-label="Back">' + BACK_SVG + '</button><h1>' + title + '</h1></div></div>'; }
  function meBack() { return '<button class="iconbtn back" data-act="tab" data-tab="' + (S.lastSec || 'today') + '" aria-label="Back">' + BACK_SVG + '</button>'; }
  function decksInOrder() { var m = window.THEME_MANIFEST || []; return TH.list().slice().sort(function (a, b) { return (!!b.images.art - !!a.images.art) || (m.indexOf(a.id) - m.indexOf(b.id)); }); } // painted decks first

  /* ---------- Decks & backs: the deck shelf, the back you lay them out with, and the app icon ---------- */
  screens.decks = function () {
    var cur = TH.current(), bk = TH.backTheme(cur), show = window.TarotData.byId('major-17');
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="library" aria-label="Back">' + BACK_SVG + '</button><h1>Card back</h1></div></div>';
    h += '<h2>Card back</h2><p class="small muted">Any back goes with any deck.</p><div class="grid g4 back-grid">';
    var samples = [{ id: '', name: 'Match deck', t: cur }].concat(decksInOrder().map(function (t) { return { id: t.id, name: t.name, t: t }; }));
    samples.forEach(function (b) {
      var on = (S.back || '') === b.id;
      h += '<button class="back-pick' + (on ? ' on' : '') + '" data-act="pickBack" data-id="' + b.id + '" aria-pressed="' + on + '"><div>' + TH.cardHTML(show, { backOf: b.t.id }) + '</div><div class="cap small">' + esc(b.name) + (on ? ' ✓' : '') + '</div></button>';
    });
    h += '</div>';

    return h;
  };

  /* ---------- a deck as a box on the shelf, and the deck opened ---------- */
  var BOX_COVER = 'major-00'; // The Fool: the card most people know, used as every deck's box front
  function deckBoxHTML(t, on) {
    // a deck with its own painted back shows the back on its box, like a real deck; the rest show the Fool
    var painted = t.images && t.images.back && !t.publicDomain;
    var cov = painted ? TH.cardHTML(window.TarotData.byId(BOX_COVER), { theme: t, backOf: t.id }) : TH.cardHTML(window.TarotData.byId(BOX_COVER), { theme: t, faceUp: true });
    // the box is dressed in the deck's own colors, type and (when it has one) painted back
    var cd = t.card || {}, co = t.colors || {}, fo = t.fonts || {};
    var boxA = cd.back || co.bg2 || '#2a2420', boxB = cd.back2 || co.bg || '#120f0d', ink = cd.backInk || co.accent || '#c9a24f';
    var sideImg = painted ? ';--box-img:url("' + t.base + t.images.back + '")' : '';
    var edge = cd.edge2 || cd.edge || ink;
    var style = '--box-a:' + boxA + ';--box-b:' + boxB + ';--box-ink:' + ink + ';--box-edge:' + edge + ';--box-font:' + (fo.display || 'Georgia, serif').replace(/"/g, "'") + sideImg;
    return '<button class="deck-box' + (on ? ' on' : '') + (painted ? ' painted' : '') + '" style="' + style + '" data-act="openDeck" data-id="' + t.id + '" aria-label="' + esc(t.name) + (on ? ', in use' : '') + '">' +
      '<span class="db-3d"><span class="db-front">' + cov + '<span class="db-flap" aria-hidden="true"></span></span><span class="db-side" aria-hidden="true"><i>' + esc(t.name) + '</i></span></span>' +
      '<span class="db-cap">' + esc(t.name) + '</span>' + (on ? '<span class="db-sub small"><b class="accent">In use</b></span>' : '') + '</button>';
  }
  var DECK_SUITS = [['major', 'Major Arcana'], ['wands', 'Wands'], ['cups', 'Cups'], ['swords', 'Swords'], ['pentacles', 'Pentacles']];

  /* ---------- deck pages: see every card as a grid, or one card at a time (you move it yourself; it never advances on its own) ---------- */
  function viewSwitchHTML() {
    var v = S.deckView === 'one' ? 'one' : 'grid';
    return '<div class="seg view-seg" role="group" aria-label="How to show the cards">' + [['grid', 'All cards'], ['one', 'One at a time']].map(function (x) { return '<button class="' + (v === x[0] ? 'on' : '') + '" data-act="deckView" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  // items: [{ art, name, act, attrs }]; S.slideI is the card on show, kept in range
  function slideHTML(items) {
    var n = items.length, i = Math.max(0, Math.min(n - 1, S.slideI || 0)); S.slideI = i; var it = items[i];
    return '<div class="slide-view" id="slideView">' +
      '<button class="slide-card" data-act="' + it.act + '" ' + it.attrs + ' aria-label="About ' + esc(it.name) + '">' + it.art + '</button>' +
      '<div class="slide-name">' + esc(it.name) + '</div>' +
      '<div class="slide-nav"><button class="iconbtn" data-act="slideGo" data-d="-1" aria-label="Previous card"' + (i === 0 ? ' disabled' : '') + '>‹</button>' +
      '<span class="small muted" aria-live="polite">' + (i + 1) + ' of ' + n + '</span>' +
      '<button class="iconbtn" data-act="slideGo" data-d="1" aria-label="Next card"' + (i === n - 1 ? ' disabled' : '') + '>›</button></div>' +
      '<p class="center small muted">Swipe or use the arrows. Tap the card to read about it.</p></div>';
  }
  var SLIDE_N = 0;
  // one swipe listener for the whole app: a sideways swipe on the viewer moves one card
  (function () { var x0 = null, y0 = null;
    document.addEventListener('touchstart', function (e) { var v = e.target.closest && e.target.closest('#slideView'); if (!v) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    document.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { S.slideSwiped = Date.now(); actions.slideGo({ getAttribute: function () { return dx < 0 ? '1' : '-1'; } }); } }, { passive: true });
  })();
  screens.deck = function () {
    var t = TH.list().filter(function (x) { return x.id === S.openDeck; })[0] || TH.current(), on = t.id === TH.current().id, suit = S.deckSuit || 'major';
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="library" aria-label="Back to the Library">' + BACK_SVG + '</button><h1 class="deck-title' + (t.name.length > 14 ? ' long' : '') + '">' + esc(t.name) + '</h1></div></div>';
    h += '<div class="deck-hero"><div class="deck-hero-box">' + deckBoxHTML(t, on) + '</div><div class="grow">' +
      (t.description ? '<p class="small">' + esc(t.description) + '</p>' : '') + (t.publicDomain ? '<p class="small"><span class="pd-tag">Public domain</span> Free for everyone, here and anywhere else.</p>' : '') + (t.credit ? '<p class="small muted">' + esc(t.credit) + '</p>' : '') +
      (on ? '<p class="accent small">This is the deck you read with.</p>' : '<button class="btn" data-act="theme" data-id="' + t.id + '">Read with this deck</button>') + '</div></div>';
    h += '<label class="deck-suit-pick"><span class="small muted">Showing</span><select id="deckSuitSel" aria-label="Which cards to show">' + DECK_SUITS.map(function (x) { return '<option value="' + x[0] + '"' + (suit === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>';
    var cards = window.TarotData.DECK.filter(function (c) { return suit === 'major' ? c.arcana === 'major' : c.suit === suit; });
    h += viewSwitchHTML(); SLIDE_N = cards.length;
    if (S.deckView === 'one') return h + slideHTML(cards.map(function (c) { return { art: TH.cardHTML(c, { theme: t, faceUp: true }), name: c.name, act: 'deckCard', attrs: 'data-deck="' + t.id + '" data-id="' + c.id + '"' }; }));
    h += '<div class="grid g3 deck-gallery">' + cards.map(function (c) {
      return '<button class="deck-card" data-act="deckCard" data-deck="' + t.id + '" data-id="' + c.id + '">' + TH.cardHTML(c, { theme: t, faceUp: true }) +
        '<span class="cap small">' + esc(c.name) + '</span></button>';
    }).join('') + '</div>';
    return h;
  };


  screens.lendeck = function () {
    var x = Lenormand.styleById(S.openLen || lenStyle()), mine = S.lenOwn && x.id === lenStyle(), cards = [];
    for (var n = 1; n <= 36; n++) cards.push(lenCard(n));
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="library" aria-label="Back to the Library">' + BACK_SVG + '</button><h1 class="deck-title' + (lenNameOf(x).length > 14 ? ' long' : '') + '">' + esc(lenNameOf(x)) + '</h1></div></div>';
    h += '<div class="deck-hero"><div class="deck-hero-box len-hero"><span class="lb-stack">' + Lenormand.card(lenCard(31), x.id) + '</span></div><div class="grow"><p class="small">' + esc(lenNoteOf(x)) + '</p><p class="small muted">36 cards, read in pairs and lines.</p>' +
      (mine ? '<p class="accent small">This is the Lenormand deck you read with.</p>' : '<button class="btn" data-act="lenStyleLib" data-id="' + x.id + '">Read with this deck</button>') + '</div></div>';
    h += viewSwitchHTML(); SLIDE_N = 36;
    if (S.deckView === 'one') return h + slideHTML(cards.map(function (c) { return { art: Lenormand.card(c, x.id), name: c.n + ' · ' + c.name, act: 'lenInfo', attrs: 'data-n="' + c.n + '" data-style="' + x.id + '"' }; }));
    return h + '<div class="grid g3 deck-gallery len-gallery">' + cards.map(function (c) {
      return '<button class="deck-card" data-act="lenInfo" data-n="' + c.n + '" data-style="' + x.id + '">' + Lenormand.card(c, x.id) + '<span class="cap small">' + c.n + ' · ' + esc(c.name) + '</span></button>';
    }).join('') + '</div>';
  };

  /* ---------- Settings ---------- */
  // Settings in folded groups: one line each until you open it, and the app remembers which you left open
  var SET_NOTE = { 'Show in the app': 'Hide what you don’t use', 'Readings': 'Reversed cards, astrology system', 'Text &amp; reading': 'Fonts for low vision and dyslexia', 'Sound &amp; motion': 'Living cards, sounds, vibration',
    'Recording mode': 'A clean screen for videos', 'Privacy': 'Privacy mode and PIN', 'Start fresh': 'Clear history, journal or everything', 'Keep it safe': 'Exports and backups', 'About': 'What Alteria is, and isn’t',
    'Privacy, clearing &amp; backups': 'Unlock to change these' };
  function foldSettings(h) {
    var parts = h.split('<h2>'), out = parts[0], open = S.setOpen || {};
    for (var i = 1; i < parts.length; i++) {
      var k = parts[i].indexOf('</h2>'), title = parts[i].slice(0, k), body = parts[i].slice(k + 5);
      if (title === 'Look') { out += '<h2>' + title + '</h2>' + body; continue; }
      out += '<details class="set-group" data-key="' + title + '"' + (open[title] ? ' open' : '') + '><summary><span class="sg-t">' + title + '</span>' + (SET_NOTE[title] ? '<span class="sg-n">' + SET_NOTE[title] + '</span>' : '') + '</summary><div class="sg-body">' + body + '</div></details>';
    }
    return out;
  }
  screens.settings = function () {
    // Settings is reached from the gear on every screen; only the private parts (PIN, privacy, clearing, backups) wait for the PIN
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="' + (S.setFrom || S.lastSec || 'today') + '" aria-label="Back">' + BACK_SVG + '</button><h1>Settings</h1></div></div>';
    // the home-screen icon (Android only: the page can't change it in a browser)
    var ic = iconState();
    if (ic) h += '<h2>Look</h2><div class="panel row" data-act="iconPicker" role="button"><div class="icon-tile">' + iconTile(ic.current) + '</div>' +
      '<div class="grow"><div>App icon: ' + esc(iconName(ic.current)) + '</div><div class="small muted">Eye, crescent, or a plain one that keeps the app low-key</div></div><button class="iconbtn" data-act="iconPicker">Change</button></div>';

    var OFFS = [['tarot', 'Tarot', 'Card readings and the card of the day'], ['runes', 'Runes', 'Rune stones'], ['crystals', 'Crystals', 'Crystal card readings'], ['lenormand', 'Lenormand', '36-card readings'], ['dreams', 'Dreams', 'Dream journal and symbols'], ['stars', 'Stars', 'Horoscopes, charts and the sky'], ['numbers', 'Numbers', 'Numerology']];
    OFFS = OFFS.filter(function (o) { return o[0] !== 'crystals' || CRYS_ON; });
    h += '<h2>Show in the app</h2><div class="panel"><p class="small muted" style="margin-top:0">Turn off anything you don’t use, for a calmer app. Nothing is deleted, and you can turn it back on any time.</p>' + OFFS.map(function (o) {
      return '<div class="toggle"><div>' + o[1] + '<div class="small muted">' + o[2] + '</div></div><div class="switch' + (shown(o[0]) ? ' on' : '') + '" data-act="toggleShow" data-id="' + o[0] + '" role="switch" aria-checked="' + shown(o[0]) + '"></div></div>'; }).join('') + '</div>';
    h += '<h2>Readings</h2><div class="panel"><div class="small muted">Astrology system</div>' + systemChips() +
      '<div class="toggle"><div>Reversed cards<div class="small muted">Cards can land upside down (and runes can fall merkstave)</div></div><div class="switch' + (S.reversals ? ' on' : '') + '" data-act="toggleRev"></div></div>' +
      '<div class="toggle"><div>Use rising sign for horoscopes</div><div class="switch' + (S.useRising ? ' on' : '') + '" data-act="useRising"></div></div>' + '</div>';
    var fo = function (v, label, note) { return '<button class="font-opt' + (fontPick() === v ? ' on' : '') + ' fo-' + v + '" data-act="setFont" data-v="' + v + '"><span class="fo-name">' + label + '</span><span class="fo-note">' + note + '</span></button>'; };
    h += '<h2>Text &amp; reading</h2><div class="panel"><div class="small muted">Text font, used across the app and in the books</div><div class="font-opts">' +
      fo('atkinson', 'Atkinson Hyperlegible', 'The default. Made for low vision: letters that are hard to mix up') + fo('standard', 'Standard', 'The phone’s system font') + fo('dyslexic', 'OpenDyslexic', 'Weighted letters some readers with dyslexia prefer') + '</div>' +
      '<div class="toggle"><div>Wider letter spacing<div class="small muted">More room between letters and words, easier for many readers with dyslexia</div></div><div class="switch' + (S.wideText ? ' on' : '') + '" data-act="wideText"></div></div>' +
      (speakOK() ? '<div class="small muted" style="margin-top:10px">Read-aloud speed (for “Read it to me” on readings and book pages)</div><div class="chips">' + [[0.8, 'Slower'], [1, 'Normal'], [1.2, 'Faster']].map(function (x) { return '<button class="chip' + (speakRate() === x[0] ? ' on' : '') + '" data-act="speakRate" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') +
      '<p class="small muted" style="margin:10px 0 0">Books have their own text size, spacing and page colour: tap Aa while reading.</p></div>';
    h += '<h2>Sound &amp; motion</h2><div class="panel">' +
      '<div class="toggle"><div>Living cards<div class="small muted">Fire and glowing eyes flicker, card art moves with your phone (and plays its animation where one exists)</div></div><div class="switch' + (S.still ? '' : ' on') + '" data-act="toggleStill"></div></div>' +
      '<div class="toggle"><div>Sounds<div class="small muted">Shuffles and card turns, made on the phone</div></div><div class="switch' + (S.sound !== false ? ' on' : '') + '" data-act="toggleSound"></div></div>' +
      '<div class="toggle"><div>Vibration<div class="small muted">Majors land heavier, reversed cards drag</div></div><div class="switch' + (S.buzz !== false ? ' on' : '') + '" data-act="toggleBuzz"></div></div>' + '</div>';
    if (window.ARCHIVE) h += '<h2>This browser</h2>' + clearSiteHTML();
    h += '<h2>Recording mode</h2><div class="panel">' + '<div class="toggle" data-act="recStart" role="button"><div>Recording mode<div class="small muted">Hides buttons and hints so the screen looks clean on video. Press back to leave it.</div></div><div class="small accent">Start ›</div></div>' + '</div>';

    h += '<h2>About</h2><p class="tagline">' + TAGLINE + '</p>' + disclaimerHTML() + (window.ARCHIVE_WEB ? ARCHIVE_WEB.linksHTML() : '') + '<p class="fine">Planet positions are calculated on your device.</p>';
    if (locked()) return foldSettings(h.replace(/<h2>About<\/h2>(<p class="tagline">[^<]*<\/p>)?/, '<h2>Privacy, clearing &amp; backups</h2>' + lockHTML().replace('Birth details, journal and backups', 'Unlock to change privacy, clear things or make a backup') + '<h2>About</h2>'));
    h = h.slice(0, h.lastIndexOf('<h2>About</h2>'));
    h += '<h2>Privacy</h2><div class="panel">' +
      '<div class="toggle"><div>Privacy mode<div class="small muted">Hides birth details, journal notes and questions everywhere. Turns on by itself while Rec is on.</div></div><div class="switch' + (S.privacy ? ' on' : '') + '" data-act="togglePrivacy"></div></div>' +
      '<div class="toggle"><div>PIN lock<div class="small muted">' + (S.pin ? 'On: Me asks for your PIN once each time you open the app' : 'Lock Me (birth details, journal, backups) behind a PIN') + '</div></div><div class="switch' + (S.pin ? ' on' : '') + '" data-act="pinStart"></div></div>' +
      '<p class="small muted">The PIN keeps people browsing your phone out of your details. It isn’t encryption: use a locked backup for that.</p></div>';
    h += '<h2>Start fresh</h2><div class="panel">' +
      '<div class="toggle"><div>Clear card history<div class="small muted">Past pulls and the “Nth pull in two weeks” counts. Journal, profile and settings stay.</div></div><button class="btn ghost sm" data-act="clearPullsAsk">Clear</button></div>' +
      '<div class="toggle"><div>Clear journal<div class="small muted">Saved readings and their time-capsule reminders.</div></div><button class="btn ghost sm" data-act="clearJournalAsk">Clear</button></div>' +
      '<div class="toggle"><div>Factory reset<div class="small muted">Everything: journal, history, profile, settings, PIN, widgets and the app icon. Like a fresh install.</div></div><button class="btn ghost sm" data-act="resetAsk">Reset</button></div></div>';
    h += '<h2>Keep it safe</h2><div class="panel deco"><div class="small muted">Your journal and pulls live only on this phone. Take a copy, or lock a backup with a passphrase.</div>' +
      '<div class="btns"><button class="btn ghost sm" data-act="exportMd">Markdown</button><button class="btn ghost sm" data-act="exportPdf">PDF</button></div>' +
      (window.ArcanaExport ? '<div class="btns" style="margin-top:0"><button class="btn ghost sm" data-act="backupStart">Locked backup</button><button class="btn ghost sm" data-act="restoreStart">Restore</button></div>' : '') + '</div>';
    h += '<h2>About</h2><p class="tagline">' + TAGLINE + '</p>' + disclaimerHTML() + (window.ARCHIVE_WEB ? ARCHIVE_WEB.linksHTML() : '') + '<p class="fine">Planet positions are calculated on your device.</p>';
    return foldSettings(h);
  };


  /* ---------- Library: everything to learn from, in one place ---------- */
  screens.library = function () {
    var h = '<div class="topbar"><h1>Library</h1></div>';
    var shelf = S.libShelf || 'cards';
    h += '<div class="seg lib-seg">' + [['cards', 'Sets'], ['spreads', 'Spreads'], ['guides', 'Guides'], ['books', 'Books']].map(function (t) { return '<button class="' + (shelf === t[0] ? 'on' : '') + '" data-act="libShelf" data-id="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (shelf === 'cards') {
      var cur = TH.current(), ds = decksInOrder(), mine = ds.filter(function (t) { return !t.publicDomain; }), trad = ds.filter(function (t) { return t.publicDomain; });
      var boxes = function (list) { return list.map(function (t) { return deckBoxHTML(t, t.id === cur.id); }).join(''); };
      var painted = mine.filter(function (t) { return t.images && t.images.art; }), drawn = mine.filter(function (t) { return !(t.images && t.images.art); });
      var inSet = function (l) { return l.some(function (t) { return t.id === cur.id; }); };
      h += '<h2>Tarot decks</h2>';
      var mixN = mixPool().length;
      h += '<div class="panel mix-panel"><div class="toggle"><div>Mixed deck<div class="small muted">Each card in a reading comes from a different deck' + (S.mix ? ' · ' + mixN + ' deck' + (mixN === 1 ? '' : 's') + ' in the mix' : '') + '</div></div><div class="switch' + (S.mix ? ' on' : '') + '" data-act="mixToggle" role="switch" aria-checked="' + !!S.mix + '"></div></div>' +
        (S.mix ? '<div class="btns"><button class="btn ghost small" data-act="mixPick">Choose decks for the mix</button></div>' : '') + '</div>';
      if (painted.length) h += foldHTML('tarot-custom', 'Custom decks', '', '<div class="deck-set originals"><div class="box-grid">' + boxes(painted) + '</div></div>', inSet(painted));
      if (drawn.length) h += foldHTML('tarot-drawn', 'Simple decks', '', '<div class="deck-set originals drawn"><div class="box-grid">' + boxes(drawn) + '</div></div>', inSet(drawn));
      if (trad.length) h += foldHTML('tarot-trad', 'Traditional decks', 'Public domain · free to use', '<p class="small muted pd-note">These historic decks are in the public domain: the art belongs to everyone, so they’re free here and always will be. You don’t need to buy a copy to read with them.</p><p class="pd-link"><button class="linkbtn" data-act="libGuide" data-k="decks">Which decks are public domain? ›</button></p><div class="deck-set traditional"><div class="box-grid">' + boxes(trad) + '</div></div>', inSet(trad));
      var bk = TH.backTheme(cur);
      h += '<h2>Card back</h2><div class="panel row back-entry" data-act="tab" data-tab="decks" role="button"><div class="back-mini">' + TH.cardHTML(window.TarotData.byId('major-17'), { backOf: bk.id }) + '</div>' +
        '<div class="grow"><div>' + (S.back ? esc(bk.name) + ' back' : 'Matches your deck') + '</div><div class="small muted">Any back goes with any deck</div></div><span class="accent">Change ›</span></div>';
      h += '<h2>The elements</h2><div class="grid g5 lib-el">' + (window.Elements ? Elements.list : []).map(function (e) {
        return '<button data-act="elementInfo" data-id="' + e.id + '">' + TH.elementCardHTML(e) + '<div class="cap small">' + esc(e.name) + '</div></button>';
      }).join('') + '</div>';
      if (window.Lenormand) h += '<h2>Lenormand decks</h2><p class="small muted">36 cards, read in pairs and lines.</p>' + lenLibHTML();
      if (window.Runes) h += '<h2>Rune stones</h2><p class="small muted">Tap a set to read with it.</p><div class="stone-grid">' + Runes.SETS.map(function (x) {
        return '<button class="' + (x.id === runeSet().id ? 'on' : '') + '" data-act="runeSetLib" data-id="' + x.id + '"><img src="' + Runes.stone(x.id, 0, true) + '" alt=""><span>' + esc(x.name) + '</span></button>';
      }).join('') + '</div>';
    } else if (shelf === 'spreads') {
      h += '<div class="panel row ds-entry" data-act="dsNew" role="button"><div class="qz-ico">+</div><div class="grow"><h3>Design your own spread</h3><div class="small muted">Place the cards on a grid, name each position, and save it to use any time.</div></div><div class="chev">›</div></div>';
      var GR = (window.SpreadGroups || []).slice().sort(function (a, b) { return (b[0] === 'custom') - (a[0] === 'custom'); });
      GR.forEach(function (g) {
        var list = window.Spreads.filter(function (sp) { return sp.cat === g[0]; }); if (!list.length) return;
        h += '<h2>' + esc(g[1]) + '</h2><div class="panel reading-list">' + list.map(function (sp) {
          return '<div class="item" data-act="libSpread" data-id="' + sp.id + '" role="button"><div class="mini-wrap">' + miniLayout(sp, 34) + '</div><div class="grow"><div>' + esc(sp.name) + '</div><div class="small muted">' + sp.positions.length + ' card' + (sp.positions.length > 1 ? 's' : '') + ' · ' + esc(sp.blurb) + '</div></div></div>';
        }).join('') + '</div>';
      });
    } else if (shelf === 'guides') {
      var G = window.Guides || {}, groups = [['Tarot', ['tarot', 'today', 'decks']], ['Western astrology', ['western-horo', 'western-sky', 'western-chart']], ['Vedic astrology', ['vedic-rashifal', 'vedic-panchang', 'vedic-kundli']], ['Numerology', ['num-pythagorean', 'num-chaldean']], ['Runes, Lenormand & dreams', ['runes', 'lenormand', 'dreams']]];
      h += '<div class="panel row qz-entry deco" data-act="fcOpen" role="button"><div class="qz-ico fc-ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/></svg></div><div class="grow"><h3>Flashcards</h3><div class="small muted">Flip through the cards to learn them. The ones you miss come back around.</div></div><div class="chev">›</div></div>';
      h += '<div class="panel row qz-entry deco" data-act="quizOpen" role="button"><div class="qz-ico">?</div><div class="grow"><h3>Card quizzes</h3><div class="small muted">Test yourself on tarot, Lenormand and runes. Ten questions a round.</div></div><div class="chev">›</div></div>';
      h += disclaimerHTML();
      groups.forEach(function (gr) {
        h += '<h2>' + gr[0] + '</h2><div class="panel reading-list">' + gr[1].filter(function (k) { return G[k]; }).map(function (k) {
          return '<div class="item" data-act="libGuide" data-k="' + k + '" role="button"><div class="grow"><div>' + esc(G[k].title) + '</div><div class="small muted">' + esc(G[k].intro || '') + '</div></div><span class="muted">›</span></div>';
        }).join('') + '</div>';
      });
    } else {
      h += '<p class="small muted">The Arcane Atlas by Nyx Ashby: one book for each system in Alteria, plus dreams, crystals and a guide to spotting scams. Readable offline.</p>';
      h += '<div class="book-shelf">' + (window.ARCHIVE ? '' : '<div class="bk-item"><button class="book-cover" data-act="openMyJournal" aria-label="My Journal">' + bookCoverSVG({ id: 'journal', title: 'Journal', sub: 'Yours alone' }) + '</button><div class="bc-cap"><div class="small muted">' + esc(jrCountLine().split(' · ')[0]) + '</div></div></div>') + (window.ArcanaBooks || []).map(function (b) {
        return '<div class="bk-item"><button class="book-cover" data-act="openBook" data-id="' + b.id + '" aria-label="' + esc(b.title + ': ' + b.sub) + '">' + bookCoverSVG(b) + '</button><div class="bc-cap"><div class="small muted">' + esc(b.sub) + '</div></div></div>';
      }).join('') + '</div>';
    }
    return h;
  };

  /* ---------- books: a contents page, then one chapter at a time ---------- */
  /* ---------- book covers: leather, gold foil and a stamped emblem, all drawn here ---------- */
  var BOOK_LOOK = {
    tarot: { leather: '#5a1a22', dark: '#250709' },
    runes: { leather: '#2f3a2a', dark: '#10150e' },
    lenormand: { leather: '#1d2c4a', dark: '#090f1d' },
    astrology: { leather: '#2f2152', dark: '#110a22' },
    numerology: { leather: '#4a3618', dark: '#1d1306' },
    dreams: { leather: '#173c4a', dark: '#061319' },
    journal: { leather: '#4a2a3a', dark: '#1a0c14' },
    crystals: { leather: '#2b2b33', dark: '#0d0d12' },
    grift: { leather: '#3b2116', dark: '#130905' }
  };
  function bookEmblem(id) {
    var g = 'stroke="url(#bkGold)" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"', f = 'fill="url(#bkGold)"', i, out = '';
    if (id === 'tarot') {
      out += '<path d="M105 270V175a45 45 0 0 1 90 0v95z" ' + g + '/><path d="M114 262v-86a36 36 0 0 1 72 0v86z" ' + g + ' stroke-width="1.2" opacity=".7"/>';
      for (i = 0; i < 16; i++) { var a = Math.PI + i / 15 * Math.PI, r1 = 26, r2 = i % 2 ? 34 : 40; out += '<line x1="' + (150 + Math.cos(a) * r1).toFixed(1) + '" y1="' + (205 + Math.sin(a) * r1).toFixed(1) + '" x2="' + (150 + Math.cos(a) * r2).toFixed(1) + '" y2="' + (205 + Math.sin(a) * r2).toFixed(1) + '" ' + g + ' stroke-width="1.4"/>'; }
      out += '<path d="M124 212q26-26 52 0q-26 26-52 0z" ' + g + '/><circle cx="150" cy="212" r="7" ' + f + '/>';
      out += '<path d="M150 236l3 8 8 0-6 5 2 8-7-5-7 5 2-8-6-5 8 0z" ' + f + '/>';
    } else if (id === 'crystals') {
      // a cluster of three crystal points inside a ring
      out += '<circle cx="150" cy="210" r="66" ' + g + '/><circle cx="150" cy="210" r="58" ' + g + ' stroke-width="1"/>';
      var pt = function (cx, base, w, h) { var top = base - h; return '<path d="M' + (cx - w) + ' ' + base + 'V' + (top + w * 1.2) + 'L' + cx + ' ' + top + 'L' + (cx + w) + ' ' + (top + w * 1.2) + 'V' + base + '" ' + g + '/><path d="M' + cx + ' ' + top + 'V' + base + '" ' + g + ' stroke-width="1" opacity=".7"/><path d="M' + (cx - w) + ' ' + (top + w * 1.2) + 'L' + cx + ' ' + (top + w * 2) + 'L' + (cx + w) + ' ' + (top + w * 1.2) + '" ' + g + ' stroke-width="1" opacity=".7"/>'; };
      out += pt(126, 250, 11, 58) + pt(174, 250, 11, 62) + pt(150, 252, 15, 92);
      out += '<path d="M104 252h92" ' + g + '/>';
      out += '<path d="M150 146l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" ' + f + '/>';
    } else if (id === 'runes') {
      out += '<circle cx="150" cy="210" r="62" ' + g + '/><circle cx="150" cy="210" r="54" ' + g + ' stroke-width="1"/><circle cx="150" cy="210" r="22" ' + g + ' stroke-width="1.4"/>';
      var G = window.Runes && Runes.glyphs;
      if (G) [0, 3, 6, 11, 14, 16, 19, 23].forEach(function (ix, k) {
        var a = k / 8 * Math.PI * 2 - Math.PI / 2, cx = 150 + Math.cos(a) * 39, cy = 210 + Math.sin(a) * 39;
        out += '<g transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + (a * 180 / Math.PI + 90).toFixed(1) + ') scale(.2) translate(-30 -50)">' + G[ix].map(function (ln) { return '<polyline points="' + ln.map(function (p) { return p.join(','); }).join(' ') + '" ' + g + ' stroke-width="11"/>'; }).join('') + '</g>';
      });
      if (G) out += '<g transform="translate(150 210) scale(.26) translate(-30 -50)">' + G[23].map(function (ln) { return '<polyline points="' + ln.map(function (p) { return p.join(','); }).join(' ') + '" ' + g + ' stroke-width="9"/>'; }).join('') + '</g>';
    } else if (id === 'lenormand') {
      out += '<path d="M150 140l62 70-62 70-62-70z" ' + g + '/><path d="M150 152l51 58-51 58-51-58z" ' + g + ' stroke-width="1"/>';
      // the clover: three heart-shaped leaves and a stem
      [-90, 30, 150].forEach(function (deg) { out += '<g transform="translate(150 205) rotate(' + (deg + 90) + ')"><path d="M0 0C-4-6-14-10-14-19a7 7 0 0 1 14-3a7 7 0 0 1 14 3C14-10 4-6 0 0z" ' + f + '/></g>'; });
      out += '<path d="M150 208q4 18 -4 30" ' + g + '/>';
      out += '<text x="150" y="160" text-anchor="middle" font-size="13" ' + f + '>♠</text><text x="196" y="214" text-anchor="middle" font-size="13" ' + f + '>♥</text><text x="150" y="268" text-anchor="middle" font-size="13" ' + f + '>♣</text><text x="104" y="214" text-anchor="middle" font-size="13" ' + f + '>♦</text>';
    } else if (id === 'astrology') {
      out += '<circle cx="150" cy="210" r="66" ' + g + '/><circle cx="150" cy="210" r="56" ' + g + ' stroke-width="1"/><circle cx="150" cy="210" r="30" ' + g + ' stroke-width="1.2"/>';
      var Z = '♈♉♊♋♌♍♎♏♐♑♒♓';
      for (i = 0; i < 12; i++) {
        var a2 = i / 12 * Math.PI * 2 - Math.PI / 2, a3 = a2 + Math.PI / 12;
        out += '<line x1="' + (150 + Math.cos(a2) * 30).toFixed(1) + '" y1="' + (210 + Math.sin(a2) * 30).toFixed(1) + '" x2="' + (150 + Math.cos(a2) * 66).toFixed(1) + '" y2="' + (210 + Math.sin(a2) * 66).toFixed(1) + '" ' + g + ' stroke-width="1"/>';
        out += '<text x="' + (150 + Math.cos(a3) * 44).toFixed(1) + '" y="' + (214 + Math.sin(a3) * 44).toFixed(1) + '" text-anchor="middle" font-size="11" ' + f + ' font-family="serif">' + Z[i] + '\uFE0E</text>';
      }
      out += '<circle cx="150" cy="210" r="11" ' + f + '/>';
      for (i = 0; i < 8; i++) { var a4 = i / 8 * Math.PI * 2; out += '<line x1="' + (150 + Math.cos(a4) * 15).toFixed(1) + '" y1="' + (210 + Math.sin(a4) * 15).toFixed(1) + '" x2="' + (150 + Math.cos(a4) * 24).toFixed(1) + '" y2="' + (210 + Math.sin(a4) * 24).toFixed(1) + '" ' + g + ' stroke-width="1.6"/>'; }
    } else if (id === 'journal') {
      // an open book with a quill resting across it, under a small crescent
      out += '<circle cx="150" cy="210" r="66" ' + g + ' stroke-width="1.2"/><circle cx="150" cy="210" r="58" ' + g + ' stroke-width=".8" stroke-dasharray="2 5"/>';
      out += '<path d="M104 222q23 -12 46 2q23 -14 46 -2v34q-23 -12 -46 2q-23 -14 -46 -2z" ' + g + '/><line x1="150" y1="224" x2="150" y2="258" ' + g + ' stroke-width="1.4"/>';
      [0, 8, 16].forEach(function (d) { out += '<path d="M112 ' + (232 + d) + 'q14 -6 30 0M158 ' + (232 + d) + 'q14 -6 30 0" ' + g + ' stroke-width=".9" opacity=".7"/>'; });
      out += '<path d="M118 248L196 168q8 -4 6 6L124 252z" ' + f + ' opacity=".95"/><path d="M118 248l-6 10" ' + g + ' stroke-width="1.6"/>';
      out += '<path d="M152 160a14 14 0 1 0 10 22a11 11 0 1 1 -10 -22z" ' + f + '/>';
    } else if (id === 'grift') {
      // a magnifying glass held over a watchful eye: looking closely at the trick
      out += '<circle cx="150" cy="210" r="66" ' + g + ' stroke-width="1.2"/><circle cx="150" cy="210" r="58" ' + g + ' stroke-width=".8" stroke-dasharray="2 5"/>';
      out += '<circle cx="140" cy="200" r="34" ' + g + ' stroke-width="3"/><circle cx="140" cy="200" r="28" ' + g + ' stroke-width=".9" opacity=".6"/>';
      out += '<path d="M116 200q24 -20 48 0q-24 20 -48 0z" ' + g + ' stroke-width="1.8"/><circle cx="140" cy="200" r="7" ' + f + '/>';
      out += '<path d="M164 224l28 28" ' + g + ' stroke-width="7"/><path d="M164 224l28 28" stroke="#130905" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (id === 'dreams') {
      // a crescent moon over a closed, sleeping eye, with a few stars
      out += '<circle cx="150" cy="210" r="66" ' + g + ' stroke-width="1.2"/><circle cx="150" cy="210" r="58" ' + g + ' stroke-width=".8" stroke-dasharray="2 5"/>';
      out += '<path d="M162 152a34 34 0 1 0 22 50a28 28 0 1 1 -22 -50z" ' + f + '/>';
      out += '<path d="M118 236q32 22 64 0" ' + g + '/>';
      [[124, 240, 118, 250], [137, 245, 134, 256], [150, 247, 150, 258], [163, 245, 166, 256], [176, 240, 182, 250]].forEach(function (l) { out += '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" ' + g + ' stroke-width="1.6"/>'; });
      [[112, 176, 3.2], [190, 166, 2.4], [198, 228, 2.8], [104, 214, 2], [176, 188, 1.8]].forEach(function (p) { out += '<path d="M' + p[0] + ' ' + (p[1] - p[2] * 2) + 'L' + (p[0] + p[2] * .6) + ' ' + (p[1] - p[2] * .6) + 'L' + (p[0] + p[2] * 2) + ' ' + p[1] + 'L' + (p[0] + p[2] * .6) + ' ' + (p[1] + p[2] * .6) + 'L' + p[0] + ' ' + (p[1] + p[2] * 2) + 'L' + (p[0] - p[2] * .6) + ' ' + (p[1] + p[2] * .6) + 'L' + (p[0] - p[2] * 2) + ' ' + p[1] + 'L' + (p[0] - p[2] * .6) + ' ' + (p[1] - p[2] * .6) + 'z" ' + f + '/>'; });
    } else {
      // numerology: the nine numbers on a circle, joined by the lines of a nine-pointed star
      var P = [];
      for (i = 0; i < 9; i++) { var a5 = i / 9 * Math.PI * 2 - Math.PI / 2; P.push([150 + Math.cos(a5) * 54, 210 + Math.sin(a5) * 54]); }
      out += '<circle cx="150" cy="210" r="54" ' + g + ' stroke-width="1.2"/><circle cx="150" cy="210" r="70" ' + g + '/>';
      out += '<polygon points="' + [0, 4, 8, 3, 7, 2, 6, 1, 5].map(function (k) { return P[k][0].toFixed(1) + ',' + P[k][1].toFixed(1); }).join(' ') + '" ' + g + ' stroke-width="1.2" opacity=".85"/>';
      for (i = 0; i < 9; i++) { var a6 = i / 9 * Math.PI * 2 - Math.PI / 2; out += '<circle cx="' + P[i][0].toFixed(1) + '" cy="' + P[i][1].toFixed(1) + '" r="3" ' + f + '/><text x="' + (150 + Math.cos(a6) * 63).toFixed(1) + '" y="' + (214 + Math.sin(a6) * 63).toFixed(1) + '" text-anchor="middle" font-size="10" font-family="Georgia, serif" ' + f + '>' + (i + 1) + '</text>'; }
    }
    return out;
  }
  var bkSeq = 0;
  // painted covers for the six books; the drawn cover stays as the fallback
  var BOOK_COVERS = { tarot: 1, runes: 1, lenormand: 1, astrology: 1, numerology: 1, dreams: 1, crystals: 1, grift: 1, journal: 1 };
  function bookCoverSVG(b) {
    if (BOOK_COVERS[b.id]) return '<img class="bk-svg bk-img" src="books/covers/' + b.id + '.webp?v=2" alt="" draggable="false">';
    var L = BOOK_LOOK[b.id] || BOOK_LOOK.tarot, id = 'bk' + b.id + (++bkSeq);
    var corner = function (x, y, sx, sy) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sx + ' ' + sy + ')" stroke="url(#bkGold)" fill="none" stroke-width="1.6"><path d="M0 34V0h34"/><path d="M0 26A26 26 0 0 1 26 0"/><path d="M0 16A16 16 0 0 1 16 0" stroke-width="1"/><path d="M5 5l9 9" stroke-width="1"/><circle cx="17" cy="17" r="2.2" fill="url(#bkGold)" stroke="none"/></g>'; };
    return ('<svg class="bk-svg" viewBox="0 0 300 450" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><linearGradient id="bkGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeab0"/><stop offset=".35" stop-color="#d9ac55"/><stop offset=".6" stop-color="#f4d58a"/><stop offset="1" stop-color="#8a5f22"/></linearGradient>' +
      '<radialGradient id="' + id + 'L" cx=".45" cy=".4" r=".8"><stop offset="0" stop-color="' + L.leather + '"/><stop offset="1" stop-color="' + L.dark + '"/></radialGradient>' +
      '<filter id="' + id + 'G" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="' + b.id.length + '"/><feDiffuseLighting lighting-color="#fff" surfaceScale="1.6" diffuseConstant="1"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="' + id + 'E"><feDropShadow dx="0" dy="1.2" stdDeviation=".6" flood-color="#000" flood-opacity=".7"/></filter></defs>' +
      '<rect width="300" height="450" rx="8" fill="url(#' + id + 'L)"/>' +
      '<rect width="300" height="450" rx="8" fill="#fff" filter="url(#' + id + 'G)" opacity=".14" style="mix-blend-mode:overlay"/>' +
      // spine with raised bands
      '<rect width="26" height="450" fill="#000" opacity=".35"/><rect x="26" width="3" height="450" fill="#fff" opacity=".08"/>' +
      [70, 160, 290, 380].map(function (y) { return '<rect x="0" y="' + y + '" width="26" height="7" fill="url(#bkGold)" opacity=".55"/>'; }).join('') +
      '<g filter="url(#' + id + 'E)">' +
      '<rect x="44" y="18" width="238" height="414" rx="3" fill="none" stroke="url(#bkGold)" stroke-width="1.6"/><rect x="51" y="25" width="224" height="400" fill="none" stroke="url(#bkGold)" stroke-width=".8" opacity=".8"/>' +
      corner(56, 30, 1, 1) + corner(270, 30, -1, 1) + corner(56, 420, 1, -1) + corner(270, 420, -1, -1) +
      '<text x="163" y="76" text-anchor="middle" font-family="Georgia, serif" font-size="11" letter-spacing="4" fill="url(#bkGold)">' + (b.id === 'journal' ? 'ALTERIA' : 'THE ARCANE ATLAS') + '</text>' +
      '<line x1="118" y1="88" x2="208" y2="88" stroke="url(#bkGold)" stroke-width=".8"/>' +
      '<g transform="translate(13 0)">' + bookEmblem(b.id) + '</g>' +
      (b.title.length > 14 ? (function () {
        // long titles: two lines, split at the space nearest the middle
        var t = b.title.toUpperCase(), mid = t.length / 2, cut = -1;
        for (var k = 0; k < t.length; k++) if (t[k] === ' ' && (cut < 0 || Math.abs(k - mid) < Math.abs(cut - mid))) cut = k;
        var l1 = t.slice(0, cut), l2 = t.slice(cut + 1), fs = Math.max(l1.length, l2.length) > 11 ? 19 : 22;
        return '<text text-anchor="middle" font-family="var(--font-display, Georgia), Georgia, serif" font-size="' + fs + '" letter-spacing="1" fill="url(#bkGold)"><tspan x="163" y="312">' + esc(l1) + '</tspan><tspan x="163" y="' + (312 + fs + 4) + '">' + esc(l2) + '</tspan></text>';
      })() : '<text x="163" y="336" text-anchor="middle" font-family="var(--font-display, Georgia), Georgia, serif" font-size="' + (b.title.length >= 9 ? 26 : 32) + '" letter-spacing="' + (b.title.length >= 9 ? 1 : 2) + '" fill="url(#bkGold)">' + esc(b.title.toUpperCase()) + '</text>') +
      '<path d="M128 352h70M158 352l5-4 5 4-5 4z" stroke="url(#bkGold)" stroke-width="1" fill="url(#bkGold)"/>' +
      '<text x="163" y="396" text-anchor="middle" font-family="Georgia, serif" font-size="10" letter-spacing="3" fill="url(#bkGold)" opacity=".9">' + (b.id === 'journal' ? '' : 'NYX ASHBY') + '</text>' +
      '</g>' +
      '</svg>').replace(/bkGold/g, 'bkGold' + bkSeq); // ids stay unique when the same cover is on screen twice
  }
  // Find where a card or rune is written about in a book, by its heading ("13 · Death", "1 · Rider (9♥)", "Fehu · Cattle, Wealth").
  // Found by name each time, so editing the book's text never breaks the links, as long as the heading keeps the name.
  function bookSpot(bid, name) {
    var b = bookById(bid); if (!b || !name) return null;
    var re = new RegExp('<h4>(?:[^<]*· )?' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:[ ·(][^<]*)?</h4>', 'i');
    for (var i = 0; i < b.chapters.length; i++) { var m = b.chapters[i].html.match(re); if (m) return { b: b, i: i, h: m[0] }; }
    return null;
  }
  function bookLink(bid, name, label) {
    var sp = bookSpot(bid, name); if (!sp) return '';
    return '<p class="small center book-link"><button class="linkbtn" data-act="bookAt" data-id="' + bid + '" data-q="' + esc(name) + '">' + esc(label || ('Read more about ' + name + ' in the ' + sp.b.title + ' book')) + ' \u203A</button></p>';
  }
  // early-release notes while the site opens to visitors
  var SHOP_SOON = '<div class="early-note"><b>Coming soon.</b> Look around all you like: ordering opens soon.</div>';
  var BOOK_EARLY = '<div class="early-note"><b>Early release.</b> This book is still being edited, so chapters will change and grow.</div>';
  function bookById(id) { return (window.ArcanaBooks || []).filter(function (b) { return b.id === id; })[0]; }
  function bookTOC(b) {
    var last = (S.bookPos || {})[b.id];
    return '<div class="stage-in book-view bk-title-page"><div class="bk-top"><button class="iconbtn back" data-act="closeStage" aria-label="Back to the library">' + BACK_SVG + '</button></div><div class="bk-title"><div class="small muted">The Arcane Atlas</div><h1>' + esc(b.title) + '</h1></div>' +
      '<div class="bk-toc-cover">' + bookCoverSVG(b) + '</div>' + (b.id === 'journal' ? '' : BOOK_EARLY) +
      (last != null ? '<button class="btn block" data-act="bookCh" data-id="' + b.id + '" data-i="' + last + '">Continue: ' + esc(b.chapters[last].title) + '</button>' : '') +
      '<div class="panel reading-list">' + b.chapters.map(function (c, i) {
        return '<div class="item" data-act="bookCh" data-id="' + b.id + '" data-i="' + i + '" role="button"><div class="num">' + (i + 1) + '</div><div class="grow">' + esc(c.title) + '</div><span class="muted">›</span></div>';
      }).join('') + '</div><p class="center small muted">By Nyx Ashby</p></div>';
  }
  // Atkinson Hyperlegible is the default text font; Standard and OpenDyslexic are choices in Settings
  function fontPick() { return S.font || 'atkinson'; }
  function applyFont() { var c = document.documentElement.classList, f = fontPick(); c.toggle('font-atk', f === 'atkinson'); c.toggle('font-od', f === 'dyslexic'); c.toggle('wide-text', !!S.wideText); }
  var BACK_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  // reading settings for the books: text size, typeface, line spacing, page colour
  var RD_SIZES = [15, 16, 17, 18, 20, 22];
  function readPrefs() { var r = S.reader || {}; return { size: r.size == null ? 2 : r.size, font: r.font || (fontPick() === 'atkinson' ? 'atk' : fontPick() === 'dyslexic' ? 'od' : 'serif'), space: r.space || 'comfy', page: r.page || 'night' }; }
  function readerClass() { var r = readPrefs(); return ' reader rf-' + r.font + ' rs-' + r.space + ' pg-' + r.page; }
  function readerStyle() { return ' style="--rd-size:' + RD_SIZES[readPrefs().size] + 'px"'; }
  function readerSheetHTML() {
    var r = readPrefs(), opt = function (k, v, label) { return '<button class="chip' + (r[k] === v ? ' on' : '') + '" data-act="readSet" data-k="' + k + '" data-v="' + v + '">' + label + '</button>'; };
    return '<h1 class="center">Reading</h1>' +
      '<label>Text size</label><div class="rd-size"><button class="iconbtn" data-act="readSize" data-d="-1" aria-label="Smaller text"' + (r.size <= 0 ? ' disabled' : '') + '><span style="font-size:14px">A</span></button><div class="rd-dots">' + RD_SIZES.map(function (x, k) { return '<i class="' + (k === r.size ? 'on' : '') + '"></i>'; }).join('') + '</div><button class="iconbtn" data-act="readSize" data-d="1" aria-label="Larger text"' + (r.size >= RD_SIZES.length - 1 ? ' disabled' : '') + '><span style="font-size:22px">A</span></button></div>' +
      '<label>Typeface</label><div class="chips">' + opt('font', 'serif', 'Book serif') + opt('font', 'sans', 'Clean sans') + opt('font', 'atk', 'Atkinson Hyperlegible') + opt('font', 'od', 'OpenDyslexic') + '</div>' +
      '<label>Line spacing</label><div class="chips">' + opt('space', 'tight', 'Compact') + opt('space', 'comfy', 'Comfortable') + opt('space', 'airy', 'Airy') + '</div>' +
      '<label>Page</label><div class="chips">' + opt('page', 'night', 'Dim') + opt('page', 'sepia', 'Sepia') + opt('page', 'paper', 'Paper') + '</div>' +
      '<div class="toggle"><div>Wider letter spacing<div class="small muted">More room between letters and words. Easier for many readers with dyslexia. Works across the app.</div></div><div class="switch' + (S.wideText ? ' on' : '') + '" data-act="wideText"></div></div>' +
      (speakOK() ? '<label>Read-aloud speed</label><div class="chips">' + [[0.8, 'Slower'], [1, 'Normal'], [1.2, 'Faster']].map(function (x) { return '<button class="chip' + (speakRate() === x[0] ? ' on' : '') + '" data-act="speakRate" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') +
      '<div class="btns"><button class="btn" data-act="closeSheet">Done</button></div>';
  }
  function readerApply() {
    var v = $('#stage .book-view.reader'); if (!v) return;
    v.className = v.className.replace(/ reader.*$/, '') + readerClass(); v.style.setProperty('--rd-size', RD_SIZES[readPrefs().size] + 'px');
    var sh = $('.sheet .inner'); if (sh) sh.innerHTML = readerSheetHTML();
  }
  // the Crystals book: each stone's heading gets its card picture beside the text
  function crysBookPics(html) {
    if (!window.Crystals) return html;
    var norm = function (x) { return x.toLowerCase().replace(/&amp;/g, '').replace(/[^a-z]/g, ''); };
    var L = Crystals.LIST.slice().sort(function (a, b) { return b.name.length - a.name.length; });
    return html.replace(/<h4>([^<]*)<\/h4>/g, function (m, t) {
      var n = norm(t), c = null;
      for (var k = 0; k < L.length && !c; k++) if (n === norm(L[k].name)) c = L[k];
      for (k = 0; k < L.length && !c; k++) if (n.indexOf(norm(L[k].name)) === 0) c = L[k];
      return c && Crystals.hasPhoto(c.id) ? m + '<img class="bk-crys" src="' + Crystals.img(c.id) + '" alt="' + esc(c.name) + '" loading="lazy" decoding="async">' : m;
    });
  }
  // faint lines between the entries of a list, so long runs don't clump together: between headed entries (h4),
  // and between paragraphs that each start with their own bold name (Aries…, Everyday dreams…). Bold labels that
  // repeat through a chapter (Keywords., Upright., Care.) are parts of one entry, so they get no line.
  function bookLines(html) {
    var freq = {};
    html.replace(/<p><b>([^<]*)<\/b>/g, function (m, t) { t = t.trim(); freq[t] = (freq[t] || 0) + 1; return m; });
    var parts = html.split(/(?=<(?:p|h[1-6]|table|ul|ol|div|img|figure)[\s>])/), prevItem = false, sawH4 = false;
    return parts.map(function (t) {
      if (/^<h[1-3][\s>]/.test(t)) { sawH4 = false; prevItem = false; return t; }
      if (/^<h4[\s>]/.test(t)) { prevItem = false; var x = sawH4 ? t.replace(/^<h4/, '<h4 class="sep"') : t; sawH4 = true; return x; }
      var m = /^<p><b>([^<]*)<\/b>/.exec(t);
      if (m && (freq[m[1].trim()] || 0) < 3 && m[1].trim().split(/\s+/).length <= 12) { var y = prevItem ? t.replace(/^<p>/, '<p class="li-sep">') : t; prevItem = true; return y; }
      if (/^<p[\s>]/.test(t)) prevItem = false;
      return t;
    }).join('');
  }
  function bookChapter(b, i) {
    var c = b.chapters[i];
    return '<div class="stage-in book-view' + readerClass() + '"' + readerStyle() + '><div class="rd-bar"><button class="iconbtn back" data-act="stageBack" data-id="' + b.id + '" aria-label="Back">' + BACK_SVG + '</button><div class="grow rd-where">' + esc(b.title) + ' · ' + (i + 1) + ' of ' + b.chapters.length + '</div><button class="iconbtn rd-aa" data-act="readOpts" aria-label="Reading settings">Aa</button><div class="rd-progress"><i></i></div></div>' +
      '<h1 class="rd-title">' + esc(c.title) + '</h1>' + speakBtn('book') +
      '<article class="bk-text">' + bookLines(b.id === 'crystals' ? crysBookPics(c.html) : c.html) + '</article>' +
      '<p class="small muted center early-foot">Early release: this chapter is still being edited.</p>' +
      '<div class="rd-nav">' + (i < b.chapters.length - 1 ? '<button class="btn block" data-act="bookCh" data-id="' + b.id + '" data-i="' + (i + 1) + '"><span class="rd-nl">Next chapter</span>' + esc(b.chapters[i + 1].title) + '</button>' : '<button class="btn block" data-act="openBook" data-id="' + b.id + '">Back to contents</button>') +
      (i > 0 ? '<button class="btn ghost sm" data-act="bookCh" data-id="' + b.id + '" data-i="' + (i - 1) + '">Previous: ' + esc(b.chapters[i - 1].title) + '</button>' : '') + '</div></div>';
  }

  /* ---------- render & nav ---------- */
  var TABS = [['today', 'sun', 'Today'], ['tarot', 'spark', 'Read'], ['stars', 'moon', 'Stars'], ['numbers', 'grid', 'Numbers'], ['library', 'book', 'Library']];
  var SUB = { decks: 'library', deck: 'library', lendeck: 'library' };
  if (window.ARCHIVE) { SUB.merch = 'shop'; SUB.book = 'shop'; SUB.getapp = 'shop'; SUB.room = 'tarot'; }
  function tabShown(t) { return t[0] === 'tarot' ? readSystems().length > 0 : t[0] === 'stars' || t[0] === 'numbers' ? shown(t[0]) : true; }

  /* ---------- a full-screen stage (Inspect uses it) ---------- */
  function stage(html) {
    var st = $('#stage'); if (!st) { st = document.createElement('div'); st.id = 'stage'; document.body.appendChild(st); }
    st.innerHTML = html; document.body.classList.add('staged');
  }
  function closeStage() { STK = []; var st = $('#stage'); if (st) st.remove(); document.body.classList.remove('staged'); render(); }
  // the screens behind the current full-screen view, so Back returns to them (a cross-link from the spread designer
  // to a book chapter, say, comes back to the designer)
  var STK = [];
  function pushStage() {
    var st = $('#stage'); if (!st) return;
    if (DS) { dsRead(); STK.push({ fn: dsHTML, scroll: st.scrollTop }); }
    else STK.push({ html: st.innerHTML, scroll: st.scrollTop });
    if (STK.length > 20) STK.shift();
  }
  function popStage() {
    var e = STK.pop(); if (!e) return false;
    stage(e.fn ? e.fn() : e.html); var st = $('#stage'); if (st) st.scrollTop = e.scroll || 0; return true;
  }

  var lastScreen = null;
  // Bring the live spread up to date in place (classes, labels, sizes) if it's the same reading; false if it isn't.
  function keepStage(old, neu) {
    var a = old.querySelectorAll('.slot'), b = neu.querySelectorAll('.slot');
    if (!old.getAttribute('data-k') || a.length !== b.length || old.getAttribute('data-k') !== neu.getAttribute('data-k')) return false;
    var os = old.querySelector('.spread'), ns = neu.querySelector('.spread');
    if (os && ns && os.getAttribute('style') !== ns.getAttribute('style')) os.setAttribute('style', ns.getAttribute('style'));
    for (var i = 0; i < a.length; i++) {
      if (a[i].className !== b[i].className) a[i].className = b[i].className;
      if (a[i].getAttribute('style') !== b[i].getAttribute('style')) a[i].setAttribute('style', b[i].getAttribute('style'));
      var oc = a[i].querySelector('.card'), nc = b[i].querySelector('.card');
      if (oc && nc) {
        var want = nc.className.replace(/\s*\bdeal\b/, '');
        if (oc.className.replace(/\s*\bdeal\b/, '') !== want) oc.className = want;
        ['aria-label', 'data-act'].forEach(function (k) { if (oc.getAttribute(k) !== nc.getAttribute(k)) oc.setAttribute(k, nc.getAttribute(k)); });
      }
      var ol = a[i].querySelector('.lbl'), nl = b[i].querySelector('.lbl');
      if (ol && nl && ol.innerHTML !== nl.innerHTML) ol.innerHTML = nl.innerHTML;
    }
    return true;
  }
  // Deck names in the title bar: whole words only, at most two lines, shrinking the type until they fit
  function fitTitles() {
    Array.prototype.forEach.call(document.querySelectorAll('.topbar h1.deck-title'), function (el) {
      el.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(el).fontSize) || 26;
      for (var i = 0; i < 14 && fs > 15; i++) {
        var lh = parseFloat(getComputedStyle(el).lineHeight) || fs * 1.15;
        if (el.scrollWidth <= el.clientWidth + 1 && el.offsetHeight <= lh * 2 + 2) break;
        fs -= 1; el.style.fontSize = fs + 'px';
      }
    });
  }
  window.addEventListener('resize', function () { fitTitles(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitTitles(); });
  // whatever draws the screen, refit the title once it's on the page
  var fitQueued = false;
  new MutationObserver(function () {
    if (fitQueued || !document.querySelector('.topbar h1.deck-title')) return;
    fitQueued = true; requestAnimationFrame(function () { fitQueued = false; fitTitles(); });
  }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  function render() {
    document.documentElement.classList.toggle('still', !!S.still);
    document.body.classList.toggle('live-guest', LIVE.guest && S.tab === 'room');
    document.body.classList.toggle('tab-read', S.tab === 'tarot');
    setTimeout(syncWidgets, 0);
    syncSpreads(); applyFont();
    if (!screens[S.tab] || !tabShown([S.tab])) S.tab = 'today';
    var sec = SUB[S.tab] || S.tab;
    $('#app').setAttribute('data-sec', sec); document.body.setAttribute('data-sec', sec);
    if (window.Room) Room.apply(S, sec === 'tarot');
    // A redraw of the same screen (a card flipped, a setting changed) must not flash: no fade-in, and the table that's
    // on screen (the 3D canvas, the flat spread with its card pictures) is kept as it is rather than rebuilt.
    var same = lastScreen === S.tab; lastScreen = S.tab;
    var oldHost = same ? $('#t3d-host') : null, oldStage = same ? $('#app .table-stage') : null;
    var gk = guideKey(), foot = window.Guides && window.Guides[gk] ? '<p class="guide-foot hide-clean"><button class="btn ghost sm" data-act="guide">How this page works</button></p>' : '';
    var body = screens[S.tab](), fine = '';
    body = body.replace(/<p class="fine" data-act="showDisclaimer"[^>]*>[\s\S]*?<\/p>/, function (m) { fine = m; return ''; });
    var html = '<div class="fade-in' + (same ? ' stay' : '') + '">' + body + foot + fine + '</div>';
    // The live table must never leave the page: taking a node out and putting it back restarts its animations
    // (cards re-dealt, the mat blinking). So the rest of the screen is rebuilt around it, in place.
    var keep = oldHost && oldHost.querySelector('canvas') ? oldHost : oldStage, kept = false;
    var oldW = $('#app > .fade-in');
    if (keep && oldW && keep.parentNode === oldW) {
      var tmp = document.createElement('div'); tmp.innerHTML = html; var newW = tmp.firstChild;
      var nk = keep === oldHost ? newW.querySelector('#t3d-host') : newW.querySelector('.table-stage');
      if (nk && nk.parentNode === newW && (keep === oldHost || keepStage(oldStage, nk))) {
        if (keep === oldHost) {
          oldHost.className = nk.className;
          var oh = oldHost.querySelector('.t3d-hint'), nh2 = nk.querySelector('.t3d-hint');
          if (oh && nh2 && oh.innerHTML !== nh2.innerHTML) oh.innerHTML = nh2.innerHTML; else if (oh && !nh2) oh.remove(); else if (!oh && nh2) oldHost.appendChild(nh2);
        }
        Array.prototype.slice.call(oldW.childNodes).forEach(function (c) { if (c !== keep) oldW.removeChild(c); });
        var before = true;
        Array.prototype.slice.call(newW.childNodes).forEach(function (c) { if (c === nk) { before = false; return; } if (before) oldW.insertBefore(c, keep); else oldW.appendChild(c); });
        oldW.className = newW.className; kept = true;
      }
    }
    var oldDr = $('body > #t3d-drawer'), prevDr = oldDr ? { top: oldDr.querySelector('.dr-body').scrollTop } : null;
    if (oldDr) oldDr.remove();
    if (!kept) $('#app').innerHTML = html;
    placeDrawer(prevDr);
    // off the 3D table: free its graphics memory and the big card pictures drawn for it
    if (window.Table3D && Table3D.release && !$('#t3d-host')) { Table3D.release(); faceCache = {}; backCache = {}; }
    // one menu in the top corner of every section: Me, Social Links and Settings
    var tb = $('#app .topbar');
    if (tb && !TOP_MENU_HIDE[sec]) {
      var b = document.createElement('button'); b.className = 'me-btn hide-clean top-menu-btn'; b.setAttribute('data-act', 'topMenu'); b.setAttribute('aria-label', 'Menu'); b.setAttribute('aria-haspopup', 'true');
      b.innerHTML = Icon('menu'); if (window.Atmosphere && Atmosphere.playing()) b.classList.add('playing'); tb.appendChild(b);
    }
    closeTopMenu();
    $('#tabs').innerHTML = TABS.filter(tabShown).map(function (t) { return '<button class="' + (sec === t[0] ? 'on' : '') + '" data-act="tab" data-tab="' + t[0] + '"><span class="ic">' + Icon(t[1]) + '</span>' + t[2] + '</button>'; }).join('');
  }
  var TOP_MENU_SKIP = { me: 1, settings: 1, findus: 1, shop: 1, merch: 1, book: 1, getapp: 1, readers: 1 }, TOP_MENU_HIDE = { settings: 1, findus: 1, shop: 1, merch: 1, book: 1, room: 1, getapp: 1, readers: 1 };
  function closeTopMenu() { var m = document.getElementById('top-menu'); if (m) m.remove(); }
  function openTopMenu(btn) {
    if (document.getElementById('top-menu')) { closeTopMenu(); return; }
    var items = [['me', S.pin && !unlocked ? 'lock' : 'me', 'Me', 'Profile and journal']].concat(shown('shop') ? [['shop', 'bag', 'Shop', window.ARCHIVE ? 'Readings, prints and merch' : 'Decks and merch, on alteriaarchive.com']] : [], window.ARCHIVE ? [] : [['atmos', 'wave', 'Atmosphere', window.Atmosphere && Atmosphere.playing() ? 'Playing now' : 'Background sound and music']], [['findus', 'link', 'Social Links', 'Socials, the website and email'], ['settings', 'gear', 'Settings', '']], window.ARCHIVE ? [['readers', 'hand', 'Unlock Professional Features', 'Tools for working readers']] : []);
    var m = document.createElement('div'); m.id = 'top-menu'; m.setAttribute('role', 'menu');
    m.innerHTML = '<div class="tm-bg" data-act="topMenuClose"></div><div class="tm-panel">' + items.map(function (x) {
      return '<button role="menuitem" data-act="' + (x[0] === 'atmos' ? 'atmOpen' : 'tab') + '" data-tab="' + x[0] + '"><span class="tm-ic">' + Icon(x[1]) + '</span><span class="tm-t">' + x[2] + (x[3] ? '<small>' + x[3] + '</small>' : '') + '</span></button>';
    }).join('') + '</div>';
    document.body.appendChild(m);
    var r = btn.getBoundingClientRect(), panel = m.querySelector('.tm-panel');
    panel.style.top = (r.bottom + 8) + 'px'; panel.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
    var first = panel.querySelector('button'); if (first) first.focus();
  }
  /* Atmosphere sheet: free soundscapes everywhere; your own music in the Android app */
  var ATMV = { by: 'songs', open: null, q: '', full: false }; // how Your music is shown: songs, artists or albums
  function atmVol(id, label, v) { var pc = Math.round(v * 100); return '<label class="atm-vol small muted"><span class="atm-vol-h">' + label + '<b id="' + id + 'N">' + pc + '%</b></span><input type="range" id="' + id + '" min="0" max="100" step="1" value="' + pc + '" style="--pc:' + pc + '%"></label>'; }
  function atmSongRow(x, now) { return '<div class="atm-track' + (x.name === now ? ' on' : '') + '"><button class="atm-name" data-act="atmPlay" data-id="' + esc(x.name) + '"><b>' + esc(x.title) + '</b><span>' + esc(x.artist + (x.album ? ' · ' + x.album : '')) + '</span></button><button class="atm-x" data-act="atmRemove" data-id="' + esc(x.name) + '" aria-label="Remove ' + esc(x.title) + '">×</button></div>'; }
  function atmLibHTML() {
    var A = window.Atmosphere, lib = A.library(), now = A.nowPlaying(), q = ATMV.q.toLowerCase(), h = '';
    var cmp = function (a, b) { return a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true }); };
    if (q) lib = lib.filter(function (x) { return (x.title + ' ' + x.artist + ' ' + x.album).toLowerCase().indexOf(q) >= 0; });
    if (ATMV.open) {
      var o = ATMV.open, list = lib.filter(function (x) { return o.by === 'artists' ? x.artist === o.key : (x.album || 'Singles') === o.key; }).sort(function (a, b) { return cmp(a.title, b.title); });
      h += '<div class="atm-grouphead"><button class="btn ghost sm" data-act="atmBack">‹ Back</button><b>' + esc(o.key) + '</b><button class="btn sm" data-act="atmPlayGroup">Play all</button></div>';
      return h + (list.length ? '<div class="atm-list">' + list.map(function (x) { return atmSongRow(x, now); }).join('') + '</div>' : '<p class="small muted">Nothing here.</p>');
    }
    if (ATMV.by === 'songs') {
      lib.sort(function (a, b) { return cmp(a.title, b.title); });
      return lib.length ? '<div class="atm-list">' + lib.map(function (x) { return atmSongRow(x, now); }).join('') + '</div>' : '<p class="small muted">No songs match.</p>';
    }
    var groups = {};
    lib.forEach(function (x) { var k = ATMV.by === 'artists' ? x.artist : (x.album || 'Singles'); (groups[k] = groups[k] || []).push(x); });
    var keys = Object.keys(groups).sort(function (a, b) { return (a === 'Unknown artist' || a === 'Singles') - (b === 'Unknown artist' || b === 'Singles') || cmp(a, b); });
    if (!keys.length) return '<p class="small muted">No songs match.</p>';
    return '<div class="atm-list">' + keys.map(function (k) {
      var g = groups[k], sub = g.length + (g.length === 1 ? ' song' : ' songs');
      if (ATMV.by === 'albums' && k !== 'Singles') { var ar = g[0].artist; if (g.every(function (x) { return x.artist === ar; })) sub = ar + ' · ' + sub; }
      return '<div class="atm-track"><button class="atm-name" data-act="atmGroup" data-id="' + esc(k) + '"><b>' + esc(k) + '</b><span>' + esc(sub) + '</span></button><span class="atm-chev">›</span></div>';
    }).join('') + '</div>';
  }
  function atmPlayerHTML() {
    var A = window.Atmosphere, st = A.state(), t = A.tracks(), nowName = A.nowPlaying(), playing = A.musicPlaying(), now = nowName ? A.info(t.filter(function (x) { return x.name === nowName; })[0] || { name: nowName }) : null;
    var h = '<div class="atm-player">' + (now ? '<div class="atm-np"><b>' + esc(now.title) + '</b><span>' + esc(now.artist) + '</span></div>' : '<div class="atm-np"><b>' + t.length + (t.length === 1 ? ' song' : ' songs') + '</b><span>Ready when you are</span></div>');
    h += '<div class="atm-ctrl"><button class="btn sm" data-act="' + (playing ? 'atmPause' : 'atmPlay') + '">' + (playing ? 'Pause' : 'Play') + '</button><button class="btn ghost sm" data-act="atmNext">Next</button><button class="btn ghost sm' + (st.shuffle ? ' on' : '') + '" data-act="atmShuffle" aria-pressed="' + st.shuffle + '">Shuffle ' + (st.shuffle ? 'on' : 'off') + '</button></div>';
    return h + atmVol('atmMVol', 'Music volume', st.mvol) + '</div>';
  }
  var ATM_SHORT = 5; // songs shown on the Atmosphere sheet before "See all"
  function atmFullHTML() {
    var A = window.Atmosphere, t = A.tracks();
    var h = '<div class="atm-fullhead"><button class="btn ghost sm" data-act="atmFull" data-id="0">‹ Atmosphere</button></div><h2 class="center">Your music</h2>';
    if (!t.length) return h + '<p class="small muted center">No songs yet.</p><button class="btn ghost block" data-act="atmAdd">Add music from your phone</button>';
    h += atmPlayerHTML();
    h += '<div class="seg atm-seg">' + [['songs', 'Songs'], ['artists', 'Artists'], ['albums', 'Albums']].map(function (x) { return '<button class="' + (ATMV.by === x[0] && !ATMV.open ? 'on' : '') + '" data-act="atmBy" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<input class="atm-q" id="atmQ" type="search" placeholder="Search your music" value="' + esc(ATMV.q) + '" autocomplete="off">';
    h += '<div id="atmLib">' + atmLibHTML() + '</div>';
    return h + '<button class="btn ghost block" data-act="atmAdd">Add more music</button><div class="btns"><button class="btn" data-act="atmFull" data-id="0">Back to Atmosphere</button></div>';
  }
  function atmHTML() {
    if (ATMV.full) return atmFullHTML();
    var A = window.Atmosphere, st = A.state(), h = '<h2 class="center">Atmosphere</h2><p class="small muted center">Sound to read by. It keeps playing as you move around.</p>';
    h += '<h3>Soundscapes</h3><div class="atm-grid">' + A.SOUNDS.map(function (x) { return '<button class="' + (st.sound === x.id ? 'on' : '') + '" data-act="atmSound" data-id="' + x.id + '" aria-pressed="' + (st.sound === x.id) + '"><b>' + x.name + '</b><span>' + x.note + '</span></button>'; }).join('') + '</div>';
    h += atmVol('atmVol', 'Soundscape volume', st.vol);
    h += '<h3>Your music</h3>';
    if (!A.hasMusic) h += '<p class="small muted">Coming to the Alteria app: bring in your own songs from your phone and read to whatever you like.</p>';
    else {
      var lib = A.library(), now = A.nowPlaying();
      if (!lib.length) h += '<p class="small muted">Pick songs from your phone. They stay on this phone and are never uploaded anywhere.</p>';
      else {
        h += atmPlayerHTML();
        lib.sort(function (a, b) { return a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true }); });
        h += '<div class="atm-list">' + lib.slice(0, ATM_SHORT).map(function (x) { return atmSongRow(x, now); }).join('') + '</div>';
        if (lib.length > ATM_SHORT) h += '<button class="btn block atm-all" data-act="atmFull" data-id="1"><span>See all ' + lib.length + ' songs ›</span><small>Sort by artist or album, and search</small></button>';
      }
      h += '<button class="btn ghost block" data-act="atmAdd">' + (lib.length ? 'Add more music' : 'Add music from your phone') + '</button>';
    }
    if (A.playing()) h += '<button class="btn ghost block" data-act="atmStop">Stop all sound</button>';
    h += '<details class="atm-credits small muted"><summary>Sound credits</summary><p>Soundscapes are real recordings, gathered by the Blanket project. CC BY recordings are shared under Creative Commons Attribution.</p><ul>' + (A.CREDITS || []).map(function (c) { return '<li><b>' + esc(c[0]) + '</b>: ' + esc(c[1]) + ' (' + esc(c[2]) + ')</li>'; }).join('') + '</ul></details>';
    return h + '<div class="btns"><button class="btn" data-act="closeSheet">Done</button></div>';
  }
  function atmRefresh() { var inner = document.querySelector('.sheet .inner'); if (inner && (inner.querySelector('.atm-grid') || inner.querySelector('.atm-fullhead'))) { var sc = inner.scrollTop, sh = inner.closest('.sheet'), ss = sh ? sh.scrollTop : 0; inner.innerHTML = atmHTML(); if (sh) sh.classList.toggle('atm-full', !!ATMV.full); inner.scrollTop = sc; if (sh) sh.scrollTop = ss; } var b = document.querySelector('.top-menu-btn'); if (b) b.classList.toggle('playing', Atmosphere.playing()); }
  if (window.Atmosphere) Atmosphere.onChange(atmRefresh);
  /* Shop: on the website, readings and merch; in the app, prints and merch only (Google Play's rules).
     The app never goes online itself: "Open the shop" hands the link to the phone's browser. */
  /* ---------- the shop ----------
     Products come from Printify and Printful through tools/shop_sync.py, which writes data/shop.js
     (window.SHOP_DATA) and keeps small copies of the mockups in shop/img so the app can show them offline.
     Buying always happens in the browser, on the store's own page. */
  var SHOPV = { cat: 'all', deck: null, card: null };
  /* ---------- shop by card: every painted deck's Major Arcana, each card on the first products. Until the print
     partner's products are in, the deck art stands in, so the shape of the shop is already right. ---------- */
  var MERCH_KINDS = [['poster', 'Poster'], ['sticker', 'Sticker'], ['magnet', 'Magnet'], ['pillow', 'Pillow'], ['rug', 'Area Rug']];
  function shopDecks() { return decksInOrder().filter(function (t) { return t.images && t.images.art && !t.publicDomain; }); }
  function shopArt(t, id) { return Themes.artUrl(t, id); }
  // Lenormand merch: shop deck keys are "len-<deck id>", cards "ln-01" … "ln-36"
  function lenShopStyle(key) { return key && key.indexOf('len-') === 0 ? Lenormand.STYLES.filter(function (x) { return x.painted && x.id === key.slice(4); })[0] : null; }
  function lenPaired(tid) { return Lenormand.STYLES.filter(function (x) { return x.painted && x.pairs === tid; })[0] || null; }
  function lenArt(st, cid) { var n = +String(cid).slice(-2); return st.art + (n < 10 ? '0' : '') + n + '.' + (st.ext || 'webp'); }
  function lenIds() { var o = []; for (var i = 1; i <= 36; i++) o.push('ln-' + (i < 10 ? '0' : '') + i); return o; }
  function merchCardName(cid) { return cid.indexOf('ln-') === 0 ? 'The ' + LenormandText[+cid.slice(3) - 1].name : window.TarotData.byId(cid).name; }
  function majorIds() { var o = []; for (var i = 0; i < 22; i++) o.push('major-' + ('0' + i).slice(-2)); return o; }
  // real products for a card, once the shop has them (tagged with deck and card); empty until then
  function cardItems(deck, id) { return shopData().items.filter(function (it) { return it.deck === deck && it.card === id; }); }
  function merchMock(kind, src) {
    return '<span class="mk mk-' + kind + '"><span class="mk-art" style="background-image:url(&quot;' + esc(src) + '&quot;)"></span></span>';
  }
  function lenShopLink(c) {
    var st = Lenormand.styleById(lenStyle()); if (!shown('shop') || !st || !st.painted) return '';
    var id = 'ln-' + (c.n < 10 ? '0' : '') + c.n;
    return '<button class="panel row shop-card-link" data-act="shopCard" data-deck="len-' + st.id + '" data-id="' + id + '">' + merchMock('poster', lenArt(st, id)) +
      '<span class="grow"><b>Get this card</b><span class="small muted">The ' + esc(c.name) + ' from ' + esc(st.name) + ' on posters, stickers, pillows and more</span></span><span class="accent">›</span></button>';
  }
  function shopCardLink(t, card) {
    if (!shown('shop') || !t || !(t.images && t.images.art) || t.publicDomain) return '';
    return '<button class="panel row shop-card-link" data-act="shopCard" data-deck="' + t.id + '" data-id="' + card.id + '">' + merchMock('poster', shopArt(t, card.id)) +
      '<span class="grow"><b>Get this card</b><span class="small muted">' + esc(card.name) + ' from ' + esc(t.name) + ' on posters, stickers, pillows and more</span></span><span class="accent">›</span></button>';
  }
  function shopByCardHTML() {
    var ds = shopDecks(); if (!ds.length) return '';
    var cur = ds.filter(function (t) { return t.id === SHOPV.mDeck; })[0] || ds.filter(function (t) { return t.id === TH.current().id; })[0] || ds[0];
    var kind = SHOPV.mKind || 'poster', lst = lenPaired(cur.id), type = SHOPV.mType === 'lenormand' && lst ? 'lenormand' : 'tarot';
    var arc = SHOPV.mArc === 'minor' ? 'minor' : 'major';
    var sel = function (id, label, opts, val) { return '<label class="merch-sel"><span class="small muted">' + label + '</span><select id="' + id + '"' + (opts.length < 2 ? ' disabled' : '') + '>' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; };
    var h = '<section class="shop-sec merch-sec"><div class="merch-sels merch-sels4">';
    h += sel('merchDeckSel', 'Deck', ds.map(function (t) { return [t.id, t.name]; }), cur.id);
    h += sel('merchTypeSel', 'Type', [['tarot', 'Tarot']].concat(lst ? [['lenormand', 'Lenormand']] : []), type);
    h += sel('merchArcSel', 'Cards', type === 'lenormand' ? [['all', 'All 36']] : [['major', 'Major Arcana'], ['minor', 'Minor Arcana']], type === 'lenormand' ? 'all' : arc);
    h += sel('merchKindSel', 'Product', MERCH_KINDS, kind) + '</div>';
    h += '<label class="merch-search"><span class="sr-only">Search cards</span><input id="merchSearch" type="search" placeholder="Search cards, like The Moon or Clover" value="' + esc(SHOPV.mQ || '') + '" autocomplete="off"></label>';
    h += '<div id="merchGrid">' + merchGridHTML() + '</div>';
    if (window.ARCHIVE) h += '<p class="center small"><a href="about.html#letters">Hear when it’s ready ›</a></p>';
    return h + '</section>';
  }
  function merchGridHTML() {
    var ds = shopDecks(), cur = ds.filter(function (t) { return t.id === SHOPV.mDeck; })[0] || ds.filter(function (t) { return t.id === TH.current().id; })[0] || ds[0];
    var kind = SHOPV.mKind || 'poster', lst = lenPaired(cur.id), len = SHOPV.mType === 'lenormand' && lst, key = len ? 'len-' + lst.id : cur.id;
    var q = (SHOPV.mQ || '').trim().toLowerCase().replace(/^the /, '');
    var tile = function (id) {
      var nm = merchCardName(id), real = cardItems(key, id).filter(function (it) { return !it.kind || it.kind === kind; }).sort(function (x, y) { return (x.price || 0) - (y.price || 0); })[0];   // the everyday version first (Poster before Fine Art)
      if (real) return shopTile(real);
      return '<button class="shop-tile mk-tile" data-act="shopCard" data-deck="' + key + '" data-id="' + id + '"><span class="shop-img mk-img">' + merchMock(kind, len ? lenArt(lst, id) : shopArt(cur, id)) + '</span><span class="shop-t">' + esc(nm) + '</span><span class="shop-p small muted">Coming soon</span></button>';
    };
    var grid = function (ids) { return '<div class="shop-grid mk-grid merch-grid">' + ids.map(tile).join('') + '</div>'; };
    if (q) {
      var all = len ? lenIds() : window.TarotData.DECK.map(function (c) { return c.id; });
      var hit = all.filter(function (id) { return merchCardName(id).toLowerCase().replace(/^the /, '').indexOf(q) >= 0; });
      return hit.length ? grid(hit) : '<p class="center small muted">No card in this deck matches “' + esc(SHOPV.mQ.trim()) + '”.</p>';
    }
    if (len) return grid(lenIds());
    if (SHOPV.mArc !== 'minor') return grid(majorIds());
    var open = SHOPV.mOpen || (SHOPV.mOpen = { cups: true }), h = '';
    ['cups', 'pentacles', 'swords', 'wands'].forEach(function (su) {
      var ids = window.TarotData.DECK.filter(function (c) { return c.suit === su; }).map(function (c) { return c.id; });
      h += '<details class="merch-suit" data-suit="' + su + '"' + (open[su] ? ' open' : '') + '><summary><span>' + esc(window.TarotData.SUITS[su].name) + '</span><span class="small muted">' + ids.length + ' cards</span></summary>' + grid(ids) + '</details>';
    });
    return h;
  }
  function shopDeckHTML(t) {
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="shopBack" aria-label="Back">' + BACK_SVG + '</button><h1 class="nocaps">' + esc(t.name) + '</h1></div></div>';
    h += '<p class="muted center">The Major Arcana. Tap a card to see it on posters, stickers, pillows and more.</p><div class="shop-cards">' + majorIds().map(function (id) {
      var c = window.TarotData.byId(id);
      return '<button class="shop-cardpick" data-act="shopCard" data-deck="' + t.id + '" data-id="' + id + '"><img src="' + esc(shopArt(t, id)) + '" alt="" loading="lazy"><span>' + esc(c.name) + '</span></button>';
    }).join('') + '</div>';
    return h;
  }
  function shopCardHTML(t, id) {
    var lst = lenShopStyle(t.id), key = t.id;
    var c = { name: merchCardName(id) }, src = lst ? lenArt(lst, id) : shopArt(t, id), items = cardItems(key, id);
    if (lst) t = { id: key, name: lst.name + ' Lenormand' };
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="shopBack" aria-label="Back">' + BACK_SVG + '</button><h1 class="nocaps">' + esc(c.name) + '</h1></div></div>';
    h += '<p class="muted center">' + esc(t.name) + '</p>' + SHOP_SOON;
    // the real products first, then a drawn mock-up for every kind that isn't made yet
    var made = {}; items.forEach(function (it) { made[it.kind] = 1; });
    h += '<div class="shop-grid mk-grid">' + items.map(shopTile).join('') + MERCH_KINDS.filter(function (k) { return !made[k[0]]; }).map(function (k) {
      return '<div class="shop-tile mk-tile"><span class="shop-img mk-img">' + merchMock(k[0], src) + '</span><span class="shop-t">' + esc(k[1]) + '</span><span class="shop-p small muted">Coming soon</span></div>';
    }).join('') + '</div>';
    if (window.ARCHIVE) h += '<p class="center small"><a href="about.html#letters">Hear when it’s ready ›</a></p>';
    return h;
  }
  function shopData() { var d = window.SHOP_DATA || {}; return { cats: d.cats || [{ id: 'decks', name: 'Decks', blurb: 'Printed tarot and oracle decks' }, { id: 'prints', name: 'Prints', blurb: 'Card art for your walls' }, { id: 'apparel', name: 'Apparel', blurb: 'Wear the cards' }], items: d.items || [] }; }
  function shopPrice(it) { if (it.price == null) return ''; var p = '$' + (it.price % 1 ? it.price.toFixed(2) : it.price); return (it.varies ? 'From ' : '') + p; }
  // a product's picture: its own photo, or for card merch with no photo yet, the card on a drawn mock-up
  function itemTheme(it) { return it.deck ? TH.list().filter(function (t) { return t.id === it.deck; })[0] : null; }
  function itemPic(it) {
    if (it.img && it.img.length) return '<img src="' + esc(it.img[0]) + '" alt="" loading="lazy" decoding="async">';
    var ls = lenShopStyle(it.deck); if (ls && it.card) return merchMock(it.kind || 'poster', lenArt(ls, it.card));
    var t = itemTheme(it);
    return t && it.card ? merchMock(it.kind || 'poster', shopArt(t, it.card)) : '';
  }
  function shopTile(it) {
    return '<button class="shop-tile" data-act="shopItem" data-id="' + esc(it.id) + '"><span class="shop-img' + (it.img && it.img.length ? '' : ' mk-img') + '">' + itemPic(it) + '</span>' +
      '<span class="shop-t">' + esc(it.title) + '</span><span class="shop-p">' + esc(shopPrice(it)) + '</span></button>';
  }
  function shopDecksSoon() {
    var b = backCssSmall().replace(/"/g, '&quot;');
    return '<div class="shop-soon deco panel"><div class="shop-stack" aria-hidden="true"><i style="background:' + b + '"></i><i style="background:' + b + '"></i><i style="background:' + b + '"></i></div>' +
      '<div class="grow"><h3>Physical decks</h3><p class="small muted">The Alteria decks, as real cards you can shuffle.</p>' +
      (window.ARCHIVE ? '<a class="small" href="about.html#letters">Hear when they’re ready ›</a>' : '') + '</div></div>';
  }
  // until the first merch is in the shop: a placeholder in the same style as the printed decks
  function shopMerchSoon() {
    return '<div class="shop-soon deco panel"><div class="shop-ph" aria-hidden="true"><span>Merch</span></div>' +
      '<div class="grow"><h3>Merch</h3><p class="small muted">Deck art on posters, stickers, magnets, pillows and more, made when you order it.</p>' +
      (window.ARCHIVE ? '<a class="small" href="about.html#letters">Hear when it’s ready ›</a>' : '') + '</div></div>';
  }
  /* Physical Decks: the app's deck viewer, with a deck dropdown on top. Pick a deck, see its box, then any suit of its cards. */
  function shopPhysHTML() {
    var ds = shopDecks(); if (!ds.length) return shopDecksSoon();
    var t = ds.filter(function (x) { return x.id === SHOPV.pDeck; })[0] || ds.filter(function (x) { return x.id === TH.current().id; })[0] || ds[0];
    var suit = SHOPV.pSuit || 'major', real = shopData().items.filter(function (i) { return i.cat === 'decks' && i.deck === t.id; })[0];
    var h = '<label class="merch-sel phys-sel"><span class="small muted">Deck</span><select id="physDeckSel">' + ds.map(function (x) { return '<option value="' + x.id + '"' + (x.id === t.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>';
    h += '<div class="deck-hero"><div class="deck-hero-box">' + deckBoxHTML(t, false).replace(' data-act="openDeck"', ' tabindex="-1"') + '</div><div class="grow">' +
      (t.description ? '<p class="small">' + esc(t.description) + '</p>' : '') + '<p class="small muted">78 cards</p>' +
      (real ? '<button class="btn" data-act="shopItem" data-id="' + esc(real.id) + '">' + esc(shopPrice(real)) + ' · Get the deck</button>' : '<p class="accent small">Coming soon</p>' + (window.ARCHIVE ? '<a class="small" href="about.html#letters">Hear when it’s ready ›</a>' : '')) + '</div></div>';
    h += '<label class="deck-suit-pick"><span class="small muted">Showing</span><select id="physSuitSel" aria-label="Which cards to show">' + DECK_SUITS.map(function (x) { return '<option value="' + x[0] + '"' + (suit === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>';
    var cards = window.TarotData.DECK.filter(function (c) { return suit === 'major' ? c.arcana === 'major' : c.suit === suit; });
    return h + '<div class="grid g3 deck-gallery">' + cards.map(function (c) {
      return '<button class="deck-card" data-act="deckCard" data-deck="' + t.id + '" data-id="' + c.id + '">' + TH.cardHTML(c, { theme: t, faceUp: true }) + '<span class="cap small">' + esc(c.name) + '</span></button>';
    }).join('') + '</div>';
  }
  /* The Archive Shop: two shops, one cart. Printed Decks sells the cards; Merch sells everything else. */
  function shopMerch() {
    if (SHOPV.deck) { var sdt = TH.list().filter(function (x) { return x.id === SHOPV.deck; })[0] || (lenShopStyle(SHOPV.deck) && SHOPV.card ? { id: SHOPV.deck } : null); if (sdt) return SHOPV.card ? shopCardHTML(sdt, SHOPV.card) : shopDeckHTML(sdt); SHOPV.deck = SHOPV.card = null; }
    var onSite = !!window.ARCHIVE, D = shopData(), items = D.items;
    var foot = !onSite ? '<p class="small muted center shop-foot">Buying opens in your browser.</p>' : '';
    var top = function (title, act, tab) { return top0(title, act, tab) + SHOP_SOON; };
    var top0 = function (title, act, tab) { return '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="' + act + '"' + (tab ? ' data-tab="' + tab + '"' : '') + ' aria-label="Back">' + BACK_SVG + '</button><h1 class="nocaps">' + title + '</h1></div></div>'; };
    if (SHOPV.view === 'decks') return top('Physical Decks', 'shopHome') + shopPhysHTML() + foot;
    if (SHOPV.view === 'merch') {
      var h = top('Merch', 'shopHome');
      D.cats.filter(function (c) { return c.id !== 'decks'; }).forEach(function (c) {
        var list = items.filter(function (i) { return i.cat === c.id && !i.card; });
        if (list.length) h += '<section class="shop-sec"><div class="shop-sec-h"><h2>' + esc(c.name) + '</h2></div><div class="shop-grid">' + list.map(shopTile).join('') + '</div></section>';
      });
      return h + shopByCardHTML() + foot;
    }
    var h2 = top('Shop', 'tab', onSite ? 'shop' : (S.lastSec || 'today'));
    h2 += '<div class="shop-hero deco panel"><div class="shop-kick">Alteria Archive</div><h2 class="nocaps">The Archive Shop</h2></div>';
    var seen = {}, backs = shopDecks().map(function (t) { var b = TH.backTheme(t); return b.images && b.images.back ? b.base + b.images.back : ''; }).filter(function (u) { if (!u || seen[u]) return false; seen[u] = 1; return true; }).slice(0, 5);
    var fan = backs.length ? '<span class="door-fan" aria-hidden="true">' + backs.map(function (u, i) { return '<img src="' + esc(u) + '" alt="" style="--i:' + (i - (backs.length - 1) / 2) + '">'; }).join('') + '</span>' : '<span class="shop-read-ic" aria-hidden="true">' + Icon('deckstack') + '</span>';
    // the Merch door shows a product mock-up once there is one (SHOP_DATA.merchImg); until then the bag
    var mImg = (window.SHOP_DATA || {}).merchImg || 'shop/merch-door.webp?v=3';
    var mPic = mImg ? '<span class="door-pic" aria-hidden="true"><img src="' + esc(mImg) + '" alt=""></span>' : '<span class="door-slot"><span class="shop-read-ic" aria-hidden="true">' + Icon('bag') + '</span></span>';
    h2 += '<button class="door panel door-decks" data-act="shopView" data-id="decks">' + fan + '<span class="grow"><span class="shop-kick nocaps">Cards</span><b class="door-t">Physical Decks</b><span class="small muted">The Alteria decks, as real cards you can shuffle.</span></span><span class="door-chev" aria-hidden="true">›</span></button>';
    h2 += '<button class="door panel" data-act="shopView" data-id="merch">' + mPic + '<span class="grow"><span class="shop-kick nocaps">Everything Else</span><b class="door-t">Merch</b><span class="small muted">Any card on posters, stickers, magnets and pillows.</span></span><span class="door-chev" aria-hidden="true">›</span></button>';
    return h2 + foot;
  }
  /* In the app the Shop is the merch shop. On the website it is a doorway: readings on top, the shop under. */
  screens.merch = shopMerch;
  screens.shop = function () {
    if (!window.ARCHIVE) return shopMerch();
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="' + (S.lastSec || 'today') + '" aria-label="Back">' + BACK_SVG + '</button><h1 class="nocaps">Shop</h1></div></div>';
    h += '<button class="door panel door-read" data-act="tab" data-tab="book"><span class="shop-read-ic" aria-hidden="true">' + Icon('me') + '</span><span class="grow"><span class="shop-kick nocaps">Readings</span><b class="door-t">Book a Reading</b><span class="small muted">Live and one to one, by voice, at a card table on your screen. Tarot, Lenormand, runes, numerology and astrology, from $25.</span></span><span class="door-chev" aria-hidden="true">›</span></button>';
    h += '<button class="door panel" data-act="tab" data-tab="merch"><span class="shop-read-ic" aria-hidden="true">' + Icon('bag') + '</span><span class="grow"><span class="shop-kick nocaps">Shop</span><b class="door-t">The Archive Shop</b><span class="small muted">Printed decks, plus every card on posters, stickers, magnets, pillows and rugs.</span></span><span class="door-chev" aria-hidden="true">›</span></button>';
    h += '<button class="door panel door-app" data-act="tab" data-tab="getapp"><span class="shop-read-ic" aria-hidden="true">' + Icon('spark') + '</span><span class="grow"><span class="shop-kick nocaps">Your Own Copy</span><b class="door-t">Get the App</b><span class="small muted">Private and offline, with your journal, widgets and reading aloud.</span></span><span class="door-chev" aria-hidden="true">›</span></button>';
    return h;
  };

  /* ---------- For Readers (website only): reading live with other people, free, and the extras coming for working readers ---------- */
  screens.readers = function () {
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="' + (S.lastSec || 'today') + '" aria-label="Back">' + BACK_SVG + '</button><h1 class="nocaps">Professional Features</h1></div></div>';
    h += '<p class="muted center">Everything you need to read for someone else, right here on the website.</p>';
    var row = function (t, d) { return '<div class="app-perk"><b>' + t + '</b><span class="small muted">' + d + '</span></div>'; };
    h += '<h2>Free for everyone</h2><div class="panel app-perks">' +
      row('The live table', 'Start a reading, tap the live button and send the link. They watch every shuffle, pick and turn on their own screen.') +
      row('Private by design', 'Each table has its own secret link, and everything sent is scrambled with it. Only people with the link can watch, and only you move the cards.') +
      row('No sign-up', 'No accounts and no downloads, for you or the person you read for.') + '</div>';
    h += '<h2>Coming for working readers</h2><div class="panel app-perks">' +
      row('Group tables', 'More than one person watching your table at once, for parties and group readings.') +
      row('Your name on the table', 'Your logo and your deck shown to the people you read for.') +
      row('Bookings and tables together', 'The live link goes out with the appointment.') +
      row('Keep the reading', 'Save or send a live reading afterward.') + '</div>';
    h += '<div class="btns"><button class="btn block" data-act="tab" data-tab="tarot">Start a reading</button></div>';
    h += '<p class="small muted center">The reader tools are a one-time unlock when they arrive. No subscription.</p>';
    return h;
  };

  /* ---------- Get the App (website only): the private, offline copy and what it adds ---------- */
  screens.getapp = function () {
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="shop" aria-label="Back">' + BACK_SVG + '</button><h1 class="nocaps">Get the App</h1></div></div>';
    h += '<p class="muted center">The website is free and always will be, and it’s where you read with other people. The app is your own private copy: offline, with nothing sent anywhere.</p>';
    var row = function (t, d) { return '<div class="app-perk"><b>' + t + '</b><span class="small muted">' + d + '</span></div>'; };
    h += '<h2>What the app adds</h2><div class="panel app-perks">' +
      row('Works offline', 'Every deck, reading and book, with no signal and nothing sent anywhere.') +
      row('Your reading journal', 'Save readings, add notes and tags, and look back at what came up.') +
      row('Home screen widgets', 'Your card of the day and more, without opening the app.') +
      row('Daily reminders', 'A gentle nudge for your daily card, at the time you pick.') +
      row('Your own app icon', 'Make any painted card the app’s icon.') +
      row('Read it to me, anywhere', 'Readings and books read aloud in your phone’s own voice, even with the screen off.') +
      row('Recording mode', 'A clean screen for filming your readings.') + '</div>';
    h += '<div class="btns"><button class="btn block" disabled>Coming soon to Google Play</button></div>';
    h += '<p class="small muted center">Want to hear when it’s out? Follow along on Social Links.</p><div class="btns"><button class="btn ghost sm" data-act="tab" data-tab="findus">Social Links ›</button></div>';
    return h;
  };

  /* ---------- Booking a reading (website only) ----------
     Weekday hours in Chicago time; outside them a reading is "after-hours": double the price, by request.
     Payment isn't connected yet, so the last step says so. */
  var BOOK = {
    // launch pricing: 30-minute blocks at $25 (standard) or 60 at $45 (deep). std/deep = [minutes, dollars]
    readings: [
      { id: 'single', name: 'Single', n: 1, std: [30, 25], deep: [60, 45], note: 'One method, your pick' },
      { id: 'pair', name: 'Pairing', n: 2, std: [60, 50], deep: [120, 85], note: 'Two methods, each with its own job' },
      { id: 'triad', name: 'Triad', n: 3, std: [90, 75], deep: [180, 130], split: true, note: 'Three methods: backdrop, heart and advice' },
      { id: 'found', name: 'Foundation', n: 5, std: [120, 125], deep: null, note: 'All five, plus a written summary' }],
    methods: [['tarot', 'Tarot'], ['lenormand', 'Lenormand'], ['runes', 'Runes'], ['numerology', 'Numerology'], ['astrology', 'Astrology']],
    hours: { 1: [10, 17], 2: [10, 17], 3: [10, 17], 4: [10, 17], 5: [10, 16] },  // weekday: [open, close], 24h, Chicago time
    noticeHours: 3, afterHoursX: 2, tz: 'America/Chicago'
  };
  var BV = { r: 0, deep: false, m: ['tarot'], after: false, day: null, time: null, adult: false, rec: null, note: '', month: 0 };
  BOOK.weeksAhead = 8;  // how far out people can book
  function chicagoNow() { var p = new Intl.DateTimeFormat('en-US', { timeZone: BOOK.tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()), o = {}; p.forEach(function (x) { o[x.type] = +x.value; }); return new Date(o.year, o.month - 1, o.day, o.hour % 24, o.minute); }
  function bookDays() {
    var now = chicagoNow(), out = [], d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (var i = 0; i <= BOOK.weeksAhead * 7; i++, d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) { if (BOOK.hours[d.getDay()] && bookTimes(d).length) out.push(new Date(d)); }
    return out;
  }
  function bookCalendar(days) {
    var now = chicagoNow(), first = new Date(now.getFullYear(), now.getMonth() + BV.month, 1), open = {};
    days.forEach(function (d) { open[dayKey(d)] = 1; });
    var last = days.length ? days[days.length - 1] : now, maxMonth = (last.getFullYear() - now.getFullYear()) * 12 + last.getMonth() - now.getMonth();
    var h = '<div class="bk-cal"><div class="bk-cal-h"><button class="iconbtn" data-act="bookMonth" data-id="-1"' + (BV.month <= 0 ? ' disabled' : '') + ' aria-label="Previous month">‹</button><b>' + first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</b><button class="iconbtn" data-act="bookMonth" data-id="1"' + (BV.month >= maxMonth ? ' disabled' : '') + ' aria-label="Next month">›</button></div>';
    h += '<div class="bk-cal-g">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (w) { return '<span class="bk-wd">' + w + '</span>'; }).join('');
    for (var i = 0; i < first.getDay(); i++) h += '<span></span>';
    var n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    for (var dd = 1; dd <= n; dd++) {
      var k = first.getFullYear() + '-' + (first.getMonth() + 1) + '-' + dd, ok = open[k];
      h += ok ? '<button class="bk-d' + (k === BV.day ? ' on' : '') + '" data-act="bookDay" data-id="' + k + '">' + dd + '</button>' : '<span class="bk-d off">' + dd + '</span>';
    }
    return h + '</div></div>';
  }
  function bookTimes(d) {
    var h = BOOK.hours[d.getDay()]; if (!h) return [];
    var len = bookPick().sit, out = [], earliest = new Date(chicagoNow().getTime() + BOOK.noticeHours * 3600e3);
    for (var m = h[0] * 60; m + len <= h[1] * 60; m += 30) { var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m); if (t >= earliest) out.push(m); }
    return out;
  }
  function clock(m) { var h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + (h < 12 ? ' am' : ' pm'); }
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  // the reader's own words, shown before anyone books (and on the About page)
  var READER_NOTE = ['I’m not a psychic, a prophet, or some mystical sage. I’m just someone who’s really good at spotting patterns, understanding people and reading between the lines.',
    'The cards, the runes and the charts are tools for reflection. My job is to use them to help you find the clarity you need, and sometimes the answer you already know.',
    'So remember: the power isn’t in the method. <b>It’s in you.</b>'];
  function bookPick() {
    var r = BOOK.readings[BV.r], deep = BV.deep && r.deep, d = deep ? r.deep : r.std;
    return { r: r, deep: !!deep, min: d[0], price: d[1] * (BV.after ? BOOK.afterHoursX : 1), sit: deep && r.split ? d[0] / 2 : d[0] };
  }
  function fmtLen(m) { return m < 60 ? m + ' min' : (m % 60 ? Math.floor(m / 60) + ' hr ' + (m % 60) + ' min' : (m / 60) + ' hr'); }
  var BOOK_POLICY = ['<b>Readings are final.</b> A reading is a conversation, and once it’s had, it can’t be returned. Payment covers my time and attention, not a particular outcome or message.',
    '<b>When it’s on me, I make it right.</b> If I’m late, cut the session short, or have technical trouble on my end, you get the missing time added on, a rescheduled session, or a refund for the time you lost. Your choice.',
    '<b>Rescheduling:</b> move your booking for free up to 24 hours before. Missed sessions without notice aren’t refunded.'];
  screens.book = function () {
    var P = bookPick(), r = P.r, price = P.price;
    if (r.n >= 5) BV.m = BOOK.methods.map(function (x) { return x[0]; });
    else if (BV.m.length > r.n) BV.m = BV.m.slice(-r.n);
    var h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="shop" aria-label="Back">' + BACK_SVG + '</button><h1 class="nocaps">Book a Reading</h1></div></div>';
    h += '<div class="shop-hero deco panel"><div class="shop-kick nocaps">Readings</div><h2 class="nocaps">A Reading With Me</h2><p class="small muted">Live and one to one on Google Meet. You hear me and watch the cards come up on a shared screen. Your camera, and mine, stay off unless you want them on.</p></div>';
    h += '<h3 class="bk-h">1. Your reading</h3><p class="small muted">Launch pricing. Every reading is built from 30-minute blocks.</p><div class="bk-tiers bk-reads">' + BOOK.readings.map(function (x, i) {
      var d = BV.deep && x.deep ? x.deep : x.std;
      return '<button class="bk-tier' + (i === BV.r ? ' on' : '') + '" data-act="bookRead" data-id="' + i + '" aria-pressed="' + (i === BV.r) + '"><b>' + x.name + '</b><span class="bk-price">$' + d[1] * (BV.after ? BOOK.afterHoursX : 1) + '</span><span class="small muted">' + fmtLen(d[0]) + ' · ' + x.note + '</span></button>'; }).join('') + '</div>';
    if (r.deep) h += '<div class="seg bk-seg"><button class="' + (P.deep ? '' : 'on') + '" data-act="bookDeep" data-id="0">Standard · ' + fmtLen(r.std[0]) + '</button><button class="' + (P.deep ? 'on' : '') + '" data-act="bookDeep" data-id="1">Deep · ' + fmtLen(r.deep[0]) + '</button></div>';
    if (P.deep && r.split) h += '<p class="small muted">A Deep Triad is two 90-minute sittings. Book the first here; we’ll pick the second together, whenever suits you.</p>';
    if (r.n === 3) h += '<p class="small muted bk-why">Three is the most that fits in one sitting before a reading turns into noise. All five only come together in the Foundation.</p>';
    if (r.n >= 5) h += '<p class="small muted bk-why">The Foundation covers all five at a high level. It won’t go deep on any one; it gives you a baseline, so every reading after it starts from your picture, not from zero. Your written summary arrives within 48 hours.</p>';
    h += '<h3 class="bk-h">2. Methods</h3>' + (r.n >= 5 ? '<p class="small muted">All five are included.</p>' : '<p class="small muted">Pick ' + (r.n === 1 ? 'one' : r.n === 2 ? 'two' : 'three') + ' · ' + BV.m.length + ' of ' + r.n + ' chosen</p>');
    h += '<div class="chips tags bk-methods">' + BOOK.methods.map(function (x) { var on = BV.m.indexOf(x[0]) >= 0; return '<button class="chip' + (on ? ' on' : '') + '" data-act="bookMethod" data-id="' + x[0] + '" aria-pressed="' + on + '"' + (r.n >= 5 ? ' disabled' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    if (BV.m.indexOf('numerology') >= 0 || BV.m.indexOf('astrology') >= 0) h += '<p class="small muted">Numerology and astrology need your birth details: I’ll ask for your birth name and date' + (BV.m.indexOf('astrology') >= 0 ? ', plus birth time and city for astrology,' : '') + ' by email after you book.</p>';
    h += '<h3 class="bk-h">3. When</h3><div class="seg bk-seg"><button class="' + (BV.after ? '' : 'on') + '" data-act="bookAfter" data-id="0">Open hours</button><button class="' + (BV.after ? 'on' : '') + '" data-act="bookAfter" data-id="1">After-hours</button></div>';
    if (!BV.after) {
      var days = bookDays();
      if (!BV.day || !days.some(function (d) { return dayKey(d) === BV.day; })) { BV.day = days[0] ? dayKey(days[0]) : null; BV.time = null; }
      h += '<p class="small muted">Monday to Thursday 10 am – 5 pm, Fridays 10 am – 4 pm, Chicago time. Book at least ' + BOOK.noticeHours + ' hours ahead.</p>';
      h += bookCalendar(days);
      var sel = days.filter(function (d) { return dayKey(d) === BV.day; })[0], times = sel ? bookTimes(sel) : [];
      if (BV.time != null && times.indexOf(BV.time) < 0) BV.time = null;
      if (sel) h += '<p class="bk-for">' + sel.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + '</p><div class="bk-times">' + times.map(function (m) { return '<button class="bk-t' + (m === BV.time ? ' on' : '') + '" data-act="bookTime" data-id="' + m + '">' + clock(m) + '</button>'; }).join('') + '</div>';
    } else {
      h += '<div class="panel bk-after"><p class="small"><b>Outside open hours, by request.</b> After-hours readings are double the usual price. Tell me when works for you; I’ll confirm by email if I can make it, and you only pay once it’s confirmed.</p>';
      h += '<textarea id="bookNote" rows="3" placeholder="e.g. Saturday evening, or any weeknight after 7 (and your time zone)">' + esc(BV.note) + '</textarea></div>';
    }
    h += '<h3 class="bk-h">4. Before we start</h3><div class="panel bk-call">';
    h += '<div class="bk-row"><span class="bk-ic" aria-hidden="true">' + Icon('link') + '</span><span><b>On Google Meet</b><span class="small muted">Your link comes by email once you’ve booked. Join from your phone or a computer; nothing to install on a computer.</span></span></div>';
    h += '<div class="bk-row"><span class="bk-ic" aria-hidden="true">' + Icon('me') + '</span><span><b>Voice first</b><span class="small muted">You only need to hear me. Turn your camera on if you’d like to see each other.</span></span></div>';
    h += '</div>';
    h += '<h3 class="bk-h">5. A quick disclaimer</h3><div class="panel bk-disc deco">' + READER_NOTE.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>';
    h += '<h3 class="bk-h">6. Refunds and rescheduling</h3><div class="panel bk-disc deco">' + BOOK_POLICY.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>';
    h += '<button class="bk-age' + (BV.ack ? ' on' : '') + '" data-act="bookAck" aria-pressed="' + !!BV.ack + '"><i>' + (BV.ack ? '✓' : '') + '</i><span><b>I understand</b><span class="small muted">This is a reflection session, not a psychic reading, and readings are final.</span></span></button>';
    h += '<button class="bk-age' + (BV.adult ? ' on' : '') + '" data-act="bookAdult" aria-pressed="' + BV.adult + '"><i>' + (BV.adult ? '✓' : '') + '</i><span><b>I’m 18 or older</b><span class="small muted">Live readings are for adults.</span></span></button>';
    h += '<p class="small muted bk-fine">Readings are for reflection and entertainment, not medical, mental health, legal or financial advice.</p>';
    var when = BV.after ? 'After-hours, by request' : (BV.day && BV.time != null ? (function () { var d = bookDays().filter(function (x) { return dayKey(x) === BV.day; })[0]; return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ' at ' + clock(BV.time) + ' CT'; })() : 'Pick a day and time');
    h += '<div class="panel bk-sum"><div class="bk-sum-row"><span>' + r.name + (P.deep ? ' · Deep' : '') + ' · ' + fmtLen(P.min) + (BV.after ? ' (after-hours)' : '') + '</span><b>$' + price + '</b></div><div class="small muted">' + esc(BV.m.map(function (k) { return BOOK.methods.filter(function (x) { return x[0] === k; })[0][1]; }).join(' + ')) + '</div><div class="small muted">' + esc(when) + '</div></div>';
    h += '<button class="btn block" disabled>' + (BV.after ? 'Send request' : 'Pay and book') + ' · opening soon</button>';
    h += '<p class="small muted center">Booking opens soon. <a href="about.html#letters">Hear when it does ›</a> · Questions: <a href="mailto:bookings@alteriaarchive.com">bookings@alteriaarchive.com</a></p>';
    return h;
  };
  function shopItemHTML(it) {
    var g = (it.img || []).map(function (src, k) { return '<img src="' + esc(src) + '" alt="' + (k ? '' : esc(it.title)) + '" decoding="async">'; }).join('');
    if (!g && it.card) g = '<span class="shop-img mk-img shop-gal-mock">' + itemPic(it) + '</span>';
    it.img = it.img || [];
    var h = '<div class="shop-gal" id="shopGal">' + g + '</div>' + (it.img.length > 1 ? '<div class="shop-dots">' + it.img.map(function (x, k) { return '<i class="' + (k ? '' : 'on') + '"></i>'; }).join('') + '</div>' : '');
    h += '<h1 class="center shop-name">' + esc(it.title) + '</h1><p class="center shop-price">' + esc(shopPrice(it)) + '</p>';
    if (it.options && it.options.length) h += '<p class="center small muted">Choose ' + esc(it.options.join(' and ').toLowerCase()) + ' at checkout</p>';
    if (it.about) h += '<div class="panel shop-about">' + it.about.split(/\n\n+/).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>';
    h += '<div class="btns">' + (it.url ? '<a class="btn" href="' + esc(it.url) + '" target="_blank" rel="noopener">Buy it' + (window.ARCHIVE ? '' : ' in your browser') + '</a>' : '<button class="btn" disabled>Coming soon</button>') + '<button class="btn ghost" data-act="closeSheet">Back</button></div>';
    return h;
  }
  /* Social Links: socials, the website and email. Add or change a line here and it shows everywhere. */
  var FIND_US = [
    ['TikTok', 'alteriaarchive', 'https://www.tiktok.com/@alteriaarchive'],
    ['Instagram', 'alteriaarchive', 'https://www.instagram.com/alteriaarchive'],
    ['Threads', 'alteriaarchive', 'https://www.threads.net/@alteriaarchive'],
    ['Pinterest', 'alteriaarchive', 'https://www.pinterest.com/alteriaarchive'],
    ['YouTube', 'AlteriaArchive', 'https://www.youtube.com/@AlteriaArchive']
  ];
  screens.findus = function () {
    var onSite = !!window.ARCHIVE, h = '<div class="topbar"><div class="row" style="gap:4px"><button class="iconbtn back" data-act="tab" data-tab="' + (S.lastSec || 'today') + '" aria-label="Back">' + BACK_SVG + '</button><h1>Social Links</h1></div></div>';
    h += '<div class="panel findus">';
    var row = function (name, sub, url, ic) { return '<a class="fu-row" href="' + url + '" target="_blank" rel="noopener"><span class="tm-ic">' + Icon(ic || 'link') + '</span><span class="grow"><b>' + esc(name) + '</b><span class="small muted">' + esc(sub) + '</span></span><span class="muted">›</span></a>'; };
    h += FIND_US.map(function (x) { return row(x[0], x[1], x[2]); }).join('');
    if (!onSite) h += row('Website', 'alteriaarchive.com', 'https://alteriaarchive.com/about.html');
    h += row('Email', 'contact@alteriaarchive.com', 'mailto:contact@alteriaarchive.com', 'mail');
    return h + '</div>';
  };

  /* ---------- Live table (website only) ----------
     The reader hosts; a client opens the link and watches the same 3D table on their own screen, in sync.
     Only small messages travel ("Celtic Cross, card 3 is Death reversed, now face up"), each encrypted in the
     browser with a key that lives only in the link (after the #, which browsers never send anywhere).
     They pass through ntfy.sh, a free public message relay, which only ever sees scrambled text.
     Voice stays on the Google Meet call. */
  var LIVE = { host: false, guest: false, topic: '', key: null, keyStr: '', es: null, bc: null, me: Math.random().toString(36).slice(2, 8), last: '', lastSent: 0, timer: 0, poll: 0, status: '', snap: null, saved: null };
  var LIVE_RELAY = 'https://ntfy.sh/';
  var LIVE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M8 8a5.6 5.6 0 0 0 0 8M16 8a5.6 5.6 0 0 1 0 8M5.2 5.2a9.6 9.6 0 0 0 0 13.6M18.8 5.2a9.6 9.6 0 0 1 0 13.6"/></svg>';
  function liveBtn() { return window.ARCHIVE && !LIVE.guest ? '<button class="iconbtn' + (LIVE.host ? ' live-on' : '') + '" data-act="liveSheet" aria-label="Live table">' + LIVE_ICON + '</button>' : ''; }
  function liveCountText() { var n = Object.keys(LIVE.watchers || {}).length; return n ? 'Live · ' + n + ' watching' : 'Live table on · waiting for someone to join'; }
  function liveBarSync() { document.querySelectorAll('.live-bar .grow').forEach(function (el) { if (!(LIVE.err >= 3)) el.textContent = liveCountText(); }); }
  function liveBar() { return LIVE.host ? '<div class="live-bar"><i class="live-dot"></i><span class="grow">' + (LIVE.err >= 3 ? 'Trouble reaching your viewers…' : liveCountText()) + '</span><button class="btn ghost sm" data-act="liveSheet">Link</button><button class="btn ghost sm" data-act="liveEnd">End</button></div>' : ''; }
  function b64u(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function liveKey(raw) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); }
  function liveSeal(obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12)), data = new TextEncoder().encode(JSON.stringify(obj));
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, LIVE.key, data).then(function (ct) { var all = new Uint8Array(12 + ct.byteLength); all.set(iv); all.set(new Uint8Array(ct), 12); return b64u(all); });
  }
  function liveOpen(txt) { var all = unb64u(txt); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, LIVE.key, all.slice(12)).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); }); }
  function liveLocal() { return /[?&]relay=local\b/.test(location.search); }  // two tabs on one computer, for testing
  function livePost(obj) {
    obj.from = LIVE.me;
    return liveSeal(obj).then(function (txt) {
      if (LIVE.bc) { LIVE.bc.postMessage(txt); return; }
      return fetch(LIVE_RELAY + LIVE.topic, { method: 'POST', body: txt }).then(function (r) { if (!r.ok) throw new Error(r.status); LIVE.err = 0; });
    }).catch(function () { LIVE.err = (LIVE.err || 0) + 1; });
  }
  function liveListen(onMsg) {
    var got = function (txt) { liveOpen(txt).then(function (m) { if (m.from !== LIVE.me) onMsg(m); }).catch(function () {}); };
    if (liveLocal()) { LIVE.bc = new BroadcastChannel('alteria-live-' + LIVE.topic); LIVE.bc.onmessage = function (e) { got(e.data); }; setTimeout(function () { onMsg({ t: 'open' }); }, 50); return; }
    var es = LIVE.es = new EventSource(LIVE_RELAY + LIVE.topic + '/sse');
    es.addEventListener('open', function () { onMsg({ t: 'open' }); });
    es.onmessage = function (e) { try { var j = JSON.parse(e.data); if (j.event === 'message' && j.message) got(j.message); } catch (x) {} };
    es.onerror = function () { onMsg({ t: 'lost' }); };
  }
  function liveStop() { if (LIVE.es) LIVE.es.close(); if (LIVE.bc) LIVE.bc.close(); LIVE.es = LIVE.bc = null; clearInterval(LIVE.poll); clearTimeout(LIVE.timer); }
  function liveLink() { return location.origin + location.pathname.replace(/[^/]*$/, '') + '?room=' + LIVE.topic + (liveLocal() ? '&relay=local' : '') + '#' + LIVE.keyStr; }
  // what the client needs to draw the table: the spread's shape, the deck, the cards and which are face up
  function liveSnap() {
    var sp = spreadById(R.spreadId);
    return { t: 's', k: R.tableKey || '', d: TH.current().id, q: R.question || '', ph: R.draw ? 'reading' : R.fan ? 'fan' : 'deck', sh: R.shuffling ? 1 : 0,
      sp: { n: sp.name, p: sp.positions.map(function (p) { return [p.x, p.y, p.cross ? 1 : 0, p.label, p.hint || '']; }) },
      pk: R.fan ? R.picked.slice() : (R.lastPicked || []),
      c: R.draw ? R.draw.map(function (d) { return [d.card.id, d.reversed ? 1 : 0, d.deck || '']; }) : [],
      u: R.draw ? R.revealed.map(function (x) { return x ? 1 : 0; }) : [] };
  }
  // the host checks a few times a second and sends only when something changed, at most about once a second
  // (the relay allows bursts, then roughly one message every few seconds, so quiet stretches matter)
  function liveTick(force) {
    if (!LIVE.host) return;
    var snap = liveSnap(), j = JSON.stringify(snap);
    if (!force && j === LIVE.last) return;
    var wait = 1000 - (Date.now() - LIVE.lastSent);
    if (wait > 0) { clearTimeout(LIVE.timer); LIVE.timer = setTimeout(function () { liveTick(force); }, wait); return; }
    LIVE.last = j; LIVE.lastSent = Date.now(); livePost(snap);
  }
  function liveHost() {
    var raw = crypto.getRandomValues(new Uint8Array(16)), id = crypto.getRandomValues(new Uint8Array(9));
    LIVE.keyStr = b64u(raw); LIVE.topic = 'alteria-' + b64u(id);
    return liveKey(raw).then(function (k) {
      LIVE.key = k; LIVE.host = true; LIVE.last = '';
      LIVE.watchers = {};
      liveListen(function (m) {
        if (m.t === 'hi') { var fresh = !m.g || !LIVE.watchers[m.g]; if (m.g) LIVE.watchers[m.g] = 1; if (fresh) appToast('Someone joined your table'); liveTick(true); liveBarSync(); }
        else if (m.t === 'left' && m.g && LIVE.watchers[m.g]) { delete LIVE.watchers[m.g]; appToast('Someone left your table'); liveBarSync(); }
      });
      LIVE.poll = setInterval(function () { liveTick(false); }, 300);
      if (!R.tableKey) R.tableKey = String(Date.now());
    });
  }
  function liveSheetHTML() {
    if (!LIVE.host) return '<h2 class="center">Live table</h2><p class="small muted center">Share your table with the person you’re reading for. They open a link and watch this table on their own screen as you shuffle, choose and turn the cards. Talk to them on your Google Meet call as usual.</p>' +
      '<div class="panel small"><p>Only you can move the cards; they can look around and tap a turned card to read about it.</p><p>What you share is scrambled in your browser with a key that only exists in the link. Nothing is saved, and the table closes when you end it.</p></div>' +
      '<div class="btns"><button class="btn" data-act="liveStart">Open my table</button><button class="btn ghost" data-act="closeSheet">Not now</button></div>';
    return '<h2 class="center">Your table is live</h2><p class="small muted center">Send this link to the person you’re reading for, in the Meet chat or by text. Anyone with it can watch, so share it only with them.</p>' +
      '<div class="live-link"><input id="liveLink" readonly value="' + esc(liveLink()) + '"></div>' +
      '<div class="btns"><button class="btn" data-act="liveCopy">Copy link</button>' + (navigator.share ? '<button class="btn ghost" data-act="liveShare">Share…</button>' : '') + '</div>' +
      '<div class="btns"><button class="btn ghost" data-act="closeSheet">Done</button><button class="btn ghost" data-act="liveEnd">End the live table</button></div>';
  }
  // ---- the client's side ----
  function liveJoin(topic, keyStr) {
    LIVE.guest = true; LIVE.topic = topic; LIVE.keyStr = keyStr; LIVE.status = 'connecting';
    LIVE.saved = { theme: S.theme, R: R }; R = { spreadId: 'ppf', draw: null, fan: null, revealed: [], picked: [], question: '' };
    S.tab = 'room';
    setTimeout(function () { if (LIVE.status === 'connecting') { LIVE.status = 'slow'; render(); } }, 12000);
    return liveKey(unb64u(keyStr)).then(function (k) {
      LIVE.key = k;
      liveListen(function (m) {
        if (m.t === 'open') { if (LIVE.status === 'connecting' || LIVE.status === 'slow' || LIVE.status === 'reconnecting') LIVE.status = LIVE.snap ? 'live' : 'waiting'; LIVE.me = LIVE.me || Math.random().toString(36).slice(2, 10); livePost({ t: 'hi', g: LIVE.me }); render(); }
        else if (m.t === 'lost') { if (LIVE.status !== 'ended') { LIVE.status = 'reconnecting'; render(); } }
        else if (m.t === 'bye') { LIVE.status = 'ended'; render(); }
        else if (m.t === 's') liveApply(m);
      });
    }).catch(function () { LIVE.status = 'bad'; render(); });
  }
  function liveApply(m) {
    var prev = LIVE.snap; LIVE.snap = m; LIVE.status = 'live';
    if (TH.current().id !== m.d && themeById(m.d)) { TH.apply(m.d); faceCache = {}; backCache = {}; }
    var sp = { id: 'live', name: m.sp.n, positions: m.sp.p.map(function (p) { return { x: p[0], y: p[1], cross: !!p[2], label: p[3], hint: p[4] }; }) };
    var newTable = !prev || prev.k !== m.k;
    R.roomSp = sp; R.tableKey = m.k || 'live'; R.question = m.q;
    R.fan = m.ph === 'fan' ? window.TarotData.DECK.slice() : null;
    R.picked = m.ph === 'fan' ? m.pk.slice() : []; R.lastPicked = m.pk.slice();
    R.draw = m.ph === 'reading' ? m.c.map(function (c, k) { return { position: sp.positions[k], card: window.TarotData.byId(c[0]), reversed: !!c[1], deck: c[2] || null }; }) : null;
    R.revealed = m.ph === 'reading' ? m.u.map(Boolean) : [];
    R.justDealt = false;
    // the host's shuffle plays here too, then the fan opens when its state arrives
    if (m.sh && window.Table3D && Table3D.active() && Table3D.phase() === 'deck' && !(prev && prev.sh)) Table3D.shuffle(Room.settings(S).shuffle, function () {});
    if (m.ph === 'deck' && m.sh) return render();
    render();
    if (newTable && m.ph === 'reading') setTimeout(render, 60);
  }
  function liveLeave() {
    if (LIVE.me) try { livePost({ t: 'left', g: LIVE.me }); } catch (e) {}
    liveStop(); var sv = LIVE.saved; LIVE.guest = false; LIVE.snap = null; LIVE.status = '';
    if (sv) { R = sv.R; TH.apply(sv.theme); faceCache = {}; backCache = {}; }
    R.roomSp = null; history.replaceState(null, '', location.pathname); go('today');
  }
  screens.room = function () {
    var st = LIVE.status, m = LIVE.snap;
    var h = '<div class="topbar"><h1 class="nocaps">Live Reading</h1><div class="row" style="gap:6px"><button class="btn ghost sm" data-act="liveLeave">Leave</button></div></div>';
    var line = { connecting: 'Connecting to your reader’s table…', waiting: 'Connected. Waiting for your reader to start.', live: 'You’re watching your reader’s table live.', reconnecting: 'Connection dropped. Trying again…', ended: 'Your reader has ended the live table. Thank you for joining.', bad: 'This link doesn’t look complete. Ask your reader to send it again.', slow: 'Still connecting… Check your internet, or ask your reader to send the link again.' }[st] || '';
    h += '<div class="live-bar guest"><i class="live-dot' + (st === 'live' || st === 'waiting' ? '' : ' off') + '"></i><span class="grow small">' + line + '</span></div>';
    if (!m || st === 'bad') return h + '<p class="center small muted" style="margin-top:30px">Keep this page open. The table appears here as soon as your reader opens it.</p>';
    h += '<p class="center small muted">' + esc(m.sp.n) + (themeById(m.d) ? ' · ' + esc(themeById(m.d).name) : '') + '</p>';
    if (m.q) h += '<p class="center"><i>“' + esc(m.q) + '”</i></p>';
    if (use3d()) h += t3dHost(m.ph === 'deck' ? 'Your reader is about to shuffle' : m.ph === 'fan' ? 'Your reader is choosing the cards' : 'Drag to look around · pinch to zoom · tap a turned card to read it', true);
    else h += '<p class="center small muted">The 3D table can’t run in this browser, so you’ll see the cards listed here as they’re turned.</p>';
    if (m.ph === 'reading') {
      h += '<div class="reading-list panel">' + R.draw.map(function (d, i) {
        var up = R.revealed[i];
        return '<div class="item"' + (up ? ' data-act="cardInfo" data-i="' + i + '" role="button"' : '') + '><div class="num">' + (i + 1) + '</div><div class="grow"><div class="small muted">' + esc(d.position.label) + (d.position.hint ? ' · ' + esc(d.position.hint) : '') + '</div><div>' + (up ? esc(d.card.name) + (d.reversed ? ' <span class="small muted">(reversed)</span>' : '') : '<span class="muted">Face down</span>') + '</div>' + (up ? '<div class="small accent">' + esc(d.card.keywords) + '</div>' : '') + '</div></div>';
      }).join('') + '</div>';
    }
    return h;
  };
  // real stone photos finish loading after the first draw: redraw the stones then
  window.addEventListener('runes-tex', function () { if (S.tab === 'tarot' || S.tab === 'library') render(); });
  var TABH = [], TAB_BACK = false;
  var SITE_SHOP = 'https://alteriaarchive.com/';
  function openSiteShop(deck, card) { location.href = SITE_SHOP + '?shop=' + (card ? 'card&deck=' + encodeURIComponent(deck) + '&card=' + encodeURIComponent(card) : 'home'); }
  function go(tab) {
    if (!window.ARCHIVE && (tab === 'shop' || tab === 'merch')) { openSiteShop(); return; } if (!TAB_BACK && tab !== S.tab && S.tab) { TABH.push(S.tab); if (TABH.length > 30) TABH.shift(); } if (!SUB[S.tab] && !TOP_MENU_SKIP[S.tab] && TOP_MENU_SKIP[tab]) S.lastSec = S.tab; if (tab === 'settings' && S.tab !== 'settings' && SUB[S.tab] !== 'settings') S.setFrom = S.tab; S.tab = tab; save(); render(); window.scrollTo(0, 0); }

  var actions = {
    liveSheet: function () { closeTopMenu && closeTopMenu(); openSheet(liveSheetHTML()); },
    liveStart: function () {
      if (!window.crypto || !crypto.subtle) { openSheet('<p class="center">This browser can’t open a live table.</p><div class="btns"><button class="btn" data-act="closeSheet">OK</button></div>'); return; }
      liveHost().then(function () { openSheet(liveSheetHTML()); render(); });
    },
    liveCopy: function (el) {
      var link = liveLink(), done = function () { el.textContent = 'Copied'; setTimeout(function () { el.textContent = 'Copy link'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, function () { var i = $('#liveLink'); i.select(); document.execCommand('copy'); done(); });
      else { var i = $('#liveLink'); i.select(); document.execCommand('copy'); done(); }
    },
    liveShare: function () { navigator.share({ title: 'My reading table', text: 'Watch the cards live:', url: liveLink() }).catch(function () {}); },
    liveEnd: function () { livePost({ t: 'bye' }); LIVE.host = false; setTimeout(liveStop, 400); closeSheet(); render(); appToast('Live table ended'); },
    liveLeave: function () { liveLeave(); },
    bookRead: function (el) { BV.r = +el.getAttribute('data-id'); render(); },
    bookDeep: function (el) { BV.deep = el.getAttribute('data-id') === '1'; render(); },
    bookMethod: function (el) {
      var k = el.getAttribute('data-id'), r = BOOK.readings[BV.r], i = BV.m.indexOf(k);
      if (r.n >= 5) return;
      if (i >= 0) BV.m.splice(i, 1); else { BV.m.push(k); if (BV.m.length > r.n) BV.m.shift(); }
      haptic('tick'); render();
    },
    bookAfter: function (el) { BV.after = el.getAttribute('data-id') === '1'; render(); },
    bookDay: function (el) { BV.day = el.getAttribute('data-id'); BV.time = null; render(); var t = document.querySelector('.bk-for'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    bookTime: function (el) { BV.time = +el.getAttribute('data-id'); render(); },
    bookAdult: function () { BV.adult = !BV.adult; render(); },
    bookAck: function () { BV.ack = !BV.ack; render(); },
    bookMonth: function (el) { BV.month = Math.max(0, BV.month + +el.getAttribute('data-id')); render(); },
    bookRec: function (el) { BV.rec = el.getAttribute('data-id') === '1'; render(); },
    tab: function (el) { closeTopMenu(); go(el.getAttribute('data-tab')); },
    topMenu: function (el) { openTopMenu(el); },
    atmOpen: function () { closeTopMenu(); ATMV.full = false; ATMV.open = null; openSheet(atmHTML()); },
    atmFull: function (el) { ATMV.full = el.getAttribute('data-id') === '1'; ATMV.open = null; atmRefresh(); var sh = document.querySelector('.sheet'); if (sh) sh.scrollTop = 0; },
    atmSound: function (el) { Atmosphere.sound(el.getAttribute('data-id')); },
    atmPlay: function (el) { var id = el.getAttribute('data-id') || ''; if (id && ATMV.open) { var o = ATMV.open; Atmosphere.playList(Atmosphere.library().filter(function (x) { return o.by === 'artists' ? x.artist === o.key : (x.album || 'Singles') === o.key; }).sort(function (a, b) { return a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true }); }).map(function (x) { return x.name; }), id); return; } Atmosphere.playMusic(id); },
    atmPause: function () { Atmosphere.pauseMusic(); },
    atmNext: function () { Atmosphere.next(); },
    atmShuffle: function () { Atmosphere.toggleShuffle(); },
    atmAdd: function () { Atmosphere.addMusic(); },
    atmRemove: function (el) { Atmosphere.removeTrack(el.getAttribute('data-id')); },
    atmStop: function () { Atmosphere.stopAll(); },
    merchDeck: function (el) { SHOPV.mDeck = el.getAttribute('data-id'); render(); },
    merchKind: function (el) { SHOPV.mKind = el.getAttribute('data-id'); render(); },
    shopDeck: function (el) { SHOPV.deck = el.getAttribute('data-id'); SHOPV.card = null; render(); window.scrollTo(0, 0); },
    shopCard: function (el) {
      if (!window.ARCHIVE) { openSiteShop(el.getAttribute('data-deck'), el.getAttribute('data-id')); return; }
      SHOPV.deck = el.getAttribute('data-deck'); SHOPV.card = el.getAttribute('data-id');
      if ($('#stage')) closeStage();
      if (actions.closeSheet) actions.closeSheet();
      go(window.ARCHIVE ? 'merch' : 'shop'); window.scrollTo(0, 0);
    },
    shopView: function (el) { SHOPV.view = el.getAttribute('data-id'); render(); window.scrollTo(0, 0); },
    shopHome: function () { SHOPV.view = null; render(); window.scrollTo(0, 0); },
    shopBack: function () { SHOPV.card = null; SHOPV.deck = null; render(); },
    shopCat: function (el) { SHOPV.cat = el.getAttribute('data-id'); render(); window.scrollTo(0, 0); },
    shopItem: function (el) {
      var id = el.getAttribute('data-id'), it = shopData().items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
      openSheet(shopItemHTML(it)); haptic('tick');
      var g = $('#shopGal'); if (g) g.addEventListener('scroll', function () { var k = Math.round(g.scrollLeft / g.clientWidth); document.querySelectorAll('.shop-dots i').forEach(function (d, j) { d.classList.toggle('on', j === k); }); }, { passive: true });
    },
    atmBy: function (el) { ATMV.by = el.getAttribute('data-id'); ATMV.open = null; atmRefresh(); },
    atmGroup: function (el) { ATMV.open = { by: ATMV.by, key: el.getAttribute('data-id') }; atmRefresh(); },
    atmBack: function () { ATMV.open = null; atmRefresh(); },
    atmPlayGroup: function () { var o = ATMV.open; if (!o) return; var names = Atmosphere.library().filter(function (x) { return o.by === 'artists' ? x.artist === o.key : (x.album || 'Singles') === o.key; }).sort(function (a, b) { return a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true }); }).map(function (x) { return x.name; }); Atmosphere.playList(names); },
    topMenuClose: function () { closeTopMenu(); },
    rerender: function () { render(); },
    // a tap on the 3D table opens a menu as the finger lifts; the phone's follow-up click must not land on the backdrop and shut it
    closeSheet: function (el) { if (el && el.classList && el.classList.contains('sheet-bg') && Date.now() - sheetAt < 450) return; closeSheet(); },
    recStart: function () { document.body.classList.add('clean'); closeSheet(true); go('today'); appToast('Recording mode · press back to leave'); },
    clean: function () { document.body.classList.toggle('clean'); closeSheet(true); render(); },
    patternRange: function (el) { S.patternDays = +el.getAttribute('data-d'); save(); render(); var hb = $('.range-chips'); if (hb) hb.scrollIntoView({ block: 'nearest' }); },
    showDisclaimer: function () { openSheet('<h1 class="center">' + esc(APP_NAME) + '</h1>' + disclaimerHTML() + '<div class="btns"><button class="btn" data-act="closeSheet">OK</button></div>'); },
    ackDisclaimer: function () { S.disclaimerOk = 1; save(); closeSheet(); },
    clearPullsAsk: function () {
      var n = (S.pulls || []).length;
      openSheet('<h1 class="center">Clear pull history?</h1><p class="center small muted">' + n + ' logged pull' + (n === 1 ? '' : 's') + ' will be cleared, so your patterns start over from today. Your saved journal readings stay. This can’t be undone (a locked backup first keeps a copy).</p>' +
        '<div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="clearPulls">Clear it</button></div>');
    },
    clearPulls: function () { S.pulls = []; save(); closeSheet(); render(); appToast('Card history cleared'); },
    clearJournalAsk: function () {
      var n = (S.journal || []).length;
      openSheet('<h1 class="center">Clear journal?</h1><p class="center small muted">' + n + ' saved reading' + (n === 1 ? '' : 's') + ' and every time-capsule reminder will be deleted. This can’t be undone (a locked backup first keeps a copy).</p>' +
        '<div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="clearJournal">Delete them</button></div>');
    },
    clearJournal: function () {
      S.journal = []; save();
      try { if (window.ArcanaRemind && ArcanaRemind.clearAll) ArcanaRemind.clearAll(); } catch (e) { }
      closeSheet(); render(); appToast('Journal cleared');
    },
    resetAsk: function () {
      openSheet('<h1 class="center">Factory reset</h1><p class="center small muted">This wipes everything in ' + esc(APP_NAME) + ': journal, card history, profile and birth details, settings, PIN, home-screen widgets and your chosen app icon. It can’t be undone.</p>' +
        '<p class="center small">Type <b class="accent">RESET</b> to confirm.</p><input id="resetWord" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Type RESET to confirm">' +
        '<div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="factoryReset" id="resetGo" disabled>Erase everything</button></div>');
      var i = $('#resetWord'); if (i) i.addEventListener('input', function () { $('#resetGo').disabled = i.value.trim().toUpperCase() !== 'RESET'; });
    },
    factoryReset: function () {
      var i = $('#resetWord'); if (!i || i.value.trim().toUpperCase() !== 'RESET') return;
      try { if (window.ArcanaRemind && ArcanaRemind.clearAll) ArcanaRemind.clearAll(); } catch (e) { }
      try { if (window.ArcanaWidgets && ArcanaWidgets.clear) ArcanaWidgets.clear(); } catch (e) { }
      try { if (window.ArcanaIcons) ArcanaIcons.set('default'); } catch (e) { }
      try { localStorage.clear(); sessionStorage.clear(); } catch (e) { }
      location.replace(location.href.split('#')[0]);
    },
    t3dHome: function () { if (window.Table3D) Table3D.home(); },
    roomSheet: function () { openSheet(roomSheetHTML()); },
    roomSet: function (el) {
      S.room = Room.settings(S); S.room[el.getAttribute('data-k')] = el.getAttribute('data-id'); save();
      render(); var sh = $('.sheet'); if (sh) { var top = sh.scrollTop; sh.innerHTML = roomSheetHTML(); sh.scrollTop = top; }
      if (el.getAttribute('data-k') === 'shuffle') { var dk = $('#deck'); if (dk) playShuffle(dk); }
    },
    libShelf: function (el) { S.libShelf = el.getAttribute('data-id'); save(); render(); },
    libCard: function (el) { openCard(window.TarotData.byId(el.getAttribute('data-id')), false, null); },
    libSpread: function (el) { openSheet(spreadAboutHTML(spreadById(el.getAttribute('data-id')))); },
    libGuide: function (el) { openSheet(guideHTML(el.getAttribute('data-k'))); },
    togglePrivacy: function () { S.privacy = !S.privacy; save(); render(); },
    privacyOff: function () { if (S.pin && !unlocked) return; S.privacy = false; save(); render(); },
    unlock: function () {
      var v = ($('#pin') || {}).value || '';
      if (pinHash(v) === S.pin) { unlocked = true; render(); jrRefresh(false); }
      else { var m = $('#pinmsg'); if (m) m.textContent = 'That’s not it. Try again.'; haptic && haptic('rev'); }
    },
    pinStart: function () {
      if (S.pin) { if (!unlocked) return; S.pin = null; save(); render(); jrRefresh(); return; }
      openSheet('<h1 class="center">Set a PIN</h1><p class="center small muted">4 to 8 digits. If you forget it, you’ll need to clear the app’s data, so pick one you’ll remember.</p>' +
        '<input id="pin1" type="password" inputmode="numeric" maxlength="8" placeholder="New PIN"><input id="pin2" type="password" inputmode="numeric" maxlength="8" placeholder="Type it again" style="margin-top:8px">' +
        '<p id="pinmsg" class="small muted center"></p><div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="pinSave">Set PIN</button></div>');
    },
    pinSave: function () {
      var a = ($('#pin1') || {}).value || '', b = ($('#pin2') || {}).value || '', m = $('#pinmsg');
      if (!/^\d{4,8}$/.test(a)) { m.textContent = 'Use 4 to 8 digits.'; return; }
      if (a !== b) { m.textContent = 'Those don’t match.'; return; }
      S.pin = pinHash(a); unlocked = true; save(); closeSheet(); render(); jrRefresh();
    },
    flipDaily: function (el) {
      var dk = dateKey(), dc = todayCard(dk);
      if (S.dailyFlip === dk) { openCard(dc.card, dc.reversed, { label: 'Card of the Day', hint: longDate(new Date()) }); return; }
      S.dailyFlip = dk; markSeen(dk, dc); logPulls([dc], 'daily'); el.classList.add('up'); flipFeel(dc.card, dc.reversed);
      setTimeout(function () { $('#daily-info').innerHTML = dailyInfo(dc, true); var g = $('#glance'); if (g) g.innerHTML = glanceHTML(todayCtx(), dc, true); }, 450);
    },
    dailyMore: function () { var dc = todayCard(dateKey()); openCard(dc.card, dc.reversed, { label: 'Card of the Day', hint: longDate(new Date()) }); },
    askStart: function () { AK = { step: 0 }; askShow(); haptic('pick'); },
    askClose: function () { AK = null; closeStage(); },
    askArea: function (el) { AK.area = el.getAttribute('data-id'); AK.step = 1; haptic('pick'); askShow(); },
    askNext: function () { var t = $('#askText'); if (t) AK.text = t.value.trim(); AK.step = 2; askShow(); },
    askBack: function () { var t = $('#askText'); if (t) AK.text = t.value.trim(); AK.step = Math.max(0, AK.step - 1); askShow(); },
    askMood: function (el) { AK.mood = el.getAttribute('data-id'); haptic('pick'); askShow(); },
    askGo: function () {
      if (!AK || !AK.mood) return;
      var a = askArea(), m = askMood(), pick = ASK_PICK[a.id] || {}, spId = pick[m.id] || pick._ || 'ppf';
      if (!window.Spreads.some(function (x) { return x.id === spId; })) spId = 'ppf';
      S.sys = 'tarot'; R.tableKey = null; R.spreadId = spId; S.lastSpread = spId; R.draw = null; R.fan = null; R.real = null; R.mode = null;
      R.question = AK.text || a.ask; R.topic = (topicById(a.id) || {}).id || null;
      R.ask = { areaText: a.text, moodText: m.text, mood: m.name, spread: spId };
      AK = null; closeStage(); save(); go('tarot');
    },
    askClear: function () { R.ask = null; render(); },
    freeAdj: function (el) { S.freeN = Math.max(1, Math.min(12, (S.freeN || 5) + (+el.getAttribute('data-d')))); R.tableKey = null; save(); render(); },
    favSpread: function (el) {
      var id = el.getAttribute('data-id'), f = S.favSpreads = S.favSpreads || [], i = f.indexOf(id);
      if (i >= 0) f.splice(i, 1); else f.push(id); save(); haptic('pick');
      var inner = $('.sheet .inner'); if (inner) { var top = $('.sheet').scrollTop; inner.innerHTML = spreadPickerHTML(); $('.sheet').scrollTop = top; }
    },
    dsNew: function () { closeSheet(true); DS = { name: '', pos: [] }; dsShow(); },
    dsEdit: function (el) { var c = (S.customSpreads || []).filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!c) return; closeSheet(true); DS = JSON.parse(JSON.stringify({ id: c.id, name: c.name, pos: c.positions })); dsShow(); },
    dsClose: function () { DS = null; closeStage(); },
    dsCell: function (el) {
      dsRead(); var x = +el.getAttribute('data-x'), y = +el.getAttribute('data-y'), i = -1;
      DS.pos.forEach(function (p, k) { if (p.x === x && p.y === y) i = k; });
      if (i >= 0) DS.pos.splice(i, 1); else if (DS.pos.length < 15) DS.pos.push({ x: x, y: y, label: '', hint: '' }); else appToast('Up to 15 cards');
      haptic('tick'); dsShow();
    },
    dsSave: function () {
      dsRead(); if (!DS.pos.length) return;
      var minX = Math.min.apply(0, DS.pos.map(function (p) { return p.x; })), minY = Math.min.apply(0, DS.pos.map(function (p) { return p.y; }));
      var sp = { id: DS.id || 'my-' + Date.now().toString(36), name: (DS.name || '').trim() || 'My spread',
        positions: DS.pos.map(function (p, i) { return { label: (p.label || '').trim() || 'Card ' + (i + 1), hint: (p.hint || '').trim(), x: p.x - minX, y: p.y - minY }; }) };
      sp.blurb = sp.positions.map(function (p) { return p.label; }).join(' · ').slice(0, 80);
      var list = S.customSpreads = S.customSpreads || [], k = -1; list.forEach(function (c, j) { if (c.id === sp.id) k = j; });
      if (k >= 0) list[k] = sp; else list.push(sp);
      R.spreadId = sp.id; S.lastSpread = sp.id; R.draw = null; R.fan = null; R.tableKey = null; save(); DS = null; closeStage(); go('tarot'); appToast('Saved · ready to draw');
    },
    dsDelete: function () {
      var id = DS && DS.id; if (!id) return;
      S.customSpreads = (S.customSpreads || []).filter(function (c) { return c.id !== id; });
      S.favSpreads = (S.favSpreads || []).filter(function (f) { return f !== id; });
      if (R.spreadId === id) { R.spreadId = 'ppf'; S.lastSpread = 'ppf'; R.draw = null; }
      save(); DS = null; closeStage(); appToast('Deleted');
    },
    bookTo: function (el) {
      var b = bookById(el.getAttribute('data-id')), t = el.getAttribute('data-t'); if (!b) return;
      var i = -1; b.chapters.forEach(function (c, k) { if (c.title === t) i = k; }); if (i < 0) return;
      closeSheet(true); pushStage(); var f = document.createElement('i'); f.setAttribute('data-id', b.id); f.setAttribute('data-i', i); f.setAttribute('data-keep', '1'); actions.bookCh(f);
    },
    dreamNew: function () { DE = { d: dateKey(), x: '', t: '', mood: null, lucid: false, rec: false }; stage(dreamEditHTML()); },
    dreamEdit: function (el) { var d = dreamById(el.getAttribute('data-id')); if (!d) return; DE = JSON.parse(JSON.stringify(d)); stage(dreamEditHTML()); },
    dreamCancel: function () { var id = DE && DE.id; DE = null; if (id && dreamById(id)) stage(dreamViewHTML(dreamById(id))); else closeStage(); },
    dreamMood: function (el) { dreamRead(); var m = el.getAttribute('data-id'); DE.mood = DE.mood === m ? null : m; document.querySelectorAll('[data-act="dreamMood"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-id') === DE.mood); }); haptic('tick'); },
    dreamFlag: function (el) { var k = el.getAttribute('data-id'); DE[k] = !DE[k]; el.classList.toggle('on', DE[k]); el.setAttribute('aria-checked', DE[k]); haptic('tick'); },
    dreamSave: function () {
      dreamRead();
      if (!(DE.x || '').trim() && !(DE.t || '').trim()) { appToast('Write a little about the dream first'); return; }
      var p = DE.d.split('-'), when = new Date(+p[0], p[1] - 1, +p[2], 4);
      try { DE.moon = A.moonPhase(when).name; } catch (e) {}
      S.dreams = S.dreams || [];
      if (DE.id) { var k = -1; S.dreams.forEach(function (d, j) { if (d.id === DE.id) k = j; }); if (k >= 0) S.dreams[k] = DE; }
      else { DE.id = 'd' + Date.now().toString(36); DE.at = Date.now(); S.dreams.push(DE); }
      var saved = DE; DE = null; save(); render(); stage(dreamViewHTML(saved)); haptic('pick'); appToast('Dream saved');
    },
    dreamOpen: function (el) { var d = dreamById(el.getAttribute('data-id')); if (d) stage(dreamViewHTML(d)); },
    dreamClose: function () { if (!popStage()) closeStage(); render(); },
    clearSite: function () {
      openSheet('<h1 class="center">Clear this browser?</h1><p class="center small muted">Your name, birth details and settings will be removed from this browser. Nothing is stored anywhere else, so this can’t be undone.</p>' +
        '<div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="clearSiteGo">Clear it</button></div>');
    },
    clearSiteGo: function () {
      try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
      var done = function () { location.replace(location.pathname); };
      try { if (window.caches && caches.keys) caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }).then(done, done); else done(); } catch (e) { done(); }
    },
    openMyJournal: function () { stage(journalHTML()); var st = $('#stage'); if (st) st.scrollTop = 0; },
    jrGo: function (el) { closeStage(); var t = el.getAttribute('data-id'); if (t === 'dreams') { S.sys = 'dreams'; go('tarot'); } else { if (S.sys === 'dreams') S.sys = 'tarot'; go('tarot'); } },
    jrKind: function (el) { JV.kind = el.getAttribute('data-id'); jrRefresh(); },
    jrTag: function (el) { var t = el.getAttribute('data-id'); JV.tag = JV.tag === t ? '' : t; jrRefresh(); },
    jrDay: function (el) { var d = el.getAttribute('data-id'); JV.day = JV.day === d ? '' : d; jrRefresh(); },
    jrFind: function (el) { JV.q = el.getAttribute('data-id'); JV.kind = 'all'; JV.tag = ''; JV.day = ''; jrRefresh(); var l = $('#jrList'); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    jrClear: function () { JV = { q: '', kind: 'all', tag: '', day: '' }; jrRefresh(); },
    jrDream: function (el) { var st = $('#stage'); STK.push({ fn: journalHTML, scroll: st ? st.scrollTop : 0 }); actions.dreamOpen(el); },
    noteNew: function () { var st = $('#stage'); STK.push({ fn: journalHTML, scroll: st ? st.scrollTop : 0 }); NE = { tags: [] }; stage(noteEditHTML()); $('#stage').scrollTop = 0; },
    noteOpen: function (el) {
      var id = el.getAttribute('data-id'), n = (S.notes || []).filter(function (x) { return x.id === id; })[0]; if (!n) return;
      var st = $('#stage'); STK.push({ fn: journalHTML, scroll: st ? st.scrollTop : 0 }); NE = JSON.parse(JSON.stringify(n)); stage(noteEditHTML()); $('#stage').scrollTop = 0;
    },
    notePrompt: function () { noteKeep(); var p; do { p = JR_PROMPTS[T.int(JR_PROMPTS.length)]; } while (p === NE.prompt && JR_PROMPTS.length > 1); NE.prompt = p; stage(noteEditHTML()); },
    noteMood: function (el) { noteKeep(); var m = el.getAttribute('data-id'); NE.mood = NE.mood === m ? '' : m; haptic('tick'); stage(noteEditHTML()); },
    noteTag: function (el) { noteKeep(); var t = el.getAttribute('data-id'), k = (NE.tags = NE.tags || []).indexOf(t); if (k >= 0) NE.tags.splice(k, 1); else NE.tags.push(t); haptic('tick'); stage(noteEditHTML()); },
    noteSave: function () {
      noteKeep(); if (!(NE.x || '').trim() && !(NE.title || '').trim()) { appToast('Write something first'); return; }
      S.notes = S.notes || [];
      if (NE.id) S.notes = S.notes.map(function (x) { return x.id === NE.id ? NE : x; });
      else { NE.id = 'n' + Date.now().toString(36); NE.t = Date.now(); S.notes.push(NE); }
      NE = null; save(); haptic('pick'); appToast('Saved to your journal'); if (!popStage()) stage(journalHTML());
    },
    noteDelete: function () { if (!NE || !NE.id) return; var id = NE.id; S.notes = (S.notes || []).filter(function (x) { return x.id !== id; }); NE = null; save(); appToast('Entry deleted'); if (!popStage()) stage(journalHTML()); },
    noteBack: function () { noteKeep(); var dirty = NE && ((NE.x || '').trim() || (NE.title || '').trim()); if (dirty && !NE.id) { actions.noteSave(); return; } NE = null; if (!popStage()) stage(journalHTML()); },
    dreamSym: function (el) { dreamSymSheet(+el.getAttribute('data-i')); },
    dreamPull: function (el) {
      var d = dreamById(el.getAttribute('data-id')); if (!d) return;
      var deck = window.TarotData.DECK, ids = [];
      while (ids.length < 4) { var c = deck[T.int(deck.length)].id; if (ids.indexOf(c) < 0) ids.push(c); }
      d.cards = ids.map(function (id) { return { id: id, rev: !!S.reversals && T.int(2) === 1 }; });
      save(); haptic('pick'); var st = $('#stage'), top = st ? st.scrollTop : 0; stage(dreamViewHTML(d)); st = $('#stage'); if (st) st.scrollTop = top;
    },
    dreamCard: function (el) {
      var d = dreamById(el.getAttribute('data-id')), c = d && d.cards[+el.getAttribute('data-i')]; if (!c) return;
      openCard(window.TarotData.byId(c.id), c.rev, spreadById('dream').positions[+el.getAttribute('data-i')]);
    },
    dreamDelete: function (el) {
      var id = el.getAttribute('data-id');
      if (!confirmTwice(el, 'Tap again to delete')) return;
      S.dreams = (S.dreams || []).filter(function (d) { return d.id !== id; }); save(); closeStage(); render(); appToast('Dream deleted');
    },
    fcOpen: function () { FC = { way: S.fcWay || 'mean', set: S.fcSet || 'major', rev: S.fcRev !== false }; fcShow(fcStartHTML()); },
    fcWay: function (el) { FC.way = S.fcWay = el.getAttribute('data-id'); save(); fcShow(fcStartHTML()); },
    fcSet: function (el) { FC.set = S.fcSet = el.getAttribute('data-id'); save(); fcShow(fcStartHTML()); },
    fcRev: function () { FC.rev = S.fcRev = !FC.rev; save(); fcShow(fcStartHTML()); },
    fcMenu: function () { fcShow(fcStartHTML()); },
    fcReset: function (el) { if (!confirmTwice(el, 'Tap again to clear')) return; S.fcStats = {}; save(); fcShow(fcStartHTML()); },
    fcGo: function (el) {
      var only = el && el.getAttribute('data-only'), items = only === 'miss' ? fcMissed(FC.set) : fcItems(FC.set);
      if (!items.length) items = fcItems(FC.set);
      FC.q = qzShuffle(items); FC.total = items.length; FC.done = 0; FC.first = 0; FC.again = 0; FC.seen = {}; FC.missedNow = []; FC.flipped = false;
      fcShow(fcCardHTML());
    },
    fcFlip: function () { if (!FC || !FC.q || !FC.q.length) return; FC.flipped = !FC.flipped; haptic('tick'); var st = $('#stage'), top = st ? st.scrollTop : 0; stage(fcCardHTML()); st = $('#stage'); if (st) st.scrollTop = FC.flipped ? top : 0; },
    fcAns: function (el) {
      var ok = el.getAttribute('data-ok') === '1', x = FC.q.shift(), st = fcStats(), v = st[x.key] || [0, 0, 0];
      v[0]++; if (!ok) v[1]++;
      if (ok) { FC.done++; if (!FC.seen[x.key]) FC.first++; v[2] = FC.seen[x.key] ? 0 : 1; if (FC.seen[x.key]) FC.again--; haptic('pick'); }
      else {
        if (!FC.seen[x.key]) FC.again++; FC.missedNow.push(x.key); v[2] = 0;
        FC.q.splice(Math.min(4, FC.q.length), 0, x);   // back in a few cards' time
      }
      FC.seen[x.key] = 1; st[x.key] = v; save(); FC.flipped = false;
      fcShow(FC.q.length ? fcCardHTML() : fcEndHTML());
    },
    fcClose: function () { FC = null; closeStage(); },
    quizOpen: function () { QZ = { mode: S.qzMode || 'kw', scope: S.qzScope || 'all' }; qzShow(qzStartHTML()); },
    qzMode: function (el) { QZ.mode = S.qzMode = el.getAttribute('data-id'); save(); qzShow(qzStartHTML()); },
    qzScope: function (el) { QZ.scope = S.qzScope = el.getAttribute('data-id'); if (!qzModeOk(QZ.mode, QZ.scope)) QZ.mode = S.qzMode = 'kw'; save(); qzShow(qzStartHTML()); },
    qzMenu: function () { qzShow(qzStartHTML()); },
    qzGo: function () { QZ.qs = qzMake(QZ.mode, QZ.scope); QZ.i = 0; QZ.score = 0; QZ.newBest = false; qzShow(qzQHTML()); },
    qzPick: function (el) {
      var q = QZ.qs[QZ.i]; if (q.pick != null) return; q.pick = +el.getAttribute('data-i');
      if (q.pick === q.ans) { QZ.score++; haptic('pick'); } else haptic('tick');
      var st = $('#stage'), top = st ? st.scrollTop : 0; stage(qzQHTML()); st = $('#stage'); if (st) st.scrollTop = top;
    },
    qzNext: function () {
      QZ.i++;
      if (QZ.i < QZ.qs.length) return qzShow(qzQHTML());
      var k = QZ.mode + ':' + QZ.scope, B = S.quizBest = S.quizBest || {};
      if (B[k] == null || QZ.score > B[k]) { QZ.newBest = B[k] != null; B[k] = QZ.score; save(); }
      qzShow(qzEndHTML());
    },
    qzClose: function () { QZ = null; closeStage(); },
    storyTarot: function () { storyOpen(tarotStory()); },
    storyRunes: function () { storyOpen(runeStory()); },
    storyLen: function () { storyOpen(lenStory()); },
    storyNext: function () { storyGo(1); },
    storyPrev: function () { storyGo(-1); },
    storyClose: function () { ST = null; closeStage(); },
    storyTap: function (el, e) {
      if (!ST || (ST.swiped && Date.now() - ST.swiped < 400)) return;
      if (e && e.target.closest('button, a, details, summary, [data-act]:not(#story)')) return;
      var r = el.getBoundingClientRect(); storyGo(e && e.clientX - r.left < r.width * .35 ? -1 : 1);
    },
    topicPick: function (el) {
      var t = topicById(el.getAttribute('data-id')); if (!t) return;
      R.topic = t.id; R.tableKey = null; R.spreadId = t.spread; S.lastSpread = t.spread; R.draw = null; R.mode = null; save(); haptic('pick'); render();
    },
    glMoon: function () { openSheet('<h1 class="center">The Moon</h1>' + todayMoonHTML(todayCtx()) + '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>'); },
    glHoro: function () { openSheet('<h1 class="center">Your day in the stars</h1>' + todayHoroHTML(todayCtx()) + '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>'); },
    glNum: function () { openSheet('<h1 class="center">Your numbers today</h1>' + todayNumHTML(todayCtx()) + '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>'); },
    glEl: function () {
      var dk = dateKey(), dc = todayCard(dk);
      if (shown('tarot') && S.dailyFlip !== dk) { appToast('Turn over your card first'); return; }
      var el = shown('tarot') ? Elements.ofCard(dc.card) : Elements.daily(dk, S.profile.name).id;
      var f = document.createElement('i'); f.setAttribute('data-id', el); actions.elementInfo(f);
    },
    copyLine: function (el) {
      var t = el.querySelector('p').textContent;
      try { navigator.clipboard.writeText(t).then(function () { appToast('Copied'); }, function () { }); } catch (e) { }
    },
    weekDay: function (el) { dayPeek(new Date(+el.getAttribute('data-t'))); },
    toggleShow: function (el) { var k = el.getAttribute('data-id'); S.off = S.off || {}; S.off[k] = !S.off[k]; save(); render(); },
    revOffInfo: function () {
      openSheet('<h2 class="center">Reversed cards are off</h2><p class="center">Every card you draw lands upright. Many readers work this way. The reversed meaning is still shown here so you can learn it.</p><p class="center small muted">You can turn reversed cards on in Settings, under Reversed cards.</p><div class="btns"><button class="btn ghost" data-act="revTurnOn">Turn them on</button><button class="btn" data-act="closeSheet">Keep them off</button></div>');
    },
    revTurnOn: function () { S.reversals = true; save(); closeSheet(true); appToast('Reversed cards are on'); var v = $('#stage .card-view'); if (v && CV) stage(cardViewHTML()); else render(); },
    toggleRev: function () { S.reversals = !S.reversals; save(); render(); },
    iconPicker: function () { openSheet(iconPickerHTML()); },
    closeStage: function () { closeStage(); },
    openBook: function (el) { var b = bookById(el.getAttribute('data-id')); if (b) { stage(bookTOC(b)); var st = $('#stage'); if (st) st.scrollTop = 0; } },
    readOpts: function () { openSheet(readerSheetHTML()); },
    stageBack: function (el) { if (!popStage()) actions.openBook(el); },
    stageClose: function () { if (!popStage()) closeStage(); },
    topicOwn: function () {
      render(); // puts the picker back on what was chosen before, in case they cancel
      openSheet('<h1 class="center">What’s it about?</h1><p class="small muted center">In your own words. It goes with this reading and its journal entry.</p>' +
        '<input id="topicOwnIn" maxlength="60" placeholder="My move, my sister, the new job…" value="' + esc(R.topicOwn || '') + '" autocomplete="off" enterkeyhint="done">' +
        '<div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="topicOwnSave">Use this</button></div>');
      setTimeout(function () { var i = $('#topicOwnIn'); if (i) i.focus(); }, 320);
    },
    topicOwnSave: function () {
      var i = $('#topicOwnIn'), v = i ? i.value.replace(/\s+/g, ' ').trim() : '';
      if (!v) { if (i) i.focus(); return; }
      R.topicOwn = v; R.topic = 'own'; closeSheet(); haptic('pick'); render();
    },
    selPick: function (el) {
      var sel = SEL_OPEN, i = +el.getAttribute('data-i'); SEL_OPEN = null; closeSheet(true); if (!sel) return;
      if (sel.selectedIndex !== i) {
        sel.selectedIndex = i;
        // a select that lived inside the sheet just closed is no longer on the page, so its change wouldn't reach the listeners
        var gone = !document.contains(sel); if (gone) document.body.appendChild(sel);
        sel.dispatchEvent(new Event('change', { bubbles: true })); if (gone) sel.remove();
      }
    },
    setFont: function (el) { S.font = el.getAttribute('data-v'); save(); applyFont(); render(); },
    readSet: function (el) { S.reader = Object.assign({}, S.reader || {}); S.reader[el.getAttribute('data-k')] = el.getAttribute('data-v'); save(); readerApply(); },
    readSize: function (el) { var r = readPrefs(); S.reader = Object.assign({}, S.reader || {}, { size: Math.max(0, Math.min(RD_SIZES.length - 1, r.size + (+el.getAttribute('data-d')))) }); save(); readerApply(); },
    bookAt: function (el) {
      var sp = bookSpot(el.getAttribute('data-id'), el.getAttribute('data-q')); if (!sp) return;
      closeSheet(true);
      if ($('#stage') && $('#stage .stage-in')) pushStage();
      stage(bookChapter(sp.b, sp.i));
      var st = $('#stage'), hs = st ? st.querySelectorAll('.bk-text h4') : [], want = sp.h.replace(/<\/?h4>/g, '').trim();
      for (var k = 0; k < hs.length; k++) if (hs[k].textContent.trim() === want) { var h = hs[k]; h.classList.add('bk-here'); setTimeout(function () { h.scrollIntoView({ block: 'start' }); st.scrollTop -= 96; }, 30); break; }
    },
    bookCh: function (el) {
      var b = bookById(el.getAttribute('data-id')), i = +el.getAttribute('data-i'); if (!b) return;
      if (!el.getAttribute('data-keep') && $('#stage .bk-title-page')) pushStage();
      S.bookPos = S.bookPos || {}; S.bookPos[b.id] = i; save(); stage(bookChapter(b, i)); var st = $('#stage'); if (st) st.scrollTop = 0;
    },
    // one extra card about a position that isn't clear (from the Atlas: use sparingly)
    clarifyAsk: function () {
      if (!R.draw) return;
      openSheet('<h2 class="center">Draw a clarifier</h2><p class="small muted center">One more card to shed light on a position that isn’t clear. Use it sparingly: too many extra cards blur a reading.</p><div class="panel reading-list">' +
        R.draw.map(function (d, i) { return '<div class="item" data-act="clarify" data-i="' + i + '" role="button"><div class="num">' + (i + 1) + '</div><div class="grow"><div>' + esc(d.position.label) + '</div><div class="small muted">' + esc(d.card.name) + '</div></div></div>'; }).join('') + '</div>');
    },
    clarify: function (el) {
      var i = +el.getAttribute('data-i'), used = {}; R.draw.forEach(function (d) { used[d.card.id] = 1; }); (R.clar || []).forEach(function (c) { used[c.card.id] = 1; });
      var pool = window.TarotData.DECK.filter(function (c) { return !used[c.id]; }), card = pool[T.int(pool.length)];
      var c = { k: String(Date.now()), i: i, card: card, reversed: !!S.reversals && T.random() < 0.5, deck: mixDeck() };
      R.clar = (R.clar || []).concat([c]); closeSheet(true); haptic('flip'); render();
      openCard(card, c.reversed, { label: 'Clarifier · ' + R.draw[i].position.label, hint: 'Sheds light on ' + R.draw[i].card.name }, c.deck);
    },
    clarOpen: function (el) { var c = (R.clar || []).filter(function (x) { return x.k === el.getAttribute('data-k'); })[0]; if (c) openCard(c.card, c.reversed, { label: 'Clarifier · ' + R.draw[c.i].position.label, hint: 'Sheds light on ' + R.draw[c.i].card.name }, c.deck); },
    lenQ: function (el) { S.lenQ = +el.getAttribute('data-n'); save(); render(); },
    lenSpread: function (el) { S.lenSpread = el.getAttribute('data-id'); save(); render(); },
    lenDraw: function () {
      var q = $('#lq'); LR.q = q ? q.value.trim() : ''; var sp = lenSpread(), deck = []; for (var i = 1; i <= 36; i++) deck.push(i);
      if (use3d()) { sysShuffle(LR, lenCfg()); return; }
      for (i = deck.length - 1; i > 0; i--) { var j = T.int(i + 1), t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
      LR.draw = deck.slice(0, sp.cols * sp.rows); LR.saved = false; SYSFEEL.v = ""; haptic('flip'); render(); window.scrollTo(0, 0);
    },
    lenAgain: function () { sysReset(LR); render(); window.scrollTo(0, 0); },
    len3d: function (el) { sysAct(LR, lenCfg(), el); },
    speak: function (el) { if (SPK.on) speakStop(); else speakStart(speakText(el)); haptic('tick'); },
    speakRate: function (el) { S.speakRate = +el.getAttribute('data-v'); save(); readerApply(); render(); if (SPK.on) speakStop(); },
    wideText: function () { S.wideText = !S.wideText; save(); applyFont(); readerApply(); render(); },
    angelPick: function (el) { S.angelQ = el.getAttribute('data-n'); var i = $('#angelIn'); if (i) i.value = S.angelQ; var o = $('#angelOut'); if (o) o.innerHTML = angelResultHTML(S.angelQ); haptic('tick'); save(); },
    gtPick: function (el) { S.gtPick = el.getAttribute('data-n') === '1'; save(); render(); },
    lenInfo: function (el) { var lst = el.getAttribute('data-style'), c = lenCard(+el.getAttribute('data-n')), k = el.getAttribute('data-k'), hs = lenSpread().gt && k != null ? lenCard(+k + 1) : null; openSheet('<div class="len-big">' + Lenormand.card(c, lst || lenStyle()) + '</div><h2 class="center">' + c.n + ' · ' + esc(c.name) + '</h2><p class="center small muted">Playing card ' + esc(c.inset) + (hs ? ' · in the house of the ' + esc(hs.name) : '') + '</p>' + (hs ? '<p class="small center">The house of the ' + esc(hs.name) + ' is about ' + esc(lenShort(hs)).toLowerCase() + '.</p>' : '') + '<div class="panel center"><p>' + esc(lenText(c)) + '</p></div>' + bookLink('lenormand', c.name, 'Read the ' + c.name + ' in the Lenormand book') + lenShopLink(c) + '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>'); },
    lenStyles: function () { openSheet(lenStylesHTML()); },
    lenStyle: function (el) { var id = el.getAttribute('data-id'); if (id === 'auto') { S.lenOwn = false; } else { S.lenStyle = id; S.lenOwn = true; } save(); openSheet(lenStylesHTML()); render(); },
    sysSave: function () {
      var note = $('#jnote2') ? $('#jnote2').value.trim() : '', t = Date.now(), e;
      if (S.sys === 'runes' && RR.draw) { var rs = runeSpread(); e = { t: t, sys: 'runes', spread: rs.id, spreadName: rs.name, q: RR.q, cards: [], runes: RR.draw.map(function (d, k) { return { i: d.i, merk: d.merk, face: d.face, pos: rs.cast ? null : rs.positions[k].label }; }) }; RR.saved = true; }
      else if (S.sys === 'crystals' && CR.draw) { var cs = crysSpread(); e = { t: t, sys: 'crystals', spread: cs.id, spreadName: cs.name, q: CR.q, cards: [], stones: CR.draw.map(function (d, k) { return { id: d.id, pos: crysPos(cs, d, k).label }; }) }; CR.saved = true; }
      else if (S.sys === 'lenormand' && LR.draw) { var ls = lenSpread(); e = { t: t, sys: 'lenormand', spread: ls.id, spreadName: ls.name, q: LR.q, cards: [], len: LR.draw.slice() }; if (ls.gt) e.me = lenQ(); LR.saved = true; }
      if (!e) return; if (note) e.note = note; if (SYSFEEL.v) e.feel = SYSFEEL.v; SYSFEEL.v = '';
      S.journal.unshift(e); S.journal = S.journal.slice(0, 500); save(); haptic('pick'); render();
    },
    sys: function (el) { S.sys = el.getAttribute('data-id'); save(); render(); window.scrollTo(0, 0); },
    runeSpread: function (el) { S.runeSpread = el.getAttribute('data-id'); save(); render(); },
    runeDraw: function () {
      if (RR.busy) return; var q = $('#rq'); RR.q = q ? q.value.trim() : '';
      if (use3d()) { sysShuffle(RR, runeCfg()); return; }
      var bagEl = null, go = function () { RR.busy = false; RR.draw = drawRunes(); RR.saved = false; SYSFEEL.v = ""; render(); window.scrollTo(0, 0); };
      haptic('flip'); if (S.sound !== false && window.ArcanaSound) ArcanaSound.play('tick');
      if (bagEl && !matchMedia('(prefers-reduced-motion: reduce)').matches) { RR.busy = true; bagEl.classList.add('shake'); setTimeout(go, 650); } else go();
    },
    runeAgain: function () { sysReset(RR); render(); window.scrollTo(0, 0); },
    rune3d: function (el) { sysAct(RR, runeCfg(), el); },
    runeInfo: function (el) { var d = RR.draw && RR.draw[+el.getAttribute('data-k')]; if (!d) return; if (d.face === false) { appToast('This one landed face down. It sits out this reading.'); return; } openSheet(runeInfoHTML(d)); },
    runeSets: function () { openSheet(runeSetsHTML()); },
    crysDraw: function () {
      if (CR.busy) return; var q = $('#cq'); CR.q = q ? q.value.trim() : '';
      if (use3d()) { sysShuffle(CR, crysCfg()); return; }
      var bagEl = $('.crys-deck'), go = function () { CR.busy = false; CR.draw = drawCrystals(); CR.saved = false; SYSFEEL.v = ""; render(); window.scrollTo(0, 0); };
      haptic('flip'); if (S.sound !== false && window.ArcanaSound) ArcanaSound.play('tick');
      if (bagEl && !matchMedia('(prefers-reduced-motion: reduce)').matches) { CR.busy = true; bagEl.classList.add('shake'); setTimeout(go, 650); } else go();
    },
    crysAgain: function () { sysReset(CR); render(); window.scrollTo(0, 0); },
    crys3d: function (el) { sysAct(CR, crysCfg(), el); },
    crysInfo: function (el) { var k = +el.getAttribute('data-k'), d = CR.draw && CR.draw[k]; if (!d) return; openSheet(crysInfoHTML(d, crysPos(crysSpread(), d, k))); },
    crysSets: function () { crysOpenSets(); },
    crysBagPick: function (el) { S.crysBag = el.getAttribute('data-id'); save(); document.querySelectorAll('.crys-bag-grid button').forEach(function (b) { b.classList.toggle('on', b === el); }); render(); },
    crysStone: function (el) {
      var id = el.getAttribute('data-id'), l = crysStones().slice(), i = l.indexOf(id);
      if (i >= 0) { if (l.length <= 7) { appToast('Keep at least 7 stones in the bag'); return; } l.splice(i, 1); } else l.push(id);
      S.crysStones = l; save(); el.classList.toggle('on', i < 0); el.setAttribute('aria-pressed', i < 0); var n = $('#crysCount'); if (n) n.textContent = l.length; render();
    },
    crysClassic: function () { S.crysStones = null; save(); crysOpenSets(); render(); },
    lenStyleLib: function (el) { var id = el.getAttribute('data-id'); if (id === 'auto') { S.lenOwn = false; save(); render(); appToast('Lenormand deck now follows your tarot deck'); return; } S.lenStyle = id; S.lenOwn = true; save(); render(); appToast(Lenormand.styleById(S.lenStyle).name + ' Lenormand chosen'); },
    runeSetLib: function (el) { S.runeSet = el.getAttribute('data-id'); save(); render(); appToast(runeSet().name + ' runes chosen'); },
    runeSet: function (el) { S.runeSet = el.getAttribute('data-id'); save(); openSheet(runeSetsHTML()); render(); },
    drawerToggle: function () { var dr = $('body > #t3d-drawer'); if (dr) setDrawer(!dr.classList.contains('open')); },
    iconSet: function (el) {
      var k = el.getAttribute('data-k');
      if (!window.ArcanaIcons || !ArcanaIcons.set(k)) return;
      document.querySelectorAll('.icon-cell.on').forEach(function (c) { c.classList.remove('on'); });
      el.classList.add('on'); render();
    },
    toggleStill: function () { S.still = !S.still; save(); render(); },
    exportMd: function () { if (!S.journal.length && !(S.pulls || []).length) { appToast('Save a reading first'); return; } downloadText(grimoireMarkdown(), 'arcana-grimoire-' + fileStamp() + '.md', 'text/markdown'); },
    exportPdf: function () {
      if (!S.journal.length) { appToast('Save a reading first'); return; }
      if (window.ArcanaExport) { ArcanaExport.printHtml(grimoireHTML(), 'Alteria grimoire ' + fileStamp()); return; }
      var w = window.open('', '_blank'); if (w) { w.document.write(grimoireHTML()); w.document.close(); w.print(); }
    },
    backupStart: function () {
      openSheet('<h2 class="center">Locked backup</h2><p class="small muted">Choose a passphrase. Without it nobody, including you, can open the backup, so keep it somewhere safe.</p>' +
        '<label for="bp1">Passphrase</label><input id="bp1" type="password" autocomplete="new-password"><label for="bp2">Again</label><input id="bp2" type="password" autocomplete="new-password"><p id="bperr" class="small" style="color:var(--accent)"></p>' +
        '<div class="btns"><button class="btn ghost" data-act="closeSheet">Cancel</button><button class="btn" data-act="backupGo">Make backup</button></div>');
    },
    backupGo: function (el) {
      var a = $('#bp1').value, b = $('#bp2').value, err = $('#bperr');
      if (a.length < 6) { err.textContent = 'Use at least 6 characters.'; return; }
      if (a !== b) { err.textContent = 'The two don’t match.'; return; }
      el.disabled = true; el.textContent = 'Locking…';
      setTimeout(function () {
        var env = ArcanaExport.lock(JSON.stringify({ app: 'arcana', at: Date.now(), state: S }), a);
        if (!env) { el.disabled = false; el.textContent = 'Make backup'; err.textContent = 'Couldn’t lock it. Try again.'; return; }
        closeSheet(); downloadText(env, 'arcana-backup-' + fileStamp() + '.arcana', 'application/octet-stream');
      }, 30);
    },
    restoreStart: function () { ArcanaExport.pickBackup(); },
    restoreGo: function (el) {
      var pass = $('#bp1').value, err = $('#bperr'); if (!restoreText) return;
      el.disabled = true; el.textContent = 'Opening…';
      setTimeout(function () {
        var plain = ArcanaExport.unlock(restoreText, pass), data = null;
        try { data = JSON.parse(plain); } catch (e) { }
        if (!data || data.app !== 'arcana' || !data.state) { el.disabled = false; el.textContent = 'Restore'; err.textContent = 'Wrong passphrase, or the file is damaged.'; return; }
        try { localStorage.setItem(KEY, JSON.stringify(data.state)); } catch (e) { }
        restoreText = null; location.reload();
      }, 30);
    },
    toggleSound: function () { S.sound = S.sound === false; save(); render(); if (S.sound) haptic('flip'); },
    toggleBuzz: function () { S.buzz = S.buzz === false; save(); render(); if (S.buzz) haptic('pick'); },
    useRising: function () { S.useRising = !S.useRising; S.horoSign = null; save(); render(); },
    spread: function (el) { R.spreadId = el.getAttribute('data-id'); R.draw = null; render(); },
    spreadPicker: function () { openSheet(spreadPickerHTML()); },
    spreadAbout: function () { openSheet(spreadAboutHTML(spreadById(R.spreadId))); },
    spreadAboutGo: function (el) { var sh = $('.sheet .inner'), sp = spreadById(el.getAttribute('data-id')); if (!sh) return openSheet(spreadAboutHTML(sp)); sh.innerHTML = spreadAboutHTML(sp); var s2 = $('.sheet'); if (s2) s2.scrollTop = 0; haptic('tick'); },
    spreadInfo: function (el) { openSheet(spreadAboutHTML(spreadById(el.getAttribute('data-id')))); },
    spreadUse: function (el) { R.tableKey = null; R.spreadId = el.getAttribute('data-id'); S.lastSpread = R.spreadId; save(); R.draw = null; R.mode = null; closeSheet(); render(); window.scrollTo(0, 0); },
    learnTarot: function () { S.seenGuides = S.seenGuides || {}; openSheet(guideHTML('tarot', true)); },
    revealStep: function () { R.mode = 'step'; R.stepShown = null; render(); setTimeout(followNext, 60); },
    stepFlip: function () {
      var i = R.revealed.indexOf(false); if (i < 0) return;
      var el = document.querySelector('.spread .card[data-i="' + i + '"]'); if (el) el.classList.add('up');
      if (window.Table3D && Table3D.active()) { Table3D.flip(i); Table3D.focus(i); }
      R.revealed[i] = true; R.stepShown = i; flipFeel(R.draw[i].card, R.draw[i].reversed);
      setTimeout(function () { render(); showStep(); }, 650);
    },
    cardHistory: function (el) { openSheet(cardHistoryHTML(window.TarotData.byId(el.getAttribute('data-id')))); },
    inspect: function (el) { openCard(window.TarotData.byId(el.getAttribute('data-id')), el.getAttribute('data-rev') === '1', null); },
    inspectTab: function (el) {
      S.inspectTab = el.getAttribute('data-tab'); save(); var m = $('#cv-meaning'); if (!CV || !m) return;
      m.innerHTML = meaningHTML(CV.card, CV.rev, CV.pos, loreFor(CV.card), S.inspectTab) + '<div class="btns"><button class="btn" data-act="closeStage">Close</button></div>';
    },
    shareCard: function (el) {
      if (!CV) return; el.disabled = true; el.textContent = 'Making image…';
      shareCardImage(CV.card, CV.rev, CV.theme).then(function (url) { sendImage(url, 'alteria-' + CV.card.id + '.png', el); })
        .catch(function () { el.disabled = false; el.textContent = 'Share'; appToast('Couldn\u2019t make the image'); });
    },
    shareHoro: function (el) {
      var si = +el.getAttribute('data-i'); el.disabled = true; el.textContent = 'Making image…';
      shareHoroImage(si).then(function (url) { sendImage(url, 'alteria-horoscope-' + dateKey() + '.png', el); });
    },
    recToggle: function () {
      REC = !REC; document.body.classList.toggle('rec', REC); haptic('pick');
      var dot = document.getElementById('rec-exit');
      if (REC && !dot) { dot = document.createElement('button'); dot.id = 'rec-exit'; dot.setAttribute('data-act', 'recToggle'); dot.setAttribute('aria-label', 'Leave recording mode'); document.body.appendChild(dot); }
      if (!REC && dot) dot.remove();
    },
    shareReading: function (el) {
      if (el) { el.disabled = true; el.textContent = 'Making image…'; }
      shareReading().then(function (url) {
        sendImage(url, 'alteria-' + R.spreadId + '-' + dateKey() + '.png', el);
      }).catch(function (e) { if (el) { el.disabled = false; el.textContent = 'Share'; } openSheet('<p class="center">Couldn’t make the image (' + esc(e.message) + ').</p><div class="btns"><button class="btn" data-act="closeSheet">OK</button></div>'); });
    },
    focusPos: function (el) {
      if (window.Table3D && Table3D.active()) { Table3D.focus(+el.getAttribute('data-i')); return; }
      var i = +el.getAttribute('data-i'), card = document.querySelector('.spread .card[data-i="' + i + '"]');
      document.querySelectorAll('.spread .slot.focus').forEach(function (x) { x.classList.remove('focus'); });
      if (card) { card.closest('.slot').classList.add('focus'); card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      if (!R.revealed[i]) { if (card) actions.reveal(card); } else actions.cardInfo(el);
    },
    stepNext: function () { R.stepShown = null; render(); setTimeout(followNext, 60); },
    draw: function () {
      var q = $('#q'); R.question = q ? q.value.trim() : '';
      if (window.Table3D && Table3D.active() && Table3D.phase() === 'deck') {
        if (R.shuffling) return; R.shuffling = true;
        // the order is decided here, before the animation; the animation only shows it
        var order = T.shuffle(T.random);
        haptic('shuffle');
        Table3D.shuffle(Room.settings(S).shuffle, function () { R.shuffling = false; R.fan = order; R.picked = []; R.lift = -1; render(); });
        return;
      }
      var deck = $('#deck'); if (deck) playShuffle(deck);
      haptic('shuffle');
      setTimeout(function () {
        // the whole deck, truly shuffled; the fan shows it face down and you choose from it
        R.fan = T.shuffle(T.random); R.picked = []; R.lift = -1;
        render(); window.scrollTo(0, 0);
      }, 1100);
    },
    pickForMe: function () {
      var sp = spreadById(R.spreadId), left = [];
      for (var i = 0; i < R.fan.length; i++) if (R.picked.indexOf(i) < 0) left.push(i);
      while (R.picked.length < sp.positions.length) R.picked.push(left.splice(T.int(left.length), 1)[0]);
      finishPick(sp);
    },
    cancelFan: function () { R.fan = null; R.picked = []; render(); },
    reveal: function (el) {
      var i = +el.getAttribute('data-i');
      if (R.revealed[i]) { actions.cardInfo(el); return; }
      R.revealed[i] = true; el.classList.add('up'); flipFeel(R.draw[i].card, R.draw[i].reversed);
      if (R.mode === 'step') R.stepShown = i;
      setTimeout(function () { render(); if (R.mode === 'step') showStep(); }, R.revealed.every(Boolean) ? 750 : 600);
    },
    revealAll: function () {
      if (window.Table3D && Table3D.active()) {
        R.draw.forEach(function (d, i) { if (!R.revealed[i]) setTimeout(function () { flipFeel(d.card, d.reversed); }, i * 140); });
        Table3D.flipAll(140); R.revealed = R.revealed.map(function () { return true; });
        setTimeout(render, R.draw.length * 140 + 800); return;
      }
      document.querySelectorAll('.spread .card').forEach(function (c, i) { if (R.revealed[i]) return; setTimeout(function () { c.classList.add('up'); flipFeel(R.draw[i].card, R.draw[i].reversed); }, i * 120); });
      R.revealed = R.revealed.map(function () { return true; });
      setTimeout(render, R.draw.length * 120 + 750);
    },
    cardInfo: function (el) { var d = R.draw[+el.getAttribute('data-i')]; openCard(d.card, d.reversed, d.position, d.deck); },
    newReading: function () { R.clar = null; R.drawerOpen = false; R.tableKey = null; R.lastPicked = null; R.fan = null; R.real = null; R.isReal = false; R.j = null; R.draw = null; R.question = ''; R.mode = null; R.stepShown = null; render(); },
    realStart: function () { var q = $('#q'); R.question = q ? q.value.trim() : ''; R.real = { picks: [], suit: 'major', rev: false }; render(); window.scrollTo(0, 0); },
    realSuit: function (el) { R.real.suit = el.getAttribute('data-id'); render(); },
    realWay: function (el) { R.real.rev = el.getAttribute('data-id') === 'rev'; render(); },
    realPick: function (el) {
      var sp = spreadById(R.spreadId); if (R.real.picks.length >= sp.positions.length) return;
      R.real.picks.push({ id: el.getAttribute('data-id'), rev: R.real.rev }); R.real.rev = false; haptic('pick');
      if (R.real.picks.length >= sp.positions.length) { render(); setTimeout(function () { finishReal(sp); }, 350); } else render();
    },
    realUndo: function () { R.real.picks.pop(); render(); },
    realCancel: function () { R.real = null; render(); },
    jFeel: function (el) { var J = R.j || (R.j = { tags: [], note: '', back: 0 }), f = el.getAttribute('data-id'); keepNote(); J.feel = J.feel === f ? '' : f; haptic('tick'); render(); },
    sysFeel: function (el) { var f = el.getAttribute('data-id'), n = $('#jnote2'), keep = n ? n.value : ''; SYSFEEL.v = SYSFEEL.v === f ? '' : f; haptic('tick'); render(); n = $('#jnote2'); if (n) n.value = keep; },
    jTag: function (el) { var J = R.j || (R.j = { tags: [], note: '', back: 0 }), t = el.getAttribute('data-id'), k = J.tags.indexOf(t); keepNote(); if (k >= 0) J.tags.splice(k, 1); else J.tags.push(t); haptic('tick'); render(); },
    jBack: function (el) {
      var J = R.j || (R.j = { tags: [], note: '', back: 0 }); keepNote(); J.back = +el.getAttribute('data-id');
      if (J.back) try { if (window.ArcanaRemind) ArcanaRemind.ask(); } catch (e) { }
      render();
    },
    jLater: function (el) {
      var i = +el.getAttribute('data-i'), j = S.journal[i], v = $('#jlater') ? $('#jlater').value.trim() : '';
      if (v) { j.later = v; j.laterAt = Date.now(); } j.backSeen = true; save(); closeSheet(); appToast('Saved'); render();
    },
    saveReading: function () {
      var sp = window.Spreads.filter(function (s) { return s.id === R.spreadId; })[0];
      var J = R.j || { tags: [], back: 0 }, note = $('#jnote') ? $('#jnote').value.trim() : '', t = Date.now();
      var e = { t: t, spread: sp.id, spreadName: sp.name, q: R.question, about: R.topic === 'own' && R.topicOwn ? R.topicOwn : undefined, cards: R.draw.map(function (d) { return d.deck ? { id: d.card.id, rev: d.reversed, deck: d.deck } : { id: d.card.id, rev: d.reversed }; }) };
      if (R.isReal) e.real = true; if (J.feel) e.feel = J.feel; if (J.tags.length) e.tags = J.tags.slice(); if (note) { e.note = note; e.prompt = cardPrompt(R.draw); }
      if (J.back) { e.backAt = lookBackTime(t, J.back); e.backDays = J.back; remindNative(e); }
      S.journal.unshift(e); S.journal = S.journal.slice(0, 500); R.saved = true; R.jBack = J.back; R.j = null; save(); haptic('pick'); render();
    },
    openJournal: function (el) {
      var i = +el.getAttribute('data-i'), j = S.journal[i];
      if (j.backAt && j.backAt <= Date.now() && !j.backSeen) { j.backSeen = true; save(); }
      if (j.sys) {
        var hs = '<h1 class="center">' + esc(j.spreadName) + '</h1><p class="center small muted">' + sysLabel(j.sys) + ' · ' + new Date(j.t).toLocaleString() + '</p>' + (j.q && !privOn() ? '<p class="center"><i>“' + esc(j.q) + '”</i></p>' : '');
        if (j.sys === 'runes') hs += j.runes.filter(function (r) { return r.face !== false; }).map(function (r) { var t = runeText(r.i); return '<div class="panel row"><img class="rune-stone mini" src="' + Runes.stone(runeSet().id, r.i, true) + '" alt="" style="' + (r.merk ? 'transform:rotate(180deg)' : '') + '"><div class="grow"><div class="small muted">' + esc(r.pos || '') + '</div><b>' + esc(t.name) + (r.merk ? ' (merkstave)' : '') + '</b><div class="small">' + esc(r.merk ? t.merk : t.up) + '</div></div></div>'; }).join('');
        else if (j.sys === 'crystals') hs += j.stones.map(function (x) { var c = Crystals.byId(x.id); return c ? '<div class="panel row">' + crysImg(x.id, 'mini') + '<div class="grow"><div class="small muted">' + esc(x.pos || '') + '</div><b>' + esc(c.name) + '</b><div class="small">' + esc(crysTrad(c)) + '</div></div></div>' : ''; }).join('');
        else hs += (j.len.length > 9 ? (function () { var qi = j.len.indexOf(j.me || 29), nr = lenNear(qi);
          return '<div class="len-stage gt" style="padding:8px 2px"><div class="len-grid" style="--cols:9">' + j.len.map(function (n, k) { return '<span class="len-at' + (k === qi ? ' focus' : '') + (nr.indexOf(k) >= 0 ? ' near' : '') + '">' + Lenormand.card(lenCard(n), lenStyle()) + '</span>'; }).join('') + '</div></div>' +
            (qi >= 0 ? '<div class="panel small"><b>' + esc(lenCard(j.len[qi]).name) + '</b> landed in the house of the ' + esc(lenCard(qi + 1).name) + '. Around it: ' + nr.map(function (k) { return esc(lenCard(j.len[k]).name); }).join(', ') + '.</div>' : ''); })() : j.len.map(function (n) { var c = lenCard(n); return '<div class="panel row"><span class="len-thumb">' + Lenormand.card(c, lenStyle()) + '</span><div class="grow"><b>' + c.n + ' · ' + esc(c.name) + '</b><div class="small">' + esc(lenText(c)) + '</div></div></div>'; }).join(''));
        if (j.feel && !privOn()) hs += '<p class="center small accent">You felt: ' + esc(j.feel.toLowerCase()) + '</p>';
        if (j.note && privOn()) hs += '<div class="panel small muted center">Your note is hidden right now.</div>'; else if (j.note) hs += '<div class="panel"><p>' + esc(j.note) + '</p></div>';
        hs += '<div class="btns"><button class="btn" data-act="closeSheet">Close</button></div>';
        openSheet(hs); return;
      }
      var sp = window.Spreads.filter(function (s) { return s.id === j.spread; })[0];
      var h = '<h1 class="center">' + esc(j.spreadName) + '</h1><p class="center small muted">' + new Date(j.t).toLocaleString() + '</p>' + (j.q && !privOn() ? '<p class="center"><i>“' + esc(j.q) + '”</i></p>' : '');
      h += j.cards.map(function (c, k) {
        var card = window.TarotData.byId(c.id), pos = sp ? sp.positions[k] : null;
        return '<div class="panel row"><div style="width:56px;flex:none">' + TH.cardHTML(card, { theme: themeOf(c), faceUp: true, reversed: c.rev }) + '</div><div class="grow"><div class="small muted">' + esc(pos ? pos.label : '') + (c.deck && themeById(c.deck) ? ' · ' + esc(themeById(c.deck).name) : '') + '</div><b>' + esc(card.name) + (c.rev ? ' (rev)' : '') + '</b><div class="small">' + esc(c.rev ? card.reversed : card.upright) + '</div></div></div>';
      }).join('');
      if (j.real || (j.tags && j.tags.length)) h += '<div class="chips center-chips">' + (j.real ? '<span class="chip on">✋︎ Own deck</span>' : '') + (j.tags || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>';
      if (j.feel && !privOn()) h += '<p class="center small accent">You felt: ' + esc(j.feel.toLowerCase()) + '</p>';
      if (j.note && privOn()) h += '<div class="panel small muted center">Your note is hidden right now.</div>';
      else if (j.note) h += '<div class="panel">' + (j.prompt ? '<div class="small accent">' + esc(j.prompt) + '</div>' : '') + '<p>' + esc(j.note) + '</p></div>';
      if (j.later && !privOn()) h += '<div class="panel gilt"><div class="small accent">Looking back · ' + new Date(j.laterAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + '</div><p>' + esc(j.later) + '</p></div>';
      else if (j.backAt && j.backAt <= Date.now()) h += '<div class="panel gilt"><label for="jlater" class="small accent">' + Math.max(1, Math.round((Date.now() - j.t) / DAY)) + ' days on: how did it turn out?</label><textarea id="jlater" rows="3" placeholder="What happened, and did the cards fit?"></textarea><button class="btn block" data-act="jLater" data-i="' + i + '">Save the look back</button></div>';
      else if (j.backAt) h += '<p class="center small muted">Comes back ' + new Date(j.backAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + '</p>';
      h += '<div class="btns"><button class="btn ghost" data-act="deleteJournal" data-i="' + i + '">Delete</button><button class="btn" data-act="closeSheet">Close</button></div>';
      openSheet(h);
    },
    deleteJournal: function (el) { S.journal.splice(+el.getAttribute('data-i'), 1); save(); closeSheet(); render(); jrRefresh(); },
    starsTab: function (el) { S.starsTab = el.getAttribute('data-id'); save(); render(); },
    pickSign: function (el) { S.horoSign = +el.getAttribute('data-i'); save(); render(); },
    signInfo: function (el) {
      var s = AT.signs[signIdx(el.getAttribute('data-n'))];
      openSheet(TH.symbolCardHTML({ big: s.glyph, bigSize: 44, bottom: s.name, artKey: 'sign-' + s.name.toLowerCase(), cls: 'hero' }).replace('class="card', 'style="width:40%;margin:0 auto 12px" class="card') +
        '<h1 class="center">' + s.name + '</h1><p class="center small muted">' + s.dates + ' · ' + s.element + ' · ' + s.modality + ' · ' + s.ruler + '</p><p class="center accent small">' + s.keywords + '</p><div class="panel"><p>' + esc(s.about) + '</p></div>');
    },
    bodyInfo: function (el) {
      var n = el.getAttribute('data-n'), b = AT.bodies[n];
      openSheet('<h1 class="center" style="font-size:40px">' + AstroIcon(b.glyph, 'big') + '</h1><h1 class="center">' + n + '</h1><div class="panel"><p>' + n + ' rules ' + b.rules + '.</p>' + (AT.retro[n] ? '<p class="small muted">When retrograde: ' + esc(AT.retro[n].replace(/^[^.]*\.\s*/, '')) + '</p>' : '') + '</div>');
    },
    numInfo: function (el) {
      var k = el.getAttribute('data-k'), p = S.profile;
      var n = { lifePath: N.lifePath, birthday: N.birthday }[k] ? N[k](p.birthDate) : N[k](p.name);
      var L = NT.labels[k], M = NT.numbers[n];
      openSheet('<div style="width:40%;margin:0 auto 12px">' + TH.symbolCardHTML({ top: L.name, big: String(n), bigSize: 46, bottom: M.title, artKey: 'num-' + n }) + '</div>' +
        '<h1 class="center">' + L.name + ' ' + n + '</h1><p class="center small muted">From ' + L.from + '</p><p class="center accent small">' + M.keywords + '</p>' +
        '<div class="panel"><p><b>' + M.title + '.</b> ' + esc(M.about) + '</p><p class="small muted">' + esc(L.what) + '</p></div>');
    },
    guide: function () { var k = guideKey(); S.seenGuides = S.seenGuides || {}; S.seenGuides[k] = true; save(); openSheet(guideHTML(k)); render(); },
    dismissHint: function () { S.seenGuides = S.seenGuides || {}; S.seenGuides[guideKey()] = true; save(); render(); },
    elementInfo: function (el) {
      var e = window.Elements && Elements.byId(el.getAttribute('data-id')); if (!e) return;
      openSheet(TH.elementCardHTML(e) +
        '<h1 class="center">' + esc(e.name) + '</h1><p class="center small muted">' + esc(e.suit) + ' · ' + esc(e.signs) + ' · ' + esc(e.quality) + '</p>' +
        '<p class="center accent small">' + esc(e.keywords) + '</p>' +
        '<div class="panel"><p><b>Its gift:</b> ' + esc(e.gift) + '</p><p><b>Too much of it:</b> ' + esc(e.shadow) + '</p><p class="small muted"><b>For today:</b> ' + esc(e.today) + '</p></div>');
    },
    system: function (el) { S.system = el.getAttribute('data-id'); save(); render(); },
    vedicTab: function (el) { S.vedicTab = el.getAttribute('data-id'); save(); render(); },
    pickRashi: function (el) { S.rashiSel = +el.getAttribute('data-i'); save(); render(); },
    numSystem: function (el) { S.numSystem = el.getAttribute('data-id'); save(); render(); },
    grahaInfo: function (el) {
      var n = el.getAttribute('data-n'), g = VT.grahas[n];
      openSheet('<h1 class="center" style="font-size:40px">' + grahaGlyph(n) + '</h1><h1 class="center">' + g.sk + '</h1><p class="center small muted">' + n + '</p><div class="panel"><p>' + g.sk + ' signifies ' + g.rules + '.</p><p class="small muted">Mahadasha length: ' + V.DASHA_YEARS[n] + ' years</p></div>');
    },
    nakInfo: function (el) {
      var i = +el.getAttribute('data-i'), nk = VT.nakshatras[i], lord = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'][i % 9];
      var from = i * 360 / 27, sgn = Math.floor(from / 30), within = from - sgn * 30, dg = Math.floor(within + 1e-9), mn = Math.round((within - dg) * 60);
      openSheet('<div style="width:40%;margin:0 auto 12px">' + TH.symbolCardHTML({ top: 'Nakshatra', big: String(i + 1), bigSize: 44, bottom: nk[0], artKey: 'nak-' + (i + 1) }) + '</div>' +
        '<h1 class="center">' + nk[0] + '</h1><p class="center small muted">Deity: ' + nk[1] + ' · Symbol: ' + nk[2] + ' · Lord: ' + VT.grahas[lord].sk + '</p>' +
        '<div class="panel"><p class="accent">' + esc(nk[3]) + '</p><p class="small muted">Starts at ' + dg + '°' + pad(mn) + '′ ' + VT.rashis[sgn].name + ' and spans 13°20′ in 4 padas.</p></div>');
    },
    vnumInfo: function (el) {
      var n = +el.getAttribute('data-n'), M = NT.numbers[n], pl = VT.numerologyPlanets[n];
      openSheet('<div style="width:40%;margin:0 auto 12px">' + TH.symbolCardHTML({ top: el.getAttribute('data-l'), big: String(n), bigSize: 46, bottom: VT.grahas[pl].sk, artKey: 'num-' + n }) + '</div>' +
        '<h1 class="center">' + esc(el.getAttribute('data-l')) + ' ' + n + '</h1><p class="center small muted">Ruled by ' + VT.grahas[pl].sk + ' (' + pl + ')</p><p class="center accent small">' + M.keywords + '</p>' +
        '<div class="panel"><p><b>' + M.title + '.</b> ' + esc(M.about) + '</p><p class="small muted">' + VT.grahas[pl].sk + ' signifies ' + VT.grahas[pl].rules + '.</p></div>');
    },
    libDecks: function () { S.libShelf = 'cards'; go('library'); },
    openDeck: function (el) { S.openDeck = el.getAttribute('data-id'); S.deckSuit = 'major'; S.slideI = 0; go('deck'); },
    openLen: function (el) { S.openLen = el.getAttribute('data-id'); S.slideI = 0; go('lendeck'); },
    deckView: function (el) { S.deckView = el.getAttribute('data-id'); save(); render(); },
    slideGo: function (el) { var i = (S.slideI || 0) + (+el.getAttribute('data-d')); if (i < 0 || i >= SLIDE_N) return; S.slideI = i; haptic && haptic('pick'); render(); },
    deckSuit: function (el) { S.deckSuit = el.getAttribute('data-id'); save(); render(); },
    mixToggle: function () { S.mix = !S.mix; save(); haptic('pick'); appToast(S.mix ? 'Mixed deck on: each card comes from a different deck' : 'Mixed deck off'); render(); },
    mixPick: function () {
      var cur = mixPool();
      openSheet('<h2 class="center">Decks in the mix</h2><p class="small muted center">Tap to add or take out. The shuffle and fan keep your current deck\u2019s back.</p><div class="mix-grid">' +
        mixChoices().map(function (t) { var on = cur.indexOf(t.id) > -1; return '<button class="mix-pick' + (on ? ' on' : '') + '" data-act="mixFlip" data-id="' + t.id + '" aria-pressed="' + on + '"><div>' + TH.cardHTML(window.TarotData.byId('major-17'), { theme: t, faceUp: true }) + '</div><span class="small">' + esc(t.name) + '</span></button>'; }).join('') +
        '</div><div class="btns"><button class="btn" data-act="closeSheet">Done</button></div>');
    },
    mixFlip: function (el) {
      var id = el.getAttribute('data-id'), cur = mixPool().slice(), i = cur.indexOf(id);
      if (i > -1) { if (cur.length === 1) { appToast('Keep at least one deck in the mix'); return; } cur.splice(i, 1); } else cur.push(id);
      S.mixDecks = cur; save(); haptic('pick'); el.classList.toggle('on', i < 0); el.setAttribute('aria-pressed', String(i < 0));
    },
    deckCard: function (el) { openCard(window.TarotData.byId(el.getAttribute('data-id')), false, null, el.getAttribute('data-deck')); },
    theme: function (el) { S.theme = el.getAttribute('data-id'); save(); TH.apply(S.theme); warmBack(); haptic('flip'); render(); },
    pickBack: function (el) { S.back = el.getAttribute('data-id') || ''; TH.backId = S.back || null; save(); haptic('flip'); render(); }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var fn = actions[el.getAttribute('data-act')]; if (fn) fn(el, e);
  });
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d || !d.classList || !d.classList.contains('set-group')) return;
    S.setOpen = S.setOpen || {}; S.setOpen[d.getAttribute('data-key')] = d.open; save();
  }, true);
  /* ---------- themed dropdowns ----------
     Android draws a <select>'s list in its own grey dialog, which no app can style. So each select is hidden
     (it still holds the value, fires change and works with assistive tech) and a themed button stands in for it,
     opening the app's own sheet with the options. */
  function selLabel(sel) {
    var l = sel.id ? document.querySelector('label[for="' + sel.id + '"]') : null;
    return (l && l.textContent) || sel.getAttribute('aria-label') || (sel.previousElementSibling && /LABEL|DIV/.test(sel.previousElementSibling.nodeName) ? sel.previousElementSibling.textContent : '') || 'Choose';
  }
  function selText(sel) { var o = sel.options[sel.selectedIndex]; return o ? o.textContent : ''; }
  function enhanceSelects(root) {
    var list = root.nodeName === 'SELECT' ? [root] : root.querySelectorAll ? root.querySelectorAll('select') : [];
    Array.prototype.forEach.call(list, function (sel) {
      if (sel.dataset.enh) return; sel.dataset.enh = '1';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sel-btn';
      b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-label', selLabel(sel).trim() + ': ' + selText(sel));
      b.innerHTML = '<span class="sel-v"></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      b.firstChild.textContent = selText(sel);
      b._sel = sel; sel._btn = b; sel.classList.add('sel-hidden'); sel.setAttribute('tabindex', '-1'); sel.setAttribute('aria-hidden', 'true');
      sel.parentNode.insertBefore(b, sel.nextSibling);
    });
  }
  var SEL_OPEN = null;
  function openSelect(sel) {
    SEL_OPEN = sel;
    var h = '<h1 class="center">' + esc(selLabel(sel).trim()) + '</h1><div class="panel reading-list sel-list" role="listbox">';
    Array.prototype.forEach.call(sel.options, function (o, i) {
      var on = i === sel.selectedIndex;
      h += '<button class="item sel-opt' + (on ? ' on' : '') + '" role="option" aria-selected="' + on + '" data-act="selPick" data-i="' + i + '"' + (o.disabled ? ' disabled' : '') + '><span class="grow">' + esc(o.textContent) + '</span>' + (on ? '<span class="sel-check" aria-hidden="true">✓</span>' : '') + '</button>';
    });
    openSheet(h + '</div>');
    var cur = $('.sheet .sel-opt.on'); if (cur) cur.scrollIntoView({ block: 'center' });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sel-btn'); if (!b || !b._sel) return;
    e.preventDefault(); e.stopPropagation(); haptic('tick'); openSelect(b._sel);
  }, true);
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'bookNote') BV.note = e.target.value; });
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'merchSearch') { SHOPV.mQ = e.target.value; var g = $('#merchGrid'); if (g) g.innerHTML = merchGridHTML(); } });
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'jrSearch') { JV.q = e.target.value; var l = $('#jrList'); if (l) l.innerHTML = jrListHTML(); } });
  // numerology tools answer as you type, without redrawing the page (so the keyboard stays up)
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t) return;
    if (t.id === 'angelIn') { S.angelQ = t.value.replace(/[^0-9]/g, '').slice(0, 8); var o = $('#angelOut'); if (o) o.innerHTML = angelResultHTML(S.angelQ); save(); }
    else if (t.id === 'nameIn') { S.nameQ = t.value.slice(0, 60); var n = $('#nameOut'); if (n) n.innerHTML = nameResultHTML(S.nameQ); save(); }
  });
  document.addEventListener('change', function (e) {
    var sel = e.target; if (sel && sel._btn) { sel._btn.firstChild.textContent = selText(sel); }
  }, true);
  // give the little › and ‹ arrows in text a proper gap from their words, everywhere they appear
  function spaceChevrons(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode; if (!p || /^(OPTION|SELECT|TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName) || p.classList.contains('chev-i')) return NodeFilter.FILTER_REJECT;
      return /[\u203A\u2039]/.test(n.nodeValue) && n.nodeValue.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
    var list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(function (n) {
      var parts = n.nodeValue.split(/(\s*[\u203A\u2039]\s*)/); if (parts.length < 2) return;
      var f = document.createDocumentFragment();
      parts.forEach(function (t) {
        if (!t) return;
        if (/^\s*[\u203A\u2039]\s*$/.test(t)) { var sp = document.createElement('span'); sp.className = 'chev-i' + (t.indexOf('\u2039') >= 0 ? ' l' : ''); sp.textContent = t.trim(); sp.setAttribute('aria-hidden', 'true'); f.appendChild(sp); }
        else f.appendChild(document.createTextNode(t));
      });
      n.parentNode.replaceChild(f, n);
    });
  }
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { spaceChevrons(n); enhanceSelects(n); } }); }); }).observe(document.documentElement, { childList: true, subtree: true });
  // a thin reading-progress line at the top of a book chapter
  document.addEventListener('scroll', function (e) {
    var st = e.target; if (!st || st.id !== 'stage') return;
    var bar = st.querySelector('.rd-progress i'); if (!bar) return;
    var max = st.scrollHeight - st.clientHeight; bar.style.width = (max > 0 ? Math.min(100, st.scrollTop / max * 100) : 0) + '%';
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'topicOwnIn') { e.preventDefault(); actions.topicOwnSave(); } });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'atmVol' || e.target.id === 'atmMVol') { var v = +e.target.value; (e.target.id === 'atmVol' ? Atmosphere.setVol : Atmosphere.setMusicVol)(v / 100); e.target.style.setProperty('--pc', v + '%'); var n = document.getElementById(e.target.id + 'N'); if (n) n.textContent = v + '%'; return; }
    if (e.target.id === 'atmQ') { ATMV.q = e.target.value; ATMV.open = null; var L = document.getElementById('atmLib'); if (L) L.innerHTML = atmLibHTML(); return; }
    if (e.target.id === 'dreamQ') { var r = $('#dreamRes'); if (r) r.innerHTML = dreamResults(e.target.value); }
  });
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d.classList || !d.classList.contains('merch-suit')) return;
    (SHOPV.mOpen || (SHOPV.mOpen = {}))[d.getAttribute('data-suit')] = d.open;
  }, true);
  document.addEventListener('change', function (e) {
    if (e.target.id === 'sysSel') { S.sys = e.target.value; save(); render(); window.scrollTo(0, 0); return; }
    if (e.target.id === 'saSel') { var f = document.createElement('i'); f.setAttribute('data-id', e.target.value); actions.spreadAboutGo(f); return; }
    if (e.target.id === 'topicSel' && e.target.value === 'edit') { actions.topicOwn(); return; }
    if (e.target.id === 'topicSel' && e.target.value === 'own') { R.topic = 'own'; render(); return; }
    if (e.target.id === 'topicSel') { var tp = topicById(e.target.value); if (tp) { var fake = document.createElement('i'); fake.setAttribute('data-id', tp.id); actions.topicPick(fake); } else { R.topic = null; render(); } return; }
    if (e.target.id === 'merchDeckSel') { SHOPV.mDeck = e.target.value; render(); return; }
    if (e.target.id === 'merchArcSel') { SHOPV.mArc = e.target.value; render(); return; }
    if (e.target.id === 'merchTypeSel') { SHOPV.mType = e.target.value; render(); return; }
    if (e.target.id === 'merchKindSel') { SHOPV.mKind = e.target.value; render(); return; }
    if (e.target.id === 'runeSpreadSel') { S.runeSpread = e.target.value; save(); render(); return; }
    if (e.target.id === 'crysSpreadSel') { S.crysSpread = e.target.value; save(); render(); return; }
    if (e.target.id === 'lenSpreadSel') { S.lenSpread = e.target.value; save(); render(); return; }
    if (e.target.id === 'physDeckSel') { SHOPV.pDeck = e.target.value; render(); return; }
    if (e.target.id === 'physSuitSel') { SHOPV.pSuit = e.target.value; render(); return; }
    if (e.target.id === 'deckSuitSel') { S.deckSuit = e.target.value; S.slideI = 0; save(); render(); return; }
    var f = e.target.getAttribute && e.target.getAttribute('data-field'); if (!f) return;
    S.profile[f] = e.target.value;
    if (f === 'city' && e.target.value && e.target.value !== 'custom') {
      var c = window.Cities.list.filter(function (x) { return x.name === e.target.value; })[0];
      S.profile.lat = c.lat; S.profile.lon = c.lon;
    }
    var city = window.Cities.list.filter(function (x) { return x.name === S.profile.city; })[0];
    if ((f === 'city' || f === 'birthDate') && city && hasBirth()) S.profile.utcOffset = window.Cities.offsetFor(city, S.profile.birthDate);
    S.horoSign = null; save();
    if (f === 'city' || f === 'birthDate') render();
  });

  // Android back button support (called from MainActivity)
  // a short message at the bottom of the screen
  window.appToast = function (msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 2600);
  };
  window.appBack = function () {
    if (sheetOpen) { closeSheet(); return true; }
    if (LIVE.guest && S.tab === 'room') { liveLeave(); return true; }
    if ($('#stage')) { if (!popStage()) closeStage(); return true; }
    if ((S.tab === 'merch' || (S.tab === 'shop' && !window.ARCHIVE)) && SHOPV.deck) { actions.shopBack(); return true; }
    if ((S.tab === 'merch' || (S.tab === 'shop' && !window.ARCHIVE)) && SHOPV.view) { actions.shopHome(); return true; }
    if (document.body.classList.contains('clean')) { document.body.classList.remove('clean'); render(); return true; }
    if (S.tab === 'tarot' && (R.draw || R.fan)) { R.draw = null; R.fan = null; render(); return true; }
    if (S.tab === 'deck') { go('library'); return true; }
    if (TABH.length) { var t = TABH.pop(); TAB_BACK = true; go(t); TAB_BACK = false; return true; }
    if (SUB[S.tab]) { go(SUB[S.tab]); return true; }
    if (S.tab === 'settings') { go(S.setFrom || S.lastSec || 'today'); return true; }
    if (S.tab === 'me') { go(S.lastSec || 'today'); return true; }
    if (S.tab !== 'today') { go('today'); return true; }
    return false;
  };
  // On the website the phone's back button is the browser's: keep one spare history entry, and when back is
  // pressed do what the app's back does (close a sheet, go up a screen). Only on Today with nothing open does
  // back leave the site.
  if (window.ARCHIVE && window.history && history.pushState) {
    try { history.replaceState({ alt: 'base' }, ''); history.pushState({ alt: 'guard' }, ''); } catch (e) {}
    window.addEventListener('popstate', function () {
      if (window.appBack()) { try { history.pushState({ alt: 'guard' }, ''); } catch (e) {} }
      else history.back();
    });
  }

  // faint celestial linework behind everything (rings, zodiac ticks, a few constellations), in the theme's accent
  (function () {
    var s = '<svg viewBox="-200 -200 400 400" fill="none" stroke="var(--accent)" stroke-width=".6">';
    [190, 172, 120, 64].forEach(function (r, i) { s += '<circle r="' + r + '"' + (i === 2 ? ' stroke-dasharray="2 4"' : '') + '/>'; });
    for (var i = 0; i < 72; i++) { var a = i * 5 * Math.PI / 180, r1 = i % 6 ? 184 : 172; s += '<line x1="' + (r1 * Math.cos(a)).toFixed(1) + '" y1="' + (r1 * Math.sin(a)).toFixed(1) + '" x2="' + (190 * Math.cos(a)).toFixed(1) + '" y2="' + (190 * Math.sin(a)).toFixed(1) + '"/>'; }
    for (var k = 0; k < 12; k++) { var b = k * 30 * Math.PI / 180; s += '<line x1="' + (64 * Math.cos(b)).toFixed(1) + '" y1="' + (64 * Math.sin(b)).toFixed(1) + '" x2="' + (172 * Math.cos(b)).toFixed(1) + '" y2="' + (172 * Math.sin(b)).toFixed(1) + '" stroke-width=".3"/>'; }
    [[[-150, -60], [-120, -80], [-95, -70], [-80, -95]], [[90, 110], [120, 95], [140, 120], [118, 140]], [[20, -150], [45, -130], [70, -140]]].forEach(function (c) {
      s += '<polyline points="' + c.map(function (p) { return p.join(','); }).join(' ') + '" stroke-width=".5"/>' + c.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="var(--accent)" stroke="none"/>'; }).join('');
    });
    var d = document.createElement('div'); d.id = 'celestial'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = s + '</svg>';
    document.body.insertBefore(d, document.body.firstChild);
  })();

  TH.loadAll().then(function () { TH.backId = S.back || null; if (!screens[S.tab]) S.tab = 'today'; TH.apply(S.theme); warmBack(); widgetFlipSync();
    var liveRoom = window.ARCHIVE && (location.search.match(/[?&]room=([\w-]+)/) || [])[1];
    if (!window.ARCHIVE && (S.tab === 'shop' || S.tab === 'merch')) S.tab = 'today';
    var qs = window.ARCHIVE && location.search.match(/[?&]shop=(\w+)/);
    if (qs) {
      var qv = function (k) { var m = location.search.match(new RegExp('[?&]' + k + '=([\\w-]+)')); return m ? m[1] : null; };
      S.tab = 'merch'; SHOPV.view = null;
      if (qs[1] === 'card' && qv('deck') && qv('card')) { SHOPV.view = 'merch'; SHOPV.deck = qv('deck'); SHOPV.card = qv('card'); }
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
    }
    if (liveRoom) liveJoin(liveRoom, location.hash.slice(1)); else if (S.tab === 'room') S.tab = 'today';
    render();
    if (!S.disclaimerOk) setTimeout(function () { openSheet('<h1 class="center">Welcome to ' + esc(APP_NAME) + '</h1>' + disclaimerHTML() + '<div class="btns"><button class="btn" data-act="ackDisclaimer">I understand</button></div>'); }, 400);
    // time capsules still to come (after a restore, or a reinstall) get their reminder back
    (S.journal || []).forEach(function (j) { if (j.backAt && j.backAt > Date.now()) remindNative(j); });
  });
})();
