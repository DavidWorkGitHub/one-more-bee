// Game data: balance numbers, builds, queens, flowers and areas. The upgrade cards are in cards.js.

const $ = (i) => document.getElementById(i),
  VERSION = '2.36',
  KEY = 'one-more-bee',
  // Where saves are kept online: the address and the publishable key of a Supabase project that server/saves.sql has
  // been run in. The key is meant to be public. Without them the game works as before, and never mentions saving online
  ONLINE = {
    url: 'https://squguhpuixzykuoqceoo.supabase.co',
    key: 'sb_publishable_occm7_1eaMZlwhx1TS2G_w_QMef6lox',
  },
  clone = (o) => JSON.parse(JSON.stringify(o)),
  rnd = (a = 1, b = 0) => b + Math.random() * (a - b),
  DAYS = 10,
  LAST = 30; // the last day with a boss of its own. After that they come round again
// Characters who are out of the game for now. Take a name out of this list and he is back everywhere: on the maps, on the
// main menu, in the bug book and with his achievement and his hat. Saves remember what players did with him
const VAULT = ['nigel', 'pip', 'gary'];
// The year of the Christmas that is on now, or 0. It lasts from 1 December to 6 January
const CHRISTMAS = (() => {
  const d = new Date();
  return d.getMonth() === 11
    ? d.getFullYear()
    : d.getMonth() === 0 && d.getDate() < 7
      ? d.getFullYear() - 1
      : 0;
})();
const ic = (i) => `<svg aria-hidden="true"><use href="#${i}"/></svg>`,
  fmt = (n) =>
    n < 1e4
      ? Math.floor(n).toLocaleString('en-US')
      : n < 1e6
        ? (n / 1e3).toFixed(1) + 'K'
        : (n / 1e6).toFixed(1) + 'M';

// ==== Balance: retune the game here ====
const BAL = {
  bees: 8,
  time: 30,
  bossTime: 85,
  home: 0.5, // share of the bees lost to a boss that come home once it is beaten

  quota: 78,
  quotaGrow: 2.07,
  flower: 11,
  flowerGrow: 1.2,
  // Health. hit is how hard one dash of an ordinary swarm lands on each day, foe is how many of those a wasp takes, and
  // boss how many a boss takes. Days in between are worked out from the ones around them.
  // A swarm that is weaker or stronger than usual meets weaker or stronger enemies, but only part of the way, so
  // upgrades always pay off. In foeFit and bossFit the first number is for a weaker swarm and the second for a stronger
  // one: 0 would ignore the difference, and 1 would cancel it out completely
  hit: {
    1: 9,
    2: 17,
    3: 30,
    4: 48,
    5: 88,
    6: 115,
    7: 210,
    8: 370,
    9: 560,
    10: 940,
    15: 4600,
    20: 12000,
    25: 30000,
    30: 75000,
  },
  foe: { 1: 0.62, 2: 0.72, 3: 1, 4: 1.3, 5: 1.6, 6: 1.8, 8: 2.3, 10: 2.7, 15: 3.4, 20: 4.2, 30: 6 },
  boss: { 3: 8, 5: 10.5, 10: 13.5, 15: 17, 20: 19, 25: 23, 30: 26 },
  foeFit: [0.62, 0.45],
  bossFit: [0.95, 0.72],
  nip: 0.04, // share of the swarm an ordinary bite takes, once that is more than one bee
  // A nightmare next to a normal run: the target, the health of enemies, how much they bite, and how much bosses do.
  // boss is how much more health those have for every day that has gone by
  night: { quota: 1.25, foe: 1.3, nip: 1.6, bite: 1.4, boss: 0.035 },
  bossEnd: 8, // how much tougher they get every 5 days after day 30
  lair: 0.85, // how a boss in its lair compares with a full boss on the same day
  north: 2.5, // how the day 11 target compares with day 9, two days before it
  northGrow: 1.78, // target growth per day from there up to day 15
  lateGrow: 1.5, // per day from there up to day 30
  farGrow: 3, // and per day after that
  bite: { 3: 0.05, 5: 0.062, 10: 0.078, 15: 0.085, 20: 0.09, 25: 0.095, 30: 0.1 }, // share of the swarm a boss eats on contact, doubled during a charge
  spawn: 5.5, // seconds between enemies on day 1
  spawnFall: 0.45, // how much shorter that gets each day
  nursery: 60, // pollen per hatched bee on day 1
  nurseryGrow: 1.35,
  brood: 0.2,
  priceGrow: 1.35, // shop prices each day
  priceLate: 1.45, // extra growth after day 5, when pollen income takes off
};
// Day 5 has no target, so later days take back part of that skipped step.
// After a win the target carries on from day 9: gently in the snow, then steeply for as long as anyone lasts
const target = (day) =>
  day > DAYS
    ? target(DAYS - 1) *
      BAL.north *
      BAL.northGrow ** Math.min(4, day - DAYS - 1) *
      BAL.lateGrow ** Math.max(0, Math.min(LAST, day) - 15) *
      BAL.farGrow ** Math.max(0, day - LAST)
    : BAL.quota * BAL.quotaGrow ** (day - 1 - (day > 5 ? 0.55 : 0));
