/* Jyotish reference text. Names use common English transliteration. */
(function (global) {
  'use strict';
  global.VedicText = {
    rashis: [
      { name: 'Mesha', western: 'Aries', lord: 'Mars', symbol: 'Ram' },
      { name: 'Vrishabha', western: 'Taurus', lord: 'Venus', symbol: 'Bull' },
      { name: 'Mithuna', western: 'Gemini', lord: 'Mercury', symbol: 'Couple' },
      { name: 'Karka', western: 'Cancer', lord: 'Moon', symbol: 'Crab' },
      { name: 'Simha', western: 'Leo', lord: 'Sun', symbol: 'Lion' },
      { name: 'Kanya', western: 'Virgo', lord: 'Mercury', symbol: 'Maiden' },
      { name: 'Tula', western: 'Libra', lord: 'Venus', symbol: 'Scales' },
      { name: 'Vrishchika', western: 'Scorpio', lord: 'Mars', symbol: 'Scorpion' },
      { name: 'Dhanu', western: 'Sagittarius', lord: 'Jupiter', symbol: 'Bow' },
      { name: 'Makara', western: 'Capricorn', lord: 'Saturn', symbol: 'Sea-creature' },
      { name: 'Kumbha', western: 'Aquarius', lord: 'Saturn', symbol: 'Water pot' },
      { name: 'Meena', western: 'Pisces', lord: 'Jupiter', symbol: 'Fish' }
    ],
    grahas: {
      Sun: { sk: 'Surya', abbr: 'Su', rules: 'soul, father, authority and vitality' },
      Moon: { sk: 'Chandra', abbr: 'Mo', rules: 'mind, mother, emotions and comfort' },
      Mars: { sk: 'Mangala', abbr: 'Ma', rules: 'courage, energy, siblings and land' },
      Mercury: { sk: 'Budha', abbr: 'Me', rules: 'intellect, speech, trade and learning' },
      Jupiter: { sk: 'Guru', abbr: 'Ju', rules: 'wisdom, teachers, children and fortune' },
      Venus: { sk: 'Shukra', abbr: 'Ve', rules: 'love, art, luxury and marriage' },
      Saturn: { sk: 'Shani', abbr: 'Sa', rules: 'discipline, karma, delay and endurance' },
      Rahu: { sk: 'Rahu', abbr: 'Ra', rules: 'obsession, ambition, foreign things and illusion' },
      Ketu: { sk: 'Ketu', abbr: 'Ke', rules: 'detachment, past karma and spiritual insight' }
    },
    // [name, deity, symbol, short nature]
    nakshatras: [
      ['Ashwini', 'Ashwini Kumaras', 'horse’s head', 'swift, healing, a fresh start'],
      ['Bharani', 'Yama', 'yoni', 'endurance, transformation, carrying burdens'],
      ['Krittika', 'Agni', 'razor / flame', 'sharp, purifying, cutting through'],
      ['Rohini', 'Prajapati', 'chariot', 'growth, beauty, fertility'],
      ['Mrigashira', 'Soma', 'deer’s head', 'searching, curious, gentle'],
      ['Ardra', 'Rudra', 'teardrop', 'storms that clear, intensity'],
      ['Punarvasu', 'Aditi', 'quiver of arrows', 'renewal, return of the light'],
      ['Pushya', 'Brihaspati', 'cow’s udder / flower', 'nourishing, auspicious, protective'],
      ['Ashlesha', 'Nagas', 'coiled serpent', 'hypnotic, perceptive, guarded'],
      ['Magha', 'Pitris (ancestors)', 'throne', 'lineage, dignity, leadership'],
      ['Purva Phalguni', 'Bhaga', 'front legs of a bed', 'pleasure, rest, romance'],
      ['Uttara Phalguni', 'Aryaman', 'back legs of a bed', 'loyalty, contracts, generosity'],
      ['Hasta', 'Savitar', 'hand', 'skill, craft, cleverness'],
      ['Chitra', 'Vishvakarma', 'bright jewel', 'design, brilliance, making beautiful things'],
      ['Swati', 'Vayu', 'young sprout in the wind', 'independence, flexibility, trade'],
      ['Vishakha', 'Indra–Agni', 'triumphal arch', 'determined, goal-driven'],
      ['Anuradha', 'Mitra', 'lotus', 'friendship, devotion, success abroad'],
      ['Jyeshtha', 'Indra', 'earring / umbrella', 'seniority, protection, responsibility'],
      ['Mula', 'Nirriti', 'tied roots', 'getting to the root, uprooting'],
      ['Purva Ashadha', 'Apas (waters)', 'fan / winnowing basket', 'invincibility, conviction'],
      ['Uttara Ashadha', 'Vishvadevas', 'elephant tusk', 'lasting victory, integrity'],
      ['Shravana', 'Vishnu', 'ear / three footprints', 'listening, learning, connection'],
      ['Dhanishta', 'Vasus', 'drum', 'rhythm, wealth, music'],
      ['Shatabhisha', 'Varuna', 'empty circle', 'healing, secrets, the hundred physicians'],
      ['Purva Bhadrapada', 'Aja Ekapada', 'front of a funeral cot', 'fiery idealism, intensity'],
      ['Uttara Bhadrapada', 'Ahir Budhnya', 'back of a funeral cot / twins', 'depth, wisdom, calm control'],
      ['Revati', 'Pushan', 'fish / drum', 'safe journeys, compassion, completion']
    ],
    tithis: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'],
    yogas: ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'],
    varas: [['Ravivara', 'Sun'], ['Somavara', 'Moon'], ['Mangalavara', 'Mars'], ['Budhavara', 'Mercury'], ['Guruvara', 'Jupiter'], ['Shukravara', 'Venus'], ['Shanivara', 'Saturn']],
    dasha: {
      Ketu: 'A period of seven years associated with detachment and inner work. Traditionally, old attachments fall away and spiritual insight grows.',
      Venus: 'A period of twenty years associated with comfort, love, art and enjoyment. Relationships, marriage and beauty are traditionally in focus.',
      Sun: 'A period of six years associated with recognition, authority and a clearer sense of purpose.',
      Moon: 'A period of ten years associated with emotion, home, the mother, the public and peace of mind.',
      Mars: 'A period of seven years associated with action, courage, property, siblings and competition.',
      Rahu: 'A period of eighteen years associated with ambition, worldly desire, unusual paths and sudden changes.',
      Jupiter: 'A period of sixteen years associated with wisdom, teachers, children, faith and good fortune.',
      Saturn: 'A period of nineteen years associated with hard work, responsibility and karmic lessons. Results come slowly but traditionally last.',
      Mercury: 'A period of seventeen years associated with learning, business, writing and communication.'
    },
    // Classical gochar (transit) results counted from the Moon sign
    gocharGood: { Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11] },
    numerologyPlanets: { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Rahu', 5: 'Mercury', 6: 'Venus', 7: 'Ketu', 8: 'Saturn', 9: 'Mars' }
  };
})(typeof window !== 'undefined' ? window : globalThis);
