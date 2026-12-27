// Everything that can be drawn ahead of time. Both the page and the background workers use this list, so a picture
// comes out the same wherever it was drawn. Each recipe returns a list of canvases.

const frames = (size, view, list) =>
  list.map((tris) => lowpoly.bake(size, tris, { yaw: 0.85, pitch: 0.22, up: 0.05, ...view }));
const flaps = (model) => [0.1, 0.55, 1].map((a) => model(a));

// A boss standing still, for the moments before its moving pictures are ready
const posed = (kind, list) => [SHOT[kind][0], SHOT[kind][1], list];
// The pictures each creature needs: size in pixels, camera, and a model for every frame
const FRAMES = {
  wasp: () => [208, { zoom: 0.27, up: 0.38 }, flaps(MODELS.wasp)],
  fly: () => [208, { zoom: 0.27 }, flaps(MODELS.dragonfly)],
  // two steps each, for the whole shell and the cracked one
  beetle: () => [208, { zoom: 0.3, up: 0.02 }, [MODELS.beetle(false, -1), MODELS.beetle(false, 1)]],
  cracked: () => [208, { zoom: 0.3, up: 0.02 }, [MODELS.beetle(true, -1), MODELS.beetle(true, 1)]],
  hornet: () => posed('hornet', flaps(MODELS.hornet)),
  weaver: () => posed('weaver', [MODELS.weaver(0), MODELS.weaver(1)]),
  mantis: () =>
    posed('mantis', [MODELS.mantis(0, 0), MODELS.mantis(0, 1), MODELS.mantis(1), MODELS.mantis(2)]),
  sarge: () => posed('sarge', flaps(MODELS.sarge)),
  queen: () => posed('queen', flaps(MODELS.vespera)),
  moth: () => [220, { zoom: 0.25, up: 0.42 }, flaps(MODELS.moth)],
  // the snowball turns a little in each picture
  roller: () => [
    220,
    { zoom: 0.25, up: 0.14, over: 0.1, pitch: 0.16 },
    [0, 0.35, 0.7, 1.05].map((a) => MODELS.roller(true, a)),
  ],
  butterfly: () => [
    150,
    { zoom: 0.34, pitch: 0.5, up: 0.06 },
    [0.05, 0.4, 0.8, 1, 0.8, 0.4].map(butterflyModel),
  ],
  loose: () => [208, { zoom: 0.3, up: 0.12 }, [MODELS.roller(false, -1), MODELS.roller(false, 1)]],
  rime: () => posed('rime', flaps(MODELS.rime)),
  toad: () =>
    posed(
      'toad',
      [0, 1, 2, 3].map((pose) => MODELS.toad(pose)),
    ),
  // no snowball at all, then three sizes of it, with two steps for each
  king: () =>
    posed(
      'king',
      [0, 0.35, 0.68, 1].flatMap((b) => [0, 0.5].map((step) => MODELS.king(b, step))),
    ),
  bear: () => posed('bear', [MODELS.bear(0, -1), MODELS.bear(0, 1), MODELS.bear(1), MODELS.bear(2)]),
  keeper: () => posed('keeper', [GIANTS.tall()]),
  keith: () => posed('keith', [GIANTS.keith()]),
  machine: () => posed('machine', [GIANTS.machine()]),
};

// The champions, all on the same camera
for (const k in CHAMP_MODELS)
  FRAMES['c_' + k] = () => [260, { zoom: 0.262, up: 0.37 }, flaps(CHAMP_MODELS[k])];

