// The attacks that only one boss has. See bosses.js for how an attack is written, and for the ones they share.

Object.assign(ATTACKS, {
  // ==== The giant hornet ====
  // three charges with hardly a pause between them
  *frenzy(b) {
    yield* ATTACKS.charge(b, 3, 0.66, 700);
  },
  // spits fans of stingers
  *stings(b) {
    for (let k = 0; k < 3; k++) {
      sfx.aim();
      yield* hold(b, 'glow', k ? 0.34 : 0.6);
      const { a } = seek(b);
      for (let i = -2; i <= 2; i++) shot(b, a + i * 0.27, 235);
      sfx.rush();
    }
    yield* breathe(b, 1);
  },

  // ==== The Weaver ====
  // a ring of webs with one way out, and then she jumps into the middle of it
  *net(b) {
    const gap = Math.floor(rnd(7)),
      a = rnd(6);
    G.webs = G.webs.slice(-3);
    for (let i = 0; i < 7; i++) {
      if (i === gap) continue;
      const [x, y] = onMap(G.x + Math.cos(a + i * 0.9) * 135, G.y + Math.sin(a + i * 0.9) * 135);
      G.webs.push({ x, y, age: 0, a: rnd(6) });
    }
    sfx.whistle();
    yield* hold(b, 'glow', 0.5);
    yield* ATTACKS.leap(b, 1, b.rage ? 1 : 0);
  },
  *family(b) {
    say(
      b.x,
      b.y - 60,
      oneOf(['Come and meet the grand arachnids!', 'Children! Supper!'], b.kin || 0),
      '#e3c8ff',
    );
    b.kin = 1;
    yield* hold(b, 'call', 0.8);
    for (let i = 0; i < (b.rage ? 4 : 3) && G.ws.length < 7; i++) {
      const a = i * 1.7 + rnd(0.6);
      wasp(b.x + Math.cos(a) * 60, b.y + Math.sin(a) * 50, 'spider');
      G.ws.at(-1).born = 0.5;
    }
    yield* breathe(b, 0.7);
  },

  // ==== Snip, the mantis ====
  *slash(b, n = 1) {
    b.fade = true;
    yield* close(b, 150, 190);
    b.fade = false;
    for (let i = 0; i < n; i++) yield* cut(b, { far: 208, half: 0.64, time: i ? 0.5 : 0.78, bite: 1.7 });
    yield* breathe(b, 1.2);
  },
  *slashes(b) {
    yield* ATTACKS.slash(b, 3);
  },
  // gone from here, and suddenly behind you
  *shadow(b) {
    for (let i = 0; i < 2; i++) {
      b.fade = true;
      yield* hold(b, 'fade', 0.42);
      burst(b.x, b.y, 1.6, '#a5e06a');
      const { a } = seek(b);
      [b.x, b.y] = onMap(G.x + Math.cos(a) * 135, G.y + Math.sin(a) * 135);
      b.show = 0;
      b.fade = false;
      burst(b.x, b.y, 1.6, '#a5e06a');
      yield* cut(b, { far: 215, half: 0.72, time: 0.72, bite: 1.8 });
    }
    yield* breathe(b, 1.2);
  },
  // two arms of spinning leaves
  *leaves(b) {
    const from = seek(b).a,
      turn = Math.random() < 0.5 ? 1 : -1;
    let next = 0,
      n = 0;
    sfx.aim();
    yield* hold(b, 'glow', 0.5);
    yield* hold(b, 'spin', b.rage ? 1.9 : 1.3, (dt) => {
      if ((next -= dt) > 0) return;
      next = 0.13;
      for (const k of [0, Math.PI]) shot(b, from + k + n * 0.5 * turn, 190, 'leaf');
      if (n++ % 2) sfx.shard();
    });
    yield* breathe(b, 1);
  },

  // ==== Sarge, the wasp captain ====
  // a row of cadets from one side of the map to the other, with a gap somewhere in it
  *parade(b, n = 1) {
    for (let i = 0; i < n; i++) {
      row();
      sfx.whistle();
      yield* hold(b, 'call', i < n - 1 ? 1.15 : 1.35);
    }
    b.side = -(b.side || 1);
    yield* breathe(b, 0.6);
  },
  *parades(b) {
    yield* ATTACKS.parade(b, 3);
  },
  // stingers from the sky, in a line that runs right through the swarm
  *airstrike(b) {
    const a = rnd(3.14),
      n = b.rage ? 9 : 7,
      [x, y] = [G.x, G.y];
    say(b.x, b.y - 58, 'Fire!', '#ffd27a');
    sfx.whistle();
    for (const side of b.rage ? [0, 1.571] : [0])
      for (let i = 0; i < n; i++) {
        const k = (i - (n - 1) / 2) * 72;
        drop(x + Math.cos(a + side) * k, y + Math.sin(a + side) * k, 1 + i * 0.09 + side * 0.3, 'sting');
      }
    yield* hold(b, 'call', 1.3);
    yield* breathe(b, 0.8);
  },

  // ==== Vespera, the Hornet Queen ====
  // rings of stingers in the shape of her crown
  *crown(b) {
    const a = rnd(6.28);
    for (let k = 0; k < (b.rage ? 3 : 2); k++) {
      sfx.aim();
      yield* hold(b, 'glow', k ? 0.42 : 0.6);
      for (let i = 0; i < 10; i++) shot(b, a + k * 0.31 + i * 0.628, 190);
      sfx.rush();
    }
    yield* breathe(b, 0.9);
  },
  // three arms of stingers that turn as they fly out
  *spiral(b) {
    const from = rnd(6.28),
      turn = Math.random() < 0.5 ? 1 : -1;
    let next = 0,
      n = 0;
    sfx.aim();
    yield* hold(b, 'glow', 0.7);
    yield* hold(b, 'spin', 2.3, (dt) => {
      if ((next -= dt) > 0) return;
      next = 0.15;
      for (const k of [0, 2.094, 4.189]) shot(b, from + k + n * 0.23 * turn, 175);
      if (n++ % 3 === 0) sfx.shard();
    });
    yield* breathe(b, 1.2);
  },

  // ==== Rime, the Frost Moth ====
  *icicles(b, n = 6) {
    scatter(n, 'ice');
    sfx.aim();
    yield* hold(b, 'cast', 1.3);
    b.side = -(b.side || 1);
    yield* breathe(b, 0.55);
  },
  *blizzard(b) {
    yield* ATTACKS.icicles(b, 11);
  },
  // an icy wind that pushes the swarm away and is full of shards. It can always be flown against
  *gale(b) {
    let next = 0.35;
    sfx.gale();
    yield* hold(b, 'gust', 2, (dt) => {
      const p = seek(b);
      if (G.dash <= 0) {
        G.x += p.dx * 100 * dt;
        G.y += p.dy * 100 * dt;
      }
      if ((next -= dt) > 0) return;
      next = b.rage ? 0.4 : 0.52;
      const n = b.rage ? 2 : 1;
      for (let i = -n; i <= n; i++) shot(b, p.a + i * 0.34 + rnd(0.08, -0.08), 215, 'ice');
      sfx.shard();
    });
    b.side = -(b.side || 1);
    yield* breathe(b, 0.8);
  },

  // ==== Gulp, the old toad ====
  // a tongue as long as half the map. Bees it catches are dragged back towards him
  *lick(b, n = 1) {
    for (let i = 0; i < n; i++) {
      const shape = { kind: 'line', a: seek(b).a, half: 25, far: 450 };
      yield* warn(b, shape, i ? 0.5 : 0.68);
      let got = false;
      sfx.lick();
      yield* hold(b, 'lick', LICK, (dt, part) => {
        if (!got && part > 0.22 && part < 0.75 && within(b, shape)) {
          got = true;
          lose(bossBite(1.5), G.x, G.y);
        }
        const p = seek(b);
        if (!got || p.d < 90) return;
        G.x -= p.dx * 400 * dt;
        G.y -= p.dy * 400 * dt;
      });
    }
    yield* breathe(b, 1);
  },
  *licks(b) {
    yield* ATTACKS.lick(b, 3);
  },
  *hop(b) {
    yield* ATTACKS.leap(b, 1, 1);
  },
  *hops(b) {
    yield* ATTACKS.leap(b, 2, 2);
  },
  // breathes in for a long time. Fly away as hard as you can, because then his mouth shuts
  *inhale(b) {
    say(b.x, b.y - 66, 'Aaaaah...', '#d8f29a');
    sfx.gale();
    b.warn = { kind: 'ring', far: 125 };
    yield* hold(b, 'inhale', 2.1, (dt, part) => {
      const p = seek(b);
      if (G.dash > 0 || part < 0.12) return;
      const pull = (b.rage ? 175 : 150) * Math.min(1, 1.35 - p.d / 900);
      G.x -= p.dx * pull * dt;
      G.y -= p.dy * pull * dt;
    });
    const shut = within(b, b.warn);
    sfx.lick();
    G.shake = 0.2;
    if (shut) {
      lose(bossBite(2.6), G.x, G.y);
      say(b.x, b.y - 66, 'GULP!', '#d8f29a');
    }
    yield* breathe(b, 1.35);
  },

  // ==== Barnaby, the Snowball King ====
  // the snowball bounces off the edges. When he is angry, pieces fly off with every bounce
  *roll(b) {
    if (!b.ball) yield* pack(b);
    const p = seek(b);
    b.vx = p.dx;
    b.vy = p.dy;
    sfx.aim();
    yield* hold(b, 'aim', 0.88);
    sfx.rush();
    const v = b.rage ? 570 : 490,
      bounce = (k) => {
        b[k] *= -1;
        G.shake = 0.18;
        sfx.smash();
        burst(b.x, b.y, 1.6, '#ffffff');
        if (b.rage) shards(b, 4);
      };
    yield* hold(b, 'roll', b.rage ? 3 : 2.5, (dt) => {
      if (!b.ball) return (b.t = 0);
      b.x += b.vx * v * dt;
      b.y += b.vy * v * dt;
      b.step = (b.step || 0) + dt * 7;
      if ((b.x < 62 && b.vx < 0) || (b.x > WW - 62 && b.vx > 0)) bounce('vx');
      if ((b.y < 112 && b.vy < 0) || (b.y > WH - 62 && b.vy > 0)) bounce('vy');
    });
    if (b.ball) return yield* breathe(b, 0.9);
    yield* dizzy(b);
  },
  // rows of snowballs come down the hill, each with a gap
  *avalanche(b) {
    say(b.x, b.y - 70, 'AVALANCHE!', '#e6f6ff');
    sfx.growl();
    const n = Math.max(4, Math.round(WW / 105));
    for (let r = 0; r < (b.rage ? 4 : 3); r++) {
      const gap = Math.floor(rnd(n - 1)),
        y = 150 + ((WH - 210) * (r + 0.5)) / (b.rage ? 4 : 3);
      for (let i = 0; i < n; i++)
        if (i !== gap && i !== gap + 1) drop(((i + 0.5) / n) * WW, y + (i % 2) * 24, 1.05 + r * 0.42, 'ball');
    }
    yield* hold(b, 'call', 1.7);
    yield* breathe(b, 0.8);
  },

  // ==== Grumble, the honey bear ====
  *swipe(b, n = 1) {
    yield* close(b, 170, 175);
    for (let i = 0; i < n; i++) yield* cut(b, { far: 240, half: 0.82, time: i ? 0.55 : 0.88, bite: 1.8 });
    yield* breathe(b, 1.15);
  },
  *swipes(b) {
    yield* ATTACKS.swipe(b, 3);
  },
  // pots of honey that leave sticky puddles
  *pots(b) {
    scatter(b.rage ? 7 : 4, 'pot', { from: 100, far: 230, gap: 0.12 });
    sfx.growl();
    yield* hold(b, 'toss', 1.3);
    yield* breathe(b, 0.6);
  },
  // so loud that it pushes the swarm away and shakes the ground
  *roar(b) {
    sfx.growl();
    yield* hold(b, 'toss', 0.75);
    say(b.x, b.y - 74, 'RAAAAWR!', '#ffd27a');
    G.shake = 0.5;
    rumble(1, 350);
    for (let k = 0; k < 4; k++) ripple(b.x, b.y, k * 0.4, 250);
    yield* hold(b, 'roar', 1.2, (dt) => {
      const p = seek(b);
      if (G.dash > 0) return;
      G.x += p.dx * 120 * dt;
      G.y += p.dy * 120 * dt;
    });
    yield* breathe(b, 1.2);
  },
});

