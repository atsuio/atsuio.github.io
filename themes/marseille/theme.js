/* Tarot de Marseille: a historical deck in the public domain, shown as the scanned cards themselves (artFit 'scan').
 * Tarot de Marseille pattern, historical single-card scans on Wikimedia Commons (public domain), via github.com/mixvlad/TarotCards.
 * Zodiac and number cards (which this deck never had) are drawn in its colors. Made with tools/import_scans.py. */
Themes.register({
  id: 'marseille',
  name: 'Tarot de Marseille',
  description: 'The old French pattern, carved into woodblocks and colored through stencils by card makers in the 1600s and 1700s. Its Minor Arcana show only the suit symbols, no scenes, so you read the number and the suit. Trumps are matched by name: its VIII is Justice and XI Strength.',
  credit: 'Tarot de Marseille pattern, historical single-card scans on Wikimedia Commons (public domain), via github.com/mixvlad/TarotCards.',
  publicDomain: true,
  colors: { bg: '#16110d', bg2: '#2b1d14', surface: 'rgba(239,226,196,0.06)', line: 'rgba(201,71,47,0.25)', text: '#f0e6d0', muted: '#a8998a', accent: '#d9573b', accent2: '#5b8fc9' },
  card: { face: '#efe2c4', face2: '#e6d5b0', ink: '#3b2a1c', edge: '#3b2a1c', back: '#2c4f86', back2: '#24426f', backInk: '#efe2c4' },
  fonts: { display: 'Georgia, "Times New Roman", serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.1em' },
  frame: 'double', backPattern: 'grid', faceStyle: 'plain', radius: 8,
  artFit: 'scan',
  icons: false, // offer its cards as app icons
  images: { art: 'art/', artExt: 'webp' }
});
