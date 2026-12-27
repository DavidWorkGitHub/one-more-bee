// Brings the bosses to life. bossacts.js has the clips, drawn ahead of time by the background workers, and this file
// picks the picture for each moment. It also leans, squashes and shakes the boss, and shows it arrive, get hit, get
// angry and get sent flying. None of it changes how a fight plays: it only ever looks at the boss.

const acting = (() => {
  const ready = new Set(); // clips with every picture finished, such as 'bear.roar'
  let cast = '';
  const lamp = () => (daylight.on ? [1] : []); // lit pictures have a name of their own
  return {
    // Gets the clips of these bosses drawn, and lets go of the others. Called the evening before a fight
    prepare(kinds) {
      if (cast === kinds.join()) return;
      cast = kinds.join();
      bakery.drop((what) => ['act', 'low'].includes(what[0]) && !kinds.includes(what[1]));
      for (const name of ready) if (!kinds.includes(name.split('.')[0])) ready.delete(name);
      for (const kind of kinds)
        for (const name in ACTS[kind])
          Promise.all(
            Array.from({ length: ACTS[kind][name].n }, (_, i) =>
              bakery.want(false, 'act', kind, name, i, ...lamp()),
            ),
          ).then(() => cast.split(',').includes(kind) && ready.add(kind + '.' + name));
      if (daylight.on) for (const kind of kinds) if (LOW_POSE[kind]) bakery.want(false, 'low', kind);
      bakery.finish();
    },
    // Who could be waiting tomorrow, or today
    ahead() {
      if (!R) return;
      if (R.rush) return this.prepare(rush.cast());
      if (bossDay() || (G && G.boss)) this.prepare([bossKind()]);
      else {
        const lair = R.offer?.find((o) => o.foe)?.foe;
        if (lair) this.prepare([lair]);
      }
    },
    has: (kind, name) => ready.has(kind + '.' + name),
    pic: (kind, name, i) => bakery.peek('act', kind, name, i, ...lamp())?.[0],
    // The same boss with or without the light
    again() {
      const kinds = cast ? cast.split(',') : [];
      cast = '';
      ready.clear();
      bakery.drop((what) => what[0] === 'act');
      if (kinds.length) this.prepare(kinds);
    },
  };
})();
// A still picture to show until the clips are ready, going by what the boss is doing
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
  if (LAST_THREE.includes(b.kind)) return bakery.get('frames', b.kind)[0];
  return beat(hornetS(), 40);
}

// ==== What the boss looks like right now ====
const FLYING = ['hornet', 'queen', 'rime', 'sarge'];
const ENTRANCE = 0.62, // seconds for it to arrive
  WRATH = 0.85, // and to lose its temper
  FAREWELL = 1.45; // and to be sent flying, after it is beaten

