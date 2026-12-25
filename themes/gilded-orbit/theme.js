/* Matches the black crescent with gold orbits: celestial diagrams over a violet nebula. */
Themes.register({
  id: 'gilded-orbit',
  name: 'Gilded Orbit',
  description: 'Black moon, gold orbits, nebula.',
  colors: { bg: '#0a0a15', bg2: '#2b1d57', surface: 'rgba(140,110,220,0.08)', line: 'rgba(217,178,95,0.2)', text: '#f2ecdf', muted: '#a6a0bd', accent: '#dcb562', accent2: '#8d72dc' },
  card: { face: '#0a0914', face2: '#100d22', ink: '#ecce82', edge: '#d6ae5d', edge2: '#9a7fe0', back: '#0a0914', back2: '#0a0914', backInk: '#d6ae5d' },
  fonts: { display: 'Georgia, serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.12em' },
  frame: 'orbit', backPattern: 'orbits', faceStyle: 'orbit', radius: 10,
  bgOpacity: 0.1, bgSize: 'min(110vw, 560px)', bgPos: 'center 18%',
  images: { backArt: 'emblem.webp', background: 'emblem.webp' }
});
