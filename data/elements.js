/* The five element cards: Fire, Water, Air, Earth and Spirit. Every deck draws them in its own style.
 * The four elements match the tarot suits and the zodiac's elements. Spirit (aether, the fifth element)
 * stands for what joins them, and the Major Arcana that rule planets rather than signs count as Spirit. */
(function (global) {
  'use strict';
  var E = [
    { id: 'fire', name: 'Fire', suit: 'Wands', signs: 'Aries · Leo · Sagittarius', quality: 'hot and dry',
      keywords: 'passion · will · courage', gift: 'Drive, inspiration and the courage to begin. Fire is the element that turns desire into action.',
      shadow: 'Burnout, impatience and anger. In excess, fire harms what it was meant to warm.',
      today: 'A day associated with action and new starts. Fire favors beginning a plan that has been waiting.' },
    { id: 'water', name: 'Water', suit: 'Cups', signs: 'Cancer · Scorpio · Pisces', quality: 'cold and wet',
      keywords: 'feeling · intuition · love', gift: 'Empathy, emotional honesty and the pull of the heart. Water adapts and finds a way around obstacles.',
      shadow: 'Moodiness, being overwhelmed by feelings, and taking on the emotions of others.',
      today: 'A day associated with feeling and intuition. Water favors listening to instinct and letting emotions pass.' },
    { id: 'air', name: 'Air', suit: 'Swords', signs: 'Gemini · Libra · Aquarius', quality: 'hot and wet',
      keywords: 'mind · truth · words', gift: 'Clear thinking, honest words and new perspectives. Air is the element of clarity.',
      shadow: 'Overthinking, cold logic and words used to hurt.',
      today: 'A day associated with thought and speech. Air favors honest conversation, writing and decisions.' },
    { id: 'earth', name: 'Earth', suit: 'Pentacles', signs: 'Taurus · Virgo · Capricorn', quality: 'cold and dry',
      keywords: 'body · work · money', gift: 'Patience, skill and lasting results. Earth is the element that makes ideas real.',
      shadow: 'Stagnation, stubbornness and holding too tightly to what is safe.',
      today: 'A day associated with practical matters. Earth favors small, steady work on the body, the home or finances.' },
    { id: 'spirit', name: 'Spirit', suit: 'Major Arcana', signs: 'the planets and the luminaries', quality: 'the fifth element',
      keywords: 'meaning · fate · the bigger picture', gift: 'The thread through the other four: purpose, faith and turning points.',
      shadow: 'Losing touch with daily life while focusing on the larger picture.',
      today: 'A day associated with meaning and turning points. Spirit favors reflection on the purpose of the current period.' }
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
