// The bosses: who they are, how a fight runs, and the attacks they share. The attacks only one of them has are in
// bossmoves.js, and the warnings they draw on the ground are in bossdraw.js.
//
// A boss moves about for a moment, picks an attack from its list, and then needs a breather, which is the best time
// to hit it. Every attack is announced before it can hurt.
//
// A fight has three stages. At two thirds and at one third of its health a boss powers up: nothing can take it any
// lower until it has shown its finale (bossfinales.js), and after that it is worn out for a moment and easy to hurt.
// Each stage is faster than the one before, and in the last one some attacks follow each other without a pause.

// name       at the top of the screen
// next       what the menu calls it the evening before
// hint       shown as the fight starts
// size       on screen, and big: how much wider than a hornet it is to bump into
// tough      health compared with the others, for the ones that are easier or harder to dodge
// idle       seconds between attacks
// roam       how it moves in between
// calm       its attacks, starting with the one it opens with. angry: the ones it uses after its first finale, and
//            wild: after its second, if those are different
// roar       what it says when it gets angry, and last: when it gets really angry
const BOSSES = {
  hornet: {
    name: 'Giant hornet',
    next: 'a giant hornet',
    hint: 'Step out of its path. When it flies up, keep moving.',
    tough: 1.05,
    size: 234,
    idle: 1.35,
    roam: (b, p, dt) => pace(b, p, 82, dt),
    calm: ['charge', 'dive', 'charge', 'call'],
    angry: ['frenzy', 'dive', 'stings'],
    roar: 'BZZZZT!',
    last: "That's it. No more nice hornet.",
  },
  weaver: {
    name: 'The Weaver',
    next: 'the Weaver, a giant spider',
    hint: 'Dash through webs. Get out of the red circle.',
    size: 244,
    idle: 1.5,
    roam: (b, p, dt) => {
      pace(b, p, 56, dt);
      spin(b, dt);
    },
    calm: ['leap', 'net', 'leap', 'family'],
    angry: ['family', 'net', 'leaps'],
    roar: 'No more tea for you!',
    last: 'Nobody leaves this web, dear.',
  },
  mantis: {
    name: 'Snip, the Mantis',
    next: 'Snip, a mantis with very sharp blades',
    hint: 'Watch the grass. Step out of the red fan before he slashes.',
    tough: 1.2,
    size: 285,
    idle: 1.5,
    roam: (b, p, dt) => {
      b.fade = b.t > 0.35; // hard to see until he is nearly ready
      pace(b, p, p.d < 130 ? 0 : 92, dt);
    },
    calm: ['slash', 'leaves', 'slash', 'leap'],
    angry: ['shadow', 'leaves', 'slashes'],
    roar: 'Now you see me...',
    last: 'Snip snip snip snip SNIP!',
  },
  sarge: {
    name: 'Sarge, the Wasp Captain',
    next: 'Sarge, the Wasp Captain',
    hint: 'Fly through the gap in his row of wasps, or dash through them.',
    tough: 1.15,
    size: 222,
    idle: 1.3,
    roam: (b, p, dt) => circle(b, p, 205, 75, dt),
    calm: ['parade', 'charge', 'airstrike'],
    angry: ['parades', 'airstrike', 'charges'],
    roar: 'FULL ATTACK!',
    last: 'This is NOT a drill!',
  },
  queen: {
    name: 'Vespera, the Hornet Queen',
    next: 'Vespera, the Hornet Queen',
    hint: 'Dash through the hornet. Dodge its red path.',
    size: 266,
    idle: 1.1,
    roam: (b, p, dt) => pace(b, p, 88, dt),
    calm: ['charge', 'crown', 'call', 'charges', 'crown'],
    angry: ['spiral', 'charges', 'crown', 'call'],
    roar: 'Enough! Bow to your queen!',
    last: 'Off with ALL their stingers!',
  },
  rime: {
    name: 'Rime, the Frost Moth',
    next: 'Rime, the Frost Moth',
    hint: 'Move out of the circles. Dash through the ice shards.',
    size: 266,
    idle: 1.35,
    roam: (b, p, dt) => circle(b, p, 190, 108, dt),
    calm: ['icicles', 'gale', 'charge'],
    angry: ['blizzard', 'gale', 'charges', 'call'],
    roar: 'Blizzard!',
    last: 'Colder! COLDER!',
  },
  toad: {
    name: 'Gulp, the Old Toad',
    next: 'Gulp, a toad who swallows swarms whole',
    hint: 'Keep out of line with his mouth. Dash through the rings.',
    tough: 0.72,
    size: 320,
    big: 12,
    idle: 0.9,
    roam: () => {}, // far too comfortable to walk
    calm: ['lick', 'hop', 'inhale', 'hop'],
    angry: ['licks', 'hops', 'inhale', 'call'],
    roar: 'Still hungry!',
    last: 'I am having seconds. And thirds.',
  },
  king: {
    name: 'Barnaby, the Snowball King',
    next: 'Barnaby, the Snowball King',
    hint: 'Break his snowball first: three dashes. Then he is all yours.',
    tough: 1.05,
    size: 350,
    big: 22,
    idle: 1.1,
    roam: (b, p, dt) => pace(b, p, (p.d - 230) * 0.8, dt),
    calm: ['roll', 'avalanche', 'roll', 'stomp'],
    angry: ['avalanche', 'roll', 'stomps', 'call'],
    roar: 'You will regret that, peasants!',
    last: 'Nobody laughs at my hat!',
  },
  bear: {
    name: 'Grumble, the Honey Bear',
    next: 'Grumble, the Honey Bear. He has smelled the honey',
    hint: 'Stay out of the red shapes. Dash through the rings.',
    size: 350,
    big: 26,
    idle: 0.95,
    roam: (b, p, dt) => pace(b, p, p.d < 130 ? 0 : 78, dt),
    calm: ['swipe', 'pots', 'stomp', 'charge'],
    angry: ['roar', 'swipes', 'pots', 'stomps', 'charges'],
    roar: 'GRRRUMBLE!',
    last: 'MINE! MINE! MINE!',
  },
};
const bossName = (b) => (BOSSES[b.kind] || BOSSES.hornet).name;
const haste = () => (dare('boss') ? 0.65 : 1);
const TEMPO = [0.9, 0.72, 0.6]; // how long the pauses are in each stage
const bossBite = (k) =>
  Math.max(1, Math.ceil(R.bees * (R.rush ? rush.bite() : onDay(BAL.bite, R.day)) * k * dread('bite')));

