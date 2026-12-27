// The last boss: the Beekeeper, then Keith, then his machine. This file has what they do. It adds to the lists in
// bosses.js and bossfinales.js, which explain how a fight runs. How it looks is in giantdraw.js.
//
// The Beekeeper is too big for the map, so there is only ever a piece of him: his boots, then his hands, and then his
// head when he kneels down. b.part says which one it is. The other two are bosses like all the others, only larger.

Object.assign(BOSSES, {
  keeper: {
    name: 'The Beekeeper',
    next: 'somebody very, very tall',
    hint: 'Get out from under his boots. Sting them once they are down.',
    size: 300,
    top: 62,
    big: 34,
    idle: 0.8,
    roam: (b, p, dt) => PARTS[partOf(b)].roam(b, p, dt),
    calm: ['step', 'steps', 'kick', 'steps'],
    angry: ['jar', 'slap', 'tool', 'slaps'],
    wild: ['smoke', 'gaze', 'palms', 'smoke'],
    roar: 'Hold still, little bees.',
    last: 'Now I can SEE you.',
  },
  keith: {
    name: 'Big Keith',
    next: 'Keith',
    hint: 'Watch where the toast lands. Dodge the slippers twice.',
    size: 390,
    big: 32,
    idle: 0.95,
    roam: (b, p, dt) => pace(b, p, p.d < 150 ? 0 : 74, dt),
    calm: ['slab', 'butter', 'slippers', 'leap'],
    angry: ['slabs', 'slippers', 'butters', 'flop'],
    roar: 'I ONLY WANTED TOAST!',
    last: 'It has gone COLD now!',
  },
  machine: {
    name: 'The Honey Machine',
    next: 'the Honey Machine',
    hint: 'Fly away from the hose. Dash through the lights.',
    size: 430,
    big: 40,
    idle: 0.85,
    roam: (b, p, dt) => pace(b, p, p.d < 170 ? 0 : 66, dt),
    calm: ['hose', 'claw', 'bombs', 'claw'],
    angry: ['lights', 'claws', 'hose', 'bombs'],
    wild: ['claws', 'lights', 'charges', 'hose', 'bombs'],
    roar: 'More power!',
    last: 'Which one is the brake?!',
  },
});
const ROUND = Math.PI * 2;
const LAST_THREE = ['keeper', 'keith', 'machine'];

// ==== The Beekeeper, piece by piece ====
const partOf = (b) => (b.part ??= 'boots');
const bootsOf = (b) =>
  (b.boots ??= [
    { x: WW * 0.34, y: Math.max(WH * 0.36, bossTop(b)), up: 0 },
    { x: WW * 0.66, y: Math.max(WH * 0.36, bossTop(b)), up: 0 },
  ]);
// The boot that can be stung is the nearest one that is on the ground
function nearBoot(b) {
  const down = bootsOf(b).filter((f) => f.up < 0.25),
    f = down.sort((p, q) => Math.hypot(p.x - G.x, p.y - G.y) - Math.hypot(q.x - G.x, q.y - G.y))[0];
  b.up = f ? 0 : 1;
  if (f) [b.x, b.y] = [f.x, f.y];
}
const PARTS = {
  boots: { roam: nearBoot },
  // a hand hangs in the air, out of reach, until it comes down
  hands: {
    roam(b, p, dt) {
      b.up = Math.min(0.6, (b.up || 0) + dt * 2.4);
      pace(b, p, Math.max(-60, Math.min(190, (p.d - 130) * 1.5)), dt);
    },
  },
  veil: {
    roam: (b, _, dt) => sway(b, dt),
  },
};
// Where things are in the picture of his head, as parts of its size, from the middle of it
const HEAD = { eyes: [0.031, 0.033], apart: 0.08, tear: [0.009, 0.26] };
const headSize = () => Math.min(460, WH * 0.8, WW * 1.05);
// from the tear to one of his eyes. k is -1 or 1
const toEye = (k) => ({
  dx: (HEAD.eyes[0] + k * HEAD.apart - HEAD.tear[0]) * headSize(),
  dy: (HEAD.eyes[1] - HEAD.tear[1]) * headSize(),
});
// His head moves slowly from side to side. The tear in his veil is where b.x and b.y are
const veilTop = (b) => bossTop(b) + headSize() * 0.26;
function sway(b, dt) {
  b.swing = (b.swing || 0) + dt * 0.55;
  b.up = 0;
  b.x += (WW / 2 + Math.sin(b.swing) * Math.min(150, WW * 0.17) - b.x) * Math.min(1, dt * 3);
  b.y += (veilTop(b) - b.y) * Math.min(1, dt * 3);
}
const isDash = () => G.dash > 0;
const bang = (x, y, far, bite) => {
  if (!isDash() && Math.hypot(G.x - x, (G.y - y) * 1.12) < far + G.rad * 0.4) lose(bossBite(bite), G.x, G.y);
};
const crackAt = (x, y, r = 1) => {
  G.cracks.push({ x, y, r, age: 0, a: rnd(6) });
  if (G.cracks.length > 9) G.cracks.shift();
};

