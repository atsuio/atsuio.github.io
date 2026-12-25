/* The 78-card tarot deck. This is the "font" — every theme pack draws these same cards.
 * Meanings follow the traditional Rider–Waite–Smith reading tradition, written in plain modern English.
 * Card ids are what theme art files are named after: major-00 … major-21, wands-01 … wands-14, etc.
 */
(function (global) {
  'use strict';
  // [name, astro correspondence (Golden Dawn), keywords, upright, reversed]
  var MAJOR = [
    ['The Fool', 'Uranus', 'beginnings · leap of faith · freedom', 'A clean start. Step forward with curiosity before you have every answer.', 'Hesitation or recklessness. Check whether fear is holding you back, or whether you are jumping without looking.'],
    ['The Magician', 'Mercury', 'skill · will · making it real', 'You already have the tools. Focus your intent and act on it.', 'Scattered energy or a hidden agenda. Be honest about your motives and finish what you start.'],
    ['The High Priestess', 'Moon', 'intuition · secrets · inner knowing', 'Get quiet and listen. The answer is already inside you, not out there.', 'Ignoring your gut, or secrets kept too long. Something wants to come to the surface.'],
    ['The Empress', 'Venus', 'abundance · nurture · creativity', 'A season of growth. Feed what you love and let it bloom.', 'Overgiving or creative block. Pour some of that care back into yourself.'],
    ['The Emperor', 'Aries', 'structure · authority · stability', 'Build the framework. Clear rules and steady leadership create safety.', 'Control turning rigid, or no structure at all. Look at how power is being used.'],
    ['The Hierophant', 'Taurus', 'tradition · teaching · belonging', 'Learn from those who came before. Shared beliefs and proven paths serve you now.', 'Outgrowing old rules. It may be time to question the system and find your own way.'],
    ['The Lovers', 'Gemini', 'union · choice · alignment', 'A meaningful connection or a choice that defines you. Choose what matches your values.', 'Misalignment or a choice you keep avoiding. Head and heart are pulling in different directions.'],
    ['The Chariot', 'Cancer', 'drive · determination · victory', 'Pull opposing forces together and charge ahead. Momentum is on your side.', 'Losing direction or forcing it. Take the reins back before you push harder.'],
    ['Strength', 'Leo', 'courage · patience · gentle power', 'Quiet strength wins here. Meet the wild thing with calm, not force.', 'Self-doubt or raw emotion running the show. Be gentle with yourself and regroup.'],
    ['The Hermit', 'Virgo', 'solitude · reflection · inner guidance', 'Step back from the noise. Time alone shows you what matters.', 'Isolation that has gone too far, or refusing to look inward. Reconnect, or finally sit with it.'],
    ['Wheel of Fortune', 'Jupiter', 'cycles · luck · turning points', 'The wheel is turning. Change is coming, so move with it.', 'A rough turn of the cycle. Resist less and look for what you can control.'],
    ['Justice', 'Libra', 'truth · fairness · consequences', 'Cause and effect are in play. Act with integrity and the scales will balance.', 'Unfairness or dodging accountability. Be honest, starting with yourself.'],
    ['The Hanged Man', 'Neptune', 'pause · surrender · new perspective', 'Stop pushing. Hanging still for a while lets you see things differently.', 'Stalling for no reason, or a sacrifice that is not paying off. Decide and move.'],
    ['Death', 'Scorpio', 'endings · transformation · release', 'Something is ending so something new can begin. Let it go cleanly.', 'Clinging to what is already over. The change is coming either way.'],
    ['Temperance', 'Sagittarius', 'balance · patience · blending', 'Mix the right amounts. Moderation and patience create something better than either extreme.', 'Excess or imbalance. Something is out of proportion and needs rebalancing.'],
    ['The Devil', 'Capricorn', 'attachment · temptation · shadow', 'Look at what has a hold on you. The chains are looser than they feel.', 'Breaking free. You are seeing the pattern clearly and starting to release it.'],
    ['The Tower', 'Mars', 'upheaval · revelation · sudden change', 'What was built on a weak base comes down. It is jarring, but it clears the ground.', 'Avoiding a necessary collapse, or the aftershock fading. Rebuild on something truer.'],
    ['The Star', 'Aquarius', 'hope · healing · renewal', 'After the storm comes calm. Trust that things are getting better.', 'Losing faith or feeling disconnected. Small acts of hope will refill the well.'],
    ['The Moon', 'Pisces', 'illusion · dreams · the unknown', 'Not everything is as it seems. Move carefully and trust your instincts in the dark.', 'Confusion lifting. Fears are shrinking as the truth comes into view.'],
    ['The Sun', 'Sun', 'joy · success · clarity', 'Warmth, confidence and good news. Let yourself be seen.', 'Joy that is clouded or delayed. The light is still there, so look for it.'],
    ['Judgement', 'Pluto', 'awakening · reckoning · calling', 'A wake-up call. Rise, take stock honestly, and answer what is calling you.', 'Self-judgement or ignoring the call. Forgive yourself and listen.'],
    ['The World', 'Saturn', 'completion · wholeness · arrival', 'A cycle is complete. Celebrate how far you have come before the next chapter.', 'Loose ends. You are almost there, so finish it.']
  ];
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

  var SUITS = {
    wands: { name: 'Wands', element: 'Fire', domain: 'passion, action and ambition', cards: [
      ['inspiration · spark · potential', 'A new spark of passion or an idea worth chasing. Act while it is hot.', 'A delayed start or lost spark. Wait for the right moment or find what excites you again.'],
      ['planning · decisions · vision', 'You can see the bigger picture. Plan the next move before you leave your comfort zone.', 'Fear of the unknown or poor planning. Commit to a direction.'],
      ['expansion · foresight · progress', 'Your efforts are starting to pay off. Look ahead, because more is coming.', 'Delays or obstacles to growth. Revisit the plan instead of giving up.'],
      ['celebration · home · milestones', 'A joyful milestone and a sense of home. Celebrate with your people.', 'Tension at home or a celebration on hold. Look for where you belong.'],
      ['conflict · competition · friction', 'Clashing egos and competing ideas. Healthy rivalry can sharpen you.', 'Avoiding conflict or ending a pointless fight. Find common ground.'],
      ['victory · recognition · confidence', 'Public success. Your win is seen, so enjoy it.', 'Ego or fear of failure. Success that rests on approval feels fragile.'],
      ['defense · perseverance · standing ground', 'Hold your position. You are on the high ground, so defend it.', 'Feeling overwhelmed or giving in. Pick which battles are worth fighting.'],
      ['speed · movement · news', 'Things move fast. Messages arrive and plans take off.', 'Delays, frustration or rushing too much. Slow down and realign.'],
      ['resilience · persistence · last stretch', 'Battle-worn but still standing. One more push.', 'Exhaustion or paranoia. You may need to rest, or ask for help.'],
      ['burden · responsibility · overload', 'You are carrying too much. Success came with weight.', 'Setting the load down. Delegate or drop what is not yours.'],
      ['curiosity · discovery · free spirit', 'An eager new interest or exciting news. Explore it.', 'Lack of direction or an idea that fizzles. Ground the enthusiasm.'],
      ['energy · adventure · impulsiveness', 'Bold action and adventure. Charge forward.', 'Haste, frustration or scattered energy. Look before you leap.'],
      ['confidence · warmth · determination', 'Magnetic, warm confidence. Own your power and lead with heart.', 'Insecurity or jealousy. Reconnect with what makes you shine.'],
      ['leadership · vision · entrepreneurship', 'Visionary leadership. Take charge of the big picture.', 'Impulsive or domineering leadership. Expectations may be too high.']
    ] },
    cups: { name: 'Cups', element: 'Water', domain: 'emotions, love and relationships', cards: [
      ['new feelings · love · intuition', 'An overflowing heart. New love, compassion or creativity arrives.', 'Blocked or repressed emotions. Care for yourself first.'],
      ['partnership · attraction · mutual respect', 'A connection between equals. Attraction and understanding flow both ways.', 'Imbalance or a break in communication. Reconnect honestly.'],
      ['friendship · community · celebration', 'Good friends and shared joy. Gather and celebrate.', 'Overindulgence or a third party causing tension. Watch the group dynamics.'],
      ['apathy · contemplation · reevaluation', 'Bored or withdrawn, you may be missing what is being offered. Look up.', 'Waking up to new possibilities. You are ready to engage again.'],
      ['loss · grief · regret', 'Mourning what spilled. Grieve it, then notice what is still standing.', 'Acceptance and moving on. Forgiveness is starting to happen.'],
      ['nostalgia · innocence · memories', 'Sweet memories and innocent joy. Reconnect with your inner child.', 'Stuck in the past. Live now, not then.'],
      ['choices · fantasy · illusion', 'Lots of options, not all of them real. Separate the dream from the plan.', 'Clarity arrives. Choose one and commit.'],
      ['walking away · searching · letting go', 'Leaving behind what no longer fulfills you, even if it looks fine on paper.', 'Fear of leaving or drifting without purpose. Know why you stay or go.'],
      ['contentment · wishes · satisfaction', 'The wish card. Emotional satisfaction and something you hoped for.', 'Smugness or a wish that does not satisfy. Look deeper for fulfillment.'],
      ['harmony · family · happily ever after', 'Emotional fulfillment and a loving home. Things align.', 'Disconnection at home or unrealistic ideals. Value what is real.'],
      ['creative offers · sensitivity · intuitive messages', 'A sweet surprise or creative idea. Stay open and playful.', 'Emotional immaturity or a creative block. Let the feelings mature.'],
      ['romance · charm · following the heart', 'A romantic offer or invitation. Follow your heart with grace.', 'Moodiness or unrealistic romance. Check that the fantasy matches reality.'],
      ['compassion · emotional security · intuition', 'Deep empathy and calm intuition. Hold space for yourself and others.', 'Emotional overwhelm or codependence. Protect your inner well.'],
      ['emotional balance · diplomacy · calm', 'Steady and compassionate. Lead with emotional maturity.', 'Moodiness or manipulation. Keep your feelings in check without suppressing them.']
    ] },
    swords: { name: 'Swords', element: 'Air', domain: 'thoughts, truth and conflict', cards: [
      ['clarity · breakthrough · truth', 'A breakthrough idea or a hard truth. Clarity cuts through the fog.', 'Confusion or misusing words. Think before you speak.'],
      ['indecision · stalemate · avoidance', 'Blindfolded at a crossroads. Weigh it, then decide.', 'Information overload or the stalemate breaking. Take off the blindfold.'],
      ['heartbreak · grief · painful truth', 'A painful truth or heartbreak. Let yourself feel it fully.', 'Healing and releasing pain. The worst is passing.'],
      ['rest · recovery · contemplation', 'Pause and recover. Rest is part of the strategy.', 'Restlessness or burnout. You need real rest, not just a break.'],
      ['conflict · winning at a cost · tension', 'A win that may cost more than it is worth. Choose your battles.', 'Reconciliation or moving past a conflict. Let it go.'],
      ['transition · moving on · calmer waters', 'Leaving troubled waters behind. The journey ahead is calmer.', 'Resisting change or unfinished business. Pack lighter.'],
      ['strategy · stealth · cunning', 'Working around the problem instead of through it. Watch for deception, including your own.', 'Coming clean or getting caught. Honesty is the better strategy.'],
      ['restriction · self-limiting · feeling trapped', 'You feel trapped, but the bindings are loose. The way out is a change of mind.', 'Breaking free from limiting beliefs. You see the exit.'],
      ['anxiety · worry · sleepless nights', 'Worry at 3 a.m. Your fears are louder than the reality.', 'Hope returning or reaching out for help. Do not carry it alone.'],
      ['rock bottom · ending · it is over', 'A painful ending, and the bottom has been reached. The only way now is up.', 'Recovery and survival. Slowly getting back up.'],
      ['curiosity · new ideas · vigilance', 'Sharp and curious, eager to learn. Ask the questions.', 'Gossip or all talk and no follow-through. Think before you speak.'],
      ['ambition · fast thinking · drive', 'Charging ahead with focus and conviction. Act decisively.', 'Rushing in or being too blunt. Consider the fallout.'],
      ['independence · clear boundaries · directness', 'Clear-headed and honest. Speak your truth with fairness.', 'Coldness or bitterness. Do not let past pain sharpen your words too much.'],
      ['intellect · authority · truth', 'Clear thinking and ethical authority. Decide with logic and integrity.', 'Misusing power or cold manipulation. Balance logic with compassion.']
    ] },
    pentacles: { name: 'Pentacles', element: 'Earth', domain: 'money, work, body and home', cards: [
      ['opportunity · prosperity · new venture', 'A tangible opportunity, such as money, a job or a fresh start. Plant the seed.', 'A missed chance or poor planning. Double-check the foundation.'],
      ['balance · juggling · adaptability', 'Juggling priorities. Stay flexible and keep things moving.', 'Overcommitted and dropping balls. Simplify.'],
      ['teamwork · craft · collaboration', 'Skilled work recognized. Collaborate and build something solid.', 'Poor teamwork or sloppy effort. Get on the same page.'],
      ['security · control · holding on', 'Protecting what you have. Security matters, but do not grip too hard.', 'Letting go of control, or greed. Loosen up.'],
      ['hardship · scarcity · isolation', 'A lean time. Help may be closer than you think, so ask.', 'Recovery from hardship. Things are getting better.'],
      ['generosity · giving · fair exchange', 'Giving and receiving in balance. Share what you can.', 'Strings attached or one-sided giving. Check the balance.'],
      ['patience · long-term view · investment', 'Waiting for the harvest. Your effort is growing, so be patient.', 'Impatience or effort without reward. Reassess where you invest.'],
      ['mastery · diligence · skill-building', 'Head down, perfecting your craft. Repetition builds mastery.', 'Perfectionism or lost motivation. Remember why you started.'],
      ['independence · luxury · self-sufficiency', 'Enjoying what you built yourself. Self-made comfort.', 'Overworking or dependence. Make sure the success is truly yours.'],
      ['legacy · family wealth · long-term success', 'Lasting wealth and family foundations. Think in generations.', 'Family or money troubles. Protect the foundation.'],
      ['ambition · study · new skill', 'A student of something practical. Learn it and turn it into a plan.', 'Procrastination or learning without doing. Take the first step.'],
      ['routine · reliability · hard work', 'Slow and steady wins. Stick to the routine.', 'Boredom or stagnation. Shake up the routine without abandoning it.'],
      ['nurturing · practicality · comfort', 'Grounded care and practical comfort. Tend your home and body.', 'Self-neglect or smothering. Rebalance work and care.'],
      ['wealth · security · discipline', 'Material success through discipline. You are the steady provider.', 'Greed or stubbornness. Money is not the only measure.']
    ] }
  };
  var RANKS = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];
  var ELEMENT_SIGNS = { Fire: 'Aries · Leo · Sagittarius', Water: 'Cancer · Scorpio · Pisces', Air: 'Gemini · Libra · Aquarius', Earth: 'Taurus · Virgo · Capricorn' };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var DECK = [];
  MAJOR.forEach(function (m, i) {
    DECK.push({ id: 'major-' + pad(i), arcana: 'major', number: i, numeral: ROMAN[i], name: m[0], astro: m[1], keywords: m[2], upright: m[3], reversed: m[4] });
  });
  ['wands', 'cups', 'swords', 'pentacles'].forEach(function (s) {
    var suit = SUITS[s];
    suit.cards.forEach(function (c, i) {
      var rank = i + 1;
      DECK.push({ id: s + '-' + pad(rank), arcana: 'minor', suit: s, suitName: suit.name, rank: rank, rankName: RANKS[i],
        court: rank > 10, name: RANKS[i] + ' of ' + suit.name, element: suit.element, elementSigns: ELEMENT_SIGNS[suit.element],
        domain: suit.domain, keywords: c[0], upright: c[1], reversed: c[2] });
    });
  });

  global.TarotData = { DECK: DECK, SUITS: SUITS, byId: function (id) { for (var i = 0; i < DECK.length; i++) if (DECK[i].id === id) return DECK[i]; return null; } };
})(typeof window !== 'undefined' ? window : globalThis);
