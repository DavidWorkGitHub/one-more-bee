// Nightmare mode. Whoever has won a run sees a red moon over the village. Tapping it turns the lights out, and from then
// on Play starts a nightmare: one life, enemies that hunt together, and bosses that get back up.
//
// A nightmare is a run like any other, with R.night set. M.night remembers whether the village is dark, the furthest
// anybody got, and how often it was finished.
//
//   the dark        is() and the helpers that draw it, in the village and on the maps
//   the enemies     spawn() and move(), called from game.js
//   the third wind  rise(), and one new attack for every boss
//   the page        openNight(), with the rules, the prize and the friends who lasted longest

const night = (() => {
  const T = Math.PI * 2,
    canvas = (w, h = w) => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      return c;
    };

  // ==== Progress ====
  const open = () => M.wins > 0,
    // is it dark right now? In a run that depends on the run, and in the village on the moon
    is = () => (R ? !!R.night : !!M.night.on && open());
  function check() {
    const n = M.night || {},
      whole = (v, most) => (Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0);
    M.night = {
      on: n.on ? 1 : 0,
      best: whole(n.best, 9999),
      wins: whole(n.wins, 99999),
      seen: n.seen ? 1 : 0,
    };
  }
  // The pages turn from green to purple as well. That only takes other colours, and another tile for the background
  let tile = 0;
  function dress() {
    const on = is();
    if (on && !tile) {
      tile = canvas(720, 600);
      SCENERY.mesh(tile.getContext('2d'), 0, 0, 720, 600, 104, () => SCENERY.rgb('#2a1036'), 0.13, 5, true);
      const small = canvas(80);
      moon(small.getContext('2d'), 40, 40, 37);
      for (const [name, c] of [
        ['--dark-facets', tile],
        ['--moon', small], // instead of the sun at the top of the screen
      ])
        document.documentElement.style.setProperty(name, `url(${c.toDataURL()})`);
    }
    document.body.classList.toggle('nm', on);
  }
  // The moon has been tapped
  function toggle() {
    M.night.on = M.night.on ? 0 : 1;
    M.night.seen = 1;
    save();
    if (M.night.on) sfx.thunder();
    home();
    paint();
    village.greet();
  }

  // ==== The dark ====
  // A copy of a picture as it looks by moonlight. Each one is made once
  const copies = new WeakMap();
  function dim(img) {
    if (!copies.has(img)) {
      const c = canvas(img.width, img.height),
        q = c.getContext('2d');
      q.drawImage(img, 0, 0);
      q.globalCompositeOperation = 'multiply';
      q.fillStyle = '#8f78b8';
      q.fillRect(0, 0, c.width, c.height);
      q.globalCompositeOperation = 'destination-in';
      q.drawImage(img, 0, 0);
      copies.set(img, c);
    }
    return copies.get(img);
  }
  // Soft light in some colour, as [red, green, blue]
  const lamps = {};
  const lamp = (rgb) =>
    (lamps[rgb] ??= (() => {
      const c = canvas(128),
        q = c.getContext('2d'),
        s = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [at, a] of [
        [0, 1],
        [0.35, 0.42],
        [0.7, 0.1],
        [1, 0],
      ])
        s.addColorStop(at, `rgba(${rgb},${a})`);
      q.fillStyle = s;
      q.fillRect(0, 0, 128, 128);
      return c;
    })());
  function shine(c, x, y, r, rgb, a = 1) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = a;
    c.drawImage(lamp(rgb), x - r, y - r, r * 2, r * 2);
    c.restore();
  }
  const FIRE = [255, 110, 24],
    GLOW = [255, 176, 70],
    BLOOD = [255, 38, 20];
  // Two angry eyes that glow. s is about half as wide as they are
  const stare = () =>
    (stare.img ??= (() => {
      const c = canvas(160, 96),
        q = c.getContext('2d');
      q.globalAlpha = 0.75;
      q.drawImage(lamp(BLOOD), 8, -24, 144, 144);
      q.globalAlpha = 1;
      for (const k of [-1, 1]) {
        q.fillStyle = '#ff4426';
        q.beginPath();
        q.moveTo(80 + k * 8, 53);
        q.lineTo(80 + k * 36, 35);
        q.lineTo(80 + k * 31, 59);
        q.closePath();
        q.fill();
        q.fillStyle = '#ffe0a8';
        q.beginPath();
        q.arc(80 + k * 23, 49, 4.4, 0, T);
        q.fill();
      }
      return c;
    })());
  const eyes = (c, x, y, s) => c.drawImage(stare(), x - s * 2, y - s * 1.2, s * 4, s * 2.4);

  // ==== The moon ====
  // A cut ball with craters, lit from the top left and nearly dark on the other side
  const LIT = [-0.5, 0.56, 0.66],
    SKIN = ['#1f040e', '#4d0918', '#8f1420', '#c62722', '#ec4a2c', '#ff8a55'],
    // where each crater is, and its size
    HOLES = [
      [-0.36, 0.28, 0.3],
      [0.34, 0.42, 0.17],
      [0.2, -0.2, 0.24],
      [-0.3, -0.42, 0.15],
      [0.62, 0.02, 0.13],
      [-0.02, 0.7, 0.12],
      [-0.72, -0.12, 0.13],
      [0.3, -0.66, 0.12],
      [-0.06, 0.04, 0.09],
      [0.06, -0.52, 0.07],
      [-0.55, 0.62, 0.09],
    ];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    minus = (a, b) => a.map((v, i) => v - b[i]),
    unit = (v) => v.map((q) => q / Math.hypot(...v)),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    hash = (i) => {
      const v = Math.sin(i * 127.1) * 43758.5453;
      return v - Math.floor(v);
    };
  // A ball of triangles that are all about the same size: a twenty-sided die, with every side split a few times
  function ball(times) {
    const q = (1 + Math.sqrt(5)) / 2,
      pairs = [
        [-1, q],
        [1, q],
        [-1, -q],
        [1, -q],
      ],
      at = [
        ...pairs.map(([a, b]) => [a, b, 0]),
        ...pairs.map(([a, b]) => [0, a, b]),
        ...pairs.map(([a, b]) => [b, 0, a]).sort((a, b) => b[0] - a[0] || a[2] - b[2]),
      ],
      // three corners for each side, counted from 0 to b
      sides = '0b5 051 017 07a 0ab 159 5b4 ba2 a76 718 394 342 326 368 389 495 24b 62a 867 981'.split(' ');
    let faces = sides.map((f) => [...f].map((i) => unit(at[parseInt(i, 16)])));
    const mid = (a, b) => unit(a.map((v, i) => v + b[i]));
    while (times--)
      faces = faces.flatMap(([a, b, c]) => {
        const [d, e, f] = [mid(a, b), mid(b, c), mid(c, a)];
        return [
          [a, d, f],
          [d, b, e],
          [f, e, c],
          [d, e, f],
        ];
      });
    return faces;
  }
  // wide dark patches, like the seas on the real one
  const sea = ([x, y, z]) =>
    Math.sin(x * 2.7 + 1.3) * Math.cos(y * 2.3 - 0.4) + 0.5 * Math.sin(y * 4.4 + z * 3 + x) > 0.35;
  function moon(c, x, y, r) {
    const { ramp } = SCENERY,
      clamp = (v) => Math.max(0, Math.min(0.999, v)),
      tone = (n, i) =>
        clamp(
          0.13 +
            0.76 * Math.max(0, dot(n, LIT)) ** 0.85 +
            0.1 * (1 - n[2]) -
            (sea(n) ? 0.14 : 0) +
            (hash(i) - 0.5) * 0.09,
        ),
      face = (pts, t) => {
        const [p, q, s] = ramp(SKIN, clamp(t));
        c.fillStyle = c.strokeStyle = `rgb(${p | 0},${q | 0},${s | 0})`;
        c.beginPath();
        for (const [X, Y] of pts) c.lineTo(x + X * r, y - Y * r);
        c.closePath();
        c.fill();
        c.stroke();
      };
    c.lineWidth = r * 0.008;
    c.lineJoin = 'round';
    ball(2).forEach((f, i) => {
      let n = unit(cross(minus(f[1], f[0]), minus(f[2], f[0])));
      if (dot(n, f[0]) < 0) n = n.map((v) => -v);
      if (n[2] > -0.02) face(f, tone(n, i));
    });
    HOLES.forEach(([X, Y, s], h) => {
      const d = [X, Y, Math.sqrt(1 - X * X - Y * Y)],
        u = unit(cross([0, 1, 0], d)),
        w = cross(d, u),
        n = s > 0.2 ? 11 : 8,
        ring = (k) =>
          Array.from({ length: n }, (_, i) => {
            const a = (i / n) * T + h,
              q = s * k * (0.93 + 0.14 * hash(i + h * 9));
            return unit(d.map((v, j) => v + (u[j] * Math.cos(a) + w[j] * Math.sin(a)) * q));
          }),
        [out, rim, low] = [ring(1.24), ring(1), ring(0.66)],
        base = tone(d, h);
      out.forEach((_, i) => {
        const j = (i + 1) % n,
          m = unit(rim[i].map((v, k) => v + rim[j][k])),
          lit = dot(
            unit(
              minus(
                m,
                d.map((v) => v * dot(m, d)),
              ),
            ),
            LIT,
          );
        face([out[i], out[j], rim[j], rim[i]], base + lit * 0.24 + 0.05); // the bank around it
        face([rim[i], rim[j], low[j], low[i]], base - lit * 0.34 - 0.1); // and the wall inside
      });
      face(low, base - 0.16);
      low.forEach((p, i) => i % 2 && face([p, low[(i + 1) % n], d], base - 0.2));
    });
  }

  // ==== On the maps ====
  // Turns a finished map into the same place at night
  function dusk(c, w, h) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'color';
    c.globalAlpha = 0.5;
    c.fillStyle = '#4b2a86';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 1;
    c.fillStyle = '#7c6396';
    c.fillRect(0, 0, w, h);
    c.restore();
  }
  // Everything the swarm doesn't light up itself is hard to see, apart from the eyes
  const gloom = () =>
    (gloom.img ??= mk(256, (q) => {
      const s = q.createRadialGradient(128, 128, 26, 128, 128, 128);
      s.addColorStop(0, 'rgba(14,3,30,0)');
      s.addColorStop(0.5, 'rgba(14,3,30,.3)');
      s.addColorStop(1, 'rgba(14,3,30,.52)');
      q.fillStyle = s;
      q.fillRect(0, 0, 256, 256);
    }));
  function veil(t) {
    const r = (G.reach || 60) + 300,
      x = G.x - r,
      y = G.y - r;
    g.drawImage(gloom(), x, y, r * 2, r * 2);
    g.fillStyle = 'rgba(14,3,30,.52)';
    g.fillRect(-5, -5, WW + 10, y + 5);
    g.fillRect(-5, y + 2 * r, WW + 10, WH);
    g.fillRect(-5, y, x + 5, 2 * r);
    g.fillRect(x + 2 * r, y, WW, 2 * r);
    if (!picture.light) shine(g, G.x, G.y, (G.rad || 20) + 170, GLOW, 0.3 + 0.03 * Math.sin(t * 7));
    for (const w of G.ws) {
      if (w.born > 0 || w.gone) continue;
      const s = (w.champ ? w.size : 100) * 0.1,
        // a pack stares harder just before it jumps
        big = w.pack?.st === 'ready' ? 1.35 + 0.2 * Math.sin(t * 40) : 1;
      eyes(g, w.x + (w.f ? -s : s) * 1.9, w.y - s * 1.3, s * big);
    }
    const b = G.boss;
    if (b?.third && b.gone === undefined && !(b.up > 0.4))
      shine(g, b.x, b.y, BOSSES[b.kind].size * 0.8, BLOOD, b.low ? 0.12 : 0.36 + 0.08 * Math.sin(t * 6));
  }
  // Sparks that rise from the ground, on a screen of w by h
  function embers(c, t, w, h, n = 24) {
    for (let i = 0; i < n; i++) {
      const y = h - (((i * 97.3 + t * (13 + (i % 5) * 5)) % (h + 30)) + 30) + 15,
        x = (((i * 137.5 + Math.sin(t * 0.7 + i) * 22) % w) + w) % w,
        r = 5 + (i % 3) * 3;
      c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i * 1.7);
      c.drawImage(lamp(i % 4 ? FIRE : BLOOD), x - r, y - r, r * 2, r * 2);
    }
    c.globalAlpha = 1;
  }

  // ==== The enemies ====
  const alive = (w) => w.hp > 0 && G.ws.includes(w);
  // Wasps arrive in packs, and everybody else on their own. Gives back how many came
  function spawn() {
    const k = enemyKind();
    wasp(null, null, k);
    if (k !== 'wasp') return 1;
    const first = G.ws.at(-1),
      n = R.day < 5 ? 2 : R.day < 9 ? 3 : 4,
      pack = { list: [first], st: 'stalk', t: 2.2, a: rnd(T), side: Math.random() < 0.5 ? 1 : -1 };
    for (let i = 1; i < n; i++) {
      const a = (i / n) * T;
      wasp(first.x + Math.cos(a) * 42, first.y + Math.sin(a) * 42);
      G.ws.at(-1).born = first.born + i * 0.12;
      pack.list.push(G.ws.at(-1));
    }
    pack.size = n;
    for (const w of pack.list) w.pack = w.was = pack;
    return n;
  }
  // Moves an enemy in its own way, if it has one here. d is how far away the swarm is, in the direction dx, dy
  function move(w, dx, dy, d, dt) {
    w.dodge = (w.dodge || 0) - dt;
    w.slip = (w.slip || 0) - dt;
    if (w.k === 'wasp' && w.pack) return hunt(w, dx, dy, d, dt);
    if (w.k === 'beetle') return ram(w, dx, dy, d, dt);
    if (w.k === 'fly') sidestep(w, dx, dy, d);
    return false;
  }
  // An enemy has been beaten. Was that the whole pack in one go? And was it a beetle that had no breath left?
  function beaten(w) {
    if (w.k === 'beetle' && w.tired) tallyAdd('spent');
    const P = w.pack || w.was;
    if (!P || !(G.dash > 0)) return;
    if (P.dash !== G.dashes) [P.dash, P.down] = [G.dashes, 0];
    if (++P.down === P.size && P.size > 1) earn('pack');
  }
  // A pack flies circles around the swarm, stops for a moment, and then all of them jump at once
  function hunt(w, dx, dy, d, dt) {
    const P = w.pack,
      list = P.list.filter(alive);
    P.list = list;
    if (list.length < 2) {
      w.pack = null;
      return false;
    }
    if (list[0] === w) {
      // the first one leads
      P.t -= dt;
      P.a += dt * 0.55 * P.side;
      const near = list.every((o) => Math.hypot(o.x - G.x, o.y - G.y) < G.rad + 260);
      if (P.st === 'stalk' && P.t <= 0 && (near || P.t < -3)) {
        P.st = 'ready';
        P.t = 0.5;
        sfx.aim();
      } else if (P.st === 'ready' && P.t <= 0) {
        P.st = 'jump';
        P.t = 0.72;
        for (const o of list) {
          const [x, y] = [G.x - o.x, G.y - o.y],
            l = Math.hypot(x, y) || 1;
          [o.vx, o.vy] = [x / l, y / l];
        }
        sfx.flyby();
      } else if (P.st === 'jump' && P.t <= 0) {
        P.st = 'stalk';
        P.t = rnd(2.8, 1.9);
      }
    }
    w.kx *= 0.92;
    w.ky *= 0.92;
    let vx = 0,
      vy = 0;
    if (P.st === 'jump' && w.cd < 0.4) [vx, vy] = [w.vx * 430, w.vy * 430];
    else if (P.st === 'stalk' || w.cd > 0.4) {
      const a = P.a + (list.indexOf(w) / list.length) * T,
        x = G.x + Math.cos(a) * (G.rad + 150) - w.x,
        y = G.y + Math.sin(a) * (G.rad + 150) - w.y,
        l = Math.hypot(x, y) || 1,
        v = Math.min(w.cd > 0.4 ? 60 : 215, l * 4);
      [vx, vy] = [(x / l) * v, (y / l) * v];
    }
    w.x += (vx + w.kx) * dt;
    w.y += (vy + w.ky + Math.sin(w.w) * 14) * dt;
    return true;
  }
  // A beetle lowers its head, charges, and then has to catch its breath. That is when its shell doesn't help
  function ram(w, dx, dy, d, dt) {
    w.kx *= 0.92;
    w.ky *= 0.92;
    w.t -= dt;
    let v = 0;
    if (w.st === 'aim') {
      if (w.t <= 0) {
        w.st = 'charge';
        w.t = 0.62;
        sfx.rush();
      }
    } else if (w.st === 'charge') {
      v = 560;
      if (w.t <= 0) {
        w.st = 'spent';
        w.t = 1.6;
      }
    } else if (w.st === 'spent') {
      if (w.t <= 0) {
        w.st = 'hover';
        w.t = 1.5;
      }
    } else {
      w.vx = dx / d;
      w.vy = dy / d;
      v = w.cd > 0 ? 14 : 62 + R.day * 2.5;
      if (w.t <= 0 && w.cd <= 0 && d < 340) {
        w.st = 'aim';
        w.t = 0.7;
        sfx.aim();
      }
    }
    w.x = Math.max(14, Math.min(WW - 14, w.x + (w.vx * v + w.kx * 0.45) * dt));
    w.y = Math.max(66, Math.min(WH - 14, w.y + (w.vy * v + w.ky * 0.45) * dt));
    return true;
  }
  // A dragonfly steps out of the way of a dash. It can't do that twice in a row
  function sidestep(w, dx, dy, d) {
    if (!(G.dash > 0) || w.dodge > 0 || d > G.rad + 150) return;
    if (-(dx * G.dx + dy * G.dy) / d < 0.55) return;
    const side = Math.random() < 0.5 ? 1 : -1;
    w.dodge = 2.8;
    w.slip = 0.3;
    w.st = 'hover';
    w.kx = -G.dy * side * 760;
    w.ky = G.dx * side * 760;
    say(w.x, w.y - 26, 'Missed me!', '#e3c8ff');
  }

  // ==== The third wind ====
  const LAST_WORDS = {
    hornet: 'You think that hurt? BZZZZT!',
    weaver: 'Oh no, dear. I was only resting my eyes.',
    mantis: 'You only cut one of me.',
    sarge: 'I did not say you could WIN!',
    queen: 'A queen decides when it is over.',
    rime: 'The night is mine. And so is the cold.',
    toad: 'I am not full yet. I am never full.',
    king: 'Right. NOW I am cross.',
    bear: 'You woke me up. TWICE.',
  };
  // Called when a boss has nothing left. The first time it gets back up, with red eyes and something new
  function rise(b) {
    if (b.third || b.mini) return false;
    b.third = 1;
    b.max *= 0.45;
    b.hp = b.max;
    b.rage = 2;
    b.vol = 0;
    b.deck = [];
    b.link = false;
    for (const w of G.ws) burst(w.x, w.y, 1.2);
    for (const bag of ['ws', 'sh', 'fall', 'waves', 'march', 'webs', 'ice', 'lanes']) G[bag] = [];
    burst(b.x, b.y, 3, '#ffe36b');
    G.shake = 0.35;
    sfx.boss();
    b.act = wake(b);
    b.act.next();
    return true;
  }
  function* wake(b) {
    b.up = 0;
    b.fade = false;
    b.show = 1;
    b.tired = 0;
    b.ward = 1;
    if (b.kind === 'king') b.ball = 0;
    G.call = null;
    // it lies there, and it goes very quiet
    b.low = 1;
    yield* hold(b, 'dizzy', 1.7);
    b.low = 0;
    G.call = { text: 'THIRD WIND', col: ['#5c0a14', '#ff5a3c'], t: 0 };
    say(b.x, b.y - 64, LAST_WORDS[b.kind], '#ff8a7a');
    G.shake = 0.6;
    rumble(1, 420);
    sfx.thunder();
    sfx.growl();
    yield* hold(b, 'roar', 1.5, (dt, part) => {
      const p = seek(b);
      if (p.d > 270 || G.dash > 0) return;
      G.x += p.dx * 330 * (1 - part) * dt;
      G.y += p.dy * 330 * (1 - part) * dt;
    });
    yield* ATTACKS.third(b);
  }
  const chase = (ahead = 0.3) => [G.x + G.vx * ahead, G.y + G.vy * ahead];
  // One new attack each. See bosses.js for how they are written
  const THIRD = {
    // the stripes turn like the hand of a clock. Fly round with them
    hornet: {
      name: 'AGAINST THE CLOCK',
      *go(b) {
        yield* hold(b, 'rise', 0.4, (_, part) => (b.up = part));
        const [x, y] = [G.x, G.y],
          from = rnd(T),
          turn = Math.random() < 0.5 ? 0.36 : -0.36;
        for (let i = 0; i < 11; i++) {
          lane(x, y, from + i * turn, { half: 30, wait: 0.95, bite: 1.4, look: 'boss' });
          yield* vanish(b, 0.25);
        }
        yield* vanish(b, 0.8);
        yield* plunge(b);
      },
    },
    // threads across the whole map like squared paper, and then on the lines in between
    weaver: {
      name: 'SQUARED PAPER',
      *go(b) {
        const gap = 168;
        for (let k = 0; k < 3; k++) {
          const off = (k % 2) * gap * 0.5 + gap * 0.25,
            o = { half: 17, wait: 1.2, bite: 1.2, look: 'thread' };
          for (let x = off; x < WW; x += gap) lane(x, WH / 2, 1.571, o);
          for (let y = skyline() + off; y < WH; y += gap) lane(WW / 2, y, 0, o);
          sfx.aim();
          yield* hold(b, 'glow', 0.75);
          if (G.ws.length < 5) {
            wasp(b.x + 50, b.y + 30, 'spider');
            G.ws.at(-1).born = 0.5;
          }
          yield* hold(b, 'call', 0.5);
        }
        yield* jump(b, 2, 1);
      },
    },
    // two blades that close in from both sides, and one more straight through the middle
    mantis: {
      name: 'SNIP! SNIP! SNIP!',
      *go(b) {
        burst(b.x, b.y, 2.4, '#a5e06a');
        for (let k = 0; k < 3; k++) {
          const [x, y] = [G.x, G.y],
            a = rnd(T);
          for (let i = 0; i < 4; i++) {
            for (const s of [-1, 1]) {
              const far = s * (265 - i * 62);
              lane(x - Math.sin(a) * far, y + Math.cos(a) * far, a, { half: 26, wait: 0.85, bite: 1.3 });
            }
            yield* vanish(b, 0.24);
          }
          lane(...chase(0.15), a + 1.571, { half: 34, wait: 0.75, bite: 1.5 });
          yield* vanish(b, 0.85);
        }
        const { a } = seek(b);
        [b.x, b.y] = onMap(G.x + Math.cos(a) * 140, G.y + Math.sin(a) * 140);
        b.up = 0;
        b.show = 0;
        yield* cut(b, { far: 255, half: 1.15, time: 0.9, bite: 2 });
      },
    },
    // no more gaps to wait for: a row every moment, and stingers that follow the swarm
    sarge: {
      name: 'NO MORE RULES',
      *go(b) {
        for (let i = 0; i < 7; i++) {
          row(i % 2 === 0, i % 4 < 2 ? 1 : -1);
          sfx.whistle();
          for (let k = 0; k < 3; k++) {
            drop(...chase(), 0.9, 'sting');
            yield* hold(b, 'call', 0.27);
          }
        }
        yield* hold(b, 'call', 1);
      },
    },
    // four arms of stingers that keep changing their mind
    queen: {
      name: 'MIDNIGHT CROWN',
      *go(b) {
        let next = 0,
          turn = 1,
          flip = 1.1,
          a = rnd(T),
          n = 0;
        yield* hold(b, 'spin', 4.6, (dt) => {
          if ((flip -= dt) < 0) {
            flip = rnd(1.2, 0.8);
            turn *= -1;
            closeIn({ n: 18, gap: 7, far: 300, v: 165 });
            sfx.aim();
          }
          if ((next -= dt) > 0) return;
          next = 0.15;
          a += turn * 0.17;
          for (let k = 0; k < 4; k++) shot(b, a + k * 1.571, 180);
          if (n++ % 3 === 0) sfx.shard();
        });
      },
    },
    // ice falls wherever the swarm is going next, so it must never fly in a straight line
    rime: {
      name: 'BLACK ICE',
      *go(b) {
        let next = 0,
          ring = 0.8,
          n = 0;
        yield* hold(b, 'cast', 4.4, (dt) => {
          if ((ring -= dt) < 0) {
            ring = 1.25;
            shards(b, 9);
            sfx.shard();
          }
          if ((next -= dt) > 0) return;
          next = 0.2;
          pour(...chase(0.5), 0.8, 'ice', n++ % 2);
        });
      },
    },
    // he can't stop jumping, and every landing makes leaves fly
    toad: {
      name: 'LEAP YEAR',
      *go(b) {
        for (let i = 0; i < 4; i++) {
          yield* jump(b, 1, 2);
          const a = rnd(T);
          for (let k = 0; k < 11; k++) shot(b, a + (k / 11) * T, 190, 'leaf');
          yield* hold(b, 'idle', 0.35);
        }
        say(b.x, b.y - 74, 'Again! AGAIN!', '#d8f29a');
        sfx.burp();
      },
    },
    // the snowball gets faster with every wall, and knocks snow off the trees
    king: {
      name: 'SNOWBALL EFFECT',
      *go(b) {
        b.ball = 3;
        const p = seek(b);
        [b.vx, b.vy] = [p.dx, p.dy];
        sfx.aim();
        yield* hold(b, 'aim', 0.9);
        sfx.rush();
        let v = 430;
        const bounce = (k) => {
          b[k] *= -1;
          v = Math.min(780, v + 50);
          G.shake = 0.2;
          sfx.smash();
          burst(b.x, b.y, 1.8, '#ffffff');
          shards(b, 4);
          scatter(2, 'ball', { from: 60, far: 170, wait: 0.95 });
        };
        yield* hold(b, 'roll', 4.2, (dt) => {
          b.x += b.vx * v * dt;
          b.y += b.vy * v * dt;
          b.step = (b.step || 0) + dt * 9;
          if ((b.x < 62 && b.vx < 0) || (b.x > WW - 62 && b.vx > 0)) bounce('vx');
          if ((b.y < 112 && b.vy < 0) || (b.y > WH - 62 && b.vy > 0)) bounce('vy');
        });
      },
    },
    // claws that reach across the whole map, from wherever he stands
    bear: {
      name: 'NO MORE NAPS',
      *go(b) {
        for (let i = 0; i < 5; i++) {
          const { a } = seek(b);
          for (const k of [-1, 0, 1])
            lane(b.x, b.y, a + k * 0.62, { half: 27, wait: 0.95, bite: 1.4, look: 'claw' });
          yield* hold(b, 'toss', 0.95);
          thud(b, '#ffd27a');
          ripple(b.x, b.y);
          if (i % 2) scatter(4, 'pot', { from: 70, far: 210, wait: 0.95 });
          yield* hold(b, 'call', 0.45);
        }
        yield* cut(b, { far: 330, half: 1.1, time: 1, bite: 2 });
      },
    },
  };
  ATTACKS.third = function* (b) {
    const { name, go } = THIRD[b.kind];
    b.ward = 1;
    G.call = { text: name, col: ['#5c0a14', '#ff5a3c'], t: 0 };
    sfx.thunder();
    yield* hold(b, 'glow', 0.8);
    yield* go(b);
    b.up = 0;
    b.ward = 0;
    b.tired = 1;
    if (b.kind === 'king') b.ball = 0;
    say(b.x, b.y - 64, 'Worn out! Get in there!', '#ffe36b');
    yield* hold(b, 'dizzy', 2.2);
    b.tired = 0;
    if (b.kind === 'king') yield* pack(b);
  };

  // ==== The end of a run ====
  // How much more royal jelly a nightmare pays
  const PAY = 0.5;
  // Remembers how far it went. Gives back a line for the results
  function end(done, win) {
    const n = M.night,
      best = done > n.best,
      was = n.best;
    n.best = Math.max(n.best, done);
    if (win) n.wins++;
    save();
    const list = friends.nights(),
      at = list.findIndex((r) => r.me),
      ahead = list[at - 1];
    return `<p><b>${best ? (was ? 'Your longest nightmare yet!' : 'Your first nightmare!') : `Your longest nightmare is ${plural(was, 'day')}.`}</b>${
      ahead
        ? ` ${ahead.name} lasted ${plural(ahead.days, 'day')}.`
        : list.length > 1 && at === 0
          ? ' Nobody you know has lasted longer.'
          : ''
    }</p>`;
  }

  return {
    open,
    is,
    check,
    dress,
    toggle,
    dim,
    shine,
    eyes,
    moon,
    dusk,
    veil,
    embers,
    spawn,
    move,
    beaten,
    rise,
    end,
    PAY,
    THIRD,
    FIRE,
    GLOW,
    BLOOD,
  };
})();

