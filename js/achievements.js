// Achievements: what they are and who has earned them. The page that shows them is in medals.js.
// Many more of them are in feats.js. Below that are the messages at the top of the screen, and the hints for a first run.

// ==== The list ====
// Medals say how hard one is, and how many honeycombs it pays
const MEDALS = {
  bronze: { name: 'Bronze', pay: 10, col: '#dd8d55' },
  silver: { name: 'Silver', pay: 20, col: '#c4d3df' },
  gold: { name: 'Gold', pay: 40, col: '#ffb81f' },
  royal: { name: 'Royal', pay: 100, col: '#b48af5' },
};
const ACH_PAY = 3; // the ones that are won on a flight also give royal jelly

const beatenOf = (k) => M.bugs?.[k] || 0,
  bossKinds = () => Object.keys(BUGS).filter((k) => BUGS[k].boss && !BUGS[k].final), // without the last three
  pests = () => Object.keys(BUGS).filter((k) => k !== 'bee' && !BUGS[k].boss && !BUGS[k].guest),
  fromCrates = () =>
    Object.values(CRATES).reduce((n, c) => n + c.items.filter((i) => M.own.includes(i)).length, 0);

//   icon   an icon, or '@creature', '#crate' or 'slot.skin' for a picture of one of those
//   goal   how much is needed, for the ones that count up. have() is how far the player has got
//   jelly  1 if it also pays royal jelly
//   hint   makes it a secret: this is all there is to see until it has been earned
// Without a goal, some other part of the game calls earn() when it happens
const ACH = {
  // On a flight
  first: {
    group: 'fly',
    icon: 'flower',
    name: 'First harvest',
    text: 'Clear a day',
    medal: 'bronze',
    jelly: 1,
  },
  clean: {
    group: 'fly',
    icon: 'shield',
    name: 'Not a scratch',
    text: 'Clear day 3 or later without losing a bee',
    medal: 'bronze',
    jelly: 1,
  },
  greedy: {
    group: 'fly',
    icon: 'jarI',
    name: 'Overflowing',
    text: 'Gather double the target in one day',
    medal: 'silver',
    jelly: 1,
  },
  golden: {
    group: 'fly',
    icon: 'gold',
    name: 'Gold rush',
    text: 'Finish 5 golden flowers in one run',
    medal: 'silver',
    jelly: 1,
  },
  weather: {
    group: 'fly',
    icon: 'sun',
    name: 'Rain or shine',
    text: 'Clear a day in rain, wind, mist and heat',
    medal: 'silver',
    jelly: 1,
    goal: 4,
    have: () => ['rain', 'wind', 'mist', 'heat'].filter((k) => M.wx?.[k]).length,
  },
  hundred: {
    group: 'fly',
    icon: 'bee',
    name: 'Proper swarm',
    text: 'Have 100 bees at once',
    medal: 'silver',
    jelly: 1,
  },
  runs: {
    group: 'fly',
    icon: 'hive',
    name: 'One more run',
    text: 'Play 10 runs',
    medal: 'bronze',
    goal: 10,
    have: () => M.runs,
  },
  flowers: {
    group: 'fly',
    icon: 'bud',
    name: 'Green thumb',
    text: 'Empty 500 flowers',
    medal: 'silver',
    goal: 500,
    have: () => M.tally.flowers,
  },
  north: {
    group: 'fly',
    icon: '@moth',
    name: 'Wrap up warm',
    text: 'Reach the Frozen north',
    medal: 'silver',
    goal: 1,
    have: () => M.north,
  },
  far: {
    group: 'fly',
    icon: 'speed',
    name: 'Off the map',
    text: 'Clear day 15 by flying on after a win',
    medal: 'gold',
    jelly: 1,
  },
  // Fights
  storm: {
    group: 'fight',
    icon: 'sting',
    name: 'Stinging storm',
    text: 'Beat 10 enemies in one day',
    medal: 'bronze',
    jelly: 1,
  },
  champ: {
    group: 'fight',
    icon: '@c_giant',
    name: 'Pick on somebody your own size',
    text: 'Beat a champion',
    medal: 'bronze',
    jelly: 1,
  },
  champs: {
    group: 'fight',
    icon: '@c_ghost',
    name: 'The whole gang',
    text: 'Beat all nine champions',
    medal: 'gold',
    goal: 9,
    have: () => Object.keys(CHAMPS).filter((k) => M.bugs?.['c_' + k] > 0).length,
  },
  nigel: {
    group: 'fly',
    icon: '@v_nigel',
    name: 'No refunds',
    text: 'Buy a card from Nigel',
    medal: 'bronze',
    jelly: 1,
  },
  pip: {
    group: 'fly',
    icon: '@v_pip',
    name: 'This way, please',
    text: 'Walk Pip home to his mum',
    medal: 'bronze',
    jelly: 1,
  },
  gary: {
    group: 'fly',
    icon: '@v_gary',
    name: 'Double dared',
    text: "Win 3 of Gary's dares",
    medal: 'silver',
    goal: 3,
    have: () => M.tally.gary,
  },
  neighbour: {
    group: 'secret',
    icon: '@keith',
    name: 'Good neighbour',
    text: 'Do 7 favours for Keith',
    medal: 'gold',
    goal: 7,
    have: () => M.keith?.n,
    hint: 'Somebody would love to live next door. Finish Boss Rush first. All of it.',
  },
  shells: {
    group: 'fight',
    icon: 'ring',
    name: 'Shell shock',
    text: 'Crack 10 beetle shells',
    medal: 'silver',
    jelly: 1,
    goal: 10,
    have: () => M.shells,
  },
  bowling: {
    group: 'fight',
    icon: 'target',
    name: 'Bowling',
    text: 'Beat 3 enemies with one dash',
    medal: 'silver',
    goal: 3,
    have: () => M.tally.combo,
  },
  pests: {
    group: 'fight',
    icon: 'wasp',
    name: 'Pest control',
    text: 'Beat 300 enemies',
    medal: 'gold',
    goal: 300,
    have: () => pests().reduce((n, k) => n + beatenOf(k), 0),
  },
  // Bosses
  hornet: {
    group: 'boss',
    icon: '@hornet',
    name: 'Giant slayer',
    text: 'Beat the day 5 boss',
    medal: 'bronze',
    jelly: 1,
  },
  weaver: {
    group: 'boss',
    icon: '@weaver',
    name: 'Loose threads',
    text: 'Beat the Weaver',
    medal: 'silver',
    goal: 1,
    have: () => beatenOf('weaver'),
  },
  mantis: {
    group: 'boss',
    icon: '@mantis',
    name: 'Hedge trimming',
    text: 'Beat Snip',
    medal: 'silver',
    goal: 1,
    have: () => beatenOf('mantis'),
  },
  lair: {
    group: 'boss',
    icon: 'moon',
    name: 'Uninvited',
    text: 'Beat a boss in its lair',
    medal: 'silver',
    jelly: 1,
  },
  sarge: {
    group: 'boss',
    icon: '@sarge',
    name: 'Dismissed!',
    text: 'Beat Sarge',
    medal: 'silver',
    goal: 1,
    have: () => beatenOf('sarge'),
  },
  crown: {
    group: 'boss',
    icon: '@queen',
    name: 'Long live the queen',
    text: 'Beat the Hornet Queen',
    medal: 'silver',
    jelly: 1,
  },
  rime: {
    group: 'boss',
    icon: '@rime',
    name: 'Spring thaw',
    text: 'Beat Rime, the Frost Moth',
    medal: 'gold',
    jelly: 1,
  },
  toad: {
    group: 'boss',
    icon: '@toad',
    name: 'Bigger they are',
    text: 'Beat Gulp',
    medal: 'gold',
    goal: 1,
    have: () => beatenOf('toad'),
  },
  king: {
    group: 'boss',
    icon: '@king',
    name: 'Snow joke',
    text: 'Beat Barnaby, the Snowball King',
    medal: 'gold',
    goal: 1,
    have: () => beatenOf('king'),
  },
  bear: {
    group: 'boss',
    icon: '@bear',
    name: 'Not your honey',
    text: 'Beat Grumble on day 30',
    medal: 'royal',
    jelly: 1,
  },
  gang: {
    group: 'boss',
    icon: 'queen',
    name: 'Who else wants some?',
    text: 'Beat every boss at least once',
    medal: 'royal',
    goal: () => bossKinds().length,
    have: () => bossKinds().filter(beatenOf).length,
  },
  rush: {
    group: 'boss',
    icon: 'stars',
    name: 'Nine in a row',
    text: 'Beat all nine bosses in one Boss Rush',
    medal: 'royal',
    jelly: 1,
  },
  express: {
    group: 'boss',
    icon: 'wing',
    name: 'Express delivery',
    text: 'Beat all nine bosses in under 4 minutes',
    medal: 'royal',
  },
  // Hive and collection
  builder: {
    group: 'hive',
    icon: 'pots',
    name: 'Master builder',
    text: 'Complete a build',
    medal: 'silver',
    jelly: 1,
  },
  court: {
    group: 'hive',
    icon: 'face_honey',
    name: 'Full court',
    text: 'Own every queen',
    medal: 'silver',
    jelly: 1,
  },
  grown: {
    group: 'hive',
    icon: 'feast',
    name: 'Royal treatment',
    text: 'Max out every royal upgrade',
    medal: 'gold',
    goal: () => Object.values(META).reduce((n, m) => n + m[4], 0),
    have: () => Object.keys(META).reduce((n, k) => n + Math.min(META[k][4], M.up[k] || 0), 0),
  },
  book: {
    group: 'hive',
    icon: 'target',
    name: 'Bug collector',
    text: 'Meet every creature in the first ten days',
    medal: 'silver',
    jelly: 1,
  },
  pages: {
    group: 'hive',
    icon: 'stars',
    name: 'Every single page',
    text: 'Fill the whole bug book',
    medal: 'gold',
    goal: () => Object.keys(BUGS).length,
    have: () => Object.keys(BUGS).filter(met).length,
  },
  cards30: {
    group: 'hive',
    icon: 'k_dip',
    name: 'Card collector',
    text: 'Pick 30 different cards',
    medal: 'silver',
    goal: 30,
    have: () => cardsFound().length,
  },
  deck: {
    group: 'hive',
    icon: 'k_star',
    name: 'Full deck',
    text: 'Pick every single card',
    medal: 'gold',
    goal: () => Object.keys(UPS).length,
    have: () => cardsFound().length,
  },
  mixer: {
    group: 'hive',
    icon: 'k_x_storm',
    name: 'Better together',
    text: 'Make a card combo',
    medal: 'bronze',
    goal: 1,
    have: () => supersFound().length,
  },
  chef: {
    group: 'hive',
    icon: 'k_x_brunch',
    name: 'Secret recipes',
    text: 'Find every card combo',
    medal: 'gold',
    goal: () => Object.keys(SUPERS).length,
    have: () => supersFound().length,
  },
  sweet: {
    group: 'hive',
    icon: 'comb',
    name: 'Sweet tooth',
    text: 'Pick up 100 honeycombs on the maps',
    medal: 'silver',
    goal: 100,
    have: () => M.tally.combs,
  },
  box: {
    group: 'hive',
    icon: '#meadow',
    name: "What's in the box?",
    text: 'Open a crate',
    medal: 'bronze',
    goal: 1,
    have: fromCrates,
  },
  boxes: {
    group: 'hive',
    icon: '#royal',
    name: 'Unboxing video',
    text: 'Open 25 crates',
    medal: 'gold',
    goal: 25,
    have: fromCrates,
  },
  closet: {
    group: 'hive',
    icon: 'hat.wizard',
    name: 'Walk-in wardrobe',
    text: 'Own 50 skins',
    medal: 'gold',
    goal: 50,
    have: () => M.own.length,
  },
  mythic: {
    group: 'hive',
    icon: 'hat.diamond',
    name: 'Stuff of legends',
    text: 'Own a mythic skin',
    medal: 'gold',
    goal: 1,
    have: () => M.own.filter((i) => itemOf(i).tier === 'mythic').length,
  },
  // Challenges
  daily: {
    group: 'dare',
    icon: 'sun',
    name: 'Daily visitor',
    text: 'Finish a daily challenge',
    medal: 'bronze',
    jelly: 1,
  },
  dare: {
    group: 'dare',
    icon: 'shield',
    name: 'Daredevil',
    text: 'Win a challenge run with 3 or more rules',
    medal: 'gold',
    jelly: 1,
  },
  winter: {
    group: 'dare',
    icon: 'hat.beanie',
    name: 'Winter bees',
    text: 'Win a run in Winter 1 or later',
    medal: 'gold',
    jelly: 1,
  },
  // Secrets
  glass: {
    group: 'secret',
    icon: '@hornet',
    name: 'Is he okay?',
    text: 'Watch the Giant Hornet meet your screen',
    medal: 'bronze',
    hint: "Let the Giant Hornet finish his big entrance. He's been practising.",
  },
  few: {
    group: 'secret',
    icon: 'bee',
    name: 'Skeleton crew',
    text: 'Clear a day with 3 bees or fewer',
    medal: 'silver',
    hint: 'Almost nobody made it home. That still counts.',
  },
  oops: {
    group: 'secret',
    icon: 'wasp',
    name: 'It happens',
    text: 'Lose on day 1',
    medal: 'bronze',
    hint: 'Everybody has a bad first day at work.',
  },
  dressed: {
    group: 'secret',
    icon: 'stars',
    name: 'Overdressed',
    text: 'Wear a hat, glasses, wings, a colour and a trail at once',
    medal: 'silver',
    goal: 5,
    have: () => Object.keys(OUTFITS.SHOP).filter((s) => OUTFITS.wearing(s) !== OUTFITS.SHOP[s].free).length,
    hint: 'Hat, glasses, wings, colour, trail. Yes. All of it.',
  },
  jar: {
    group: 'secret',
    icon: 'jarI',
    name: 'Jailbreak',
    text: 'Smash your way out of the jar',
    medal: 'silver',
    hint: 'Three knocks, from the inside.',
  },
  keeper: {
    group: 'secret',
    icon: '@keeper',
    name: 'Hats off',
    text: 'Beat the Beekeeper',
    medal: 'gold',
    goal: 1,
    have: () => beatenOf('keeper'),
    hint: 'After nine comes ten. Bring sunglasses. He glares.',
  },
  toast: {
    group: 'secret',
    icon: '@keith',
    name: 'Toast time',
    text: 'Save breakfast, for everybody',
    medal: 'royal',
    goal: 1,
    have: () => beatenOf('machine'),
    hint: 'It was never about the honey. It was about what goes under it.',
  },
  guess: {
    group: 'secret',
    icon: 'chain',
    name: 'Nice try',
    text: "Enter a code that doesn't exist",
    medal: 'bronze',
    hint: 'Guessing is free.',
  },
};
const toasts = [];
// Which picture an achievement needs from the bakery, or null if it is an ordinary icon
const achPic = (icon) =>
  icon[0] === '@'
    ? ['mug', icon.slice(1), true, '{}']
    : icon[0] === '#'
      ? ['crate', icon.slice(1)]
      : icon.includes('.')
        ? ['thumb', ...icon.split('.')]
        : null;