// One boot after the other comes down on the swarm
function* stamp(b, n, { find = 0.8, rings = 1, wait = 0.3 } = {}) {
  for (let i = 0; i < n; i++) {
    const f = bootsOf(b)[(b.foot = 1 - (b.foot || 0))];
    b.lift = f;
    sfx.whoosh();
    yield* hold(b, 'step', i ? 0.22 : 0.36, (_, part) => {
      f.up = part;
      nearBoot(b);
    });
    f.up = 1;
    sfx.aim();
    yield* hold(b, 'over', i ? find * 0.62 : find, (dt) => {
      const x = G.x + G.vx * 0.12 * (b.rage || 0) - f.x,
        y = G.y - f.y,
        d = Math.hypot(x, y) || 1,
        v = Math.min(330, d * 7) * dt;
      f.x += (x / d) * v;
      f.y = Math.max(bossTop(b), f.y + (y / d) * v);
      nearBoot(b);
    });
    b.stopped = 1;
    yield* hold(b, 'over', i ? wait * 0.85 : wait, () => nearBoot(b));
    sfx.rush();
    yield* hold(b, 'over', 0.11, (_, part) => (f.up = 1 - part));
    f.up = 0;
    b.stopped = 0;
    b.lift = null;
    nearBoot(b);
    G.shake = 0.34;
    sfx.boss();
    crackAt(f.x, f.y);
    burst(f.x, f.y, 3, '#d8c8a0');
    for (let k = 0; k < rings; k++) ripple(f.x, f.y, k * 0.42);
    bang(f.x, f.y, 66, 2.1);
    b.cd = 0.8;
  }
}

// ==== His hands ====
const JAR = 84; // how wide the jar is
// A shadow follows the swarm, stops, and then something comes down there
function* reach(b, st, time, speed = 265) {
  sfx.aim();
  yield* hold(b, st, time, (dt) => {
    b.up = Math.min(1, (b.up || 0) + dt * 3.4);
    const p = ahead(b, 0.12);
    pace(b, p, Math.min(speed, p.d * 7), dt);
  });
  b.stopped = 1;
  yield* hold(b, st, 0.33);
  sfx.rush();
  yield* hold(b, st, 0.12, (_, part) => (b.up = 1 - part));
  b.up = 0;
  b.stopped = 0;
  b.cd = 0.8;
}
function* slap(b, n) {
  b.grip = 'palm';
  for (let i = 0; i < n; i++) {
    yield* reach(b, 'palmed', i ? 0.55 : 0.95, 300);
    thud(b, '#d8c8a0');
    crackAt(b.x, b.y, 1.2);
    ripple(b.x, b.y);
    if (b.rage > 1) ripple(b.x, b.y, 0.42);
    bang(b.x, b.y, 88, 2);
    if (i < n - 1) yield* hold(b, 'palmed', 0.24);
  }
}

