/* Alteria astronomy engine — fully offline.
 * Planet positions use Paul Schlyter's orbital elements with perturbation terms
 * (accuracy about 1–2 arcminutes for Sun/Moon/planets, well under what sign and
 * degree placement needs). Rising sign / Midheaven use standard spherical astronomy.
 * Longitudes are tropical, geocentric, equinox of date — the Western astrology standard.
 */
(function (global) {
  'use strict';
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;
  function rev(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sind(x) { return Math.sin(x * RAD); }
  function cosd(x) { return Math.cos(x * RAD); }
  function atan2d(y, x) { return Math.atan2(y, x) * DEG; }

  var SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio',
    'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

  // Julian Day from a JS Date (UTC)
  function julianDay(date) { return date.getTime() / 86400000 + 2440587.5; }
  // Schlyter day number (0.0 = 2000 Jan 0.0 UT)
  function dayNumber(date) { return julianDay(date) - 2451543.5; }

  function elements(name, d) {
    switch (name) {
      case 'Sun': return { N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.0470 + 0.9856002585 * d };
      case 'Moon': return { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.054900, M: 115.3654 + 13.0649929509 * d };
      case 'Mercury': return { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.00e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d };
      case 'Venus': return { N: 76.6799 + 2.46590e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.8910 + 1.38374e-5 * d, a: 0.723330, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d };
      case 'Mars': return { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d };
      case 'Jupiter': return { N: 100.4542 + 2.76854e-5 * d, i: 1.3030 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.8950 + 0.0830853001 * d };
      case 'Saturn': return { N: 113.6634 + 2.38980e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.9670 + 0.0334442282 * d };
      case 'Uranus': return { N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d };
      case 'Neptune': return { N: 131.7806 + 3.0173e-5 * d, i: 1.7700 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d };
    }
    return null;
  }

  // Solve Kepler and return heliocentric (or geocentric for Moon) ecliptic lon/lat/r
  function orbitPos(el) {
    var M = rev(el.M), e = el.e;
    var E = M + DEG * e * sind(M) * (1 + e * cosd(M));
    for (var k = 0; k < 8; k++) {
      var dE = (E - DEG * e * sind(E) - M) / (1 - e * cosd(E));
      E -= dE;
      if (Math.abs(dE) < 1e-7) break;
    }
    var xv = el.a * (cosd(E) - e);
    var yv = el.a * Math.sqrt(1 - e * e) * sind(E);
    var v = atan2d(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var lv = v + el.w;
    var xh = r * (cosd(el.N) * cosd(lv) - sind(el.N) * sind(lv) * cosd(el.i));
    var yh = r * (sind(el.N) * cosd(lv) + cosd(el.N) * sind(lv) * cosd(el.i));
    var zh = r * (sind(lv) * sind(el.i));
    return { lon: rev(atan2d(yh, xh)), lat: atan2d(zh, Math.sqrt(xh * xh + yh * yh)), r: r };
  }

  function sunPos(d) {
    var el = elements('Sun', d);
    var p = orbitPos(el); // geocentric for the Sun
    return { lon: p.lon, r: p.r, M: rev(el.M), w: el.w };
  }

  function moonLon(d) {
    var m = elements('Moon', d), s = elements('Sun', d);
    var p = orbitPos(m);
    var Ms = rev(s.M), Mm = rev(m.M);
    var Ls = rev(Ms + s.w), Lm = rev(Mm + m.w + m.N);
    var D = Lm - Ls, F = Lm - m.N;
    var lon = p.lon
      - 1.274 * sind(Mm - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Ms)
      - 0.059 * sind(2 * Mm - 2 * D) - 0.057 * sind(Mm - 2 * D + Ms)
      + 0.053 * sind(Mm + 2 * D) + 0.046 * sind(2 * D - Ms) + 0.041 * sind(Mm - Ms)
      - 0.035 * sind(D) - 0.031 * sind(Mm + Ms) - 0.015 * sind(2 * F - 2 * D)
      + 0.011 * sind(Mm - 4 * D);
    return rev(lon);
  }

  function plutoHelio(d) {
    var S = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
    var lon = 238.9508 + 0.00400703 * d
      - 19.799 * sind(P) + 19.848 * cosd(P) + 0.897 * sind(2 * P) - 4.956 * cosd(2 * P)
      + 0.610 * sind(3 * P) + 1.211 * cosd(3 * P) - 0.341 * sind(4 * P) - 0.190 * cosd(4 * P)
      + 0.128 * sind(5 * P) - 0.034 * cosd(5 * P) - 0.038 * sind(6 * P) + 0.031 * cosd(6 * P)
      + 0.020 * sind(S - P) - 0.010 * cosd(S - P);
    var lat = -3.9082 - 5.453 * sind(P) - 14.975 * cosd(P) + 3.527 * sind(2 * P) + 1.673 * cosd(2 * P)
      - 1.051 * sind(3 * P) + 0.328 * cosd(3 * P) + 0.179 * sind(4 * P) - 0.292 * cosd(4 * P)
      + 0.019 * sind(5 * P) + 0.100 * cosd(5 * P) - 0.031 * sind(6 * P) - 0.026 * cosd(6 * P)
      + 0.011 * cosd(S - P);
    var r = 40.72 + 6.68 * sind(P) + 6.90 * cosd(P) - 1.18 * sind(2 * P) - 0.03 * cosd(2 * P)
      + 0.15 * sind(3 * P) - 0.14 * cosd(3 * P);
    return { lon: rev(lon), lat: lat, r: r };
  }

  function helioPlanet(name, d) {
    if (name === 'Pluto') return plutoHelio(d);
    var p = orbitPos(elements(name, d));
    if (name === 'Jupiter' || name === 'Saturn' || name === 'Uranus') {
      var Mj = rev(elements('Jupiter', d).M), Ms = rev(elements('Saturn', d).M), Mu = rev(elements('Uranus', d).M);
      if (name === 'Jupiter') {
        p.lon += -0.332 * sind(2 * Mj - 5 * Ms - 67.6) - 0.056 * sind(2 * Mj - 2 * Ms + 21)
          + 0.042 * sind(3 * Mj - 5 * Ms + 21) - 0.036 * sind(Mj - 2 * Ms) + 0.022 * cosd(Mj - Ms)
          + 0.023 * sind(2 * Mj - 3 * Ms + 52) - 0.016 * sind(Mj - 5 * Ms - 69);
      } else if (name === 'Saturn') {
        p.lon += 0.812 * sind(2 * Mj - 5 * Ms - 67.6) - 0.229 * cosd(2 * Mj - 4 * Ms - 2)
          + 0.119 * sind(Mj - 2 * Ms - 3) + 0.046 * sind(2 * Mj - 6 * Ms - 69) + 0.014 * sind(Mj - 3 * Ms + 32);
        p.lat += -0.020 * cosd(2 * Mj - 4 * Ms - 2) + 0.018 * sind(2 * Mj - 6 * Ms - 49);
      } else {
        p.lon += 0.040 * sind(Ms - 2 * Mu + 6) + 0.035 * sind(Ms - 3 * Mu + 33) - 0.015 * sind(Mj - Mu + 20);
      }
      p.lon = rev(p.lon);
    }
    return p;
  }

  // Geocentric ecliptic longitude for any body at day number d
  function lonAt(name, d) {
    if (name === 'Sun') return sunPos(d).lon;
    if (name === 'Moon') return moonLon(d);
    var h = helioPlanet(name, d), s = sunPos(d);
    var x = h.r * cosd(h.lon) * cosd(h.lat) + s.r * cosd(s.lon);
    var y = h.r * sind(h.lon) * cosd(h.lat) + s.r * sind(s.lon);
    return rev(atan2d(y, x));
  }

  function signOf(lon) {
    var idx = Math.floor(rev(lon) / 30);
    var within = rev(lon) - idx * 30;
    var deg = Math.floor(within), min = Math.floor((within - deg) * 60);
    return { index: idx, sign: SIGNS[idx], degree: deg, minute: min, text: deg + '°' + (min < 10 ? '0' : '') + min + '′ ' + SIGNS[idx] };
  }

  function bodyInfo(name, d) {
    var lon = lonAt(name, d);
    var retro = false;
    if (name !== 'Sun' && name !== 'Moon') {
      var a = lonAt(name, d - 0.5), b = lonAt(name, d + 0.5);
      var diff = ((b - a + 540) % 360) - 180;
      retro = diff < 0;
    }
    var s = signOf(lon);
    return { name: name, lon: lon, retrograde: retro, sign: s.sign, signIndex: s.index, degree: s.degree, minute: s.minute, text: s.text };
  }

  function positions(date) {
    var d = dayNumber(date);
    return BODIES.map(function (n) { return bodyInfo(n, d); });
  }

  var PHASES = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
  function moonPhase(date) {
    var d = dayNumber(date);
    var elong = rev(moonLon(d) - sunPos(d).lon);
    var illum = (1 - cosd(elong)) / 2;
    var idx = Math.floor(((elong + 22.5) % 360) / 45);
    return { elongation: elong, illumination: illum, index: idx, name: PHASES[idx], waxing: elong < 180 };
  }

  function obliquity(d) { return 23.4393 - 3.563e-7 * d; }

  // Ascendant and Midheaven. lat/lon in degrees (east positive)
  function angles(date, lat, lon) {
    var jd = julianDay(date), d = jd - 2451543.5;
    var T = (jd - 2451545.0) / 36525;
    var gmst = rev(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T);
    var ramc = rev(gmst + lon);
    var eps = obliquity(d);
    var mc = rev(atan2d(sind(ramc), cosd(ramc) * cosd(eps)));
    var asc = rev(atan2d(cosd(ramc), -(sind(ramc) * cosd(eps) + Math.tan(lat * RAD) * sind(eps))));
    return { ascendant: asc, midheaven: mc, asc: signOf(asc), mc: signOf(mc) };
  }

  /* Birth chart.
   * birth: {date:'YYYY-MM-DD', time:'HH:MM' or '', utcOffset: hours (e.g. -6), lat, lon}
   * If time is unknown, noon is used and angles are left out (standard practice). */
  function birthChart(birth) {
    var p = birth.date.split('-').map(Number);
    var hasTime = !!birth.time;
    var t = hasTime ? birth.time.split(':').map(Number) : [12, 0];
    var off = Number(birth.utcOffset) || 0;
    var utcMs = Date.UTC(p[0], p[1] - 1, p[2], t[0], t[1]) - off * 3600000;
    var date = new Date(utcMs);
    var chart = { date: date, bodies: positions(date), hasTime: hasTime };
    var hasPlace = isFinite(parseFloat(birth.lat)) && isFinite(parseFloat(birth.lon));
    if (hasTime && hasPlace) {
      chart.angles = angles(date, parseFloat(birth.lat), parseFloat(birth.lon));
      // whole-sign houses from the rising sign
      var ascIdx = chart.angles.asc.index;
      chart.bodies.forEach(function (b) { b.house = ((b.signIndex - ascIdx + 12) % 12) + 1; });
    }
    return chart;
  }

  function sunSignFromDate(month, day) {
    // tropical boundaries (approximate cusp days; birth chart gives the exact answer)
    var cut = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22]; // day each month's new sign starts
    var startSign = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; // sign that begins in that month
    var idx = day >= cut[month - 1] ? startSign[month - 1] : (startSign[month - 1] + 11) % 12;
    return idx;
  }

  global.Astro = {
    SIGNS: SIGNS, BODIES: BODIES, positions: positions, moonPhase: moonPhase, angles: angles,
    birthChart: birthChart, signOf: signOf, lonAt: function (n, date) { return lonAt(n, dayNumber(date)); },
    sunSignFromDate: sunSignFromDate, julianDay: julianDay
  };
})(typeof window !== 'undefined' ? window : globalThis);