// ==== Helpers for the ones above ====
const LICK = 0.44; // seconds for the tongue to go out and back
// A red fan, then a slash through it
function* cut(b, { far, half, time, bite }) {
  const shape = { kind: 'fan', a: seek(b).a, half, far };
  if (yield* warn(b, shape, time)) lose(bossBite(bite), G.x, G.y);
  b.cut = shape;
  sfx.slash();
  yield* hold(b, 'cut', 0.26);
}
// The Weaver drops webs all the time, not only when she attacks
function spin(b, dt) {
  if ((b.web = (b.web ?? 0.5) - dt) > 0 || G.webs.length > 6) return;
  b.web = 1.2;
  const [x, y] = onMap(G.x + rnd(130, -130), G.y + rnd(130, -130));
  G.webs.push({ x, y, age: 0, a: rnd(6) });
}
function row() {
  const across = Math.random() < 0.5,
    long = across ? WH - 130 : WW - 40,
    n = Math.max(4, Math.floor(long / 88)),
    gap = Math.floor(rnd(n - 1)),
    side = Math.random() < 0.5 ? -1 : 1;
  for (let i = 0; i < n; i++) {
    if (i === gap || i === gap + 1) continue;
    const at = (across ? 110 : 20) + ((i + 0.5) / n) * long;
    G.march.push(
      across
        ? { x: side < 0 ? 16 : WW - 16, y: at, vx: -side * 285, vy: 0, wait: 0.9 }
        : { x: at, y: side < 0 ? 84 : WH - 16, vx: 0, vy: -side * 285, wait: 0.9 },
    );
  }
}
function shards(b, n) {
  const a = rnd(6.28);
  for (let i = 0; i < n; i++) shot(b, a + (i / n) * 6.283, 195, 'ice');
}
// Barnaby's snowball takes three dashes to break. While he has it, very little gets through to him
const BALL = 3;
function* pack(b) {
  yield* hold(b, 'pack', 1);
  b.ball = BALL;
}
function* dizzy(b) {
  yield* hold(b, 'dizzy', 3.1);
  yield* pack(b);
}
// Called when a dash hits a boss. Returns how much of the damage counts
function guard(b) {
  if (b.kind !== 'king' || !b.ball) return 1;
  sfx.smash();
  burst(b.x, b.y, 2, '#ffffff');
  if (--b.ball) return 0.3;
  say(b.x, b.y - 62, 'His snowball broke!', '#e6f6ff');
  shards(b, 8);
  // whatever he was doing, now he has to sit down
  b.act = dizzy(b);
  b.act.next();
  return 0.3;
}
