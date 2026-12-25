// Crates: finding them, buying keys, and opening them. What is inside is listed in crate-items.js.
//
// Fair by design. Honeycombs only come from playing, and can't be bought. The chances are shown. A crate never
// gives the same thing twice, so every one opened is something new, and the rarest item always turns up in the end.

// Days of a run that drop a crate. A boss in its lair drops a boss crate and its key. Bosses drop a royal crate and its key, apart from Rime, who guards the frost ones
const DROPS = { 2: 'meadow', 4: 'sunshine', 6: 'beach', 7: 'spooky', 8: 'nights', 9: 'starlight' };
const dropToday = () => {
  const day = ((R.day - 1) % DAYS) + 1;
  if (inLair()) return 'boss';
  if (inNorth()) return G.boss || day === 2 || day === 4 ? 'frost' : null;
  return G.boss ? 'royal' : DROPS[day];
};
// Some crates stay locked in the shop until the player has been where they come from
const sealed = (k) => !!CRATES[k].north && !M.north;

const inside = (k) => CRATES[k].items.filter((id) => !M.own.includes(id)); // what is still to find
const itemOf = (id) => {
  const [slot, k] = id.split('.'),
    [name, , tier] = OUTFITS.SHOP[slot].items[k];
  return { id, slot, k, name, tier };
};
// The chance of each rarity on the next opening. Rarities with nothing left share theirs out among the rest
function chances(k) {
  const left = inside(k).map((id) => itemOf(id).tier),
    tiers = Object.keys(OUTFITS.TIERS).filter((t) => left.includes(t)),
    sum = tiers.reduce((n, t) => n + OUTFITS.TIERS[t].odds, 0);
  return Object.fromEntries(tiers.map((t) => [t, OUTFITS.TIERS[t].odds / sum]));
}
function draw1(k) {
  let r = Math.random();
  const all = chances(k),
    tier = Object.keys(all).find((t) => (r -= all[t]) < 0) || Object.keys(all).pop(),
    pool = inside(k).filter((id) => itemOf(id).tier === tier);
  return pool[Math.floor(Math.random() * pool.length)];
}
const ready = (k) => inside(k).length > 0 && M.crates[k] > 0 && M.keys[k] > 0;
const readyCount = () =>
  Object.keys(CRATES).reduce((n, k) => n + (ready(k) ? Math.min(M.crates[k], M.keys[k]) : 0), 0);

// ==== Finding them ====
// Called when a day is cleared. Returns a line for the note
function crateDrop() {
  const k = dropToday();
  if (!k) return '';
  const c = CRATES[k],
    what = c.name.toLowerCase() + (G.boss ? ' and a key' : '');
  (R.loot ??= []).push(c.name + (G.boss ? ' and key' : ''));
  if (!inside(k).length) {
    const worth = c.crate + (G.boss ? c.key : 0);
    M.combs += worth;
    return ` You found a ${what}, and swapped it for ${worth} honeycombs.`;
  }
  M.crates[k]++;
  if (G.boss) M.keys[k]++;
  return ` You found a ${what}!`;
}
function checkCrates() {
  for (const bag of ['crates', 'keys'])
    M[bag] = Object.fromEntries(Object.keys(CRATES).map((k) => [k, Math.max(0, Math.floor(M[bag][k]) || 0)]));
}
// Once a crate has nothing left to give, spare crates and keys turn back into honeycombs
function cashIn(k) {
  if (inside(k).length) return;
  M.combs += M.crates[k] * CRATES[k].crate + M.keys[k] * CRATES[k].key;
  M.crates[k] = M.keys[k] = 0;
}

