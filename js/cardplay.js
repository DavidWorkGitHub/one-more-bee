// What the cards do during a day. game.js calls these at the right moments. The ones that only change a number are in
// stats(), and the oldest cards are still in game.js itself.

// ==== Numbers ====
// New bees, from anywhere. Some of them bring a twin
const moreBees = (n) => {
  const twins = (n * u('twins')) / 3;
  return n + Math.floor(twins) + (Math.random() < twins % 1 ? 1 : 0);
};
function join(n, x, y) {
  if (R.bees >= CROWD) return;
  n = moreBees(n);
  R.bees += n;
  sfx.hatch();
  say(x, y, n === 1 ? '+1 bee' : `+${n} bees`, '#fff');
}
// How much stronger the swarm is right now, on top of its stats
const spirit = () =>
  (1 + 0.07 * Math.min(G.kills || 0, 10) * u('streak')) * (R.bees < G.dawnBees ? 1 + 0.4 * u('underdog') : 1);
// How much more pollen everything pays right now
const harvest = () =>
  (1 + 0.025 * Math.min(G.done || 0, 32) * u('roll')) *
  (1 + Math.min(0.6, flock() * 0.005) * u('hands')) *
  (G.age < 8 ? 1 + u('early') : fused('brunch') ? 1.5 : 1) *
  (R.bees < G.dawnBees ? 1 + 0.4 * u('underdog') : 1);
// What one dash is worth on average once the cards that only count now and then are added. The health of enemies goes by it
const punch = () =>
  (1 + 2 * (1 - 0.8 ** u('crit'))) *
  (1 + 0.5 * u('third')) *
  (1 + 0.16 * u('payback')) *
  (1 + 0.24 * u('darts') + 0.24 * u('quake'));
// All or nothing pays for its hard hits with bees, so enemies don't get all of that back
const gamble = () => (u('glass') ? 0.55 : 1);
// The same for everything that hurts a boss in between two dashes
const helpers = () =>
  0.12 * fusedNow().length + 0.33 * u('star') + 0.3 * u('thunder') + 0.25 * u('needles') + 0.32 * u('drones');
const dashes = () => G.s.cd * 0.67 ** u('rebound') * (u('spare') ? 0.8 : 1);
const maxExtra = () => (built('fly') ? 1 : 0) + u('spare');
const bitten = () => 0.8 ** u('tight'); // how close something has to be to bite, next to normal

// ==== Hurting things ====
const targets = () => {
  const b = G.boss,
    list = G.ws.filter((w) => w.hp > 0 && !(w.born > 0) && !w.gone);
  if (b && b.gone === undefined && !(b.up > 0.25)) list.push(b);
  return list;
};
const near = (x, y, far = 1e9, not) =>
  targets()
    .filter((w) => !not?.includes(w))
    .map((w) => [Math.hypot(w.x - x, w.y - y), w])
    .filter(([d]) => d < far)
    .sort((a, b) => a[0] - b[0])
    .map(([, w]) => w);
// Damage from anything but the dash itself. A boss only takes half, and less behind a shield
function harm(w, n) {
  if (w === G.boss) {
    n *= 0.5 * (w.ward ? WARD : 1) * (w.kind === 'king' && w.ball ? 0.4 : 1);
    w.struck = Math.max(w.struck || 0, 0.4);
  } else if (w.arm) n *= 0.4;
  w.hp -= n;
}
function blast(x, y, far, n, col) {
  burst(x, y, far / 50, col);
  for (const w of targets())
    if (Math.hypot(w.x - x, w.y - y) < far + (w === G.boss ? 30 : 0)) {
      harm(w, n);
      burst(w.x, w.y, 0.7);
    }
}
const stinger = (x, y, a, n) =>
  G.darts.length < 60 &&
  G.darts.push({ x, y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, a, n, l: 0.8, hit: [] });
// Lightning, with the corners it goes round worked out once
function bolt(x, y, w, n) {
  const pts = [[x, y]],
    d = Math.hypot(w.x - x, w.y - y),
    steps = Math.max(3, Math.round(d / 26));
  for (let i = 1; i < steps; i++)
    pts.push([x + ((w.x - x) * i) / steps + rnd(11, -11), y + ((w.y - y) * i) / steps + rnd(11, -11)]);
  pts.push([w.x, w.y]);
  if (G.zaps.length < 16) G.zaps.push({ pts, l: 1 });
  harm(w, n);
  burst(w.x, w.y, 0.8, '#bfe6ff');
}

