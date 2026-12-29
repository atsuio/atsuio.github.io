/* Cloudbound: storybook anime paintings of the 78 cards set among towering cream clouds and deep teal sky.
 * Each painting is the whole card, so it fills the card (artFit 'scan'); the paintings carry no titles, so the app
 * adds a small name plate. Art is 800×1200 WebP, named like every deck: major-00 … pentacles-14.
 * The back is built from the deck's own clouds (the Ace of Wands sky), mirrored top to bottom so it reads the same
 * either way up. Art made by the app's author with Gemini. */
Themes.register({
  id: 'cloudbound',
  name: 'Cloudbound',
  description: 'Fantasy scenes against deep teal skies and towering, sunlit clouds. Tiny travelers stand on quiet cliffs and meadows, looking up at colossal dragons, stone thrones, and mythic figures in the clouds.',
  colors: { bg: '#0d1a22', bg2: '#173140', surface: 'rgba(243,230,196,0.07)', line: 'rgba(226,184,98,0.22)', text: '#f3ead6', muted: '#a9b6b9', accent: '#e2b862', accent2: '#a9c6d6' },
  card: { face: '#f3e6c4', face2: '#e8d8b0', ink: '#24343e', edge: '#c99a46', edge2: '#f0d792', back: '#173140', back2: '#0d1a22', backInk: '#e2b862' },
  fonts: { display: 'Georgia, "Times New Roman", serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.12em' },
  frame: 'double', backPattern: 'rays', faceStyle: 'plain', radius: 8,
  artFit: 'scan',
  namePlate: true, plate: { bg: '#f3e6c4', ink: '#24343e', edge: '#c99a46' },
  images: { art: 'art/', artExt: 'webp', back: 'back.webp' }
});
