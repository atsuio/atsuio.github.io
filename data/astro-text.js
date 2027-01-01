/* Astrology reference text. Sign facts (element, modality, ruler, dates) are standard
 * Western astrology. Daily horoscopes are built from the real sky using the solar-house
 * (whole-sign) method that newspaper and app horoscopes are based on. */
(function (global) {
  'use strict';
  var VS = '︎'; // forces text style so Android doesn't turn glyphs into emoji
  global.AstroText = {
    signs: [
      { name: 'Aries', glyph: '♈' + VS, dates: 'Mar 21 – Apr 19', element: 'Fire', modality: 'Cardinal', ruler: 'Mars', keywords: 'bold · direct · pioneering', about: 'The first sign of the zodiac, a cardinal fire sign ruled by Mars. Its symbol is the ram. Aries is associated with courage, energy, initiative and directness. People with a strong Aries placement are described as pioneers who like to start things and act quickly. The less helpful side of the sign is impatience and impulsiveness.' },
      { name: 'Taurus', glyph: '♉' + VS, dates: 'Apr 20 – May 20', element: 'Earth', modality: 'Fixed', ruler: 'Venus', keywords: 'steady · sensual · loyal', about: 'A fixed earth sign ruled by Venus. Its symbol is the bull. Taurus is associated with stability, patience, comfort and the physical senses. People with a strong Taurus placement are described as loyal, practical and fond of beauty and good food. The less helpful side of the sign is stubbornness and resistance to change.' },
      { name: 'Gemini', glyph: '♊' + VS, dates: 'May 21 – Jun 20', element: 'Air', modality: 'Mutable', ruler: 'Mercury', keywords: 'curious · quick · social', about: 'A mutable air sign ruled by Mercury. Its symbol is the twins. Gemini is associated with curiosity, communication, learning and variety. People with a strong Gemini placement are described as quick, social and interested in many things at once. The less helpful side of the sign is restlessness and a lack of focus.' },
      { name: 'Cancer', glyph: '♋' + VS, dates: 'Jun 21 – Jul 22', element: 'Water', modality: 'Cardinal', ruler: 'Moon', keywords: 'protective · intuitive · tender', about: 'A cardinal water sign ruled by the Moon. Its symbol is the crab. Cancer is associated with home, family, emotion, memory and protection. People with a strong Cancer placement are described as caring and intuitive, with a strong attachment to the people they love. The less helpful side of the sign is moodiness and defensiveness.' },
      { name: 'Leo', glyph: '♌' + VS, dates: 'Jul 23 – Aug 22', element: 'Fire', modality: 'Fixed', ruler: 'Sun', keywords: 'radiant · generous · proud', about: 'A fixed fire sign ruled by the Sun. Its symbol is the lion. Leo is associated with creativity, confidence, generosity and self-expression. People with a strong Leo placement are described as warm and expressive, and they enjoy being recognized. The less helpful side of the sign is pride and a need for attention.' },
      { name: 'Virgo', glyph: '♍' + VS, dates: 'Aug 23 – Sep 22', element: 'Earth', modality: 'Mutable', ruler: 'Mercury', keywords: 'precise · helpful · analytical', about: 'A mutable earth sign ruled by Mercury. Its symbol is the maiden. Virgo is associated with precision, service, analysis and health. People with a strong Virgo placement are described as careful and helpful, and they notice details that others miss. The less helpful side of the sign is worry and excessive self-criticism.' },
      { name: 'Libra', glyph: '♎' + VS, dates: 'Sep 23 – Oct 22', element: 'Air', modality: 'Cardinal', ruler: 'Venus', keywords: 'fair · charming · harmonious', about: 'A cardinal air sign ruled by Venus. Its symbol is the scales. Libra is associated with balance, fairness, partnership and beauty. People with a strong Libra placement are described as diplomatic and sociable, and they consider every side of a question. The less helpful side of the sign is indecision and avoiding conflict.' },
      { name: 'Scorpio', glyph: '♏' + VS, dates: 'Oct 23 – Nov 21', element: 'Water', modality: 'Fixed', ruler: 'Pluto (trad. Mars)', keywords: 'intense · loyal · transformative', about: 'A fixed water sign ruled by Pluto in modern astrology and by Mars in traditional astrology. Its symbol is the scorpion. Scorpio is associated with intensity, depth, privacy and transformation. People with a strong Scorpio placement are described as loyal and perceptive, with strong emotions. The less helpful side of the sign is jealousy and secrecy.' },
      { name: 'Sagittarius', glyph: '♐' + VS, dates: 'Nov 22 – Dec 21', element: 'Fire', modality: 'Mutable', ruler: 'Jupiter', keywords: 'adventurous · honest · free', about: 'A mutable fire sign ruled by Jupiter. Its symbol is the archer. Sagittarius is associated with travel, philosophy, freedom and honesty. People with a strong Sagittarius placement are described as optimistic explorers who look for meaning. The less helpful side of the sign is bluntness and restlessness.' },
      { name: 'Capricorn', glyph: '♑' + VS, dates: 'Dec 22 – Jan 19', element: 'Earth', modality: 'Cardinal', ruler: 'Saturn', keywords: 'ambitious · disciplined · patient', about: 'A cardinal earth sign ruled by Saturn. Its symbol is the sea-goat. Capricorn is associated with ambition, discipline, responsibility and long-term planning. People with a strong Capricorn placement are described as patient and hardworking, with respect for structure. The less helpful side of the sign is rigidity and pessimism.' },
      { name: 'Aquarius', glyph: '♒' + VS, dates: 'Jan 20 – Feb 18', element: 'Air', modality: 'Fixed', ruler: 'Uranus (trad. Saturn)', keywords: 'original · independent · visionary', about: 'A fixed air sign ruled by Uranus in modern astrology and by Saturn in traditional astrology. Its symbol is the water bearer. Aquarius is associated with originality, independence, community and new ideas. People with a strong Aquarius placement are described as inventive and concerned with society as a whole. The less helpful side of the sign is detachment and stubbornness.' },
      { name: 'Pisces', glyph: '♓' + VS, dates: 'Feb 19 – Mar 20', element: 'Water', modality: 'Mutable', ruler: 'Neptune (trad. Jupiter)', keywords: 'dreamy · empathic · imaginative', about: 'A mutable water sign ruled by Neptune in modern astrology and by Jupiter in traditional astrology. Its symbol is two fish. Pisces is associated with imagination, empathy, dreams and spirituality. People with a strong Pisces placement are described as sensitive and compassionate, with a rich inner life. The less helpful side of the sign is escapism and weak boundaries.' }
    ],
    bodies: {
      Sun: { glyph: '☉' + VS, rules: 'identity, vitality and purpose' },
      Moon: { glyph: '☽' + VS, rules: 'feelings, needs and instincts' },
      Mercury: { glyph: '☿' + VS, rules: 'thinking, talking and travel' },
      Venus: { glyph: '♀' + VS, rules: 'love, beauty and money' },
      Mars: { glyph: '♂' + VS, rules: 'drive, desire and conflict' },
      Jupiter: { glyph: '♃' + VS, rules: 'growth, luck and belief' },
      Saturn: { glyph: '♄' + VS, rules: 'discipline, limits and time' },
      Uranus: { glyph: '♅' + VS, rules: 'change, freedom and surprise' },
      Neptune: { glyph: '♆' + VS, rules: 'dreams, intuition and illusion' },
      Pluto: { glyph: '♇' + VS, rules: 'power, depth and rebirth' }
    },
    // House themes, used as "the Moon is lighting up your Nth house"
    houses: [
      { topic: 'self-image', moon: 'The Moon is in your first house. Traditionally, this brings attention to the self, appearance and mood. Feelings tend to show openly.', month: 'The Sun is in your first solar house. Traditionally, this is the start of a personal year: a time of renewal and new plans.' },
      { topic: 'money & values', moon: 'The Moon is in your second house. Traditionally, this brings attention to money, possessions, comfort and personal values.', month: 'The Sun is in your second solar house. Traditionally, this month brings attention to income, possessions and self-worth.' },
      { topic: 'messages & mind', moon: 'The Moon is in your third house. Traditionally, this brings attention to communication, short trips, learning and everyday contact with others.', month: 'The Sun is in your third solar house. Traditionally, this month brings attention to learning, writing, siblings and the local area.' },
      { topic: 'home & roots', moon: 'The Moon is in your fourth house. Traditionally, this brings attention to home, family and private time. It is associated with a need for rest.', month: 'The Sun is in your fourth solar house. Traditionally, this month brings attention to home, family and emotional foundations.' },
      { topic: 'joy & creativity', moon: 'The Moon is in your fifth house. Traditionally, this brings attention to pleasure, creativity, romance and play.', month: 'The Sun is in your fifth solar house. Traditionally, this month brings attention to romance, creativity and enjoyment.' },
      { topic: 'work & health', moon: 'The Moon is in your sixth house. Traditionally, this brings attention to daily work, routines and health.', month: 'The Sun is in your sixth solar house. Traditionally, this month brings attention to daily work, health and routines.' },
      { topic: 'partnership', moon: 'The Moon is in your seventh house. Traditionally, this brings attention to partners and to one-to-one relationships.', month: 'The Sun is in your seventh solar house. Traditionally, this month brings attention to relationships and partnerships.' },
      { topic: 'depth & shared resources', moon: 'The Moon is in your eighth house. Traditionally, this brings attention to deep feelings, trust, intimacy and shared money.', month: 'The Sun is in your eighth solar house. Traditionally, this month brings attention to close bonds, shared money and endings.' },
      { topic: 'horizons', moon: 'The Moon is in your ninth house. Traditionally, this brings attention to travel, study, beliefs and new ideas.', month: 'The Sun is in your ninth solar house. Traditionally, this month brings attention to travel, study and beliefs.' },
      { topic: 'career & reputation', moon: 'The Moon is in your tenth house. Traditionally, this brings attention to work, reputation and public image.', month: 'The Sun is in your tenth solar house. Traditionally, this month brings attention to career, ambition and public image.' },
      { topic: 'friends & future', moon: 'The Moon is in your eleventh house. Traditionally, this brings attention to friends, groups, community and plans for the future.', month: 'The Sun is in your eleventh solar house. Traditionally, this month brings attention to friends, groups and future goals.' },
      { topic: 'rest & the unseen', moon: 'The Moon is in your twelfth house. Traditionally, this is a quiet day associated with rest, reflection, dreams and private matters.', month: 'The Sun is in your twelfth solar house. Traditionally, this is a reflective month associated with rest and finishing old matters before the next birthday season.' }
    ],
    venus: ['Associated with charm and attraction.', 'Associated with pleasure in money, comfort and beautiful things.', 'Associated with kind words and easy conversation.', 'Associated with affection at home and in the family.', 'Associated with romance, pleasure and creativity.', 'Associated with good relations at work.', 'Associated with harmony in partnerships.', 'Associated with deep attraction and intimacy.', 'Associated with love of travel and new experiences.', 'Associated with appreciation for work and public image.', 'Associated with warmth among friends and groups.', 'Associated with private feelings and hidden affection.'],
    mars: ['Associated with high energy and initiative.', 'Associated with effort around money and income.', 'Associated with sharp words and quick debates.', 'Associated with tension or energy at home.', 'Associated with pursuing desires and competition.', 'Associated with productive work.', 'Associated with friction in partnerships.', 'Associated with intensity in shared matters.', 'Associated with restlessness and a wish for something new.', 'Associated with strong ambition at work.', 'Associated with action in groups and causes.', 'Associated with work done out of sight.'],
    moonSign: {
      Aries: 'The Moon in Aries is associated with quick reactions, impatience and new starts.',
      Taurus: 'The Moon in Taurus is associated with calm, comfort and a wish for stability.',
      Gemini: 'The Moon in Gemini is associated with curiosity, conversation and distraction.',
      Cancer: 'The Moon in Cancer is associated with strong feelings, home and care for others.',
      Leo: 'The Moon in Leo is associated with warmth, expression and a wish to be noticed.',
      Virgo: 'The Moon in Virgo is associated with practical tasks, order and attention to detail.',
      Libra: 'The Moon in Libra is associated with a wish for harmony, teamwork and beauty.',
      Scorpio: 'The Moon in Scorpio is associated with deep, private feelings and strong instincts.',
      Sagittarius: 'The Moon in Sagittarius is associated with optimism, restlessness and new experiences.',
      Capricorn: 'The Moon in Capricorn is associated with focus, seriousness and work.',
      Aquarius: 'The Moon in Aquarius is associated with independence, new ideas and some emotional distance.',
      Pisces: 'The Moon in Pisces is associated with sensitivity, imagination, rest and intuition.'
    },
    phases: {
      'New Moon': 'Traditionally a time for setting intentions and starting things quietly.',
      'Waxing Crescent': 'Traditionally a time for the first steps toward new plans.',
      'First Quarter': 'Traditionally a time of decisions and effort against resistance.',
      'Waxing Gibbous': 'Traditionally a time for refining and adjusting plans before they are complete.',
      'Full Moon': 'Traditionally a time when things become visible, and a time for celebration and release.',
      'Waning Gibbous': 'Traditionally a time for sharing what has been learned and for gratitude.',
      'Last Quarter': 'Traditionally a time for letting go of what did not work.',
      'Waning Crescent': 'Traditionally a time for rest before the next cycle begins.'
    },
    retro: {
      Mercury: 'Mercury is retrograde. Astrologers associate this with misunderstandings, delays and technical problems, so messages and plans are traditionally checked twice.',
      Venus: 'Venus is retrograde. Astrologers associate this with old relationships and old values returning, and traditionally advise against major changes in appearance or money.',
      Mars: 'Mars is retrograde. Astrologers associate this with energy turning inward and with revising plans instead of starting conflicts.',
      Jupiter: 'Jupiter is retrograde. Astrologers associate this with inner growth before outer growth.',
      Saturn: 'Saturn is retrograde. Astrologers associate this with reviewing commitments and existing structures.',
      Uranus: 'Uranus is retrograde. Astrologers associate this with changes that develop slowly and out of sight.',
      Neptune: 'Neptune is retrograde. Astrologers associate this with illusions fading and the truth becoming clearer.',
      Pluto: 'Pluto is retrograde. Astrologers associate this with slow, deep inner change.'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