// ==== How a fight runs ====
// Where the swarm is from here: dx and dy are one step towards it, d is how far, and a is the angle
function seek(b) {
  const x = G.x - b.x,
    y = G.y - b.y,
    d = Math.hypot(x, y) || 1;
  return { dx: x / d, dy: y / d, d, a: Math.atan2(y, x) };
}
const STAGES = [2 / 3, 1 / 3], // where the health bar stops until the finale is over
  WARD = 0.3; // how much of a hit gets through during one
function stages(b) {
  const at = STAGES[b.rage || 0];
  if (!at || b.hp > b.max * at) return;
  b.hp = b.max * at;
  b.rage = (b.rage || 0) + 1;
  b.vol = 0;
  b.deck = [];
  b.link = false;
  b.act = powerUp(b);
  b.act.next();
}
// The same, but once it is angry it looks at where the swarm is going
function ahead(b, time = 0.22) {
  const k = b.rage ? time * b.rage : 0,
    x = G.x + G.vx * k - b.x,
    y = G.y + G.vy * k - b.y,
    d = Math.hypot(x, y) || 1;
  return { dx: x / d, dy: y / d, d, a: Math.atan2(y, x) };
}
function moveBoss(b, dt) {
  const kind = BOSSES[b.kind];
  b.show = (b.show ?? 1) + ((b.fade ? 0.22 : 1) - (b.show ?? 1)) * Math.min(1, dt * 7);
  if (b.rage) b.vol += dt;
  if (b.st === 'chase') {
    kind.roam(b, seek(b), dt);
    if (b.t > 0) return;
    b.fade = false;
    b.act = ATTACKS[nextAttack(b, kind)](b);
    b.act.next();
  } else if (b.act.next(dt).done) {
    b.st = 'chase';
    // in the last stage every other attack is followed straight away by the next one
    b.link = b.rage > 1 && !b.link;
    b.t = b.link ? 0.15 : kind.idle * haste() * TEMPO[b.rage || 0];
  }
}
// Goes through the whole list before anything comes round again, so every attack gets used
function nextAttack(b, kind) {
  const list =
    b.rage > 1
      ? [...(kind.wild || kind.angry), 'finale', ...(b.third ? ['third'] : [])]
      : b.rage
        ? kind.angry
        : kind.calm;
  if (!b.deck?.length) {
    const fresh = !b.first || (b.rage && b.first < 2);
    b.deck = [...list];
    if (fresh) b.first = b.rage ? 2 : 1;
    else
      for (let i = b.deck.length - 1; i > 0; i--) {
        const j = Math.floor(rnd(i + 1));
        [b.deck[i], b.deck[j]] = [b.deck[j], b.deck[i]];
      }
    if (b.deck.length > 1 && b.deck[0] === b.last) b.deck.push(b.deck.shift());
  }
  return (b.last = b.deck.shift());
}
// Moving about between attacks
function pace(b, p, speed, dt) {
  b.x += p.dx * speed * dt;
  b.y += p.dy * speed * dt;
}
function circle(b, p, far, speed, dt) {
  const side = b.side || 1;
  pace(b, p, (p.d - far) * 1.05, dt);
  b.x -= p.dy * speed * side * dt;
  b.y += p.dx * speed * side * dt;
}

