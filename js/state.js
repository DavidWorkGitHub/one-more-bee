// Saved progress (M), the current run (R) and the current day (G).

// What is in this browser from last time, or null. main.js checks it before any of it is used
const SAVED = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
})();
let M = {
    jelly: 0,
    up: {},
    queens: ['honey'],
    queen: 'honey',
    best: 0,
    wins: 0,
    runs: 0,
    winter: 0,
    mute: false,
    music: true,
    vs: 1,
    vm: 1,
    shake: true,
    vib: true,
    nums: true,
    calm: false, // less movement
    steer: 'float', // the joystick on touch screens. See touch.js
    left: false, // the dash button on the left
    quick: false, // crates go straight to the prize
    scenes: true, // the scene before a boss
    shows: {}, // how often each of them has been shown
    pages: true, // the honeycomb wave between menus
    fps: false,
    glow: true, // the lighting. See light.js
    gfx: 'auto', // or 'high' or 'fast'
    codes: [], // the codes already used
    tutorial: '',
    combs: 25, // enough for a first hat
    own: [], // things bought in the shop, such as 'hat.party'
    wear: {},
    crates: { meadow: 1 }, // one crate and one key to start with
    keys: { meadow: 1 },
    tally: {}, // counts for the challenge skins
    north: 0, // 1 once the player has reached the Frozen north
    mates: {}, // for each friend, how many of their presents have been collected
    gift: 0, // the year of the last Christmas present opened
    cards: {}, // how often each upgrade card has been taken
    supers: {}, // how often each card combo has been made
    fastest: 0, // the fastest win, in tenths of a second
    rush: { laps: [], met: 0, ends: 0, crate: '' }, // the best Boss Rush. See rush.js
    night: { on: 0, best: 0, wins: 0, seen: 0 }, // nightmare mode. See nightmare.js
    keith: { n: 0, day: '', i: -1, from: 0, seen: 0, hi: 0 }, // the favours for Keith. See neighbour.js
    asked: false, // whether the game has mentioned saving online
    run: null,
  },
  R = null,
  G = null,
  mode = 'home',
  note = '';
// What a new player starts with
const FRESH = JSON.parse(JSON.stringify(M));
function store() {
  if (online.frozen) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(M));
  } catch {}
}
function save() {
  store();
  online.nudge();
}
const keep = (ph) => {
  squeeze();
  if (R.rush) return; // over in ten minutes, so it isn't kept
  R.phase = ph;
  M.run = clone(R);
  save();
};
const u = (k) => R.up[k] || 0,
  mu = (k) => (R && (R.daily || R.rush) ? 0 : M.up[k] || 0);
const picks = (f) => Object.keys(R.up).reduce((n, k) => n + (UPS[k] && UPS[k][1] === f ? R.up[k] : 0), 0),
  built = (f) => picks(f) >= BUILD_AT;
function stats() {
  const q = R.queen,
    m = u('mighty') ? 2 : 1;
  return {
    speed:
      225 *
      ({ nurse: 0.9, tiny: 1.2 }[q] || 1) *
      1.22 ** u('wings') *
      1.05 ** mu('fly') *
      (u('allwings') ? 1.12 : 1),
    yield: 1.35 ** u('basket') * m * (q === 'war' ? 0.88 : 1) * (built('pollen') ? 1.3 : 1),
    reach: 1.25 ** u('tongue') * (q === 'tiny' ? 1.3 : 1),
    dmg:
      1.5 ** u('sting') *
      1.2 ** u('stun') *
      (1 + 0.12 * mu('dmg')) *
      m *
      (u('shell') ? 1.2 : 1) *
      (u('glass') ? 3 : 1) *
      (q === 'war' ? 2 : 1) *
      (built('fight') ? 1.5 : 1),
    cd: 1.7 * 0.68 ** u('rapid'),
    gold: Math.min(0.45, 0.08 * 3 ** u('gold')),
    wide: 1.4 ** u('wide'),
  };
}