// ==== The moments ====
function cardsAtDawn() {
  G.darts = [];
  G.zaps = [];
  G.stars = [];
  G.thumps = [];
  G.pops = [];
  G.age = 0;
  G.done = 0;
  G.dashes = 0;
  G.breeze = 5;
  G.thunderT = 2;
  G.starT = 4;
  G.needleT = 3;
  G.medicT = 3;
  G.home = 0; // lost bees that are back already
  G.gifts = { overtime: 0, stopwatch: 0 };
  G.bubble = u('bubble') ? 1 : 0;
  G.holes = [];
  G.confetti = [];
  G.twister = fused('twister') ? { x: G.x, y: G.y - 120, a: 0 } : null;
  if (fused('flame')) R.risen = 0;
  G.drones = Array.from({ length: crewSize() }, (_, i) => ({ x: G.x, y: G.y, cd: i * 0.3, a: i * 2.1 }));
  G.flies = Array.from({ length: u('butterfly') + (fused('garden') ? 2 : 0) }, (_, i) => ({
    x: G.x + 60 * (i % 2 ? -1 : 1),
    y: G.y - 60 + 40 * Math.floor(i / 2),
    w: i,
  }));
  if (!G.boss) G.got = G.quota * Math.min(0.6, 0.15 * u('dew'));
}
// Just before the dash starts. The next hits are as hard as G.power says
function cardsAtDash() {
  G.dashes++;
  G.power = 1;
  G.lucky = u('third') && G.dashes % 3 === 0;
  if (G.lucky) G.power *= 1 + 1.5 * u('third');
  if (G.angry) {
    G.power *= 1 + u('payback');
    G.angry = 0;
  }
  G.backed = 0;
  G.bounces = fused('pinball') ? 4 : 0;
  if (u('decoy')) G.decoy = { x: G.x, y: G.y, t: 3, f: G.dx < 0 };
  if (u('darts')) {
    sfx.dart();
    const hurt = sting() * spirit(),
      list = near(G.x, G.y, 520),
      n = 1 + 2 * u('darts');
    for (let i = 0; i < n; i++) {
      const w = list[i % Math.max(1, list.length)],
        a = w ? Math.atan2(w.y - G.y, w.x - G.x) : Math.atan2(G.dy, G.dx);
      stinger(G.x, G.y, a + (w && i < list.length ? 0 : (i - (n - 1) / 2) * 0.16), hurt * 0.36);
    }
  }
}
function cardsAtLanding(hurt) {
  if (u('haste')) G.hasteT = 2;
  if (u('quake')) {
    const far = 88 + G.rad * 0.7;
    G.thumps.push({ x: G.x, y: G.y, l: 1, far });
    blast(G.x, G.y, far, hurt * 0.6 * u('quake'), '#ffe2a8');
    if (targets().some((w) => Math.hypot(w.x - G.x, w.y - G.y) < far)) sfx.thump();
    if (fused('hole')) G.holes.push({ x: G.x, y: G.y, t: 1.1, far: 270 });
  }
}
// A dash is about to hit something. Returns how much harder than usual
function cardsAtHit(w, hurt) {
  let k = G.power || 1;
  const boss = w === G.boss;
  if (!w.greeted) k *= 1 + u('hello');
  w.greeted = 1;
  w.crit = u('crit') && Math.random() < 1 - 0.8 ** u('crit');
  if (w.crit) k *= 3;
  if (w.crit && fused('knock')) knockout(w);
  if (boss) k *= 1 + 0.4 * u('hunter');
  if (u('rebound') && !G.backed) {
    G.backed = 1;
    G.cd *= 0.67 ** u('rebound');
  }
  if (u('zap')) {
    const from = [w];
    for (let i = 0; i < 1 + u('zap'); i++) {
      const to = near(from.at(-1).x, from.at(-1).y, 260, from)[0];
      if (!to) break;
      bolt(from.at(-1).x, from.at(-1).y, to, hurt * 0.55);
      from.push(to);
    }
    if (from.length > 1) sfx.zap();
  }
  if (G.bounces > 0) bounce(w);
  return k;
}
// After the damage: enough of it finishes an enemy off
function cardsAfterHit(w) {
  if (u('finish') && w !== G.boss && w.hp > 0 && w.hp < w.max * Math.min(0.7, 0.2 + 0.14 * u('finish'))) {
    w.hp = 0;
    say(w.x, w.y - 18, 'Goodnight!', '#c9b8ff');
  }
}
function longer(what, sec, most) {
  sec = Math.min(sec, most - G.gifts[what]);
  if (sec <= 0) return;
  G.gifts[what] += sec;
  G.t += sec;
  G.T = Math.max(G.T, G.t);
}
function cardsAtKill(w, hurt) {
  if (u('stopwatch')) longer('stopwatch', u('stopwatch'), 8);
  if (u('pop')) G.pops.push([w.x, w.y, hurt * 0.8 * u('pop')]);
  if (u('adopt') && G.kills % 3 === 0) join((1 + Math.floor(flock() * 0.02)) * u('adopt'), w.x, w.y - 26);
}
function cardsAtFlower(f) {
  G.done++;
  if (u('plate')) G.got += f.max * G.s.yield * 0.33 * u('plate');
  if (f.k === 'gold' && u('overtime')) longer('overtime', 3 * u('overtime'), 15 * u('overtime'));
  if (u('regrow') && Math.random() < 1 - (7 / 8) ** u('regrow')) flower(f.x, f.y, 'gold');
  if (u('midas') && G.done % 8 === 0) {
    for (const o of G.fl) if (o.k !== 'gold' && o.a > 0.01) Object.assign(o, bloomAs('gold'), { age: 0.1 });
    say(G.x, G.y - 40, 'Golden touch!', '#ffe36b');
    sfx.gather('gold');
  }
}
// Something has bitten. Returns how many bees are really gone
function cardsAtBite(n, x, y) {
  if (G.bubble) {
    G.bubble = 0;
    G.bubbleT = 10 * 0.7 ** (u('bubble') - 1);
    G.safe = 0.5; // long enough to get away
    burst(G.x, G.y, 2, '#ffd257');
    say(x, y, 'Bubble!', '#ffe36b');
    if (fused('splash')) splash();
    sfx.pop();
    return 0;
  }
  if (u('dodge') && Math.random() < 1 - 0.8 ** u('dodge')) {
    say(x, y, 'Missed!', '#c4f4ff');
    return 0;
  }
  if (u('glass')) n++;
  if (G.boss && u('hunter')) n = Math.ceil(n * 0.7 ** u('hunter'));
  return n;
}
function cardsAtLoss() {
  if (u('payback')) G.angry = 1;
  if (u('breath')) G.slowT = 1 + u('breath');
}
// Is it really over? A phoenix gets back up, once
function fallen() {
  if (R.bees > 0) return false;
  if (!u('phoenix') || R.risen) return true;
  R.risen = 1;
  R.bees = Math.max(4, Math.round(G.dawnBees / 2));
  G.safe = 3;
  G.risen = 1.4;
  G.shake = 0.3;
  say(G.x, G.y - 40, 'The swarm rises again!', '#ffb04a');
  burst(G.x, G.y, 3, '#ff7a2a');
  sfx.prize('legendary');
  return false;
}
// The sun is down. Is there an encore?
function sunset() {
  if (!u('encore') || G.encored) return true;
  G.encored = 1;
  G.t = 15;
  G.T = Math.max(20, G.T);
  G.sec = 0;
  say(WW / 2, WH / 2, 'Encore! 15 more seconds', '#ffe36b');
  sfx.goal();
  return false;
}
// How fast an enemy gets to move, from 0 to 1
const drag = (w, d) =>
  (w.out > 0 ? 0 : 1) * (G.slowT > 0 ? 0.5 : 1) * (d < G.rad + 105 ? 0.75 ** u('heavy') : 1);