// ==== The model ====
const shade = (hex, by) =>
  '#' +
  SCENERY.rgb(hex)
    .map((v) =>
      Math.round(v * by)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
// open lifts the lid. turn and near place the key: near 0 is out of sight, and each turn is a sixth of the way round
function crateModel(k, open = 0, turn = 0, near = 0) {
  const c = CRATES[k],
    { col, trim, planks } = c,
    m = lowpoly.builder(),
    dark = shade(col, 0.72);
  for (let i = 0; i < 3; i++)
    m.box([-1, 0.02 + i * 0.3, -0.72], [1, 0.29 + i * 0.3, 0.72], planks ? planks[i] : i % 2 ? dark : col);
  if (open) m.box([-0.84, 0.7, -0.56], [0.84, 0.91, 0.56], '#fff6c4');
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      m.box([x * 0.92 - 0.13, -0.04, z * 0.66 - 0.12], [x * 0.92 + 0.13, 0.95, z * 0.66 + 0.12], trim);
  m.at({ y: 0.94, z: -0.74, rx: -open * 1.9 }, () => {
    m.box([-1.06, 0, -0.04], [1.06, 0.16, 1.52], planks ? c.lid?.[0] || '#6a2fb0' : col);
    m.box([-0.9, 0.14, 0.08], [0.9, 0.34, 1.4], planks ? c.lid?.[1] || '#4f2494' : dark);
    for (const x of [-0.62, 0.62]) m.box([x - 0.12, -0.02, -0.07], [x + 0.12, 0.38, 1.55], trim);
  });
  // a honeycomb lock, and the key that fits it
  if (open < 0.4)
    m.at({ y: 0.88, z: 0.78, rz: -turn * 0.35 }, () => {
      const hex = SCENERY.ring(6, 0.33).map(([x, y]) => [y, x]);
      m.gem(hex, '#ffd23a', { h: 0.06, thick: 0.08, flat: 0.7, side: '#c97a10' });
      m.at({ z: 0.14 }, () => m.gem(SCENERY.ring(6, 0.11), '#3a1c06', { h: 0.02, thick: 0.02 }));
      if (near)
        m.at({ z: 0.1 + (1 - near) * 1.6, rz: -turn * 0.7 }, () => {
          m.tube(
            [
              [0, 0, 0],
              [0, 0, 0.62],
            ],
            0.075,
            6,
            '#ffe07a',
          );
          m.at({ z: 0.88, ry: Math.PI / 2, rx: 0 }, () => m.hoop(0.25, 0.25, 0.085, 6, '#ffb81f'));
        });
    });
  return m.tris;
}
const crateView = { zoom: 0.33, up: 0.56, pitch: 0.32, bright: 1.1 };
const cratePic = (k) => bakery.get('crate', k);

// ==== The page in the shop ====
let picked = 'meadow';
const tierTag = (t) => `<em class="tier" style="--t:${OUTFITS.TIERS[t].col}">${OUTFITS.TIERS[t].name}</em>`;
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
function cratesPage() {
  const c = CRATES[picked],
    left = inside(picked),
    have = c.items.length - left.length,
    now = chances(picked),
    [nc, nk] = [M.crates[picked], M.keys[picked]];
  const list = Object.entries(CRATES)
    .map(
      ([k, x]) =>
        `<button class="ware crate ${k === picked ? 'on' : ''}" id="k_${k}" aria-pressed="${k === picked}"><img src="${cratePic(k)}" alt="" width="72" height="72"><b>${x.name}</b><span>${inside(k).length ? `${x.items.length - inside(k).length} of ${x.items.length}` : 'Complete'}</span>${ready(k) ? `<i class="dot">${Math.min(M.crates[k], M.keys[k])}<span class="sr"> ready to open</span></i>` : ''}</button>`,
    )
    .join('');
  const items = Object.keys(OUTFITS.TIERS)
    .flatMap((t) => c.items.map(itemOf).filter((x) => x.tier === t))
    .map((x) => {
      const got = M.own.includes(x.id),
        secret = x.tier === 'mythic' && !got;
      return `<li class="${got ? 'got' : ''}" style="--t:${OUTFITS.TIERS[x.tier].col}">${secret ? '<b class="huh" aria-hidden="true">?</b>' : `<img src="${thumb(x.slot, x.k)}" alt="" width="56" height="56">`}<span>${secret ? '???' : x.name}</span>${got ? '<small>Yours</small>' : ''}</li>`;
    })
    .join('');
  const need = ready(picked)
    ? `<button class="go shine" id="b_open">Open it</button>`
    : !left.length || sealed(picked)
      ? ''
      : `${nc ? '' : `<button class="go" id="b_crate" ${M.combs < c.crate ? 'disabled' : ''}>Buy crate, ${c.crate}</button>`}${nk ? '' : `<button class="go" id="b_key" ${M.combs < c.key ? 'disabled' : ''}>Buy key, ${c.key}</button>`}`;
  const find = sealed(picked)
    ? 'This one comes from the Frozen north. Win a run, then keep flying to get there. After that you can buy it here too.'
    : `${c.from} in a run to find ${c.keyed ? 'a crate and its key' : 'a crate'}.`;
  return `<div class="racks"><div class="rack crates">${list}</div>
 <div class="opened" id="stage2"><div class="cratebox"><canvas id="fit" width="400" height="400" style="--f:${c.col}" role="img" aria-label="${c.name}"></canvas></div>
 <div class="facts"><h3>${c.name}</h3><p>${
   left.length
     ? `You have ${plural(nc, 'crate')} and ${plural(nk, 'key')}. ${find}`
     : 'You have everything in this one. Any more you find turn into honeycombs.'
 }</p><div class="row">${need}<button id="b_shut">Back to the hive</button></div>
 ${
   left.length
     ? `<p class="odds"><b>Chances now:</b> ${Object.entries(now)
         .map(
           ([t, p]) => `<span>${tierTag(t)} ${p >= 0.1 ? Math.round(p * 100) : (p * 100).toFixed(1)}%</span>`,
         )
         .join(' ')}</p><p>Never the same thing twice, so every crate gives you something new.</p>`
     : ''
 }</div></div>
 <h3>Inside: ${have} of ${c.items.length} found</h3><ul class="stock">${items}</ul></div>`;
}
function cratesOn() {
  const c = CRATES[picked];
  // a crate that can be opened can hardly wait
  const eager = ready(picked);
  viewer.show(
    $('fit'),
    (_, now) => {
      const t = (now / 1000) % 2.6,
        hop = eager && now && t < 0.75 ? Math.sin((t / 0.75) * Math.PI) : 0;
      return crateModel(picked, hop && 0.02 + hop * 0.07 * Math.abs(Math.sin(t * 22)));
    },
    { ...crateView, zoom: 0.31, turn: -0.5, sway: eager },
  );
  for (const k in CRATES)
    $('k_' + k).onclick = () => {
      picked = k;
      shop();
    };
  const buy = (id, cost, bag) => {
    if ($(id))
      $(id).onclick = () => {
        if (M.combs < cost) return;
        M.combs -= cost;
        M[bag][picked]++;
        save();
        sfx.buy();
        shop();
        ($('b_open') || $('b_key') || $('b_crate'))?.focus({ preventScroll: true });
      };
  };
  buy('b_crate', c.crate, 'crates');
  buy('b_key', c.key, 'keys');
  if ($('b_open')) $('b_open').onclick = openCrate;
}

// ==== Opening ====
// The cards on the reel are picked with the same chances as the prize, so nothing is made to look nearer than it was
const REEL = { cards: 54, win: 45 };
function openCrate() {
  const k = picked;
  if (!ready(k)) return;
  // The prize is chosen and saved before anything moves, so closing the page can't lose or change it
  const strip = Array.from({ length: REEL.cards }, () => draw1(k)),
    prize = strip[REEL.win],
    { name, col, trim, items, scene } = CRATES[k];
  M.crates[k]--;
  M.keys[k]--;
  M.own.push(prize);
  cashIn(k);
  save();
  opening.show({
    label: 'Opening the ' + name.toLowerCase(),
    box: {
      model: (open, turn, near) => crateModel(k, open, turn, near),
      view: crateView,
      col,
      trim,
      scene,
      verb: 'Turn the key',
      turns: 3,
    },
    reel: { cards: strip.map(itemOf), win: REEL.win, off: (Math.random() - 0.5) * 0.72 },
    prizes: [
      {
        ...wonSkin(prize),
        html: combMeter(items.length - inside(k).length, items.length),
        buttons: [
          wearButton(prize),
          ...(ready(k) ? [['b_more', 'Open another', openCrate]] : []),
          ['b_done', ready(k) ? 'Done' : 'Back to the crates', leaveOpening],
        ],
      },
    ],
  });
}
const RANKING = Object.keys(OUTFITS.TIERS);
// How a prize that can be worn is shown: your bee, already wearing it
function wonSkin(id) {
  const x = itemOf(id),
    set = { ...M.wear, [x.slot]: x.k };
  return {
    rank: RANKING.indexOf(x.tier),
    name: x.name,
    look: {
      model: (flap) => MODELS.bee(flap, OUTFITS.look(set)),
      after: (g, now) => OUTFITS.showTrail(g, now, set),
    },
  };
}
const wearButton = (id) => [
  'b_wear',
  'Wear it',
  (b) => {
    const { slot, k } = itemOf(id);
    wear(slot, k);
    sfx.pick();
    b.textContent = 'Wearing it';
    b.disabled = true;
    b.nextElementSibling?.focus({ preventScroll: true });
  },
  1,
];
// One cell of comb for each thing in the crate. The newest fills with honey
function combMeter(have, all) {
  const cells = Array.from(
    { length: all },
    (_, i) => `<i class="cell ${i < have - 1 ? 'full' : i === have - 1 ? 'new' : ''}"></i>`,
  ).join('');
  return `<div class="cells" aria-hidden="true">${cells}</div><p>${have === all ? 'That was the last one. You have the whole crate!' : `${have} of ${all} found`}</p>`;
}
function leaveOpening() {
  opening.close();
  shop();
  ($('b_open') || $('b_shut'))?.focus({ preventScroll: true });
}