function clipOf(b, look) {
  const has = (name) => ACTS[b.kind][name] && acting.has(b.kind, name) && name,
    // Barnaby has a picture for each size of snowball, and the machine loses its roof
    sized = b.kind === 'king' ? b.ball || 0 : b.kind === 'machine' && b.rage > 1 ? 2 : '';
  if (look.wrath < WRATH && ['chase', 'run', 'rest'].includes(b.st)) {
    const roar = has('roar') || has('call' + sized) || has('call') || has('cast');
    if (roar) return roar;
  }
  // a boss that opens its mouth wide does that to warn, and the others raise something sharp
  if (b.kind === 'toad' && ['warn', 'belch'].includes(b.st)) return has('gape');
  for (const cue of CUES[b.st] || []) {
    const name = has(cue + sized) || has(cue);
    if (name) return name;
  }
  if (b.kind === 'king' && !b.ball) return has('dizzy');
  return (look.speed < 14 && (has('idle' + sized) || has('idle'))) || has('move' + sized) || has('move');
}
function pictureOf(b, look, now) {
  const name = clipOf(b, look);
  if (!name) return [bossPic(b, now), 1];
  const { n, ms, once, hold = 1, fit, gait } = ACTS[b.kind][name];
  if (look.clip !== name) {
    look.clip = name;
    look.since = 0;
  }
  let i;
  if (gait) i = Math.floor((look.gone / gait) * n) % n;
  else if (fit) i = Math.floor((1 - Math.max(0, b.t) / b.T) * n);
  else {
    i = Math.floor((look.since * 1000) / ms);
    if (once && i >= n) i = n - hold + ((i - n) % hold);
    else i %= n;
  }
  const img = acting.pic(b.kind, name, Math.max(0, Math.min(n - 1, i)));
  return img ? [img, SHOT[b.kind][2]] : [bossPic(b, now), 1];
}
// Follows the boss about, and keeps everything that has to move smoothly from one frame to the next
function follow(b, dt) {
  const look = (b.look ??= {
    x: b.x,
    y: b.y,
    vx: 0,
    vy: 0,
    speed: 0,
    gone: 0, // how far it has walked
    clock: 0,
    since: 0, // seconds in this clip
    age: 0,
    face: b.f ? -1 : 1,
    lean: 0,
    sq: 0, // above 0 is stretched tall, and below 0 is squashed flat
    sv: 0,
    hit: 9, // seconds since it was last hit
    wrath: 9, // seconds since it lost its temper
    struck: b.struck,
    landed: b.landed,
    rage: b.rage,
    ghosts: [],
    puffs: [],
    dust: 0,
  });
  // this can't wait, because the game stands still for a moment when a hit lands
  if (look.struck !== b.struck) {
    look.struck = b.struck;
    look.hit = 0;
    look.sv -= 4.2;
  }
  if (dt <= 0) return look;
  const dx = b.x - look.x,
    dy = b.y - look.y,
    far = Math.hypot(dx, dy),
    k = Math.min(1, dt * 14),
    flies = FLYING.includes(b.kind);
  look.x = b.x;
  look.y = b.y;
  if (far < 60) {
    look.vx += (dx / dt - look.vx) * k;
    look.vy += (dy / dt - look.vy) * k;
    // legs can only go so fast
    look.gone += Math.min(far, dt * 270);
  }
  look.speed = Math.hypot(look.vx, look.vy);
  // about to run: the feet are already going
  if (b.st === 'aim' && b.kind === 'king') look.gone += dt * 170;
  look.clock += dt;
  look.since += dt;
  look.hit += dt;
  look.wrath += dt;
  const before = look.age;
  look.age += dt;
  // turns round quickly, without ever going flat like paper
  const way = b.f ? -1 : 1;
  if (look.face * way < 0) look.face = way * 0.55;
  look.face += (way - look.face) * Math.min(1, dt * 13);

  if (look.landed !== b.landed) {
    look.landed = b.landed;
    look.sv = -8.5;
  }
  if (b.rage && look.rage !== b.rage) {
    look.rage = b.rage;
    look.wrath = 0;
    look.since = 0;
    look.sv = 5;
  }
  if (look.st !== b.st) {
    if (b.st === 'rush' || b.st === 'cut') look.sv += flies ? -2.5 : 3;
    if (b.st === 'leap') look.sv = 7;
    look.st = b.st;
  }
  // it lands at the start of the fight, and the ground feels it
  if (!flies && before < ENTRANCE && look.age >= ENTRANCE) {
    look.sv = -8.5;
    burst(b.x, b.y + 34, 2.6, '#ffffff');
    G.shake = Math.max(G.shake, 0.22);
    sfx.land();
  }
  look.sv += (-look.sq * 300 - look.sv * 15) * dt;
  look.sq = Math.max(-0.3, Math.min(0.3, look.sq + look.sv * dt));

  // which way it leans, as an angle with its nose down above 0
  const ahead = look.face >= 0 ? 1 : -1;
  let lean = Math.max(-0.12, Math.min(0.16, (look.vx * ahead) / 1100));
  if (b.st === 'rush') lean = 0.1 + Math.atan2(look.vy, Math.abs(look.vx) + 1) * (flies ? 0.62 : 0.3);
  if (b.st === 'aim') lean = flies ? -0.2 : -0.05;
  if (b.st === 'fall') lean = 0.5;
  look.lean += (lean - look.lean) * Math.min(1, dt * 11);

  // pictures of where it has just been, behind anything fast
  look.ghosts = look.ghosts.filter((q) => (q.l -= dt * 4.6) > 0);
  // dust from heavy feet
  if (!flies && look.speed > 260 && b.st !== 'leap' && (look.dust -= dt) < 0) {
    look.dust = 0.07;
    look.puffs.push({
      x: b.x - look.vx * 0.05 + rnd(16, -16),
      y: b.y + 40 + rnd(8, -8),
      l: 1,
      v: -26,
      c: '#fff3dc',
      s: 13,
    });
  }
  // steam, when it is angry
  if (
    b.rage &&
    b.gone === undefined &&
    look.puffs.length < 14 &&
    Math.random() < dt * (look.wrath < WRATH ? 34 : 5)
  )
    look.puffs.push({
      x: b.x + rnd(46, -46),
      y: b.y - 46,
      l: 1,
      v: -62,
      c: look.wrath < WRATH ? '#ffffff' : '#ff9a6a',
      s: look.wrath < WRATH ? 15 : 7,
    });
  look.puffs = look.puffs.filter((q) => {
    q.y += q.v * dt;
    return (q.l -= dt * 1.9) > 0;
  });
  return look;
}

