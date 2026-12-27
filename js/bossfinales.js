// The finales. Every boss has one enormous attack of its own, which it shows at two thirds and at one third of its
// health. While it lasts hardly anything gets through to the boss, and afterwards it is worn out and hits count for more.
//
// n is 1 the first time and 2 from then on. See bosses.js for how an attack is written.

// Red stripes right across the map. Each one fills up, and then something comes down it at full speed.
// look: boss, blade, thread or claw. web: leaves webs behind
const lane = (x, y, a, { half = 30, wait = 0.8, bite = 1.4, look = 'blade', web = 0 } = {}) =>
  G.lanes.push({ x, y, a, half, t: wait, T: wait, bite, look, web });
function lanesStrike(dt, rad) {
  G.lanes = G.lanes.filter((l) => {
    const before = l.t;
    l.t -= dt;
    if (before > 0 && l.t <= 0) {
      l.look === 'boss' || l.look === 'boot' ? sfx.flyby() : sfx.slash();
      if (l.look === 'butter') buttered(l);
      G.shake = Math.max(G.shake, 0.16);
      const off = Math.abs((G.x - l.x) * Math.sin(l.a) - (G.y - l.y) * Math.cos(l.a));
      if (G.dash <= 0 && off < l.half + rad * 0.35) lose(bossBite(l.bite), G.x, G.y);
      if (l.web)
        for (const k of [-l.web, l.web]) {
          const [x, y] = onMap(l.x + Math.cos(l.a) * k, l.y + Math.sin(l.a) * k);
          if (G.webs.length < 12) G.webs.push({ x, y, age: 0, a: rnd(6) });
        }
    }
    return l.t > -FLASH;
  });
  if (G.call && (G.call.t += dt) > 1.7) G.call = null;
}
const FLASH = 0.28; // seconds a stripe stays to be seen after it has struck
// A ring of shots that closes in on the swarm from all sides, with one way out
function closeIn({ n = 18, gap = 4, far = 300, v = 165, wait = 0.75, kind } = {}) {
  const from = Math.floor(rnd(n)),
    [x, y] = [G.x, G.y];
  for (let i = 0; i < n - gap; i++) {
    const a = ((from + i) / n) * 6.283,
      X = x + Math.cos(a) * far,
      Y = y + Math.sin(a) * far;
    if (X < 0 || X > WW || Y < 60 || Y > WH) continue;
    G.sh.push({
      x: X,
      y: Y,
      a: a + Math.PI,
      vx: -Math.cos(a) * v,
      vy: -Math.sin(a) * v,
      kind,
      wait,
      left: (far * 1.25) / v,
    });
  }
}
// A lot of things that fall at once only make the noise of one
const pour = (x, y, t, kind, quiet) => {
  drop(x, y, t, kind);
  G.fall.at(-1).quiet = quiet;
};
// Out of sight, where nothing can reach it
const vanish = (b, time) => hold(b, 'away', time, () => (b.up = 1));

