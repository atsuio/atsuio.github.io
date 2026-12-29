/* Visconti-Sforza: a historical deck in the public domain, shown as the scanned cards themselves (artFit 'scan').
 * Visconti-Sforza tarot attributed to Bonifacio Bembo, c. 1450–1470 (Morgan–Bergamo deck). Facsimile scans on Wikimedia Commons (public domain), via github.com/mixvlad/TarotCards.
 * Zodiac and number cards (which this deck never had) are drawn in its colors. Made with tools/import_scans.py. */
Themes.register({
  id: 'visconti-sforza',
  name: 'Visconti-Sforza',
  description: 'Milan, about 1450, hand-painted in gold leaf for the ruling Visconti and Sforza families, most likely in the workshop of Bonifacio Bembo. Back then tarot was a card game for nobles, centuries before anyone read fortunes with it. Its surviving cards are split between museums today, and the ones lost to history are drawn here in its colors.',
  credit: 'Visconti-Sforza tarot attributed to Bonifacio Bembo, c. 1450–1470 (Morgan–Bergamo deck). Facsimile scans on Wikimedia Commons (public domain), via github.com/mixvlad/TarotCards.',
  publicDomain: true,
  colors: { bg: '#110d07', bg2: '#251b0d', surface: 'rgba(216,178,74,0.07)', line: 'rgba(216,178,74,0.25)', text: '#f1e6cc', muted: '#a8977a', accent: '#d8b24a', accent2: '#6f8fbf' },
  card: { face: '#3a2a14', face2: '#5a4220', ink: '#f0d48a', edge: '#d8b24a', back: '#2a1d0c', back2: '#1c1308', backInk: '#d8b24a' },
  fonts: { display: 'Georgia, "Times New Roman", serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.1em' },
  frame: 'double', backPattern: 'rays', faceStyle: 'plain', radius: 8,
  artFit: 'scan',
  icons: false, // offer its cards as app icons
  images: { art: 'art/', artExt: 'webp' }
});
