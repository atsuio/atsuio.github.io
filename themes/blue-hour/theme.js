Themes.register({
  id: 'blue-hour',
  name: 'Blue Hour',
  description: 'Dusk blues and pale gold.',
  colors: { bg: '#0a1020', bg2: '#1a2a48', surface: 'rgba(120,150,200,0.08)', line: 'rgba(170,190,230,0.16)', text: '#e3e9f4', muted: '#8d9cb9', accent: '#cdb57f', accent2: '#7896c4' },
  card: { face: '#13213d', ink: '#eadfc2', edge: '#cdb57f', back: '#0f1a31', backInk: '#cdb57f' },
  fonts: { display: '"Cinzel", "Cormorant Garamond", Georgia, serif', body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.08em' },
  frame: 'arch',
  backPattern: 'stars',
  radius: 12,
  images: {
    // art: 'art/',        // folder with major-00.png … pentacles-14.png, sign-aries.png, num-1.png …
    // artExt: 'png',
    // frame: 'frame.png', // replaces the drawn frame on every card
    // back: 'back.png',   // card back
    // background: 'bg.jpg'
  }
});
