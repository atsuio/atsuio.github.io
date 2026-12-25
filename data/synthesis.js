/* Lookup tables that let tarot, astrology and numerology talk to each other (all offline).
 * Element of a card: Minor Arcana by suit; Major Arcana by their traditional (Golden Dawn) sign or planet. */
(function (global) {
  'use strict';
  var PLANET_ELEMENT = { Sun: 'Fire', Mars: 'Fire', Jupiter: 'Fire', Moon: 'Water', Neptune: 'Water', Pluto: 'Water', Mercury: 'Air', Uranus: 'Air', Venus: 'Earth', Saturn: 'Earth' };
  var ELEMENT_WORD = { Fire: 'drive and courage', Water: 'feeling and intuition', Air: 'thought and words', Earth: 'the practical and the physical' };
  // two elements meeting: [what happens, in one clause]
  var MEET = {
    'Fire|Fire': 'fire on fire, so the energy is hot and fast: act on it, but watch your temper',
    'Water|Water': 'water on water, so feelings run deep today: trust your gut and go gently',
    'Air|Air': 'air on air, so the mind is busy and quick: great for talking things out, less for sitting still',
    'Earth|Earth': 'earth on earth, so it’s a steady, grounded day: good for slow, real progress',
    'Air|Fire': 'air feeds fire, so ideas catch quickly: say it, then do it',
    'Earth|Water': 'water nourishes earth, so care and patience grow something real',
    'Fire|Water': 'fire meets water, which makes steam: strong feelings may cloud quick decisions, so pause before you react',
    'Air|Earth': 'air meets earth, a push-pull between ideas and what’s practical: write the plan down before you move',
    'Earth|Fire': 'fire meets earth, so ambition needs patience: steady effort beats a sprint today',
    'Air|Water': 'air over water stirs up fog: thoughts and feelings blur, so name what you feel before you decide'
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
      var a = card.name + (reversed ? ' (reversed)' : '') + ' brings ' + ce.toLowerCase() + ' energy (' + ELEMENT_WORD[ce] +
        ') under a ' + me.toLowerCase() + ' Moon in ' + moonSign + '. ' + meet.charAt(0).toUpperCase() + meet.slice(1) + '.';
      var nm = NUMBER[dayNumber] || NUMBER[1], dayName = (personal ? 'Personal' : 'Universal') + ' Day ' + dayNumber;
      var b = TONE[ce] === nm[1]
        ? 'Your ' + dayName + ' (' + nm[0] + ') points the same way, so lean in' + (reversed ? ', and look at what’s been holding this energy back.' : '.')
        : 'Your ' + dayName + ' asks for ' + nm[0] + ' instead, so the card is a tool for the day, not its whole theme' + (reversed ? '; its reversal says the timing isn’t right to force it.' : '.');
      return [a, b];
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
