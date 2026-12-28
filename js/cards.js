// Every upgrade card, and how three of them are picked to choose from. What the newer ones do is in cardplay.js, how that
// looks is in cardfx.js, and their pictures are in cardicons.js.

// How often each kind turns up. later makes the good ones a little more common as the days go by
const TIER = {
  common: { name: 'Common', col: '#8fa8a0', often: 10, later: 0 },
  rare: { name: 'Rare', col: '#4aa8f0', often: 6, later: 0.02 },
  epic: { name: 'Epic', col: '#a56bf0', often: 3.4, later: 0.06 },
  legendary: { name: 'Legendary', col: '#ff9d1f', often: 1.7, later: 0.09 },
};
// picture, build, name, what it says, how rare it is, and:
//   once   there is no use in having it twice
//   can    only turns up when this is true
//   now    happens as soon as it is picked
const UPS = {
  // ==== Swarm ====
  brood: [
    'bee',
    'swarm',
    'New brood',
    () => (R ? `+${broodSize()} bees right now` : 'A fifth more bees right now'),
    'common',
    { now: () => (R.bees += moreBees(broodSize())) },
  ],
  nursery: [
    'hive',
    'swarm',
    'Nursery',
    () =>
      R
        ? `Hatch a bee for every ${nurseryCost(u('nursery') + 1)} pollen you gather`
        : 'Hatch new bees from the pollen you gather',
    'rare',
  ],
  guard: ['shield', 'swarm', 'Royal guard', 'The first 3 bees you lose each day survive', 'common'],
  interest: ['pots', 'swarm', 'Honey stores', 'Your pollen stash grows 20% after each day', 'common'],
  feast: ['feast', 'swarm', 'Golden feast', 'Finishing a golden flower hatches 2 bees', 'rare'],
  orbit: [
    'orbit',
    'swarm',
    'Guard bees',
    '2 guard bees circle the swarm and sting whatever they touch',
    'rare',
  ],
  twins: ['k_twins', 'swarm', 'Twins', 'One in three new bees brings a twin', 'common'],
  search: ['k_search', 'swarm', 'Search party', 'A third of the bees you lose in a day come home', 'common'],
  dawn: [
    'k_dawn',
    'swarm',
    'Early birds',
    () =>
      R
        ? `${3 + R.day} bees join you in the morning, and one more every day after that`
        : 'New bees join you every morning, and more of them each day',
    'common',
  ],
  underdog: [
    'k_underdog',
    'swarm',
    'Underdogs',
    'With fewer bees than this morning, you gather and hit 40% harder',
    'common',
  ],
  lunch: ['k_lunch', 'swarm', 'Packed lunch', 'Buying 3 bees gets you 3 more for free', 'common'],
  medic: ['k_medic', 'swarm', 'Field medic', 'Every 3 seconds, some of the bees you lost come back', 'rare'],
  spotless: [
    'k_spotless',
    'swarm',
    'Spotless',
    'Clear a day without losing a bee, and 20% more join you',
    'rare',
  ],
  adopt: ['k_adopt', 'swarm', 'Adoption', 'Every third enemy you beat brings you new bees', 'rare'],
  wise: ['k_wise', 'swarm', 'Good eye', 'See one more card every day', 'rare', { once: 1 }],
  drones: ['k_drones', 'swarm', 'Drone squad', '3 drones fly out and sting enemies on their own', 'epic'],
  bubble: [
    'k_bubble',
    'swarm',
    'Honey bubble',
    'A bubble stops one bite completely, then grows back in 10 seconds',
    'epic',
  ],
  copycat: [
    'k_copycat',
    'swarm',
    'Copycat',
    () => (R?.last ? `Get ${UPS[R.last][2]} two more times` : 'Get the last card you took two more times'),
    'epic',
    {
      can: () => R.last && UPS[R.last] && !rule(R.last).once && !rule(R.last).now,
      now: () => (R.up[R.last] = u(R.last) + 2),
    },
  ],
  dip: [
    'k_dip',
    'swarm',
    'Lucky dip',
    'Get 2 surprise cards right now',
    'epic',
    {
      now: () => {
        const got = pickCards(2, (k) => k !== 'dip' && k !== 'copycat' && k !== 'mighty' && k !== 'glass');
        R.dip = got.map((k) => UPS[k][2]);
        got.forEach(takeCard);
      },
    },
  ],
  phoenix: [
    'k_phoenix',
    'swarm',
    'Phoenix',
    'When your last bee falls, half the swarm comes back. Once a run',
    'legendary',
    { once: 1 },
  ],

  // ==== Speed ====
  wings: ['wing', 'fly', 'Quick wings', 'Swarm flies 22% faster', 'common'],
  rapid: ['bolt', 'fly', 'Second wind', 'Dash recharges 32% faster', 'common'],
  day: ['sun', 'fly', 'Longer days', '+8 seconds each day', 'common'],
  long: [
    'speed',
    'fly',
    'Long dash',
    'Dash travels 35% further, and nothing can bite you for a moment after it',
    'rare',
  ],
  honey: [
    'drip',
    'fly',
    'Sticky trail',
    'Dash leaves honey that slows and hurts enemies for 3 seconds',
    'rare',
  ],
  dodge: ['k_dodge', 'fly', 'Zigzag', 'One in five bites misses you', 'common'],
  haste: ['k_haste', 'fly', 'Tailwind', 'Fly 45% faster for 2 seconds after a dash', 'common'],
  allwings: [
    'k_allwings',
    'fly',
    'All-weather wings',
    "Rain, snow, wind and ice can't slow you down, and you fly 12% faster",
    'common',
    { once: 1 },
  ],
  tight: ['k_tight', 'fly', 'Tight squeeze', 'Enemies have to get much closer to bite you', 'common'],
  rebound: ['k_rebound', 'fly', 'Rebound', 'Hitting something gives you back a third of your dash', 'rare'],
  breath: ['k_breath', 'fly', 'Deep breath', 'Losing a bee slows everything else down for 2 seconds', 'rare'],
  overtime: [
    'k_overtime',
    'fly',
    'Golden hour',
    'Each golden flower you finish makes the day 3 seconds longer',
    'rare',
  ],
  stopwatch: [
    'k_stopwatch',
    'fly',
    'Stopwatch',
    'Each enemy you beat makes the day a second longer, up to 8',
    'rare',
  ],
  heavy: ['k_heavy', 'fly', 'Heavy air', 'Enemies close to you move 25% slower', 'rare'],
  decoy: [
    'k_decoy',
    'fly',
    'Cardboard bee',
    'Dash leaves a cardboard bee behind, and enemies chase that for 3 seconds',
    'epic',
    { once: 1 },
  ],
  spare: ['k_spare', 'fly', 'One more dash', 'You always carry a spare dash', 'legendary', { once: 1 }],
  encore: [
    'k_encore',
    'fly',
    'Encore',
    'Once a day, the sun comes back up for 15 more seconds',
    'legendary',
    { once: 1 },
  ],

  // ==== Harvest ====
  basket: ['jarI', 'pollen', 'Deep baskets', '+35% pollen from flowers', 'common'],
  tongue: ['flower', 'pollen', 'Long tongues', 'Gather from 25% further away', 'common'],
  bloom: ['bud', 'pollen', 'Full bloom', 'Flowers hold 40% more pollen and empty 30% faster', 'common'],
  last: ['moon', 'pollen', 'Last light', 'Gather 60% faster in the last 10 seconds of a day', 'common'],
  gold: [
    'gold',
    'pollen',
    'Golden season',
    'Golden flowers grow three times as often and hold 50% more',
    'rare',
  ],
  frenzy: ['flame', 'pollen', 'Frenzy', 'Gather 3x as fast for 2 seconds after a dash', 'rare', { once: 1 }],
  bomb: ['blast', 'pollen', 'Pollen burst', 'Finishing a flower blasts nearby enemies', 'rare'],
  seeds: ['k_seeds', 'pollen', 'Green fingers', '2 more flowers grow on the map', 'common'],
  bells: [
    'k_bells',
    'pollen',
    'Bluebells',
    'Bluebells grow twice as often, and each one brings 4 bees',
    'common',
  ],
  plate: ['k_plate', 'pollen', 'Clean plate', 'Finishing a flower pays a third extra', 'common'],
  early: ['k_early', 'pollen', 'Breakfast', 'Pollen counts double in the first 8 seconds of a day', 'common'],
  hands: ['k_hands', 'pollen', 'Many hands', '+1% pollen for every 2 bees you have, up to 60%', 'common'],
  dew: [
    'k_dew',
    'pollen',
    'Morning dew',
    'Start each day with 15% of the target already in the jar',
    'common',
  ],
  breeze: [
    'k_breeze',
    'pollen',
    'Pollen breeze',
    'Every 5 seconds, every flower on the map sends you some pollen',
    'rare',
  ],
  regrow: ['k_regrow', 'pollen', 'Second bloom', 'One in eight finished flowers grows back golden', 'rare'],
  roll: [
    'k_roll',
    'pollen',
    'Flower power',
    'Each flower you finish makes the rest of the day pay 2.5% more',
    'rare',
  ],
  hunt: ['k_hunt', 'pollen', 'Treasure map', 'Twice as many honeycombs turn up', 'rare', { once: 1 }],
  deal: ['k_deal', 'pollen', 'Bargain bees', 'Everything you buy between days costs 25% less', 'rare'],
  butterfly: [
    'k_butterfly',
    'pollen',
    'Butterfly friend',
    'A butterfly joins you and gathers pollen on its own',
    'epic',
  ],
  green: ['k_green', 'pollen', 'Greenhouse', 'Flowers hold 8% more pollen for every day of this run', 'epic'],
  midas: [
    'k_midas',
    'pollen',
    'Golden touch',
    'Every eighth flower you finish turns the whole map golden',
    'legendary',
    { once: 1 },
  ],

  // ==== Sting ====
  sting: ['sting', 'fight', 'Sharp stingers', 'Dash hits 50% harder', 'common'],
  thorn: ['thorn', 'fight', 'Bitter bees', 'Enemies lose most of their health when they eat a bee', 'common'],
  bounty: ['target', 'fight', 'Wasp bounty', 'Each wasp you beat drops pollen', 'common'],
  wide: ['ring', 'fight', 'Wide charge', 'Dash hits enemies 40% further away', 'common'],
  stun: [
    'stars',
    'fight',
    'Dizzying sting',
    'Dash hits 20% harder and stuns enemies 2 seconds longer',
    'common',
  ],
  venom: ['venom', 'fight', 'Venom', 'Dash hits poison enemies for 4 seconds', 'rare'],
  plague: [
    'cloud',
    'fight',
    'Contagion',
    'Poisoned enemies spread their poison when they die',
    'epic',
    { once: 1, can: () => u('venom') },
  ],
  chain: [
    'chain',
    'fight',
    'Chain sting',
    'Beating an enemy recharges your dash at once',
    'epic',
    { once: 1 },
  ],
  mighty: [
    'queen',
    'fight',
    'Few but mighty',
    'Lose half your bees, but pollen and dash damage double',
    'epic',
    { once: 1, can: () => R.bees >= 8, now: () => (R.bees = Math.ceil(R.bees / 2)) },
  ],
  darts: ['k_darts', 'fight', 'Stinger volley', 'Dash fires 3 stingers at the nearest enemies', 'common'],
  crit: ['k_crit', 'fight', 'Sore spot', 'One in five dash hits hurts three times as much', 'common'],
  hello: ['k_hello', 'fight', 'Rude hello', 'Your first hit on each enemy hurts twice as much', 'common'],
  payback: [
    'k_payback',
    'fight',
    'Payback',
    'After you lose a bee, your next dash hits twice as hard',
    'common',
  ],
  third: ['k_third', 'fight', 'Third time lucky', 'Every third dash hits 2.5 times as hard', 'common'],
  shell: [
    'k_shell',
    'fight',
    'Nutcracker',
    'Dash goes straight through shells and snowballs, and hits 20% harder',
    'common',
    { once: 1 },
  ],
  zap: ['k_zap', 'fight', 'Static fur', 'Dash hits send lightning on to 2 more enemies', 'rare'],
  finish: [
    'k_finish',
    'fight',
    'Goodnight',
    'Dash hits finish off enemies with a third of their health left. Not bosses',
    'rare',
  ],
  streak: [
    'k_streak',
    'fight',
    'On a roll',
    'Every enemy you beat makes you 7% stronger until sunset',
    'rare',
  ],
  quake: ['k_quake', 'fight', 'Belly flop', 'Every dash ends with a thump that hurts what is near', 'rare'],
  hunter: [
    'k_hunter',
    'fight',
    'Boss hunter',
    'Dash hits bosses 40% harder, and they take 30% fewer bees',
    'rare',
  ],
  pop: ['k_pop', 'fight', 'Popcorn', 'Beaten enemies pop and hurt everything around them', 'rare'],
  needles: [
    'k_needles',
    'fight',
    'Needle storm',
    'Every 3 seconds, stingers fly out in all directions',
    'epic',
  ],
  thunder: [
    'k_thunder',
    'fight',
    'Personal cloud',
    'A small storm cloud follows you and strikes the nearest enemy every 2 seconds',
    'epic',
  ],
  glass: [
    'k_glass',
    'fight',
    'All or nothing',
    'Dash hits 3 times as hard, but every bite takes one more bee',
    'epic',
    { once: 1 },
  ],
  star: [
    'k_star',
    'fight',
    'Falling star',
    'Every 7 seconds, a star falls on the toughest enemy',
    'legendary',
  ],
};
const rule = (k) => UPS[k][5] || {},
  tierOf = (k) => TIER[UPS[k][4]],
  cardText = (k) => (typeof UPS[k][3] === 'function' ? UPS[k][3]() : UPS[k][3]);