const FINALES = {
  // back and forth over the map, faster than anybody can see
  hornet: {
    name: 'STORM FLIGHT',
    *go(b, n) {
      yield* hold(b, 'rise', 0.4, (_, part) => (b.up = part));
      const times = 3 + n * 2;
      for (let i = 0; i < times; i++) {
        const p = 0.2 * n;
        lane(G.x + G.vx * p, G.y + G.vy * p, (i % 2) * 1.571 + rnd(0.4, -0.4), {
          half: 34,
          wait: 0.85,
          bite: 1.6,
          look: 'boss',
        });
        yield* vanish(b, i < times - 1 ? 0.62 - n * 0.08 : 0.95);
      }
      yield* plunge(b);
    },
  },
  // threads that cross right where the swarm is, webs where they were tied, and then she comes down herself
  weaver: {
    name: 'WEB OF DOOM',
    *go(b, n) {
      G.webs = G.webs.slice(-2);
      for (let k = 0; k < 1 + n; k++) {
        const a = rnd(3.14);
        for (let i = 0; i < 3 + n; i++)
          lane(G.x, G.y, a + (i / (3 + n)) * 3.142, {
            half: 15,
            wait: 1.05,
            bite: 1.2,
            look: 'thread',
            web: i % 2 ? 0 : 150,
          });
        yield* hold(b, 'glow', 1.05);
        if (G.ws.length < 6) {
          wasp(b.x + 50, b.y + 30, 'spider');
          G.ws.at(-1).born = 0.5;
        }
        yield* hold(b, 'call', 0.45);
      }
      yield* jump(b, 1 + n, 1);
    },
  },
  // nobody sees him, only where he is about to cut
  mantis: {
    name: 'A THOUSAND CUTS',
    *go(b, n) {
      burst(b.x, b.y, 2.4, '#a5e06a');
      const from = rnd(3.14),
        times = 5 + n * 3;
      for (let i = 0; i < times; i++) {
        const p = 0.25 * n;
        lane(G.x + G.vx * p, G.y + G.vy * p, from + i * 1.1, { half: 24, wait: 0.8, bite: 1.3 });
        yield* vanish(b, i < times - 1 ? 0.46 - n * 0.06 : 0.9);
      }
      const { a } = seek(b);
      [b.x, b.y] = onMap(G.x + Math.cos(a) * 140, G.y + Math.sin(a) * 140);
      b.up = 0;
      b.show = 0;
      burst(b.x, b.y, 2, '#a5e06a');
      yield* cut(b, { far: 255, half: 1.15, time: 0.9, bite: 2.2 });
    },
  },
  // cadets from every side, and stingers from the sky in between
  sarge: {
    name: 'EVERYBODY, NOW!',
    *go(b, n) {
      for (let i = 0; i < 3 + n * 2; i++) {
        row(i % 2 === 0, i % 4 < 2 ? 1 : -1);
        sfx.whistle();
        yield* hold(b, 'call', 1.1 - n * 0.12);
        if (i % 2) scatter(3 + n, 'sting', { from: 80, far: 190, wait: 0.95, gap: 0.08 });
      }
      yield* hold(b, 'call', 1.2);
    },
  },
  // crown after crown closes around the swarm, while she fires from the middle
  queen: {
    name: 'ROYAL DECREE',
    *go(b, n) {
      for (let i = 0; i < 3 + n; i++) {
        closeIn({ n: 20, gap: 6 - n, far: 290, v: 160 + n * 12 });
        sfx.aim();
        const { a } = seek(b);
        let next = 0.5;
        yield* hold(b, 'spin', 1.75 - n * 0.15, (dt, part) => {
          if ((next -= dt) > 0) return;
          next = 0.3;
          for (const k of [-1, 1]) shot(b, a + k * (0.5 + part * 1.4), 185);
          sfx.shard();
        });
      }
      yield* hold(b, 'glow', 0.7);
      for (let i = 0; i < 16; i++) shot(b, i * 0.3927, 210);
      sfx.rush();
    },
  },
  // ice on every other square, then on the ones in between
  rime: {
    name: 'WHITEOUT',
    *go(b, n) {
      const c = 114,
        w = Math.ceil(WW / c),
        top = skyline(),
        h = Math.ceil((WH - top + 20) / c);
      for (let k = 0; k < 3 + n * 2; k++) {
        let first = true;
        for (let i = 0; i < w; i++)
          for (let j = 0; j < h; j++) {
            if ((i + j + k) % 2) continue;
            pour(((i + 0.5) / w) * WW, top + ((j + 0.4) / h) * (WH - top - 20), 1.15, 'ice', !first);
            first = false;
          }
        sfx.aim();
        yield* hold(b, 'cast', 1.08 - n * 0.12);
      }
      yield* hold(b, 'gust', 0.9);
    },
  },
  // he breathes in half the meadow. And then it has to come out again
  toad: {
    name: 'ALL YOU CAN EAT',
    *go(b, n) {
      sfx.gale();
      b.warn = { kind: 'ring', far: 135 };
      let next = 0.3;
      yield* hold(b, 'inhale', 2.8 + n * 0.5, (dt, part) => {
        const p = seek(b);
        if (G.dash <= 0 && part > 0.08) {
          const pull = (120 + n * 14) * Math.min(1, 1.35 - p.d / 900);
          G.x -= p.dx * pull * dt;
          G.y -= p.dy * pull * dt;
        }
        if ((next -= dt) > 0) return;
        next = 0.42 - n * 0.08;
        // leaves from the edge of the map, straight into his mouth
        const a = rnd(6.28),
          [x, y] = [Math.cos(a), Math.sin(a)],
          far = Math.min((x > 0 ? WW - b.x : b.x) / Math.abs(x), (y > 0 ? WH - b.y : b.y - 60) / Math.abs(y));
        G.sh.push({
          x: b.x + x * far,
          y: b.y + y * far,
          a: a + Math.PI,
          vx: -x * 240,
          vy: -y * 240,
          kind: 'leaf',
          into: 1,
        });
      });
      if (within(b, b.warn)) {
        lose(bossBite(2.6), G.x, G.y);
        say(b.x, b.y - 66, 'GULP!', '#d8f29a');
      }
      yield* hold(b, 'idle', 0.55);
      say(b.x, b.y - 74, 'BUUUURP!', '#d8f29a');
      sfx.burp();
      G.shake = 0.4;
      for (let k = 0; k < 2 + n; k++) {
        const gap = Math.floor(rnd(20));
        for (let i = 0; i < 20; i++) if ((i - gap + 20) % 20 > 2) shot(b, (i / 20) * 6.283, 215, 'leaf');
        yield* hold(b, 'belch', 0.5);
      }
    },
  },
  // the whole hill comes down, from one side to the other. There is a way through, but it moves
  king: {
    name: 'THE ENTIRE HILL',
    *go(b, n) {
      const w = Math.ceil(WW / 108),
        top = skyline(),
        room = WH - top - 40,
        h = Math.max(4, Math.round(room / 108));
      for (let k = 0; k < n; k++) {
        let gap = Math.max(0, Math.min(h - 2, Math.floor(((G.y - top) / room) * h)));
        const left = G.x < WW / 2 !== !!k;
        for (let i = 0; i < w; i++) {
          if (i % 2) gap = Math.max(0, Math.min(h - 2, gap + (Math.random() < 0.5 ? 1 : -1)));
          let first = true;
          for (let j = 0; j < h; j++) {
            if (j === gap || j === gap + 1) continue;
            pour(
              ((left ? i : w - 1 - i) + 0.5) * (WW / w),
              top + ((j + 0.4) / h) * room,
              1.2 + i * 0.27,
              'ball',
              !first,
            );
            first = false;
          }
        }
        yield* hold(b, 'call', 1.3 + w * 0.27);
      }
      yield* jump(b, n, 2);
    },
  },
  // claws, claws, and the ground shaking in between
  bear: {
    name: 'HONEY RAGE',
    *go(b, n) {
      for (let i = 0; i < 3 + n; i++) {
        const a = rnd(3.14),
          p = 0.2 * n;
        for (const k of [-1, 0, 1])
          lane(G.x + G.vx * p - Math.sin(a) * k * 150, G.y + G.vy * p + Math.cos(a) * k * 150, a, {
            half: 24,
            wait: 0.95,
            bite: 1.5,
            look: 'claw',
          });
        yield* hold(b, 'toss', 0.95);
        thud(b, '#ffd27a');
        ripple(b.x, b.y);
        if (n > 1) ripple(b.x, b.y, 0.42);
        if (i % 2) scatter(2 + n, 'pot', { from: 100, far: 200, wait: 0.95 });
        yield* hold(b, 'call', 0.5);
      }
    },
  },
};

