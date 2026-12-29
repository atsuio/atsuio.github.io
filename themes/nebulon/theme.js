/* Nebulon: ink-and-watercolor cosmos, a populated universe. Majors are humans, Cups people, Swords angels and
   demons, Wands aliens, Pentacles cosmic skeletons. Titles are written into each card's own scroll banner. */
Themes.register({ id:'nebulon', name:'Nebulon', description: 'Cosmic fantasy illustrations in deep violet, indigo and glowing starlight, inside moon-phase borders with each card’s name on a painted scroll. People of every kind share the cards with aliens, angels and demons, among swirling nebulae and ancient sanctuaries.',
 colors:{bg:'#0f0f1c',bg2:'#1d1b33',surface:'rgba(222,208,240,0.06)',line:'rgba(214,176,92,0.28)',text:'#ece6f4',muted:'#a8a2ba',accent:'#d6b05c',accent2:'#8f7cc4'},
 card:{face:'#efe3c8',face2:'#e2d3b0',ink:'#3a2618',edge:'#3a2618',edge2:'#d6b05c',back:'#1d1b33',back2:'#0f0f1c',backInk:'#d6b05c'},
 fonts:{display:'Georgia, "Times New Roman", serif',body:'system-ui, Roboto, sans-serif',displayCase:'uppercase',displaySpacing:'0.1em'},
 frame:'double',backPattern:'phases',faceStyle:'plain',radius:8, artFit:'scan', namePlate:false,
 images:{art:'art/',artExt:'webp?v=5',back:'back.webp?v=3'} });  // ?v= : bump when art files change so no old copy is shown