// ==== Dealing ====
// With this many cards a run could end up with a bit of everything. So cards of a build that has been started turn up more
// often, and so do more of what the player has already got
const chance = (k) => {
  const [, build, , , tier] = UPS[k],
    { often, later } = TIER[tier];
  return (
    often *
    (1 + later * Math.min(R.day, 20)) *
    (1 + 0.14 * Math.min(6, picks(build))) *
    (u(k) ? 1.5 : 1) *
    (wouldFuse(k) ? 3.2 : 1) * // one card away from a combo
    (k === 'plague' ? 4 : 1)
  );
};
const possible = (k) =>
  !(R.queen === 'lazy' && HER_DASH.includes(k)) && !(rule(k).once && u(k)) && (rule(k).can?.() ?? true);
// n different cards, the likely ones first in line
function pickCards(n, ok = () => true) {
  const left = Object.keys(UPS).filter((k) => possible(k) && ok(k)),
    out = [];
  while (out.length < n && left.length) {
    let r = Math.random() * left.reduce((sum, k) => sum + chance(k), 0);
    const i = Math.max(
      0,
      left.findIndex((k) => (r -= chance(k)) < 0),
    );
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
function deal() {
  R.cards = pickCards(3 + mu('card') + u('wise') - (dare('slim') ? 1 : 0));
}
// Adds a card to the run
function takeCard(k) {
  const { now } = rule(k);
  now?.();
  R.up[k] = u(k) + 1;
  if (!now) R.last = k;
  if (built(UPS[k][1])) earn('builder');
  cardFeats();
  M.cards[k] = (M.cards[k] || 0) + 1;
}
