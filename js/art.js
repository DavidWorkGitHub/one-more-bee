// The canvas, the creatures' sprites, the four maps and the title scene. Scenery comes from scenery.js.

const cv = $('cv'),
  g = cv.getContext('2d'),
  still = matchMedia('(prefers-reduced-motion:reduce)');
let W = 800,
  H = 500,
  D = 1,
  Z = 1,
  WW = 800,
  WH = 500,
  back;
const TAU = 7,
  ell = (c, x, y, a, b, f, r = 0) => {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU);
    c.fill();
  };
const rad = (c, x, y, r, ...s) => {
    const q = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
    s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v));
    return q;
  },
  lin = (c, x, y, X, Y, ...s) => {
    const q = c.createLinearGradient(x, y, X, Y);
    s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v));
    return q;
  };
const mk = (n, f) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  f(c.getContext('2d'));
  return c;
};
const pth = (c, d, f, s, w) => {
  const p = new Path2D(d);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.stroke(p);
  }
  return p;
};
const glow = mk(128, (x) => {
  x.fillStyle = (() => {
    const q = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,240,160,.9)');
    q.addColorStop(0.4, 'rgba(255,225,110,.35)');
    q.addColorStop(1, 'rgba(255,220,90,0)');
    return q;
  })();
  x.fillRect(0, 0, 128, 128);
});
const cloud = mk(256, (x) => {
  for (const [a, b, r] of [
    [90, 130, 80],
    [150, 110, 90],
    [180, 150, 70],
    [110, 160, 70],
  ]) {
    const q = x.createRadialGradient(a, b, 0, a, b, r);
    q.addColorStop(0, 'rgba(8,40,50,.16)');
    q.addColorStop(1, 'rgba(8,40,50,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, 256, 256);
  }
});
function leaf(c, x, y, a, l, w, A, B) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const p = new Path2D(`M0 0Q${l * 0.35} ${-w} ${l} 0Q${l * 0.35} ${w} 0 0Z`);
  c.fillStyle = lin(c, 0, -w, 0, w, A, B);
  c.fill(p);
  c.strokeStyle = 'rgba(255,255,255,.16)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(3, 0);
  c.lineTo(l * 0.88, 0);
  c.stroke();
  c.restore();
}
const FS = {};
for (const k in KIND)
  if (BIOME.at(-1).fl.includes(k)) {
    // the north is a long way off, so its flowers can wait until the game is open
    let made;
    Object.defineProperty(FS, k, { get: () => (made ??= SCENERY.flower(KIND[k])) });
    loading.after(() => FS[k]);
  } else
    loading.add(() => {
      FS[k] = SCENERY.flower(KIND[k]);
    });
// Creatures are low-poly models from models.js, drawn once per wing beat and then copied
const frames = (size, view, list) =>
  list.map((tris) => lowpoly.bake(size, tris, { yaw: 0.85, pitch: 0.22, up: 0.05, ...view }));
const flaps = (model) => [0.1, 0.55, 1].map((a) => model(a));
const swarmFrames = (outfit) =>
  frames(
    136,
    { yaw: 0.5, zoom: 0.255, up: 0.36, bright: 1.18, outline: 1.3 },
    flaps((flap) => MODELS.swarm(flap, outfit)),
  );
