/* Spreads. Each position has a grid spot (x, y) in card units, so the app lays them out automatically
 * (1 unit across = one card plus a small gap; 1 unit down = one card plus its label).
 * Each spread also carries:
 *   cat    the group it shows under in the spread picker (see SpreadGroups)
 *   about  what it's for, in a sentence or two
 *   howTo  how to read it: the order, what to compare, what to look for
 * To add a spread, add an entry here. No other code needs to change. Old ids must never change
 * (saved readings point at them). */
(function (global) {
  'use strict';

  global.SpreadGroups = [
    ['quick', 'Quick pulls'],
    ['love', 'Love & connection'],
    ['decide', 'Decisions'],
    ['growth', 'Self & growth'],
    ['work', 'Work & money'],
    ['timing', 'Timing & cycles'],
    ['deep', 'Deep readings']
  ];

  // positions on a ring, for the year and house spreads
  /* Twelve cards around the border of a 4 x 4 square (like a South Indian chart): the whole wheel fits one
   * phone screen with cards about twice as big as a round wheel allows. 'houses' starts on the left just below
   * the middle and runs counterclockwise, like a birth chart; 'year' starts at the top and runs clockwise. */
  function squareRing(items, kind) {
    var cw = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]];
    var order = kind === 'houses' ? [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 11] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];
    return items.map(function (it, i) { var c = cw[order[i]]; return { label: it[0], hint: it[1], x: c[0], y: c[1] }; });
  }
  function ring(labels, cx, cy, rx, ry, startDeg, step) {
    return labels.map(function (l, i) {
      var a = (startDeg + step * i) * Math.PI / 180;
      return { label: l[0], hint: l[1], x: +(cx + rx * Math.cos(a)).toFixed(2), y: +(cy - ry * Math.sin(a)).toFixed(2) };
    });
  }

  global.Spreads = [
    /* ---------- Quick pulls ---------- */
    { id: 'daily', cat: 'quick', name: 'Card of the Day', blurb: 'One card as a theme for the day.',
      about: 'A single card as a theme for the day. Good for building a daily habit and learning the deck one card at a time.',
      howTo: 'Read the card in the morning as a theme for the day, not as a prediction. Many readers look back at it in the evening and note where the theme appeared.',
      positions: [{ label: 'Today', hint: 'The theme of the day', x: 0, y: 0 }] },
    { id: 'yesno', cat: 'quick', name: 'Yes or No', blurb: 'Upright leans yes. Reversed leans no.', yesNo: true,
      about: 'A fast lean on a clear question. Best for small, everyday choices.',
      howTo: 'Upright leans yes, reversed leans no, but read the card itself too: a yes from the Tower is a very different yes from the Sun. Reversals must be on for this spread to give a no.',
      positions: [{ label: 'Answer', hint: 'How the question leans', x: 0, y: 0 }] },
    { id: 'focus', cat: 'quick', name: 'Focus · Release', blurb: 'What to hold on to, what to let go.',
      about: 'Two cards for a reset: one thing to put your energy into, one thing to put down.',
      howTo: 'Read the Focus card as the place where attention is most useful right now. Read Release as a habit, worry or expectation that is costing you. The two often answer each other.',
      positions: [
        { label: 'Focus', hint: 'Where to put your energy', x: 0, y: 0 },
        { label: 'Release', hint: 'What to let go of', x: 1, y: 0 }] },
    { id: 'two-card', cat: 'quick', name: 'Two Cards', blurb: 'Two sides of one question.',
      about: 'The classic two-card pull: put two things side by side, like you and them, pros and cons, or this choice and that one.',
      howTo: 'Decide what the two positions mean before you draw: the labels say You and Them, but they can stand for any pair. Read each card, then read them together to see whether they point the same way or in different directions.',
      positions: [
        { label: 'You', hint: 'Your side, or the first option', x: 0, y: 0 },
        { label: 'Them', hint: 'The other side, or the second option', x: 1, y: 0 }] },
    { id: 'ppf', cat: 'quick', name: 'Past · Present · Future', blurb: 'The classic three-card read.',
      about: 'The most famous spread: how a situation came to be, where it stands, and where it is heading if nothing changes.',
      howTo: 'Read left to right as a story. The Future card is a direction, not a fixed fate. The Present card shows what can still be changed.',
      positions: [
        { label: 'Past', hint: 'What led here', x: 0, y: 0 },
        { label: 'Present', hint: 'Where things stand', x: 1, y: 0 },
        { label: 'Future', hint: 'Where it is heading', x: 2, y: 0 }] },
    { id: 'mbs', cat: 'quick', name: 'Mind · Body · Spirit', blurb: 'A check-in with yourself.',
      about: 'A wellbeing check-in across three parts of you.',
      howTo: 'Read each card for its own area, then ask which one needs the most care. A difficult card in one place is often balanced by a supportive card in another.',
      positions: [
        { label: 'Mind', hint: 'Your thoughts', x: 0, y: 0 },
        { label: 'Body', hint: 'Your physical world', x: 1, y: 0 },
        { label: 'Spirit', hint: 'Your inner self', x: 2, y: 0 }] },
    { id: 'morning', cat: 'quick', name: 'Morning Check-in', blurb: 'Energy, a warning and a gift.',
      about: 'Three cards to start the day with: the mood of the day, something to watch for, and something good to notice.',
      howTo: 'Keep it light and practical. The Watch for card is a caution, not a threat. Try to spot the Gift before the day ends.',
      positions: [
        { label: 'Energy', hint: 'The mood of the day', x: 0, y: 0 },
        { label: 'Watch for', hint: 'Something to be mindful of', x: 1, y: 0 },
        { label: 'Gift', hint: 'Something good to notice', x: 2, y: 0 }] },

    /* ---------- Love & connection ---------- */
    { id: 'compat', cat: 'love', name: 'Compatibility', blurb: 'How two people fit: each side, and what’s between you.',
      about: 'A seven-card look at how two people fit together, for a partner, a crush or anyone you\u2019re close to.',
      howTo: 'Read You and Them first, then the two middle cards: how you see them and how they see you. Where those match, you understand each other; where they differ is worth talking about. What Works and What Clashes show the strengths and the friction. Read Where It\u2019s Heading last, in the light of everything else.',
      positions: [
        { label: 'You', hint: 'What you bring', x: 0, y: 0 },
        { label: 'Them', hint: 'What they bring', x: 2, y: 0 },
        { label: 'How you see them', hint: 'Your view of them', x: 0, y: 1 },
        { label: 'How they see you', hint: 'Their view of you', x: 2, y: 1 },
        { label: 'Where it\u2019s heading', hint: 'The likely direction', x: 1, y: 0.5 },
        { label: 'What works', hint: 'Your strength together', x: 0.5, y: 2 },
        { label: 'What clashes', hint: 'Where you disagree', x: 1.5, y: 2 }] },
    { id: 'love', cat: 'love', name: 'Relationship', blurb: 'You, them, and what’s between you.',
      about: 'A five-card look at any close relationship: romantic, family or friendship.',
      howTo: 'Compare You and Them first: are the cards in the same suit or mood? Then read Connection as what holds you together, Challenge as what tests it, and Potential as where it can grow with care.',
      positions: [
        { label: 'You', hint: 'Your side', x: 0, y: 0 },
        { label: 'Them', hint: 'Their side', x: 2, y: 0 },
        { label: 'Connection', hint: 'What you share', x: 1, y: 0.5 },
        { label: 'Challenge', hint: 'What tests it', x: 0.5, y: 1.6 },
        { label: 'Potential', hint: 'Where it can go', x: 1.5, y: 1.6 }] },
    { id: 'new-love', cat: 'love', name: 'New Connection', blurb: 'Someone new: what’s really there?',
      about: 'For a new crush, a date or a budding friendship.',
      howTo: 'Read your card honestly first. The Their energy card shows how they come across, not their private thoughts. The Possibility card is about the shape of the connection, not a promise.',
      positions: [
        { label: 'My feelings', hint: 'What you bring to this', x: 0, y: 0 },
        { label: 'Their energy', hint: 'How they show up', x: 1, y: 0 },
        { label: 'Possibility', hint: 'What this could become', x: 2, y: 0 }] },
    { id: 'self-love', cat: 'love', name: 'Self-Love', blurb: 'Turning the care inward.',
      about: 'A gentle spread about your relationship with yourself.',
      howTo: 'Start with what you already love about yourself, and take time with it. The Block card often describes an old belief, not a fact. End on How to give it: make it something you can do this week.',
      positions: [
        { label: 'What I love in me', hint: 'A strength to honor', x: 0, y: 0 },
        { label: 'What I need', hint: 'What’s been missing', x: 1, y: 0 },
        { label: 'Block', hint: 'What gets in the way', x: 0, y: 1 },
        { label: 'How to give it', hint: 'A way to care for yourself', x: 1, y: 1 }] },
    { id: 'heal', cat: 'love', name: 'After a Breakup', blurb: 'Closing a chapter with care.',
      about: 'For the end of a relationship of any kind.',
      howTo: 'Read it in order, slowly. Lesson and Release usually speak to each other. What’s next is about you, not about getting them back.',
      positions: [
        { label: 'What ended', hint: 'The heart of what changed', x: 0, y: 0 },
        { label: 'Lesson', hint: 'What it taught you', x: 1, y: 0 },
        { label: 'Release', hint: 'What to let go', x: 2, y: 0 },
        { label: 'What’s next', hint: 'Where you’re heading', x: 1, y: 1 }] },
    { id: 'friends', cat: 'love', name: 'Friendship', blurb: 'The state of a friendship.',
      about: 'A look at a friendship: what each of you brings, what’s strong, and where it can grow.',
      howTo: 'Read You and Them side by side, then Strength and Growth together. Growth isn’t a fault-finding card; it shows where the friendship can deepen.',
      positions: [
        { label: 'You', hint: 'What you bring', x: 0, y: 0 },
        { label: 'Them', hint: 'What they bring', x: 1, y: 0 },
        { label: 'Strength', hint: 'What works', x: 0, y: 1 },
        { label: 'Growth', hint: 'Where it can grow', x: 1, y: 1 }] },

    /* ---------- Decisions ---------- */
    { id: 'do-dont', cat: 'decide', name: 'Do · Don’t · Caution', blurb: 'What to do, what to avoid, and what to watch.',
      about: 'A practical three-card read for when you need advice more than a story.',
      howTo: 'Do is the approach that works with the situation. Don’t is the move that backfires. Proceed with Caution is the one that can work if you’re careful. A Major Arcana card in any spot carries extra weight.',
      positions: [
        { label: 'Do', hint: 'The approach that works', x: 0, y: 0 },
        { label: 'Don’t', hint: 'What to avoid', x: 1, y: 0 },
        { label: 'Caution', hint: 'Possible, but go carefully', x: 2, y: 0 }] },
    { id: 'sao', cat: 'decide', name: 'Situation · Action · Outcome', blurb: 'For a decision you’re facing.',
      about: 'A practical three-card read for any choice: what is going on, what to do, and where that leads.',
      howTo: 'The Action card is the heart of this spread. If the Outcome feels off, re-read the Action card as what to do differently.',
      positions: [
        { label: 'Situation', hint: 'What is going on', x: 0, y: 0 },
        { label: 'Action', hint: 'What to do', x: 1, y: 0 },
        { label: 'Outcome', hint: 'Where that leads', x: 2, y: 0 }] },
    { id: 'two-paths', cat: 'decide', name: 'Two Paths', blurb: 'Choosing between two options.',
      about: 'For a choice between two clear options: this job or that one, stay here or move.',
      howTo: 'Decide which side is option A before you draw. Read each path up from the middle: the Path card is what the choice feels like, the Outcome card is where it leads. Advice sits on top and speaks to both.',
      positions: [
        { label: 'Outcome A', hint: 'Where option A leads', x: 0, y: 0 },
        { label: 'Path A', hint: 'What option A is like', x: 0.75, y: 1.05 },
        { label: 'Now', hint: 'Where you stand', x: 1.5, y: 2.1 },
        { label: 'Path B', hint: 'What option B is like', x: 2.25, y: 1.05 },
        { label: 'Outcome B', hint: 'Where option B leads', x: 3, y: 0 },
        { label: 'Advice', hint: 'What to keep in mind', x: 1.5, y: 0 }] },
    { id: 'stay-go', cat: 'decide', name: 'Stay or Go', blurb: 'Weighing a big change.',
      about: 'For a job, a home, a relationship or a city: what staying gives and costs, and what leaving gives and costs.',
      howTo: 'Read down each column, then across: compare what each side gives. The Advice card in the middle isn’t a verdict; it shows what to weigh most.',
      positions: [
        { label: 'Staying gives', hint: 'What staying offers', x: 0, y: 0 },
        { label: 'Staying costs', hint: 'What staying takes', x: 0, y: 1 },
        { label: 'Advice', hint: 'What matters most here', x: 1, y: 0.5 },
        { label: 'Going gives', hint: 'What leaving offers', x: 2, y: 0 },
        { label: 'Going costs', hint: 'What leaving takes', x: 2, y: 1 }] },
    { id: 'obstacle', cat: 'decide', name: 'Getting Unstuck', blurb: 'What’s in the way, and the way through.',
      about: 'For when something keeps stalling.',
      howTo: 'Read the Block and its Root together: the root is often surprising. Help is what you already have. Way through is a first step, not a complete solution.',
      positions: [
        { label: 'Block', hint: 'What’s in the way', x: 0, y: 0 },
        { label: 'Root', hint: 'Where it comes from', x: 1, y: 0 },
        { label: 'Help', hint: 'What you have on your side', x: 2, y: 0 },
        { label: 'Way through', hint: 'A first step', x: 3, y: 0 }] },

    /* ---------- Self & growth ---------- */
    { id: 'shadow', cat: 'growth', name: 'Shadow Work', blurb: 'Meeting the parts you hide.',
      about: 'A reflective spread about a side of yourself you tend to push away. Go slowly, and journal if you can.',
      howTo: 'Read Hidden side first, then where it shows up in daily life. What it protects is often the key: shadows usually started as a way to stay safe. End on its Gift and how to work with it.',
      positions: [
        { label: 'Hidden side', hint: 'What you keep out of sight', x: 1, y: 0 },
        { label: 'Where it shows', hint: 'How it shows in daily life', x: 0, y: 1 },
        { label: 'What it protects', hint: 'Why it formed', x: 2, y: 1 },
        { label: 'Its gift', hint: 'The strength inside it', x: 0.5, y: 2 },
        { label: 'Working with it', hint: 'A way to integrate it', x: 1.5, y: 2 }] },
    { id: 'chakra', cat: 'growth', name: 'Chakra Check-in', blurb: 'Seven energy centers, root to crown.',
      about: 'A card for each of the seven chakras from yogic tradition, used as a body-and-energy check-in.',
      howTo: 'Read from Root (bottom row) up to Crown. Reversed or heavy cards show where energy feels blocked; bright cards show where it flows. Pick one center to care for this week.',
      positions: [
        { label: 'Root', hint: 'Safety, grounding', x: 0, y: 1 },
        { label: 'Sacral', hint: 'Pleasure, creativity', x: 1, y: 1 },
        { label: 'Solar plexus', hint: 'Will, confidence', x: 2, y: 1 },
        { label: 'Heart', hint: 'Love, compassion', x: 3, y: 1 },
        { label: 'Throat', hint: 'Voice, truth', x: 0.5, y: 0 },
        { label: 'Third eye', hint: 'Intuition, insight', x: 1.5, y: 0 },
        { label: 'Crown', hint: 'Meaning, connection', x: 2.5, y: 0 }] },
    { id: 'elements', cat: 'growth', name: 'Five Elements', blurb: 'Fire, water, air, earth and spirit.',
      about: 'A balance check using the four elements of the tarot suits, with spirit in the middle.',
      howTo: 'Notice if a card matches its place (a Wands card in Fire is strong; a Cups card in Fire may feel conflicted). Spirit in the center ties the other four together.',
      positions: [
        { label: 'Fire', hint: 'Drive and passion', x: 1, y: 0 },
        { label: 'Air', hint: 'Thoughts and words', x: 0, y: 1 },
        { label: 'Spirit', hint: 'What ties it together', x: 1, y: 1 },
        { label: 'Water', hint: 'Feelings and bonds', x: 2, y: 1 },
        { label: 'Earth', hint: 'Body, money and home', x: 1, y: 2 }] },
    { id: 'dream', cat: 'growth', name: 'Dream Reading', blurb: 'Making sense of a dream.',
      about: 'For a dream that stayed with you. Write the dream down before you draw.',
      howTo: 'Read the cards against the dream itself: which images match? The Message card is the main one. Reflects is the waking-life situation the dream may be working on.',
      positions: [
        { label: 'Theme', hint: 'What the dream was about', x: 0, y: 0 },
        { label: 'Message', hint: 'The main message', x: 1, y: 0 },
        { label: 'Reflects', hint: 'What it mirrors in your life', x: 2, y: 0 },
        { label: 'Action', hint: 'What to do with it', x: 1, y: 1 }] },

    /* ---------- Work & money ---------- */
    { id: 'career', cat: 'work', name: 'Career Path', blurb: 'Where your work is heading.',
      about: 'For job questions, career changes and work goals.',
      howTo: 'Read Now, then your Strengths and Challenges side by side. Opportunity is something to look out for. Next step should be concrete: something you can do this month.',
      positions: [
        { label: 'Now', hint: 'Where you are', x: 1, y: 0 },
        { label: 'Strengths', hint: 'What you bring', x: 0, y: 1 },
        { label: 'Challenges', hint: 'What holds you back', x: 2, y: 1 },
        { label: 'Opportunity', hint: 'What to look out for', x: 0.5, y: 2 },
        { label: 'Next step', hint: 'What to do', x: 1.5, y: 2 }] },
    { id: 'money', cat: 'work', name: 'Money Flow', blurb: 'Your relationship with money.',
      about: 'A reflective look at money: habits, beliefs and where things could improve. It isn’t financial advice.',
      howTo: 'Pentacles cards carry the most weight here. Read Habits and Beliefs together: they usually explain the Now card. Opportunity and Advice point at practical changes.',
      positions: [
        { label: 'Now', hint: 'How money feels right now', x: 0, y: 0 },
        { label: 'Habits', hint: 'What you do with it', x: 1, y: 0 },
        { label: 'Beliefs', hint: 'What you tell yourself about it', x: 2, y: 0 },
        { label: 'Opportunity', hint: 'An opening to notice', x: 0.5, y: 1 },
        { label: 'Advice', hint: 'A practical change', x: 1.5, y: 1 }] },
    { id: 'project', cat: 'work', name: 'New Project', blurb: 'Starting something.',
      about: 'For a creative project, a business idea or any new venture.',
      howTo: 'Read it as a plan: the Idea, what you have, what will be hard, the action to take, and how it can turn out. A tough Challenge card is useful: it tells you what to prepare for.',
      positions: [
        { label: 'Idea', hint: 'The heart of it', x: 0, y: 0 },
        { label: 'Resources', hint: 'What you have', x: 1, y: 0 },
        { label: 'Challenge', hint: 'What will be hard', x: 2, y: 0 },
        { label: 'Action', hint: 'What to do first', x: 0.5, y: 1 },
        { label: 'Outcome', hint: 'How it can turn out', x: 1.5, y: 1 }] },

    /* ---------- Timing & cycles ---------- */
    { id: 'week', cat: 'timing', name: 'Week Ahead', blurb: 'A card for each day.',
      about: 'Seven cards, Monday to Sunday. Useful for a weekly routine or a video series.',
      howTo: 'Read each day as a theme, then look at the whole week: which suit shows up most? Where are the Major Arcana? Check back each evening.',
      positions: [
        { label: 'Monday', hint: 'Monday’s theme', x: 0, y: 0 },
        { label: 'Tuesday', hint: 'Tuesday’s theme', x: 1, y: 0 },
        { label: 'Wednesday', hint: 'Wednesday’s theme', x: 2, y: 0 },
        { label: 'Thursday', hint: 'Thursday’s theme', x: 3, y: 0 },
        { label: 'Friday', hint: 'Friday’s theme', x: 0.5, y: 1 },
        { label: 'Saturday', hint: 'Saturday’s theme', x: 1.5, y: 1 },
        { label: 'Sunday', hint: 'Sunday’s theme', x: 2.5, y: 1 }] },
    { id: 'month', cat: 'timing', name: 'Month Ahead', blurb: 'A theme, four weeks and advice.',
      about: 'An overview of the coming month.',
      howTo: 'The Theme card on top sets the theme for everything below it. Read the four weeks in order, then the Advice card at the bottom as how to move through the month.',
      positions: [
        { label: 'Theme', hint: 'The month’s main energy', x: 1.5, y: 0 },
        { label: 'Week 1', hint: 'The first week', x: 0, y: 1 },
        { label: 'Week 2', hint: 'The second week', x: 1, y: 1 },
        { label: 'Week 3', hint: 'The third week', x: 2, y: 1 },
        { label: 'Week 4', hint: 'The last week', x: 3, y: 1 },
        { label: 'Advice', hint: 'How to move through it', x: 1.5, y: 2 }] },
    { id: 'new-moon', cat: 'timing', name: 'New Moon', blurb: 'Setting an intention.',
      about: 'For the new moon, the traditional time for fresh starts. The Today screen shows the current Moon phase.',
      howTo: 'Write your intention down. Read Intention and Plant together as the seed you’re setting, then what helps it grow, what may get in the way, and what it can become by the full moon.',
      positions: [
        { label: 'Intention', hint: 'What to set', x: 0, y: 0 },
        { label: 'Plant', hint: 'The first action', x: 1, y: 0 },
        { label: 'Nurture', hint: 'What helps it grow', x: 2, y: 0 },
        { label: 'Obstacle', hint: 'What may get in the way', x: 0.5, y: 1 },
        { label: 'Bloom', hint: 'What it can become', x: 1.5, y: 1 }] },
    { id: 'full-moon', cat: 'timing', name: 'Full Moon', blurb: 'Seeing clearly and letting go.',
      about: 'For the full moon, traditionally a time of things coming to light and letting go.',
      howTo: 'Read Lit up as what’s now visible. Celebrate before you Release. The Lesson and Next cards lead into the waning half of the cycle.',
      positions: [
        { label: 'Lit up', hint: 'What’s come to light', x: 0, y: 0 },
        { label: 'Celebrate', hint: 'What’s gone well', x: 1, y: 0 },
        { label: 'Release', hint: 'What to let go', x: 2, y: 0 },
        { label: 'Lesson', hint: 'What you’ve learned', x: 0.5, y: 1 },
        { label: 'Next', hint: 'What comes now', x: 1.5, y: 1 }] },
    { id: 'year', cat: 'timing', name: 'Year Ahead', blurb: 'Twelve months around a theme.',
      about: 'A big spread for a birthday or New Year: one card per month in a wheel, with the year’s theme in the center.',
      howTo: 'Read the center first, because it sets the theme for the whole year. Then go around from January at the top, clockwise. Note which months hold Major Arcana: those are the turning points. Save it to your journal and revisit it each month.',
      positions: [{ label: 'Theme', hint: 'The year’s main energy', x: 1.5, y: 1.5 }].concat(squareRing([
        ['Jan', 'January'], ['Feb', 'February'], ['Mar', 'March'], ['Apr', 'April'], ['May', 'May'], ['Jun', 'June'],
        ['Jul', 'July'], ['Aug', 'August'], ['Sep', 'September'], ['Oct', 'October'], ['Nov', 'November'], ['Dec', 'December']
      ], 'year')) },

    /* ---------- Deep readings ---------- */
    { id: 'five-cross', cat: 'deep', name: 'Five-Card Cross', blurb: 'The heart of a matter, from every side.',
      about: 'A cross of five cards around one center: a step up from three cards, and a gentler start than the Celtic Cross.',
      howTo: 'Start in the center: that is the heart of the matter. Read left (what led here) to right (where it can go), then above (the guidance or higher view) and below (what is hidden or underneath). The center card influences all the others.',
      positions: [
        { label: 'Heart of it', hint: 'The core of the matter', x: 1, y: 1 },
        { label: 'Past', hint: 'Influences that led here', x: 0, y: 1 },
        { label: 'Future', hint: 'Where it can go', x: 2, y: 1 },
        { label: 'Guidance', hint: 'The higher view', x: 1, y: 0 },
        { label: 'Hidden', hint: 'What lies underneath', x: 1, y: 2 }] },
    { id: 'horseshoe', cat: 'deep', name: 'Horseshoe', blurb: 'A seven-card arc through a situation.',
      about: 'An old seven-card spread that follows a situation from past to outcome, including what’s hidden and what others bring.',
      howTo: 'Read around the arch from bottom left, up and over, to bottom right. Hidden influences (top left) often explains the rest. Advice and Outcome on the right leg go together.',
      positions: [
        { label: 'Past', hint: 'What led here', x: 0, y: 2.2 },
        { label: 'Present', hint: 'Where things stand', x: 0, y: 1.1 },
        { label: 'Hidden', hint: 'What you can’t see yet', x: 0.5, y: 0 },
        { label: 'Obstacles', hint: 'What stands in the way', x: 1.5, y: 0 },
        { label: 'Others', hint: 'Other people’s influence', x: 2.5, y: 0 },
        { label: 'Advice', hint: 'Best way forward', x: 3, y: 1.1 },
        { label: 'Outcome', hint: 'Where it’s heading', x: 3, y: 2.2 }] },
    { id: 'celtic', cat: 'deep', name: 'Celtic Cross', blurb: 'The deep ten-card read.',
      about: 'The best-known full reading: ten cards covering a situation from every side.',
      howTo: 'Cards 1 and 2 are the heart of it: the situation and what crosses it. 3 is the root (below), 4 the recent past (left), 5 the best possible outcome (above), 6 the near future (right). The right-hand column reads bottom to top: you, your surroundings, hopes and fears, and the outcome. Compare 5 with 10: what you want and where it’s heading.',
      positions: [
        { label: 'Heart of it', hint: 'The core situation', x: 1, y: 1.5 },
        { label: 'Crossing', hint: 'What challenges you', x: 1, y: 1.5, cross: true },
        { label: 'Foundation', hint: 'The root cause', x: 1, y: 2.5 },
        { label: 'Past', hint: 'What is passing', x: 0, y: 1.5 },
        { label: 'Crown', hint: 'Best possible outcome', x: 1, y: 0.5 },
        { label: 'Near future', hint: 'What is coming', x: 2, y: 1.5 },
        { label: 'You', hint: 'Your attitude', x: 3.2, y: 3 },
        { label: 'Surroundings', hint: 'Outside influences', x: 3.2, y: 2 },
        { label: 'Hopes & fears', hint: 'What you hope or dread', x: 3.2, y: 1 },
        { label: 'Outcome', hint: 'Where this is heading', x: 3.2, y: 0 }] },
    { id: 'tree', cat: 'deep', name: 'Tree of Life', blurb: 'Ten cards on the Kabbalistic tree.',
      about: 'A ten-card spread laid on the Tree of Life from Western esoteric tradition, from the spiritual (top) to the everyday (bottom).',
      howTo: 'Read from the top (Crown) down to Kingdom, the everyday world. The left pillar is restraint and the right is expansion; the middle column balances them. Beauty in the center is the heart of the reading.',
      positions: [
        { label: 'Crown', hint: 'Your highest aim', x: 1, y: 0 },
        { label: 'Wisdom', hint: 'Your drive and vision', x: 2, y: 0.6 },
        { label: 'Understanding', hint: 'Your limits and form', x: 0, y: 0.6 },
        { label: 'Mercy', hint: 'What supports you', x: 2, y: 1.6 },
        { label: 'Severity', hint: 'What challenges you', x: 0, y: 1.6 },
        { label: 'Beauty', hint: 'The heart of it all', x: 1, y: 2.1 },
        { label: 'Victory', hint: 'Desire and feeling', x: 2, y: 2.9 },
        { label: 'Splendor', hint: 'Thought and words', x: 0, y: 2.9 },
        { label: 'Foundation', hint: 'Your unconscious', x: 1, y: 3.4 },
        { label: 'Kingdom', hint: 'The outcome in daily life', x: 1, y: 4.4 }] },
    { id: 'houses', cat: 'deep', name: 'Twelve Houses', blurb: 'Your whole life, astrology style.',
      about: 'One card for each of the twelve astrological houses, laid out like a birth chart. Pairs well with the Stars tab.',
      howTo: 'The first house is on the left (where the rising sign sits on a chart), and the houses run counterclockwise. Read the houses that matter for your question first, then the rest for context. Majors show the busiest areas of life.',
      positions: squareRing([
        ['Self', '1st house: you and how you come across'], ['Money', '2nd house: money and what you value'], ['Mind', '3rd house: talk, learning and siblings'],
        ['Home', '4th house: home, family and roots'], ['Joy', '5th house: romance, fun and creativity'], ['Health', '6th house: work routines and health'],
        ['Partners', '7th house: partners and close bonds'], ['Depth', '8th house: shared resources and change'], ['Travel', '9th house: travel, beliefs and study'],
        ['Career', '10th house: career and reputation'], ['Friends', '11th house: friends, groups and hopes'], ['Hidden', '12th house: rest, secrets and the unseen']
      ], 'houses') }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