// ==== Drawing it ====
const starPic = () =>
  (starPic.made ??= mk(52, (x) => {
    x.translate(26, 26);
    x.fillStyle = '#ffd23a';
    x.strokeStyle = '#23120a';
    x.lineWidth = 5;
    x.lineJoin = 'round';
    x.beginPath();
    for (let i = 0; i < 10; i++)
      x.lineTo(Math.cos(i * 0.628) * (i % 2 ? 9 : 20), Math.sin(i * 0.628) * (i % 2 ? 9 : 20));
    x.closePath();
    x.stroke();
    x.fill();
  }));
// The same picture in one flat colour, for the flash when it is hit
let flat = null;
function silhouette(img, col) {
  flat ??= document.createElement('canvas');
  flat.width = flat.height = 128;
  const q = flat.getContext('2d');
  q.drawImage(img, 0, 0, 128, 128);
  q.globalCompositeOperation = 'source-in';
  q.fillStyle = col;
  q.fillRect(0, 0, 128, 128);
  return flat;
}
const puff = (q) => {
  g.globalAlpha = q.l * 0.6;
  const s = q.s * (1.5 - q.l * 0.7);
  ell(g, q.x, q.y, s, s * 0.8, q.c);
};
function drawBoss(b, now, t) {
  if (b.kind === 'keeper') return drawKeeper(b, now, now / 1000);
  const calm = still.matches,
    running = mode === 'day' && !(G.stop > 0) && !tutorial.frozen(),
    dt = running && b.look ? Math.max(0, Math.min(0.05, (now - (b.look.now ?? now)) / 1000)) : 0,
    look = follow(b, dt),
    flies = FLYING.includes(b.kind),
    // it grows a little with every stage
    size =
      BOSSES[b.kind].size *
      (b.mini ? 0.84 : 1) *
      (1 +
        (look.grown = (look.grown || 0) + ((b.rage || 0) * 0.08 - (look.grown || 0)) * Math.min(1, dt * 6))),
    [, view, room] = SHOT[b.kind],
    foot = (0.75 + view.up || 0.8) * 0.95 * view.zoom * size, // from the middle of the picture down to its feet
    gone = b.gone;
  look.now = now;
  if (gone !== undefined) return drawFarewell(b, look, now, size, foot);

  // ---- where it is
  const hop = b.st === 'leap' ? Math.sin((1 - Math.max(0, b.t) / b.T) * Math.PI) * 90 : 0,
    arrive = calm ? 1 : Math.min(1, look.age / ENTRANCE),
    high = flies ? (1 - arrive) ** 3 * 230 : (1 - arrive * arrive) * 300,
    up = b.up || 0,
    bob = calm || !flies || up ? 0 : Math.sin(look.clock * 3.4) * 5,
    part = b.T ? 1 - Math.max(0, b.t) / b.T : 0;
  let x = b.x,
    y = b.y - (b.kind === 'weaver' ? 8 : flies ? 26 : 20) - hop - up * 560 - high + bob;
  if (!calm) {
    if (b.st === 'aim') {
      // pulls back before it goes
      const back = Math.min(1, part * 1.6) * 15;
      x -= b.vx * back;
      y -= b.vy * back * 0.7;
    }
    if (['aim', 'warn'].includes(b.st)) x += rnd(1, -1) * (1 + part * 2.2);
    if (look.hit < 0.24) {
      const away = (1 - look.hit / 0.24) ** 2 * 13,
        d = Math.hypot(b.x - G.x, b.y - G.y) || 1;
      x += ((b.x - G.x) / d) * away;
      y += ((b.y - G.y) / d) * away * 0.6;
    }
  }

  // ---- on the ground: its shadow, and a glow once it is angry
  const drop = Math.min(1, (hop * 0.6 + high) / 300);
  if (b.rage && up < 0.5) {
    const p = calm ? 0.5 : 0.5 + 0.5 * Math.sin(look.clock * 5);
    g.globalAlpha = (b.show ?? 1) * (0.2 + 0.1 * p);
    ell(g, b.x, b.y + 52, size * 0.31 + p * 6, 25 + p * 2, '#ff3a1e');
  }
  g.globalAlpha = b.st === 'away' ? 0 : (b.show ?? 1) * (1 - drop * 0.55);
  ell(
    g,
    b.x + 8,
    b.y + 58 - up * 50,
    (size / 4) * (flies ? 1 : 1.1) * (1 - up * 0.35) * (1 - drop * 0.4) * (1 - look.sq * 0.7),
    16 * (1 - drop * 0.3),
    'rgba(5,30,25,.32)',
  );
  for (const q of look.puffs) if (q.v > -40) puff(q);

  const ablaze = b.rage && up < 0.4;
  if (ablaze) fire(b, x, y, size, t || 1, false);
  const [img, wide] = pictureOf(b, look, now),
    S = size * wide,
    rise = look.wrath < WRATH && !calm ? Math.sin((look.wrath / WRATH) * Math.PI) : 0,
    breath = calm || flies ? 0 : Math.sin(look.clock * 3.1) * 0.008,
    face = look.face,
    tilt = calm
      ? 0
      : look.lean -
        (look.hit < 0.3 ? (1 - look.hit / 0.3) * 0.16 : 0) +
        (rise ? Math.sin(look.clock * 46) * 0.03 * rise : 0),
    grow = 1 + rise * 0.15;
  const put = (pic, X, Y, lean = tilt, f = face) => {
    g.save();
    g.translate(X, Y + foot);
    g.rotate(lean * Math.sign(f));
    g.scale(f * grow * (1 - look.sq * 0.62), grow * (1 + look.sq + breath));
    g.drawImage(pic, -S / 2, -S / 2 - foot, S, S);
    g.restore();
  };
  if (up < 0.98) {
    if (!calm) {
      const fast = look.speed > 330 || b.st === 'fall';
      if (fast && dt > 0 && (look.next = (look.next || 0) - dt) < 0) {
        look.next = 0.035;
        look.ghosts.push({ x, y, l: 1, img, lean: tilt, f: face });
      }
      for (const q of look.ghosts) {
        g.globalAlpha = q.l * 0.3 * (b.show ?? 1);
        put(q.img, q.x, q.y, q.lean, q.f);
      }
    }
    const shown = (b.show ?? 1) * (1 - up * up);
    g.globalAlpha = shown;
    put(img, x, y);
    if (look.hit < 0.13) {
      g.globalAlpha = shown * 0.8 * (1 - look.hit / 0.13);
      put(silhouette(img, '#ffffff'), x, y);
    } else if (rise > 0) {
      g.globalAlpha = shown * 0.34 * rise;
      put(silhouette(img, '#ff2a12'), x, y);
    }
  }
  for (const q of look.puffs) if (q.v <= -40) puff(q);
  g.globalAlpha = 1;
  if (ablaze) fire(b, x, y, size, t || 1, true);
  // lines of noise around a roar
  if (rise > 0) {
    g.strokeStyle = `rgba(255,240,200,${0.75 * rise})`;
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = i * 0.524 + 0.2,
        r = size * (0.36 + 0.2 * (look.wrath / WRATH)) + (i % 2) * 12;
      g.moveTo(b.x + Math.cos(a) * r, b.y - 20 + Math.sin(a) * r * 0.8);
      g.lineTo(b.x + Math.cos(a) * (r + 24), b.y - 20 + Math.sin(a) * (r + 24) * 0.8);
    }
    g.stroke();
  }
  if (b.st === 'dizzy')
    for (let i = 0; i < 4; i++) {
      const a = t * 4 + i * 1.57;
      g.drawImage(starPic(), b.x + Math.cos(a) * 46 - 13, b.y - 84 + Math.sin(a) * 13 - 13, 26, 26);
    }
}

