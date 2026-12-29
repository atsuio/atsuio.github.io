/* Moonstruck: storybook pencil drawings on old parchment, an arched frame of thorny vines with moon-phase crystal
 * balls in the corners. Cozy village life that is quietly wrong: teacups, toadstools, moths, cats and fixed grins,
 * with candy pastels leaking in on the darker cards. Suits: Cups are teacups, Pentacles moon-stamped coins,
 * Swords knives and sewing scissors, Wands gnarled walking sticks. The art has no titles, so a parchment plate
 * carries the card's name. */
Themes.register({ id:'moonstruck', name:'Moonstruck', description: 'Sepia storybook ink drawings on aged parchment, streaked with melting washes of iridescent pastel inside thorn-and-moon frames. Mushrooms with eyes, moths with faces, and wide-eyed figures with unsettling grins fill familiar scenes, quietly unraveling under the moon.',
 colors:{bg:'#15110d',bg2:'#2a2119',surface:'rgba(239,228,204,0.06)',line:'rgba(216,160,182,0.24)',text:'#f0e6d2',muted:'#a89c8a',accent:'#d8a0b6',accent2:'#a8cbbf'},
 card:{face:'#efe4cc',face2:'#e2d3b3',ink:'#3b2e22',edge:'#6b5640',edge2:'#d8a0b6',back:'#ece0c5',back2:'#d9c8a4',backInk:'#6b5640'},
 fonts:{display:'Georgia, "Times New Roman", serif',body:'system-ui, Roboto, sans-serif',displayCase:'uppercase',displaySpacing:'0.12em'},
 frame:'double',backPattern:'thorns',faceStyle:'plain',radius:8, artFit:'scan', namePlate:true, rwsScenes:true,
 plate:{bg:'#efe4cc',ink:'#3b2e22',edge:'#8a6f55'},
 images:{art:'art/',artExt:'webp',back:'back.webp'} });