// ==== Building blocks for attacks ====
// An attack is a generator: each yield waits for the next frame and gives back how long it was.
// hold stays in one state for a while. each(dt, part) runs every frame, where part goes from 0 to 1
function* hold(b, st, time, each) {
  b.st = st;
  b.t = b.T = time;
  while (b.t > 0) {
    const dt = yield;
    each?.(dt, 1 - Math.max(0, b.t) / time);
  }
}
// The pause after an attack, when the boss is open to a hit
const breathe = (b, time) => hold(b, 'rest', b.link ? 0.25 : time * haste() * TEMPO[b.rage || 0]);
// Draws a shape on the ground that fills up, then says whether the swarm was caught inside it.
// shape: { kind: 'fan', a, half, far }, { kind: 'line', a, half, far } or { kind: 'ring', far }
function* warn(b, shape, time) {
  b.warn = shape;
  sfx.aim();
  yield* hold(b, 'warn', time);
  return within(b, shape);
}
const turnTo = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)); // the short way round, from -pi to pi
function within(b, w) {
  const { d, a } = seek(b),
    off = turnTo(a, w.a || 0),
    rad = G.rad || 20;
  if (G.dash > 0) return false;
  if (w.kind === 'ring') return d < w.far + rad * 0.3;
  if (w.kind === 'fan')
    return d < w.far + rad * 0.3 && Math.abs(off) < w.half + (rad * 0.25) / Math.max(40, d);
  return Math.cos(off) > 0 && d * Math.cos(off) < w.far && Math.abs(Math.sin(off)) * d < w.half + rad * 0.4;
}
// Runs up to the swarm before an attack that needs to be close
function* close(b, far, speed, most = 1.3) {
  b.st = 'run';
  b.t = most;
  while (b.t > 0 && seek(b).d > far) pace(b, seek(b), speed, yield);
}
const ripple = (x, y, late = 0, v = 235) => G.waves.push({ x, y, r: 30 - late * v, v });
const shot = (b, a, v, kind) =>
  G.sh.push({ x: b.x, y: b.y, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, kind });
