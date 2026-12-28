// Rules: days, flowers, wasps, bosses and what happens when a day ends.

function newRun(opt = {}) {
  R = {
    daily: opt.daily || null,
    dares: opt.dares || [],
    night: opt.night ? 1 : 0,
  };
  R = {
    ...R,
    day: 1,
    bees: BAL.bees + 2 * mu('start') - (dare('few') ? 3 : 0),
    stash: 25 * mu('purse'),
    up: {},
    queen: opt.queen || M.queen,
    winter: opt.daily || opt.night ? 0 : M.winter,
    buys: 0,
    kills: 0,
    total: 0,
    life: opt.night ? 0 : mu('life'),
    bosses: 0,
    mid: opt.mid || MID[Math.floor(rnd(MID.length))],
    cards: null,
    picked: false,
  };
  if (R.queen === 'nurse') R.up.nursery = 1;
  M.runs++;
  startDay();
}
const wx = () => (R && R.wx) || 'clear';
const CROWD = 900; // past this many bees, things that grow with the swarm stop growing
const wet = () => wx() === 'rain' || wx() === 'snow';
const bossDay = () => !!R.rush || R.day % 5 === 0;
const inLair = () => R.route === 'lair';
// Who is waiting. Day 5 is one of three, picked for this run, and the later bosses each have their own day
const MID = ['hornet', 'weaver', 'mantis'],
  AFTER = ['queen', 'rime', 'toad', 'king', 'bear'];
const bossKind = () =>
  R.rush
    ? rush.kind()
    : inLair()
      ? R.foe || 'sarge'
      : R.day < DAYS
        ? R.mid || 'hornet'
        : AFTER[(R.day / 5 - 2) % AFTER.length];
// Reads a number for any day out of a list that only has some of them. After the last one it keeps growing by more
function onDay(list, day, more = 1) {
  const days = Object.keys(list).map(Number),
    b = days.find((d) => d >= day);
  if (!b) return list[LAST] * more ** ((day - LAST) / 5);
  if (b === day || b === days[0]) return list[b];
  const a = days[days.indexOf(b) - 1];
  return list[a] * (list[b] / list[a]) ** ((day - a) / (b - a));
}
// How hard one dash hits
const sting = (s = G.s) => (3 + flock() * 0.5) * s.dmg;
// Health that goes up with the days, and part of the way with the swarm
const tough = (list, mine, part, more) => {
  const usual = onDay(BAL.hit, R.day, BAL.bossEnd),
    size = Math.max(0.1, mine / usual);
  return usual * onDay(list, R.day, more) * size ** part[size < 1 ? 0 : 1];
};
const FOE = { wasp: 1, beetle: 1.6, fly: 0.7, moth: 0.8, roller: 1.1, spider: 0.4 };
const foeHp = (k, s) =>
  R.rush
    ? sting(s) * 0.9 * FOE[k]
    : tough(BAL.foe, sting(s) * punch() ** 0.3 * gamble(), BAL.foeFit, 1.25) *
      FOE[k] *
      1.1 ** R.winter *
      dread('foe');
// For a boss everything counts that keeps hurting it: a dash that is ready sooner, poison, guard bees and honey
const might = () =>
  sting() *
  gamble() *
  ((1.7 / dashes()) * punch() ** 0.55 * (1 + 0.2 * u('hunter')) +
    0.37 * u('venom') +
    0.3 * u('orbit') +
    0.2 * u('honey') +
    0.5 * helpers());
const bossHp = () =>
  R.rush
    ? rush.health()
    : tough(BAL.boss, might(), BAL.bossFit, 1.3) *
      (BOSSES[bossKind()].tough || 1) *
      (inLair() ? BAL.lair : 1) *
      1.2 ** R.winter *
      (R.night ? 1 + BAL.night.boss * R.day : 1) *
      (dare('boss') ? 1.5 : 1);
