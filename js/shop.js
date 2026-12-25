// The shop, and the honeycombs that pay for things in it. What it sells is listed in outfits.js.

// ==== Honeycombs ====
// They turn up on the map, stay a few seconds, and are kept at the end of the day, win or lose
const COMB = { every: 8, stay: 9, boss: 10, daily: 10 };
let combS = null;

function combs(dt) {
  G.combs ??= [];
  if (tutorial.active) return; // one thing at a time for new players
  G.combT = (G.combT ?? rnd(5, 3)) - dt;
  if (G.combT <= 0) {
    G.combT = COMB.every * rnd(1.25, 0.75);
    dropComb();
  }
  G.combs = G.combs.filter((c) => {
    c.age += dt;
    if (Math.hypot(c.x - G.x, c.y - G.y) < (G.rad || 20) + 22) {
      G.combed = (G.combed || 0) + 1;
      sfx.comb();
      say(c.x, c.y, '+1 honeycomb', '#ffd23a');
      burst(c.x, c.y, 0.7, '#ffd23a');
      return false;
    }
    return c.age < COMB.stay;
  });
}
function dropComb() {
  let x,
    y,
    n = 0;
  do {
    x = rnd(WW - 50, 50);
    y = rnd(WH - 50, 112);
  } while (
    n++ < 20 &&
    (blocked(x, y) || Math.hypot(x - G.x, y - G.y) < 150 || (x > WW - 150 / Z && y > WH - 155 / Z))
  );
  G.combs.push({ x, y, age: 0 });
}
function drawCombs(now) {
  if (!G.combs?.length) return;
  combS ??= ICONS.paint('comb', 120);
  for (const c of G.combs) {
    const left = COMB.stay - c.age;
    if (left < 2 && Math.floor(now / 130) % 2) continue;
    const grow = Math.min(1, c.age * 4),
      bob = still.matches ? 0 : Math.sin(now / 260 + c.x) * 4;
    ell(g, c.x + 3, c.y + 25, 17 * grow, 6 * grow, 'rgba(5,35,25,.28)');
    g.drawImage(glow, c.x - 42, c.y - 42, 84, 84);
    spr(combS, c.x, c.y + bob - 3, 54 * grow, false);
  }
}
// Puts the day's honeycombs in the bank. Returns how many there were
function bank(extra = 0) {
  const n = (G?.combed || 0) + extra;
  if (G) G.combed = 0;
  M.combs += n;
  R.combs = (R.combs || 0) + n;
  return n;
}
const combCount = (n) => `${fmt(n)} ${n === 1 ? 'honeycomb' : 'honeycombs'}`;

// ==== Outfits ====
// Draws the swarm and the bee icon again in whatever the player is wearing
let dressedAs = '{}';
function dress() {
  const now = JSON.stringify(M.wear);
  if (now === dressedAs) return;
  dressedAs = now;
  beeS.splice(0, beeS.length, ...swarmFrames(OUTFITS.look()));
  ICONS.redraw('bee');
  OUTFITS.clear();
}
// Drops anything in a save that the shop does not sell, or that was never bought
function checkOutfits() {
  M.combs = Math.max(0, Math.floor(M.combs) || 0);
  const { SHOP } = OUTFITS,
    real = (id) => {
      const [slot, k] = String(id).split('.');
      return Object.hasOwn(SHOP, slot) && Object.hasOwn(SHOP[slot].items, k);
    };
  M.own = [...new Set(M.own.filter(real))];
  const wear = {};
  for (const slot in SHOP) if (owns(slot, M.wear[slot])) wear[slot] = M.wear[slot];
  M.wear = wear;
}
const owns = (slot, k) => k === OUTFITS.SHOP[slot].free || M.own.includes(slot + '.' + k);

// ==== The shop ====
let trying = {}, // what the bee in the window has on
  asked = null; // the thing the player last tapped: [slot, item]
