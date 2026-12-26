// The choice between two places to fly each day. Each has its own rule, reward and weather.

const ROUTES = {
  quiet: ['flower', 'Quiet meadow', 'Half as many enemies'],
  golden: ['gold', 'Golden patch', 'Far more golden flowers'],
  nest: ['wasp', 'Wasp nest', 'Twice the enemies. Reward: a second free upgrade'],
  old: ['hive', 'Old hive', 'Reward: new bees join you'],
  garden: ['queen', 'Royal garden', 'Reward: 2 royal jelly'],
  lair: ['target', 'Boss lair', 'Reward: a Boss crate and its key'],
};
// Every fifth day from day 3 offers a boss in its lair. It is always a choice, never the only way on
const lairDay = () => R.day % 5 === 3;
const ROUTE_TARGET = { golden: 1.15, old: 1.15, garden: 1.3 };

function pickWeather() {
  const k = inNorth() ? ['snow', 'wind', 'mist'] : ['rain', 'wind', 'mist', 'heat'];
  return !dare('storm') && Math.random() < 0.4 ? 'clear' : k[Math.floor(rnd(k.length))];
}
function offerRoutes() {
  R.route = null;
  R.wx = 'clear';
  if (bossDay()) return (R.offer = null);
  const k = Object.keys(ROUTES).filter((r) => r !== 'lair'),
    a = k.splice(Math.floor(rnd(k.length)), 1)[0],
    b = k[Math.floor(rnd(k.length))];
  R.offer = [a, b].map((route) => ({ route, wx: pickWeather() }));
  if (!lairDay()) return;
  // Sarge is the first one anybody meets. Later it can be him, or a day 5 boss this run has not seen
  const foes = ['sarge', ...(R.day > 5 ? MID.filter((m) => m !== R.mid) : [])];
  R.offer[1] = { route: 'lair', wx: 'clear', foe: foes[Math.floor(rnd(foes.length))] };
}
function flyTo(i) {
  const o = R.offer?.[i];
  R.route = o ? o.route : null;
  R.wx = o ? o.wx : 'clear';
  R.foe = o?.foe || null;
  R.offer = null;
  startDay();
}
// Pays out the reward for the day just cleared and returns a line about it
function routeReward() {
  R.free = 1;
  if (R.route === 'nest') {
    R.free = 2;
    return ' The nest is clear: take two upgrades.';
  }
  if (R.route === 'old') {
    const n = moreBees(Math.max(4, Math.floor(flock() * 0.15)));
    R.bees += n;
    return ` ${n} bees from the old hive joined you.`;
  }
  if (R.route === 'garden') {
    M.jelly += 2;
    return ' You brought back 2 royal jelly.';
  }
  return '';
}
const routeCard = (o, i) => {
  const r = ROUTES[o.route],
    w = WX[o.wx];
  if (o.route === 'lair')
    return `<button class="route lair" id="r${i}" ${R.picked ? '' : 'disabled'}>${ic(r[0])}<b>${r[1]}</b><span>${BOSSES[o.foe].name}, a little smaller than a real boss.</span><span>${r[2]}</span><em>No pollen target, but you have to win</em></button>`;
  return `<button class="route" id="r${i}" ${R.picked ? '' : 'disabled'}>${ic(r[0])}<b>${r[1]}</b><span>${r[2]}</span><span>${w[0]}${w[2] ? ': ' + w[2] : ''}</span><em>${fmt(quota(o.route))} pollen</em></button>`;
};