// ==== Keith's breakfast ====
// Half of the map, or as much of it as anyone could still fly out of in time
function plate(b, time, bite) {
  const wide = WW > WH,
    long = wide ? WW : WH,
    size = Math.min(long * 0.5, 430),
    at = wide ? G.x : G.y,
    // the edge is on the side where there is room left to go
    from = Math.max(0, Math.min(long - size, at < long / 2 ? at - size * 0.7 : at - size * 0.3)),
    top = skyline();
  G.slab = {
    x: wide ? from : 0,
    y: wide ? top : Math.max(top, from),
    w: wide ? size : WW,
    h: wide ? WH - top : size,
    t: time,
    T: time,
    bite,
    late: 0,
  };
  sfx.aim();
}
const butterLane = (n) => {
  for (let i = 0; i < n; i++)
    lane(G.x + rnd(50, -50), G.y + rnd(50, -50), i * (Math.PI / n) + rnd(0.5, -0.5), {
      half: 30,
      wait: 0.92 + i * 0.16,
      bite: 1.2,
      look: 'butter',
    });
};
// A slipper goes out in a wide curve and comes back to him. side: which way round
function throwSlipper(b, side, time = 2.3) {
  const p = ahead(b, 0.3),
    far = Math.max(230, Math.min(470, p.d + 90));
  G.slip.push({ x: b.x, y: b.y, t: 0, T: time, a: p.a, far, side, ox: b.x, oy: b.y, spin: 0, hit: 0 });
}

// ==== Beams ====
// Light that turns. a is where it starts, turn how far it goes round, and wait how long it only shows where it will be
function beam(b, a, turn, { time = 2.6, wait = 0.85, half = 17, dx = 0, dy = 0, bite = 0.9 } = {}) {
  G.beams.push({ b, a, turn, t: -wait, T: time, wait, half, dx, dy, bite, cd: 0 });
}