// The visitors. They all stand 0.93 of the way down their picture, except in the air
Object.assign(FRAMES, {
  v_nigel: () => [
    360,
    { zoom: 0.116, up: 2.35, over: 0.38 },
    [0, 0.25, 0.5, 0.75]
      .map((crawl) => VISIT_MODELS.nigel({ crawl }))
      .concat([VISIT_MODELS.nigel({ talk: 1 })]),
  ],
  v_zoom: () => [
    360,
    { zoom: 0.097, up: 2.9, over: -0.62, yaw: 0.32, pitch: 0.12 },
    [1, 0.2].map((fire) => VISIT_MODELS.nigel({ fire, shake: 0.02 * fire })),
  ],
  v_pip: () => [
    230,
    { zoom: 0.146, up: 2.72 },
    [
      {},
      { step: 1, map: false },
      { step: -1, map: false },
      { sad: 1 },
      { sad: 0.9, step: 0.4 },
      { map: false, wave: 1 },
      { map: false, wave: 0.55, step: 0.5 },
    ].map(VISIT_MODELS.pip),
  ],
  v_mum: () => [
    320,
    { zoom: 0.114, up: 2.05, over: 0.3 },
    [{ bob: -1 }, { bob: 1 }, { bob: 1, wave: 1 }, { bob: -1, wave: 0.6 }].map(VISIT_MODELS.mum),
  ],
  v_pool: () => [
    320,
    { zoom: 0.108, up: 1.85, over: 0.2 },
    [{ bob: -1 }, { bob: 1 }, { bob: 1, wave: 1 }, { bob: -1, wave: 0.6 }].map((p) =>
      VISIT_MODELS.mum({ ...p, pool: true }),
    ),
  ],
  v_gary: () => [
    280,
    { zoom: 0.14, up: 2.6, over: 0 },
    [{}, { hop: 1 }, { hop: 0.2, point: 1 }, { laugh: 1 }, { laugh: 0.7, hop: 0.5 }].map(VISIT_MODELS.gary),
  ],
});

// Which of those belong to whom. Nothing is drawn for somebody who is in the vault
const VISITS = {
  nigel: ['v_nigel', 'v_zoom'],
  pip: ['v_pip', 'v_mum', 'v_pool'],
  gary: ['v_gary'],
};
for (const k of VAULT) for (const name of VISITS[k]) delete FRAMES[name];

// Keith beside his house: six pictures of him waiting, and six of him waving his toast about
Object.assign(FRAMES, {
  n_keith: () => {
    const wave = (i, n = 1) => Math.sin((i / 6) * 2 * Math.PI * n),
      list = [0, 1, 2, 3, 4, 5];
    return [
      380,
      { ...SHOT.keith[1], zoom: 0.172, up: 1.35, yaw: 0.7 },
      [
        ...list.map((i) =>
          GIANTS.keith({
            cross: 0,
            breath: wave(i),
            toast: 0.3 + 0.05 * wave(i),
            jaw: 0.1,
            nod: 0.03 * wave(i),
          }),
        ),
        ...list.map((i) =>
          GIANTS.keith({
            cross: 0,
            breath: wave(i),
            toast: 0.95 + 0.14 * wave(i, 2),
            jaw: 0.5 + 0.4 * wave(i, 2),
            nod: 0.1,
          }),
        ),
      ],
    ];
  },
});
// The queen on the main menu
for (const k of ['honey', 'war', 'nurse', 'hunter', 'trade', 'tiny', 'lazy'])
  FRAMES['q_' + k] = () => [
    300,
    { yaw: 0.75, pitch: 0.18, zoom: 0.25, up: 0.42 },
    flaps((flap) => MODELS.queenBee(flap, ICONS.heads[k])),
  ];

// Cuts the empty edge off a picture, so its lowest line is where the thing stands
function trimmed(img) {
  const { width: w, height: h } = img,
    d = img.getContext('2d').getImageData(0, 0, w, h).data;
  let [left, top, right, low] = [w, h, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (d[(y * w + x) * 4 + 3] > 6) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        low = y;
      }
  const c = document.createElement('canvas');
  c.width = right - left + 1;
  c.height = low - top + 1;
  c.getContext('2d').drawImage(img, -left, -top);
  return c;
}

