// Achievements and first-run hints. Each achievement pays royal jelly once.

const ACH_PAY = 3;
const ACH = {
  first: ['flower', 'First harvest', 'Clear a day'],
  hornet: ['wasp', 'Giant slayer', 'Beat the day 5 boss'],
  crown: ['queen', 'Long live the queen', 'Beat the Hornet Queen'],
  hundred: ['bee', 'Proper swarm', 'Have 100 bees at once'],
  clean: ['shield', 'Not a scratch', 'Clear day 3 or later without losing a bee'],
  storm: ['sting', 'Stinging storm', 'Beat 10 enemies in one day'],
  greedy: ['jarI', 'Overflowing', 'Gather double the target in one day'],
  golden: ['gold', 'Gold rush', 'Finish 5 golden flowers in one run'],
  weather: ['sun', 'Rain or shine', 'Clear a day in rain, wind, mist and heat'],
  shells: ['hive', 'Shell shock', 'Crack 10 beetle shells'],
  court: ['queen', 'Full court', 'Own all three queens'],
  builder: ['hive', 'Master builder', 'Complete a build'],
  dare: ['shield', 'Daredevil', 'Win a challenge run with 3 or more rules'],
  daily: ['sun', 'Daily visitor', 'Finish a daily challenge'],
  rime: ['wing', 'Spring thaw', 'Beat Rime, the Frost Moth'],
  lair: ['target', 'Uninvited', 'Beat a boss in its lair'],
  bear: ['hive', 'Not your honey', 'Beat Grumble on day 30'],
  far: ['speed', 'Off the map', 'Clear day 15 by flying on after a win'],
  book: ['target', 'Bug collector', 'Meet every creature in the first ten days'],
  winter: ['wing', 'Winter bees', 'Win a run in Winter 1 or later'],
};
const toasts = [];
function earn(k) {
  M.ach ??= {};
  if (M.ach[k]) return;
  M.ach[k] = 1;
  M.jelly += ACH_PAY;
  save();
  sfx.pick();
  toast({ icon: ACH[k][0], title: ACH[k][1], text: `${ACH[k][2]}. +${ACH_PAY} royal jelly` });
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
    if (['rain', 'wind', 'mist', 'heat'].every((k) => M.wx[k])) earn('weather');
  }
  M.taught = 1;
}
function badges() {
  const n = Object.keys(M.ach || {}).length;
  return `<section class="wide"><div class="row sp"><h2>Achievements</h2><span>${n} of ${Object.keys(ACH).length}, ${ACH_PAY} jelly each</span></div><div class="badges">${Object.entries(
    ACH,
  )
    .map(
      ([k, a]) =>
        `<div class="badge ${M.ach?.[k] ? 'got' : ''}">${ic(a[0])}<p><b>${a[1]}</b>${a[2]}${M.ach?.[k] ? '<span class="sr">, earned</span>' : ''}</p></div>`,
    )
    .join('')}</div></section>`;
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
