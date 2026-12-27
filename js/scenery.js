// Low-poly scenery: everything that stands in the meadows and on the main menu, the flowers, and faceted ground.
// Each thing is drawn once at a good size, then copied wherever it is needed.

const SCENERY = (() => {
  const DARK = '#24191c',
    BARK = '#7a4a2a',
    WOOD = '#b57a45';
  const both = (fn) => [-1, 1].forEach(fn);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // picks between two colours so that facets next to each other differ
  const two = (a, b) => (i, j) => ((i + j) % 2 ? a : b);
  const three = (a, b, c) => (i, j) => [a, b, c][(i * 2 + j) % 3];

  // ==== Models. They stand on y = 0 and are about 2 units tall ====
  function tree(m, leaf, trunk = BARK) {
    m.tube(
      [
        [0, 0, 0],
        [0.04, 0.5, 0],
        [-0.03, 1.2, 0],
      ],
      [0.24, 0.15, 0.12],
      6,
      trunk,
    );
    for (const [x, y, z, r] of [
      [0, 1.9, -0.05, 0.72],
      [-0.6, 1.38, 0, 0.56],
      [0.6, 1.42, -0.05, 0.56],
      [0.08, 1.24, 0.42, 0.56],
    ])
      m.at({ x, y, z, rz: x + y, ry: x * 2 }, () => m.ball(r, r * 0.92, r, 7, 5, leaf));
  }
  function pine(m, leaf, trunk = BARK) {
    m.lathe(
      [
        [0, 0.16],
        [0.5, 0.13],
      ],
      5,
      trunk,
    );
    for (let i = 0; i < 4; i++)
      m.at({ ry: i * 0.5 }, () =>
        m.lathe(
          [
            [0.36 + i * 0.44, 0.2],
            [0.38 + i * 0.44, 0.8 - i * 0.17],
            [1.14 + i * 0.44, 0.02],
          ],
          7,
          leaf,
        ),
      );
  }
  function bush(m, leaf) {
    for (const [x, y, z, r] of [
      [0, 0.42, 0, 0.62],
      [-0.62, 0.3, 0.08, 0.44],
      [0.62, 0.3, 0.05, 0.46],
    ])
      m.at({ x, y, z, rz: x }, () => m.ball(r, r * 0.86, r, 7, 5, leaf));
  }
  function rock(m, a, b) {
    m.at({ y: 0.3, rz: 0.2, ry: 0.4 }, () => m.ball(0.78, 0.55, 0.62, 6, 4, two(a, b), undefined, 0.4));
    m.at({ x: 0.72, y: 0.14, z: 0.42, rz: -0.3 }, () => m.ball(0.34, 0.26, 0.3, 5, 3, two(b, a)));
  }
  function mushroom(m, cap, dot) {
    const one = (s) => {
      m.lathe(
        [
          [0, 0.24 * s],
          [0.5 * s, 0.17 * s],
          [0.8 * s, 0.17 * s],
        ],
        6,
        '#f3e3cc',
      );
      m.lathe(
        [
          [0.66 * s, 0.3 * s],
          [0.7 * s, 0.68 * s],
          [1.02 * s, 0.52 * s],
          [1.24 * s, 0.03],
        ],
        8,
        cap,
      );
      for (const [a, y, r] of [
        [0.6, 0.9, 0.58],
        [1.9, 0.86, 0.6],
        [1.2, 1.08, 0.34],
        [2.9, 1.04, 0.38],
      ])
        m.at({ x: Math.cos(a) * r * s, y: y * s, z: Math.sin(a) * r * s }, () =>
          m.ball(0.1 * s, 0.08 * s, 0.1 * s, 5, 3, dot),
        );
    };
    one(1);
    m.at({ x: 0.82, z: 0.35 }, () => one(0.58));
  }
  // An oval clump of blades: tall in the middle and short at the rim
  function tuft(m, a, b, tall = 1) {
    for (let i = 0; i < 15; i++) {
      const t = i * 2.4,
        d = Math.sqrt(i / 15),
        x = Math.cos(t) * d,
        z = Math.sin(t) * d * 0.6,
        h = (1 - d * 0.45) * tall;
      m.tube(
        [
          [x * 0.75, 0, z],
          [x * 0.95, h * 0.5, z],
          [x * 1.3, h, z],
        ],
        [0.13, 0.11, 0.004],
        3,
        (_, j) => (j === i % 3 ? b : a),
      );
    }
  }
  function bale(m) {
    m.at({ y: 0.8 }, () => {
      m.tube(
        [
          [0, 0, -0.75],
          [0, 0, 0.75],
        ],
        0.8,
        11,
        (_, j) => (j % 2 ? '#e8b840' : '#d6a02e'),
      );
      m.at({ z: 0.76 }, () => {
        m.gem(ring(11, 0.8), two('#f7d774', '#edc659'), { h: 0.05, thick: 0.02 });
        for (const r of [0.6, 0.38, 0.18]) m.at({ z: 0.05 }, () => m.hoop(r, r, 0.035, 3, '#b8801c'));
      });
    });
  }
  function log(m) {
    m.at({ y: 0.46 }, () => {
      m.tube(
        [
          [-1.5, 0, 0],
          [0, 0.03, 0],
          [1.5, 0, 0],
        ],
        [0.5, 0.45, 0.48],
        8,
        (_, j) => (j % 2 ? '#8a5530' : '#74441f'),
      );
      m.at({ x: 1.51, ry: Math.PI / 2 }, () => {
        m.gem(ring(8, 0.44), two('#f0cc96', '#e2b87c'), { h: 0.04, thick: 0.02 });
        m.at({ z: 0.05 }, () => m.hoop(0.24, 0.24, 0.03, 3, '#a8713f'));
      });
      m.tube(
        [
          [-0.5, 0.2, 0.1],
          [-0.75, 0.95, 0.2],
        ],
        [0.17, 0.1],
        5,
        '#8a5530',
      );
      m.at({ x: 0.45, y: 0.42 }, () => m.ball(0.75, 0.16, 0.38, 7, 4, two('#8fae3c', '#7a9a30')));
    });
  }
  function pumpkins(m) {
    for (const [x, z, s] of [
      [0, 0, 1],
      [1.1, 0.4, 0.62],
    ])
      m.at({ x, z, y: 0.5 * s, s }, () => {
        m.at({ rz: Math.PI / 2 }, () =>
          m.ball(
            0.52,
            0.72,
            0.72,
            10,
            5,
            (_, j) => (j % 2 ? '#f07a1c' : '#d95f0e'),
            (t) => Math.pow(Math.sin(t * Math.PI), 0.7),
          ),
        );
        m.tube(
          [
            [0, 0.45, 0],
            [0.08, 0.78, 0],
          ],
          [0.12, 0.07],
          5,
          '#5c8a34',
        );
      });
  }
  function crystals(m) {
    for (const [x, z, h, r, a, col] of [
      [0, 0, 1.7, 0.36, 0.05, '#7ff0e4'],
      [-0.55, 0.15, 1.1, 0.27, 0.42, '#a78bff'],
      [0.5, 0.1, 1.2, 0.28, -0.38, '#69c8ff'],
      [0.15, 0.5, 0.7, 0.22, -0.12, '#c6a4ff'],
    ])
      m.at({ x, z, rz: a }, () =>
        m.lathe(
          [
            [-0.1, r * 0.7],
            [h * 0.66, r],
            [h, 0.02],
          ],
          6,
          col,
        ),
      );
  }
  function fence(m, col) {
    for (const x of [-1.2, 0, 1.2]) {
      m.box([x - 0.12, 0, -0.1], [x + 0.12, 1.05, 0.1], col);
      m.at({ x, y: 1.05 }, () =>
        m.lathe(
          [
            [0, 0.17],
            [0.22, 0.01],
          ],
          4,
          col,
        ),
      );
    }
    for (const y of [0.34, 0.74]) m.box([-1.85, y, 0.1], [1.85, y + 0.17, 0.18], col);
  }
  function reeds(m) {
    for (const [x, z, h] of [
      [0, 0, 2],
      [-0.4, 0.1, 1.5],
      [0.38, 0.05, 1.7],
      [0.7, 0.2, 1.1],
      [-0.7, 0.2, 1],
    ]) {
      m.tube(
        [
          [x, 0, z],
          [x * 1.25, h, z],
        ],
        [0.07, 0.03],
        4,
        '#4f8f3a',
      );
      if (h > 1.2)
        m.at({ x: x * 1.22, y: h - 0.12, z }, () =>
          m.tube(
            [
              [0, -0.24, 0],
              [0, 0.2, 0],
            ],
            0.12,
            6,
            '#7a4320',
          ),
        );
    }
  }
  function cloud(m) {
    for (const [x, y, z, r] of [
      [0, 0.5, 0, 0.72],
      [-0.85, 0.3, 0, 0.5],
      [0.85, 0.32, 0.05, 0.54],
      [-1.4, 0.14, 0, 0.3],
      [1.42, 0.15, 0, 0.32],
    ])
      m.at({ x, y, z, rz: x }, () => m.ball(r, r * 0.8, r, 7, 5, '#ffffff'));
  }
  // The straw hive on its bench. One unit is the size s used by the evening scene in art.js
  function hive(m) {
    const N = 9,
      H = 1.08 / N,
      R = (t) => 0.55 * Math.pow(1 - Math.pow(Math.min(1, t), 2.5) * 0.93, 0.55);
    for (let i = 0; i < N; i++) {
      const y = 0.01 + i * H,
        r = R((i + 0.3) / N),
        top = R((i + 1) / N);
      m.at({ ry: i * 0.22 }, () =>
        m.lathe(
          [
            [y, r * 0.93],
            [y + H * 0.22, r + 0.02],
            [y + H * 0.7, (r + top) / 2 + 0.025],
            [y + H, top * 0.95],
          ],
          14,
          (_, j) => (j % 2 ? '#f7c552' : '#e9ab35'),
        ),
      );
    }
    m.at({ y: 1.12 }, () => m.hoop(0.075, 0.09, 0.028, 6, '#d9962c'));
    // doorway, with an arch of straw around it
    m.at({ y: 0.02, z: 0.5 }, () => {
      const arch = (k) => [
        [-k, 0],
        [k, 0],
        [k, 0.13],
        [k * 0.7, 0.13 + k * 0.72],
        [0, 0.13 + k],
        [-k * 0.7, 0.13 + k * 0.72],
        [-k, 0.13],
      ];
      m.gem(arch(0.185), two('#ffdc84', '#f3c057'), { h: 0.03, thick: 0.07, flat: 0.8, mid: [0, 0.12] });
      m.at({ z: 0.08 }, () =>
        m.gem(arch(0.125), '#3a1a08', { h: 0.01, thick: 0.04, flat: 0.9, mid: [0, 0.1] }),
      );
    });
    // bench: two planks, two legs, a crossbar and a landing board
    m.box([-0.76, -0.07, -0.42], [0.76, 0, 0.62], (i) => (i === 2 ? '#dba468' : WOOD));
    m.box([-0.7, -0.12, -0.36], [0.7, -0.07, 0.56], '#8a5128');
    both((s) =>
      m.at({ x: s * 0.5, y: -0.12, z: 0.42, rz: s * 0.14 }, () =>
        m.box([-0.07, -0.29, -0.07], [0.07, 0.02, 0.07], (i) => (i === 0 ? '#a86c3a' : '#8a5128')),
      ),
    );
    m.box([-0.5, -0.3, 0.38], [0.5, -0.25, 0.44], '#6e3f1f');
    m.box([-0.24, -0.02, 0.6], [0.24, 0.025, 0.8], (i) => (i === 2 ? '#f0bd80' : '#c98a50'));
    for (const [x, l] of [
      [0.06, 0.13],
      [0.13, 0.2],
    ])
      m.tube(
        [
          [x, 0.03, 0.81],
          [x, -l * 0.6, 0.83],
          [x, -l, 0.83],
        ],
        [0.03, 0.026, 0.032],
        5,
        '#ffc021',
      );
  }
  // ==== The Frozen north ====
  function snowman(m) {
    const snow = two('#ffffff', '#e6f1f8');
    m.at({ y: 0.55 }, () => m.ball(0.68, 0.6, 0.68, 8, 6, snow));
    m.at({ y: 1.38 }, () => m.ball(0.5, 0.46, 0.5, 8, 6, snow));
    m.at({ y: 2.02 }, () => {
      m.ball(0.37, 0.35, 0.37, 8, 6, snow);
      both((s) => m.at({ x: s * 0.13, y: 0.08, z: 0.33 }, () => m.ball(0.05, 0.06, 0.04, 5, 3, DARK)));
      m.tube(
        [
          [0, 0, 0.33],
          [0.06, -0.03, 0.78],
        ],
        [0.08, 0.005],
        5,
        '#f58a2c',
      );
    });
    for (const y of [1.25, 1.5]) m.at({ y, z: 0.47 }, () => m.ball(0.055, 0.055, 0.04, 5, 3, DARK));
    m.at({ y: 1.74 }, () =>
      m.lathe(
        [
          [-0.08, 0.36],
          [0, 0.45],
          [0.1, 0.36],
        ],
        9,
        '#d8352c',
      ),
    );
    m.box([0.12, 1.2, 0.4], [0.32, 1.76, 0.5], '#c92f28');
    m.at({ y: 2.28, rz: -0.12 }, () => {
      m.lathe(
        [
          [0, 0.46],
          [0.07, 0.46],
        ],
        9,
        '#3a3162',
      );
      m.lathe(
        [
          [0.07, 0.29],
          [0.5, 0.32],
        ],
        9,
        '#4a3f78',
      );
    });
    both((s) =>
      m.tube(
        [
          [s * 0.42, 1.42, 0.05],
          [s * 0.86, 1.72, 0.12],
          [s * 1.12, 1.66, 0.16],
        ],
        [0.05, 0.04, 0.02],
        4,
        BARK,
      ),
    );
  }
  function igloo(m) {
    const block = (i, j) => ((i + j) % 2 ? '#e6f1f8' : '#b3cfe2'),
      R = (y) => Math.sqrt(Math.max(0, 1 - (y / 1.18) ** 2)) * 1.4;
    for (let i = 0; i < 4; i++)
      m.at({ ry: i * 0.26 }, () =>
        m.lathe(
          [
            [i * 0.29, R(i * 0.29)],
            [i * 0.29 + 0.27, R(Math.min(1.17, i * 0.29 + 0.29))],
          ],
          12,
          (_, j) => block(i, j),
        ),
      );
    m.tube(
      [
        [0.3, 0.12, 0.9],
        [0.5, 0.12, 1.8],
      ],
      0.58,
      9,
      block,
    );
    m.at({ x: 0.505, y: 0.14, z: 1.83, ry: 0.2 }, () =>
      m.gem(ring(9, 0.42), '#4a78a0', { h: 0.01, thick: 0.02 }),
    );
  }
  const ice = (m) => {
    for (const [x, z, h, r, a, col] of [
      [0, 0, 1.8, 0.38, 0.06, '#d6f4ff'],
      [-0.6, 0.12, 1.15, 0.29, 0.42, '#9fdcf7'],
      [0.55, 0.08, 1.3, 0.3, -0.36, '#b9eaff'],
      [0.16, 0.52, 0.75, 0.23, -0.14, '#eafaff'],
    ])
      m.at({ x, z, rz: a }, () =>
        m.lathe(
          [
            [-0.1, r * 0.75],
            [h * 0.6, r],
            [h, 0.02],
          ],
          5,
          col,
        ),
      );
  };
  const ring = (n, r) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });

  // ==== What there is to place ====
  // field: seen from above at an angle. side: seen from the ground, for the main menu
  const VIEW = {
    field: { yaw: 0.45, pitch: 0.6, zoom: 0.33, up: 0.72, bright: 1.08 },
    side: { yaw: 0.4, pitch: 0.14, zoom: 0.36, up: 1.1, bright: 1.1 },
  };
  const TALL = {
    field: { ...VIEW.field, zoom: 0.28, up: 1.05 },
    side: { ...VIEW.side, zoom: 0.31, up: 1.32 },
  };
  const GRASS = {
    field: { ...VIEW.field, yaw: 0, zoom: 0.36, up: 0.4, bright: 1.38, outline: 0 },
    side: { ...VIEW.side, yaw: 0, zoom: 0.36, up: 0.6, bright: 1.38, outline: 0 },
  };
  const LEAF = {
    green: three('#6cbf45', '#57ab3d', '#7fce4e'),
    deep: three('#3f9a4a', '#358a45', '#4fab52'),
    lime: three('#a3d44a', '#90c540', '#b6e05c'),
    pink: three('#ff9fc4', '#f783b0', '#ffb9d4'),
    gold: three('#f2b632', '#e29a24', '#ffcd57'),
    fire: three('#f0702a', '#dc4f22', '#ff9440'),
    red: three('#d8402c', '#bd2f26', '#ea5a3a'),
    night: three('#2c7f86', '#23697a', '#3a9893'),
    dusk: three('#4a5aa8', '#3d4a94', '#5f70bd'),
    straw: three('#e8c04a', '#d6a936', '#f4d56a'),
  };
  const list = {
    hive: [hive, { field: null, side: { yaw: 0.16, pitch: 0.13, zoom: 0.5, up: 0.4, bright: 1.08 } }, 640],
    cloud: [cloud, { side: { yaw: 0.2, pitch: 0.05, zoom: 0.26, up: 0.4, bright: 1.32, outline: 0 } }, 320],
    rock: [(m) => rock(m, '#c9cdc6', '#aeb4ae')],
    'rock.warm': [(m) => rock(m, '#d9c3a4', '#bfa585')],
    'rock.night': [(m) => rock(m, '#6f88aa', '#5a7196')],
    mushroom: [(m) => mushroom(m, two('#e8503a', '#d43f2e'), '#fff4e0')],
    'mushroom.night': [(m) => mushroom(m, two('#4fe0cc', '#35c4b8'), '#eafff8')],
    bale: [bale],
    log: [log, { field: { ...VIEW.field, zoom: 0.27 } }],
    pumpkins: [pumpkins],
    crystals: [crystals],
    reeds: [reeds],
    fence: [(m) => fence(m, '#f4ead2'), { side: { ...VIEW.side, yaw: 0.06, zoom: 0.25, up: 0.9 } }],
    'fence.wood': [(m) => fence(m, WOOD), { field: { ...VIEW.field, yaw: 0.05, pitch: 0.4, zoom: 0.25 } }],
    snowman: [snowman, { field: { ...VIEW.field, yaw: 0.35, zoom: 0.27, up: 1.2 } }],
    igloo: [igloo, { field: { ...VIEW.field, yaw: 0.1, zoom: 0.215, up: 0.28 } }],
    ice: [ice],
    'tuft.11': [(m) => tuft(m, '#a9cfd6', '#ffffff'), GRASS],
    'tuft.snow': [(m) => tuft(m, '#8fc4b0', '#f4fbff'), GRASS],
    'tuft.1': [(m) => tuft(m, '#7cc64a', '#a4e065'), GRASS],
    'tuft.4': [(m) => tuft(m, '#c9bb3e', '#e8d968'), GRASS],
    'tuft.6': [(m) => tuft(m, '#c98238', '#eaa850'), GRASS],
    'tuft.9': [(m) => tuft(m, '#2f8088', '#4fa8a4'), GRASS],
    // a Christmas tree, and presents to go under it
    xmas: [
      (m) => {
        // a little snow on some of the branches
        const green = three('#2f8a4a', '#26773f', '#3a9a55');
        pine(m, (i, j) => (i && (j * 3 + i) % 7 === 0 ? '#f4faff' : green(i, j)));
        for (let i = 0; i < 26; i++) {
          const y = 0.42 + (i / 26) * 1.55,
            a = i * 2.4,
            d = (0.84 - ((y - 0.4) % 0.44) * 0.95) * (1.08 - y * 0.42);
          m.at({ x: Math.cos(a) * d, y, z: Math.sin(a) * d }, () =>
            m.ball(0.085, 0.085, 0.085, 6, 4, ['#ff5a4a', '#ffd23a', '#5cb4f0', '#ff8fd0'][i % 4]),
          );
        }
        const star = ring(10, 1).map(([x, y], i) => (i % 2 ? [x * 0.13, y * 0.13] : [x * 0.3, y * 0.3]));
        m.at({ y: 2.62, rz: 0.314, ry: -0.4 }, () => m.gem(star, '#ffd23a', { h: 0.1, thick: 0.04 }));
      },
      { side: { ...TALL.side, zoom: 0.29, up: 1.4 } },
      460,
    ],
    'gift.red': [(m) => m.tris.push(...giftModel(0, 0, 1, '#d8352c', '#ffd23a'))],
    'gift.blue': [(m) => m.tris.push(...giftModel(0, 0, 1, '#3a78d0', '#ffffff'))],
    'gift.green': [(m) => m.tris.push(...giftModel(0, 0, 1, '#2f9a55', '#ff6b5a'))],
    wheat: [(m) => tuft(m, '#e6b93c', '#f8dc78', 1.7), GRASS],
  };
  for (const k in LEAF) {
    const trunk = k === 'night' || k === 'dusk' ? '#4a3a5c' : BARK;
    list['tree.' + k] = [(m) => tree(m, LEAF[k], trunk), TALL];
    list['pine.' + k] = [(m) => pine(m, LEAF[k], trunk), TALL];
    list['bush.' + k] = [(m) => bush(m, LEAF[k])];
  }

  // Snow settles on every face that looks up. 'snow:' in front of any name gives the snowy version
  function frost(tris, from = 0.5) {
    for (const t of tris) {
      const [a, b, c] = t.p,
        [u, v] = [b, c].map((q) => q.map((n, i) => n - a[i])),
        n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
        l = Math.hypot(...n) || 1;
      if (Math.abs(n[1]) / l > from) t.col = [244, 250, 255, 1];
    }
  }
  const done = {};
  const plain = (name) => name.replace('snow:', '');
  const lookOf = (name, view) => list[plain(name)][1]?.[view] ?? VIEW[view];
  // Draws one thing. recipes.js calls this, and everything else asks for the finished picture with get
  function draw(name, view, night) {
    const [model, , size = 300] = list[plain(name)],
      m = lowpoly.builder();
    model(m);
    if (name !== plain(name)) frost(m.tris);
    const img = lowpoly.bake(size, m.tris, { outline: size / 110, ...lookOf(name, view) });
    if (night) {
      const g = img.getContext('2d'),
        shape = lowpoly.copy(img);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#8a7fd0';
      g.fillRect(0, 0, size, size);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(shape, 0, 0);
      g.globalCompositeOperation = 'source-over';
    }
    return img;
  }
  // Returns the finished picture and where on it the ground is
  function get(name, view = 'field', night = false) {
    return (done[name + view + night] ??= (() => {
      const { zoom, up, pitch } = lookOf(name, view);
      return {
        img: bakery.get('scene', name, view, night)[0],
        zoom,
        ground: 0.5 + up * Math.cos(pitch) * zoom,
      };
    })());
  }
  // Stands something on the ground at x, y. unit is how many pixels one model unit covers
  function put(c, name, x, y, unit, { view, night, flip, shadow = 0.8 } = {}) {
    const { img, zoom, ground } = get(name, view, night),
      size = unit / zoom;
    if (shadow) blob(c, x + unit * 0.12, y + unit * 0.06, unit * shadow, unit * shadow * 0.42);
    c.save();
    c.translate(x, y);
    if (flip) c.scale(-1, 1);
    c.drawImage(img, -size / 2, -size * ground, size, size);
    c.restore();
  }
  function blob(c, x, y, a, b, col = 'rgba(6,40,30,.22)') {
    c.fillStyle = col;
    c.beginPath();
    for (const [u, v] of ring(9, 1)) c.lineTo(x + u * a, y + v * b);
    c.fill();
  }

  // ==== Ground ====
  const tri = (c, p, col) => {
    c.fillStyle = c.strokeStyle = `rgb(${col.map((v) => Math.max(0, Math.min(255, v)) | 0)})`;
    c.lineWidth = 0.9; // covers the hairline gaps between neighbours
    c.lineJoin = 'round';
    c.beginPath();
    for (const [x, y] of p) c.lineTo(x, y);
    c.closePath();
    c.fill();
    c.stroke();
  };
  // Covers a box with triangles. colour(x, y) gives the base colour, and bump sets how much the light varies
  function mesh(c, x0, y0, w, h, cell, colour, bump = 0.07, seed = 7, wrap = false) {
    const cols = Math.max(2, Math.round(w / cell)),
      rows = Math.max(1, Math.round(h / cell)),
      hash = (i, j) => {
        const v = Math.sin(i * 127.1 + j * 311.7 + seed * 17.3) * 43758.5453;
        return v - Math.floor(v);
      },
      turn = (v, n) => ((v % n) + n) % n,
      // a tile that repeats has the same corners on opposite sides
      at = (i, j) => {
        const [a, b] = wrap ? [turn(i, cols), turn(j, rows)] : [i, j],
          moveX = wrap || (i > 0 && i < cols) ? (hash(a, b) - 0.5) * 0.62 : 0,
          moveY = wrap || (j > 0 && j < rows) ? (hash(b + 40, a) - 0.5) * 0.62 : 0;
        return [x0 + ((i + moveX) / cols) * w, y0 + ((j + moveY) / rows) * h, hash(a + 9, b + 5)];
      },
      extra = wrap ? 1 : 0;
    for (let j = -extra; j < rows + extra; j++)
      for (let i = -extra; i < cols + extra; i++) {
        const [a, b, d, e] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        for (const t of (i + j + 2) % 2
          ? [
              [a, b, d],
              [a, d, e],
            ]
          : [
              [a, b, e],
              [b, d, e],
            ]) {
          const x = (t[0][0] + t[1][0] + t[2][0]) / 3,
            y = (t[0][1] + t[1][1] + t[2][1]) / 3,
            // slopes that face the light at the top left are brighter
            [p, q] = [t[1], t[2]].map((v) => [v[0] - t[0][0], v[1] - t[0][1], v[2] - t[0][2]]),
            z = p[0] * q[1] - p[1] * q[0] || 1,
            slope = ((p[1] * q[2] - p[2] * q[1]) * -0.6 + (p[2] * q[0] - p[0] * q[2]) * -0.8) / z,
            lit = 1 + Math.max(-1, Math.min(1, slope * cell * 0.8)) * bump;
          tri(
            c,
            t,
            colour(x, y).map((v) => v * lit),
          );
        }
      }
  }
  // A long leaf in two halves, one lit and one in shade
  function frond(c, x, y, turn, l, w, a, b) {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    const [A, B] = [rgb(a), rgb(b)];
    tri(
      c,
      [
        [0, 0],
        [l * 0.42, -w],
        [l * 0.45, 0],
      ],
      mix(A, [255, 255, 255], 0.1),
    );
    tri(
      c,
      [
        [l * 0.42, -w],
        [l, 0],
        [l * 0.45, 0],
      ],
      A,
    );
    tri(
      c,
      [
        [0, 0],
        [l * 0.42, w],
        [l * 0.45, 0],
      ],
      mix(A, B, 0.55),
    );
    tri(
      c,
      [
        [l * 0.42, w],
        [l, 0],
        [l * 0.45, 0],
      ],
      mix(A, B, 0.8),
    );
    c.restore();
  }

  // ==== Flowers ====
  // Built from the numbers in KIND: petals, length, width, tip, base, layers, centre light, centre dark, centre size
  function flower([n, l, w, tip, base, layers, c1, c2, r]) {
    const m = lowpoly.builder(),
      U = 44,
      // inner layers of petals are a shade deeper, so they stand out
      inner =
        '#' +
        mix(rgb(tip), rgb(base), 0.3)
          .map((v) => Math.round(v).toString(16).padStart(2, '0'))
          .join('');
    for (let i = 0; i < 4; i++)
      m.at({ rz: i * 1.57 + 0.5, z: -0.2 }, () =>
        m.gem(
          [
            [0, 0.2],
            [0.32, 0.85],
            [0, 1.55],
            [-0.32, 0.85],
          ],
          (k) => (k < 2 ? '#4f9a3e' : '#3c8236'),
          { h: 0.1, thick: 0.03, mid: [0, 0.8] },
        ),
      );
    for (let y = 0; y < layers; y++) {
      const L = (l / U) * (1 - y * 0.27),
        V = (w / U) * (1 - y * 0.2);
      for (let i = 0; i < n; i++)
        m.at({ rz: ((i + y * 0.5) / n) * 2 * Math.PI, z: y * 0.17 + (i % 2) * 0.03 }, () =>
          m.gem(
            [
              [0, 0.12],
              [V * 0.7, L * 0.48],
              [V, L * 0.76],
              [V * 0.4, L],
              [-V * 0.4, L],
              [-V, L * 0.76],
              [-V * 0.7, L * 0.48],
            ],
            (k) => (k === 0 || k === 6 ? base : y ? inner : tip),
            { h: 0.15, thick: 0.03, mid: [0, L * 0.55], side: base },
          ),
        );
    }
    const R = (r / U) * 1.15;
    m.at({ z: layers * 0.17, ry: -Math.PI / 2 }, () =>
      m.ball(0.3, R, R, 9, 6, (i, j) => ((i + j) % 3 ? c1 : c2)),
    );
    return lowpoly.bake(200, m.tris, { yaw: -0.05, pitch: 0.16, zoom: 0.3, bright: 1.12, outline: 2.4 });
  }

  // ==== Hills and sky, for the main menu and the evening ====
  // The colour at t, from 0 to 1, along a list of colours
  const ramp = (cols, t) => {
    const v = Math.max(0, Math.min(0.999, t)) * (cols.length - 1);
    return mix(rgb(cols[v | 0]), rgb(cols[(v | 0) + 1]), v % 1);
  };
  // A hill cut from straight edges and covered in facets, all the way down to h. y is how high it is, a how bumpy, p
  // where the bumps are, and deep how far down the last colour is. Returns a function that knows its height at any x
  function hill(c, w, h, { y, a, p, cols, deep, cell, step = 13, bump = 0.06 }) {
    const f = (x) => y + Math.sin((x / w) * 4.5 + p) * a + Math.sin((x / w) * 11 + p) * a * 0.35,
      d = w / step,
      line = (x) => {
        const i = Math.floor(x / d),
          t = x / d - i;
        return f(i * d) * (1 - t) + f((i + 1) * d) * t;
      };
    c.save();
    c.beginPath();
    c.moveTo(-4, h + 4);
    c.lineTo(-4, f(0));
    for (let i = 0; i <= step; i++) c.lineTo(i * d, f(i * d));
    c.lineTo(w + 4, f(w));
    c.lineTo(w + 4, h + 4);
    c.clip();
    const top = y - a * 1.4;
    mesh(c, -10, top, w + 20, h - top + 10, cell, (_, v) => ramp(cols, (v - top) / deep), bump, step + p);
    c.restore();
    return line;
  }
  // The sun: cut discs on top of each other. Each is a size and two colours
  function sun(c, x, y, r, discs) {
    for (const [k, a, b] of discs)
      ring(11, r * k).forEach(([u, v], i, all) => {
        const [U, V] = all[(i + 1) % 11];
        tri(
          c,
          [
            [x, y],
            [x + u, y + v],
            [x + U, y + V],
          ],
          rgb(i % 2 ? a : b),
        );
      });
  }

  return { put, get, draw, frost, blob, mesh, tri, frond, flower, mix, rgb, ring, ramp, hill, sun };
})();
