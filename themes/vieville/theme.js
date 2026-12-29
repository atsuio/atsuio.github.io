/* Tarot de Viéville: a historical deck in the public domain, shown as the scanned cards themselves (artFit 'scan').
 * Jacques Viéville tarot, Paris c. 1650. Bibliothèque nationale de France scans on Wikimedia Commons (public domain), via github.com/mixvlad/TarotCards.
 * Zodiac and number cards (which this deck never had) are drawn in its colors. Made with tools/import_scans.py. */
Themes.register({
  id: 'vieville',
  name: 'Tarot de Viéville',
  description: "Paris, about 1650, by the card maker Jacques Viéville: one of the oldest French tarots that survive, kept today in France's national library. It breaks from the usual pattern in odd ways, like a Sun card showing a rider on horseback. Bold woodcuts and its own patterned back. Trumps are matched by name.",
  credit: 'Jacques Viéville tarot, Paris c. 1650. Bibliothèque nationale de France scans on Wikimedia Commons (public domain), via github.com/mixvlad/TarotCards.',
  publicDomain: true,
  colors: { bg: '#131313', bg2: '#262321', surface: 'rgba(236,230,218,0.06)', line: 'rgba(184,67,47,0.25)', text: '#efe9df', muted: '#a39b91', accent: '#c9553b', accent2: '#c9a04a' },
  card: { face: '#ece6da', face2: '#e0d8c8', ink: '#2a2622', edge: '#2a2622', back: '#ece6da', back2: '#e0d8c8', backInk: '#555049' },
  fonts: { display: 'Georgia, "Times New Roman", serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.1em' },
  frame: 'double', backPattern: 'grid', faceStyle: 'plain', radius: 8,
  artFit: 'scan',
  icons: false, // offer its cards as app icons
  images: { art: 'art/', artExt: 'webp', back: 'back.webp' }
});
