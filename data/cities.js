/* Birthplaces for rising-sign math. [name, lat, lon, standard UTC offset, daylight-saving rule]
 * Anyone not listed can type their own latitude / longitude. */
(function (global) {
  'use strict';
  var C = [
    ['Chicago, IL', 41.88, -87.63, -6, 'us'], ['New York, NY', 40.71, -74.01, -5, 'us'], ['Los Angeles, CA', 34.05, -118.24, -8, 'us'],
    ['Houston, TX', 29.76, -95.37, -6, 'us'], ['Dallas, TX', 32.78, -96.80, -6, 'us'], ['Phoenix, AZ', 33.45, -112.07, -7, 'none'],
    ['Denver, CO', 39.74, -104.99, -7, 'us'], ['Atlanta, GA', 33.75, -84.39, -5, 'us'], ['Miami, FL', 25.76, -80.19, -5, 'us'],
    ['Seattle, WA', 47.61, -122.33, -8, 'us'], ['Detroit, MI', 42.33, -83.05, -5, 'us'], ['Philadelphia, PA', 39.95, -75.17, -5, 'us'],
    ['Boston, MA', 42.36, -71.06, -5, 'us'], ['Las Vegas, NV', 36.17, -115.14, -8, 'us'], ['Minneapolis, MN', 44.98, -93.27, -6, 'us'],
    ['Milwaukee, WI', 43.04, -87.91, -6, 'us'], ['St. Louis, MO', 38.63, -90.20, -6, 'us'], ['New Orleans, LA', 29.95, -90.07, -6, 'us'],
    ['Memphis, TN', 35.15, -90.05, -6, 'us'], ['Indianapolis, IN', 39.77, -86.16, -5, 'us'], ['San Francisco, CA', 37.77, -122.42, -8, 'us'],
    ['Anchorage, AK', 61.22, -149.90, -9, 'us'], ['Honolulu, HI', 21.31, -157.86, -10, 'none'], ['San Juan, PR', 18.47, -66.11, -4, 'none'],
    ['Toronto, Canada', 43.65, -79.38, -5, 'us'], ['Vancouver, Canada', 49.28, -123.12, -8, 'us'], ['Mexico City, Mexico', 19.43, -99.13, -6, 'none'],
    ['São Paulo, Brazil', -23.55, -46.63, -3, 'none'], ['London, UK', 51.51, -0.13, 0, 'eu'], ['Dublin, Ireland', 53.35, -6.26, 0, 'eu'],
    ['Paris, France', 48.86, 2.35, 1, 'eu'], ['Berlin, Germany', 52.52, 13.40, 1, 'eu'], ['Madrid, Spain', 40.42, -3.70, 1, 'eu'],
    ['Rome, Italy', 41.90, 12.50, 1, 'eu'], ['Warsaw, Poland', 52.23, 21.01, 1, 'eu'], ['Lagos, Nigeria', 6.52, 3.38, 1, 'none'],
    ['Cairo, Egypt', 30.04, 31.24, 2, 'none'], ['Johannesburg, South Africa', -26.20, 28.05, 2, 'none'], ['Mumbai, India', 19.08, 72.88, 5.5, 'none'],
    ['Manila, Philippines', 14.60, 120.98, 8, 'none'], ['Seoul, South Korea', 37.57, 126.98, 9, 'none'], ['Tokyo, Japan', 35.68, 139.69, 9, 'none'],
    ['Sydney, Australia', -33.87, 151.21, 10, 'au']
  ].map(function (c) { return { name: c[0], lat: c[1], lon: c[2], std: c[3], dst: c[4] }; });

  function nthSunday(y, m, n) { var d = new Date(Date.UTC(y, m, 1)); var first = (7 - d.getUTCDay()) % 7 + 1; return first + (n - 1) * 7; }
  function lastSunday(y, m) { var last = new Date(Date.UTC(y, m + 1, 0)); return last.getUTCDate() - last.getUTCDay(); }
  function between(m, d, sm, sd, em, ed) { var v = m * 100 + d; return v >= sm * 100 + sd && v < em * 100 + ed; }

  // Best guess of the UTC offset on a given local date. Old dates and odd local rules may need a manual fix.
  function offsetFor(city, ymd) {
    var p = ymd.split('-').map(Number), y = p[0], m = p[1] - 1, d = p[2], dst = false;
    if (city.dst === 'us') {
      if (y >= 2007) dst = between(m, d, 2, nthSunday(y, 2, 2), 10, nthSunday(y, 10, 1));
      else if (y >= 1987) dst = between(m, d, 3, nthSunday(y, 3, 1), 9, lastSunday(y, 9));
      else if (y >= 1967) dst = between(m, d, 3, lastSunday(y, 3), 9, lastSunday(y, 9));
    } else if (city.dst === 'eu') {
      if (y >= 1996) dst = between(m, d, 2, lastSunday(y, 2), 9, lastSunday(y, 9));
      else if (y >= 1981) dst = between(m, d, 2, lastSunday(y, 2), 8, lastSunday(y, 8));
    } else if (city.dst === 'au') {
      dst = !between(m, d, 3, nthSunday(y, 3, 1), 9, nthSunday(y, 9, 1));
    }
    return city.std + (dst ? 1 : 0);
  }
  global.Cities = { list: C, offsetFor: offsetFor };
})(typeof window !== 'undefined' ? window : globalThis);