// Between two stages: everything stops, it roars, and then comes the finale
function* powerUp(b) {
  for (const bag of ['sh', 'fall', 'waves', 'march', 'lanes']) G[bag] = [];
  clearGiants();
  if (b.boots) {
    // whatever was in the air comes down first
    for (const f of b.boots) f.up = f.away = 0;
    b.lift = null;
    b.stopped = 0;
  }
  b.up = 0;
  b.fade = false;
  b.show = 1;
  b.tired = 0;
  b.ward = 1;
  if (b.kind === 'king') b.ball = BALL;
  say(b.x, b.y - 64, b.rage > 1 ? BOSSES[b.kind].last : BOSSES[b.kind].roar, '#ff8a7a');
  G.shake = 0.45;
  rumble(1, 260);
  sfx.growl();
  // the blast pushes the swarm back, so it never starts right on top of the boss
  yield* hold(b, 'roar', 1.05, (dt, part) => {
    const p = seek(b);
    if (p.d > 250 || G.dash > 0) return;
    G.x += p.dx * 330 * (1 - part) * dt;
    G.y += p.dy * 330 * (1 - part) * dt;
  });
  yield* ATTACKS.finale(b);
}
ATTACKS.finale = function* (b) {
  const { name, go } = FINALES[b.kind];
  b.ward = 1;
  G.call = { text: name, col: INTROS[b.kind].col, t: 0 };
  sfx.thunder();
  yield* hold(b, 'glow', 0.75);
  yield* go(b, b.rage > 1 ? 2 : 1);
  b.up = 0;
  b.ward = 0;
  b.tired = 1;
  if (b.kind === 'king') b.ball = 0;
  say(b.x, b.y - 64, 'Worn out! Get in there!', '#ffe36b');
  sfx.whistle();
  yield* hold(b, 'dizzy', 2.4);
  b.tired = 0;
  if (b.kind === 'king') yield* pack(b);
};