// How many bees an ordinary bite takes
const nip = (k) => Math.max(k, Math.round(R.bees * BAL.nip * k * dread('nip')));
// What the swarm can do today, with the place and the weather
function dayStats() {
  const s = stats();
  if (R.route === 'golden') s.gold += 0.17;
  if (wet() && !u('allwings')) s.speed *= 0.88;
  if (wx() === 'wind') s.gold += 0.08;
  return s;
}
function startDay() {
  if (inNorth() && !R.rush) M.north = 1;
  keep('day');
  if (built('swarm')) R.bees += moreBees(Math.max(2, Math.floor(Math.min(flock(), CROWD) * 0.15)));
  if (u('dawn')) R.bees += moreBees((3 + R.day) * u('dawn'));
  squeeze();
  const b = bossDay() || inLair(),
    t = R.rush
      ? 600 // the sun stands still
      : (b ? BAL.bossTime : BAL.time) +
        8 * u('day') +
        5 * (R.extra || 0) +
        (wx() === 'heat' ? 6 : 0) -
        (dare('short') ? 4 : 0);
  R.extra = 0;
  G = {
    t,
    T: t,
    tr: [],
    mo: [],
    bu: [],
    quota: b ? 0 : quota(),
    got: 0,
    fl: [],
    ws: [],
    bs: [],
    pa: [],
    x: WW / 2,
    y: WH * 0.6,
    tx: WW / 2,
    ty: WH * 0.6,
    dash: 0,
    cd: 0,
    fr: 0,
    lost: 0,
    saved: 0,
    hatch: 0,
    sp: 2,
    boss: null,
    s: dayStats(),
    hit: new Set(),
    hz: [],
    webs: [],
    ice: [], // cold air left behind by frost moths
    fall: [], // icicles and honey pots on their way down
    waves: [], // rings spreading along the ground
    march: [], // Sarge's cadets
    lanes: [], // red stripes right across the map
    ...giantStuff(),
    vx: 0, // how fast the swarm is going, for bosses that aim ahead of it
    vy: 0,
    sh: [],
    ga: 0,
    ex: maxExtra(),
    exT: 0,
    shake: 0,
    intro: 2,
    dx: 0,
    dy: -1,
    dawnBees: R.bees,
  };
  if (wx() === 'wind') {
    const a = rnd(6.28);
    G.wind = u('allwings') ? null : [Math.cos(a) * 46, Math.sin(a) * 46];
  }
  if (b) {
    const hp = bossHp();
    G.boss = {
      x: WW / 2,
      y: 90,
      hp,
      max: hp,
      st: 'chase',
      t: 2,
      vx: 0,
      vy: 0,
      cd: 0,
      q: bossKind() === 'queen',
      kind: bossKind(),
      mini: inLair(),
      ball: 3, // Barnaby's snowball
    };
    G.boss.y = bossTop(G.boss);
    taunt(G.boss);
    meet(G.boss.kind);
  }
  cardsAtDawn();
  champsAtDawn();
  guestAtDawn();
  mode = 'day';
  acting.ahead();
  paint();
  if (!R.rush) for (let i = 0; i < 7; i++) flower();
  panel('');
  hud();
  if (b && M.scenes) {
    const { kind } = G.boss;
    cutscene.play(
      kind,
      (watched) => {
        last = performance.now();
        if (watched && kind === 'hornet') earn('glass');
      },
      R.rush && rush.timed(), // in a hurry
    );
  }
}
// Where the bars at the top of the screen end during a boss fight, and how high up the boss can stand below them.
// They take up a lot of a phone, and nobody should have to look for a boss behind its own health
const skyline = () => (innerWidth <= 640 ? 128 : 114) / Z,
  bossTop = (b) => Math.min(WH * 0.42, skyline() + (BOSSES[b.kind].top ?? BOSSES[b.kind].size * 0.36));
// Is this spot behind the Dash button or the joystick? Their sides are up to the player
const underDash = (x, y) =>
  (y > WH - 150 / Z && (M.left ? x < 145 / Z : x > WW - 145 / Z)) || joy.covers(x, y);
