// More achievements, on top of the ones in achievements.js. Nearly all of these just count something: M.tally has the
// numbers, and they are added up in quests.js and wherever the thing itself happens.

const sumOf = (list) => list.reduce((n, k) => n + beatenOf(k), 0),
  allBosses = () => Object.keys(BUGS).filter((k) => BUGS[k].boss),
  ownSkins = (slot) => M.own.filter((id) => id.startsWith(slot + '.')).length,
  // how many of some things have been done at least once. They are counted as q_honey, q_war and so on
  kindsOf = (letter, list) => Object.keys(list).filter((k) => M.tally[`${letter}_${k}`] > 0).length,
  sumThird = () => Object.keys(BOSSES).reduce((n, k) => n + (M.tally['t_' + k] || 0), 0),
  wearsIt = (slot, k) => OUTFITS.wearing(slot) === k;

// group: { name of the achievement: [icon, title, what to do, medal, how much, how far the player has got, hint] }
// The ones without a number are handed out by earn() somewhere else. A hint makes it a secret
const MORE_ACH = {
  fly: {
    spotless: [
      'trail.bubbles',
      'Squeaky clean',
      'From day 3 on, clear 3 days in a row without losing a bee',
      'silver',
      3,
      () => M.tally.spotless,
    ],
    spotless5: [
      'coat.china',
      'Handle with care',
      'From day 3 on, clear 5 days in a row without losing a bee',
      'gold',
      5,
      () => M.tally.spotless,
    ],
    crowd: ['k_twins', 'Bit of a crowd', 'Have 250 bees at once', 'gold', 250, () => M.tally.swarm],
    cloud: ['cloud', 'Is that a cloud?', 'Have 500 bees at once', 'royal', 500, () => M.tally.swarm],
    flowers2: ['k_seeds', 'Flower power', 'Empty 2,500 flowers', 'gold', 2500, () => M.tally.flowers],
    flowers3: [
      'hat.flowers',
      'The whole garden centre',
      'Empty 10,000 flowers',
      'royal',
      10000,
      () => M.tally.flowers,
    ],
    gold25: ['k_midas', 'Golden touch', 'Empty 25 golden flowers', 'silver', 25, () => M.tally.gold],
    gold150: ['coat.gold', 'All that glitters', 'Empty 150 golden flowers', 'gold', 150, () => M.tally.gold],
    triple: ['pots', 'Eyes bigger than your jar', 'Gather three times the target in one day', 'gold'],
    lunch: [
      'k_lunch',
      'Home for lunch',
      'From day 3 on, fly home with 12 seconds or more on the clock',
      'silver',
    ],
    fine: ['k_overtime', 'Cutting it fine', 'Reach the target in the very last second', 'silver'],
    peace: ['hat.halo', 'Not even once', 'Clear day 3 or later without a single dash', 'silver'],
    places: [
      'k_breeze',
      'Get out more',
      'Fly to every kind of place at least once',
      'silver',
      () => Object.keys(ROUTES).length,
      () => kindsOf('r', ROUTES),
    ],
    days50: ['k_dawn', 'Fifty sunsets', 'Clear 50 days', 'silver', 50, () => M.tally.days],
    days250: ['hat.moon', 'What day is it?', 'Clear 250 days', 'gold', 250, () => M.tally.days],
    runs50: ['k_encore', 'One more, one more', 'Play 50 runs', 'gold', 50, () => M.runs],
    wins5: ['hat.crown', 'Winner, winner', 'Win 5 runs', 'gold', 5, () => M.wins],
    wins25: ['hat.trophy', 'Somebody stop her', 'Win 25 runs', 'royal', 25, () => M.wins],
    fast5: [
      'k_haste',
      'In a hurry',
      'Win a run in under 5 minutes',
      'gold',
      1,
      () => +(M.fastest > 0 && M.fastest <= 3000),
    ],
    fast4: [
      'trail.bolts',
      'Blur',
      'Win a run in under 4 minutes',
      'royal',
      1,
      () => +(M.fastest > 0 && M.fastest <= 2400),
    ],
    far20: ['@rime', 'Colder and colder', 'Clear day 20', 'gold', 20, () => M.far],
    far35: ['hat.igloo', 'Are we there yet?', 'Clear day 35', 'royal', 35, () => M.far],
  },
  fight: {
    strike: ['trail.flames', 'Strike!', 'Beat 5 enemies with one dash', 'gold', 5, () => M.tally.combo],
    wasps: ['@wasp', 'No picnic', 'Beat 250 wasps', 'silver', 250, () => beatenOf('wasp')],
    beetles: ['@beetle', 'Tin openers', 'Beat 100 beetles', 'silver', 100, () => beatenOf('beetle')],
    darts: ['@fly', 'Swat', 'Beat 75 dragonflies', 'silver', 75, () => beatenOf('fly')],
    moths: ['@moth', 'Lights out', 'Beat 50 frost moths', 'silver', 50, () => beatenOf('moth')],
    rollers: ['@roller', 'Snowball fight', 'Beat 50 snow rollers', 'silver', 50, () => beatenOf('roller')],
    pests2: ['flame', 'Pest control, again', 'Beat 1,500 enemies', 'royal', 1500, () => sumOf(pests())],
    shells2: ['k_shell', 'Nutcracker', 'Crack 100 beetle shells', 'gold', 100, () => M.shells],
    busy: ['k_streak', 'Rush hour', 'Beat 20 enemies in one day', 'gold'],
    spree: ['k_hunter', 'Against the odds', 'Beat 100 enemies in one run', 'gold', 100, () => M.tally.spree],
    dave: ['@c_giant', "Dave's day off", 'Beat Massive Dave 3 times', 'silver', 3, () => beatenOf('c_giant')],
    boo: ['@c_ghost', 'Boo who?', 'Beat Boo 3 times', 'silver', 3, () => beatenOf('c_ghost')],
    steve: [
      '@c_thief',
      'Give that back',
      'Beat Sticky Steve 3 times',
      'silver',
      3,
      () => beatenOf('c_thief'),
    ],
    champs2: [
      'ring',
      'Heavyweight',
      'Beat 30 champions',
      'gold',
      30,
      () => sumOf(Object.keys(CHAMPS).map((k) => 'c_' + k)),
    ],
    dashes: ['wing', 'Whoosh', 'Dash 1,000 times', 'silver', 1000, () => M.tally.dashes],
    dashes2: ['k_rebound', 'Whoooosh', 'Dash 10,000 times', 'royal', 10000, () => M.tally.dashes],
  },
  boss: {
    untouched: ['shield', 'Not a crumb', 'Beat a boss without losing a bee', 'gold'],
    blink: ['bolt', 'Blink and you miss it', 'Beat a boss in under 20 seconds', 'gold'],
    whisker: ['face.tash', 'By a whisker', 'Beat a boss with 5 bees or fewer left', 'gold'],
    swift: [
      'hat.vespera',
      'Home before dark',
      'Beat Vespera with half the day to spare',
      'gold',
      1,
      () => M.tally.swift,
    ],
    bosses10: ['k_payback', 'Who is the boss?', 'Beat 10 bosses', 'silver', 10, () => sumOf(allBosses())],
    bosses50: ['hat.knight', 'Definitely you', 'Beat 50 bosses', 'gold', 50, () => sumOf(allBosses())],
    bosses200: [
      'hat.diamond',
      'They know your name',
      'Beat 200 bosses',
      'royal',
      200,
      () => sumOf(allBosses()),
    ],
    again: [
      'k_copycat',
      'Old friends',
      'Beat the same boss 10 times',
      'gold',
      10,
      () => Math.max(...allBosses().map(beatenOf)),
    ],
    lairs: [
      'hat.nightcap',
      'Breaking and entering',
      'Beat 5 bosses in their lairs',
      'gold',
      5,
      () => M.tally.lairs,
    ],
    rush3: ['k_third', 'Warming up', 'Beat 3 bosses in one Boss Rush', 'silver', 3, () => M.rush.laps.length],
    rush6: [
      'k_breath',
      'No time to breathe',
      'Beat 6 bosses in one Boss Rush',
      'gold',
      6,
      () => M.rush.laps.length,
    ],
  },
  hive: {
    sweet2: ['k_hunt', 'Comb over', 'Pick up 500 honeycombs on the maps', 'gold', 500, () => M.tally.combs],
    rich: ['k_deal', 'Saving up', 'Have 1,000 honeycombs at once', 'gold', 1000, () => M.combs],
    closet10: ['hat.party', 'Something to wear', 'Own 10 skins', 'bronze', 10, () => M.own.length],
    closet2: ['coat.rainbow', 'Need a bigger hive', 'Own 100 skins', 'royal', 100, () => M.own.length],
    hats: ['hat.top', 'Hat stand', 'Own 20 hats', 'silver', 20, () => ownSkins('hat')],
    wings: ['wings.butterfly', 'Spare parts', 'Own 8 pairs of wings', 'silver', 8, () => ownSkins('wings')],
    faces: [
      'face.aviator',
      'Too cool',
      'Own 8 pairs of glasses and other faces',
      'silver',
      8,
      () => ownSkins('face'),
    ],
    boxes2: ['#starlight', 'Cardboard castle', 'Open 75 crates', 'royal', 75, fromCrates],
    fullset: [
      '#beach',
      'Full set',
      'Own everything from one crate',
      'gold',
      1,
      () => Object.values(CRATES).filter((c) => c.items.every((i) => M.own.includes(i))).length,
    ],
    mythic5: [
      'coat.galaxy',
      'Legends only',
      'Own 5 mythic skins',
      'royal',
      5,
      () => M.own.filter((i) => itemOf(i).tier === 'mythic').length,
    ],
    quests3: [
      'k_medic',
      'Earned, not bought',
      'Win 3 challenge skins',
      'silver',
      3,
      () => Object.keys(QUESTS).filter((id) => M.own.includes(id)).length,
    ],
    prism: [
      'coat.prism',
      'Every last one',
      'Win every challenge skin',
      'royal',
      1,
      () => +M.own.includes('coat.prism'),
    ],
    cards60: [
      'k_copycat',
      'House of cards',
      'Pick 60 different cards',
      'gold',
      60,
      () => cardsFound().length,
    ],
    hand: ['k_hands', 'Hands full', 'Have 25 cards in one run', 'gold', 25, () => M.tally.hand],
    mixer5: [
      'k_x_party',
      'Kitchen chemistry',
      'Find 5 different card combos',
      'silver',
      5,
      () => supersFound().length,
    ],
    double: ['k_x_royal', 'Double major', 'Complete two builds in one run', 'gold', 2, () => M.tally.builds],
    trades: [
      'k_wise',
      'Good at everything',
      'Complete every build at least once',
      'gold',
      () => Object.keys(BUILDS).length,
      () => kindsOf('b', BUILDS),
    ],
    queens3: [
      'face_war',
      'Change of queen',
      'Win a run with 3 different queens',
      'gold',
      3,
      () => kindsOf('q', QUEENS),
    ],
    queens7: [
      'face_lazy',
      'All hail',
      'Win a run with every queen',
      'royal',
      () => Object.keys(QUEENS).length,
      () => kindsOf('q', QUEENS),
    ],
    friend: ['pals', 'Bee friends', 'Add a friend', 'bronze', 1, () => friends.circle?.friends.length],
    share: ['trail.confetti', 'Say honey!', 'Make a share picture', 'bronze'],
  },
  dare: {
    dare5: [
      'hat.jester',
      'Glutton for punishment',
      'Win a challenge run with 5 or more rules',
      'royal',
      5,
      () => M.dareBest,
    ],
    dare8: [
      'hat.horns',
      'But why?',
      'Win a challenge run with every rule at once',
      'royal',
      () => Object.keys(DARES).length,
      () => M.dareBest,
    ],
    rules: [
      'k_tight',
      'By the book',
      'Win with each of the rules at least once',
      'gold',
      () => Object.keys(DARES).length,
      () => kindsOf('d', DARES),
    ],
    daily7: ['k_early', 'Regular visitor', 'Finish 7 daily challenges', 'silver', 7, () => M.tally.dailies],
    daily30: [
      'trail.sunbeam',
      'Part of the furniture',
      'Finish 30 daily challenges',
      'royal',
      30,
      () => M.tally.dailies,
    ],
    dailywin: ['stars', 'Beat the day', 'Clear all ten days of a daily challenge', 'gold'],
    winter3: ['hat.snowman', 'Snowed in', 'Win a run in Winter 3', 'royal', 3, () => M.winter - 1],
    winter6: ['hat.penguin', 'Built for this', 'Win a run in Winter 6', 'royal', 6, () => M.winter - 1],
  },
  night: {
    dream1: [
      'moon',
      'Sweet dreams',
      'Get through the first night of a nightmare',
      'bronze',
      1,
      () => M.night.best,
    ],
    dream5: ['hat.nightcap', 'Halfway to morning', 'Get through 5 nights', 'gold', 5, () => M.night.best],
    dream10: ['coat.nightmare', 'Wide awake', 'Finish a nightmare', 'royal', 1, () => M.night.wins],
    dream3: ['hat.nightmare', 'Light sleeper', 'Finish 3 nightmares', 'royal', 3, () => M.night.wins],
    dream15: ['coat.night', 'Heavy sleeper', 'Last 15 nights', 'royal', 15, () => M.night.best],
    pack: ['@wasp', 'Pack it in', 'Beat a whole pack of wasps with one dash', 'gold'],
    breath: [
      '@beetle',
      'Out of breath',
      'Beat 10 beetles while they are catching their breath',
      'silver',
      10,
      () => M.tally.spent,
    ],
    third: ['@hornet', 'Stay down!', 'Beat 5 bosses in their third wind', 'gold', 5, () => sumThird()],
    thirds: [
      '@queen',
      'Nobody gets up twice',
      'Beat 5 different bosses in their third wind',
      'royal',
      5,
      () => kindsOf('t', BOSSES),
    ],
    mirror: [
      'face.nightmare',
      'Takes one to know one',
      'Beat a third wind while dressed as a nightmare',
      'gold',
      0,
      0,
      'They only fear one thing: something that looks worse than they do.',
    ],
  },
  secret: {
    poke: [
      'face_honey',
      'Stop poking me',
      'Poke your queen 10 times',
      'bronze',
      0,
      0,
      'She sits in the village all day. She does not like to be bothered. Bother her.',
    ],
    garden: [
      'flower',
      'Landscape gardener',
      'Plant 30 flowers in the village',
      'bronze',
      0,
      0,
      'The village has a lot of empty grass. Your finger is a spade.',
    ],
    splash: [
      'jarI',
      'Sticky fingers',
      'Splash in the honey 15 times',
      'bronze',
      0,
      0,
      "There's a whole lake of honey on the main menu, and nobody is swimming.",
    ],
    rest: [
      'moon',
      'Just looking',
      'Watch the village for a whole minute',
      'bronze',
      0,
      0,
      'Do nothing. No, less than that. For one minute.',
    ],
    dayoff: [
      'hat.palm',
      'Day off',
      'Finish day 1 with an empty jar',
      'bronze',
      0,
      0,
      'Flowers? What flowers?',
    ],
    alone: [
      'bee',
      'One is enough',
      'Clear a day with a single bee',
      'gold',
      0,
      0,
      'One more bee? No thanks. One bee.',
    ],
    close: [
      '@queen',
      'So close',
      'Lose to Vespera when she is nearly beaten',
      'silver',
      0,
      0,
      'Nearly. Very, very nearly. Oh no.',
    ],
    present: [
      'hat.santa',
      "You shouldn't have",
      'Open a Christmas present',
      'bronze',
      1,
      () => +(M.gift > 0),
      'Look under the tree. If there is no tree, wait for December.',
    ],
    barry: [
      'coat.barry',
      'Holiday mode',
      'Wear the Barry Buzzetti',
      'bronze',
      1,
      () => +wearsIt('coat', 'barry'),
      'Palm trees suit you.',
    ],
    brunch: [
      'hat.waffles',
      'Dressed for breakfast',
      'Beat Big Keith with breakfast on your head',
      'gold',
      0,
      0,
      'He never got his breakfast. You are wearing yours.',
    ],
    awkward: [
      'coat.vespera',
      'Well, this is awkward',
      "Beat Vespera while wearing Vespera's crown",
      'silver',
      0,
      0,
      'Turn up to her fight in her own crown.',
    ],
    family: [
      'hat.barnaby',
      'Family reunion',
      'Beat Barnaby with Baby Barnaby on your head',
      'silver',
      0,
      0,
      'Somebody small would love to see his dad.',
    ],
    disguise: [
      'hat.veil',
      'Master of disguise',
      "Beat the Beekeeper in the Beekeeper's hat",
      'gold',
      0,
      0,
      'Two of them? He will be so confused.',
    ],
    neighbour2: [
      'trail.crumbs',
      'Toast of the town',
      'Do 30 favours for Keith',
      'royal',
      30,
      () => M.keith?.n,
      'Somebody next door is keeping count.',
    ],
    breakfast: [
      'k_x_brunch',
      'Breakfast club',
      'Save breakfast 3 times',
      'royal',
      3,
      () => M.rush.ends,
      'Once is luck. Twice is lunch.',
    ],
    show50: [
      'hat.boombox',
      'Show-off',
      'Earn 50 achievements',
      'gold',
      50,
      () => Object.keys(ACH).filter(achieved).length,
      'You are looking at it. Get more of them.',
    ],
    show100: [
      'trail.fireworks',
      'Wall of fame',
      'Earn 100 achievements',
      'royal',
      100,
      () => Object.keys(ACH).filter(achieved).length,
      'Still looking at it. Still more.',
    ],
    showall: [
      'k_glass',
      'Nothing left to do',
      'Earn every other achievement',
      'royal',
      () => Object.keys(ACH).length - 1,
      () => Object.keys(ACH).filter(achieved).length,
      'After this one you may go outside.',
    ],
  },
};
for (const group in MORE_ACH)
  for (const [k, [icon, name, text, medal, goal, have, hint]] of Object.entries(MORE_ACH[group]))
    ACH[k] = { group, icon, name, text, medal, ...(goal && { goal, have }), ...(hint && { hint }) };

