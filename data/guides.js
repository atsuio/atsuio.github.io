/* In-app guides. Each has: basics (for newcomers), deeper (for experienced readers), glossary.
 * Keep answers short and plain. These are reflection tools, and the copy should never promise outcomes. */
(function (global) {
  'use strict';
  global.Guides = {
    today: {
      title: 'Your Today screen', intro: 'A quick daily check-in that pulls from all three practices.',
      basics: [
        ['What is all this?', 'Today puts four things together: the Moon’s phase, one tarot card for the day, a short horoscope, and a number for the day. Read it in the morning as a prompt for how to approach your day.'],
        ['Why does my card stay the same?', 'Your Card of the Day is drawn once per day for you. Opening the app again shows the same card, so it can serve as a theme for the whole day. You get a new card tomorrow.'],
        ['What does the Moon phase mean?', 'The Moon cycles from new (dark) to full (bright) and back in about 29.5 days. Many people use it as a rhythm: start things around the new moon, work steadily during the waxing half, and finish and let go around the full moon and during the waning half.'],
        ['What’s “retrograde”?', 'From Earth, planets sometimes look like they move backward for a few weeks. They don’t actually reverse; it’s an effect of our own orbit. Astrologers treat these stretches as times to review and redo rather than to start new things.'],
        ['Why do I need my birthday?', 'With a birth date, the horoscope uses your own sign and the number becomes your Personal Day. Without one, you get general readings.']
      ],
      deeper: [
        ['How is the horoscope made?', 'It’s calculated from the real positions of the planets right now, using whole-sign solar houses (the same method behind newspaper horoscopes). The Moon’s house from your sign sets the daily focus.'],
        ['Recording mode', 'Settings \u2192 Recording mode hides the menu bar so you get a clean screen recording. Press your phone’s back button to bring it back.']
      ],
      glossary: [['Waxing / waning', 'The Moon growing brighter / growing darker.'], ['Personal Day', 'A numerology number for today, worked out from your birth date and today’s date.'], ['Rx', 'Short for retrograde.']]
    },

    tarot: {
      title: 'Tarot, explained', intro: 'A 78-card deck used as a mirror for reflection: you ask a question, draw cards, and read their meanings against it.',
      basics: [
        ['How do I do a reading?', '1. Pick a spread with Change spread (there are over 30, grouped by what they’re for). 2. Optionally type a question. 3. Tap Shuffle & Draw. 4. Choose One by one to be walked through each card, or Reveal all to see them at once. Tap any card to read more. Every spread has a How to read it page.'],
        ['How should I ask questions?', 'Open questions work best: “What do I need to understand about…?” or “What should I focus on with…?” Questions like “Will he text me?” leave less to reflect on. For a quick lean, use the Yes or No spread.'],
        ['What are the two kinds of cards?', 'The 22 Major Arcana (The Fool, Death, The Star…) are the big life themes and turning points. The 56 Minor Arcana are everyday situations, split into four suits.'],
        ['What do the suits mean?', 'Wands (fire): passion, action and ambition. Cups (water): feelings and relationships. Swords (air): thoughts, truth and conflict. Pentacles (earth): money, work, body and home.'],
        ['What does an upside-down card mean?', 'That’s a reversal. It usually means the card’s energy is blocked, delayed, turned inward or overdone. You can turn reversals off at the top of the screen if you’re just starting out.'],
        ['Is the Death card bad?', 'Almost never literal. Death means an ending that makes room for something new. Scary-looking cards like Death, The Tower and The Devil are about change, upheaval and attachment, not disaster.']
      ],
      deeper: [
        ['Reading cards together', 'Cards are usually read together, not one at a time. Readers look for patterns: lots of Majors means big forces at work; one suit dominating shows where the energy is; repeated numbers echo a theme (several 5s means conflict or change). Read how each card answers its position.'],
        ['Court cards', 'Pages, Knights, Queens and Kings can be people in your life, parts of you, or a way of acting. Pages are students and messengers, Knights are action and extremes, Queens are mastery turned inward, and Kings are mastery turned outward.'],
        ['Numbers in the Minor Arcana', 'Aces are a seed, 2 is balance or a choice, 3 is growth, 4 is stability, 5 is conflict, 6 is harmony, 7 is challenge or assessment, 8 is movement or mastery, 9 is near completion, and 10 is the end of a cycle.'],
        ['Correspondences', 'Each card’s detail page lists its traditional links: Majors to a planet or sign (Golden Dawn system) and Minors to an element. These let you cross-read tarot with your chart.'],
        ['The Celtic Cross', 'Cards 1–2 are the heart of the matter and what crosses it, 3 is the root, 4 is the recent past, 5 is the best outcome, and 6 is the near future. The column on the right reads bottom to top: you, your surroundings, hopes and fears, and the outcome.']
      ],
      learnTitle: 'Learn to read tarot',
      lessons: [
        ['1. How a reading works', 'A reading has three parts: a question, a spread and the cards. The spread gives each card a job (“Past”, “Advice”, “What blocks you”), and the card’s meaning is read through that job.\n\nSo the same card says different things in different places. The Five of Cups in “Past” is an old disappointment; in “Advice” it asks you to stop dwelling on what you lost.\n\nStart small. One card a day for a month teaches you more than one Celtic Cross a week.'],
        ['2. Asking good questions', 'Tarot is best at reflection, not prediction. Ask questions you can act on: “What should I focus on with…?”, “What am I not seeing about…?”, “How can I…?”\n\nAvoid questions about other people’s private thoughts or choices, and anything medical, legal or financial: those belong with a professional.\n\nWrite the question down before you draw. A clear question makes the cards much easier to read.'],
        ['3. Choosing a spread', 'Match the spread to the question. A quick feeling: one card. A story over time: Past · Present · Future. A choice: Two Paths or Stay or Go. Something stuck: Getting Unstuck. A big life question: Horseshoe or Celtic Cross.\n\nMore cards is not always better. If you can’t hold a reading in your head, use a smaller spread. Every spread has a How to read it page with its positions.'],
        ['4. Reading one card', 'Before you check the meaning, look at the picture. What’s happening? How does it make you feel? What catches your eye first? Your first reaction is part of the reading.\n\nThen read the keywords and the meaning, and connect them to the position: “This card, as my Advice, means…”. Say it out loud or write it down.\n\nIf it doesn’t make sense yet, leave it. Meaning often clicks later in the day.'],
        ['5. Reading cards together', 'A reading is a conversation between the cards, not a list. Look for:\n\nMajor Arcana: several means big life themes; none means it’s in your hands.\n\nSuits: one suit dominating shows where the energy is (Wands action, Cups feelings, Swords thoughts, Pentacles money and body). A missing suit can matter too.\n\nNumbers: repeated numbers repeat a theme. Several Fives point to conflict and change.\n\nDirection: figures facing toward or away from each other can show connection or distance.\n\nThe app points out these patterns under “Reading it together” after every multi-card spread.'],
        ['6. The Fool’s Journey', 'The 22 Major Arcana tell one story: The Fool (0) sets out and meets each card as a stage of life. The Magician and High Priestess are first lessons in will and intuition; the Emperor and Empress, structure and care; the Lovers and Chariot, choice and drive.\n\nThe middle cards (Strength to Temperance) are inner tests: patience, solitude, luck, fairness, surrender, endings and balance. The Devil, Tower and Star are the dark night and the hope after it. The Moon, Sun, Judgement and World are confusion, clarity, awakening and completion.\n\nWhen you draw a Major, ask where you are on that journey.'],
        ['7. Court cards', 'Courts are the hardest cards for most readers. Each can be a person, a part of you, or a way of acting.\n\nPages: curious beginners and messages. Knights: action, often too much of it. Queens: mastery turned inward, care and emotional intelligence. Kings: mastery turned outward, leadership and control.\n\nCombine the rank with the suit: the Queen of Swords is clear, honest thinking turned inward; the Knight of Wands is a rush of passion and action.'],
        ['8. Reversals', 'A reversed card isn’t the “bad” version. Readers use reversals in a few ways: the energy is blocked or delayed, turned inward, overdone, or just weaker.\n\nIf you’re starting out, turn reversals off (top of the Tarot screen) until you know the upright meanings. Add them back when you want more nuance.'],
        ['9. Elements and dignities', 'Each suit has an element: Wands fire, Cups water, Swords air, Pentacles earth. Neighboring cards can strengthen or weaken each other.\n\nSame element: stronger. Fire and air feed each other, as do water and earth. Fire and water clash, as do air and earth.\n\nIn the Five Elements spread, notice whether a card’s suit matches the position it lands in.'],
        ['10. Keeping a journal', 'Save readings to your journal and look back after a week or a month. You’ll start to notice which cards keep showing up, and what they meant in hindsight.\n\nThat’s how readers really learn: not by memorizing all 78 meanings, but by building a personal history with each card.'],
        ['11. Reading responsibly', 'Tarot is a tool for reflection. It can’t see the future for certain, and it isn’t a substitute for medical, legal, financial or mental-health advice.\n\nIf you read for others, ask permission, stay kind, and never use a reading to scare someone. If a card feels frightening, remember most “scary” cards are about change, not disaster.'],
        ['12. Where tarot came from', 'Tarot began in northern Italy in the early 1400s as carte da trionfi, “triumph cards”: hand-painted luxury decks made for noble families like the Visconti of Milan, used for trick-taking card games.\n\nFor about 300 years it was just a game. The Tarot de Marseille pattern later fixed the order of the trumps and gave them the French names that “The Hanged Man” and “The Chariot” come from.\n\nIn 1781 Antoine Court de Gébelin claimed the cards held the lost wisdom of ancient Egypt. He was wrong, but the idea stuck, and soon after, Etteilla made the first deck designed for fortune-telling.\n\nIn the late 1800s the Hermetic Order of the Golden Dawn tied each card to astrology, the Hebrew letters and the Kabbalah. Those are the planet and sign links you see on each card in Alteria.\n\nIn 1909 Arthur Edward Waite and the artist Pamela Colman Smith made the Rider-Waite-Smith deck. Smith drew a full scene on every card, even the numbered ones, which made tarot far easier to learn. Most modern decks, Alteria’s included, still follow its imagery.\n\nThe full story is in Library › Books › Tarot.'],
      ],
      glossary: [['Spread', 'The layout of positions you place cards into.'], ['Arcana', 'Latin for “secrets.”'], ['Reversal', 'A card that lands upside down.'], ['Querent', 'The person asking the question.'], ['Significator', 'A card chosen to represent the querent (optional).']]
    },

    'western-horo': {
      title: 'Western horoscopes', intro: 'The zodiac most people in the US and Europe know, tied to the seasons.',
      basics: [
        ['What’s my sign?', 'Your “sign” usually means your Sun sign: where the Sun was on the day you were born. That’s what the dates under each sign show. Tap any sign to read its daily horoscope.'],
        ['What are the elements?', 'Fire (Aries, Leo, Sagittarius): bold and energetic. Earth (Taurus, Virgo, Capricorn): practical and steady. Air (Gemini, Libra, Aquarius): social and mental. Water (Cancer, Scorpio, Pisces): emotional and intuitive.'],
        ['How do I read the daily horoscope?', 'Today shows where your attention is pulled, based on where the Moon is. Love & money comes from Venus, Drive from Mars, and This month from the Sun. It is a general description of the day, not a prediction of fate.'],
        ['Why is my horoscope different from other apps?', 'Many horoscopes use general text written in advance. This one is calculated from where the planets actually are today, so it changes when the sky changes.']
      ],
      deeper: [
        ['Solar houses', 'Each sign is treated as the 1st house, and the next signs become houses 2–12. A planet’s house from your Sun sign shows which area of life it touches.'],
        ['Rising-sign horoscopes', 'If you know your birth time, many astrologers suggest reading your rising sign’s horoscope instead. It describes how events unfold for you. Turn this on in Birth chart or Me.'],
        ['Modalities', 'Cardinal signs start things (Aries, Cancer, Libra, Capricorn). Fixed signs sustain them (Taurus, Leo, Scorpio, Aquarius). Mutable signs adapt (Gemini, Virgo, Sagittarius, Pisces).']
      ],
      glossary: [['Tropical zodiac', 'Western zodiac anchored to the seasons: 0° Aries is the spring equinox.'], ['Ruler', 'The planet linked to a sign.'], ['Cusp', 'The border between two signs.']]
    },

    'western-sky': {
      title: 'The sky right now', intro: 'Where every planet actually is at this moment, calculated on your phone.',
      basics: [
        ['What am I looking at?', 'The wheel is the zodiac, with the signs around the edge. Each symbol inside is a planet, placed where it really is right now. The list below says the same thing in words.'],
        ['What do the degrees mean?', 'Each sign is 30° wide. “12° Leo” means the planet is 12° into Leo. In astrology, early degrees are associated with the start of that sign’s influence, and late degrees (around 29°) show a planet that is about to change sign.'],
        ['What do the planets stand for?', 'Sun: identity. Moon: feelings. Mercury: thinking and talking. Venus: love and money. Mars: drive. Jupiter: growth and luck. Saturn: discipline. Uranus: change. Neptune: dreams. Pluto: transformation. Tap any planet for more.']
      ],
      deeper: [
        ['The lines in the middle', 'These are aspects, angles between planets. Gold lines are hard aspects (90° squares and 180° oppositions) that bring tension and action. Blue lines are soft aspects (60° sextiles and 120° trines) that bring flow and ease.'],
        ['Accuracy', 'Positions use published orbital formulas and match real eclipses and conjunctions to within a few arcminutes, which is well under a degree.']
      ],
      glossary: [['Transit', 'A planet’s current position, especially compared with your birth chart.'], ['Aspect', 'An angle between two planets that astrologers treat as meaningful.'], ['Ingress', 'A planet entering a new sign.']]
    },

    'western-chart': {
      title: 'Your birth chart', intro: 'A snapshot of the sky at the exact moment and place you were born.',
      basics: [
        ['The big three', 'Sun: your core self and what drives you. Moon: your emotional needs and private self. Rising (Ascendant): your outward style and how people first see you. Most people relate to all three, not just their Sun.'],
        ['Why do I need a birth time?', 'The rising sign changes about every two hours and the houses depend on it, so without a time you get planets and signs but no rising sign or houses. Even an approximate time helps.'],
        ['What are houses?', 'Houses are 12 areas of life: self, money, communication, home, creativity, health and work, partnership, intimacy, travel and beliefs, career, friends, and the hidden or spiritual. H7 next to a planet means it sits in your 7th house.']
      ],
      deeper: [
        ['House system', 'This app uses whole-sign houses: the rising sign is the 1st house, the next sign is the 2nd, and so on. It’s the oldest system and the clearest for beginners. Some apps use Placidus, so planets near a house edge can land in different houses there.'],
        ['Midheaven (MC)', 'The highest point of the chart. It’s linked to career, reputation and life direction.'],
        ['Time zones', 'The time zone is filled in automatically from your city and date, including daylight saving. For births before the 1970s or in unusual places, double-check it; a wrong offset shifts your rising sign.']
      ],
      glossary: [['Ascendant', 'The sign rising on the eastern horizon at birth.'], ['Natal', 'Relating to your birth chart.'], ['Retrograde in a birth chart', 'Often read as that planet’s energy working more inwardly.']]
    },

    'vedic-rashifal': {
      title: 'Rashifal (Vedic daily reading)', intro: 'Vedic astrology, called Jyotish, is the traditional astrology of India. Rashifal means the reading for a rashi, or sign.',
      basics: [
        ['How is this different from Western?', 'Two big differences. First, Jyotish uses the sidereal zodiac, which is aligned to the actual stars and sits about 24° behind the Western zodiac, so your Vedic sign is often the one before your Western sign. Second, daily readings go by your Moon sign, not your Sun sign.'],
        ['What’s my rashi?', 'Your rashi is the sign the Moon was in when you were born. Add your birth date (and time if you know it) in Me and it’s found automatically. The Moon moves fast, so the time can matter.'],
        ['What does “favorable” or “mixed” mean?', 'Traditional rules say the Moon gives good results in certain houses counted from your rashi (the 1st, 3rd, 6th, 7th, 10th and 11th). A mixed day is traditionally read as a reason for patience, not for fear.'],
        ['What’s Sade Sati?', 'A roughly 7½-year stretch while Saturn (Shani) passes through the sign before your Moon, your Moon sign, and the sign after. It’s known for pressure, responsibility and growth through effort. It happens to everyone about every 30 years.']
      ],
      deeper: [
        ['Gochar', 'Gochar means transits. The classical texts list good houses for each planet counted from the Moon sign. For example, Jupiter favors the 2nd, 5th, 7th, 9th and 11th, and Saturn the 3rd, 6th and 11th. Rashifal combines the Moon, Sun, Jupiter and Saturn.'],
        ['Ashtama and Ardhashtama Shani', 'Saturn in the 8th from the Moon (Ashtama) or the 4th (Ardhashtama) are traditionally difficult transits that call for caution with health, home and risk.']
      ],
      glossary: [['Jyotish', 'The “science of light,” the Sanskrit name for Vedic astrology.'], ['Rashi', 'A sign (Mesha = Aries … Meena = Pisces).'], ['Chandra', 'The Moon.'], ['Shani', 'Saturn.'], ['Guru', 'Jupiter.']]
    },

    'vedic-panchang': {
      title: 'Panchang', intro: 'Panchang means “five limbs.” It’s the traditional Hindu almanac used to choose good times for events, festivals and fasts.',
      basics: [
        ['The five limbs', 'Tithi: the lunar day. Nakshatra: the Moon’s star. Yoga: a combination of the Sun and Moon. Karana: half a tithi. Vara: the weekday. Together they describe the quality of the moment.'],
        ['Tithi', 'The month is split into 30 lunar days based on the distance between the Sun and Moon. Shukla paksha is the bright, waxing half ending at Purnima (full moon). Krishna paksha is the dark, waning half ending at Amavasya (new moon). Many fasts and festivals, like Ekadashi, follow tithis.'],
        ['Nakshatra', 'The sky is divided into 27 lunar mansions, each with a deity and a symbol. The Moon passes through about one a day. Tap the nakshatra to learn about it.'],
        ['Vara', 'Each weekday is ruled by a planet: Sunday by the Sun, Monday by the Moon, Tuesday by Mars, Wednesday by Mercury, Thursday by Jupiter, Friday by Venus and Saturday by Saturn. In this system the day changes at sunrise, not midnight.']
      ],
      deeper: [
        ['Timing', 'A real panchang lists sunrise and the exact times each limb changes. These values are for this moment. For ceremonies, confirm with a local panchang or a priest, since sunrise depends on your location.'],
        ['Vishti (Bhadra) karana', 'Traditionally avoided for starting important work.'],
        ['Grahas list', 'The nine Vedic planets with their sidereal positions and nakshatra padas. Rahu and Ketu are the Moon’s nodes, the points where eclipses happen.']
      ],
      glossary: [['Paksha', 'A lunar fortnight.'], ['Pada', 'A quarter of a nakshatra (3°20′).'], ['Muhurta', 'An auspicious time chosen using the panchang.']]
    },

    'vedic-kundli': {
      title: 'Your kundli', intro: 'A kundli (also called janam kundli) is your Vedic birth chart.',
      basics: [
        ['Lagna, Chandra, Nakshatra', 'Lagna: your rising sign, the base of the whole chart. Chandra rashi: your Moon sign, used for daily readings. Janma nakshatra: the Moon’s nakshatra at birth, very important for personality and naming.'],
        ['How to read the square chart', 'This is the South Indian style. The signs always sit in the same boxes, starting with Mesha (Aries) second from the top left and running clockwise. The box with the diagonal line and “La” is your Lagna. Planet abbreviations: Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu. A small ᴿ means retrograde.'],
        ['Why are my signs different from Western?', 'Jyotish uses the sidereal zodiac, which sits about 24° behind the Western one. Your planets are in the same place in the sky; the zodiac is just measured differently.'],
        ['What is a dasha?', 'Vimshottari dasha is a 120-year timeline of planetary periods that starts from your Moon’s nakshatra at birth. Each period (mahadasha) is associated with its planet’s themes for that part of life, and each has smaller sub-periods (antardashas).']
      ],
      deeper: [
        ['Settings used', 'Lahiri (Chitrapaksha) ayanamsa, the Indian government standard; whole-sign houses from the Lagna; mean nodes for Rahu and Ketu; and Vimshottari dasha with 365.25-day years. Other software may use the true node or a different ayanamsa, which shifts things by a little.'],
        ['North Indian charts', 'Many people know the diamond-shaped North Indian chart, which places houses in fixed spots instead of signs. The planets are the same; only the drawing differs.'],
        ['Dasha balance', 'The first dasha is partly used up at birth, depending on how far the Moon had traveled through its nakshatra. That’s why your first period is shorter than its full length.']
      ],
      glossary: [['Graha', 'A planet (literally, “one that seizes”).'], ['Bhava', 'A house.'], ['Mahadasha / Antardasha', 'A major period / a sub-period within it.'], ['Rahu / Ketu', 'The north and south lunar nodes, the shadow planets.']]
    },

    'num-pythagorean': {
      title: 'Numerology (Western)', intro: 'Numerology reads meaning into the numbers in your birth date and name.',
      basics: [
        ['How does it work?', 'Each letter gets a number from 1 to 9 (A=1, B=2 … I=9, then J=1 again). Numbers are added and reduced to one digit: 28 → 2+8 = 10 → 1+0 = 1.'],
        ['Life Path', 'The most important number. It comes from your full birth date and describes the road you’re on and the lessons that keep coming back.'],
        ['Expression, Soul Urge, Personality', 'Expression (all letters of your name): your talents and how you show up. Soul Urge (vowels): what you want deep down. Personality (consonants): the first impression you give.'],
        ['Which name do I use?', 'Traditionally, the full name on your birth certificate. Many people also check the name they go by now for comparison.']
      ],
      deeper: [
        ['Master numbers', '11, 22 and 33 aren’t reduced in the core numbers. They are read as more intense versions of 2, 4 and 6, with more potential and more pressure.'],
        ['Cycles', 'Your Personal Year runs 1 to 9 and resets: 1 is beginnings and 9 is endings. Personal Month and Day sit inside it. Universal Day is the same for everyone.'],
        ['Method', 'Each part of the name is reduced separately, then combined. Y is counted as a consonant here, though some numerologists treat it as a vowel when it sounds like one.']
      ],
      glossary: [['Reduce', 'Add digits together until one digit remains.'], ['Pythagorean', 'The modern Western letter system, named after the Greek philosopher.']]
    },

    'num-chaldean': {
      title: 'Numerology (Indian / Chaldean)', intro: 'The system most used in India, where each number is ruled by one of the nine planets.',
      basics: [
        ['The three numbers', 'Moolank (psychic number) comes from your birth day only and shapes how you see yourself. Bhagyank (destiny number) comes from your whole birth date and shows the direction life pushes you. Namank (name number) comes from the name you use.'],
        ['The ruling planets', '1 Sun, 2 Moon, 3 Jupiter, 4 Rahu, 5 Mercury, 6 Venus, 7 Ketu, 8 Saturn, 9 Mars. Each number carries its planet’s qualities.'],
        ['Why are letter values different?', 'Chaldean numerology assigns letter values by sound and tradition, from 1 to 8. The number 9 is treated as sacred, so no letter gets it.'],
        ['“In harmony”', 'When your name number matches your Moolank or Bhagyank, people consider the name supportive. This is why some people adjust the spelling of their name.']
      ],
      deeper: [
        ['The name you use', 'Chaldean practice reads the name you actually go by every day, not just your legal name, because it is the name used most often.']
      ],
      glossary: [['Moolank', 'Root number.'], ['Bhagyank', 'Fortune or destiny number.'], ['Namank', 'Name number.']]
    },
    decks: {
      title: 'Buying a deck', intro: 'Which decks are public domain, and what you’re really paying for.',
      basics: [
        ['What does “public domain” mean?', 'The copyright on the art has run out, so it belongs to everyone. Anyone can print it, sell it, change it or read with it. When you buy a public domain deck, you’re paying for the printing, the card stock, the box, the guidebook and the back design, not for the pictures.'],
        ['Which classic decks are public domain?', 'The original 1909 Rider–Waite–Smith art by Pamela Colman Smith (public domain in the US for decades, and in the UK and EU since January 2022). The Tarot de Marseille patterns of the 1600s and 1700s. The Visconti-Sforza cards of the 1400s. The Sola Busca deck of 1491, the oldest complete 78-card deck. Etteilla’s decks of the late 1700s, and the early Lenormand decks of the 1800s. Every traditional deck in Alteria is one of these.'],
        ['Which famous decks are not?', 'The Thoth Tarot, painted by Lady Frieda Harris for Aleister Crowley in the 1940s and first published in 1969, is still under copyright. So are recolored and redrawn editions of the Rider–Waite–Smith: the new colors and linework are new work, even though Smith’s drawings underneath are free. And nearly every modern deck belongs to its artist or publisher.'],
        ['So what should a public domain deck cost?', 'A plain reprint of public domain art should be cheap. Paying more makes sense for things you can feel and see: thick card stock, gilded edges, a sturdy box, a good guidebook, or a card back you love. Be wary of “collector” prices on new reprints of art anyone can print. Genuine old printings are different: there you’re paying for a rare object, not the pictures.'],
        ['Do I need a physical deck to read?', 'No. Alteria’s traditional decks are complete and free. Many readers still like shuffling real cards, and you can log a pull from your own deck under Read › Log a real pull.']
      ],
      deeper: [
        ['Showing cards in your own readings and videos', 'Public domain art is safe to show anywhere. For a modern deck, check what its artist or publisher allows: many are happy to see their cards in readings and videos, and some set limits on selling prints or products with them.'],
        ['Making your own deck from public domain art', 'Work from scans of the original printings rather than a modern edition, since a modern recoloring or restoration can carry its own rights. Brand names printed on modern editions can be trademarks even when the art itself is free, so give your deck its own name.'],
        ['Why the same card looks different between editions', 'Old decks were printed by hand from woodblocks or plates and colored with stencils, so every printing drifted a little. Modern editions are often cleaned up, recolored or redrawn. If a detail matters to you, compare against scans of an early printing.'],
        ['This isn’t legal advice', 'Copyright differs between countries and can turn on details like who painted what and when it was first published. If you plan to sell something made from a deck’s art, check the rules where you live, or ask someone who knows the law there.']
      ],
      glossary: [['Public domain', 'Work whose copyright has expired or never existed: free for anyone to use.'], ['Reprint', 'A new printing of an existing deck.'], ['Recolor', 'A new edition with new colors added to old line art; the new colouring can be copyrighted.'], ['Facsimile', 'A reproduction made to look like a specific old copy, wear and all.']]
    },
    runes: {
      title: 'Runes, explained',
      intro: 'Runes are the letters of an old Germanic alphabet. Here they’re drawn or cast like stones and read as prompts for reflection.',
      basics: [
        ['What are runes?', 'The Elder Futhark is the oldest runic alphabet, used from roughly the 2nd to the 8th century. It has 24 letters, each with a name that is also a word, like Fehu (cattle, wealth) or Sowilo (sun). Those names are where the meanings come from.'],
        ['Were they used for fortune telling?', 'There’s very little evidence of it. People carved runes for names, memorials and sometimes charms. Reading them as an oracle is mostly a modern practice that grew in the 20th century, especially after Ralph Blum’s 1982 book.'],
        ['How do I start?', 'Pick a spread, type a question if you have one, and tap Draw. Tap any stone to read about it. The Single Rune is a good daily habit, and the Three Norns works for most questions.'],
        ['What is merkstave?', 'A rune that lands upside down is called merkstave, and it shows the rune’s harder side. Nine runes look the same both ways, so they can’t be merkstave. You can switch upside-down runes off with Reversed cards in Settings.'],
        ['Casting Nine', 'Nine stones are thrown on the cloth. Only the ones that land face up are read; face-down stones are not read. Stones near the center relate most directly to the question, and stones near the edge describe the background.']
      ],
      deeper: [
        ['The three aettir', 'The 24 runes come in three groups of eight, called aettir: Freyr’s, Heimdall’s and Tyr’s. Some readers notice which group shows up most as a theme for the reading.'],
        ['The Three Norns', 'The Norns are the women of Norse myth who tend the roots of the world tree: Urd (what has been), Verdandi (what is) and Skuld (what is becoming). The spread borrows their names.'],
        ['The stone sets', 'The gemstone and rock sets are for looks; any set reads the same. Change yours from the stone row above the spreads, or under Library › Sets.']
      ],
      glossary: [['Futhark', 'The runic alphabet, named after its first six letters: F, U, Th, A, R, K.'], ['Aett', 'One of the three groups of eight runes (plural: aettir).'], ['Merkstave', 'A rune landing upside down; its harder or blocked side.'], ['Cast', 'Throwing several runes at once and reading where they land.']]
    },
    crystals: {
      title: 'Crystals, explained',
      intro: 'Stones drawn from a bag or cast onto a circle, each one read as a prompt for reflection.',
      basics: [
        ['How do I start?', 'Pick a spread, type a question if you have one, and tap the bag. Tap any stone to read it. One Stone is a good daily habit, and Three Stones works for most questions.'],
        ['Cast the Circle', 'Seven stones are thrown onto the circle. A stone in the centre is the heart of the question. The four sides are Mind, Work, Home and Heart, and a stone that rolls outside the circle is not read.'],
        ['Do crystals have powers?', 'No study has found any. In one well-known test, people holding fake crystals reported the same feelings as people holding real ones. The meanings here come from tradition and are offered as things to think about.']
      ],
      deeper: [
        ['Your bag', 'Tap the bag row to choose a bag and which stones go in it. Put in only the stones you own, if you like. Casting needs at least seven.'],
        ['Where this comes from', 'Casting stones and reading where they land is called lithomancy. It has old roots, but most of today\u2019s crystal meanings come from the last fifty years.']
      ],
      glossary: [['Lithomancy', 'Reading stones by casting them and seeing where they land.'], ['Tumbled stone', 'A small stone polished smooth in a rotating drum.'], ['Cast', 'Throwing several stones at once and reading where they land.']]
    },
    dreams: {
      title: 'Dreams, explained',
      intro: 'A private dream journal, with the symbols from the Dreams book picked out for you, and the option to pull cards on a dream.',
      basics: [
        ['How do I start?', 'Tap Write down a dream as soon as you wake. Write down the images and the feeling first, in any order, without correcting anything. Add a name and a mood if you like, then save.'],
        ['What are the underlined words?', 'When something you wrote matches a common dream or a symbol in the Dreams book, it\u2019s underlined. Tap it to read what it can mean. These are prompts to think with, not rules.'],
        ['Can I look up a symbol without writing a dream?', 'Yes. Type it in Look up a symbol, or open Browse every symbol in the book.']
      ],
      deeper: [
        ['Pulling cards on a dream', 'Open a saved dream and tap Pull cards on this dream. Alteria lays the four-card Dream Reading spread (theme, message, what it reflects, what to do) and keeps the cards with the dream.'],
        ['Patterns', 'Once you have a few dreams saved, Alteria shows the symbols and moods that keep coming back. It only counts; it never guesses what your dreams say about you.'],
        ['Lucid and recurring dreams', 'Mark a dream lucid if you knew you were dreaming, and recurring if you\u2019ve had it before. Recurring dreams are traditionally given the most attention.'],
        ['Privacy', 'Your dreams stay on this phone. Nothing is uploaded anywhere.']
      ],
      glossary: [['Lucid dream', 'A dream in which you know you\u2019re dreaming.'], ['Recurring dream', 'A dream that comes back, often when something in life is unresolved.'], ['Symbol', 'An image in a dream that may stand for something else.']]
    },
    lenormand: {
      title: 'Lenormand, explained',
      intro: 'A 36-card deck read in pairs and lines. The cards are plain everyday symbols, and the reading comes from how they combine.',
      basics: [
        ['Where does it come from?', 'The deck began as a German parlor game, Johann Kaspar Hechtel’s Game of Hope from around 1799. After the famous French fortune teller Marie Anne Lenormand died, publishers put her name on it, though there’s no sign she ever used these cards.'],
        ['How is it different from tarot?', 'Tarot cards carry a lot on their own. Lenormand cards are simple, like nouns and adjectives, and you read them together like a sentence. Rider + Letter is news by message; Ship + House might be a move.'],
        ['How do I start?', 'Pick a spread, type a question if you have one, and tap Draw. Start with the Line of Three: read the cards left to right as one short sentence. Tap any card for its meaning.']
      ],
      deeper: [
        ['Reading pairs', 'The first card is usually the subject and the second describes it. Clouds + Sun is confusion clearing up; Sun + Clouds is a good thing that has gone hazy.'],
        ['The Nine-Card Box', 'The middle card is the heart of it. Read the rows, the columns, the two diagonals and the four corners as small sentences around it.'],
        ['The Grand Tableau', 'All 36 cards laid out in four rows of nine. Each spot is a house, named after the card numbered for that spot. Find your own card (the Woman or the Man, you pick), see which house it landed in, then read the cards touching it. Cards to its left lean toward the past, to its right toward the future.'],
        ['The playing-card insets', 'Each card shows a small playing card in the corner. They come from the original game, and some readers use them for timing or extra detail.']
      ],
      glossary: [['Combination', 'Two or more cards read together as one idea.'], ['House', 'In the Grand Tableau, the meaning of the spot a card lands on.'], ['Significator', 'The card that stands for you, the Woman or the Man.'], ['Inset', 'The small playing card shown on each Lenormand card.']]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
