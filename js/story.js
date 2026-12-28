// The cast and what they say. Edit or add lines freely; every list can be any length.
//
//   hi      on the main menu             few / many  after a day with a small or huge swarm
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
  hunter: {
    name: 'Bramble',
    hi: [
      'Flowers are for people who are scared of wasps.',
      'I lost the eye in a fight. You should see the other wasp. You can. He is on the wall.',
      'Quiet. Hear that buzzing? That is breakfast money.',
    ],
    calm: [
      'Good hunting. My pockets are full.',
      'They keep coming, and I keep getting richer.',
      'I would like to thank every wasp who made this possible.',
      'One day they will learn. I hope not.',
      'Count the stingers. Then count them again.',
    ],
    few: 'Few bees. Fine. More for each of us.',
    many: 'So many of us. I almost feel sorry for them. Almost.',
    before5: 'That one is worth more than all of the others together.',
    after5: 'That goes above the fireplace.',
    before10: 'I have kept a space on the wall for Vespera since spring.',
    win: 'The wall is full. I need a bigger wall.',
    lose: 'The hunt went wrong. Sharpen everything. We go again.',
    far: 'Fresh tracks in the snow. Big ones. Oh, this is my favourite day.',
    north: [
      'Things up here have never heard of me. They will.',
      'Snow is good. You can see where they went.',
    ],
    before15: 'A moth the size of a barn door. Do not damage the wings.',
    late: [
      'It has a tongue as long as I am. I want it for a skipping rope.',
      'He hides behind a snowball. A hunter does not hide. Well. Sometimes.',
      'The bear. Every hunter has one that got away. Not tomorrow.',
    ],
    after15: 'It is warmer already. Pity. I liked the tracks.',
  },
  trade: {
    name: 'Primrose',
    hi: [
      'Good morning! Time is honey, my dears.',
      'Buy low, sell high, and never pay for a flower.',
      'I had a word with the shop. Everything is half price. You are welcome.',
    ],
    calm: [
      'Another day in the black. And the yellow.',
      'I have written it all down in the big book.',
      'Spend it wisely. Or spend it on me.',
      'A penny saved is a bee earned.',
      'The wasps offered to invest. I said no.',
    ],
    few: 'We seem to be short of staff.',
    many: 'Look at this workforce! And not one of them has asked for a holiday.',
    before5: 'Something large would like to see the manager.',
    after5: 'That account is now closed.',
    before10: 'Vespera still owes me two jars from last summer. With interest.',
    win: 'A record year! Bonuses for everybody. Small ones.',
    lose: 'We are not broke. We are between fortunes.',
    far: 'A whole new market! Rather a cold one.',
    north: ['Nobody here sells scarves. I see an opening.', 'I swapped three jars for a sledge. A bargain.'],
    before15: 'That moth has been undercutting us on candles for years.',
    late: [
      'The toad wants to buy the company. For lunch.',
      'He calls it a kingdom. I call it one snowball and a lot of debt.',
      'Do not make a deal with the bear. He never reads the small print.',
    ],
    after15: 'Snow is melting. Sell the sledge!',
  },
  tiny: {
    name: 'Foxglove',
    hi: [
      'We may be small, but so is a bee sting.',
      'There are twenty-four of us. That is twenty-four too many for them.',
      'Everybody here? Good. That did not take long.',
    ],
    calm: [
      'Push-ups! Six legs each!',
      'I know all of your names. And your best moves.',
      'They laughed at us this morning. They are not laughing now.',
      'Quick, quiet, gone. Perfect.',
      'More training tomorrow. You will hate it.',
    ],
    few: 'Oh. Now we really are few. Stick to me like honey.',
    many: 'Full house. Everybody else can hold the towels.',
    before5: 'It is big. Good. Big things turn round slowly.',
    after5: 'Bigger they are, louder the thud.',
    before10: 'Vespera has an army. We have a plan. The plan is running fast.',
    win: 'Twenty-four bees. One very surprised hornet queen.',
    lose: 'We were quick. Next time we are quicker.',
    far: 'The snow is deeper than I am tall. So is most grass.',
    north: ['If you lose me, look for the hat.', 'We all fit in one mitten. Warmest night of my life.'],
    before15: 'She will not even see us coming. I have to jump to be seen.',
    late: [
      'We are too small to be a snack. Tell him that, and then run.',
      'That snowball is fifty of me. I have measured.',
      'One bear, twenty-four bees. I almost feel bad for him.',
    ],
    after15: 'Can somebody lift me out of this puddle?',
  },
  lazy: {
    name: 'Dandelion',
    hi: [
      'Mmm? Oh. Is it morning again?',
      'I would come with you, but I have only just sat down.',
      'I taught the drones to do it. It took all winter. I napped in between.',
    ],
    calm: [
      'Was that today? I heard it from the hammock.',
      'You all look so busy. It is making me tired.',
      'I whistled seven times. I need a lie-down.',
      'Wake me when there is honey.',
      'A good day. I moved twice.',
    ],
    few: 'Nice and quiet in here. A bit too quiet.',
    many: 'So much buzzing. Has anybody seen my ear plugs?',
    before5: 'Something is making a racket out there. Drones? Deal with it.',
    after5: 'Is it gone? Lovely. Shut the door.',
    before10: 'Vespera shouts so much. One good whistle, and back to bed.',
    win: 'Did we win? In my sleep? I knew I could.',
    lose: 'Never mind. Tomorrow is another nap.',
    far: 'It is snowing. That means everybody stays in bed. No?',
    north: [
      'Five more minutes. It is warm under here.',
      'The drones made me a hot chocolate. I did not even whistle.',
    ],
    before15: 'A moth who wants endless winter nights. We might get along.',
    late: [
      'He sits in a pond all day with his mouth open. I respect that.',
      'He rolls that thing around ALL DAY. I am exhausted just looking.',
      'Bears sleep for five months. And they call ME lazy.',
    ],
    after15: 'Spring already? I had only just got comfy.',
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
  keeper: ['So THIS is where it all went.', 'Come here, little honey makers.'],
  keith: ['I had the bread ready and everything!', 'Do you know how long I have waited?'],
  machine: ['How do you turn this thing LEFT?', 'Mind out! I have only had one lesson!'],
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
  hunter: 'I caught you a present. It is under the tree. It has stopped moving.',
  trade: 'A present, under the tree. Free of charge! Do not tell anybody I said that.',
  tiny: 'There is a present under the tree. I am behind it. No, down here.',
  lazy: 'Your present is under the tree. I nearly wrapped it.',
};
// When the village is dark
const SPOOKED = {
  honey: 'Stay close to me, little ones. Something is watching the hive.',
  war: 'Good. I was getting bored of the daylight.',
  nurse: 'Everybody hold wings. Nobody wanders off.',
  hunter: 'Listen. They are out hunting too.',
  trade: 'Nobody is buying anything out here. I do not like it.',
  tiny: 'The trees have a LOT of eyes. You notice that, from down here.',
  lazy: 'I was having such a lovely dream. This is not it.',
};
const greeting = () =>
  night.is()
    ? SPOOKED[M.queen]
    : M.runs
      ? giftWaiting()
        ? PRESENT[M.queen]
        : oneOf(CAST[M.queen].hi, M.runs)
      : PREMISE;
function taunt(b) {
  // pa entries fade out over their life, so a longer one stays readable
  G.pa.push({ x: b.x, y: b.y + 96, t: oneOf(TAUNTS[b.kind], M.runs), c: '#ffd0bd', l: 2.6 });
}