// One of the numbers above in a nightmare, and 1 in any other run
const dread = (k) => (R.night ? BAL.night[k] : 1);
const quota = (route = R.route) =>
  Math.round(
    target(R.day) *
      1.15 ** R.winter *
      (ROUTE_TARGET[route] || 1) *
      (dare('greed') ? 1.25 : 1) *
      dread('quota'),
  );
const price = (k) =>
  Math.round(
    k *
      BAL.priceGrow ** (R.day - 1) *
      BAL.priceLate ** Math.max(0, R.day - 5) *
      (1 + 0.6 * R.buys) *
      0.75 ** u('deal') *
      (R.queen === 'trade' ? 0.5 : 1),
  );
const broodSize = () => Math.max(4, Math.floor(Math.min(flock(), CROWD) * BAL.brood));
const nurseryCost = (n) => Math.round((BAL.nursery * BAL.nurseryGrow ** (R.day - 1)) / n);
const F = { swarm: '#ffcf57', fly: '#5fc0d8', pollen: '#f06a9b', fight: '#d9452f' };
// Builds: taking BUILD_AT upgrades of one kind switches on that kind's bonus for the rest of the run
const BUILD_AT = 5;
const BUILDS = {
  swarm: ['Swarm', '15% more bees each morning'],
  fly: ['Speed', 'A second dash charge'],
  pollen: ['Harvest', '+30% pollen'],
  fight: ['Sting', '+50% damage'],
};
const META = {
  start: ['bee', 'Bigger brood', 'Start with +2 bees', 4, 5],
  dmg: ['sting', 'Warrior blood', '+12% dash damage', 4, 5],
  fly: ['wing', 'Strong flyers', '+5% flying speed', 4, 4],
  purse: ['jarI', 'Pollen purse', 'Start with +25 pollen', 3, 4],
  card: ['flower', 'Fourth card', 'See one more upgrade each day', 14, 1],
  life: ['queen', 'Spare queen', 'Survive one failed day each run', 20, 1],
};
const QUEENS = {
  honey: ['face_honey', 'Marigold, honey queen', 'A steady start, good at everything.', 0, '#5fc0d8'],
  war: ['face_war', 'Thistle, war queen', 'Dash hits twice as hard, but 12% less pollen.', 12, '#ffcf57'],
  nurse: ['face_nurse', 'Clover, nurse queen', 'Starts with Nursery, but flies 10% slower.', 18, '#f06a9b'],
  hunter: [
    'face_hunter',
    'Bramble, hunting queen',
    'Beating enemies pays pollen. Twice as many turn up, and flowers hold half.',
    16,
    '#a98af0',
  ],
  trade: [
    'face_trade',
    'Primrose, trading queen',
    'No free cards in the evening, but everything costs half as much.',
    20,
    '#8fd08a',
  ],
  tiny: [
    'face_tiny',
    'Foxglove, tiny queen',
    'Never more than 24 bees. Spare ones train the others, and they fly 20% faster.',
    24,
    '#ff9d6b',
  ],
  lazy: [
    'face_lazy',
    'Dandelion, lazy queen',
    'She never dashes. She has drones for that, and a whistle to send them.',
    28,
    '#8ab8f5',
  ],
};
// Weather gives each day a trade-off. The first entry is the default.
const WX = {
  clear: ['Clear skies', ''],
  rain: ['Rain', 'Flowers hold 40% more pollen, but you fly 12% slower.', 'fuller flowers, slower flight'],
  wind: [
    'Windy',
    'Golden flowers are more common, but the wind pushes your swarm.',
    'more gold, strong gusts',
  ],
  mist: [
    'Mist',
    'Fewer enemies appear, but you can only see what is near you.',
    'fewer enemies, low visibility',
  ],
  heat: [
    'Heatwave',
    'The day is 6 seconds longer, but enemies move 15% faster.',
    'longer day, faster enemies',
  ],
  // only in the Frozen north, where it takes the place of rain and heat
  snow: [
    'Snowfall',
    'Flowers hold 40% more pollen, but you fly 12% slower.',
    'fuller flowers, slower flight',
  ],
};
// Flower kinds: petals, length, width, tip colour, base colour, layers, centre light, centre dark, centre size
const KIND = {
  daisy: [13, 60, 11, '#ffffff', '#cfd3f5', 1, '#ffd84a', '#d98200', 18],
  cosmos: [8, 60, 22, '#ffb3d4', '#e0357f', 1, '#ffe27a', '#d98200', 12],
  aster: [16, 58, 9, '#c9a4ff', '#6a35c4', 2, '#ffd84a', '#c96f00', 14],
  poppy: [5, 54, 34, '#ff7355', '#c41f1a', 1, '#4a3550', '#160a1c', 15],
  sunflower: [17, 64, 11, '#ff9d33', '#d95a00', 2, '#8a4a14', '#3d1b05', 25],
  mallow: [6, 58, 27, '#ffffff', '#f79ac0', 1, '#ffe27a', '#c96f00', 11],
  dahlia: [11, 60, 15, '#ff9d5c', '#b8261f', 3, '#ffd84a', '#b85a00', 9],
  heather: [10, 54, 15, '#f3b6e6', '#a13a92', 2, '#fff0b0', '#c96f00', 12],
  moon: [6, 62, 24, '#f2fbff', '#7fb4ea', 1, '#fff6b8', '#e0b13a', 13],
  night: [9, 58, 16, '#ffb8e6', '#8a3fc0', 2, '#fff6b8', '#e0b13a', 12],
  gold: [14, 66, 14, '#ffd84a', '#f59300', 3, '#ff9a1f', '#a84a00', 17],
  bell: [5, 60, 27, '#8fe8ff', '#1c62d6', 2, '#ffffff', '#9fd0ff', 13],
  snowdrop: [6, 58, 21, '#ffffff', '#a9dcb4', 1, '#8fd07a', '#4f9a3e', 11],
  crocus: [6, 62, 20, '#c3a8ff', '#6a3fd0', 2, '#ffb84a', '#e07a10', 10],
  hellebore: [5, 60, 31, '#ffd9e8', '#c2557f', 1, '#f4f0a0', '#9ab04a', 15],
};
const BIOME = [
  {
    from: 1,
    name: 'Spring meadow',
    g: ['#8ccf52', '#57a83f', '#2f7d3a'],
    hi: '#c4ec7a',
    fl: ['daisy', 'cosmos', 'aster'],
  },
  {
    from: 4,
    name: 'Summer field',
    g: ['#e0cf55', '#b0ac38', '#6f8a2c'],
    hi: '#fff0a0',
    fl: ['sunflower', 'poppy', 'mallow'],
  },
  {
    from: 6,
    name: 'Autumn heath',
    g: ['#dc9448', '#b0602e', '#6e3a2a'],
    hi: '#ffd089',
    fl: ['dahlia', 'heather', 'daisy'],
  },
  {
    from: 9,
    name: 'Night garden',
    g: ['#2f7180', '#1d4a68', '#142c52'],
    hi: '#6fc3c4',
    fl: ['moon', 'night', 'aster'],
  },
  {
    from: 11,
    name: 'Frozen north',
    g: ['#f7fbfe', '#d9eaf4', '#a9c9de'],
    hi: '#ffffff',
    fl: ['crocus', 'hellebore', 'snowdrop'],
  },
];
// Days 11 to 15 are up in the snow, and so are 21 to 25, and so on. In between, the usual areas come round again
const inNorth = () => !!R && R.day > DAYS && (R.day - 1) % DAYS < 5;
const biome = () =>
  inNorth() ? BIOME.at(-1) : BIOME.filter((b) => b.from <= (R ? ((R.day - 1) % DAYS) + 1 : 1)).pop();