const beeS = [];
loading.add(() => {
  beeS.push(...swarmFrames());
  loading.bees(beeS);
});
// Enemies are not on the title screen, so they are drawn just after it opens.
// Asking for one that is not ready yet draws it on the spot
const lazy = (make) => {
  let made;
  const get = () => (made ??= make());
  loading.after(get);
  return get;
};
const waspS = lazy(() => frames(208, { zoom: 0.27, up: 0.38 }, flaps(MODELS.wasp))),
  flyS = lazy(() => frames(208, { zoom: 0.27 }, flaps(MODELS.dragonfly))),
  // two steps each, for the whole shell and the cracked one
  [beetleS, crackedS] = [false, true].map((cracked) =>
    lazy(() => frames(208, { zoom: 0.3, up: 0.02 }, [MODELS.beetle(cracked, -1), MODELS.beetle(cracked, 1)])),
  ),
  hornetS = lazy(() => frames(380, { zoom: 0.248, up: 0.42 }, flaps(MODELS.hornet))),
  weaverS = lazy(() => frames(400, { zoom: 0.212, over: 0.2 }, [MODELS.weaver(0), MODELS.weaver(1)])),
  mothS = lazy(() => frames(220, { zoom: 0.25, up: 0.42 }, flaps(MODELS.moth))),
  // the snowball turns a little in each picture
  rollerS = lazy(() =>
    frames(
      220,
      { zoom: 0.25, up: 0.14, over: 0.1, pitch: 0.16 },
      [0, 0.35, 0.7, 1.05].map((a) => MODELS.roller(true, a)),
    ),
  ),
  looseS = lazy(() =>
    frames(208, { zoom: 0.3, up: 0.12 }, [MODELS.roller(false, -1), MODELS.roller(false, 1)]),
  ),
  rimeS = lazy(() => frames(420, { zoom: 0.21, up: 0.5 }, flaps(MODELS.rime))),
  mantisS = lazy(() =>
    frames(420, { zoom: 0.2, up: 0.62 }, [
      MODELS.mantis(0, 0),
      MODELS.mantis(0, 1),
      MODELS.mantis(1),
      MODELS.mantis(2),
    ]),
  ),
  sargeS = lazy(() => frames(380, { zoom: 0.24, up: 0.42 }, flaps(MODELS.sarge))),
  toadS = lazy(() => frames(440, { zoom: 0.185, up: 0.32, over: -0.3 }, [0, 1, 2, 3].map(MODELS.toad))),
  // three sizes of snowball, none at all, and two steps for each
  kingS = lazy(() =>
    frames(
      440,
      { zoom: 0.17, up: 0.36, over: 0.12 },
      [0, 0.35, 0.68, 1].flatMap((b) => [0, 0.5].map((step) => MODELS.king(b, step))),
    ),
  ),
  bearS = lazy(() =>
    frames(460, { zoom: 0.18, up: 0.45 }, [
      MODELS.bear(0, -1),
      MODELS.bear(0, 1),
      MODELS.bear(1),
      MODELS.bear(2),
    ]),
  ),
  queenS = lazy(() => frames(400, { zoom: 0.238, up: 0.42 }, flaps(MODELS.vespera)));

// Which picture of a boss to show, going by what it is doing
function bossPic(b, now) {
  const beat = (set, ms) => set[Math.floor(now / ms) % set.length];
  switch (b.kind) {
    case 'queen':
      return beat(queenS(), 40);
    case 'weaver':
      return beat(weaverS(), 160);
    case 'rime':
      return beat(rimeS(), b.st === 'gust' ? 45 : 85);
    case 'sarge':
      return beat(sargeS(), 40);
    case 'mantis': {
      const pose = { warn: 2, glow: 2, cut: 3, rest: 3, spin: 3, leap: 2 }[b.st];
      return mantisS()[pose ?? Math.floor(now / 210) % 2];
    }
    case 'toad':
      return toadS()[{ mark: 1, leap: 2, lick: 3, warn: 3, inhale: 3 }[b.st] ?? 0];
    case 'king':
      return kingS()[(b.ball || 0) * 2 + (Math.floor(b.st === 'roll' ? (b.step || 0) * 2 : now / 260) % 2)];
    case 'bear': {
      const pose = { warn: 2, toss: 2, roar: 2, cut: 3 }[b.st];
      return bearS()[pose ?? Math.floor(now / (b.st === 'rush' || b.st === 'run' ? 100 : 230)) % 2];
    }
  }
  return beat(hornetS(), 40);
}

// ==== Maps ====
// Big scenery on the current map. Flowers keep clear of it
let solid = [];
const blocked = (x, y) => solid.some((o) => Math.hypot(o.x - x, (o.y - y) * 1.25) < o.r);
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const LOOK = {
  1: {
    trees: ['tree.green', 'tree.pink', 'tree.deep'],
    bush: 'bush.green',
    rock: 'rock',
    bud: ['#ffffff', '#ffe27a'],
    own: ['mushroom', 'fence.wood', 'reeds'],
  },
  4: {
    trees: ['tree.lime', 'tree.gold', 'tree.green'],
    bush: 'bush.straw',
    rock: 'rock.warm',
    bud: ['#ffffff', '#ff9d6b'],
    own: ['bale', 'wheat'],
  },
  6: {
    trees: ['tree.fire', 'tree.gold', 'tree.red'],
    bush: 'bush.fire',
    rock: 'rock.warm',
    bud: ['#fff0d0', '#ffcf57'],
    own: ['log', 'pumpkins'],
  },
  9: {
    trees: ['pine.night', 'tree.dusk', 'pine.dusk'],
    bush: 'bush.night',
    rock: 'rock.night',
    bud: ['#a8e8e0', '#c9b6ff'],
    own: ['crystals', 'mushroom.night'],
  },
  11: {
    trees: ['snow:pine.deep', 'snow:pine.green', 'snow:pine.night'],
    bush: 'snow:bush.deep',
    rock: 'snow:rock',
    bud: ['#ffffff', '#9fd4ff'],
    own: ['snowman', 'igloo', 'ice', 'snow:fence.wood', 'snow:log'],
  },
};
const FRONDS = {
  1: ['#2f8a45', '#0f4a32'],
  4: ['#7f9a34', '#3f5a22'],
  6: ['#a8502a', '#4a1f16'],
  9: ['#1f5f6c', '#0a2040'],
  11: ['#dcecf5', '#7fa9c6'],
};