const onMap = (x, y) => [Math.max(40, Math.min(WW - 40, x)), Math.max(skyline() + 20, Math.min(WH - 40, y))];
// Something that drops where a circle closes. kind: ice, pot, ball or sting
function drop(x, y, t, kind) {
  const [X, Y] = onMap(x, y);
  G.fall.push({ x: X, y: Y, t, T: t, kind });
}
// Drops n things around the swarm. The first one lands where it is now, so standing still never works
function scatter(n, kind, { from = 90, far = 220, wait = 1.05, gap = 0.1 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = rnd(6.28),
      r = i ? rnd(far, from) : 0;
    drop(G.x + Math.cos(a) * r, G.y + Math.sin(a) * r, wait + i * gap, kind);
  }
}
function thud(b, col = '#fff3cf') {
  b.landed = (b.landed || 0) + 1; // for the squash
  G.shake = 0.3;
  burst(b.x, b.y, 3, col);
  sfx.boss();
}

// n jumps to wherever the swarm is, with rings around every landing
function* jump(b, n = 1, rings = 0) {
  for (let i = 0; i < n; i++) {
    [b.lx, b.ly] = [G.x, G.y];
    sfx.aim();
    yield* hold(b, 'mark', i ? 0.55 : 0.8);
    const [x, y] = [b.x, b.y];
    sfx.rush();
    yield* hold(b, 'leap', 0.4, (_, part) => {
      b.x = x + (b.lx - x) * part;
      b.y = y + (b.ly - y) * part;
    });
    thud(b);
    for (let k = 0; k < rings; k++) ripple(b.x, b.y, k * 0.42);
    if (G.dash <= 0 && seek(b).d < G.rad * 0.6 + 72) lose(bossBite(1.9), G.x, G.y);
    b.cd = 0.7;
  }
}
// From high up: its shadow follows the swarm, stops, and then it comes straight down
function* plunge(b) {
  sfx.aim();
  yield* hold(b, 'track', 1.05, (dt) => pace(b, seek(b), Math.min(290, seek(b).d * 7), dt));
  yield* hold(b, 'lock', 0.36);
  sfx.rush();
  yield* hold(b, 'fall', 0.13, (_, part) => (b.up = 1 - part));
  b.up = 0;
  thud(b);
  ripple(b.x, b.y);
  if (b.rage) ripple(b.x, b.y, 0.42);
  if (G.dash <= 0 && seek(b).d < G.rad * 0.5 + 66) lose(bossBite(2.2), G.x, G.y);
  b.cd = 0.8;
}

// ==== Attacks that more than one boss knows ====
const HELP = { queen: 'wasp', hornet: 'wasp', rime: 'moth', toad: 'fly', king: 'roller' };
const ATTACKS = {
  // a red stripe, then a rush along it. n rushes one after another, each with a shorter warning
  *charge(b, n = 1, wait = 0.72, speed = 660) {
    for (let i = 0; i < n; i++) {
      const p = ahead(b);
      b.vx = p.dx;
      b.vy = p.dy;
      sfx.aim();
      yield* hold(b, 'aim', wait * (i ? 0.68 : 1));
      sfx.rush();
      yield* hold(b, 'rush', 0.5, (dt) => {
        b.x += b.vx * speed * dt;
        b.y += b.vy * speed * dt;
      });
    }
    yield* breathe(b, 0.8 + n * 0.12);
  },
  *charges(b) {
    yield* ATTACKS.charge(b, 2);
  },
  // jumps to where the swarm was when the circle appeared. rings: how many ripples the landing makes
  *leap(b, n = 1, rings = 0) {
    yield* jump(b, n, rings);
    yield* breathe(b, 0.95);
  },
  *leaps(b) {
    yield* ATTACKS.leap(b, 3);
  },
  // up out of sight. A shadow follows the swarm, stops, and then the boss comes straight down on it
  *dive(b) {
    yield* hold(b, 'rise', 0.45, (_, part) => (b.up = part));
    yield* plunge(b);
    yield* breathe(b, 1.25);
  },
  // a circle all around the boss, then rings that spread out from it
  *stomp(b, n = 1) {
    if (yield* warn(b, { kind: 'ring', far: 160 }, 0.95)) lose(bossBite(2), G.x, G.y);
    thud(b, '#ffd27a');
    for (let k = 0; k < n; k++) ripple(b.x, b.y, k * 0.44);
    yield* breathe(b, 1.05);
  },
  *stomps(b) {
    yield* ATTACKS.stomp(b, 3);
  },
  // two helpers, as long as there are not too many about already
  *call(b) {
    sfx.whistle();
    yield* hold(b, 'call', 0.7);
    for (let i = 0; i < 2 && G.ws.length < 5; i++) wasp(null, null, HELP[b.kind] || 'wasp');
    yield* breathe(b, 0.5);
  },
};

