/* Numerology, tarot drawing and daily horoscope logic. No UI in here. */
(function (global) {
  'use strict';

  /* ---------- Numerology (Pythagorean) ---------- */
  function digitSum(n) { var s = 0; String(n).split('').forEach(function (c) { s += +c; }); return s; }
  function reduce(n, keepMaster) {
    while (n > 9 && !(keepMaster && (n === 11 || n === 22 || n === 33))) n = digitSum(n);
    return n;
  }
  function letterValue(ch) { var c = ch.toUpperCase().charCodeAt(0); return (c >= 65 && c <= 90) ? ((c - 65) % 9) + 1 : 0; }
  function cleanName(name) {
    // strip accents so é counts as e, etc.
    return (name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
  }
  var VOWELS = 'AEIOU';
  function nameNumber(name, filter) {
    // reduce each part of the name separately, then combine (traditional method)
    var parts = cleanName(name).split(/\s+/).filter(Boolean);
    var total = 0;
    parts.forEach(function (p) {
      var s = 0;
      p.split('').forEach(function (ch) { if (/[A-Z]/.test(ch) && filter(ch)) s += letterValue(ch); });
      total += reduce(s, true);
    });
    return reduce(total, true);
  }
  // every value met on the way down to a single digit (to spot karmic debt numbers like 13 → 4)
  function chain(n) { var out = [n]; while (n > 9) { n = digitSum(n); out.push(n); } return out; }
  var DEBT = [13, 14, 16, 19];
  function debtIn(list) { var f = []; list.forEach(function (v) { if (DEBT.indexOf(v) > -1 && f.indexOf(v) < 0) f.push(v); }); return f; }
  function nameParts(name, filter) {
    return cleanName(name).split(/\s+/).filter(Boolean).map(function (p) { var s = 0; p.split('').forEach(function (ch) { if (/[A-Z]/.test(ch) && filter(ch)) s += letterValue(ch); }); return s; });
  }
  var Numerology = {
    reduce: reduce,
    letterValue: letterValue,
    lifePath: function (ymd) {
      var p = ymd.split('-').map(Number);
      return reduce(reduce(p[1], true) + reduce(p[2], true) + reduce(digitSum(p[0]), true), true);
    },
    expression: function (name) { return nameNumber(name, function () { return true; }); },
    soulUrge: function (name) { return nameNumber(name, function (c) { return VOWELS.indexOf(c) >= 0; }); },
    personality: function (name) { return nameNumber(name, function (c) { return VOWELS.indexOf(c) < 0; }); },
    birthday: function (ymd) { return reduce(Number(ymd.split('-')[2]), true); },
    personalYear: function (ymd, today) {
      var p = ymd.split('-').map(Number);
      return reduce(p[1] + p[2] + digitSum(today.getFullYear()), false);
    },
    personalMonth: function (ymd, today) { return reduce(Numerology.personalYear(ymd, today) + today.getMonth() + 1, false); },
    personalDay: function (ymd, today) { return reduce(Numerology.personalMonth(ymd, today) + today.getDate(), false); },
    universalDay: function (today) { return reduce(digitSum(today.getFullYear()) + today.getMonth() + 1 + today.getDate(), false); },
    // letter-by-letter breakdown for the "show your work" view
    maturity: function (ymd, name) { return reduce(Numerology.lifePath(ymd) + Numerology.expression(name), true); },
    // four life stages: each pinnacle (the theme) with its challenge (the lesson), and the ages it covers
    pinnacles: function (ymd) {
      var p = ymd.split('-').map(Number), m = reduce(p[1], false), d = reduce(p[2], false), y = reduce(digitSum(p[0]), false);
      var lp = reduce(Numerology.lifePath(ymd), false), end1 = 36 - lp;
      var P = [reduce(m + d, true), reduce(d + y, true)]; P.push(reduce(P[0] + P[1], true)); P.push(reduce(m + y, true));
      var c1 = Math.abs(m - d), c2 = Math.abs(d - y), C = [c1, c2, Math.abs(c1 - c2), Math.abs(m - y)];
      var ages = [[0, end1], [end1 + 1, end1 + 9], [end1 + 10, end1 + 18], [end1 + 19, null]];
      return P.map(function (n, i) { return { n: n, challenge: C[i], from: ages[i][0], to: ages[i][1], fromYear: p[0] + ages[i][0], toYear: ages[i][1] == null ? null : p[0] + ages[i][1] }; });
    },
    // karmic debt numbers (13, 14, 16, 19) met on the way to a core number
    karmicDebt: function (ymd, name) {
      var p = ymd.split('-').map(Number), found = {};
      var lpSum = reduce(p[1], true) + reduce(p[2], true) + reduce(digitSum(p[0]), true);
      found.lifePath = debtIn(chain(lpSum));
      found.birthday = debtIn([p[2]]);
      [['expression', function () { return true; }], ['soulUrge', function (c) { return VOWELS.indexOf(c) >= 0; }], ['personality', function (c) { return VOWELS.indexOf(c) < 0; }]].forEach(function (x) {
        var parts = nameParts(name, x[1]), all = [];
        parts.forEach(function (s) { all = all.concat(chain(s)); });
        all = all.concat(chain(parts.reduce(function (a, s) { return a + reduce(s, true); }, 0)));
        found[x[0]] = debtIn(all);
      });
      return found;
    },
    // numbers 1 to 9 that never appear among the letters of the name
    karmicLessons: function (name) {
      var seen = {}; cleanName(name).split('').forEach(function (c) { if (/[A-Z]/.test(c)) seen[letterValue(c)] = 1; });
      var out = []; for (var i = 1; i <= 9; i++) if (!seen[i]) out.push(i); return out;
    },
    breakdown: function (name) {
      return cleanName(name).split('').filter(function (c) { return /[A-Z]/.test(c); })
        .map(function (c) { return { letter: c, value: letterValue(c), vowel: VOWELS.indexOf(c) >= 0 }; });
    }
  };

  /* ---------- Random sources ---------- */
  function secureRandom() {
    if (global.crypto && global.crypto.getRandomValues) {
      var a = new Uint32Array(1); global.crypto.getRandomValues(a); return a[0] / 4294967296;
    }
    return Math.random();
  }
  // a whole number from 0 to n-1, every value exactly equally likely: draws that would favour
  // the low numbers are thrown away and drawn again (rejection sampling)
  function secureInt(n) {
    if (!(global.crypto && global.crypto.getRandomValues)) return Math.floor(Math.random() * n);
    var lim = 4294967296 - (4294967296 % n), a = new Uint32Array(1);
    do { global.crypto.getRandomValues(a); } while (a[0] >= lim);
    return a[0] % n;
  }
  function seeded(seedStr) {
    var h = 1779033703 ^ seedStr.length;
    for (var i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    var s = h >>> 0;
    return function () { // mulberry32
      s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Tarot ---------- */
  var Tarot = {
    shuffle: function (rng) {
      var deck = global.TarotData.DECK.slice();
      var exact = !rng || rng === secureRandom || rng === Tarot.random;
      for (var i = deck.length - 1; i > 0; i--) { var j = exact ? secureInt(i + 1) : Math.floor(rng() * (i + 1)); var t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
      return deck;
    },
    random: function () { return secureRandom(); },
    int: secureInt,
    draw: function (spread, opts) {
      opts = opts || {};
      var rng = opts.seed ? seeded(opts.seed) : secureRandom;
      var deck = Tarot.shuffle(rng);
      return spread.positions.map(function (pos, i) {
        return { position: pos, card: deck[i], reversed: opts.reversals !== false && rng() < 0.5 };
      });
    },
    // Same card all day for the same person, so it's consistent if you open the app twice or film it
    dailyCard: function (dateKey, person, reversals) {
      var daily = global.Spreads.filter(function (s) { return s.id === 'daily'; })[0];
      return Tarot.draw(daily, { seed: 'daily|' + dateKey + '|' + (person || 'anon'), reversals: reversals })[0];
    }
  };

  /* ---------- Daily horoscope from the real sky ---------- */
  var Horoscope = {
    forSign: function (signIndex, date) {
      var T = global.AstroText, A = global.Astro;
      var sky = A.positions(date), phase = A.moonPhase(date);
      function body(n) { return sky.filter(function (b) { return b.name === n; })[0]; }
      function house(b) { return ((b.signIndex - signIndex + 12) % 12); }
      var moon = body('Moon'), sun = body('Sun'), venus = body('Venus'), mars = body('Mars'), mercury = body('Mercury');
      var mh = house(moon);
      return {
        sign: T.signs[signIndex],
        today: T.houses[mh].moon,
        todayTopic: T.houses[mh].topic,
        moonSign: moon.sign,
        mood: T.moonSign[moon.sign],
        month: T.houses[house(sun)].month,
        love: T.venus[house(venus)] + ' (Venus in ' + venus.sign + ')',
        drive: T.mars[house(mars)] + ' (Mars in ' + mars.sign + ')',
        mind: 'Mercury in ' + mercury.sign + ' is associated with your ' + T.houses[house(mercury)].topic + '.',
        phase: phase,
        phaseText: T.phases[phase.name],
        retro: sky.filter(function (b) { return b.retrograde && T.retro[b.name]; }).map(function (b) { return T.retro[b.name]; })
      };
    }
  };

  /* ---------- Vedic daily (gochar from the Moon sign / rashi) ---------- */
  Horoscope.vedicForRashi = function (r, date) {
    var VT = global.VedicText, AT = global.AstroText, V = global.Vedic;
    var g = V.positions(date);
    function by(n) { return g.filter(function (x) { return x.name === n; })[0]; }
    function house(n) { return ((by(n).signIndex - r + 12) % 12) + 1; }
    function good(n) { return VT.gocharGood[n].indexOf(house(n)) >= 0; }
    var mh = house('Moon'), sh = house('Saturn'), jh = house('Jupiter'), suh = house('Sun');
    var saturn = null;
    if (sh === 12) saturn = 'Sade Sati, rising phase. Saturn is in the 12th house from your Moon. Traditionally, this is a time for slowing down, reducing expenses and building patience.';
    else if (sh === 1) saturn = 'Sade Sati, peak phase. Saturn is in your Moon sign. Traditionally, this is considered a heavy but important period that calls for discipline and steadiness.';
    else if (sh === 2) saturn = 'Sade Sati, setting phase. Saturn is in the 2nd house from your Moon. Traditionally, care with money and speech is advised while the pressure decreases.';
    else if (sh === 8) saturn = 'Ashtama Shani. Saturn is in the 8th house from your Moon. Traditionally, this period calls for caution with risks and attention to health.';
    else if (sh === 4) saturn = 'Ardhashtama Shani. Saturn is in the 4th house from your Moon. Traditionally, home life and peace of mind need extra care.';
    else if (good('Saturn')) saturn = 'Saturn is in a supportive house (' + sh + ') from your Moon. Traditionally, steady effort is rewarded.';
    return {
      rashi: VT.rashis[r], moonHouse: mh,
      today: AT.houses[mh - 1].moon, todayGood: good('Moon'),
      moonIn: VT.rashis[by('Moon').signIndex].name,
      sun: 'Sun in your ' + suh + (suh === 1 ? 'st' : suh === 2 ? 'nd' : suh === 3 ? 'rd' : 'th') + ' house: ' + (good('Sun') ? 'traditionally a supportive month for effort and recognition.' : 'traditionally a month to avoid pride and conflict.'),
      jupiter: 'Guru in your ' + jh + (jh === 1 ? 'st' : jh === 2 ? 'nd' : jh === 3 ? 'rd' : 'th') + ' house: ' + (good('Jupiter') ? 'traditionally a favorable transit, associated with growth, support and good fortune.' : 'traditionally a transit where progress comes through patience and learning.'),
      saturn: saturn
    };
  };

  /* ---------- Indian / Chaldean numerology ---------- */
  var CHALDEAN = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3, M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7 };
  Numerology.chaldean = {
    moolank: function (ymd) { return reduce(Number(ymd.split('-')[2]), false); },             // psychic number: day of birth
    bhagyank: function (ymd) { return reduce(digitSum(ymd.replace(/-/g, '')), false); },       // destiny number: all digits
    namank: function (name) { var s = 0; cleanName(name).split('').forEach(function (c) { s += CHALDEAN[c] || 0; }); return { total: s, number: reduce(s, false) }; },
    breakdown: function (name) { return cleanName(name).split('').filter(function (c) { return CHALDEAN[c]; }).map(function (c) { return { letter: c, value: CHALDEAN[c] }; }); }
  };

  global.Numerology = Numerology;
  global.Tarot = Tarot;
  global.Horoscope = Horoscope;
})(typeof window !== 'undefined' ? window : globalThis);
