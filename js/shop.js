// The shop, and the honeycombs that pay for things in it. The items are listed in outfits.js and crate-items.js.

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
      tallyAdd('combs');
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
  asked = null, // the thing the player last tapped: [slot, item]
  tab = 'outfits', // or 'crates'
  rack = 'hat'; // or another slot, or 'quests'
const thumbs = {};
function thumb(slot, k) {
  return (thumbs[slot + '.' + k] ??= (() => {
    const size = 120,
      bake = (tris, view) => lowpoly.bake(size, tris, { bright: 1.12, ...view }).toDataURL();
    if (slot === 'coat' || (slot === 'wings' && k !== 'bee'))
      return bake(MODELS.swarm(slot === 'wings' ? 0.95 : 0.7, OUTFITS.look({ [slot]: k })), {
        yaw: 0.6,
        zoom: slot === 'wings' ? 0.27 : 0.31,
        up: slot === 'wings' ? 0.42 : 0.12,
      });
    if (slot === 'wings') return bake(MODELS.swarm(0.95), { yaw: 0.6, zoom: 0.27, up: 0.42 });
    if (slot === 'face' && OUTFITS.FACES[k]) {
      const m = lowpoly.builder();
      m.ball(1, 0.96, 1, 8, 6, '#ffc021');
      MODELS.parts.bigEyes(m, 1);
      OUTFITS.FACES[k](m);
      return bake(m.tris, { yaw: 1.2, pitch: 0.12, zoom: 0.31, up: 0.16 });
    }
    if (slot === 'hat' && OUTFITS.HATS[k]) {
      const m = lowpoly.builder();
      OUTFITS.HATS[k](m);
      const ys = m.tris.flatMap((t) => t.p.map((p) => p[1])),
        [low, high] = [Math.min(...ys), Math.max(...ys)];
      return bake(m.tris, {
        yaw: 0.7,
        pitch: 0.22,
        zoom: Math.min(0.31, 0.8 / Math.max(2.3, high - low + 0.7)),
        up: (low + high) / 2,
      });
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
    else if (art?.ribbon)
      art.ribbon.forEach((col, i) => {
        q.strokeStyle = col;
        q.lineWidth = 10;
        q.beginPath();
        for (const x of [-46, -16, 14, 46])
          q.lineTo(
            x,
            (i - (art.ribbon.length - 1) / 2) * 9 + (x < 0 ? 8 : -8) * (Math.abs(x) > 30 ? 0.4 : 1),
          );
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
// Switches the page behind a wave of honeycomb cells
let wiping = false;
function wipe(swap) {
  if (still.matches) return swap();
  if (wiping) return;
  wiping = true;
  const w = innerWidth,
    h = innerHeight,
    r = Math.max(46, Math.min(84, w / 11)), // from the middle of a cell to a corner
    dx = r * 1.732,
    dy = r * 1.5,
    cells = [];
  for (let j = 0; j * dy < h + r * 2; j++)
    for (let i = 0; i * dx < w + dx * 1.5; i++) {
      const x = i * dx + (j % 2 ? dx / 2 : 0) - dx / 2,
        y = j * dy - r / 2,
        late = Math.round(((x + y * 0.5) / (w + h * 0.5)) * 260);
      cells.push(
        `<i style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${(dx + 2).toFixed(0)}px;height:${(r * 2 + 2).toFixed(0)}px;--w:${late}ms;--c:${['#ffc021', '#ffd257', '#f5a81c'][(i + j * 2) % 3]}"></i>`,
      );
    }
  const box = document.createElement('div');
  box.className = 'wipe';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = cells.join('');
  document.body.append(box);
  sfx.sweep();
  setTimeout(() => {
    if ($('t_crates')) swap(); // unless the player has left the shop
    box.classList.add('out');
  }, 520);
  setTimeout(() => {
    box.remove();
    wiping = false;
  }, 1080);
}

function openShop() {
  mode = 'form';
  trying = { ...M.wear };
  asked = null;
  tab = readyCount() ? 'crates' : 'outfits';
  const k = Object.keys(CRATES).find(ready);
  if (k) picked = k;
  shop();
}
function shop() {
  if (opening.on) opening.close();
  const n = readyCount();
  panel(
    `<div class="row sp"><h2>Shop</h2><div class="tabs" role="tablist">${[
      ['outfits', 'Outfits', 0],
      ['crates', 'Crates', n],
    ]
      .map(
        ([k, name, dot]) =>
          `<button role="tab" id="t_${k}" aria-selected="${tab === k}">${name}${dot ? `<i class="dot">${dot}<span class="sr"> ready to open</span></i>` : ''}</button>`,
      )
      .join(
        '',
      )}</div><span class="jel">${ic('comb')}${combCount(M.combs)}</span></div>${tab === 'crates' ? cratesPage() : outfitsPage()}`,
    1,
  );
  for (const k of ['outfits', 'crates'])
    $('t_' + k).onclick = () => {
      if (tab === k) return;
      wipe(() => {
        tab = k;
        asked = null;
        trying = { ...M.wear };
        shop();
        $('ov').scrollTop = 0;
      });
    };
  $('b_shut').onclick = home;
  if (tab === 'crates') cratesOn();
  else outfitsOn();
}

// ==== Outfits ====
const RANK = ['common', 'rare', 'epic', 'legendary', 'mythic', 'festive'];
// Everything on one rack: what is for sale, then anything won from crates and challenges
const onRack = (s) =>
  Object.entries(OUTFITS.SHOP[s].items)
    .filter(([k, [, price]]) => price !== null || owns(s, k))
    .sort(([, a], [, b]) => RANK.indexOf(a[2]) - RANK.indexOf(b[2]));
function wares(s) {
  const { SHOP, TIERS } = OUTFITS,
    list = onRack(s),
    more = Object.entries(SHOP[s].items).filter(
      ([k, [, price, , from]]) => price === null && from !== 'christmas' && !owns(s, k),
    ).length;
  return `<div class="rack">${list
    .map(([i, [name, price, tier]]) => {
      const worn = OUTFITS.wearing(s) === i,
        shown = OUTFITS.wearing(s, trying) === i;
      return `<button class="ware ${shown ? 'on' : ''}" id="w_${s}_${i}" aria-pressed="${shown}" style="--t:${TIERS[tier]?.col || '#6f9488'}"><img src="${thumb(s, i)}" alt="" width="56" height="56"><b>${name}</b>${tier ? tierTag(tier) : ''}<span>${worn ? 'Wearing' : owns(s, i) ? 'Yours' : price + '<svg aria-hidden="true"><use href="#comb"/></svg><span class="sr"> honeycombs</span>'}</span></button>`;
    })
    .join('')}</div>${more ? `<p>${more} more to find in crates and challenges.</p>` : ''}`;
}
function questList() {
  return `<ul class="quests">${Object.keys(QUESTS)
    .map((id) => {
      const x = itemOf(id),
        q = QUESTS[id],
        got = M.own.includes(id),
        secret = q.riddle && !got,
        n = progress(id);
      return `<li style="--t:${OUTFITS.TIERS[x.tier].col}"><button id="q_${id.replace('.', '_')}" class="ware" ${secret ? 'disabled' : ''} aria-label="${secret ? 'Secret skin' : 'Try on ' + x.name}">${secret ? '<b class="huh" aria-hidden="true">?</b>' : `<img src="${thumb(x.slot, x.k)}" alt="" width="56" height="56">`}</button><div><b>${secret ? '???' : x.name}</b>${tierTag(x.tier)}<p>${secret ? q.riddle : q.text + '.'}</p>${got ? '<p class="done">Yours</p>' : `<span class="meter"><i style="width:${(n / q.goal) * 100}%"></i></span><small>${n} of ${q.goal.toLocaleString('en')}</small>`}</div></li>`;
    })
    .join('')}</ul>`;
}
function outfitsPage() {
  const { SHOP, TIERS } = OUTFITS,
    [slot, k] = asked || [],
    [label, cost, tier] = asked ? SHOP[slot].items[k] : [],
    mine = asked && owns(slot, k),
    sale = asked && !mine && cost !== null,
    short = sale ? cost - M.combs : 0,
    won = Object.keys(QUESTS).filter((id) => M.own.includes(id)).length;
  const line = !asked
    ? 'Pick anything to try it on.'
    : mine
      ? `Wearing: ${label}.`
      : sale
        ? `${label}: ${combCount(cost)}.${short > 0 ? ` You need ${short} more.` : ''}`
        : `${label}. ${QUESTS[slot + '.' + k].text} to win it.`;
  return `<div class="shop"><div class="fitting"><canvas id="fit" width="380" height="380" style="--f:${TIERS[tier]?.col || '#5fb79a'}" role="img" aria-label="Your bee, wearing what you picked"></canvas>
 <p role="status">${line}</p>
 <div class="row">${sale ? `<button class="go" id="b_buy" ${short > 0 ? 'disabled' : ''}>Buy for ${cost}</button>` : ''}<button id="b_shut">Back to the hive</button></div>
 </div><div class="racks"><div class="chips">${[
   ...Object.entries(SHOP).map(([s, r]) => [s, r.name]),
   ['quests', `Challenges ${won}/${Object.keys(QUESTS).length}`],
 ]
   .map(([s, name]) => `<button id="s_${s}" aria-pressed="${rack === s}">${name}</button>`)
   .join('')}</div>${rack === 'quests' ? questList() : wares(rack)}
 <p>Find honeycombs on the maps while you fly. You keep them even if you lose. Beating a boss gives ${COMB.boss}, and so does your first daily challenge each day.</p></div></div>`;
}
function outfitsOn() {
  viewer.show($('fit'), (flap) => MODELS.bee(flap, OUTFITS.look(trying)), {
    zoom: 0.235,
    up: 0.42,
    after: (g, now) => OUTFITS.showTrail(g, now, trying),
  });
  for (const s of [...Object.keys(OUTFITS.SHOP), 'quests'])
    $('s_' + s).onclick = () => {
      rack = s;
      shop();
    };
  const tap = (s, i) => () => {
    asked = [s, i];
    trying[s] = i;
    if (owns(s, i)) wear(s, i);
    shop();
  };
  if (rack === 'quests') {
    for (const id in QUESTS) $('q_' + id.replace('.', '_')).onclick = tap(...id.split('.'));
  } else for (const [i] of onRack(rack)) $(`w_${rack}_${i}`).onclick = tap(rack, i);
  if ($('b_buy'))
    $('b_buy').onclick = () => {
      const [slot, k] = asked,
        cost = OUTFITS.SHOP[slot].items[k][1];
      if (M.combs < cost) return;
      M.combs -= cost;
      M.own.push(slot + '.' + k);
      wear(slot, k);
      sfx.buy();
      shop();
      $(`w_${slot}_${k}`)?.focus({ preventScroll: true });
    };
}
function wear(slot, k) {
  M.wear = { ...M.wear, [slot]: k };
  save();
  dress();
}
