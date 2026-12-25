// Crates: finding them, buying keys, and opening them. What is inside is listed in crate-items.js.
//
// Fair by design. Honeycombs only come from playing, and can't be bought. The chances are shown. A crate never
// gives the same thing twice, so every one opened is something new, and the rarest item always turns up in the end.

// Days of a run that drop a crate. Bosses drop a royal crate and its key
const DROPS = { 2: 'meadow', 4: 'sunshine', 7: 'spooky', 9: 'starlight' };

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
  const day = ((R.day - 1) % DAYS) + 1,
    k = G.boss ? 'royal' : DROPS[day];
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
function crateModel(k, open = 0) {
  const { col, trim } = CRATES[k],
    m = lowpoly.builder(),
    dark =
      '#' +
      SCENERY.rgb(col)
        .map((v) =>
          Math.round(v * 0.72)
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    planks = (i) => (i % 2 ? dark : col);
  for (let i = 0; i < 3; i++)
    m.box([-1, 0.02 + i * 0.3, -0.72], [1, 0.29 + i * 0.3, 0.72], i % 2 ? dark : col);
  if (open) m.box([-0.92, 0.7, -0.64], [0.92, 0.88, 0.64], '#fff6c4');
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      m.box([x * 0.92 - 0.13, -0.04, z * 0.66 - 0.12], [x * 0.92 + 0.13, 0.95, z * 0.66 + 0.12], trim);
  m.at({ y: 0.94, z: -0.74, rx: -open * 1.9 }, () => {
    m.box([-1.06, 0, -0.04], [1.06, 0.16, 1.52], planks(0));
    m.box([-0.9, 0.14, 0.08], [0.9, 0.34, 1.4], planks(1));
    for (const x of [-0.62, 0.62]) m.box([x - 0.12, -0.02, -0.07], [x + 0.12, 0.38, 1.55], trim);
  });
  // a honeycomb lock
  if (!open)
    m.at({ y: 0.88, z: 0.78 }, () => {
      const hex = SCENERY.ring(6, 0.33).map(([x, y]) => [y, x]);
      m.gem(hex, '#ffd23a', { h: 0.06, thick: 0.08, flat: 0.7, side: '#c97a10' });
      m.at({ z: 0.14 }, () => m.gem(SCENERY.ring(6, 0.11), '#3a1c06', { h: 0.02, thick: 0.02 }));
    });
  return m.tris;
}
const crateView = { zoom: 0.33, up: 0.56, pitch: 0.32, bright: 1.1 };
const cratePics = {};
const cratePic = (k) =>
  (cratePics[k] ??= lowpoly.bake(150, crateModel(k), { yaw: -0.5, ...crateView }).toDataURL());

// ==== The page in the shop ====
let picked = 'meadow',
  spinning = 0; // a number for the opening on screen, so a skipped one can't carry on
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
  const need = !left.length
    ? ''
    : ready(picked)
      ? `<button class="go" id="b_open">Open it</button>`
      : `${nc ? '' : `<button class="go" id="b_crate" ${M.combs < c.crate ? 'disabled' : ''}>Buy crate, ${c.crate}</button>`}${nk ? '' : `<button class="go" id="b_key" ${M.combs < c.key ? 'disabled' : ''}>Buy key, ${c.key}</button>`}`;
  return `<div class="racks"><div class="rack crates">${list}</div>
 <div class="opened" id="stage2"><div class="cratebox"><canvas id="fit" width="400" height="400" style="--f:${c.col}" role="img" aria-label="${c.name}"></canvas></div>
 <div class="facts"><h3>${c.name}</h3><p>${
   left.length
     ? `You have ${plural(nc, 'crate')} and ${plural(nk, 'key')}. ${c.from} in a run to find ${picked === 'royal' ? 'a crate and a key' : 'a crate'}.`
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
  viewer.show($('fit'), () => crateModel(picked), { ...crateView, zoom: 0.31, turn: -0.5 });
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
const REEL = { tiles: 48, win: 42, step: 128, ms: 5600 };
function openCrate() {
  const k = picked;
  if (!ready(k)) return;
  // The prize is chosen and saved before anything moves, so closing the page can't lose or change it
  const strip = Array.from({ length: REEL.tiles }, () => draw1(k)),
    prize = strip[REEL.win];
  M.crates[k]--;
  M.keys[k]--;
  M.own.push(prize);
  cashIn(k);
  save();
  const run = ++spinning;
  if (still.matches) return reveal(k, prize);
  $('stage2').innerHTML =
    `<div class="reel" id="reel" aria-hidden="true"><div class="strip" id="strip">${strip
      .map(itemOf)
      .map(
        (x) =>
          `<div class="tile" style="--t:${OUTFITS.TIERS[x.tier].col}">${x.tier === 'mythic' ? '<b class="huh">?</b>' : `<img src="${thumb(x.slot, x.k)}" alt="" width="76" height="76">`}<span>${x.tier === 'mythic' ? '???' : x.name}</span></div>`,
      )
      .join('')}</div><i class="mark"></i></div><div class="row mid"><button id="b_skip">Skip</button></div>`;
  $('stage2').classList.add('busy');
  document.querySelector('.crates').inert = true;
  $('stage2').scrollIntoView({ block: 'center', behavior: 'smooth' });
  $('b_skip').focus({ preventScroll: true });
  sfx.unlock();
  const end = REEL.win * REEL.step + (Math.random() - 0.5) * REEL.step * 0.66, // anywhere on the winning tile
    begin = performance.now() + 250;
  let last = -1;
  const finish = () => {
    if (run !== spinning || !$('reel')) return;
    spinning++;
    reveal(k, prize);
  };
  $('b_skip').onclick = $('reel').onclick = finish;
  (function roll(now) {
    const reel = $('reel');
    if (run !== spinning || !reel) return;
    const t = Math.max(0, Math.min(1, (now - begin) / REEL.ms)),
      x = end * (1 - Math.pow(1 - t, 4.2)),
      at = Math.floor((x + REEL.step / 2) / REEL.step);
    $('strip').style.transform = `translate3d(${reel.clientWidth / 2 - REEL.step / 2 - x}px,0,0)`;
    if (at !== last) {
      last = at;
      sfx.click2(t);
    }
    if (t < 1) return requestAnimationFrame(roll);
    $('strip').children[REEL.win].classList.add('won');
    setTimeout(finish, 750);
  })(performance.now());
}
function reveal(k, id) {
  const x = itemOf(id),
    tier = OUTFITS.TIERS[x.tier],
    rank = Object.keys(OUTFITS.TIERS).indexOf(x.tier);
  sfx.prize(x.tier);
  pad.buzz(0.4 + rank * 0.14, 120 + rank * 90);
  shop(); // the page underneath, up to date
  const again = ready(k);
  $('stage2').classList.add('prize');
  $('stage2').style.setProperty('--t', tier.col);
  $('stage2').innerHTML =
    `${still.matches ? '' : `<div class="shards" aria-hidden="true">${Array.from({ length: 10 + rank * 9 }, (_, i) => `<i style="--a:${(i * 137.5) % 360}deg;--d:${90 + ((i * 53) % 150)}px;--w:${(i % 5) * 40}ms"></i>`).join('')}</div>`}
 <div class="cratebox"><canvas id="fit" width="400" height="400" style="--f:${tier.col}" role="img" aria-label="${x.name}"></canvas></div>
 <div class="facts" role="status">${tierTag(x.tier)}<h2>${x.name}</h2><p>From the ${CRATES[k].name.toLowerCase()}.</p>
 <div class="row"><button class="go" id="b_wear">Wear it</button>${again ? `<button id="b_more">Open another</button>` : ''}<button id="b_done">${again ? 'Done' : 'Back to the crates'}</button></div></div>`;
  viewer.show($('fit'), (flap) => MODELS.bee(flap, OUTFITS.look({ ...M.wear, [x.slot]: x.k })), {
    zoom: 0.235,
    up: 0.42,
    after: (g, now) => OUTFITS.showTrail(g, now, { ...M.wear, [x.slot]: x.k }),
  });
  $('b_wear').onclick = () => {
    wear(x.slot, x.k);
    sfx.pick();
    shop();
    $('b_shut').focus({ preventScroll: true });
  };
  if (again) $('b_more').onclick = openCrate;
  $('b_done').onclick = shop;
  $('b_wear').focus({ preventScroll: true });
}