Object.assign(ATTACKS, {
  // ---- the Beekeeper
  *step(b) {
    yield* stamp(b, 1 + (b.rage ? 1 : 0));
    yield* breathe(b, 1.3);
  },
  *steps(b) {
    yield* stamp(b, 3, { find: 0.72 });
    yield* breathe(b, 1.5);
  },
  // one boot swings right across the map
  *kick(b) {
    const f = bootsOf(b)[(b.foot = 1 - (b.foot || 0))],
      a = rnd(0.32, -0.32),
      way = f.x < WW / 2 ? 1 : -1;
    b.lift = f;
    sfx.whoosh();
    yield* hold(b, 'step', 0.35, (_, part) => {
      f.up = part;
      nearBoot(b);
    });
    f.up = 1;
    f.away = 1;
    for (let i = 0; i < 2; i++) {
      lane(G.x, G.y, a * (i ? -1 : 1), { half: 44, wait: i ? 0.72 : 0.95, bite: 1.7, look: 'boot' });
      G.lanes.at(-1).way = i ? -way : way;
      yield* hold(b, 'step', i ? 0.86 : 1.0, () => nearBoot(b));
    }
    [f.x, f.y] = onMap(way > 0 ? WW * 0.7 : WW * 0.3, Math.max(bossTop(b), WH * 0.4));
    f.away = 0;
    yield* hold(b, 'step', 0.22, (_, part) => (f.up = 1 - part));
    f.up = 0;
    b.lift = null;
    nearBoot(b);
    G.shake = 0.2;
    sfx.land();
    yield* breathe(b, 1.35);
  },
  *slap(b) {
    yield* slap(b, 1);
    yield* breathe(b, 2);
  },
  *slaps(b) {
    yield* slap(b, 3);
    yield* breathe(b, 2.2);
  },
  // the jar comes down over the swarm, and it has to break out before the lid is on
  *jar(b) {
    b.grip = 'jar';
    yield* reach(b, 'jarred', 1.05, 280);
    sfx.clank();
    G.shake = 0.2;
    ripple(b.x, b.y);
    if (seek(b).d < JAR - 6) {
      G.jar = { x: b.x, y: b.y, left: 3, t: 4.4, T: 4.4 };
      say(b.x, b.y + JAR + 16, 'Break the glass!', '#ffe36b');
      while (G.jar) yield* hold(b, 'holding', 0.1);
      if (b.free) {
        // that hurt his fingers
        b.free = 0;
        b.grip = 'fist';
        b.tired = 1;
        say(b.x, b.y - 60, 'OW! My fingers!', '#ffe36b');
        yield* hold(b, 'dizzy', 2.4);
        b.tired = 0;
        return;
      }
    } else if (G.lost > 0) {
      // somebody was already in there
      G.jars.push({ x: b.x, y: b.y, n: Math.max(1, Math.min(G.lost, Math.ceil(G.dawnBees * 0.07))), t: 11 });
      say(b.x, b.y - 74, 'Your bees are in there!', '#ffe36b');
      b.x = Math.max(60, Math.min(WW - 60, b.x + (b.x > WW / 2 ? -96 : 96)));
    } else burst(b.x, b.y, 2.4, '#dff4ff');
    b.grip = 'fist';
    yield* breathe(b, 1.9);
  },
  // scrapes the ground with his hive tool
  *tool(b) {
    b.grip = 'tool';
    sfx.aim();
    const a = rnd(3.14),
      n = b.rage > 1 ? 4 : 3;
    for (let i = 0; i < n; i++)
      lane(
        G.x - Math.sin(a) * (i - (n - 1) / 2) * 104 + G.vx * 0.15,
        G.y + Math.cos(a) * (i - (n - 1) / 2) * 104 + G.vy * 0.15,
        a,
        { half: 27, wait: 0.95 + i * 0.17, bite: 1.5, look: 'tool' },
      );
    yield* hold(b, 'scrape', 1.05 + n * 0.17, (dt) => {
      b.up = Math.min(0.7, (b.up || 0) + dt * 2);
      pace(b, seek(b), 120, dt);
    });
    const p = seek(b);
    b.x += p.dx * Math.max(0, p.d - 150);
    b.y += p.dy * Math.max(0, p.d - 150);
    [b.x, b.y] = onMap(b.x, b.y);
    yield* hold(b, 'scrape', 0.16, (_, part) => (b.up = 0.7 * (1 - part)));
    b.up = 0;
    thud(b, '#d8c8a0');
    yield* breathe(b, 2);
  },
  // puffs smoke that makes everybody slow and sleepy
  *smoke(b) {
    for (let i = 0; i < 2; i++) {
      const p = ahead(b, 0.25);
      b.puffing = i % 2 ? 1 : -1;
      if (yield* warn(b, { kind: 'fan', a: p.a, half: 0.42, far: 420 }, i ? 0.62 : 0.9))
        lose(bossBite(0.7), G.x, G.y);
      sfx.gale();
      for (let k = 0; k < 11; k++) {
        const a = p.a + rnd(0.4, -0.4),
          v = 90 + k * 27;
        if (G.smoke.length < 40)
          G.smoke.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            r: 20,
            age: 0,
            a: rnd(6),
          });
      }
      yield* hold(b, 'puff', 0.5, (dt) => sway(b, dt));
    }
    b.puffing = 0;
    yield* breathe(b, 1.5);
  },
  // his eyes light up and sweep over the ground
  *gaze(b) {
    say(b.x, b.y - 80, 'Where are you...?', '#ffe08a');
    const way = Math.random() < 0.5 ? 1 : -1;
    for (const k of [-1, 1])
      beam(b, 1.571 - way * 1.25 + k * 0.2, way * 2.5, { time: 2.5, ...toEye(k), half: 19, bite: 1 });
    yield* hold(b, 'glare', 3.4, (dt) => sway(b, dt * 0.4));
    if (b.rage > 1 && Math.random() < 0.6) {
      for (const k of [-1, 1])
        beam(b, 1.571 + k * 1.35, -k * 1.9, { time: 1.9, wait: 0.6, ...toEye(k), half: 19, bite: 1 });
      yield* hold(b, 'glare', 2.6, (dt) => sway(b, dt * 0.4));
    }
    yield* breathe(b, 1.4);
  },
  // both hands come down next to his head, again and again
  *palms(b) {
    sfx.aim();
    for (let i = 0; i < 4; i++) {
      drop(G.x + G.vx * 0.25, G.y + G.vy * 0.25, 0.92, 'palm');
      G.fall.at(-1).side = i % 2 ? 1 : -1;
      yield* hold(b, 'glare', 0.52, (dt) => sway(b, dt));
    }
    yield* hold(b, 'glare', 0.5, (dt) => sway(b, dt));
    yield* breathe(b, 1.4);
  },

  // ---- Keith
  *slab(b) {
    plate(b, 1.4, 2.4);
    yield* hold(b, 'warn2', 0.8);
    yield* hold(b, 'toss', 0.6);
    yield* breathe(b, 1.3);
  },
  *slabs(b) {
    for (let i = 0; i < 2 + (b.rage > 1 ? 1 : 0); i++) {
      plate(b, i ? 1.22 : 1.4, 2.4);
      yield* hold(b, 'warn2', i ? 0.62 : 0.8);
      yield* hold(b, 'toss', 0.6);
      yield* hold(b, 'call', 0.32);
    }
    yield* breathe(b, 1.4);
  },
  *butter(b) {
    butterLane(2);
    yield* hold(b, 'warn3', 0.75);
    yield* hold(b, 'swipe', 0.55);
    yield* breathe(b, 1.2);
  },
  *butters(b) {
    butterLane(4);
    yield* hold(b, 'warn3', 0.85);
    yield* hold(b, 'swipe', 0.75);
    yield* breathe(b, 1.3);
  },
  // out in a curve and back again, and until then he has to stand on his socks
  *slippers(b) {
    say(b.x, b.y - 96, b.rage ? 'BOTH slippers!' : 'Slipper!', '#ffd0bd');
    sfx.aim();
    yield* hold(b, 'warn2', 0.6);
    const side = Math.random() < 0.5 ? 1 : -1;
    throwSlipper(b, side);
    sfx.whoosh();
    if (b.rage) {
      yield* hold(b, 'kick', 0.42);
      throwSlipper(b, -side);
      sfx.whoosh();
    }
    if (b.rage > 1) {
      yield* hold(b, 'kick', 0.42);
      throwSlipper(b, side, 1.9);
      sfx.whoosh();
    }
    while (G.slip.length) yield* hold(b, 'kick', 0.1);
    yield* breathe(b, 0.8);
  },
  *flop(b) {
    yield* jump(b, 2, 2);
    yield* breathe(b, 1.2);
  },

  // ---- the Honey Machine
  // sucks everything in. It turns to follow the swarm, but not very fast
  *hose(b) {
    const p = seek(b);
    b.warn = { kind: 'fan', a: p.a, half: 0.36, far: 560 };
    sfx.aim();
    yield* hold(b, 'warn', 0.7);
    sfx.gale();
    let got = 0;
    yield* hold(b, 'suck', b.rage ? 3 : 2.5, (dt, part) => {
      const q = seek(b),
        off = turnTo(q.a, b.warn.a);
      b.warn.a += Math.max(-0.75, Math.min(0.75, off * 3)) * dt * (b.rage > 1 ? 1.35 : 1);
      if (isDash() || part < 0.08 || Math.abs(off) > b.warn.half + 0.1) return;
      const pull = (b.rage ? 196 : 176) * Math.min(1, 1.5 - q.d / 700);
      G.x -= q.dx * pull * dt;
      G.y -= q.dy * pull * dt;
      got -= dt;
      if (q.d < 118 + G.rad * 0.3 && got <= 0) {
        got = 0.42;
        sfx.lick();
        lose(bossBite(0.8), G.x, G.y);
      }
    });
    yield* breathe(b, 1.35);
  },
  *claw(b, n = 2) {
    for (let i = 0; i < n; i++) {
      sfx.aim();
      drop(G.x + G.vx * 0.2 * (b.rage || 0), G.y + G.vy * 0.2 * (b.rage || 0), i ? 0.66 : 0.86, 'claw');
      yield* hold(b, 'grab', i ? 0.6 : 0.8);
    }
    yield* hold(b, 'grab', 0.3);
    yield* breathe(b, 1.2);
  },
  *claws(b) {
    yield* ATTACKS.claw(b, b.rage > 1 ? 5 : 4);
  },
  // the headlights go round. Dash through them, or keep in front of them
  *lights(b) {
    const way = Math.random() < 0.5 ? 1 : -1,
      from = seek(b).a + way * 1.1,
      n = b.rage > 1 ? 3 : 2;
    for (let i = 0; i < n; i++) beam(b, from + (i * ROUND) / n, way * 4.1, { time: 3.3, wait: 0.9 });
    yield* hold(b, 'lights', 4.25);
    yield* breathe(b, 1.3);
  },
  // out of the chimneys
  *bombs(b) {
    sfx.rumble();
    const n = 5 + (b.rage || 0) * 2;
    for (let i = 0; i < n; i++) {
      const a = rnd(ROUND),
        r = i ? rnd(230, 70) : 0;
      drop(G.x + Math.cos(a) * r, G.y + Math.sin(a) * r, 1.05 + i * 0.13, 'bomb');
    }
    yield* hold(b, 'lights', 1.0);
    yield* breathe(b, 1.2);
  },
});