// How much pollen a new flower of some kind holds
const bloomAs = (k) => {
  const a =
    BAL.flower *
    BAL.flowerGrow ** (R.day - 1) *
    (k === 'gold' ? 4 * 1.5 ** u('gold') : 1) *
    1.4 ** u('bloom') *
    (1 + 0.08 * R.day * u('green')) *
    (wet() ? 1.4 : 1) *
    (R.queen === 'hunter' ? 0.46 : 1);
  return { k, a, max: a, life: k === 'gold' ? 6 : 99 };
};
// A flower in a free place, or a certain one in a certain spot
function flower(x, y, kind) {
  const m = 34,
    h = 74,
    free = x === undefined;
  let n = 0;
  if (free)
    do {
      x = rnd(WW - m, m);
      y = rnd(WH - m, G.boss ? skyline() + 30 : Math.max(h + 20, 96 / Z));
    } while (
      n++ < 20 &&
      (G.fl.some((f) => Math.hypot(f.x - x, f.y - y) < 78) || underDash(x, y) || blocked(x, y))
    );
  const r = Math.random(),
    k =
      kind || (r < G.s.gold ? 'gold' : R.day > 1 && r > 0.94 - 0.06 * u('bells') && !G.boss ? 'bell' : 'std');
  G.fl.push({ x, y, ...bloomAs(k), c: Math.floor(rnd(3)), age: 0 });
  if (k === 'bell' && G.ws.length < 12) wasp();
}
const burst = (x, y, s = 1, c = '#fff3cf') => {
  if (G.bu.length < 30) G.bu.push({ x, y, s, c, l: 1, a: rnd(1) });
};
// Enemy kinds: wasp chases, beetle is slow but armoured, fly (dragonfly) hovers and then darts in a line.
// In the north, moth flutters about leaving cold air behind, and roller pushes a snowball that has to be smashed first
function enemyKind() {
  const r = Math.random();
  if (inNorth()) return r < 0.38 ? 'moth' : r < 0.68 ? 'roller' : 'wasp';
  const early = R.night ? 2 : 0; // everybody turns up sooner in a nightmare
  if (R.day >= 3 - early && r < 0.26) return 'beetle';
  if (R.day >= 6 - early && r > 0.74) return 'fly';
  return 'wasp';
}
function wasp(x, y, k = 'wasp') {
  let born = 0; // seconds of warning before it can move or bite
  // come in from an edge, but never right next to the swarm
  if (x == null)
    for (let i = 0; i < 12; i++) {
      const e = Math.floor(rnd(4));
      x = e === 0 ? 14 : e === 1 ? WW - 14 : rnd(WW);
      y = e === 2 ? 70 / Z : e === 3 ? WH - 14 : rnd(WH, 70 / Z);
      born = 0.9;
      if (Math.hypot(x - G.x, y - G.y) > 190) break;
    }
  const hp = foeHp(k);
  G.ws.push({
    x,
    y,
    k,
    hp,
    max: hp,
    cd: 0.6,
    w: rnd(6),
    kx: 0,
    ky: 0,
    arm: k === 'beetle' || k === 'roller',
    st: 'hover',
    t: 1.4,
    born,
  });
}
// Takes pollen out of a flower for a moment. part is less than 1 for a helper
function gatherFrom(f, dt, part = 1) {
  const s = G.s,
    n = Math.min(
      f.a,
      (4 + flock() * 0.9) *
        part *
        (G.fr > 0 ? 3 : 1) *
        (G.t < 10 ? 1 + 0.6 * u('last') : 1) *
        1.3 ** u('bloom') *
        dt *
        1.12 ** (R.day - 1),
    ),
    got = n * s.yield * harvest();
  f.a -= n;
  if (part === 1 && Math.random() < dt * 26 && G.mo.length < 90)
    G.mo.push({ x: f.x + rnd(16, -16), y: f.y + rnd(16, -16), l: 1, c: f.k });
  G.got += got;
  G.hatch += got;
  if (f.a > 0.01) return;
  // that was the last of it
  sfx.gather(f.k);
  G.didFlower = 1;
  tallyAdd('flowers');
  if (u('bomb')) blast(f.x, f.y, 130, sting() * spirit() * 0.7 * u('bomb'), '#ffe14f');
  if (f.k === 'gold') tallyAdd('gold');
  if (f.k === 'gold' && (R.golds = (R.golds || 0) + 1) >= 5) earn('golden');
  say(f.x, f.y, '+' + fmt(f.max * s.yield * harvest() * (1 + 0.33 * u('plate'))));
  if (f.k === 'gold' && u('feast')) join(2 * u('feast'), f.x, f.y - 26);
  if (f.k === 'bell')
    join(2 + 2 * u('bells') + (fused('boom') ? Math.floor(Math.min(flock(), CROWD) / 10) : 0), f.x, f.y - 26);
  cardsAtFlower(f);
}
// Moves one enemy. dx, dy and d point from the enemy to the swarm.
function moveEnemy(w, dx, dy, d, dt) {
  if (w.champ && champMove(w, dx, dy, d, dt)) return;
  if (R.night && !w.champ && night.move(w, dx, dy, d, dt)) return;
  w.kx *= 0.92;
  w.ky *= 0.92;
  if (w.k === 'fly') {
    w.t -= dt;
    let vx = 0,
      vy = 0;
    if (w.st === 'hover') {
      const v = d > 210 ? 125 : d < 150 ? -80 : 0;
      vx = (dx / d) * v + (-dy / d) * 70;
      vy = (dy / d) * v + (dx / d) * 70;
      if (w.t <= 0 && w.cd <= 0 && d < 340) {
        w.st = 'aim';
        w.t = 0.6;
        w.vx = dx / d;
        w.vy = dy / d;
      }
    } else if (w.st === 'aim') {
      if (w.t <= 0) {
        w.st = 'dart';
        w.t = 0.45;
      }
    } else {
      vx = w.vx * 640;
      vy = w.vy * 640;
      if (w.t <= 0) {
        w.st = 'hover';
        w.t = 1.7;
      }
    }
    w.x = Math.max(-30, Math.min(WW + 30, w.x + (vx + w.kx) * dt));
    w.y = Math.max(60, Math.min(WH + 30, w.y + (vy + w.ky) * dt));
    return;
  }
  if (w.k === 'moth') {
    // wanders in wide loops, and chills the air on the way
    w.t -= dt;
    if (w.t <= 0 && d < 380 && G.ice.length < 8) {
      w.t = 2.4;
      G.ice.push({ x: w.x, y: w.y, age: 0, a: rnd(6) });
    }
    const v = w.cd > 0 ? 40 : Math.min(135, 78 + R.day * 3);
    w.x += ((dx / d) * v + Math.cos(w.w * 0.42) * 125 + w.kx) * dt;
    w.y += ((dy / d) * v + Math.sin(w.w * 0.63) * 105 + w.ky) * dt;
    return;
  }
  if (w.k === 'roller' && w.arm) {
    w.t -= dt;
    let vx = 0,
      vy = 0;
    if (w.st === 'hover') {
      const v = d > 260 ? 70 : d < 170 ? -45 : 0;
      vx = (dx / d) * v;
      vy = (dy / d) * v;
      if (w.t <= 0 && w.cd <= 0 && d < 460) {
        w.st = 'aim';
        w.t = 0.85;
        w.vx = dx / d;
        w.vy = dy / d;
      }
    } else if (w.st === 'aim') {
      if (w.t <= 0) {
        w.st = 'roll';
        w.t = 1.25;
      }
    } else {
      vx = w.vx * 470;
      vy = w.vy * 470;
      w.roll = (w.roll || 0) + dt * 9;
      if (w.t <= 0 || w.x < 24 || w.x > WW - 24 || w.y < 74 || w.y > WH - 24) {
        w.st = 'hover';
        w.t = 1.9;
      }
    }
    w.x = Math.max(20, Math.min(WW - 20, w.x + (vx + w.kx * 0.4) * dt));
    w.y = Math.max(70, Math.min(WH - 20, w.y + (vy + w.ky * 0.4) * dt));
    return;
  }
  const slow = w.k === 'beetle',
    v = w.cd > 0 ? (slow ? 12 : 30) : slow ? 50 + R.day * 2.5 : Math.min(170, 92 + R.day * 6),
    wob = slow ? 6 : 40;
  w.x += ((dx / d) * v + Math.cos(w.w) * wob + w.kx * (slow ? 0.45 : 1)) * dt;
  w.y += ((dy / d) * v + Math.sin(w.w * 1.3) * wob + w.ky * (slow ? 0.45 : 1)) * dt;
}
// Words always show. Numbers can be switched off
const say = (x, y, t, c = '#ffe36b') => {
  if (G.pa.length < 60 && (M.nums || !/^[+\-\d]/.test(t))) G.pa.push({ x, y, t, c, l: 1 });
};
function lose(n, x, y) {
  if (G.boss?.gone !== undefined) return; // it is over
  if (G.safe > 0) return;
  n = cardsAtBite(n, x, y);
  if (!n) return;
  if (dare('frail')) n *= 2;
  n = Math.min(n, R.bees);
  const kept = Math.min(n, 3 * u('guard') - G.saved);
  if (kept > 0) {
    G.saved += kept;
    n -= kept;
    say(x, y, 'Guarded!', '#bfe6f7');
  }
  if (n > 0) {
    G.lost += n;
    R.bees -= n;
    cardsAtLoss();
    burst(x, y, 0.8, '#ff5440');
    // losses right after each other add up in one line, so a lot at once stays readable
    const last = G.ouch;
    if (last && last.l > 0.7 && G.pa.includes(last)) {
      last.n += n;
      last.l = 1;
      last.t = `-${fmt(last.n)} bees`;
    } else {
      const before = G.pa.length;
      say(x, y, n === 1 ? '-1 bee' : `-${fmt(n)} bees`, '#ff8a7a');
      G.ouch = G.pa.length > before ? Object.assign(G.pa.at(-1), { n }) : null;
    }
  }
  G.shake = 0.25;
  rumble(0.55, 130);
  sfx.lose();
}
function dash() {
  if (mode !== 'day' || G.dash > 0 || G.intro > 0) return;
  if (G.cd > 0) {
    if (!G.ex) return;
    if (G.ex-- === maxExtra()) G.exT = G.s.cd * 2.5;
  } else G.cd = G.s.cd;
  let dx = G.tx - G.x,
    dy = G.ty - G.y,
    d = Math.hypot(dx, dy);
  if (d > 8) {
    G.dx = dx / d;
    G.dy = dy / d;
  }
  tallyAdd('dashes');
  G.dashes = (G.dashes || 0) + 1;
  cardsAtDash();
  if (R.queen === 'lazy') return whistle();
  G.dash = 0.24 * 1.35 ** u('long');
  if (G.cd > 0) G.cd = Math.max(G.cd, G.dash + 0.4);
  G.hit.clear();
  G.combo = 0;
  sfx.dash();
}
// Damage that doesn't come from the dash itself: poison, sticky trail, guard bees and pollen bursts
function sideDamage(w, hurt, rad, dt, big) {
  const part = big ? 0.5 : 1;
  if (w.pz > 0) {
    w.pz -= dt;
    w.hp -= w.pd * part * dt;
  }
  w.slow = G.hz.some((h) => Math.hypot(h.x - w.x, h.y - w.y) < (big ? 60 : 38));
  if (w.slow) w.hp -= hurt * (fused('hot') ? 1.65 : 0.55) * u('honey') * part * dt;
  w.oc = (w.oc || 0) - dt;
  if (
    u('orbit') &&
    w.oc <= 0 &&
    guards(rad).some((q) => Math.hypot(q.x - w.x, q.y - w.y) < (big ? 58 : 32))
  ) {
    w.oc = 0.7;
    if (w.arm) crack(w);
    else w.hp -= hurt * (fused('royal') ? 0.8 : 0.4);
    burst(w.x, w.y, 0.8, '#ffb81f');
    sfx.hit();
  }
}
function crack(w) {
  w.arm = false;
  if (w.k !== 'beetle') return;
  if ((M.shells = (M.shells || 0) + 1) >= goalOf('shells')) earn('shells');
}
const guards = (rad) =>
  [...Array(2 * u('orbit') + (fused('royal') ? 3 : 0))].map((_, i, a) => ({
    x: G.x + Math.cos(G.ga + (i / a.length) * 6.283) * (rad + 36),
    y: G.y + Math.sin(G.ga + (i / a.length) * 6.283) * (rad + 36),
  }));
