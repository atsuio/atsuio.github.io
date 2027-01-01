// Keeps Alteria Archive working offline. The build fills in VERSION and SHELL.
var VERSION = "b8d0aab6b020";
var SHELL = ["./", "about.html", "config.js", "css/app.css", "css/grain.webp", "data/angel-numbers.js", "data/astro-text.js", "data/atlas.js", "data/books.js", "data/cities.js", "data/crystals-text.js", "data/dreams-text.js", "data/elements.js", "data/guides.js", "data/lenormand-plain.js", "data/lenormand-text.js", "data/lines.js", "data/numerology-more.js", "data/numerology-text.js", "data/runes-plain.js", "data/runes-text.js", "data/shop.js", "data/spreads.js", "data/synthesis.js", "data/tarot.js", "data/vedic-text.js", "favicon.png", "fonts/AtkinsonHyperlegible-Regular.ttf", "fonts/OpenDyslexic-Regular.otf", "icon-192.png", "index.html", "js/app.js", "js/astro.js", "js/atmosphere.js", "js/crystals.js", "js/engines.js", "js/icons.js", "js/lenormand.js", "js/room.js", "js/runes.js", "js/sound.js", "js/table3d.js", "js/themes.js", "js/vedic.js", "lenormand/decks.js", "manifest.webmanifest", "pages.css", "pages.js", "privacy.html", "sounds/sounds.js", "terms.html", "themes/apothecary/theme.js", "themes/ash-iron/theme.js", "themes/blighton-hills/theme.js", "themes/blue-hour/theme.js", "themes/bone-ember/theme.js", "themes/cloudbound/theme.js", "themes/crimson-vigil/theme.js", "themes/dark-noir/theme.js", "themes/deep-tide/theme.js", "themes/fx.js", "themes/gilded-orbit/theme.js", "themes/glitch-monarch/theme.js", "themes/manifest.js", "themes/marseille/theme.js", "themes/moonstruck/theme.js", "themes/nebulon/theme.js", "themes/nightshade/theme.js", "themes/obsidian-moon/theme.js", "themes/rider-waite-smith/theme.js", "themes/silly-face/theme.js", "themes/skeleton-deco/theme.js", "themes/stitchwork/theme.js", "themes/vieville/theme.js", "themes/visconti-sforza/theme.js", "web.css", "web.js"];
var CORE = 'archive-core-' + VERSION;
var ART = 'archive-art-v3';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return (k.indexOf('archive-core-') === 0 && k !== CORE) || (k.indexOf('archive-art-') === 0 && k !== ART); }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;           // never touch other sites
  if (/\.(mp4|webm)$/i.test(url.pathname)) return;      // card animations stream from the network

  // card art and sounds: show the saved copy at once, then quietly fetch a fresh one for next time
  if (/\.(webp|png|jpe?g|svg|mp3|ogg|wav)$/i.test(url.pathname)) {
    e.respondWith(caches.open(ART).then(function (c) {
      return c.match(req).then(function (hit) {
        var fresh = fetch(req, { cache: 'no-cache' }).then(function (res) { if (res.ok) c.put(req, res.clone()); return res; });
        if (hit) { e.waitUntil(fresh.catch(function () {})); return hit; }
        return fresh;
      });
    }));
    return;
  }

  // pages, code and text: fresh when online, saved copy when offline
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(CORE).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error());
    });
  }));
});