const thumbs = {};
function thumb(slot, k) {
  return (thumbs[slot + k] ??= (() => {
    const size = 120;
    if (slot === 'coat') {
      const look = OUTFITS.look({ coat: k });
      return lowpoly
        .bake(size, MODELS.swarm(0.7, look), { yaw: 0.6, zoom: 0.31, up: 0.12, bright: 1.12 })
        .toDataURL();
    }
    if (slot === 'hat' && OUTFITS.HATS[k]) {
      const m = lowpoly.builder();
      OUTFITS.HATS[k](m);
      const tall = Math.max(...m.tris.flatMap((t) => t.p.map((p) => p[1])));
      return lowpoly
        .bake(size, m.tris, { yaw: 0.7, pitch: 0.22, zoom: 0.3, up: tall / 2, bright: 1.12 })
        .toDataURL();
    }
    const c = document.createElement('canvas'),
      q = c.getContext('2d'),
      art = OUTFITS.TRAILS[k];
    c.width = c.height = size;
    q.translate(size / 2, size / 2);
    if (slot === 'trail' && typeof art === 'function')
      for (const [x, y, s, a] of [
        [-26, 18, 2.3, 0.3],
        [20, -22, 3.1, -0.4],
        [26, 24, 2, 0.8],
      ]) {
        q.save();
        q.translate(x, y);
        q.rotate(a);
        q.scale(s, s);
        art(q, x > 20 ? 0 : 1);
        q.restore();
      }
    else if (art === 'ribbon')
      OUTFITS.RIBBON.forEach((col, i) => {
        q.strokeStyle = col;
        q.lineWidth = 10;
        q.beginPath();
        for (const x of [-46, -16, 14, 46])
          q.lineTo(x, (i - 2.5) * 9 + (x < 0 ? 8 : -8) * (Math.abs(x) > 30 ? 0.4 : 1));
        q.stroke();
      });
    else {
      // nothing chosen
      q.strokeStyle = 'rgba(255,243,207,.7)';
      q.lineWidth = 7;
      q.beginPath();
      q.arc(0, 0, 32, 0, 7);
      q.moveTo(-22, 22);
      q.lineTo(22, -22);
      q.stroke();
    }
    return c.toDataURL();
  })());
}
function openShop() {
  mode = 'form';
  trying = { ...M.wear };
  asked = null;
  shop();
}
function shop() {
  const { SHOP } = OUTFITS,
    [slot, k] = asked || [],
    [label, cost] = asked ? SHOP[slot].items[k] : [],
    mine = asked && owns(slot, k),
    short = asked && !mine ? cost - M.combs : 0;
  const racks = Object.entries(SHOP)
    .map(
      ([s, rack]) =>
        `<section><h3>${rack.name}</h3><div class="rack">${Object.entries(rack.items)
          .map(([i, [name, price]]) => {
            const worn = OUTFITS.wearing(s) === i,
              shown = OUTFITS.wearing(s, trying) === i;
            return `<button class="ware ${shown ? 'on' : ''}" id="w_${s}_${i}" aria-pressed="${shown}"><img src="${thumb(s, i)}" alt="" width="56" height="56"><b>${name}</b><span>${worn ? 'Wearing' : owns(s, i) ? 'Yours' : price + '<svg aria-hidden="true"><use href="#comb"/></svg><span class="sr"> honeycombs</span>'}</span></button>`;
          })
          .join('')}</div></section>`,
    )
    .join('');
  panel(
    `<div class="row sp"><h2>Shop</h2><span class="jel">${ic('comb')}${combCount(M.combs)}</span></div>
 <div class="shop"><div class="fitting"><canvas id="fit" width="380" height="380" role="img" aria-label="Your bee, wearing what you picked"></canvas>
 <p role="status">${!asked ? 'Pick anything to try it on.' : mine ? `Wearing: ${label}.` : `${label}: ${combCount(cost)}.${short > 0 ? ` You need ${short} more.` : ''}`}</p>
 <div class="row">${asked && !mine ? `<button class="go" id="b_buy" ${short > 0 ? 'disabled' : ''}>Buy for ${cost}</button>` : ''}<button id="b_shut">Back to the hive</button></div>
 </div><div class="racks">${racks}<p>Find honeycombs on the maps while you fly. You keep them even if you lose. Beating a boss gives ${COMB.boss}, and so does your first daily challenge each day.</p></div></div>`,
    1,
  );
  viewer.show($('fit'), (flap) => MODELS.bee(flap, OUTFITS.look(trying)), {
    zoom: 0.262,
    up: 0.3,
    after: (g, now) => OUTFITS.showTrail(g, now, trying),
  });
  for (const s in SHOP)
    for (const i in SHOP[s].items)
      $(`w_${s}_${i}`).onclick = () => {
        asked = [s, i];
        trying[s] = i;
        if (owns(s, i)) wear(s, i);
        shop();
      };
  if ($('b_buy'))
    $('b_buy').onclick = () => {
      if (M.combs < cost) return;
      M.combs -= cost;
      M.own.push(slot + '.' + k);
      wear(slot, k);
      sfx.buy();
      shop();
      $(`w_${slot}_${k}`).focus({ preventScroll: true });
    };
  $('b_shut').onclick = home;
}
function wear(slot, k) {
  M.wear = { ...M.wear, [slot]: k };
  save();
  dress();
}