// n makes it a night pond, and frozen covers it with cracked ice
function pondAt(c, x, y, r, n, frozen) {
  const { ring, tri, mix, rgb } = SCENERY,
    q = seeded(91),
    edge = ring(16, 1).map(([a, b]) => {
      const k = 0.94 + q() * 0.12;
      return [a * k, b * k * 0.8];
    }),
    at = (k) => edge.map(([a, b]) => [x + a * r * k, y + b * r * k]),
    water = rgb(frozen ? '#b5def0' : n ? '#2f5f9a' : '#4fb8d4'),
    deep = rgb(frozen ? '#8cc4e2' : n ? '#1b3a72' : '#2f94ba'),
    light = rgb(frozen ? '#f0fbff' : n ? '#6fa6d0' : '#a5e6ee'),
    [bank, shore, w1, w2] = [at(1.13), at(1.04), at(0.98), at(0.58)];
  edge.forEach((_, i) => {
    const j = (i + 1) % edge.length,
      k = q();
    tri(
      c,
      [[x, y], bank[i], bank[j]],
      mix(rgb(frozen ? '#c3d9e8' : n ? '#4d6488' : '#d8c690'), [0, 0, 0], k * 0.12),
    );
    tri(c, [[x, y], shore[i], shore[j]], rgb(frozen ? '#ffffff' : n ? '#7f97b8' : '#efe0b0'));
  });
  edge.forEach((_, i) => {
    const j = (i + 1) % edge.length;
    tri(c, [w1[i], w1[j], w2[i]], mix(water, light, q() * 0.5));
    tri(c, [w1[j], w2[j], w2[i]], mix(water, deep, q() * 0.5));
    tri(c, [w2[i], w2[j], [x, y]], mix(deep, water, q() * 0.55));
  });
  if (frozen) {
    // cracks, and the marks of somebody's skates
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineWidth = 2;
    c.beginPath();
    for (const [a, d, b, e] of [
      [2.6, 0.2, 3.4, 0.8],
      [3.4, 0.45, 2.9, 0.86],
      [4.4, 0.1, 4.7, 0.7],
      [4.62, 0.4, 5.2, 0.72],
    ]) {
      c.moveTo(x + Math.cos(a) * r * d, y + Math.sin(a) * r * d * 0.8);
      c.lineTo(x + Math.cos(b) * r * e, y + Math.sin(b) * r * e * 0.8);
    }
    c.stroke();
    c.strokeStyle = 'rgba(90,140,180,.5)';
    c.lineWidth = 1.5;
    for (const q of [0, 5]) {
      c.beginPath();
      c.ellipse(x - r * 0.3, y - r * 0.05, r * 0.36 + q, r * 0.2 + q * 0.8, 0.3, 0.4, 5.4);
      c.stroke();
    }
    SCENERY.put(c, 'ice', x - r * 0.86, y - r * 0.42, 24);
    SCENERY.put(c, 'snow:rock', x - r * 1.02, y + r * 0.34, 20);
    return;
  }
  for (const [a, d, s] of [
    [2.7, 0.62, 25],
    [3.6, 0.36, 19],
    [4.5, 0.7, 22],
  ]) {
    const X = x + Math.cos(a) * r * d,
      Y = y + Math.sin(a) * r * d * 0.8,
      pad = ring(9, s).slice(0, 8);
    pad.slice(1).forEach(([u, v], i) =>
      tri(
        c,
        [
          [X, Y],
          [X + pad[i][0], Y + pad[i][1] * 0.72],
          [X + u, Y + v * 0.72],
        ],
        rgb(i % 2 ? '#3f9a4a' : '#57b454'),
      ),
    );
    if (s > 20) c.drawImage(FS.mallow, X - 15, Y - 17, 30, 30);
  }
  SCENERY.put(c, 'reeds', x - r * 0.78, y - r * 0.55, 26);
  SCENERY.put(c, 'rock' + (n ? '.night' : ''), x - r * 1.02, y + r * 0.32, 20);
}
function field(c) {
  const b = biome(),
    k = b.from,
    n = k === 9,
    L = LOOK[k],
    { put, mesh, mix, rgb, frond, tri } = SCENERY,
    q = seeded(k * 977 + 3),
    [g0, g1, g2] = b.g.map(rgb),
    hi = rgb(b.hi),
    way = {
      1: ['#dcc584', '#cdb16c'],
      6: ['#d39a5c', '#bf8447'],
      9: ['#54789f', '#456690'],
      11: ['#c4d9e8', '#b0cadc'],
    }[k];
  // a worn path winds across the map, away from the middle where the day starts
  const bend = (x) =>
      WH * (0.24 + 0.62 / (1 + Math.exp((x / WW - 0.42) * 9)) + 0.035 * Math.sin((x / WW) * 14 + k)),
    onPath = (x, y) => way && Math.abs(y - bend(x)) < 34;
  mesh(
    c,
    -20,
    -20,
    WW + 40,
    WH + 40,
    52,
    (x, y) => {
      const t = Math.max(0, Math.min(1, (x / WW + y / WH) / 2)),
        base = t < 0.5 ? mix(g0, g1, t * 2) : mix(g1, g2, t * 2 - 1),
        patch = Math.max(0, Math.sin(x * 0.011 + k) * Math.cos(y * 0.014 - k));
      // the summer field is mown in stripes
      if (k === 4 && Math.floor((x + y * 0.6) / 105) % 2) return mix(base, hi, 0.3);
      return mix(base, hi, patch * 0.35);
    },
    0.075,
    k,
  );
  if (way) {
    const at = [];
    for (let x = -30; x < WW + 70; x += 44) {
      const dy = bend(x + 1) - bend(x - 1),
        l = Math.hypot(2, dy),
        w = 17 + q() * 8;
      at.push([
        [x + (dy / l) * w, bend(x) - (2 / l) * w],
        [x - (dy / l) * w, bend(x) + (2 / l) * w],
      ]);
    }
    for (let i = 1; i < at.length; i++) {
      const [a, b] = at[i - 1],
        [d, e] = at[i],
        shade = (t) => mix(rgb(way[0]), rgb(way[1]), t);
      tri(c, [a, b, d], shade(q()));
      tri(c, [b, e, d], shade(q()));
    }
  }
  solid = [];
  const place = (name, x, y, unit, r = 1, opt) => {
    put(c, name, x, y, unit, opt);
    solid.push({ x, y: y - unit * 0.25, r: unit * r + 26 });
  };
  if (k === 1 || n || k === 11) {
    const r = Math.min(150, WW * 0.28),
      x = WW * 0.93,
      y = WH * 0.8;
    solid.push({ x, y, r: r + 26 });
    pondAt(c, x, y, r, n, k === 11);
  }

  // grass in even rows, each one offset from the last
  const cols = Math.max(4, Math.round(WW / 118)),
    rows = Math.max(4, Math.round(WH / 92)),
    dots = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++)
      dots.push([((x + (y % 2 ? 0.75 : 0.25)) / cols) * WW, ((y + 0.75) / rows) * WH, x, y]);
  const free = ([x, y]) => !blocked(x, y) && !onPath(x, y - 6) && y > 96;
  for (const p of dots.filter(free)) {
    const [x, y, i, j] = p;
    put(c, 'tuft.' + k, x, y, 21 + ((i * 2 + j) % 3) * 4, { shadow: 0.85 });
    // every third clump has small blossoms at its foot
    if ((i + j) % 3 === 0)
      for (let m = 0; m < 5; m++) {
        const X = x - 30 + m * 13,
          Y = y + 10 + (m % 2) * 8,
          col = rgb(L.bud[(i + j) % 2]);
        for (let a = 0; a < 4; a++) {
          const t = a * 1.571 + 0.4;
          tri(
            c,
            [
              [X, Y],
              [X + Math.cos(t - 0.5) * 4, Y + Math.sin(t - 0.5) * 4],
              [X + Math.cos(t + 0.5) * 4, Y + Math.sin(t + 0.5) * 4],
            ],
            mix(col, [0, 0, 0], a > 1 ? 0.14 : 0),
          );
        }
      }
  }

  // what makes each area its own place
  if (k === 1) {
    place('fence.wood', WW * 0.13, WH * 0.9, 27, 1.7);
    place('mushroom', WW * 0.05, WH * 0.42, 22);
    place(L.rock, WW * 0.62, WH * 0.93, 26);
  } else if (k === 4) {
    const s = WW < 600 ? 0.75 : 1;
    place('bale', WW * 0.09, WH * 0.36, 42 * s, 1.1);
    place('bale', WW * 0.9, WH * 0.9, 50 * s, 1.1, { flip: true });
    place('fence.wood', WW * 0.86, WH * 0.27, 30 * s, 1.7);
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 2; j++)
        put(c, 'wheat', WW * 0.03 + i * 27 + j * 13, WH * 0.93 + j * 24, 21, { shadow: 0 });
    solid.push({ x: WW * 0.03 + 85, y: WH * 0.95, r: 110 });
  } else if (k === 6) {
    place('log', WW * 0.86, WH * 0.86, 42, 1.6);
    place('pumpkins', WW * 0.07, WH * 0.88, 34);
    place('mushroom', WW * 0.93, WH * 0.36, 24, 1, { flip: true });
    place(L.rock, WW * 0.06, WH * 0.36, 26);
    for (let i = 0; i < 60; i++) {
      const x = q() * WW,
        y = 96 + q() * (WH - 96);
      frond(c, x, y, q() * 6, 12 + q() * 5, 4.5, ['#ffb04a', '#e85a2a', '#c9361f'][i % 3], '#7a2a14');
    }
  } else if (k === 11) {
    const s = WW < 600 ? 0.8 : 1;
    place('igloo', WW * 0.1, WH * 0.86, 46 * s, 1.35);
    place('snowman', WW * 0.06, WH * 0.45, 30 * s, 1.1);
    place('ice', WW * 0.93, WH * 0.36, 30);
    place('snow:log', WW * 0.6, WH * 0.95, 30, 1.4);
  } else {
    for (const [name, x, y, u] of [
      ['crystals', 0.07, 0.86, 32],
      ['mushroom.night', 0.05, 0.4, 25],
      ['mushroom.night', 0.6, 0.94, 22],
      ['crystals', 0.94, 0.33, 27],
    ]) {
      c.drawImage(glow, x * WW - u * 3.4, y * WH - u * 4.2, u * 6.8, u * 6.8);
      place(name, x * WW, y * WH, u);
    }
  }

  // a line of trees along the far edge, behind the display
  const T = Math.max(4, Math.round(WW / 105));
  for (let i = 0; i <= T; i++) {
    const x = (i / T) * WW;
    put(c, L.trees[(i * 2 + (i > T / 2 ? 1 : 0)) % 3], x, 66 + (i % 2) * 13, 37 + (i % 3) * 4, {
      flip: i % 2 > 0,
    });
    if (i < T) put(c, L.bush, x + WW / T / 2, 80 - (i % 2) * 8, 21);
  }
  // shafts of light
  if (!n) {
    c.fillStyle = 'rgba(255,250,200,.09)';
    for (const [a, w] of [
      [-0.1, 0.16],
      [0.2, 0.1],
      [0.48, 0.2],
    ]) {
      c.beginPath();
      c.moveTo(WW * a, 0);
      c.lineTo(WW * (a + w), 0);
      c.lineTo(WW * (a + w + 0.5), WH);
      c.lineTo(WW * (a + 0.38), WH);
      c.fill();
    }
  }
  // fans of leaves frame the other three sides
  const fan = (x, y, turn, l) => {
    for (const j of [-2, 2, -1, 1, 0])
      frond(c, x, y, turn + j * 0.42, l * (1 - Math.abs(j) * 0.13), l * 0.16, ...FRONDS[k]);
  };
  const across = Math.max(3, Math.round(WW / 150)),
    down = Math.max(2, Math.round(WH / 170));
  for (let i = 0; i <= across; i++) fan((i / across) * WW, WH + 14, -1.571, 58 + (i % 2) * 16);
  for (let i = 1; i <= down; i++) {
    const y = 110 + ((WH - 130) * (i - 0.5)) / down;
    fan(-12, y, 0, 50 + (i % 2) * 12);
    fan(WW + 12, y + 40, 3.142, 50 + (i % 2) * 12);
  }
}