// ==== Everything that flies, falls and spreads ====
// Webs slow the swarm until it dashes through them. Shots hurt unless they are dashed away.
const SPLASH = { ice: '#d6f1ff', pot: '#ffc021', ball: '#ffffff', sting: '#ff8a5c' };
function bossHazards(dt, rad) {
  G.stuck = false;
  G.webs = G.webs.filter((w) => {
    w.age += dt;
    const near = Math.hypot(w.x - G.x, w.y - G.y) < 46 + rad * 0.4;
    if (near && G.dash > 0) {
      burst(w.x, w.y, 1.4, '#ffffff');
      return false;
    }
    if (near && w.age > 0.5) G.stuck = true;
    return w.age < 11;
  });
  G.fall = G.fall.filter((f) => {
    if ((f.t -= dt) > 0) return true;
    const honey = f.kind === 'pot',
      land = LANDS[f.kind]; // something the last boss threw
    if (land) {
      burst(f.x, f.y, 1.9, land.col);
      if (!f.quiet) sfx[land.sound]();
      land.done?.(f);
      if (G.dash <= 0 && Math.hypot(f.x - G.x, f.y - G.y) < land.r + rad * 0.45)
        lose(bossBite(land.bite), f.x, f.y);
      return false;
    }
    burst(f.x, f.y, 1.7, SPLASH[f.kind]);
    if (!f.quiet) honey ? sfx.splat() : f.kind === 'sting' ? sfx.hit() : sfx.smash();
    // honey always leaves a puddle, and ice sometimes leaves cold air
    if ((honey || (f.kind !== 'sting' && Math.random() < 0.3)) && G.ice.length < 8)
      G.ice.push({ x: f.x, y: f.y, age: 0, a: rnd(6), honey });
    if (G.dash <= 0 && Math.hypot(f.x - G.x, f.y - G.y) < 34 + rad * 0.45) lose(bossBite(0.9), f.x, f.y);
    return false;
  });
  G.sh = G.sh.filter((s) => {
    if ((s.wait -= dt) > 0) return true; // still only a warning
    if ((s.left -= dt) <= 0) return false;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const d = Math.hypot(s.x - G.x, s.y - G.y);
    if (G.dash > 0 && d < rad + 26) {
      burst(s.x, s.y, 0.6);
      return false;
    }
    if (d < rad * 0.65 + 6) {
      lose(bossBite(0.26), s.x, s.y);
      return false;
    }
    if (s.into && Math.hypot(s.x - G.boss.x, s.y - G.boss.y) < 44) return false; // swallowed
    return s.x > -20 && s.x < WW + 20 && s.y > -20 && s.y < WH + 20;
  });
  lanesStrike(dt, rad);
  giantStep(dt, rad);
  // rings only count once each, whether they were dashed through or not
  G.waves = G.waves.filter((w) => {
    w.r += w.v * dt;
    const d = Math.hypot(w.x - G.x, w.y - G.y);
    if (!w.hit && w.r > 40 && Math.abs(d - w.r) < 13 + rad * 0.2) {
      w.hit = 1;
      if (G.dash <= 0) lose(bossBite(0.7), G.x, G.y);
    }
    return w.r < 470;
  });
  G.march = G.march.filter((c) => {
    if ((c.wait -= dt) > 0) return true;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    const d = Math.hypot(c.x - G.x, c.y - G.y);
    if (G.dash > 0 && d < rad + 26) {
      burst(c.x, c.y, 1, '#ffb81f');
      sfx.hit();
      return false;
    }
    if (d < rad * 0.65 + 10) {
      lose(bossBite(0.4), c.x, c.y);
      return false;
    }
    return c.x > -30 && c.x < WW + 30 && c.y > 40 && c.y < WH + 30;
  });
}