// ==== Counting ====
// A boss has just been beaten. Works in a run, in a lair and in Boss Rush
function bossFeats(b) {
  if (!G.lost) earn('untouched');
  if (b.time <= 20) earn('blink');
  if (R.bees <= 5) earn('whisker');
  if (inLair()) tallyAdd('lairs');
  if (b.third) {
    tallyAdd('t_' + b.kind);
    if (Object.keys(NIGHT_SET).every((slot) => wearsIt(slot, 'nightmare'))) earn('mirror');
  }
  const worn = {
    keith: ['brunch', 'waffles'],
    queen: ['awkward', 'vespera'],
    king: ['family', 'barnaby'],
    keeper: ['disguise', 'veil'],
  }[b.kind];
  if (worn && wearsIt('hat', worn[1])) earn(worn[0]);
}
// A day has been cleared
function dayFeats() {
  if (!G.boss) {
    if (G.got >= G.quota * 3) earn('triple');
    if (R.day >= 3 && G.t >= 12) earn('lunch');
    if (R.day >= 3 && !G.dashes) earn('peace');
    if (G.rung <= 1) earn('fine');
  }
  if (R.bees === 1) earn('alone');
  if (R.route) tallyBest('r_' + R.route, 1);
  tallyBest('spree', R.kills);
}
// The run is over
function runFeats(win) {
  tallyBest('spree', R.kills);
  if (win) {
    tallyAdd('q_' + R.queen);
    for (const k of R.dares) tallyAdd('d_' + k);
    return;
  }
  const b = G?.boss;
  if (b?.kind === 'queen' && b.hp < b.max * 0.1) earn('close');
  if (R.day === 1 && G && !G.got) earn('dayoff');
}
// A card has been taken
function cardFeats() {
  tallyBest(
    'hand',
    Object.values(R.up).reduce((n, v) => n + v, 0),
  );
  const done = Object.keys(BUILDS).filter(built);
  for (const k of done) tallyBest('b_' + k, 1);
  tallyBest('builds', done.length);
}
