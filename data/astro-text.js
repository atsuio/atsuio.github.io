/* Astrology reference text. Sign facts (element, modality, ruler, dates) are standard
 * Western astrology. Daily horoscopes are built from the real sky using the solar-house
 * (whole-sign) method that newspaper and app horoscopes are based on. */
(function (global) {
  'use strict';
  var VS = '︎'; // forces text style so Android doesn't turn glyphs into emoji
  global.AstroText = {
    signs: [
      { name: 'Aries', glyph: '♈' + VS, dates: 'Mar 21 – Apr 19', element: 'Fire', modality: 'Cardinal', ruler: 'Mars', keywords: 'bold · direct · pioneering', about: 'The starter of the zodiac. Aries acts first, leads with courage, and burns brightest at the beginning of things.' },
      { name: 'Taurus', glyph: '♉' + VS, dates: 'Apr 20 – May 20', element: 'Earth', modality: 'Fixed', ruler: 'Venus', keywords: 'steady · sensual · loyal', about: 'Grounded and patient. Taurus builds slowly, values comfort and beauty, and does not move until it is ready.' },
      { name: 'Gemini', glyph: '♊' + VS, dates: 'May 21 – Jun 20', element: 'Air', modality: 'Mutable', ruler: 'Mercury', keywords: 'curious · quick · social', about: 'The messenger. Gemini collects ideas and people, talks it all through, and keeps many doors open.' },
      { name: 'Cancer', glyph: '♋' + VS, dates: 'Jun 21 – Jul 22', element: 'Water', modality: 'Cardinal', ruler: 'Moon', keywords: 'protective · intuitive · tender', about: 'The keeper of home. Cancer feels deeply, protects its people fiercely, and remembers everything.' },
      { name: 'Leo', glyph: '♌' + VS, dates: 'Jul 23 – Aug 22', element: 'Fire', modality: 'Fixed', ruler: 'Sun', keywords: 'radiant · generous · proud', about: 'The performer with a big heart. Leo creates, leads warmly, and wants its light to be seen.' },
      { name: 'Virgo', glyph: '♍' + VS, dates: 'Aug 23 – Sep 22', element: 'Earth', modality: 'Mutable', ruler: 'Mercury', keywords: 'precise · helpful · analytical', about: 'The craftsperson. Virgo improves things, notices details others miss, and shows love by being useful.' },
      { name: 'Libra', glyph: '♎' + VS, dates: 'Sep 23 – Oct 22', element: 'Air', modality: 'Cardinal', ruler: 'Venus', keywords: 'fair · charming · harmonious', about: 'The balancer. Libra seeks beauty, fairness and partnership, and weighs every side.' },
      { name: 'Scorpio', glyph: '♏' + VS, dates: 'Oct 23 – Nov 21', element: 'Water', modality: 'Fixed', ruler: 'Pluto (trad. Mars)', keywords: 'intense · loyal · transformative', about: 'The deep diver. Scorpio wants the truth under the surface and transforms through intensity.' },
      { name: 'Sagittarius', glyph: '♐' + VS, dates: 'Nov 22 – Dec 21', element: 'Fire', modality: 'Mutable', ruler: 'Jupiter', keywords: 'adventurous · honest · free', about: 'The explorer. Sagittarius chases meaning, distance and big ideas, and says what it thinks.' },
      { name: 'Capricorn', glyph: '♑' + VS, dates: 'Dec 22 – Jan 19', element: 'Earth', modality: 'Cardinal', ruler: 'Saturn', keywords: 'ambitious · disciplined · patient', about: 'The climber. Capricorn plays the long game, respects structure, and earns everything it has.' },
      { name: 'Aquarius', glyph: '♒' + VS, dates: 'Jan 20 – Feb 18', element: 'Air', modality: 'Fixed', ruler: 'Uranus (trad. Saturn)', keywords: 'original · independent · visionary', about: 'The rebel with a cause. Aquarius thinks ahead of its time and cares about the collective.' },
      { name: 'Pisces', glyph: '♓' + VS, dates: 'Feb 19 – Mar 20', element: 'Water', modality: 'Mutable', ruler: 'Neptune (trad. Jupiter)', keywords: 'dreamy · empathic · imaginative', about: 'The dreamer. Pisces dissolves boundaries, feels everything, and lives close to the imagination.' }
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
      { topic: 'self-image', moon: 'The spotlight is on you. Your mood is easy to read today, so lead with how you want to feel.', month: 'It’s your season. Renew yourself and set the tone for the year ahead.' },
      { topic: 'money & values', moon: 'Your attention turns to money, comfort and what you value. Take care of something practical.', month: 'Focus on income, possessions and self-worth this month.' },
      { topic: 'messages & mind', moon: 'Your mind is busy. Conversations, texts and short trips carry the day.', month: 'A month for learning, writing, siblings and your neighborhood.' },
      { topic: 'home & roots', moon: 'You need your nest. Rest, family and private time recharge you today.', month: 'Home, family and your emotional foundations take center stage.' },
      { topic: 'joy & creativity', moon: 'Play is productive today. Make something, flirt, or do it just for fun.', month: 'Romance, creativity and fun are highlighted this month.' },
      { topic: 'work & health', moon: 'A good day to get organized. Small routines and healthy habits pay off.', month: 'Daily work, health and routines need your attention.' },
      { topic: 'partnership', moon: 'Other people mirror you today. Partnerships and one-on-ones matter.', month: 'Relationships and partnerships are the month’s main story.' },
      { topic: 'depth & shared resources', moon: 'Feelings run deep. Trust, intimacy and shared money come up.', month: 'A month for deep bonds, shared money and letting go.' },
      { topic: 'horizons', moon: 'You want something bigger, like a new idea, place or perspective.', month: 'Travel, study and big-picture beliefs open up this month.' },
      { topic: 'career & reputation', moon: 'Eyes are on your work today. Show up and be seen doing it well.', month: 'Career, ambition and public image are in focus.' },
      { topic: 'friends & future', moon: 'Your people matter today. Reach out to friends and your community.', month: 'Friends, groups and future goals light up this month.' },
      { topic: 'rest & the unseen', moon: 'A quiet, inward day. Rest, reflect and listen to your dreams.', month: 'A reflective month. Rest and close out the old before your season begins.' }
    ],
    venus: ['Your charm is turned up.', 'Money and comfort feel good.', 'Sweet words come easily.', 'Love shows up at home.', 'Romance and fun are favored.', 'Small kindnesses at work go far.', 'Partnerships feel easier.', 'Attraction runs deep.', 'Love likes adventure now.', 'Your work gets appreciated.', 'Friends bring good feelings.', 'Secret crushes and soft feelings.'],
    mars: ['Your energy is high, so use it.', 'Push for the money you’re owed.', 'Words get sharp, so pick them well.', 'Tension at home needs an outlet.', 'Go after what you want.', 'Channel drive into getting things done.', 'Watch for clashes with partners.', 'Intensity in shared matters.', 'Restless for something new.', 'Ambition is fired up.', 'Fight for a group cause.', 'Work behind the scenes.'],
    moonSign: {
      Aries: 'Quick tempers and quick starts. It’s a good day to begin something.',
      Taurus: 'Slow down and enjoy something comforting. Stability feels good.',
      Gemini: 'Chatty and curious. Ideas come fast, and so do distractions.',
      Cancer: 'Feelings are close to the surface. Nurture yourself and others.',
      Leo: 'Warm and expressive. People want to be seen, so let them.',
      Virgo: 'Practical and tidy. Fix the small things.',
      Libra: 'People want harmony. Good for teamwork and beauty.',
      Scorpio: 'Deep and private. Feelings run strong, so trust your gut.',
      Sagittarius: 'Restless and optimistic. Say yes to something new.',
      Capricorn: 'Focused and serious. Good for getting work done.',
      Aquarius: 'Detached and inventive. Think outside the box.',
      Pisces: 'Dreamy and sensitive. Rest, create and let intuition lead.'
    },
    phases: {
      'New Moon': 'Set intentions. Plant seeds quietly.',
      'Waxing Crescent': 'Take the first steps toward what you set in motion.',
      'First Quarter': 'Push through resistance. Decide and act.',
      'Waxing Gibbous': 'Refine and adjust. You’re almost there.',
      'Full Moon': 'Things come to light. Celebrate, release, and see clearly.',
      'Waning Gibbous': 'Share what you’ve learned. Give thanks.',
      'Last Quarter': 'Let go of what didn’t work. Clear space.',
      'Waning Crescent': 'Rest and surrender before the next cycle.'
    },
    retro: {
      Mercury: 'Mercury is retrograde. Double-check messages, back up files, and revisit old plans.',
      Venus: 'Venus is retrograde. Exes and old values resurface. Hold off on big beauty or money changes.',
      Mars: 'Mars is retrograde. Energy turns inward. Rework plans rather than starting fights.',
      Jupiter: 'Jupiter is retrograde. Growth happens inside before it shows outside.',
      Saturn: 'Saturn is retrograde. Review your commitments and the structures you’ve built.',
      Uranus: 'Uranus is retrograde. Changes brew quietly under the surface.',
      Neptune: 'Neptune is retrograde. Illusions fade and the truth gets clearer.',
      Pluto: 'Pluto is retrograde. Deep inner transformation is underway.'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