// Puts light on a finished picture: bright from above, shade below, and a thin bright edge along the top. It is the same
// from both sides, because creatures turn round by being mirrored. See light.js
function relight(img, thick = 1) {
  const n = img.width,
    c = document.createElement('canvas'),
    edge = document.createElement('canvas'),
    d = (n * 0.011 + 0.6) * thick;
  c.width = c.height = edge.width = edge.height = n;
  const x = c.getContext('2d'),
    y = edge.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  const q = x.createLinearGradient(0, n * 0.12, 0, n * 0.88);
  q.addColorStop(0, 'rgba(255,246,206,.34)');
  q.addColorStop(0.42, 'rgba(255,240,200,.02)');
  q.addColorStop(0.5, 'rgba(24,18,70,.02)');
  q.addColorStop(1, 'rgba(24,18,70,.42)');
  x.fillStyle = q;
  x.fillRect(0, 0, n, n);
  y.drawImage(img, 0, 0);
  y.globalCompositeOperation = 'destination-out';
  y.drawImage(img, 0, d);
  y.globalCompositeOperation = 'source-in';
  y.fillStyle = thick < 1 ? '#ffe2a0' : '#fff2c4';
  y.fillRect(0, 0, n, n);
  x.globalAlpha = thick < 1 ? 0.5 : 0.62;
  x.drawImage(edge, 0, 0);
  return c;
}
// How each boss stands there: a clip, which picture of it, and changes to the camera
const LOW_POSE = {
  hornet: ['hero', 12],
  weaver: ['hero', 12],
  mantis: ['hero', 12],
  sarge: ['hero', 12],
  queen: ['hero', 12],
  rime: ['hero', 12],
  toad: ['hero', 12],
  king: ['hero', 12],
  bear: ['rest', 2],
  keeper: ['hero', 12],
  keith: ['hero', 12],
  machine: ['hero', 12],
};
const RECIPES = {
  flower: (k) => [SCENERY.flower(KIND[k])],
  scene: (name, view, night) => [SCENERY.draw(name, view, night)],
  frames: (name) => frames(...FRAMES[name]()),
  // something in the village: a building from places.js, or a plant from scenery.js. 'snow:' puts snow on it
  place: (name) => {
    const own = PLACES[name.replace('snow:', '')];
    if (!own) return [trimmed(SCENERY.draw(name, 'side', false))];
    const tris = own.model();
    if (name.startsWith('snow:')) SCENERY.frost(tris, own.snow);
    return [trimmed(lowpoly.bake(own.size, tris, own.view))];
  },
  // one picture out of a clip in bossacts.js. lit puts the light on it
  act: (kind, name, i, lit) => {
    const { n, make, once, fit, yaw, cam, size = SHOT[kind][0] } = ACTS[kind][name],
      [, view, room] = SHOT[kind],
      p = i / (once || fit ? n - 1 : n);
    const c = lowpoly.bake(size, make(p, i), {
      yaw: 0.85 + (yaw ? p * 2 * Math.PI : 0),
      pitch: 0.22,
      up: 0.05,
      ...view,
      zoom: view.zoom / room,
      ...cam?.(i),
    });
    return [lit ? relight(c) : c];
  },
  // a boss from down in the grass, with the sun behind it, and then, as parts of the picture:
  // how far down its feet are, how wide and how tall it is, and how far from the middle. See lowcam.js
  low: (kind) => {
    const [name, i, more] = LOW_POSE[kind],
      { n, make } = ACTS[kind][name],
      [, view, room] = SHOT[kind],
      size = 760,
      c = lowpoly.bake(size, make(i / Math.max(1, n - 1), i), {
        outline: size / 110,
        ...view,
        zoom: view.zoom / room,
        yaw: 0.6,
        pitch: 0.02,
        ...more,
      }),
      d = c.getContext('2d').getImageData(0, 0, size, size).data;
    let [left, top, right, low] = [size, size, 0, 0];
    for (let y = 0; y < size; y += 2)
      for (let x = 0; x < size; x += 2)
        if (d[(y * size + x) * 4 + 3] > 200) {
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          low = y;
        }
    return [
      relight(c, 0.45),
      low / size - 0.016,
      (right - left) / size,
      (low - top) / size,
      (left + right) / 2 / size - 0.5,
    ];
  },
  // the same, for a round button
  badge: (name) => RECIPES.place(name),
  // the swarm, wearing what the player has on. wear is text, so it can be part of a name
  swarm: (wear) => {
    const outfit = OUTFITS.look(JSON.parse(wear));
    return frames(
      136,
      { yaw: 0.5, zoom: 0.255, up: 0.36, bright: 1.18, outline: 1.3 },
      flaps((flap) => MODELS.swarm(flap, outfit)),
    );
  },
  icon: (name, wear) => [ICONS.paint(name, 168, JSON.parse(wear))],
  crate: (k) => [lowpoly.bake(150, crateModel(k), { yaw: -0.5, ...crateView })],
  // a page of the bug book. Creatures that have not been met are only an outline
  mug: (k, known, wear) => {
    const { model, view } = BUGS[k],
      tris = k === 'bee' ? MODELS.bee(0.6, OUTFITS.look(JSON.parse(wear))) : model(0.6, 0),
      c = lowpoly.bake(170, tris, { yaw: 0.85, pitch: 0.18, ...view });
    if (!known) {
      const q = c.getContext('2d');
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = '#0a2b26';
      q.fillRect(0, 0, 170, 170);
    }
    return [c];
  },
  // a friend's bee, dressed, with its trail
  pal: (wear) => {
    const set = JSON.parse(wear),
      c = lowpoly.bake(170, MODELS.bee(0.6, OUTFITS.look(set)), {
        yaw: 0.85,
        pitch: 0.18,
        zoom: 0.25,
        up: 0.36,
      });
    OUTFITS.showTrail(c.getContext('2d'), 900, set);
    return [c];
  },
  // one thing in the shop
  thumb: (slot, k) => {
    const size = 120,
      bake = (tris, view) => [lowpoly.bake(size, tris, { bright: 1.12, ...view })];
    if (slot === 'coat')
      return bake(MODELS.swarm(0.7, OUTFITS.look({ coat: k })), { yaw: 0.6, zoom: 0.31, up: 0.12 });
    if (slot === 'wings')
      return bake(MODELS.swarm(0.95, OUTFITS.look({ wings: k })), { yaw: 0.6, zoom: 0.27, up: 0.42 });
    if (slot === 'face' && OUTFITS.FACES[k]) {
      const m = lowpoly.builder();
      m.ball(1, 0.96, 1, 8, 6, '#ffc021');
      MODELS.parts.bigEyes(m, 1);
      OUTFITS.FACES[k](m);
      return bake(m.tris, { yaw: 1.2, pitch: 0.12, zoom: 0.31, up: 0.16 });
    }
    if (slot === 'hat' && OUTFITS.HATS[k]) {
      const m = lowpoly.builder();
      OUTFITS.HATS[k](m);
      const ys = m.tris.flatMap((t) => t.p.map((p) => p[1])),
        [low, high] = [Math.min(...ys), Math.max(...ys)];
      return bake(m.tris, {
        yaw: 0.7,
        pitch: 0.22,
        zoom: Math.min(0.31, 0.8 / Math.max(2.3, high - low + 0.7)),
        up: (low + high) / 2,
      });
    }
    return [flatThumb(size, slot === 'trail' && OUTFITS.TRAILS[k])];
  },
};
// Trails are flat drawings. Without one it is a circle with a line through it, for "none"
function flatThumb(size, art) {
  const c = document.createElement('canvas'),
    q = c.getContext('2d');
  c.width = c.height = size;
  q.translate(size / 2, size / 2);
  if (typeof art === 'function')
    for (const [x, y, s, a] of [
      [-26, 18, 2.3, 0.3],
      [20, -22, 3.1, -0.4],
      [26, 24, 2, 0.8],
    ]) {
      q.save();
      q.translate(x, y);
      q.rotate(a);
      q.scale(s, s);
      art(q, x > 20 ? 0 : 1);
      q.restore();
    }
  else if (art?.ribbon)
    art.ribbon.forEach((col, i) => {
      q.strokeStyle = col;
      q.lineWidth = 10;
      q.beginPath();
      for (const x of [-46, -16, 14, 46])
        q.lineTo(x, (i - (art.ribbon.length - 1) / 2) * 9 + (x < 0 ? 8 : -8) * (Math.abs(x) > 30 ? 0.4 : 1));
      q.stroke();
    });
  else {
    // nothing chosen
    q.strokeStyle = 'rgba(255,243,207,.7)';
    q.lineWidth = 7;
    q.beginPath();
    q.arc(0, 0, 32, 0, 7);
    q.moveTo(-22, 22);
    q.lineTo(22, -22);
    q.stroke();
  }
  return c;
}
