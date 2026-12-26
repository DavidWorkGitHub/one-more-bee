// Card combos: two certain cards in the same run join into a super card. Both of them keep working as well.
// What the super cards do is in cardplay.js. M.supers holds how often each one has been made.

// picture, the two cards, name, what it does
const SUPERS = {
  storm: [
    'k_x_storm',
    ['thunder', 'zap'],
    'Thunderstorm',
    'Your cloud grows into a storm. It strikes 3 enemies at once, and the lightning jumps on from each of them',
  ],
  gunner: ['k_x_gunner', ['drones', 'darts'], 'Drone gunners', 'Your drones fire stingers from far away'],
  splash: [
    'k_x_splash',
    ['bubble', 'pop'],
    'Big splash',
    'When your bubble pops, a wave of honey hurts everything around you and pushes it away',
  ],
  wish: ['k_x_wish', ['star', 'gold'], 'Wishing star', 'A golden flower grows wherever a star lands'],
  garden: [
    'k_x_garden',
    ['butterfly', 'seeds'],
    'Butterfly garden',
    'Two more butterflies move in, and all of them gather faster',
  ],
  toxic: ['k_x_toxic', ['needles', 'venom'], 'Toxic needles', 'Every stinger you fire is poisonous'],
  party: [
    'k_x_party',
    ['decoy', 'hello'],
    'Surprise party',
    'The cardboard bee blows up in a cloud of confetti',
  ],
  hot: ['k_x_hot', ['honey', 'haste'], 'Hot honey', 'Your honey trail burns. It hurts 3 times as much'],
  royal: [
    'k_x_royal',
    ['orbit', 'guard'],
    'Royal army',
    '3 more guard bees, and all of them sting twice as hard',
  ],
  twister: [
    'k_x_twister',
    ['breeze', 'wings'],
    'Pollen tornado',
    'A tornado wanders from flower to flower. It gathers pollen and throws enemies around',
  ],
  boom: ['k_x_boom', ['bells', 'nursery'], 'Baby boom', 'Bluebells also hatch a bee for every 10 you have'],
  knock: [
    'k_x_knock',
    ['crit', 'payback'],
    'Knockout',
    'Hitting a sore spot knocks out every enemy nearby for 3 seconds',
  ],
  pinball: [
    'k_x_pinball',
    ['rebound', 'long'],
    'Pinball bees',
    'Your dash bounces from one enemy to the next, up to 4 times',
  ],
  brunch: [
    'k_x_brunch',
    ['early', 'lunch'],
    'All-day breakfast',
    'After the first 8 seconds, pollen still counts one and a half times until sunset',
  ],
  hole: [
    'k_x_hole',
    ['heavy', 'quake'],
    'Black hole',
    'Your dash leaves a black hole that pulls enemies in, then bursts',
  ],
  flame: [
    'k_x_flame',
    ['phoenix', 'frenzy'],
    'Eternal flame',
    'The phoenix is ready again every morning, not just once a run',
  ],
};
// Does this run have the super card?
const fused = (k) => u(SUPERS[k][1][0]) && u(SUPERS[k][1][1]);
const fusedNow = () => Object.keys(SUPERS).filter(fused);
// The super card that taking this card would make, if there is one
const wouldFuse = (k) =>
  !u(k) && Object.keys(SUPERS).find((s) => SUPERS[s][1].includes(k) && SUPERS[s][1].some((c) => u(c)));
const supersFound = () => Object.keys(SUPERS).filter((k) => M.supers[k]);
// Keeps only the real ones from a save
function checkSupers() {
  const old = M.supers || {};
  M.supers = {};
  for (const k in SUPERS) if (Number.isFinite(old[k]) && old[k] >= 1) M.supers[k] = Math.floor(old[k]);
}
// The ones this run has just made. Each is counted once a run
function newSupers() {
  const list = fusedNow().filter((k) => !(R.supers ??= []).includes(k));
  for (const k of list) {
    R.supers.push(k);
    M.supers[k] = (M.supers[k] || 0) + 1;
  }
  return list;
}

// ==== Showing them ====
// The moment two cards join. next goes back to choosing
function showSupers(list, next) {
  const k = list[0],
    [icon, [a, b], name, text] = SUPERS[k],
    side = (c, cls) =>
      `<span class="half ${cls}" style="--f:${F[UPS[c][1]]}">${ic(UPS[c][0])}<b>${UPS[c][2]}</b></span>`;
  for (const i of [icon, UPS[a][0], UPS[b][0]]) ICONS.need(i);
  panel(
    `<div class="fuse" style="--f:${F[UPS[a][1]]};--g:${F[UPS[b][1]]}"><p class="fused">Combo!</p><div class="melt">${side(a, 'one')}${side(b, 'two')}<span class="super">${ic(icon)}</span></div><h1>${name}</h1><p>${text}.</p>${M.supers[k] === 1 ? `<p class="first">You found it! It's in your card book now.</p>` : ''}<button class="go" id="b_fuse">${list.length > 1 ? 'And there is more' : 'Lovely'}</button></div>`,
    1,
  );
  // big enough to deserve a sharper picture than the icons
  document.querySelector('.super').replaceChildren(ICONS.paint(icon, 480));
  $('ov').scrollTop = 0;
  sfx.fuse();
  rumble(0.8, 200);
  // a tap meant for the last page shouldn't skip this one
  const from = performance.now();
  $('b_fuse').onclick = () => {
    if (performance.now() - from < 500) return;
    if (list.length > 1) showSupers(list.slice(1), next);
    else next();
  };
}
// One super card in the book. Until it has been made, only the cards the player knows are shown
function bookSuper(k) {
  const n = M.supers[k],
    [icon, pair, name, text] = SUPERS[k],
    part = (c) =>
      `<span class="part ${M.cards[c] ? '' : 'dark'}" style="--f:${F[UPS[c][1]]}">${M.cards[c] ? ic(UPS[c][0]) : '?'}</span>`;
  ICONS.need(icon);
  return `<li class="leafcard supercard ${n ? '' : 'unseen'}" style="--f:#8160e6;--t:#ffc021"><span class="art">${ic(icon)}</span><div><b>${n ? name : 'Not found yet'}</b>${n ? `<p>${text}</p>` : ''}<small class="pair">${pair.map(part).join('<i>+</i>')}<span>${
    n
      ? `${UPS[pair[0]][2]} and ${UPS[pair[1]][2]}`
      : pair.every((c) => M.cards[c])
        ? 'You know both of these!'
        : pair.some((c) => M.cards[c])
          ? `${UPS[pair.find((c) => M.cards[c])][2]} and something else`
          : 'Two cards you have never picked'
  }</span></small></div></li>`;
}
