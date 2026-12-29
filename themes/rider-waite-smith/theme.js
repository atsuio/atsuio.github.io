/* Rider–Waite–Smith: a historical deck in the public domain, shown as the scanned cards themselves (artFit 'scan').
 * Pamela Colman Smith and A. E. Waite, 1909 (first “Pamela-A” printing). Scans: steve-p.org, via github.com/mixvlad/TarotCards.
 * Zodiac and number cards (which this deck never had) are drawn in its colors. Made with tools/import_scans.py. */
Themes.register({
  id: 'rider-waite-smith',
  name: 'Rider–Waite–Smith',
  description: 'London, 1909. The occult scholar A. E. Waite planned it, and the artist Pamela Colman Smith painted all 78 cards, for a small fee and almost no credit for decades. It was the first popular deck to give every Minor Arcana card a full scene, which is why most modern decks still copy its pictures. These are scans of an original early printing.',
  credit: 'Pamela Colman Smith and A. E. Waite, 1909 (first “Pamela-A” printing). Scans: steve-p.org, via github.com/mixvlad/TarotCards.',
  publicDomain: true,
  colors: { bg: '#15120c', bg2: '#2a2213', surface: 'rgba(240,216,140,0.07)', line: 'rgba(226,180,60,0.22)', text: '#f2ead6', muted: '#ab9f86', accent: '#e2b43c', accent2: '#8fb3d9' },
  card: { face: '#f4ecd6', face2: '#ece1c2', ink: '#2a2118', edge: '#2a2118', back: '#f4ecd6', back2: '#efe4c8', backInk: '#b8584a' },
  fonts: { display: 'Georgia, "Times New Roman", serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.1em' },
  frame: 'double', backPattern: 'stars', faceStyle: 'plain', radius: 8,
  artFit: 'scan',
  icons: true, // offer its cards as app icons
  images: { art: 'art/', artExt: 'webp', back: 'back.webp' }
});
