/* Angel numbers and the birth grid (Lo Shu): the meanings behind the Numerology tools, and two chapters
   for the Numerology book built from the same text, so the tool and the book never disagree. */
(function () {
  var A = window.AngelNumbers = {};

  A.list = [
    { n: '000', title: 'A clean slate', meaning: 'Zero is the empty circle before anything is written. Seeing it repeated is read as a reset: an ending has made room, and what comes next is still open.', ask: 'What am I free to start over with?' },
    { n: '111', title: 'Thoughts taking shape', meaning: 'The most famous one. Ones are beginnings, so a run of them is read as a nudge to watch what you keep thinking about, because you are in a season where ideas turn into plans quickly.', ask: 'What have I been thinking about most this week?' },
    { n: '222', title: 'Patience and partnership', meaning: 'Twos are about balance and other people. Read as a sign to slow down, trust that things are lining up, and lean on the people beside you instead of forcing it alone.', ask: 'Where am I rushing something that needs time?' },
    { n: '333', title: 'Speak up and make something', meaning: 'Threes are expression and creativity. Read as encouragement to say the thing, share the work, and let yourself be seen.', ask: 'What have I been holding back from saying or making?' },
    { n: '444', title: 'Steady ground', meaning: 'Fours are foundations. Read as reassurance: you are on solid footing and the slow, boring work is paying off, even if you cannot see it yet.', ask: 'What small habit is quietly holding things together?' },
    { n: '555', title: 'Change is coming', meaning: 'Fives are movement and freedom. Read as a heads-up that something is shifting, and an invitation to loosen your grip on how you thought it would go.', ask: 'What am I clinging to that is ready to change?' },
    { n: '666', title: 'Come back to balance', meaning: 'Despite its reputation, in numerology six is home, care and responsibility. Repeated, it is read as a sign you have tipped too far one way (worry, work, other people’s needs) and need to rebalance.', ask: 'What part of my life have I been neglecting?' },
    { n: '777', title: 'Look inward', meaning: 'Sevens are study, solitude and the inner life. Read as a good time to learn, reflect and trust what you already know.', ask: 'What do I already know that I keep second-guessing?' },
    { n: '888', title: 'Flow and reward', meaning: 'Eights are effort and return, often money and work. Read as a sign that what you put in is coming back, and to handle it well when it does.', ask: 'What effort of mine is starting to pay off?' },
    { n: '999', title: 'A chapter closing', meaning: 'Nine is the last single digit, the end of a cycle. Read as a sign to finish, let go, and make room for what is next.', ask: 'What is ready to be finished or let go?' },
    { n: '1010', title: 'Keep going', meaning: 'One and zero together: a fresh start with nothing in the way. Read as encouragement to keep moving on something you have already begun.', ask: 'What did I start that deserves another push?' },
    { n: '1111', title: 'A doorway', meaning: 'The best-known of all, the clock number people make wishes on. Read as a moment of alignment, a good time to set an intention and notice what you are drawn to.', ask: 'If I could set one intention right now, what would it be?' },
    { n: '1122', title: 'Ideas meeting other people', meaning: 'Ones (your ideas) leading into twos (partnership). Read as a sign that a plan of yours grows when you bring someone else in.', ask: 'Who could help me with what I am building?' },
    { n: '1212', title: 'Step out of the comfort zone', meaning: 'Ones and twos taking turns: you, then others, then you. Read as a push to take a step forward and trust the support around you.', ask: 'What step have I been putting off because it feels unfamiliar?' },
    { n: '1221', title: 'Mirror and balance', meaning: 'A number that reads the same both ways. Read as a sign to look at how you give and take, and whether it runs evenly in both directions.', ask: 'Where do I give more than I get, or take more than I give?' },
    { n: '1234', title: 'One step at a time', meaning: 'The digits in order. Read as a reminder that progress comes in sequence, and that you do not need the whole staircase, only the next step.', ask: 'What is the very next step, and only that?' },
    { n: '1313', title: 'Turn the corner', meaning: 'Ones and threes: beginnings and expression. Read as a sign that a fresh, more creative approach will work where the old one stalled.', ask: 'What would I try if I stopped doing it the usual way?' },
    { n: '1414', title: 'Build it properly', meaning: 'Ones and fours: a new start on firm ground. Read as encouragement to plan carefully and lay the groundwork before you leap.', ask: 'What does this need before it can stand on its own?' },
    { n: '1515', title: 'Ride the change', meaning: 'Ones and fives: a new direction and a lot of movement. Read as a sign that a change you are facing can be the start of something good.', ask: 'What new door could this change open?' },
    { n: '2222', title: 'Trust the timing', meaning: 'Twos doubled again. Read as a strong call for patience, cooperation and faith that things are coming together behind the scenes.', ask: 'What would I do differently if I trusted this was on track?' },
    { n: '3333', title: 'Your voice matters', meaning: 'Threes doubled. Read as a big push toward self-expression, joy and sharing what you have to offer.', ask: 'Where could I let more of myself show?' },
    { n: '4444', title: 'You are supported', meaning: 'Fours doubled. Read as deep reassurance: the ground under you is solid and your work is building something lasting.', ask: 'What in my life is more stable than I give it credit for?' },
    { n: '5555', title: 'Big change', meaning: 'Fives doubled. Read as a sign of a major shift, the kind you can fight or ride. Usually read as better to ride.', ask: 'How can I meet this change instead of bracing against it?' },
    { n: '717', title: 'On the right path', meaning: 'Sevens around a one: inner wisdom guiding a new start. Read as a sign that your instincts about a new direction are sound.', ask: 'What is my gut telling me about this choice?' }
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
      ? 'A run of ' + n[0] + 's. On its own, ' + n[0] + ' is about ' + A.digits[+n[0]] + ', and repeating it turns the volume up.'
      : 'This one isn’t a classic, so read it by its digits: ' + parts.join('; ') + '. Added together they make ' + sum + (sum !== red ? ', which reduces to ' + red : '') + ', so the overall theme is ' + A.digits[red] + '.';
    return { n: n, title: 'Theme: ' + A.digits[red], meaning: meaning, ask: 'Where in my life does ' + A.digits[red] + ' feel most relevant right now?', built: true };
  };

  /* ---------- the birth grid (Lo Shu) ---------- */
  A.grid = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
  A.gridDigit = {
    1: { has: 'self-expression and communication', none: 'saying what you feel may take conscious effort' },
    2: { has: 'intuition and sensitivity to others', none: 'you may read people better by asking than by sensing' },
    3: { has: 'memory, imagination and quick thinking', none: 'writing things down may serve you better than trusting memory' },
    4: { has: 'order, patience and practical sense', none: 'routines and structure may need deliberate building' },
    5: { has: 'balance, willpower and a steady center', none: 'staying centered under pressure may take practice' },
    6: { has: 'care, home and responsibility', none: 'looking after yourself may need as much attention as looking after others' },
    7: { has: 'learning through experience', none: 'you may learn more from books and others than from hard knocks' },
    8: { has: 'attention to detail and handling money', none: 'details and budgets may need a system rather than instinct' },
    9: { has: 'ambition, idealism and a big-picture view', none: 'goals may come into focus over time rather than all at once' }
  };
  A.planes = [
    { name: 'Thinking', row: 0, full: 'a strong mind for ideas and planning', empty: 'ideas may land best when you talk them through' },
    { name: 'Feeling', row: 1, full: 'emotional strength and willpower', empty: 'feelings may be easier to show through actions than words' },
    { name: 'Doing', row: 2, full: 'practical, hands-on drive', empty: 'turning plans into action may need a push or a partner' }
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
