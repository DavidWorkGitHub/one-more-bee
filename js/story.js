// The cast and what they say. Edit or add lines freely; every list can be any length.
//
//   hi      on the title screen          few / many  after a day with a small or huge swarm
//   calm    after an ordinary day        before5 / after5 / before10  around the bosses
//   win / lose / far                     when a run ends, and when flying past day 10
//   north / before15 / after15           up in the snow, and around the boss there
//   late                                 before the bosses on days 20, 25 and 30

const PREMISE = 'The hornets want this meadow. Keep your hive alive for ten days.';
const CAST = {
  honey: {
    name: 'Marigold',
    hi: [
      "Morning, little ones. The flowers won't pick themselves.",
      'No need to rush. We do this one day at a time.',
      'I saved you the sunny spot by the door.',
    ],
    calm: [
      'I counted everyone back in. Twice.',
      'Good work. Rest your wings, then we go again.',
      'That jar looks lovely on the shelf.',
      'I leave a light on for the ones still flying.',
      'The meadow smells better already.',
    ],
    few: 'We are few tonight. Stay close together.',
    many: 'Listen to that hum. We could wake the whole valley.',
    before5: 'Something big is circling the meadow. Watch it first, then dash.',
    after5: 'I never want to see that thing again. Well done.',
    before10: 'Vespera used to be my neighbour. Be careful with her.',
    win: "It's over. Let the meadow sleep. You've earned it.",
    lose: 'Come home. We try again when the sun is up.',
    far: 'Nobody from our hive has flown this far. Is that... snow?',
    north: [
      'My wings are stiff with frost. I would not miss this for anything.',
      'Huddle up, little ones. Warm in the middle, take turns.',
    ],
    before15: 'Something pale is asleep up here. Let it sleep, if it lets us.',
    late: [
      'That pond is croaking. I have never liked a pond that croaks.',
      'There is a very large snowball up ahead. It is wearing a crown.',
      'It is the bear. The real one. Whatever happens tomorrow, I am proud of you.',
    ],
    after15: 'Can you feel that? The snow is starting to drip.',
  },
  war: {
    name: 'Thistle',
    hi: [
      'Stingers sharp? Good. Breakfast can wait.',
      'The wasps got up early. So did I.',
      "I don't start fights. I finish them before lunch.",
    ],
    calm: [
      'They ran. I respect that.',
      'Fewer wasps than yesterday. I keep a list.',
      'Pollen is nice. Winning is nicer.',
      'Get some sleep. That last bunch looked angry.',
      'I drew a map of where they live. For later.',
    ],
    few: 'Small swarm, small target. I like it.',
    many: "That isn't a swarm. That's weather.",
    before5: 'A big one at last. I was getting bored.',
    after5: 'Bigger than me. Slower than me. Typical.',
    before10: 'Vespera took my old hive. Tomorrow I take it back.',
    win: 'Go and tell the other hornets what happened here.',
    lose: 'Again. And this time, stay angry.',
    far: 'Off the edge of the map. It is cold here. Good. Cold keeps you sharp.',
    north: ['The cold is just one more thing to sting.', 'I dodged a snowball today. Then I threw one back.'],
    before15: 'A moth. A big, cold, rude moth. Mine.',
    late: [
      'A toad. They eat us like sweets. Tomorrow he chokes.',
      'Some beetle thinks he is a king. I will bring him the bill.',
      "The bear took my grandmother's hive. I have waited my whole life for tomorrow.",
    ],
    after15: 'So much for eternal winter. It lasted five days.',
  },
  nurse: {
    name: 'Clover',
    hi: [
      'Has everybody eaten? Nobody flies on an empty tummy.',
      "I knitted you all tiny scarves. They won't help, but still.",
      'Hold wings when you cross the pond.',
    ],
    calm: [
      'Three new eggs today. One of them has your eyes.',
      'You are all very brave and very sticky.',
      'Nap first. Then heroics.',
      'The little ones ask about you every night.',
      'If a wasp is rude to you, you tell me.',
    ],
    few: "So many empty beds. Let's fill them again.",
    many: "I've run out of names. This one is Gary. So is that one.",
    before5: "Don't show off for the big one. Just come back.",
    after5: 'Look at you! Who wants honey?',
    before10: "Vespera was somebody's baby once. Dash her anyway.",
    win: 'All home, all safe. That was the only prize I wanted.',
    lose: 'Oh, my loves. Come here. Tomorrow will be kinder.',
    far: 'Snow! Everybody put on your scarves. I TOLD you they would help.',
    north: ['Whose mitten is this? It has four thumbs.', 'Soup for everyone. No, you may not land in it.'],
    before15: 'Big moth tomorrow. Mittens on, all six of them.',
    late: [
      'If a toad sticks his tongue out at you, that is rude AND dangerous.',
      'His Majesty made a snowball! It is lovely. Please break it.',
      'I packed the bear a sandwich, in case he only needs a snack. Do be careful.',
    ],
    after15: "I kept one snowball. It's in the pantry. Don't tell the others.",
  },
};
const TAUNTS = {
  hornet: ['Mmm. Bees.', 'You brought me lunch!'],
  weaver: ['Do sit down. You seem stuck.', 'Mind the threads, dear.'],
  mantis: ['You never saw me. Until now.', 'Hold still. This is my good side.'],
  sarge: ['Form a line! A STRAIGHT line!', 'Call that a swarm? Drop and give me twenty!'],
  toad: ['Oh good. Breakfast delivers.', 'One gulp or two?'],
  king: ['Kneel before the ball!', 'It took me all winter to roll this.'],
  bear: ['Something smells like honey. It is you.', 'I brought my own napkin.'],
  rime: [
    'Shut the door! You are letting the warm in.',
    'Hush. The snow is sleeping.',
    'What noisy little coals you are.',
  ],
  queen: ['This meadow is mine!', 'Another little queen?', 'You should have stayed asleep.'],
};

const oneOf = (list, n) => list[n % list.length];
// The line for the evening before R.day. It depends only on the run, so it doesn't change as the screen redraws
function eveningLine() {
  const c = CAST[R.queen];
  if (R.day % 5 === 0)
    return (
      { queen: c.before10, rime: c.before15, toad: c.late[0], king: c.late[1], bear: c.late[2] }[
        bossKind()
      ] || c.before5
    );
  if (R.day === 6) return c.after5;
  if (R.day === DAYS + 1) return c.far;
  if (R.day > DAYS && R.day % DAYS === 6) return c.after15;
  if (inNorth() && R.day % 2) return oneOf(c.north, R.kills);
  if (R.bees < 8) return c.few;
  if (R.bees > 70 && R.day % 2) return c.many;
  return oneOf(c.calm, R.day + R.kills);
}
const speech = (queen, line) =>
  `<div class="said">${ic('face_' + queen)}<p><b>${CAST[queen].name}</b>${line}</p></div>`;
const PRESENT = {
  honey: "Happy Christmas, little ones! There's a present under the tree for you.",
  war: 'There is a present under the tree. For you. Open it before I change my mind.',
  nurse: "I wrapped your present twice. The first time, the corners weren't straight.",
};
const greeting = () =>
  M.runs
    ? speech(M.queen, giftWaiting() ? PRESENT[M.queen] : oneOf(CAST[M.queen].hi, M.runs))
    : `<p>${PREMISE}</p>`;
function taunt(b) {
  // pa entries fade out over their life, so a longer one stays readable
  G.pa.push({ x: b.x, y: b.y + 96, t: oneOf(TAUNTS[b.kind], M.runs), c: '#ffd0bd', l: 2.6 });
}