// ==== Title scene ====
let spot = { x: 600, y: 300 };
// Snow lies on everything at Christmas, apart from what has its own snowy version
const titled = (name) => (CHRISTMAS && !/^(cloud|tuft|gift|xmas)/.test(name) ? 'snow:' + name : name);
function scene(c) {
  const n = mode === 'draft' || mode === 'over',
    snowy = CHRISTMAS > 0,
    { put, mesh, mix, rgb, ring, tri } = SCENERY,
    // the menu starts at floor (see .hero in style.css), and the whole hive has to stand above it
    floor = Math.max(H * 0.58, 400),
    gy = floor * 0.72,
    ramp = (cols, t) => {
      const v = Math.max(0, Math.min(0.999, t)) * (cols.length - 1);
      return mix(rgb(cols[v | 0]), rgb(cols[(v | 0) + 1]), v % 1);
    },
    side = (name, x, y, unit, opt) => put(c, titled(name), x, y, unit, { view: 'side', night: n, ...opt });
  const sky = n
      ? ['#2a2468', '#6a3a8c', '#d86a8a', '#ffab72']
      : snowy
        ? ['#4f9fcb', '#93cbe2', '#d6ebf2', '#ffe6cf']
        : ['#3fb4cc', '#7fd6d2', '#c9efd0', '#fff0b4'],
    cell = Math.max(46, Math.min(W / 12, 96));
  mesh(c, -10, -10, W + 20, gy * 1.2 + 10, cell, (x, y) => ramp(sky, y / (gy * 1.05)), 0.028, 3);
  // the sun: three cut discs in front of a glow
  const sx = W * (W < 560 ? 0.42 : 0.56),
    sy = gy * 0.62,
    sr = Math.min(W, H) * 0.095;
  c.drawImage(glow, sx - sr * 4, sy - sr * 4, sr * 8, sr * 8);
  for (const [r, a, b] of n
    ? [
        [1, '#ffc98a', '#ffb878'],
        [0.72, '#ffdca8', '#ffd098'],
      ]
    : [
        [1, '#ffe27a', '#ffd65a'],
        [0.74, '#fff2b0', '#ffeb94'],
      ])
    ring(11, sr * r).forEach(([u, v], i, all) => {
      const [U, V] = all[(i + 1) % 11];
      tri(
        c,
        [
          [sx, sy],
          [sx + u, sy + v],
          [sx + U, sy + V],
        ],
        rgb(i % 2 ? a : b),
      );
    });
  for (const [x, y, u] of [
    [0.9, 0.24, 1],
    [0.62, 0.16, 0.55],
  ])
    side('cloud', x * W, y * gy, Math.min(W, 1100) * 0.042 * u, { shadow: 0 });

  // hills are cut from straight edges, then covered in facets
  const hill = (y, a, p, cols, step = 13, bump = 0.06) => {
    const f = (x) => y + Math.sin((x / W) * 4.5 + p) * a + Math.sin((x / W) * 11 + p) * a * 0.35,
      d = W / step,
      line = (x) => {
        const i = Math.floor(x / d),
          t = x / d - i;
        return f(i * d) * (1 - t) + f((i + 1) * d) * t;
      };
    c.save();
    c.beginPath();
    c.moveTo(-4, H);
    for (let i = 0; i <= step; i++) c.lineTo(i * d, f(i * d));
    c.lineTo(W + 4, H);
    c.clip();
    const top = y - a * 1.4;
    mesh(
      c,
      -10,
      top,
      W + 20,
      H - top,
      cell * 0.8,
      (_, v) => ramp(cols, (v - top) / (gy * 0.42)),
      bump,
      step + p,
    );
    c.restore();
    return line;
  };
  const N = (day, dusk, snow, late) => (n ? (snowy && late) || dusk : (snowy && snow) || day);
  hill(
    gy * 0.8,
    gy * 0.11,
    3.7,
    N(['#b6e6cf', '#8fd2b4'], ['#a8588e', '#7d4488'], ['#d3e8f3', '#a9cde2']),
    9,
  );
  let f = hill(
    gy * 0.92,
    gy * 0.05,
    0.6,
    N(['#8fd6a0', '#66bd84'], ['#7a4a90', '#4f3874'], ['#e2f0f8', '#b4d3e6']),
    11,
  );
  // two even rows of pines
  const P = Math.round(W / (gy * 0.105));
  for (const [row, u] of [
    [0, 0.074],
    [1, 0.09],
  ])
    for (let i = 0; i <= P; i++) {
      const x = ((i + row * 0.5) / P) * W;
      side(
        row ? 'pine.green' : 'pine.deep',
        x,
        f(x) + gy * (0.015 + row * 0.03),
        gy * (u + 0.012 * ((i * 2 + row) % 3)),
        { shadow: 0 },
      );
    }
  // the grove, tallest at the edges so it frames the title and the hive
  f = hill(
    gy * 1.0,
    gy * 0.03,
    2.5,
    N(['#9bdc62', '#5cb04c'], ['#565290', '#2f3d6c'], ['#f1f8fc', '#c3dcec'], ['#8a86bc', '#5a5c96']),
    12,
  );
  const big = Math.min(1.12, 0.66 + W / 1700);
  for (const [a, h, name] of [
    [0.33, 0.115, 'tree.green'],
    [0.665, 0.12, 'tree.lime'],
    [0.42, 0.095, 'tree.deep'],
    [0.585, 0.095, 'tree.green'],
    [0.21, 0.16, 'tree.green'],
    [0.73, 0.21, 'tree.deep'],
    [0.96, 0.27, 'tree.green'],
    [0.015, 0.2, 'tree.deep'],
    [0.115, 0.17, 'tree.lime'],
    [0.885, 0.2, 'tree.pink'],
    [0.27, 0.13, 'tree.pink'],
  ])
    side(name, a * W, f(a * W) + gy * (0.03 + h * 0.12), gy * h * big, { flip: a * W > sx });
  const F = Math.max(4, Math.round(W / (gy * 0.3)));
  for (let i = 0; i < F * 2; i++) {
    const x = ((i + 0.5) / (F * 2)) * W;
    side(i % 3 ? 'bush.green' : 'bush.lime', x, f(x) + gy * 0.075, gy * (0.055 + 0.01 * (i % 2)), {
      shadow: 0.9,
    });
  }
  hill(
    gy * 1.1,
    gy * 0.018,
    0.2,
    N(
      ['#8ed651', '#57b044', '#33843c', '#23683a'],
      ['#3f6a78', '#285060', '#1b3d50', '#142f44'],
      ['#ffffff', '#e9f4fa', '#c4ddec', '#a3c6de'],
      ['#8f93c4', '#6c74ac', '#4d5890', '#3a4478'],
    ),
    14,
    0.075,
  );
  for (let i = 0; i <= F; i++) side('fence', (i / F) * W, gy * 1.125, gy * 0.082, { shadow: 0 });

  // meadow: rows of grass from back to front, with flowers planted in groups and the hive standing among them
  const s = Math.min(W * 0.36, floor * 0.47, 290),
    hx = W * (W < 560 ? 0.76 : 0.78),
    base = floor - 14 - s * 0.5; // the legs reach half of s below the bench
  spot = { x: hx, y: base - s * 0.5 };
  const ks = snowy
      ? ['poppy', 'daisy', 'poppy', 'mallow', 'poppy', 'daisy']
      : ['cosmos', 'daisy', 'poppy', 'aster', 'sunflower', 'mallow'],
    bed = [],
    B = Math.max(4, Math.round(W / 170));
  for (let i = 0; i < B; i++)
    [
      [0, 0, 1],
      [-0.3, 0.05, 0.78],
      [0.3, 0.07, 0.7],
    ].forEach(([a, b, z]) =>
      bed.push([
        ((i + 0.5 + a) / B) * W,
        gy * (1.125 + 0.03 * (i % 2) + b),
        ks[i % 6],
        Math.min(92, W * 0.16) * z,
      ]),
    );
  // the Christmas tree stands between the title and the hive
  const treeX = W * (W < 700 ? 0.44 : 0.585),
    treeY = gy * (W < 700 ? 1.2 : 1.26),
    treeU = gy * (W < 700 ? 0.17 : 0.25);
  // leave a gap in the flowers, so the door and both legs of the bench can be seen
  const clear = bed.filter(
    ([X, , , d]) =>
      Math.abs(X - hx) > s * 0.72 + d * 0.4 && !(snowy && Math.abs(X - treeX) < treeU * 1.05 + d * 0.3),
  );
  if (snowy) {
    festive.start();
    const hidden = (x) =>
      Math.abs(x - hx) < s * 0.82 ||
      Math.abs(x - treeX) < treeU * 0.95 ||
      clear.some(([X, , , d]) => Math.abs(x - X) < d * 0.5);
    for (let i = 0; i < F; i++)
      festive.wire(
        c,
        (i / F) * W,
        gy * 1.035,
        ((i + 1) / F) * W,
        gy * 1.035,
        gy * 0.045,
        6,
        Math.max(6, gy * 0.026),
        hidden,
      );
  }
  let y = gy * 1.17,
    r = 0,
    stood = false,
    decked = false;
  while (y < H + 40) {
    const z = 0.6 + (y / gy - 1.13) * 1.25,
      step = 78 * z;
    if (!stood && y > base + s * 0.3) {
      stood = true;
      SCENERY.blob(c, hx + s * 0.05, base + s * 0.4, s * 0.92, s * 0.13, 'rgba(0,35,20,.32)');
      side('hive', hx, base, s, { shadow: 0 });
      if (snowy)
        for (const [up, half] of [
          [0.34, 0.545],
          [0.66, 0.47],
          [0.93, 0.31],
        ])
          festive.wire(
            c,
            hx - s * half,
            base - s * up,
            hx + s * half,
            base - s * up,
            s * 0.09,
            Math.round(half * 15),
            s * 0.036,
          );
      if (n) c.drawImage(glow, hx - s * 0.42, base - s * 0.48, s * 0.84, s * 0.84);
    }
    if (snowy && !decked && y > treeY) {
      decked = true;
      side('xmas', treeX, treeY, treeU, { shadow: 0.95 });
      for (const [name, dx, dy, u] of [
        ['gift.blue', 0.72, 0.02, 0.3],
        ['gift.red', -0.62, 0.12, 0.36],
        ['gift.green', 0.3, 0.26, 0.26],
      ])
        side(name, treeX + dx * treeU, treeY + dy * treeU, u * treeU, { shadow: 1 });
    }
    for (let x = (r % 2) * step * 0.5; x < W + step; x += step)
      side(snowy ? 'tuft.snow' : 'tuft.1', x, y, 23 * z, { shadow: 1.05 });
    for (const [X, Y, k, d] of clear)
      if (Y + d * 0.62 >= y - 12 * z && Y + d * 0.62 < y + 14 * z) {
        const stem = rgb(n ? '#24594e' : '#2f8a3c');
        tri(
          c,
          [
            [X - d * 0.035, Y],
            [X + d * 0.035, Y],
            [X + d * 0.045, Y + d * 1.3],
          ],
          stem,
        );
        for (const t of [-0.6, -2.5])
          SCENERY.frond(
            c,
            X,
            Y + d * 0.95,
            t,
            d * 0.42,
            d * 0.1,
            N('#5cb84a', '#35786a'),
            N('#1f6a38', '#16403a'),
          );
        c.drawImage(FS[k], X - d / 2, Y - d / 2, d, d);
      }
    y += 28 * z;
    r++;
  }
}

