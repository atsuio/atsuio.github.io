/* Lookup tables that let tarot, astrology and numerology talk to each other (all offline).
 * Element of a card: Minor Arcana by suit; Major Arcana by their traditional (Golden Dawn) sign or planet. */
(function (global) {
  'use strict';
  var PLANET_ELEMENT = { Sun: 'Fire', Mars: 'Fire', Jupiter: 'Fire', Moon: 'Water', Neptune: 'Water', Pluto: 'Water', Mercury: 'Air', Uranus: 'Air', Venus: 'Earth', Saturn: 'Earth' };
  var ELEMENT_WORD = { Fire: 'drive and courage', Water: 'feeling and intuition', Air: 'thought and words', Earth: 'the practical and the physical' };
  // two elements meeting: [what happens, in one clause]
  var MEET = {
    'Fire|Fire': 'fire meets fire, which is traditionally read as fast, hot energy that favors action and can bring impatience',
    'Water|Water': 'water meets water, which is traditionally read as deep feeling and strong intuition',
    'Air|Air': 'air meets air, which is traditionally read as an active mind, good for conversation and less suited to rest',
    'Earth|Earth': 'earth meets earth, which is traditionally read as a steady day, suited to slow and practical progress',
    'Air|Fire': 'air feeds fire, which is traditionally read as ideas that turn quickly into action',
    'Earth|Water': 'water nourishes earth, which is traditionally read as care and patience that produce results',
    'Fire|Water': 'fire meets water, which is traditionally read as strong emotion that can cloud quick decisions',
    'Air|Earth': 'air meets earth, which is traditionally read as a tension between ideas and practical limits',
    'Earth|Fire': 'fire meets earth, which is traditionally read as ambition that needs patience and steady effort',
    'Air|Water': 'air meets water, which is traditionally read as thoughts and feelings that are hard to separate'
  };

  var NUMBER = {
    1: ['beginnings', 'active'], 2: ['patience and partnership', 'receptive'], 3: ['self-expression', 'active'], 4: ['work and structure', 'receptive'],
    5: ['change and freedom', 'active'], 6: ['care and home', 'receptive'], 7: ['reflection', 'receptive'], 8: ['power and money', 'active'],
    9: ['endings and letting go', 'receptive'], 11: ['intuition', 'receptive'], 22: ['building something big', 'active'], 33: ['service and teaching', 'receptive']
  };
  var TONE = { Fire: 'active', Air: 'active', Water: 'receptive', Earth: 'receptive' };

  function cardElement(card, signs) {
    if (card.arcana !== 'major') return card.element;
    if (PLANET_ELEMENT[card.astro]) return PLANET_ELEMENT[card.astro];
    var s = (signs || []).filter(function (x) { return x.name === card.astro; })[0];
    return s ? s.element : 'Air';
  }

  /** Two sentences linking the day's card, the Moon's sign and the day's number. */
  global.Synthesis = {
    cardElement: cardElement,
    today: function (card, reversed, moonSign, signs, dayNumber, personal) {
      var ce = cardElement(card, signs), ms = (signs || []).filter(function (x) { return x.name === moonSign; })[0], me = ms ? ms.element : 'Water';
      var key = [ce, me].sort().join('|'), meet = MEET[key] || '';
      var a = card.name + (reversed ? ' (reversed)' : '') + ' carries the energy of ' + ce.toLowerCase() + ' (' + ELEMENT_WORD[ce] +
        '), and the Moon is in ' + moonSign + ', a ' + me.toLowerCase() + ' sign. In this pairing, ' + meet + '.';
      var nm = NUMBER[dayNumber] || NUMBER[1], dayName = (personal ? 'Personal' : 'Universal') + ' Day ' + dayNumber;
      var b = TONE[ce] === nm[1]
        ? 'The ' + dayName + ' is associated with ' + nm[0] + ', which agrees with the card' + (reversed ? '. The reversal suggests that this energy is blocked or delayed.' : '.')
        : 'The ' + dayName + ' is associated with ' + nm[0] + ', so the card is one part of the day rather than its main theme' + (reversed ? '. The reversal suggests that this is not the time to force it.' : '.');
      return [a, b];
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