for (const k of VAULT) delete ACH[k];
// M.ach holds 1 for an achievement that has been earned, and 2 once its honeycombs have been collected
const achieved = (k) => !!M.ach?.[k],
  payOf = (k) => MEDALS[ACH[k].medal].pay,
  goalOf = (k) => (typeof ACH[k].goal === 'function' ? ACH[k].goal() : ACH[k].goal),
  gotOf = (k) => Math.max(0, Math.min(goalOf(k), ACH[k].have() || 0)),
  waiting = () => Object.keys(ACH).filter((k) => M.ach?.[k] === 1);
function earn(k, quiet) {
  M.ach ??= {};
  if (M.ach[k]) return;
  const { icon, name, text, jelly } = ACH[k];
  M.ach[k] = 1;
  if (jelly) M.jelly += ACH_PAY;
  save();
  if (quiet) return;
  sfx.pick();
  toast({
    ...(achPic(icon) ? { img: bakery.get(...achPic(icon)) } : { icon }),
    title: name,
    text: `${text}. ${jelly ? `+${ACH_PAY} royal jelly, and ` : ''}${payOf(k)} honeycombs to collect in the hive.`,
  });
}
// Hands out the ones that count up. On opening the game that can be a whole lot at once, so those share one message
function checkEarned(opening) {
  const now = Object.keys(ACH).filter((k) => !achieved(k) && ACH[k].goal && gotOf(k) >= goalOf(k)),
    crowd = opening && now.length > 1;
  for (const k of now) earn(k, crowd);
  if (crowd)
    toast({
      icon: 'comb',
      title: `${now.length} achievements`,
      text: 'You had already done these. Their honeycombs are waiting for you.',
    });
}
// Drops anything in a save that is not a real achievement
function checkAch() {
  const old = M.ach || {};
  M.ach = {};
  for (const k of [...Object.keys(ACH), ...VAULT]) if (old[k]) M.ach[k] = old[k] === 2 ? 2 : 1;
}
// Shows a message at the top of the screen: an icon or picture, a title and a line of text
function toast(t) {
  toasts.push(t);
  if (toasts.length === 1) nextToast();
}
// Shows waiting messages one after another
function nextToast() {
  const t = $('toast'),
    a = toasts[0];
  t.hidden = !a;
  if (!a) return;
  if (a.icon) ICONS.need(a.icon);
  t.innerHTML = `${a.img ? `<img src="${a.img}" alt="" width="46" height="46">` : ic(a.icon)}<span><b>${a.title}</b>${a.text}</span>`;
  setTimeout(() => {
    toasts.shift();
    nextToast();
  }, 2600);
}
// Called when a day is cleared, before the run moves on
function dayAchievements() {
  earn('first');
  if (R.day === 5) earn('hornet');
  if (inLair()) earn('lair');
  if (R.day === LAST) earn('bear');
  if (G.boss?.kind === 'rime') earn('rime');
  if (R.day === DAYS) {
    earn('crown');
    if (R.winter > 0) earn('winter');
  }
  if (R.day >= 3 && !G.lost) earn('clean');
  if (!G.boss && G.got >= G.quota * 2) earn('greedy');
  if (wx() !== 'clear') {
    M.wx = { ...M.wx, [wx()]: 1 };
  }
  if (R.bees <= 3) earn('few');
  M.taught = 1;
}
// One hint at a time, only until the player has cleared their first day
function hint() {
  let t = '';
  // one line for each way of playing: mouse and keys, touch, controller
  const touch = matchMedia('(hover:none)').matches,
    how = (mouse, finger, stick) => (pad.using() ? stick : touch ? finger : mouse);
  if (!M.taught && !tutorial.active && mode === 'day' && G.intro <= 0) {
    if (!G.didFlower)
      t = how(
        'Move over a flower to gather its pollen',
        joy.joystick()
          ? 'Push with your thumb to fly over a flower and gather its pollen'
          : 'Drag to fly over a flower and gather its pollen',
        'Use the left stick to fly over a flower and gather its pollen',
      );
    else if (G.got >= G.quota)
      t = how(
        'Target reached! Press H to fly home, or stay for more pollen',
        'Target reached! Tap Fly home, or stay for more pollen',
        `Target reached! Press ${pad.name('home')} to fly home, or stay for more pollen`,
      );
    else if (!G.didHit && G.ws.length)
      t = how(
        'A wasp! Aim at it, then click or press Space to dash',
        'A wasp! Steer at it, then tap Dash',
        `A wasp! Steer at it, then press ${pad.name('dash')} to dash`,
      );
    else t = 'Fill the jar before the sun sets';
  }
  const h = $('hint');
  if (h.textContent !== t) h.textContent = t;
  h.hidden = !t;
}