const poison = (w, hurt) => {
  w.pz = 4;
  w.pd = Math.max(w.pd || 0, hurt * 0.3 * u('venom'));
};
const keys = {};
function step(dt) {
  const [wasX, wasY] = [G.x, G.y];
  squeeze();
  if (G.intro > 0) {
    G.intro -= dt;
    if (!keys.any && !G.moved) return;
    G.intro = 0;
  }
  const s = G.s;
  combs(dt);
  OUTFITS.shed(dt);
  if (G.boss?.gone === undefined) {
    G.t -= dt;
    tickClock(dt);
  }
  G.cd = Math.max(0, G.cd - dt);
  G.fr = Math.max(0, G.fr - dt);
  G.ga += dt * 2.6;
  G.safe = Math.max(0, (G.safe || 0) - dt);
  G.hz = G.hz.filter((h) => (h.l -= dt) > 0);
  if (G.ex < maxExtra() && (G.exT -= dt) <= 0) {
    G.ex++;
    G.exT = s.cd * 2.5;
  }
  G.shake = Math.max(0, G.shake - dt);
  const kx = (keys.r || 0) - (keys.l || 0),
    ky = (keys.d || 0) - (keys.u || 0);
  if (kx || ky) {
    G.point = false;
    G.tx = G.x + kx * 60;
    G.ty = G.y + ky * 60;
  }
  if (G.dash > 0) {
    G.dash -= dt;
    G.tr.push({ x: G.x, y: G.y, l: 1 });
    if (u('honey') && !G.hz.some((h) => Math.hypot(h.x - G.x, h.y - G.y) < 20 && h.l > 2.5))
      G.hz.push({ x: G.x, y: G.y, l: 3, w: rnd(6) });
    G.x += G.dx * 760 * dt;
    G.y += G.dy * 760 * dt;
    // with keys or a stick there is nothing to fly back to afterwards. A mouse or a finger is still where it was
    if (!G.point) {
      G.tx = G.x;
      G.ty = G.y;
    }
    if (G.dash <= 0) {
      if (u('frenzy')) G.fr = 2;
      cardsAtLanding(sting() * spirit());
    }
    // never long enough to last until the next dash, or nothing could ever hurt
    if (u('long')) G.safe = Math.min(0.45 + 0.15 * u('long'), G.cd * 0.5);
  } else {
    const dx = G.tx - G.x,
      dy = G.ty - G.y,
      d = Math.hypot(dx, dy),
      v = Math.min(s.speed * (G.stuck || G.cold ? 0.45 : 1) * (G.hasteT > 0 ? 1.45 ** u('haste') : 1), d * 9);
    if (d > 1) {
      G.x += (dx / d) * v * dt;
      G.y += (dy / d) * v * dt;
      if (d > 8) {
        G.dx = dx / d;
        G.dy = dy / d;
      }
    }
  }
  if ((kx || ky) && G.dash <= 0) {
    G.tx = G.x;
    G.ty = G.y;
  }
  if (G.wind) {
    const gust = 0.6 + 0.6 * Math.sin(G.t * 0.9);
    G.x += G.wind[0] * gust * dt;
    G.y += G.wind[1] * gust * dt;
  }
  G.x = Math.max(15, Math.min(WW - 15, G.x));
  G.y = Math.max(G.boss ? skyline() + 12 : 80, Math.min(WH - 15, G.y));
  if (dt > 0 && G.dash <= 0) {
    const k = Math.min(1, dt * 8);
    G.vx += ((G.x - wasX) / dt - G.vx) * k;
    G.vy += ((G.y - wasY) / dt - G.vy) * k;
  }
  // very big swarms stop getting wider, or they would cover the whole map
  const rad = 20 + Math.sqrt(Math.min(R.bees, CROWD)) * 3.4,
    reach = (rad + 16) * s.reach;
  G.rad = rad;
  G.reach = reach;
  const hurt = sting() * spirit();
  // flowers
  for (const f of G.fl) {
    f.age += dt;
    if (f.age > 0.25 && Math.hypot(f.x - G.x, f.y - G.y) < reach + 8) gatherFrom(f, dt);
  }
  if (u('nursery')) {
    const need = nurseryCost(u('nursery'));
    while (G.hatch >= need) {
      G.hatch -= need;
      if (R.bees < 400) join(1, G.x, G.y - 20);
    }
  }
  G.fl = G.fl.filter((f) => f.a > 0.01 && f.age < f.life);
  while (!R.rush && G.fl.length < (G.boss ? 5 : 7 + Math.floor(R.day / 4)) + 2 * u('seeds')) flower();
  // cold air slows the swarm until it dashes through
  G.cold = false;
  G.ice = G.ice.filter((p) => {
    p.age += dt;
    const near = Math.hypot(p.x - G.x, p.y - G.y) < 40 + rad * 0.35;
    if (near && G.dash > 0) {
      burst(p.x, p.y, 1.2, '#d6f1ff');
      return false;
    }
    if (near && p.age > 0.4 && !u('allwings')) G.cold = true;
    return p.age < 6;
  });
  // wasps
  cardsStep(dt, hurt, rad);
  champsStep(dt, rad);
  guestStep(dt, rad);
  G.sp -= dt;
  if (G.sp <= 0 && !G.boss) {
    G.sp =
      Math.max(1.8, BAL.spawn - R.day * BAL.spawnFall - R.winter * 0.4) *
      (wx() === 'mist' ? 1.7 : 1) *
      (dare('foes') ? 0.5 : 1) *
      (R.queen === 'hunter' ? 0.55 : 1) *
      ({ quiet: 2, nest: 0.5 }[R.route] || 1);
    if (
      G.ws.length <
      (2 + R.day) * (dare('foes') || R.route === 'nest' || R.queen === 'hunter' || R.night ? 1.6 : 1)
    ) {
      // a whole pack at once, but then it takes longer until the next
      if (R.night) G.sp *= night.spawn() > 1 ? 1.7 : 0.9;
      else wasp(null, null, enemyKind());
    }
  }
  for (const w of G.ws) {
    if (w.born > 0) {
      w.born -= dt;
      if (w.born <= 0 && !w.champ) meet(w.k);
      continue;
    }
    w.cd -= dt;
    if (w.out > 0) w.out -= dt; // knocked out
    w.w += dt * 5;
    const dx = G.x - w.x,
      dy = G.y - w.y,
      d = Math.hypot(dx, dy) || 1;
    sideDamage(w, hurt, rad, dt);
    const to = lure(w),
      ax = to.x - w.x,
      ay = to.y - w.y;
    moveEnemy(
      w,
      ax,
      ay,
      Math.hypot(ax, ay) || 1,
      (wx() === 'heat' ? dt * 1.15 : dt) * (w.slow ? 0.5 : 1) * drag(w, d),
    );
    w.f = (w.st === 'roll' ? w.vx : dx) < 0;
    const ball = w.k === 'roller' && w.arm;
    if (G.dash > 0) {
      if (d < (rad + (ball ? 34 : 24)) * s.wide + (w.big || 0) && !w.gone && !G.hit.has(w) && !(w.slip > 0)) {
        G.hit.add(w);
        const spent = w.st === 'spent'; // out of breath, with its belly showing
        w.tired = spent;
        w.st = 'hover';
        w.t = 1.7;
        w.kx = (-dx / d) * 420;
        w.ky = (-dy / d) * 420;
        w.cd = 0.9 + 2 * u('stun');
        burst(w.x, w.y);
        G.didHit = 1;
        if (u('venom')) poison(w, hurt);
        const hard = hurt * cardsAtHit(w, hurt),
          armour = w.arm && !spent;
        if (armour) {
          crack(w);
          ball ? sfx.smash() : sfx.clank();
          if (ball) burst(w.x, w.y, 2, '#ffffff');
          if (w.champ) w.trick = 5; // until the bubble is back
          say(
            w.x,
            w.y,
            ball ? 'Snowball smashed!' : w.champ ? 'Bubble popped!' : 'Shell cracked!',
            ball ? '#e6f6ff' : '#9ff0dc',
          );
        }
        if (!armour || u('shell')) {
          w.hp -= hard;
          sfx.hit();
          say(
            w.x,
            w.y - (armour ? 18 : 0),
            fmt(hard) + (w.crit ? '!' : ''),
            w.crit || G.lucky ? '#ffb04a' : '#fff',
          );
          cardsAfterHit(w);
        }
      }
    } else if (
      d < (rad * 0.75 + (ball ? 26 : 12)) * bitten() + (w.big || 0) &&
      w.cd <= 0 &&
      w.hp > 0 &&
      !w.gone
    ) {
      w.cd = 1.3;
      if (!champBite(w))
        lose(
          nip(champNip(w) || (w.st === 'charge' ? 3 : w.k === 'beetle' || (ball && w.st === 'roll') ? 2 : 1)),
          w.x,
          w.y,
        );
      w.kx = (-dx / d) * 300;
      w.ky = (-dy / d) * 300;
      if (u('thorn')) w.hp -= w.max * 0.8 * u('thorn');
    }
    if (w.hp <= 0) {
      R.kills++;
      if (!w.champ) meet(w.k, 1);
      else champBeaten(w);
      if (G.dash > 0) tallyBest('combo', (G.combo = (G.combo || 0) + 1));
      if (R.night) night.beaten(w);
      if (u('chain')) G.cd = 0;
      if (u('plague') && w.pz > 0)
        for (const o of G.ws)
          if (o !== w && o.hp > 0 && Math.hypot(o.x - w.x, o.y - w.y) < 190) {
            poison(o, hurt);
            burst(o.x, o.y, 0.8, '#8be04e');
          }
      if ((G.kills = (G.kills || 0) + 1) >= 10) earn('storm');
      if (G.kills >= 20) earn('busy');
      cardsAtKill(w, hurt);
      G.stop = 0.04;
      sfx.kill();
      burst(w.x, w.y, 1.5, '#ffb81f');
      if (u('bounty') || R.queen === 'hunter') {
        const p = 12 * u('bounty') * 1.4 ** (R.day - 1) + huntPay() * (w.champ ? 3 : 1);
        G.got += p;
        say(w.x, w.y - 16, '+' + fmt(p));
      }
    }
  }
  G.ws = G.ws.filter((w) => w.hp > 0);
  // boss
  const b = G.boss;
  if (b?.gone !== undefined) {
    // beaten, and on its way over the trees
    const was = b.gone;
    b.gone += dt;
    if (was < 0.42 && b.gone >= 0.42) sfx.whoosh();
    if (was < 1.14 && b.gone >= 1.14) sfx.cell();
    if (b.gone >= FAREWELL) return endDay(true);
  } else if (b) {
    const h0 = b.hp;
    sideDamage(b, hurt, rad, dt, true);
    if (b.ward) b.hp = h0 - (h0 - b.hp) * WARD;
    const bt = dt * (G.slowT > 0 ? 0.5 : 1); // its own time, which can be slower
    b.time = (b.time || 0) + dt;
    b.t -= bt;
    b.cd -= bt;
    const dx = G.x - b.x,
      dy = G.y - b.y,
      d = Math.hypot(dx, dy) || 1;
    b.f = (b.st === 'roll' ? b.vx : dx) < 0;
    const big = BOSSES[b.kind].big || 0,
      away = b.up > 0.25; // out of reach, high above the map
    moveBoss(b, bt);
    bossHazards(bt, rad);
    if (fallen()) return endDay(false, bossName(b) + ' got every bee');
    b.x = Math.max(40, Math.min(WW - 40, b.x));
    b.y = Math.max(bossTop(b), Math.min(WH - 40, b.y));
    if (away) {
      // nothing can touch it up there, and it can't touch anything either
    } else if (G.dash > 0) {
      if (d < rad + 24 + 24 * s.wide + big && !G.hit.has(b)) {
        G.hit.add(b);
        const hurts = hurt * cardsAtHit(b, hurt) * guard(b) * (b.ward ? WARD : b.tired ? 1.5 : 1);
        b.struck = (b.struck || 0) + 1; // for the flash
        b.cd = Math.max(b.cd, 0.75); // time to get off it again before it bites
        b.hp -= hurts;
        if (u('venom')) poison(b, hurt);
        burst(b.x, b.y, 1.8);
        say(
          b.x,
          b.y - 30,
          fmt(hurts) + (b.crit ? '!' : ''),
          b.crit || G.lucky ? '#ffb04a' : b.tired ? '#ffe36b' : '#fff',
        );
        G.stop = 0.06;
        rumble(0.9, 110);
        sfx.boss();
      }
    } else if (
      !['leap', 'dizzy'].includes(b.st) &&
      !b.tired &&
      d < (rad * 0.7 + 34) * bitten() + big &&
      b.cd <= 0
    ) {
      b.cd = 1;
      lose(bossBite(b.st === 'rush' || b.st === 'roll' ? 2 : 1), b.x, b.y);
    }
    stages(b);
    if (b.hp <= 0 && !(R.night && night.rise(b))) {
      R.bosses++;
      meet(b.kind, 1);
      bossFeats(b);
      b.gone = 0;
      b.st = 'beaten';
      b.up = 0;
      // whatever it had thrown is gone, and so are its helpers
      for (const w of G.ws) burst(w.x, w.y, 1.2);
      for (const bag of ['ws', 'sh', 'fall', 'waves', 'march', 'webs', 'ice', 'lanes']) G[bag] = [];
      clearGiants();
      G.call = null;
      G.stuck = false;
      G.shake = 0.35;
      burst(b.x, b.y, 3, '#ffe36b');
      rumble(1, 260);
      sfx.boss();
    }
  }
  // drawn bees trail behind the centre
  const n = Math.min(180, R.bees);
  while (G.bs.length < n)
    G.bs.push({
      x: G.x,
      y: G.y,
      a: rnd(6.3),
      r: Math.sqrt(Math.random()),
      k: rnd(13, 6),
      w: rnd(6.3),
      v: rnd(3, 1),
    });
  G.bs.length = n;
  for (const e of G.bs) {
    e.a += dt * e.v;
    const X = G.x + Math.cos(e.a) * e.r * rad,
      Y = G.y + Math.sin(e.a) * e.r * rad * 0.85,
      q = 1 - Math.exp(-e.k * dt);
    e.f = X < e.x - 0.5 ? true : X > e.x + 0.5 ? false : e.f;
    e.x += (X - e.x) * q;
    e.y += (Y - e.y) * q;
  }
  G.tr = G.tr.filter((p) => (p.l -= dt * 4) > 0);
  G.bu = G.bu.filter((p) => (p.l -= dt * 3) > 0);
  G.mo = G.mo.filter((m) => {
    m.x += (G.x - m.x) * dt * 5;
    m.y += (G.y - m.y) * dt * 5;
    return (m.l -= dt * 1.7) > 0;
  });
  G.pa = G.pa.filter((p) => (p.l -= dt * 1.1) > 0);
  if (!b && !G.rung && G.got >= G.quota) {
    G.rung = Math.max(0.01, G.t); // how much of the day was left
    sfx.goal();
  }
  const sec = Math.ceil(G.t);
  if (sec <= 5 && sec !== G.sec) {
    G.sec = sec;
    if (sec > 0) sfx.tick();
  }
  if (R.bees >= 100) earn('hundred');
  if (R.bees > (M.tally.swarm || 0)) M.tally.swarm = R.bees;
  if (fallen()) return endDay(false, 'The wasps got every bee');
  if (R.rush) G.t = G.T;
  else if (G.t <= 0 && sunset())
    endDay(
      !b && G.got >= G.quota,
      b ? 'You ran out of daylight before beating the boss' : 'You missed the pollen target',
    );
}
function endDay(ok, why) {
  if (R.rush) return rush.end(ok, why);
  const got = Math.floor(G.got),
    found = bank(ok && G.boss ? COMB.boss : 0);
  if (!ok && R.life > 0) {
    R.life--;
    const c = M.run;
    R = { ...c, life: R.life, bees: Math.max(c.bees, 6), clock: R.clock };
    note = 'Your spare queen saved the run. Try day ' + R.day + ' again.';
    keep('day');
    mode = 'over';
    return retry();
  }
  if (!ok) return over(false, why);
  const loot = crateDrop();
  dayAchievements();
  dayTally();
  dayFeats();
  checkQuests();
  R.total += got;
  R.stash += got;
  if (u('interest')) R.stash = Math.floor(R.stash * 1.2 ** u('interest'));
  R.bees = Math.max(R.bees, 3);
  const won = R.day === DAYS;
  if (won) sfx.win();
  else sfx.day();
  // the bees that were only knocked away find their way back
  const back =
    G.boss && !R.night ? Math.floor((G.lost - G.home) * (1 - (1 - BAL.home) * (2 / 3) ** u('search'))) : 0;
  const extra = cardsAtDusk(),
    lap = lapDone();
  R.bees += back;
  if (won) return over(true);
  note = `Day ${R.day} cleared. You gathered ${fmt(got)} pollen${found ? ` and ${combCount(found)}` : ''}.${extra}`;
  if (R.day === 5) R.bees += 5;
  if (back > 0) note += ` ${fmt(back)} of the bees you lost found their way home.`;
  if (R.day === LAST) note += ' You have beaten every boss there is!';
  note += routeReward() + champsAtDusk() + guestAtDusk() + loot + bugNews() + lap;
  nextDay();
}
function nextDay() {
  R.day++;
  guestTomorrow();
  offerRoutes();
  R.buys = 0;
  R.picked = false;
  merchantEvening();
  deal();
  mode = 'draft';
  G = null;
  keep('draft');
  paint();
  draft();
}
// After a win the same run can go on with no last day, just to see how far it gets
function keepFlying() {
  R.endless = 1;
  R.before = R.bosses; // bosses already paid for
  R.free = 1;
  note = 'Your win is saved. You fly on, north into the snow. From here there is no last day.';
  nextDay();
}