// Where an enemy thinks the swarm is
const lure = (w) => (G.decoy && w !== G.boss ? G.decoy : bait(w) || G);

// ==== Every moment of the day ====
function cardsStep(dt, hurt, rad) {
  G.age += dt;
  for (const k of ['slowT', 'hasteT', 'risen']) if (G[k] > 0) G[k] -= dt;
  if (G.decoy && (G.decoy.t -= dt) <= 0) {
    if (fused('party')) party(G.decoy, hurt);
    G.decoy = null;
  }
  if (u('bubble') && !G.bubble && (G.bubbleT -= dt) <= 0) {
    G.bubble = 1;
    sfx.cell();
  }
  // enemies that popped in the last moment
  for (const [x, y, n] of G.pops.splice(0)) {
    blast(x, y, 105, n, '#ff9a4a');
    sfx.pop();
  }
  if (u('breeze') && (G.breeze -= dt) <= 0) {
    G.breeze = 5;
    let got = 0;
    for (const f of G.fl) {
      const n = Math.min(Math.max(0, f.a - 0.02), f.max * 0.08 * u('breeze'));
      f.a -= n;
      got += n * G.s.yield * harvest();
      for (let i = 0; i < 3 && n > 0 && G.mo.length < 90; i++)
        G.mo.push({ x: f.x + rnd(16, -16), y: f.y + rnd(16, -16), l: 1.3, c: f.k });
    }
    G.got += got;
    if (got >= 1) say(G.x, G.y - 34, '+' + fmt(got), '#d8ffb0');
  }
  if (u('medic') && (G.medicT -= dt) <= 0) {
    G.medicT = 3;
    const n = Math.min(G.lost - G.home, (1 + Math.floor(G.dawnBees * 0.015)) * u('medic'));
    if (n > 0) {
      G.home += n;
      R.bees += n;
      sfx.hatch();
      say(G.x, G.y - 26, `+${n} back`, '#bff5c4');
    }
  }
  if (u('needles') && (G.needleT -= dt) <= 0) {
    G.needleT = 3;
    const n = 8 + 4 * u('needles');
    for (let i = 0; i < n; i++) stinger(G.x, G.y, (i / n) * 6.283 + G.age, hurt * 0.5);
    if (targets().length) sfx.dart();
  }
  if (u('thunder') && (G.thunderT -= dt) <= 0) {
    const big = fused('storm'),
      list = near(G.x, G.y, big ? 480 : 400).slice(0, big ? 3 : 1),
      c = stormAt();
    G.thunderT = list.length ? 2 / (0.5 + 0.5 * u('thunder')) : 0.2;
    for (const w of list) {
      bolt(c.x, c.y + 8, w, hurt * 0.85);
      const on = big && near(w.x, w.y, 220, list)[0];
      if (on) bolt(w.x, w.y, on, hurt * 0.5);
    }
    if (list.length) sfx.zap();
  }
  if (u('star') && (G.starT -= dt) <= 0) {
    const w = targets().sort((a, b) => b.hp - a.hp)[0];
    G.starT = w ? 7 / (0.5 + 0.5 * u('star')) : 0.3;
    if (w) G.stars.push({ w, x: w.x, y: w.y, t: 0.65 });
  }
  G.stars = G.stars.filter((s) => {
    // it follows for most of the way down
    if (s.w.hp > 0 && s.t > 0.15) [s.x, s.y] = [s.w.x, s.w.y];
    if ((s.t -= dt) > 0) return true;
    blast(s.x, s.y, 110, hurt * 3.5, '#ffe36b');
    if (fused('wish') && G.fl.length < 26)
      flower(Math.max(40, Math.min(WW - 40, s.x)), Math.max(110, Math.min(WH - 40, s.y)), 'gold');
    G.shake = Math.max(G.shake, 0.18);
    sfx.thump();
    return false;
  });
  G.darts = G.darts.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if ((p.l -= dt) <= 0) return false;
    const w = targets().find((t) => Math.hypot(t.x - p.x, t.y - p.y) < (t === G.boss ? 50 : 26));
    if (!w) return true;
    if (w.arm) crack(w);
    harm(w, p.n);
    if (fused('toxic')) poison(w, hurt);
    burst(p.x, p.y, 0.5, fused('toxic') ? '#8be04e' : '#fff3cf');
    return false;
  });
  if (G.drones.length) dronesStep(dt, hurt, rad);
  if (G.flies.length) butterflies(dt);
  if (G.twister) twist(dt, hurt);
  if (G.holes.length) holes(dt, hurt);
  G.confetti = G.confetti.filter((c) => {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vx *= 1 - 2.4 * dt;
    c.vy = c.vy * (1 - 2 * dt) + 260 * dt;
    return (c.l -= dt) > 0;
  });
  G.zaps = G.zaps.filter((z) => (z.l -= dt * 4.5) > 0);
  G.thumps = G.thumps.filter((q) => (q.l -= dt * 2.6) > 0);
}
const stormAt = () => ({ x: G.x + Math.sin(G.age * 1.3) * 14, y: G.y - (G.rad || 30) - 44 });
function dronesStep(dt, hurt, rad) {
  const list = near(G.x, G.y, 430);
  G.drones.forEach((q, i) => {
    if (q.rush > 0 && rushing(q, i, dt, hurt)) return;
    q.cd -= dt;
    q.a += dt * 2.2;
    const w = q.cd <= 0 && list[i % Math.max(1, list.length)],
      tx = w ? w.x : G.x + Math.cos(q.a) * (rad + 48),
      ty = w ? w.y : G.y + Math.sin(q.a) * (rad + 40),
      dx = tx - q.x,
      dy = ty - q.y,
      d = Math.hypot(dx, dy) || 1,
      v = Math.min(w ? 460 : 340, d * 8);
    q.x += (dx / d) * v * dt;
    q.y += (dy / d) * v * dt;
    if (Math.abs(dx) > 3) q.f = dx < 0;
    if (w && fused('gunner') && d < 270) {
      // close enough to shoot, so there is no need to go any closer
      q.cd = 1.15;
      stinger(q.x, q.y, Math.atan2(dy, dx), hurt * 0.38);
      sfx.dart();
    } else if (w && d < (w === G.boss ? 52 : 28)) {
      q.cd = 1.4;
      if (w.arm) crack(w);
      harm(w, hurt * 0.32);
      burst(q.x, q.y, 0.7, '#ffb81f');
      sfx.hit();
    }
  });
}
// Each butterfly picks a flower away from the swarm, and empties it more slowly than the swarm would
function butterflies(dt) {
  G.flies.forEach((q) => {
    if (!q.to || q.to.a <= 0.01 || !G.fl.includes(q.to) || Math.hypot(q.to.x - G.x, q.to.y - G.y) < G.reach) {
      const free = G.fl.filter(
        (f) =>
          f.age > 0.3 && !G.flies.some((o) => o.to === f) && Math.hypot(f.x - G.x, f.y - G.y) > G.reach + 40,
      );
      q.to = free.sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
    }
    const f = q.to,
      dx = (f ? f.x : G.x - 50) - q.x,
      dy = (f ? f.y - 14 : G.y - 70) - q.y,
      d = Math.hypot(dx, dy) || 1,
      v = Math.min(250, d * 5);
    q.x += (dx / d) * v * dt;
    q.y += (dy / d) * v * dt;
    if (Math.abs(dx) > 4) q.f = dx < 0;
    if (f && d < 22) gatherFrom(f, dt, fused('garden') ? 0.5 : 0.36);
  });
}
function cardsAtDusk() {
  let line = '';
  const gone = G.lost - G.home;
  if (u('search') && gone > 0 && !G.boss) {
    const n = Math.round(gone * (1 - (2 / 3) ** u('search')));
    R.bees += n;
    if (n) line += ` Your search party found ${n === 1 ? 'a lost bee' : n + ' lost bees'}.`;
  }
  if (u('spotless') && !G.lost) {
    const n = moreBees(Math.max(3, Math.round(Math.min(flock(), CROWD) * 0.2 * u('spotless'))));
    R.bees += n;
    line += ` Spotless! ${n} bees joined you.`;
  }
  return line;
}

