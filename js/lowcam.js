// The camera goes down into the grass when a boss arrives. For a moment it towers over the swarm, and then the camera
// goes up again to where the game is played. cutscene.js runs it after the name of the boss. It belongs to the new
// lighting, so without that it is left out.

const lowcam = (() => {
  const { rgb, mix, tri, ring } = SCENERY,
    LAND = 0.24, // seconds until it lands
    HOLD = 1.5, // until the camera goes up
    LONG = 2.05, // and until the fight starts
    css = (c, a = 1) => `rgba(${c.map((v) => v | 0)},${a})`,
    box = (w, h = w) =>
      Object.assign(document.createElement('canvas'), {
        width: Math.max(1, Math.round(w)),
        height: Math.max(1, Math.round(h)),
      }),
    hash = (i, k = 0) => {
      const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
      return v - Math.floor(v);
    },
    ease = (p) => ((p = Math.max(0, Math.min(1, p))), p * p * (3 - 2 * p));
  // Down here the sun is always low, and behind the boss
  const MOOD = {
    1: {
      sky: ['#3b78c0', '#8fcfe4', '#ffe9b0'],
      hills: ['#a9ccd0', '#7fb48c', '#4d8a56'],
      mist: '#fff2c8',
      ground: ['#2f6e38', '#cfe07a'],
      sun: '#fff0b0',
      shade: '#0f2c30',
    },
    4: {
      sky: ['#3f7ec8', '#ffc98a', '#fff0b8'],
      hills: ['#d8c49a', '#b8a860', '#8a8a44'],
      mist: '#ffeab0',
      ground: ['#7a6a28', '#ffe07a'],
      sun: '#fff0b0',
      shade: '#33280f',
    },
    6: {
      sky: ['#5a3f7c', '#ff8f62', '#ffe0a0'],
      hills: ['#c98a8a', '#a8646a', '#7a4450'],
      mist: '#ffcc92',
      ground: ['#8a4a30', '#ffbe78'],
      sun: '#ffeab4',
      shade: '#2a0f2c',
    },
    9: {
      sky: ['#070a26', '#262c70', '#7a78c8'],
      hills: ['#4a4f94', '#30366e', '#1c2450'],
      mist: '#7a86cc',
      ground: ['#0e2444', '#5a86b4'],
      sun: '#dbe6ff',
      shade: '#050a20',
    },
    11: {
      sky: ['#4676b4', '#b4d2ee', '#ffe6de'],
      hills: ['#d0def0', '#a8c2de', '#7f9fc4'],
      mist: '#fff2f0',
      ground: ['#86a8cc', '#ffffff'],
      sun: '#fff4e4',
      shade: '#22406a',
    },
  };
  let set = null,
    job = null; // the painting, while it isn't finished
  // Works on it for a few milliseconds, or until it is done
  function paintOn(s, ms = 1e9) {
    if (set?.kind === s.kind && set.W === s.W && set.H === s.H) return;
    const name = [s.kind, s.W, s.H].join();
    if (job?.name !== name) job = { name, work: build(s.kind, s.W, s.H, s.K) };
    const stop = performance.now() + ms;
    while (performance.now() < stop) if (job.work.next().done) return (job = null);
  }

  // Everything that doesn't move, painted once for this screen. It is a generator, so it can be done a little at a time
  function* build(kind, W, H, K) {
    const from = biome().from,
      m = MOOD[from],
      back = box(W * K, H * K),
      x = back.getContext('2d'),
      HZ = H * 0.6, // the horizon
      tall = H > W,
      sx = W * 0.64,
      sy = HZ - H * 0.2,
      sun = (r, a) => {
        const q = x.createRadialGradient(sx, sy, 0, sx, sy, r);
        q.addColorStop(0, css(rgb(m.sun), a));
        q.addColorStop(1, css(rgb(m.sun), 0));
        x.fillStyle = q;
        x.fillRect(0, 0, W, H);
      },
      U = Math.max(W, H) / 1200;
    x.scale(K, K);
    let q = x.createLinearGradient(0, 0, 0, HZ + 20);
    [0, 0.62, 1].forEach((at, i) => q.addColorStop(at, m.sky[i]));
    x.fillStyle = q;
    x.fillRect(0, 0, W, H);
    sun(560 * U, 0.8);
    const disc = ring(13, 84 * U);
    disc.forEach(([a, b], i) => {
      const [c, d] = disc[(i + 1) % disc.length];
      tri(
        x,
        [
          [sx, sy],
          [sx + a, sy + b],
          [sx + c, sy + d],
        ],
        mix(rgb(m.sun), [255, 255, 255], i % 2 ? 0.5 : 0.2),
      );
    });
    yield;
    for (const [u, v, s, a] of [
      [0.13, 0.16, 56, 0.8],
      [0.86, 0.12, 70, 0.75],
      [0.46, 0.08, 38, 0.6],
    ]) {
      x.globalAlpha = from === 9 ? a * 0.3 : a;
      SCENERY.put(x, 'cloud', W * u, H * v, s * U, { view: 'side', shadow: 0 });
      x.globalAlpha = 1;
    }
    yield;
    m.hills.forEach((col, k) => {
      const n = Math.max(5, Math.round((W / 1200) * [9, 12, 17][k])),
        step = W / n,
        base = rgb(col),
        top = (i) => HZ - H * [0.2, 0.13, 0.07][k] * (0.45 + hash(i, k + 3) * 0.75);
      for (let i = -1; i <= n; i++) {
        const a = [i * step, top(i)],
          b = [(i + 1) * step, top(i + 1)],
          c = [(i + 0.5) * step, (a[1] + b[1]) / 2 + 30 * U],
          l = [a[0], HZ + 30],
          r = [b[0], HZ + 30];
        [
          [a, b, c],
          [a, c, l],
          [c, l, r],
          [b, c, r],
        ].forEach((t, j) =>
          tri(
            x,
            t,
            base.map((v) => v * [1.12, 1.02, 0.96, 0.84][j]),
          ),
        );
      }
      q = x.createLinearGradient(0, HZ - H * 0.12, 0, HZ + 10);
      q.addColorStop(0, css(rgb(m.mist), 0));
      q.addColorStop(1, css(rgb(m.mist), [0.7, 0.55, 0.4][k]));
      x.fillStyle = q;
      x.fillRect(0, HZ - H * 0.12, W, H * 0.12 + 20);
    });
    // the ground, in rows that get bigger towards us. at() turns a place on it into a place on the screen
    const at = (u, z) => [W / 2 + (u / z) * 744 * U, HZ + (H * 0.2) / z],
      rows = [14, 9, 6.4, 4.8, 3.7, 2.9, 2.3, 1.8, 1.4, 1.1, 0.85, 0.62, 0.42],
      [near, far] = m.ground.map(rgb);
    for (let j = 0; j < rows.length - 1; j++) {
      yield;
      for (let i = -22; i < 22; i++) {
        const wide = 0.52 * Math.max(1, rows[j] * 0.32),
          p = (a, b) => at((a + (hash(a, b) - 0.5) * 0.5) * wide, rows[b]),
          [a, b, c, d] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
        if (Math.max(b[0], c[0]) < -5 || Math.min(a[0], d[0]) > W + 5) continue;
        const base = mix(near, far, (1 - j / rows.length) * 0.9);
        tri(
          x,
          [a, b, c],
          base.map((v) => v * (0.9 + hash(i, j) * 0.22)),
        );
        tri(
          x,
          [a, c, d],
          base.map((v) => v * (0.84 + hash(i, j + 40) * 0.22)),
        );
      }
    }
    // a plant with its shadow falling towards us
    const plant = (name, X, z, unit) => {
      const [, Y] = at(0, z),
        { img, zoom, ground } = SCENERY.get(name, 'side'),
        s = unit / zoom;
      fall(x, img, X, Y, s, ground, 0.42, sx, m.shade);
      x.drawImage(daylight.of(img), X - s / 2, Y - s * ground, s, s);
      const mist = Math.max(0, (z - 3) * 0.1);
      if (mist > 0) {
        q = x.createLinearGradient(0, Y - unit * 2, 0, Y);
        q.addColorStop(0, css(rgb(m.mist), 0));
        q.addColorStop(1, css(rgb(m.mist), Math.min(0.6, mist)));
        x.fillStyle = q;
        x.fillRect(X - unit * 1.2, Y - unit * 2, unit * 2.4, unit * 2);
      }
    };
    const trees = LOOK[from].trees;
    for (const [i, u, z] of [
      [0, 0.03, 6.4],
      [1, 0.14, 7],
      [2, 0.25, 7.4],
      [0, 0.34, 7],
      [1, 0.75, 7.2],
      [2, 0.83, 6.6],
      [0, 0.92, 7],
      [1, 0.99, 6.2],
      [2, 0.08, 4.4],
      [0, 0.22, 4.9],
      [1, 0.89, 4.6],
      [2, 0.97, 3.9],
      [1, 0.01, 2.7],
      [0, 0.99, 2.45],
    ]) {
      plant(trees[i], W * u, z, (230 * U * (tall ? 0.72 : 1)) / z);
      yield;
    }
    for (let i = 0; i < 40; i++) {
      const z = 1.05 + hash(i, 7) * 3.6,
        X = W * ((i * 0.618) % 1);
      if (z < 2.4 && Math.abs(X - W * 0.6) < W * 0.28) continue;
      plant('tuft.' + from, X, z, (66 * U) / z);
      if (i % 4 === 0) yield;
    }
    yield;
    sun(420 * U, 0.16);
    // blurred leaves right in front of the lens, and dark corners
    const front = box(W / 14, H / 14),
      f = front.getContext('2d');
    f.scale(1 / 14, 1 / 14);
    for (const [u, turn, l] of [
      [-0.01, -1.0, 270],
      [0.02, -1.35, 240],
      [0.1, -1.7, 170],
      [1.01, -2.1, 270],
      [0.97, -1.75, 240],
      [0.88, -1.45, 160],
      [0.5, -1.5, 90],
      [0.36, -1.7, 80],
    ])
      SCENERY.frond(f, W * u, H * 1.02, turn, l * U, l * U * 0.16, ...daylight.AIR[from].leaf);
    const over = box(W / 3, H / 3),
      o = over.getContext('2d');
    o.scale(1 / 3, 1 / 3);
    o.imageSmoothingQuality = 'high';
    o.drawImage(front, 0, 0, W, H);
    const r = Math.hypot(W, H) / 2;
    q = o.createRadialGradient(W * 0.54, H * 0.5, r * 0.5, W * 0.5, H * 0.5, r * 1.1);
    q.addColorStop(0, 'rgba(14,6,34,0)');
    q.addColorStop(1, 'rgba(14,6,34,.66)');
    o.fillStyle = q;
    o.fillRect(0, 0, W, H);
    set = { kind, W, H, U, back, over, m, sx, HZ, tall };
  }
  // The shadow of something that stands between us and the sun
  const dark = new WeakMap();
  function fall(x, img, X, Y, s, ground, a, sx, col) {
    if (!dark.has(img)) {
      const c = box(48),
        q = c.getContext('2d');
      q.drawImage(img, 2, 2, 44, 44);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = col;
      q.fillRect(0, 0, 48, 48);
      dark.set(img, c);
    }
    x.save();
    x.translate(X, Y);
    x.transform(1, 0, ((sx - X) / 500) * 0.6, -0.4, 0, 0);
    x.globalAlpha = a;
    x.drawImage(dark.get(img), -s * 0.545, -s * (ground + 0.045), s * 1.09, s * 1.09);
    x.restore();
  }

  // t is how long it has been going. Returns false once it is over
  function draw(g, t, s) {
    if (t > LONG) return false;
    paintOn(s);
    const { W, H, U, back, over, m, sx, tall } = set,
      [img, low, wide, high, side] = bakery.get('low', s.kind),
      flies = FLYING.includes(s.kind),
      up = ease((t - HOLD) / (LONG - HOLD)),
      size = Math.min((W * (tall ? 0.8 : 0.6)) / wide, (H * (tall ? 0.52 : 0.72)) / high),
      X = W * (tall ? 0.56 : 0.61),
      Y = H * (tall ? 0.82 : 0.88) - (flies ? size * 0.1 : 0),
      p = Math.min(1, t / LAND),
      after = t - LAND,
      squash = flies || after < 0 ? 0 : 0.09 * Math.exp(-after * 9) * Math.cos(after * 26),
      breath = Math.sin(t * 4) * 0.006,
      zoom = 1 + ease(t / HOLD) * 0.05 + up * 0.25;
    s.at(s.lowFrom + LAND, () => {
      if (flies) sfx.flyby();
      else {
        sfx.boss();
        sfx.land();
      }
      s.jolt(flies ? 8 : 26);
      rumble(1, 220);
    });
    g.globalAlpha = 1 - up;
    g.save();
    // up: the ground drops away below us
    g.translate(X, H * 0.6 + up * H * 0.5);
    g.scale(zoom, zoom);
    g.translate(-X, -H * 0.6);
    if (up > 0) {
      // more sky, for above the picture
      g.fillStyle = m.sky[0];
      g.fillRect(-W, -H * 2, W * 3, H * 2 + 1);
    }
    g.drawImage(back, 0, 0, W, H);
    fall(
      g,
      img,
      X,
      Y + (flies ? size * 0.16 : 0),
      size,
      low,
      (flies ? 0.4 : 0.62) * p * (1 - up),
      sx,
      m.shade,
    );
    if (!flies && after > 0 && after < 0.9)
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * 6.283,
          d = size * (0.24 + 0.3 * ease(after * 1.6)),
          r = (16 + hash(i, 4) * 34) * U * (1 + after);
        g.fillStyle = css(rgb(m.mist), 0.34 * (1 - after / 0.9) * (1 - up));
        g.beginPath();
        for (const [u, v] of ring(8, r))
          g.lineTo(X + Math.cos(a) * d + u, Y + Math.sin(a) * d * 0.18 - after * 30 * U + v * 0.7);
        g.fill();
      }
    g.save();
    g.translate(
      X + (flies ? (1 - ease(p)) * W * 0.7 : 0),
      Y - (flies ? Math.sin(t * 5) * 7 * U : (1 - p * p) * H),
    );
    g.scale(-(1 + squash * 0.7), 1 - squash + breath);
    g.drawImage(img, -size * (0.5 + side), -size * low, size, size);
    g.restore();
    // the swarm: very small, and very brave
    const shiver = after > 0 && !still.matches ? 2.2 : 0;
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        d = Math.sqrt(hash(i, 1)) * (tall ? W * 0.13 : 92 * U),
        z = (54 + hash(i, 2) * 24) * U * (tall ? 0.8 : 1);
      g.drawImage(
        daylight.of(beeS[Math.floor(t * 28 + i) % 3]),
        W * (tall ? 0.24 : 0.18) + Math.cos(a) * d * 1.2 + rnd(shiver, -shiver) - z / 2,
        H * (tall ? 0.85 : 0.68) + Math.sin(a) * d * 0.8 + Math.sin(t * 6 + i) * 4 - z / 2,
        z,
        z,
      );
    }
    g.drawImage(over, 0, 0, W, H);
    g.restore();
    g.globalAlpha = 1;
    return true;
  }
  return {
    LONG,
    HOLD,
    draw,
    // Painting it takes a moment, so that happens while the name is still on the screen
    ready: (s) => paintOn(s, 5),
    end: () => (set = job = null),
  };
})();
