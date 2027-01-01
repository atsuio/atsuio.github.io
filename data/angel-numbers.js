/* Angel numbers and the birth grid (Lo Shu): the meanings behind the Numerology tools, and two chapters
   for the Numerology book built from the same text, so the tool and the book never disagree. */
(function () {
  var A = window.AngelNumbers = {};

  A.list = [
    { n: '000', title: 'A clean slate', meaning: 'Zero is the empty circle that comes before any other number. In angel number readings, a repeated zero is read as a reset. An ending has made space, and what comes next is still open.', ask: 'What am I free to start over with?' },
    { n: '111', title: 'New thoughts taking shape', meaning: 'This is the best-known angel number. One is the number of beginnings, so a run of ones is traditionally read as a sign to notice repeated thoughts. It is associated with a time when ideas can quickly become plans.', ask: 'What have I been thinking about most this week?' },
    { n: '222', title: 'Patience and partnership', meaning: 'Two is the number of balance and cooperation. A run of twos is traditionally read as a sign to slow down and trust that things are developing. It is also associated with support from other people.', ask: 'Where am I rushing something that needs time?' },
    { n: '333', title: 'Expression and creativity', meaning: 'Three is the number of expression and creativity. A run of threes is traditionally read as encouragement to communicate, share creative work and be seen by others.', ask: 'What have I been holding back from saying or making?' },
    { n: '444', title: 'Steady ground', meaning: 'Four is the number of foundations and steady work. A run of fours is traditionally read as reassurance. It suggests that the situation is stable and that slow, patient work is producing results, even when the results are not yet visible.', ask: 'What small habit is quietly holding things together?' },
    { n: '555', title: 'Change ahead', meaning: 'Five is the number of movement and freedom. A run of fives is traditionally read as a sign that a change is coming. It is associated with letting go of fixed expectations about how things should happen.', ask: 'What am I clinging to that is ready to change?' },
    { n: '666', title: 'A return to balance', meaning: 'In popular culture, 666 has a negative reputation. In numerology, however, six is the number of home, care and responsibility. A run of sixes is traditionally read as a sign that life has become unbalanced, for example through worry, overwork or too much focus on others.', ask: 'What part of my life have I been neglecting?' },
    { n: '777', title: 'Inner reflection', meaning: 'Seven is the number of study, solitude and the inner life. A run of sevens is traditionally read as a good time for learning and reflection, and for trusting one’s own knowledge.', ask: 'What do I already know that I keep second-guessing?' },
    { n: '888', title: 'Effort and reward', meaning: 'Eight is the number of effort and return, often in work and money. A run of eights is traditionally read as a sign that past effort is bringing results. It is also associated with managing those results responsibly.', ask: 'What effort of mine is starting to pay off?' },
    { n: '999', title: 'A chapter closing', meaning: 'Nine is the last single-digit number, so it marks the end of a cycle. A run of nines is traditionally read as a time to finish things and let go, to make space for the next stage.', ask: 'What is ready to be finished or let go?' },
    { n: '1010', title: 'Continued momentum', meaning: 'This number combines one, the number of beginnings, with zero, the number of open potential. It is traditionally read as encouragement to continue with something that has already started.', ask: 'What did I start that deserves another push?' },
    { n: '1111', title: 'A doorway', meaning: 'This is one of the most popular angel numbers, and many people make a wish when they see 11:11 on a clock. It is traditionally read as a moment of alignment and a good time to set an intention.', ask: 'If I could set one intention right now, what would it be?' },
    { n: '1122', title: 'Ideas shared with others', meaning: 'This number moves from ones, the number of individual ideas, to twos, the number of partnership. It is traditionally read as a sign that a plan will grow with the help of another person.', ask: 'Who could help me with what I am building?' },
    { n: '1212', title: 'Beyond the comfort zone', meaning: 'Ones and twos alternate in this number, moving between the self and other people. It is traditionally read as encouragement to take a new step with the support of others.', ask: 'What step have I been putting off because it feels unfamiliar?' },
    { n: '1221', title: 'Mirror and balance', meaning: 'This number reads the same in both directions. It is traditionally read as a sign to look at the balance of giving and receiving in relationships.', ask: 'Where do I give more than I get, or take more than I give?' },
    { n: '1234', title: 'One step at a time', meaning: 'The digits follow in order. The number is traditionally read as a reminder that progress happens in stages, and that only the next step needs to be clear.', ask: 'What is the very next step, and only that?' },
    { n: '1313', title: 'A new approach', meaning: 'This number combines ones, the number of beginnings, with threes, the number of expression. It is traditionally read as a sign that a fresh and more creative approach can succeed where an old one has stopped working.', ask: 'What would I try if I stopped doing it the usual way?' },
    { n: '1414', title: 'Careful foundations', meaning: 'This number combines ones, the number of beginnings, with fours, the number of foundations. It is traditionally read as encouragement to plan carefully and prepare well before starting something new.', ask: 'What does this need before it can stand on its own?' },
    { n: '1515', title: 'Change as a beginning', meaning: 'This number combines ones, the number of beginnings, with fives, the number of change. It is traditionally read as a sign that a current change can become the start of something positive.', ask: 'What new door could this change open?' },
    { n: '2222', title: 'Timing and trust', meaning: 'Two is the number of cooperation, and here it is repeated four times. The number is traditionally read as a strong sign of patience, and of things developing well even when progress is not visible.', ask: 'What would I do differently if I trusted this was on track?' },
    { n: '3333', title: 'Self-expression', meaning: 'Three is the number of expression, and here it is repeated four times. The number is traditionally read as strong encouragement toward creativity, joy and sharing one’s abilities with others.', ask: 'Where could I let more of myself show?' },
    { n: '4444', title: 'Support and stability', meaning: 'Four is the number of foundations, and here it is repeated four times. The number is traditionally read as strong reassurance that the current situation is stable and that ongoing work is building something lasting.', ask: 'What in my life is more stable than I give it credit for?' },
    { n: '5555', title: 'Major change', meaning: 'Five is the number of change, and here it is repeated four times. The number is traditionally read as a sign of a major shift. Most interpretations describe accepting the change as more useful than resisting it.', ask: 'How can I meet this change instead of bracing against it?' },
    { n: '717', title: 'The right direction', meaning: 'In this number, sevens surround a one: inner knowledge around a new beginning. It is traditionally read as a sign that a person’s instincts about a new direction are sound.', ask: 'What is my gut telling me about this choice?' }
  ];
  A.byN = {}; A.list.forEach(function (x) { A.byN[x.n] = x; });

  // the plain sense of each single digit, used for numbers that aren't in the list
  A.digits = ['wholeness and fresh potential', 'beginnings and independence', 'patience and partnership', 'expression and creativity', 'foundations and steady work',
    'change and freedom', 'home, care and balance', 'reflection and inner knowing', 'effort, reward and money', 'endings and letting go'];

  // any number: a listed meaning, or one put together from its digits and their sum
  A.read = function (raw) {
    var n = String(raw || '').replace(/[^0-9]/g, '');
    if (!n) return null;
    if (A.byN[n]) return A.byN[n];
    var seen = [], sum = 0;
    n.split('').forEach(function (d) { sum += +d; if (seen.indexOf(d) < 0) seen.push(d); });
    var red = sum; while (red > 9) red = String(red).split('').reduce(function (a, b) { return a + +b; }, 0);
    var parts = seen.map(function (d) { return '<b>' + d + '</b> ' + A.digits[+d]; });
    var meaning = seen.length === 1
      ? 'A repeated ' + n[0] + '. On its own, ' + n[0] + ' is associated with ' + A.digits[+n[0]] + '. Repetition is traditionally read as making that theme stronger.'
      : 'This number is not one of the traditional patterns, so it is read through its digits: ' + parts.join('; ') + '. Together they add up to ' + sum + (sum !== red ? ', which reduces to ' + red : '') + '. The overall theme is ' + A.digits[red] + '.';
    return { n: n, title: 'Theme: ' + A.digits[red], meaning: meaning, ask: 'Where in my life does ' + A.digits[red] + ' feel most relevant right now?', built: true };
  };

  /* ---------- the birth grid (Lo Shu) ---------- */
  A.grid = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
  A.gridDigit = {
    1: { has: 'self-expression and communication', none: 'saying what one feels may need conscious effort' },
    2: { has: 'intuition and sensitivity to others', none: 'understanding others may come more easily through asking than through sensing' },
    3: { has: 'memory, imagination and quick thinking', none: 'writing things down may be more reliable than memory' },
    4: { has: 'order, patience and practical sense', none: 'routines and structure may need to be built deliberately' },
    5: { has: 'balance, willpower and a steady center', none: 'staying calm under pressure may need practice' },
    6: { has: 'care, home and responsibility', none: 'caring for oneself may need as much attention as caring for others' },
    7: { has: 'learning through experience', none: 'learning may come more from study and from other people than from personal experience' },
    8: { has: 'attention to detail and handling money', none: 'details and budgets may need a system rather than instinct' },
    9: { has: 'ambition, idealism and a big-picture view', none: 'goals may become clear slowly rather than all at once' }
  };
  A.planes = [
    { name: 'Thinking', row: 0, full: 'a strong mind for ideas and planning', empty: 'ideas may become clearer when they are discussed with others' },
    { name: 'Feeling', row: 1, full: 'emotional strength and willpower', empty: 'feelings may be easier to show through actions than words' },
    { name: 'Doing', row: 2, full: 'practical, hands-on drive', empty: 'turning plans into action may need extra motivation or a partner' }
  ];
  // counts of each digit 1–9 in a birth date (YYYY-MM-DD); zeros have no square
  A.birthGrid = function (date) {
    var c = {}; for (var i = 1; i <= 9; i++) c[i] = 0;
    String(date || '').replace(/[^0-9]/g, '').split('').forEach(function (d) { if (+d) c[+d]++; });
    return c;
  };

  /* ---------- chapters for the Numerology book ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var angelCh = {
    title: 'Angel Numbers',
    html: '<p>Angel numbers are repeating number patterns, like 111, 444 or 1212, that people notice on clocks, receipts, license plates and phone screens. The idea is that seeing the same number again and again is a small message worth paying attention to.</p>' +
      '<h3>Where the idea comes from</h3>' +
      '<p>The name is modern. It was popularized in the late 1990s and 2000s by new-age author Doreen Virtue, who later stepped away from her own teachings. The meanings themselves borrow from ordinary numerology: each repeated digit carries the theme of that number, turned up louder.</p>' +
      '<h3>An honest note</h3>' +
      '<p>Once a number is on your mind, you start seeing it everywhere. Psychologists call it the frequency illusion: the numbers were always there, but now you notice them. That doesn’t make the moment useless. If 444 catches your eye, the useful question isn’t “what is the universe telling me?” but “what was I thinking about just then?” Your attention is pointing at something. Angel numbers are a prompt to look.</p>' +
      '<h3>Reading a number that isn’t listed</h3>' +
      '<p>Read it by its digits. Take the theme of each digit, then add them together and reduce to a single number for the overall theme. 2023, for example, is 2 + 0 + 2 + 3 = 7: reflection and inner knowing. The Angel Numbers tool on the Numerology page does this for you.</p>' +
      '<h3>The numbers</h3>' +
      A.list.map(function (x) { return '<h4>' + x.n + ' · ' + esc(x.title) + '</h4><p>' + esc(x.meaning) + '</p><p><b>A question to ask.</b> ' + esc(x.ask) + '</p>'; }).join('')
  };
  var gridCh = {
    title: 'The Birth Grid (Lo Shu)',
    html: '<p>The Lo Shu is a 3×3 magic square from ancient China: the numbers 1 to 9 arranged so every row, column and diagonal adds up to 15. Legend says it appeared on the shell of a turtle rising from the Luo River. Numerologists in India and the West later turned it into a birth chart.</p>' +
      '<h3>How it works</h3>' +
      '<p>Write out your birth date as digits and place each digit in its square. Zeros have no square, so they drop out. A digit that shows up twice goes in twice. The grid always sits in the same order:</p>' +
      '<table class="lo-shu-tbl"><tr><td>4</td><td>9</td><td>2</td></tr><tr><td>3</td><td>5</td><td>7</td></tr><tr><td>8</td><td>1</td><td>6</td></tr></table>' +
      '<p>A square with your digit in it is a strength you were born with. An empty square isn’t a flaw. It’s something you build on purpose instead of having by default. Doubles turn a trait up; three or more of the same digit can tip it into too much.</p>' +
      '<h3>The squares</h3>' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) { var g = A.gridDigit[d]; return '<h4>' + d + '</h4><p><b>Present:</b> ' + esc(g.has) + '. <b>Missing:</b> ' + esc(g.none) + '.</p>'; }).join('') +
      '<h3>The rows</h3>' +
      '<p>Each row is a plane. A full row is a natural strength; an empty one is an area to grow into.</p>' +
      A.planes.map(function (p) { return '<p><b>' + p.name + ' (' + A.grid[p.row].join('-') + ').</b> Full: ' + esc(p.full) + '. Empty: ' + esc(p.empty) + '.</p>'; }).join('') +
      '<p>Schools differ on the details, and some add your Life Path or name number to the grid. This book uses the birth date alone, the simplest and most common form. The Birth Grid on the Numerology page draws yours.</p>'
  };
  var books = window.ArcanaBooks || [];
  books.forEach(function (b) {
    if (b.id !== 'numerology' || b._angel) return;
    b._angel = true;
    var at = b.chapters.findIndex(function (c) { return /tarot/i.test(c.title); });
    if (at < 0) at = b.chapters.length;
    b.chapters.splice(at, 0, angelCh, gridCh);
  });
})();
