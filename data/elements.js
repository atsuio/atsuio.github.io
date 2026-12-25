/* The five element cards: Fire, Water, Air, Earth and Spirit. Every deck draws them in its own style.
 * The four elements match the tarot suits and the zodiac's elements. Spirit (aether, the fifth element)
 * stands for what joins them, and the Major Arcana that rule planets rather than signs count as Spirit. */
(function (global) {
  'use strict';
  var E = [
    { id: 'fire', name: 'Fire', suit: 'Wands', signs: 'Aries · Leo · Sagittarius', quality: 'hot and dry',
      keywords: 'passion · will · courage', gift: 'Drive, inspiration and the nerve to begin. Fire turns a want into a move.',
      shadow: 'Burnout, impatience and temper. Too much fire scorches what it meant to warm.',
      today: 'Act on the thing you keep talking about. Start it before you feel ready.' },
    { id: 'water', name: 'Water', suit: 'Cups', signs: 'Cancer · Scorpio · Pisces', quality: 'cold and wet',
      keywords: 'feeling · intuition · love', gift: 'Empathy, emotional honesty and the pull of the heart. Water finds the way around anything.',
      shadow: 'Moodiness, drowning in feelings, taking on other people’s weather as your own.',
      today: 'Let yourself feel it fully, then let it move through. Trust your gut over the facts today.' },
    { id: 'air', name: 'Air', suit: 'Swords', signs: 'Gemini · Libra · Aquarius', quality: 'hot and wet',
      keywords: 'mind · truth · words', gift: 'Clear thinking, honest words and fresh perspective. Air cuts through confusion.',
      shadow: 'Overthinking, cold logic and words used as weapons.',
      today: 'Say the true thing kindly. Write it down, talk it out, decide.' },
    { id: 'earth', name: 'Earth', suit: 'Pentacles', signs: 'Taurus · Virgo · Capricorn', quality: 'cold and dry',
      keywords: 'body · work · money', gift: 'Patience, skill and things that last. Earth makes ideas real.',
      shadow: 'Stuckness, stubbornness and holding on too tight to what’s safe.',
      today: 'Do one practical thing for your body, your home or your money. Small and steady counts.' },
    { id: 'spirit', name: 'Spirit', suit: 'Major Arcana', signs: 'the planets and the luminaries', quality: 'the fifth element',
      keywords: 'meaning · fate · the bigger picture', gift: 'The thread through the other four: purpose, faith and turning points.',
      shadow: 'Losing your footing in the everyday while chasing the big picture.',
      today: 'Step back and ask what this season of your life is for. Something bigger is at work.' }
  ];
  var SIGN_EL = { Aries: 'fire', Leo: 'fire', Sagittarius: 'fire', Cancer: 'water', Scorpio: 'water', Pisces: 'water',
    Gemini: 'air', Libra: 'air', Aquarius: 'air', Taurus: 'earth', Virgo: 'earth', Capricorn: 'earth' };
  var SUIT_EL = { wands: 'fire', cups: 'water', swords: 'air', pentacles: 'earth' };

  global.Elements = {
    list: E,
    byId: function (id) { for (var i = 0; i < E.length; i++) if (E[i].id === id) return E[i]; return null; },
    // which element a tarot card belongs to (Majors by their sign; planet cards count as Spirit)
    ofCard: function (card) {
      if (!card) return null;
      if (card.suit) return SUIT_EL[card.suit];
      return SIGN_EL[card.astro] || 'spirit';
    },
    // the same element all day for the same person
    daily: function (dateKey, person) {
      var s = 'el|' + dateKey + '|' + (person || ''), h = 2166136261;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return E[(h >>> 0) % E.length];
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
