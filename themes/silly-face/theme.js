/* Arcana of Mild Dismay (formerly Silly Face): Renaissance oil paintings in ornate gold frames on parchment, every figure pulling a face.
 * Each painting is the whole card, frame included, so it fills the card (artFit 'scan', like the historical
 * decks); the app adds only a small name plate at the bottom. Art is 800×1200 WebP, named like every deck: major-00 … pentacles-14. */
Themes.register({
  id: 'silly-face',
  name: 'Arcana of Mild Dismay',
  description: 'Classical oil paintings in ornate gilded frames. Familiar tarot archetypes are caught mid-scene in small mishaps, a spilled cup here, a fly on a scepter there, all wearing deep, unmistakable exasperation.',
  colors: { bg: '#140f09', bg2: '#2a1f12', surface: 'rgba(236,214,160,0.07)', line: 'rgba(214,169,74,0.22)', text: '#f1e7d0', muted: '#ad9f84', accent: '#d6a94a', accent2: '#b9c7a6' },
  card: { face: '#efe2c2', face2: '#e4d3ab', ink: '#3a2a16', edge: '#a8792c', edge2: '#e9cf8a', back: '#2a1f12', back2: '#120d07', backInk: '#d6a94a' },
  fonts: { display: 'Georgia, "Times New Roman", serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.12em' },
  frame: 'double', backPattern: 'rays', faceStyle: 'plain', radius: 8,
  artFit: 'scan',
  // the paintings carry no titles: the app adds a small parchment plate with each card's name
  namePlate: true, plate: { bg: '#efe2c2', ink: '#3a2a16', edge: '#a8792c' },
  images: { art: 'art/', artExt: 'webp', back: 'back.webp' }
});