// ==== What the super cards add ====
function splash() {
  const far = 230;
  G.thumps.push({ x: G.x, y: G.y, l: 1, far, honey: 1 });
  blast(G.x, G.y, far, sting() * spirit() * 1.8, '#ffd257');
  for (const w of targets()) {
    const dx = w.x - G.x,
      dy = w.y - G.y,
      d = Math.hypot(dx, dy) || 1;
    if (w === G.boss || d > far) continue;
    w.kx = (dx / d) * 620;
    w.ky = (dy / d) * 620;
    w.cd = Math.max(w.cd, 1.2);
  }
  G.shake = Math.max(G.shake, 0.22);
  sfx.thump();
}
function knockout(w) {
  for (const o of targets())
    if (o !== G.boss && Math.hypot(o.x - w.x, o.y - w.y) < 210) {
      o.out = 3;
      o.cd = Math.max(o.cd, 3);
      burst(o.x, o.y, 0.8, '#ffe36b');
    }
  say(w.x, w.y - 34, 'Knockout!', '#ffe36b');
}
// The dash turns towards the next enemy it hasn't hit yet
function bounce(w) {
  const to = near(w.x, w.y, 330, [...G.hit])[0];
  if (!to) return;
  const dx = to.x - G.x,
    dy = to.y - G.y,
    d = Math.hypot(dx, dy) || 1;
  G.bounces--;
  G.dx = dx / d;
  G.dy = dy / d;
  G.dash = Math.max(G.dash, Math.min(0.42, d / 760 + 0.04));
  G.cd = Math.max(G.cd, G.dash + 0.2);
  burst(w.x, w.y, 1.4, '#bfe6ff');
  sfx.pop();
}
function party(q, hurt) {
  blast(q.x, q.y, 170, hurt * 1.6, '#ff8fc0');
  const cols = ['#ff5a8a', '#ffd23a', '#5fd0ff', '#8be04e', '#b98aff', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const a = rnd(6.283),
      v = rnd(520, 120);
    G.confetti.push({
      x: q.x,
      y: q.y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 150,
      l: rnd(2, 1.1),
      c: cols[i % cols.length],
      a: rnd(6),
    });
  }
  sfx.pop();
  sfx.cell();
}
// The tornado heads for the fullest flower it can find, and takes whatever is in its way
function twist(dt, hurt) {
  const q = G.twister;
  q.a += dt * 9;
  if (!q.to || q.to.a <= 0.01 || !G.fl.includes(q.to))
    q.to = G.fl
      .filter((f) => f.age > 0.3)
      .sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0];
  const dx = (q.to?.x ?? WW / 2) - q.x,
    dy = (q.to?.y ?? WH / 2) - q.y,
    d = Math.hypot(dx, dy) || 1,
    v = Math.min(150, d * 4);
  q.x += ((dx / d) * v + Math.cos(q.a * 0.3) * 46) * dt;
  q.y += ((dy / d) * v + Math.sin(q.a * 0.23) * 34) * dt;
  for (const f of [...G.fl])
    if (f.age > 0.3 && f.a > 0.01 && Math.hypot(f.x - q.x, f.y - q.y) < 62) gatherFrom(f, dt, 0.42);
  for (const w of targets()) {
    const x = w.x - q.x,
      y = w.y - q.y,
      far = Math.hypot(x, y) || 1;
    if (far > 74) continue;
    harm(w, hurt * 0.5 * dt);
    if (w === G.boss) continue;
    // round and round, then out
    w.kx = (-y / far) * 330 + (x / far) * 130;
    w.ky = (x / far) * 330 + (y / far) * 130;
  }
}
function holes(dt, hurt) {
  G.holes = G.holes.filter((h) => {
    h.t -= dt;
    for (const w of targets()) {
      const dx = h.x - w.x,
        dy = h.y - w.y,
        d = Math.hypot(dx, dy) || 1;
      if (w === G.boss || d > h.far) continue;
      const v = Math.min(430, d * 6);
      w.x += (dx / d) * v * dt;
      w.y += (dy / d) * v * dt;
      w.out = Math.max(w.out || 0, 0.1);
    }
    if (h.t > 0) return true;
    blast(h.x, h.y, 135, hurt * 1.3, '#b98aff');
    G.thumps.push({ x: h.x, y: h.y, l: 1, far: 135 });
    G.shake = Math.max(G.shake, 0.16);
    sfx.thump();
    return false;
  });
}