// The title's scenery is drawn while the game loads. The maps and the evening version follow once it is open,
// in the order they are likely to be needed
const TITLE =
  'hive cloud fence pine.deep pine.green tree.green tree.deep tree.lime tree.pink bush.green bush.lime tuft.1'
    .replace('tuft.1', CHRISTMAS ? 'tuft.snow xmas gift.red gift.blue gift.green' : 'tuft.1')
    .split(' ');
for (const name of TITLE) loading.add(() => SCENERY.get(titled(name), 'side'));
for (const k in LOOK) {
  for (const name of [...LOOK[k].trees, LOOK[k].bush, LOOK[k].rock, 'tuft.' + k, ...LOOK[k].own])
    loading.after(() => SCENERY.get(name));
  if (k === '1') for (const name of TITLE) loading.after(() => SCENERY.get(titled(name), 'side', true));
}

// The faceted dark green behind the menus, as one tile that repeats
loading.add(() => {
  const tile = document.createElement('canvas'),
    leaf = SCENERY.rgb('#0f3a33');
  tile.width = 720;
  tile.height = 600;
  SCENERY.mesh(tile.getContext('2d'), 0, 0, 720, 600, 104, () => leaf, 0.13, 5, true);
  document.documentElement.style.setProperty('--facets', `url(${tile.toDataURL()})`);
});