Object.assign(FINALES, {
  keeper: {
    get name() {
      return G.boss?.rage > 1 ? 'LIGHTS OUT' : 'TRAMPLE';
    },
    *go(b, n) {
      if (n === 1) {
        // everything he has got, in boots
        yield* stamp(b, 4, { find: 0.62, rings: 1, wait: 0.27 });
        yield* stamp(b, 2, { find: 0.7, rings: 2, wait: 0.27 });
        yield* hold(b, 'step', 0.5, (_, part) => {
          for (const f of bootsOf(b)) f.up = part;
          b.up = part;
        });
        b.part = 'hands';
        b.up = 0;
        [b.x, b.y] = onMap(WW / 2, WH * 0.42);
        sfx.land();
        return;
      }
      // smoke over the whole map, apart from one small light that wanders about
      b.up = 1;
      G.dark = { x: G.x, y: G.y, r: 260, t: 0, T: 8.5, a: rnd(6), late: 0 };
      let next = 1.6;
      yield* hold(b, 'gone', 8.5, (dt) => {
        b.up = 1;
        next -= dt;
        if (next > 0) return;
        next = 1.25;
        const a = rnd(6.28);
        drop(G.dark.x + Math.cos(a) * 46, G.dark.y + Math.sin(a) * 46, 0.95, 'palm');
        G.fall.at(-1).side = Math.random() < 0.5 ? 1 : -1;
        sfx.aim();
      });
      G.dark = null;
      b.part = 'veil';
      b.kneel = 0;
      [b.x, b.y] = [WW / 2, veilTop(b)];
      sfx.land();
      G.shake = 0.4;
      yield* hold(b, 'kneel', 0.6, (dt, part) => {
        b.kneel = part;
        sway(b, dt);
      });
      b.kneel = 1;
    },
  },
  // eggs, beans, sausages and toast
  keith: {
    name: 'FULL BREAKFAST',
    *go(b, n) {
      for (let i = 0; i < 2 + n; i++) {
        const eggs = 5 + n * 2;
        for (let k = 0; k < eggs; k++) {
          const a = rnd(ROUND),
            r = k ? rnd(270, 60) : 0;
          drop(G.x + Math.cos(a) * r, G.y + Math.sin(a) * r, 1.05 + k * 0.11, 'egg');
          G.fall.at(-1).quiet = k % 2;
        }
        yield* hold(b, 'toss', 0.7);
        const a = rnd(3.14);
        for (const k of [-1, 0, 1])
          lane(G.x - Math.sin(a) * k * 132, G.y + Math.cos(a) * k * 132, a, {
            half: 26,
            wait: 0.95,
            bite: 1.4,
            look: 'sausage',
          });
        yield* hold(b, 'call', 1.0);
        closeIn({ kind: 'bean', n: 16 + n * 2, gap: 5, far: 260, v: 150, wait: 0.7 });
        yield* hold(b, 'call', 1.15);
      }
      plate(b, 1.4, 2.6);
      yield* hold(b, 'toss', 1.5);
    },
  },
  // the hose pulls from everywhere, and the lights go round and round
  machine: {
    name: 'HARVEST TIME',
    *go(b, n) {
      const way = Math.random() < 0.5 ? 1 : -1,
        time = 6 + n;
      const x = b.x,
        y = b.y;
      yield* hold(b, 'lights', 0.5, (_, part) => {
        b.x = x + (WW / 2 - x) * part;
        b.y = y + (Math.max(bossTop(b), WH * 0.5) - y) * part;
      });
      sfx.gale();
      for (let i = 0; i < 1 + n; i++)
        beam(b, seek(b).a + way * 1.3 + (i * ROUND) / (1 + n), way * (5.4 + n), {
          time,
          wait: 1,
          half: 16,
          bite: 0.8,
        });
      let next = 1.4,
        got = 0;
      b.warn = { kind: 'ring', far: 128 };
      yield* hold(b, 'suck', time + 0.9, (dt) => {
        const q = seek(b);
        if (!isDash()) {
          const pull = 78 + n * 16;
          G.x -= q.dx * pull * dt;
          G.y -= q.dy * pull * dt;
        }
        got -= dt;
        if (!isDash() && q.d < 120 && got <= 0) {
          got = 0.5;
          lose(bossBite(0.6), G.x, G.y);
        }
        next -= dt;
        if (next > 0) return;
        next = 1.9 - n * 0.2;
        drop(G.x, G.y, 0.9, 'claw');
        sfx.aim();
      });
    },
  },
});

