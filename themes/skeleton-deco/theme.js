/* Skeleton Deco: the first fully illustrated deck. Black cards, a bone-and-gold art-deco frame, and all 78 cards
 * painted (skulls and skeletons, gold sunburst halos, ruined temples, cypress trees, etched ink).
 * Suits: Cups = ordinary people (sorrow), Wands = vampires (anger), Swords = vampire hunters (revenge),
 * Pentacles = gravekeepers and the ferryman (greed). The art has no title or border, so it sits in a window
 * above the card's name (artFit 'window'). Zodiac and number cards use the drawn look in the same colors. */
Themes.register({
  id: 'skeleton-deco',
  name: 'Skeleton Deco',
  description: 'Ornate Art Deco engraving in tarnished gold and obsidian black. Skeletal figures in draped robes and crowns sit among crumbling temples and overgrown columns, beneath geometric sunbursts and radiant halos.',
  colors: { bg: '#0b0907', bg2: '#21180f', surface: 'rgba(230,207,152,0.06)', line: 'rgba(212,173,91,0.2)', text: '#efe6d2', muted: '#a59a88', accent: '#d4ad5b', accent2: '#cbbf9f' },
  card: { face: '#0a0908', face2: '#16110b', ink: '#e6cf98', edge: '#c9a24f', edge2: '#e8dcc0', back: '#0a0908', back2: '#15100a', backInk: '#c9a24f' },
  fonts: { display: 'Georgia, "Times New Roman", serif', body: 'system-ui, Roboto, sans-serif', displayCase: 'uppercase', displaySpacing: '0.14em' },
  frame: 'facet', backPattern: 'rays', faceStyle: 'rays', radius: 8,
  artFit: 'window',
  lore: 'lore.js', // what each painting means in this deck's world (Inspect card → Deck lore)
  // living cards: the painting's own fire and glowing eyes flicker (glow/), video loops play where made (loops/),
  // and the art shifts with the phone's tilt. motes: true would add drifting embers/tears over the card.
  motion: { tilt: true },
  images: { art: 'art/', artExt: 'webp', back: 'back.webp' }
});