// Beaten: a moment of surprise, then away over the trees with a twinkle. Nobody is ever really hurt
function drawFarewell(b, look, now, size, foot) {
  const calm = still.matches,
    [img, wide] = pictureOf(b, look, now),
    side = (b.away ??= b.x > WW / 2 ? 1 : -1),
    from = { x: b.x, y: b.y - 22 },
    to = { x: WW / 2 + side * WW * 0.4, y: 104 },
    stay = 0.42,
    p = calm ? 0 : Math.max(0, Math.min(1, (b.gone - stay) / 0.72)),
    x = from.x + (to.x - from.x) * p,
    y = from.y + (to.y - from.y) * p - Math.sin(p * Math.PI) * 60,
    k = 1 - 0.95 * p ** 0.8,
    jolt = b.gone < stay ? Math.sin(b.gone * 70) * 6 * (1 - b.gone / stay) : 0,
    flatten = b.gone < stay ? 0.2 * Math.sin((b.gone / stay) * Math.PI) : 0,
    S = size * wide,
    face = look.face >= 0 ? 1 : -1;
  g.globalAlpha = (1 - p) * (calm ? Math.max(0, 1 - b.gone / 0.9) : 1);
  ell(g, b.x + 8, b.y + 58, (size / 4) * (1 - p * 0.5), 16, 'rgba(5,30,25,.32)');
  if (p < 1) {
    const put = (pic) => {
      g.save();
      g.translate(x + jolt, y + (p ? 0 : foot));
      g.rotate(side * p * 11);
      g.scale(face * k * (1 + flatten * 0.7), k * (1 - flatten));
      g.drawImage(pic, -S / 2, -S / 2 - (p ? 0 : foot), S, S);
      g.restore();
    };
    g.globalAlpha = calm ? Math.max(0, 1 - b.gone / 0.9) : 1;
    put(img);
    if (b.gone < stay && !calm) {
      g.globalAlpha = 0.75 * Math.max(0, 1 - b.gone / 0.22);
      put(silhouette(img, '#ffffff'));
    }
    g.globalAlpha = 1;
    if (b.gone < stay)
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + b.gone * 9,
          r = 46 + b.gone * 130;
        g.drawImage(starPic(), b.x + Math.cos(a) * r - 13, b.y - 40 + Math.sin(a) * r * 0.6 - 13, 26, 26);
      }
  } else {
    // the last anyone sees of it
    const q = Math.min(1, (b.gone - stay - 0.72) / 0.31),
      s = Math.sin(q * Math.PI) * 34;
    g.globalAlpha = 1;
    g.save();
    g.translate(to.x, to.y);
    g.rotate(q * 1.2);
    g.fillStyle = '#fff8d8';
    g.beginPath();
    for (let i = 0; i < 8; i++)
      g.lineTo(Math.cos(i * 0.785) * (i % 2 ? s * 0.2 : s), Math.sin(i * 0.785) * (i % 2 ? s * 0.2 : s));
    g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
}