// ==== Everything they leave lying about ====
// The lists are empty in every other fight, so this costs nothing there
const giantStuff = () => ({
  cracks: [],
  smoke: [],
  beams: [],
  slip: [],
  jars: [], // jars with some of the player's own bees in them
  jar: null, // the one the swarm is in
  slab: null, // toast
  dark: null, // the only light there is
  sleepy: 0,
});
const clearGiants = () => Object.assign(G, giantStuff());
// What happens where something of theirs lands: r is how wide it hits, and bite how hard
const LANDS = {
  palm: {
    r: 70,
    bite: 1.7,
    sound: 'boss',
    col: '#d8c8a0',
    done: (f) => (crackAt(f.x, f.y, 0.9), ripple(f.x, f.y)),
  },
  claw: { r: 48, bite: 1.6, sound: 'clank', col: '#ffd27a', done: (f) => crackAt(f.x, f.y, 0.6) },
  bomb: { r: 42, bite: 1.1, sound: 'smash', col: '#ff9a4a' },
  egg: { r: 38, bite: 1, sound: 'splat', col: '#ffffff', done: (f) => spill(f.x, f.y, 'egg') },
};
// Honey, or egg, that nobody gets through quickly
function spill(x, y, what) {
  if (G.ice.length < 16) G.ice.push({ x, y, age: 0, a: rnd(6), honey: true, what });
}
function giantStep(dt, rad) {
  for (const c of G.cracks) c.age += dt;
  G.cracks = G.cracks.filter((c) => c.age < 7);
  // ---- the jar
  const j = G.jar;
  if (j) {
    const x = G.x - j.x,
      y = G.y - j.y,
      d = Math.hypot(x, y) || 1,
      wall = JAR - 14;
    if (d > wall) {
      G.x = j.x + (x / d) * wall;
      G.y = j.y + (y / d) * wall;
      if (isDash()) {
        j.left--;
        G.dash = 0;
        j.shake = 0.3;
        burst(G.x, G.y, 1.6, '#dff4ff');
        j.left ? sfx.clank() : sfx.smash();
        G.cd = Math.min(G.cd, 0.55); // it would take for ever otherwise
        if (!j.left) {
          G.jar = null;
          G.boss.free = 1;
          G.shake = 0.35;
          burst(j.x, j.y, 3.4, '#ffffff');
          say(j.x, j.y - 40, 'Smashed it!', '#e6f6ff');
          earn('jar');
        }
      }
    }
    if (G.jar) {
      j.shake = Math.max(0, (j.shake || 0) - dt);
      if ((j.t -= dt) <= 0) {
        G.jar = null;
        sfx.clank();
        say(j.x, j.y - 50, 'Lid on!', '#ff8a7a');
        lose(bossBite(3), G.x, G.y);
      }
    }
  }
  // ---- jars with bees in them
  G.jars = G.jars.filter((q) => {
    const d = Math.hypot(q.x - G.x, q.y - G.y);
    if (isDash() && d < rad + 52) {
      burst(q.x, q.y, 2.6, '#dff4ff');
      sfx.smash();
      R.bees += q.n;
      G.lost = Math.max(0, G.lost - q.n);
      sfx.hatch();
      say(q.x, q.y - 26, `+${fmt(q.n)} bees back!`, '#ffffff');
      return false;
    }
    return (q.t -= dt) > 0;
  });
  // ---- smoke
  let deep = false;
  G.smoke = G.smoke.filter((q) => {
    q.age += dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= 1 - 1.5 * dt;
    q.vy *= 1 - 1.5 * dt;
    q.r = Math.min(58, q.r + dt * 34);
    const d = Math.hypot(q.x - G.x, q.y - G.y);
    if (d < q.r * 0.8 + rad * 0.3) {
      if (isDash()) return false;
      if (q.age > 0.25) deep = true;
    }
    return q.age < 5.5;
  });
  const k = G.dark;
  if (k) {
    k.t += dt;
    k.a += dt * (0.8 + 0.3 * Math.sin(k.t));
    const v = 78 + k.t * 5;
    k.x += Math.cos(k.a) * v * dt;
    k.y += Math.sin(k.a * 1.3) * v * dt;
    k.x += (WW / 2 - k.x) * dt * 0.35;
    k.y += (WH * 0.56 - k.y) * dt * 0.35;
    k.r = Math.max(112, 260 - k.t * 90);
    if (k.t > 1.2 && !isDash() && Math.hypot(k.x - G.x, k.y - G.y) > k.r + rad * 0.2) deep = true;
  }
  if (deep) {
    G.cold = true;
    if ((G.sleepy += dt) > 0.6) {
      G.sleepy = 0;
      say(G.x, G.y - 34, 'Zzz', '#c8d8e8');
      lose(bossBite(0.42), G.x, G.y);
    }
  } else G.sleepy = Math.max(0, G.sleepy - dt * 2);
  // ---- beams
  G.beams = G.beams.filter((l) => {
    l.t += dt;
    l.cd -= dt;
    if (l.t < 0) return true;
    const a = l.a + l.turn * (l.t / l.T),
      x = G.x - l.b.x - l.dx,
      y = G.y - l.b.y - l.dy,
      along = x * Math.cos(a) + y * Math.sin(a),
      off = Math.abs(x * Math.sin(a) - y * Math.cos(a));
    if (along > 46 && off < l.half + rad * 0.3 && l.cd <= 0 && !isDash()) {
      l.cd = 0.75;
      sfx.zap();
      lose(bossBite(l.bite), G.x, G.y);
    }
    return l.t < l.T;
  });
  // ---- slippers
  G.slip = G.slip.filter((s) => {
    s.t += dt;
    s.spin += dt * 15;
    const p = s.t / s.T;
    if (p >= 1) return false;
    // out and back along a loop, which ends wherever he is now
    const out = Math.sin(p * Math.PI) * s.far,
      wide = Math.sin(p * ROUND) * s.far * 0.52 * s.side,
      cx = s.ox + (G.boss.x - s.ox) * p,
      cy = s.oy + (G.boss.y - s.oy) * p;
    s.x = cx + Math.cos(s.a) * out - Math.sin(s.a) * wide;
    s.y = cy + Math.sin(s.a) * out + Math.cos(s.a) * wide;
    s.cd = (s.cd || 0) - dt;
    if (
      p > 0.06 &&
      p < 0.96 &&
      s.cd <= 0 &&
      !isDash() &&
      Math.hypot(s.x - G.x, s.y - G.y) < 26 + rad * 0.55
    ) {
      s.cd = 0.8;
      sfx.hit();
      lose(bossBite(1.3), G.x, G.y);
    }
    return true;
  });
  // ---- toast
  const s = G.slab;
  if (s) {
    const before = s.t;
    s.t -= dt;
    if (before > 0 && s.t <= 0) {
      G.shake = 0.4;
      sfx.slam();
      rumble(0.8, 160);
      for (let i = 0; i < 5; i++) burst(s.x + rnd(s.w), s.y + rnd(s.h), 2, '#f2cd86');
      const m = rad * 0.25;
      if (!isDash() && G.x > s.x - m && G.x < s.x + s.w + m && G.y > s.y - m && G.y < s.y + s.h + m)
        lose(bossBite(s.bite), G.x, G.y);
      for (let i = 0; i < 3; i++) spill(s.x + rnd(s.w - 40, 40), s.y + rnd(s.h - 40, 40));
    }
    if (s.t < -0.9) G.slab = null;
  }
}
// A knife full of honey has been past. Called when a lane strikes
function buttered(l) {
  for (const k of [-210, -105, 0, 105, 210]) {
    const x = l.x + Math.cos(l.a) * k,
      y = l.y + Math.sin(l.a) * k;
    if (x > 30 && x < WW - 30 && y > skyline() + 20 && y < WH - 20) spill(x, y);
  }
}
