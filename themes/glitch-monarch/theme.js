/* Matches the black geometric butterfly: gold linework, iridescent violet, digital glitch. */
Themes.register({
  id: 'glitch-monarch',
  name: 'Glitch Monarch',
  description: 'Black facets, gold lines, violet glitch.',
  colors: { bg: '#060509', bg2: '#1d1033', surface: 'rgba(212,175,90,0.06)', line: 'rgba(212,175,90,0.2)', text: '#f1e8d4', muted: '#9c93ad', accent: '#d8b35e', accent2: '#a066ff' },
  card: { face: '#0a090f', face2: '#1a1230', ink: '#e4c47b', edge: '#c9a24f', edge2: '#a066ff', glitch: '#a066ff', glitch2: '#3ad7e8', back: '#07060b', back2: '#1a0f30', backInk: '#c9a24f' },
  fonts: { display: 'Georgia, serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.16em' },
  frame: 'facet', backPattern: 'facets', faceStyle: 'glitch', radius: 4,
  bgOpacity: 0.1, bgSize: 'min(120vw, 600px)', bgPos: 'center 20%',
  images: { backArt: 'emblem.webp', background: 'emblem.webp' }
});