// ==== Its page ====
// The whole set, on a bee
const NIGHT_SET = { hat: 'nightmare', face: 'nightmare', wings: 'nightmare', coat: 'nightmare' };
function openNight() {
  mode = 'form';
  const { best, wins } = M.night,
    list = friends.nights();
  panel(
    `<div class="row sp wallhead slim"><h2>Nightmare</h2><div class="row"><button id="b_shut">Back<small> to the village</small></button></div></div>
 <div class="rushpage nightpage"><div>
 <p class="lead">The same ten days. Only now it's dark, and they know you're coming.</p>
 <div class="row"><button class="go" id="n_go">Start the nightmare</button></div>
 <ul class="rules"><li><b>One life.</b> Your spare queen stays at home, and bees you lose to a boss don't come back.</li><li><b>They hunt.</b> Wasps attack in packs, beetles charge, and dragonflies dodge.</li><li><b>Third wind.</b> Beat a boss, and it gets back up with an attack you've never seen.</li><li>${Math.round(night.PAY * 100)}% more royal jelly.</li></ul>
 <section><h3>Who lasted longest?</h3>${
   list.length
     ? `<ol class="board">${list
         .map(
           (r, i) =>
             `<li class="${r.me ? 'me' : ''}" style="--m:${DAY_ICON[i] || '#8f7a99'}"><b class="place">${i + 1}</b>${palPic(r.wear)}<span><b>${r.name}</b><small>${r.wins ? `Got out ${r.wins === 1 ? 'once' : plural(r.wins, 'time')}` : 'Still dreaming'}</small></span><b class="points">${plural(r.days, 'day')}</b></li>`,
         )
         .join('')}</ol>`
     : '<p>Nobody yet. Somebody has to go first.</p>'
 }</section>
 </div><div>
 <section class="prize"><h3>The nightmare bee</h3><div class="fitting"><canvas id="n_bee" width="440" height="440" style="--f:#b02034" role="img" aria-label="A purple bee with horns, fangs and red eyes"></canvas></div><p>${wins ? 'All yours. Put it on in the shop, or only the horns.' : 'Get through all ten days to win the horns, the eyes, the wings and the coat. There is no other way.'}</p>${wins ? '<div class="row"><button id="n_wear">Wear all of it</button></div>' : best ? `<p>Your longest nightmare: ${plural(best, 'day')} of ${DAYS}.</p>` : ''}</section>
 </div></div>`,
    1,
    'night',
  );
  palPics();
  viewer.show($('n_bee'), (flap) => MODELS.bee(flap, OUTFITS.look(NIGHT_SET)), { zoom: 0.225, up: 0.5 });
  $('b_shut').onclick = () => pages.turn(home);
  $('n_go').onclick = (e) => begin(e.currentTarget, () => newRun({ night: true }));
  if ($('n_wear'))
    $('n_wear').onclick = (e) => {
      for (const slot in NIGHT_SET) wear(slot, NIGHT_SET[slot]);
      sfx.prize('mythic');
      e.currentTarget.textContent = 'Looking terrifying';
      e.currentTarget.disabled = true;
    };
}
