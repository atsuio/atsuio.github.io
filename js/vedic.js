/* Vedic (Jyotish) layer on top of the astronomy engine.
 * Sidereal zodiac with Lahiri (Chitrapaksha) ayanamsa — the Indian government standard.
 * Rahu/Ketu are the mean lunar nodes. Nine grahas only, as in classical Jyotish.
 */
(function (global) {
  'use strict';
  var A = global.Astro;
  function rev(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  var GRAHAS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  var DASHA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  var DASHA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  var NAK = 360 / 27;

  function jd(date) { return A.julianDay(date); }
  function ayanamsa(date) { return 23.85306 + ((jd(date) - 2451545.0) / 365.25) * 0.0139689; }
  function meanNode(date) { var d = jd(date) - 2451543.5; return rev(125.1228 - 0.0529538083 * d); }

  function nakshatra(lon) {
    var i = Math.floor(lon / NAK), within = lon - i * NAK;
    return { index: i, pada: Math.floor(within / (NAK / 4)) + 1, fraction: within / NAK, lord: DASHA_ORDER[i % 9] };
  }

  function grahaInfo(name, tropLon, ay, retro) {
    var lon = rev(tropLon - ay), s = A.signOf(lon), n = nakshatra(lon);
    return { name: name, lon: lon, signIndex: s.index, degree: s.degree, minute: s.minute, retrograde: retro, nakshatra: n };
  }

  function positions(date) {
    var ay = ayanamsa(date), west = A.positions(date), out = [];
    GRAHAS.forEach(function (g) {
      if (g === 'Rahu') out.push(grahaInfo('Rahu', meanNode(date), ay, true));
      else if (g === 'Ketu') out.push(grahaInfo('Ketu', meanNode(date) + 180, ay, true));
      else { var b = west.filter(function (x) { return x.name === g; })[0]; out.push(grahaInfo(g, b.lon, ay, b.retrograde)); }
    });
    return out;
  }

  /* Panchang: the five limbs of the day */
  function panchang(date) {
    var sun = A.lonAt('Sun', date), moon = A.lonAt('Moon', date), ay = ayanamsa(date);
    var elong = rev(moon - sun);
    var t = Math.floor(elong / 12); // 0..29
    var k = Math.floor(elong / 6);  // 0..59
    var karana = k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'][(k - 1) % 7];
    var yoga = Math.floor(rev(sun - ay + moon - ay) / NAK);
    return {
      tithi: t, paksha: t < 15 ? 'Shukla' : 'Krishna', tithiNum: (t % 15) + 1,
      nakshatra: nakshatra(rev(moon - ay)), yoga: yoga, karana: karana,
      vara: date.getHours() < 6 ? (date.getDay() + 6) % 7 : date.getDay(), // the Vedic day turns over at sunrise (approx. 6 a.m. local)
      moonRashi: Math.floor(rev(moon - ay) / 30), sunRashi: Math.floor(rev(sun - ay) / 30)
    };
  }

  /* Vimshottari dasha from the Moon's nakshatra at birth */
  function dashas(birthDate, moonLon) {
    var n = nakshatra(moonLon), start = DASHA_ORDER.indexOf(n.lord);
    var YEAR = 365.25 * 86400000, list = [];
    var t = birthDate.getTime() - n.fraction * DASHA_YEARS[n.lord] * YEAR; // when the birth dasha began
    for (var i = 0; i < 18; i++) {
      var lord = DASHA_ORDER[(start + i) % 9], len = DASHA_YEARS[lord] * YEAR;
      var sub = [], st = t, si = DASHA_ORDER.indexOf(lord);
      for (var j = 0; j < 9; j++) { var sl = DASHA_ORDER[(si + j) % 9], slen = len * DASHA_YEARS[sl] / 120; sub.push({ lord: sl, start: new Date(st), end: new Date(st + slen) }); st += slen; }
      list.push({ lord: lord, start: new Date(t), end: new Date(t + len), sub: sub });
      t += len;
    }
    return list;
  }
  function currentDasha(list, now) {
    now = now || new Date();
    for (var i = 0; i < list.length; i++) if (list[i].start <= now && now < list[i].end) {
      var m = list[i], a = m.sub.filter(function (s) { return s.start <= now && now < s.end; })[0];
      return { maha: m, antar: a, next: list[i + 1] };
    }
    return null;
  }

  function kundli(birth) {
    var wc = A.birthChart(birth);
    var date = wc.date, ay = ayanamsa(date), g = positions(date);
    var k = { date: date, grahas: g, hasTime: wc.hasTime, ayanamsa: ay };
    if (wc.angles) {
      var lag = rev(wc.angles.ascendant - ay);
      k.lagna = { lon: lag, signIndex: Math.floor(lag / 30), nakshatra: nakshatra(lag) };
      g.forEach(function (x) { x.house = ((x.signIndex - k.lagna.signIndex + 12) % 12) + 1; });
    }
    var moon = g[1];
    k.moonRashi = moon.signIndex;
    k.janmaNakshatra = moon.nakshatra;
    k.dashas = dashas(date, moon.lon);
    return k;
  }

  global.Vedic = { GRAHAS: GRAHAS, ayanamsa: ayanamsa, positions: positions, panchang: panchang, kundli: kundli, nakshatra: nakshatra, dashas: dashas, currentDasha: currentDasha, DASHA_YEARS: DASHA_YEARS };
})(typeof window !== 'undefined' ? window : globalThis);
