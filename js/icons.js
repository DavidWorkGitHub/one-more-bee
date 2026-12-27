// Every icon and portrait, as low-poly models. They are drawn once, while the game loads.
// Each one fills an SVG symbol with the same name, so anywhere can show it with ic('name').

const ICONS = (() => {
  const { both, bigEyes, feelers, mouth, cheeks, crown, DARK } = MODELS.parts;
  const GOLD = '#ffc021',
    AMBER = '#f59a12',
    CREAM = '#fff3cf',
    RED = '#e2442f',
    SKY = '#bfe9f7',
    LEAF = '#4fa046',
    STEM = '#2f7a3a',
    TOXIC = '#7ed63a';

  const build = (fn) => () => {
    const m = lowpoly.builder();
    fn(m);
    return m.tris;
  };
  // points around a circle, stepping through a list of radii. from is where the first one sits, in turns
  const star = (n, radii, from = 0.25) =>
    Array.from({ length: n * radii.length }, (_, i) => {
      const a = (from + i / (n * radii.length)) * 2 * Math.PI,
        r = radii[i % radii.length];
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
  const lathe = (m, rows, seg, col) => m.lathe(rows, seg, col);

  // ==== Props ====
  function jar(m) {
    lathe(
      m,
      [
        [-1.12, 0.62],
        [-1, 0.86],
        [0.25, 0.92],
        [0.62, 0.66],
      ],
      9,
      (i) => (i === 2 ? '#ffd257' : GOLD),
    );
    lathe(
      m,
      [
        [0.6, 0.76],
        [0.68, 0.84],
        [0.98, 0.84],
        [1.08, 0.7],
      ],
      9,
      RED,
    );
    m.at({ y: -0.32, z: 0.86, rx: -0.03 }, () =>
      m.gem(star(6, [0.44]), CREAM, { h: 0.06, thick: 0.05, flat: 0.75 }),
    );
  }
  function blossom(m, n, len, wide, col, { tip = col, heart = GOLD, core = 0.42, turn = 0, z = 0 } = {}) {
    for (let i = 0; i < n; i++)
      m.at({ rz: ((i + turn) / n) * 2 * Math.PI, z }, () =>
        m.gem(
          [
            [0, 0.2],
            [wide * 0.7, len * 0.45],
            [wide, len * 0.78],
            [0, len],
            [-wide, len * 0.78],
            [-wide * 0.7, len * 0.45],
          ],
          (k) => (k === 2 || k === 3 ? tip : col),
          { h: 0.16, thick: 0.05, mid: [0, len * 0.62] },
        ),
      );
    if (heart) m.at({ z: z + 0.12, ry: -Math.PI / 2 }, () => m.ball(0.34, core, core, 8, 6, heart));
  }
  const daisy = (m) => blossom(m, 6, 1.38, 0.5, '#ffd3e3', { tip: '#ffffff' });
  function goldFlower(m) {
    blossom(m, 8, 1.42, 0.36, AMBER, { heart: null });
    blossom(m, 8, 1.12, 0.32, GOLD, { tip: '#ffe27a', turn: 0.5, z: 0.16, heart: '#8a4300', core: 0.44 });
  }
  const starGem = (m, r, col = GOLD) => m.gem(star(5, [r, r * 0.46]), col, { h: r * 0.32, thick: 0.1 });
  const sunRays = (m, from, to, n) => {
    for (let i = from; i < to; i++)
      m.at({ rz: (i / n) * 2 * Math.PI }, () =>
        m.tube(
          [
            [0, 0.86, 0],
            [0, 1.42, 0],
          ],
          [0.24, 0.01],
          4,
          '#ff8a2b',
        ),
      );
  };
  function hive(m) {
    const rows = [0.98, 1.06, 1, 0.84, 0.56];
    rows.forEach((r, i) => {
      const y = -0.86 + i * 0.4;
      lathe(
        m,
        [
          [y, r * 0.86],
          [y + 0.1, r],
          [y + 0.3, r],
          [y + 0.4, r * 0.84],
        ],
        10,
        i % 2 ? AMBER : GOLD,
      );
    });
    m.at({ y: 1.2 }, () => m.hoop(0.16, 0.18, 0.06, 5, AMBER));
    m.at({ y: -0.6, z: 0.98 }, () =>
      m.gem(
        [
          [-0.34, -0.3],
          [0.34, -0.3],
          [0.34, 0.12],
          [0, 0.42],
          [-0.34, 0.12],
        ],
        DARK,
        { h: 0.02, thick: 0.1, flat: 0.8, side: '#a75c00' },
      ),
    );
    m.at({ y: -1.02 }, () =>
      lathe(
        m,
        [
          [-0.12, 1.24],
          [0.12, 1.24],
        ],
        10,
        '#8a5128',
      ),
    );
  }
  function drop(m) {
    lathe(
      m,
      [
        [-1.2, 0.5],
        [-0.85, 0.94],
        [-0.3, 1],
        [0.35, 0.62],
        [1.3, 0.02],
      ],
      9,
      TOXIC,
    );
  }
  const streak = (m, y, from, to, z = 0) =>
    m.tube(
      [
        [from, y, z],
        [to, y, z],
      ],
      [0.02, 0.13],
      5,
      CREAM,
    );
  // three rings that show how far something reaches
  const waves = (m, r, col = CREAM) => {
    for (let i = 0; i < 8; i++) m.hoop(r, r, 0.1, 5, col, i / 8, i / 8 + 0.08);
  };

  // ==== Portraits ====
  // A head in the same space as the bees: x points at the viewer
  function face(m, { eyes = true, brow, frown } = {}) {
    m.ball(1, 0.98, 1, 10, 8, (i) => (i < 2 ? DARK : GOLD));
    if (eyes) bigEyes(m, 1, brow);
    mouth(m, 1, frown ? -0.7 : 1.2);
  }
  const antennae = (m) => feelers(m, 0.92, DARK, GOLD);
  // Marigold: happy closed eyes and a crown of flowers
  function marigold(m) {
    face(m, { eyes: false });
    cheeks(m, 1);
    antennae(m);
    both((s) =>
      m.tube(
        [
          [0.9, 0.1, s * 0.62],
          [0.92, 0.3, s * 0.42],
          [0.97, 0.1, s * 0.2],
        ],
        0.06,
        5,
        DARK,
      ),
    );
    for (let i = -2; i <= 2; i++)
      m.at(
        {
          x: 0.62 - Math.abs(i) * 0.12,
          y: 0.86 - Math.abs(i) * 0.12,
          z: i * 0.38,
          ry: Math.PI / 2,
          rx: -0.5,
        },
        () => m.at({ s: 0.34 }, () => blossom(m, 5, 1, 0.5, i % 2 ? '#ffffff' : '#ff8fb8', { core: 0.4 })),
      );
  }
  // Thistle: a spiky purple crown, a scowl and a scar
  function thistle(m) {
    face(m, { brow: DARK, frown: true });
    crown(m, 1.35, 0.52, '#8a4fc0', '#d58cff', 8);
    m.tube(
      [
        [0.9, 0.02, 0.62],
        [0.95, -0.3, 0.42],
        [0.86, -0.52, 0.4],
      ],
      [0.02, 0.05, 0.02],
      4,
      '#b3201a',
    );
  }
  // Clover: a nurse's bonnet, round glasses and a clover leaf
  function clover(m) {
    face(m);
    cheeks(m, 1);
    m.at({ x: -0.28, y: 0.2 }, () => m.ball(1.02, 1.12, 1.2, 10, 7, (i) => (i > 4 ? '#ffffff' : '#dcecf0')));
    both((s) =>
      m.at({ x: 1.1, y: 0.24, z: s * 0.47, ry: Math.PI / 2 }, () => m.hoop(0.42, 0.42, 0.055, 4, '#7a4314')),
    );
    m.at({ x: 0.62, y: 1.12, ry: Math.PI / 2 }, () => {
      for (const [x, y] of [
        [-0.24, 0],
        [0.24, 0],
        [0, 0.34],
      ])
        m.at({ x, y }, () => m.gem(star(6, [0.27]), LEAF, { h: 0.12, thick: 0.08 }));
    });
  }

  // Bramble: a blackberry for a hat, an eye patch and no patience
  function bramble(m) {
    face(m, { brow: DARK, frown: true });
    m.at({ x: -0.16, y: 0.92, rz: 0.14 }, () => {
      for (let r = 0; r < 4; r++) {
        const n = [8, 7, 5, 1][r],
          far = [0.74, 0.6, 0.34, 0][r];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * Math.PI + r * 0.4;
          m.at({ x: Math.cos(a) * far, y: r * 0.3, z: Math.sin(a) * far }, () =>
            m.ball(0.27, 0.25, 0.27, 6, 5, (r + i) % 2 ? '#5b2a86' : '#7a3fb0'),
          );
        }
      }
      for (const a of [0, 1.05, 2.1, 3.14, 4.2, 5.2])
        m.at({ y: 1.12, ry: a, rz: -1.05 }, () =>
          m.plate(
            [
              [0, 0],
              [0.12, 0.2],
              [0.02, 0.52],
              [-0.12, 0.2],
            ],
            0.04,
            LEAF,
          ),
        );
    });
    m.at({ x: 0.96, y: 0.24, z: 0.47, ry: 0.42 }, () =>
      m.at({ ry: Math.PI / 2 }, () => m.gem(star(8, [0.44]), DARK, { h: 0.06, thick: 0.12 })),
    );
    m.tube(
      [
        [0.86, 0.5, 0.72],
        [0.96, 0.62, 0.1],
        [0.76, 0.76, -0.56],
      ],
      0.055,
      4,
      DARK,
    );
  }
  // Primrose: a top hat with a flower in the band, a monocle and pearls
  function primrose(m) {
    face(m);
    cheeks(m, 1);
    m.at({ x: -0.18, y: 0.74, rz: 0.16 }, () => {
      m.lathe(
        [
          [0, 1.02],
          [0.1, 1.04],
        ],
        12,
        '#1f5a46',
      );
      m.lathe(
        [
          [0.08, 0.68],
          [0.96, 0.78],
          [1, 0.74],
        ],
        12,
        '#2c7a5e',
      );
      m.lathe(
        [
          [0.12, 0.71],
          [0.34, 0.74],
        ],
        12,
        '#ffd23a',
      );
      m.at({ x: 0.74, y: 0.28, z: 0.3, ry: Math.PI / 2 - 0.35 }, () =>
        m.at({ s: 0.34 }, () => blossom(m, 5, 1, 0.5, '#fff0a0', { core: 0.4 })),
      );
    });
    m.at({ x: 1.12, y: 0.24, z: -0.47, ry: Math.PI / 2 }, () => m.hoop(0.44, 0.44, 0.07, 6, '#ffd23a'));
    m.tube(
      [
        [1.06, -0.18, -0.6],
        [0.94, -0.56, -0.74],
        [0.66, -0.86, -0.7],
      ],
      0.03,
      4,
      '#ffd23a',
    );
    for (let i = -3; i <= 3; i++)
      m.at({ x: 0.72 - Math.abs(i) * 0.12, y: -0.86 - (3 - Math.abs(i)) * 0.05, z: i * 0.24 }, () =>
        m.ball(0.12, 0.12, 0.12, 6, 5, '#fbf8ee'),
      );
  }
  // Foxglove: hardly bigger than her hat, which is a foxglove
  function foxglove(m) {
    face(m, { brow: '#7a2f10' });
    cheeks(m, 1, '#ff7a5a');
    m.at({ x: -0.2, y: 0.62, rz: 0.24 }, () => {
      m.lathe(
        [
          [-0.12, 1.12],
          [0.06, 0.96],
          [0.5, 0.82],
          [0.96, 0.52],
          [1.22, 0.14],
        ],
        9,
        (i, j) => (i === 0 ? '#ffc4dc' : j % 2 ? '#d9529a' : '#e874b0'),
      );
      m.tube(
        [
          [0, 1.18, 0],
          [-0.1, 1.5, 0],
          [-0.42, 1.66, 0],
        ],
        [0.09, 0.07, 0.03],
        5,
        STEM,
      );
      for (const [x, y, z] of [
        [0.82, 0.24, 0.34],
        [0.78, 0.3, -0.36],
        [0.66, 0.62, 0.02],
      ])
        m.at({ x, y, z }, () => m.ball(0.09, 0.11, 0.1, 5, 4, '#fff0f6'));
    });
    // little fox ears
    both((s) =>
      m.at({ x: 0.02, y: 0.62, z: s * 0.98, rx: s * 0.62 }, () => {
        m.tube(
          [
            [0, 0, 0],
            [0, 0.72, 0],
          ],
          [0.34, 0.01],
          4,
          '#ff8a3c',
        );
        m.tube(
          [
            [0.12, 0.04, 0],
            [0.1, 0.5, 0],
          ],
          [0.2, 0.01],
          4,
          '#fff3cf',
        );
      }),
    );
  }
  // Dandelion: a head full of fluff, and eyes that are only half open
  function dandelion(m) {
    face(m, { frown: false });
    both((s) =>
      m.at({ x: 0.74, y: 0.33, z: s * 0.47 }, () =>
        m.ball(0.385, 0.29, 0.385, 8, 6, (i) => (i % 2 ? '#e0a012' : GOLD)),
      ),
    );
    m.at({ x: -0.24, y: 0.62 }, () => {
      m.ball(0.5, 0.5, 0.6, 7, 5, '#e8dcc0');
      for (let i = 0; i < 46; i++) {
        const y = 1 - (i / 45) * 1.35,
          r = Math.sqrt(Math.max(0, 1 - y * y)),
          a = i * 2.39996,
          [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        if (x > 0.55 && y < 0.35) continue; // not in front of the face
        const far = 1.12;
        m.tube(
          [
            [x * 0.4, y * 0.4, z * 0.4],
            [x * far, y * far, z * far * 1.08],
          ],
          [0.02, 0.035],
          3,
          '#d8cfb8',
        );
        m.at({ x: x * far, y: y * far, z: z * far * 1.08 }, () =>
          m.ball(0.15, 0.15, 0.15, 5, 4, i % 3 ? '#ffffff' : '#eef6fb'),
        );
      }
    });
  }

  // ==== The list: model, then how to view it ====
  const BUG = { yaw: 0.85, pitch: 0.2, zoom: 0.28, up: 0.12 },
    PROP = { yaw: 0.35, pitch: 0.28, zoom: 0.31, bright: 1.14 },
    FACE = { yaw: 1.32, pitch: 0.12, zoom: 0.31, up: 0.3, bright: 1.06 };
  // Small bees and wasps used inside other icons
  const mini = (tris, x, y, s) => ({ tris, x, y, s });
  const list = {
    bee: [
      () => MODELS.bee(0.6, OUTFITS.look(dressedIn)),
      () => (OUTFITS.wearing('hat', dressedIn) === 'none' ? BUG : { ...BUG, zoom: 0.262, up: 0.34 }),
    ],
    queen: [() => MODELS.royal(0.6), { ...BUG, up: 0.16 }],
    wasp: [() => MODELS.wasp(0.7), { ...BUG, zoom: 0.31, up: 0.14 }],
    hive: [build(hive), { ...PROP, yaw: 0.2, zoom: 0.29, up: -0.02 }],
    jarI: [build(jar), { ...PROP, zoom: 0.35 }],
    flower: [build(daisy), { ...PROP, zoom: 0.33 }],
    gold: [build(goldFlower), { ...PROP, zoom: 0.32 }],
    sun: [
      build((m) => {
        m.ball(0.86, 0.86, 0.86, 9, 7, GOLD);
        sunRays(m, 0, 10, 10);
      }),
      { ...PROP, zoom: 0.32, yaw: 0.2 },
    ],
    moon: [
      build((m) => {
        m.at({ y: -0.35 }, () => {
          m.at({ rz: Math.PI / 2 }, () => m.ball(0.92, 0.92, 0.92, 9, 8, (i) => (i < 4 ? '#ff8a2b' : GOLD)));
          sunRays(m, -2, 3, 9);
        });
        for (const [y, w] of [
          [-0.5, 1.4],
          [-0.86, 1.05],
          [-1.2, 0.6],
        ])
          m.at({ y, z: 0.95 }, () =>
            m.tube(
              [
                [-w, 0, 0],
                [0, 0.02, 0],
                [w, 0, 0],
              ],
              [0.03, 0.15, 0.03],
              5,
              CREAM,
            ),
          );
      }),
      { ...PROP, yaw: 0.1, pitch: 0.1, zoom: 0.285, up: -0.02 },
    ],
    wing: [
      build((m) => {
        both((s) => {
          for (const [len, turn, wide, col] of [
            [1.5, 0.62, 0.52, SKY],
            [1.05, 1.75, 0.44, '#8fd3ea'],
          ])
            m.at({ rz: -s * turn, y: -0.1 }, () =>
              m.gem(
                [
                  [0, 0.1],
                  [wide * 0.7, len * 0.4],
                  [wide, len * 0.75],
                  [wide * 0.4, len],
                  [-wide * 0.5, len * 0.95],
                  [-wide * 0.8, len * 0.6],
                ],
                (k) => (k % 2 ? col : '#ffffff'),
                { h: 0.14, thick: 0.05, mid: [0, len * 0.62] },
              ),
            );
        });
        m.at({ rz: Math.PI / 2, y: -0.15, z: 0.12 }, () =>
          m.ball(0.62, 0.24, 0.24, 7, 6, (i) => (i % 2 ? DARK : GOLD)),
        );
      }),
      { ...PROP, zoom: 0.35, up: 0.22 },
    ],
    sting: [
      build((m) =>
        m.at({ rz: 2.42, x: -0.42, y: 0.42 }, () => {
          m.ball(0.98, 0.84, 0.84, 9, 7, (i) => (i % 2 ? GOLD : DARK));
          m.tube(
            [
              [-0.8, 0, 0],
              [-1.05, 0, 0],
              [-2.25, 0, 0],
            ],
            [0.42, 0.3, 0.004],
            6,
            CREAM,
          );
        }),
      ),
      { ...PROP, zoom: 0.32, up: 0 },
    ],
    bolt: [
      build((m) =>
        m.gem(
          [
            [0.35, 1.4],
            [-0.78, -0.2],
            [-0.12, -0.2],
            [-0.38, -1.4],
            [0.78, 0.28],
            [0.08, 0.28],
          ],
          GOLD,
          { h: 0.34, thick: 0.18, side: AMBER },
        ),
      ),
      { ...PROP, zoom: 0.33 },
    ],
    stars: [
      build((m) => {
        m.at({ y: 0.56, z: 0.25 }, () => starGem(m, 0.92));
        m.at({ x: -0.78, y: -0.72, rz: 0.3 }, () => starGem(m, 0.68, '#ffe27a'));
        m.at({ x: 0.74, y: -0.78, rz: -0.2 }, () => starGem(m, 0.74, AMBER));
      }),
      { ...PROP, zoom: 0.31 },
    ],
    shield: [
      build((m) => {
        m.gem(
          [
            [0, 1.35],
            [0.62, 1.08],
            [1.12, 1.1],
            [1.06, 0.05],
            [0.62, -0.85],
            [0, -1.35],
            [-0.62, -0.85],
            [-1.06, 0.05],
            [-1.12, 1.1],
            [-0.62, 1.08],
          ],
          (k) => (k === -1 ? '#3b8ea8' : '#e4f6fb'),
          { h: 0.16, thick: 0.14, flat: 0.72, side: '#8fbccb' },
        );
        m.at({ y: 0.12, z: 0.3 }, () => m.gem(star(6, [0.52]), GOLD, { h: 0.2, thick: 0.05 }));
      }),
      { ...PROP, zoom: 0.33 },
    ],
    bud: [
      build((m) => {
        lathe(
          m,
          [
            [-1.4, 0.1],
            [-0.3, 0.13],
          ],
          6,
          STEM,
        );
        both((s) =>
          m.at({ y: -1.2, rz: -s * 0.95, z: 0.1 }, () =>
            m.gem(
              [
                [0, 0],
                [0.3, 0.55],
                [0, 1.3],
                [-0.3, 0.55],
              ],
              LEAF,
              { h: 0.14, thick: 0.04, mid: [0, 0.55] },
            ),
          ),
        );
        lathe(
          m,
          [
            [-0.45, 0.3],
            [-0.1, 0.74],
            [0.5, 0.78],
            [0.85, 0.62],
          ],
          8,
          (_, j) => (j % 2 ? RED : '#ff7d62'),
        );
        for (let i = 0; i < 6; i++)
          m.at({ ry: (i / 6) * 2 * Math.PI }, () =>
            m.tube(
              [
                [0.44, 0.7, 0],
                [0.5, 1.4, 0],
              ],
              [0.36, 0.01],
              4,
              i % 2 ? RED : '#ff7d62',
            ),
          );
      }),
      { ...PROP, zoom: 0.31 },
    ],
    thorn: [
      build((m) => {
        m.tube(
          [
            [-1.25, -1.2, 0],
            [-0.75, -0.35, 0],
            [0, 0.35, 0],
            [1.25, 1.15, 0],
          ],
          [0.3, 0.27, 0.23, 0.16],
          7,
          '#4f9a2c',
        );
        for (const [x, y, a, l] of [
          [-0.95, -0.62, 1.15, 0.85],
          [-0.35, 0.05, 0.85, 0.95],
          [0.45, 0.66, 0.55, 0.8],
          [-0.55, -0.35, -2.1, 0.95],
          [0.12, 0.3, -2.4, 0.95],
          [0.85, 0.82, -2.6, 0.75],
        ])
          m.at({ x, y, rz: a }, () =>
            m.tube(
              [
                [0, 0.1, 0],
                [0, l, 0],
              ],
              [0.24, 0.005],
              5,
              CREAM,
            ),
          );
      }),
      { ...PROP, zoom: 0.32 },
    ],
    flame: [
      build((m) => {
        m.gem(
          [
            [0.1, 1.42],
            [0.42, 0.72],
            [0.98, 0.1],
            [0.9, -0.75],
            [0.4, -1.3],
            [-0.4, -1.3],
            [-0.95, -0.75],
            [-0.92, 0.05],
            [-0.55, 0.5],
            [-0.35, 0.1],
          ],
          (k) => (k % 2 ? RED : '#ff6a3c'),
          { h: 0.4, thick: 0.16, mid: [0, -0.4], side: '#b3201a' },
        );
        m.at({ y: -0.62, z: 0.42 }, () =>
          m.gem(
            [
              [0.05, 0.85],
              [0.48, 0.05],
              [0.36, -0.42],
              [0, -0.6],
              [-0.36, -0.42],
              [-0.48, 0.05],
            ],
            (k) => (k % 2 ? GOLD : '#ffe27a'),
            { h: 0.22, thick: 0.06 },
          ),
        );
      }),
      { ...PROP, zoom: 0.33 },
    ],
    pots: [
      build((m) => {
        m.at({ x: -0.72, y: -0.62, s: 0.66 }, () => jar(m));
        m.at({ x: 0.76, y: -0.62, s: 0.66 }, () => jar(m));
        m.at({ x: 0.02, y: 0.74, s: 0.66 }, () => jar(m));
      }),
      { ...PROP, yaw: 0.2, pitch: 0.18, zoom: 0.305, up: 0.04 },
    ],
    chain: [
      build((m) => {
        m.at({ x: -0.5, y: 0.46, rz: -0.75, rx: 0.5 }, () => m.hoop(0.86, 0.56, 0.22, 6, CREAM));
        m.at({ x: 0.5, y: -0.46, rz: -0.75, rx: -0.6 }, () => m.hoop(0.86, 0.56, 0.22, 6, GOLD));
      }),
      { ...PROP, yaw: 0.1, zoom: 0.32 },
    ],
    drip: [
      build((m) => {
        m.at({ y: 0.92 }, () =>
          m.gem(
            [
              [-1.35, -0.32],
              [-1.35, 0.24],
              [-1.15, 0.42],
              [1.15, 0.42],
              [1.35, 0.24],
              [1.35, -0.32],
            ],
            GOLD,
            { h: 0.14, thick: 0.26, flat: 0.8 },
          ),
        );
        for (const [x, l] of [
          [-0.92, 0.95],
          [-0.3, 1.5],
          [0.36, 0.7],
          [0.95, 1.85],
        ])
          m.tube(
            [0.8, 0.8 - l * 0.5, 0.8 - l * 0.86, 0.8 - l * 1.06, 0.8 - l * 1.16].map((y) => [x, y, 0.05]),
            [0.3, 0.2, 0.29, 0.25, 0.04],
            7,
            (i) => (i > 1 ? '#ffd257' : GOLD),
          );
      }),
      { ...PROP, yaw: 0.25, zoom: 0.32, up: 0 },
    ],
    venom: [
      build((m) => {
        drop(m);
        both((s) => m.at({ x: s * 0.36, y: -0.4, z: 0.86 }, () => m.ball(0.2, 0.25, 0.14, 7, 5, '#174a08')));
        m.tube(
          [
            [-0.3, -0.76, 0.84],
            [0, -0.9, 0.94],
            [0.3, -0.76, 0.84],
          ],
          0.06,
          5,
          '#174a08',
        );
      }),
      { ...PROP, yaw: 0.2, pitch: 0.12, zoom: 0.34 },
    ],
    target: [
      build((m) => {
        m.hoop(1.18, 1.18, 0.13, 6, CREAM);
        for (let i = 0; i < 4; i++)
          m.at({ rz: (i * Math.PI) / 2 }, () =>
            m.tube(
              [
                [0, 0.86, 0],
                [0, 1.48, 0],
              ],
              0.13,
              5,
              CREAM,
            ),
          );
      }),
      { yaw: 0, pitch: 0, zoom: 0.31, bright: 1.1 },
      [mini(() => MODELS.wasp(0.7), 0.02, 0, 0.78)],
    ],
    ring: [
      build((m) => {
        waves(m, 1.36);
        m.hoop(0.98, 0.98, 0.06, 4, GOLD);
      }),
      { yaw: 0, pitch: 0, zoom: 0.32, bright: 1.1 },
      [mini(() => MODELS.bee(0.6), 0, 0, 0.68)],
    ],
    speed: [
      build((m) => {
        streak(m, 0.62, -1.5, -0.55);
        streak(m, 0, -1.52, -0.75);
        streak(m, -0.62, -1.4, -0.5);
      }),
      { yaw: 0, pitch: 0, zoom: 0.3, bright: 1.1 },
      [mini(() => MODELS.bee(0.6), 0.42, 0, 0.82)],
    ],
    orbit: [
      build((m) => {
        for (let i = 0; i < 10; i++) m.hoop(1.05, 1.05, 0.07, 4, CREAM, i / 10, i / 10 + 0.05);
        m.at({ ry: 0.4 }, () => m.ball(0.34, 0.34, 0.34, 7, 5, RED));
      }),
      { yaw: 0, pitch: 0, zoom: 0.31, bright: 1.1 },
      [mini(() => MODELS.bee(0.6), -0.75, 0.72, 0.56), mini(() => MODELS.bee(0.6), 0.75, -0.76, 0.56)],
    ],
    feast: [
      build((m) => m.at({ x: -0.32, y: 0.3, ry: -0.3, s: 0.76 }, () => goldFlower(m))),
      { yaw: 0, pitch: 0.15, zoom: 0.32, bright: 1.14 },
      [mini(() => MODELS.bee(0.6), 0.62, -0.62, 0.62)],
    ],
    blast: [
      build((m) => {
        m.gem(star(9, [1.5, 0.95]), CREAM, { h: 0.12, thick: 0.06, side: AMBER });
        m.at({ z: 0.3, s: 0.68 }, () => daisy(m));
      }),
      { ...PROP, yaw: 0.2, pitch: 0.15, zoom: 0.31 },
    ],
    cloud: [
      build((m) => {
        for (const [x, y, z, r] of [
          [-0.78, -0.16, 0, 0.66],
          [0.8, -0.16, 0, 0.68],
          [0, 0.55, -0.1, 0.82],
          [0, -0.66, 0, 0.7],
          [-0.1, 0, -0.1, 0.9],
        ])
          m.at({ x, y, z }, () => m.ball(r, r, r, 8, 6, r > 0.75 ? '#97e452' : TOXIC));
      }),
      { yaw: 0, pitch: 0.1, zoom: 0.32 },
      [mini(() => MODELS.wasp(0.7), 0, 0, 0.72)],
    ],
    // three cells of honeycomb, the money for the shop
    comb: [
      build((m) => {
        for (const [x, y] of [
          [0, 0.72],
          [-0.72, -0.5],
          [0.72, -0.5],
        ])
          m.at({ x, y }, () => {
            m.gem(star(6, [0.84], 0.25), (k) => (k === -1 ? '#b86a00' : GOLD), {
              h: -0.02,
              thick: 0.34,
              flat: 0.62,
              side: AMBER,
            });
            m.at({ z: 0.32 }, () => m.gem(star(6, [0.5], 0.25), '#ffdf6e', { h: 0.14, thick: 0.02 }));
          });
      }),
      { ...PROP, yaw: 0.42, zoom: 0.275, up: 0 },
    ],
    // two bees who get on well
    pals: [
      build((m) =>
        m.at({ y: 1.12, rz: Math.PI }, () => {
          for (const s of [-1, 1])
            m.at({ x: s * 0.24, y: -0.18 }, () => m.ball(0.34, 0.34, 0.24, 8, 6, '#ff5d6c'));
          m.at({ y: 0.12 }, () => m.ball(0.38, 0.42, 0.24, 7, 5, '#ff5d6c'));
        }),
      ),
      { ...PROP, yaw: 0, pitch: 0.1, zoom: 0.31, up: 0 },
      [
        mini(() => MODELS.bee(0.6), -0.62, -0.28, 0.72),
        mini(() => MODELS.bee(0.6, OUTFITS.look({ coat: 'blue' })), 0.66, -0.36, 0.72),
      ],
    ],
    ...CARD_ICONS({
      build,
      star,
      blossom,
      goldFlower,
      starGem,
      sunRays,
      streak,
      mini,
      PROP,
      COL: { GOLD, AMBER, CREAM, RED, SKY, LEAF, STEM, DARK },
    }),
    face_honey: [build(marigold), FACE],
    face_war: [build(thistle), FACE],
    face_nurse: [build(clover), { ...FACE, up: 0.3 }],
    face_hunter: [build(bramble), { ...FACE, zoom: 0.25, up: 0.56 }],
    face_trade: [build(primrose), { ...FACE, zoom: 0.275, up: 0.36 }],
    face_tiny: [build(foxglove), { ...FACE, zoom: 0.27, up: 0.46 }],
    face_lazy: [build(dandelion), { ...FACE, zoom: 0.29, up: 0.4 }],
  };
  const FIRST =
    'hive comb face_honey face_war face_nurse face_hunter face_trade face_tiny face_lazy bee sting wing jarI flower queen'.split(
      ' ',
    );

  // Draws one icon. Creatures inside an icon get their own view, so they always look their best.
  // wear is only for the bee, which has on whatever the player's bees do
  let dressedIn = {};
  function paint(name, size = 168, wear = M.wear) {
    dressedIn = wear;
    const [model, at, extras = []] = list[name],
      view = typeof at === 'function' ? at() : at,
      canvas = lowpoly.bake(size, model(), view),
      g = canvas.getContext('2d');
    for (const { tris, x, y, s } of extras) {
      const z = size * s,
        c = lowpoly.bake(Math.round(z), tris(), { ...BUG, outline: size / 72 });
      g.drawImage(c, size * (0.5 + x * view.zoom) - z / 2, size * (0.5 - y * view.zoom) - z / 2);
    }
    return canvas;
  }
  // only their heads, for the queen on the main menu
  const heads = {
    honey: marigold,
    war: thistle,
    nurse: clover,
    hunter: bramble,
    trade: primrose,
    tiny: foxglove,
    lazy: dandelion,
  };
  const isCard = (n) => n.startsWith('k_');
  const put = (name, url) =>
    (document.getElementById(name).innerHTML = `<image href="${url}" width="60" height="60"/>`);
  const redraw = (name) =>
    put(name, bakery.get('icon', name, name === 'bee' ? JSON.stringify(M.wear) : '{}'));
  // Adds an empty symbol for every icon, then fills them in, starting with the ones on the main menu
  function install() {
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
      names = [...new Set([...FIRST, ...Object.keys(list)])];
    defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0';
    defs.innerHTML = names.map((n) => `<symbol id="${n}" viewBox="0 0 60 60"></symbol>`).join('');
    document.body.append(defs);
    const fetch = (n) =>
      bakery
        .want(!isCard(n), 'icon', n, n === 'bee' ? JSON.stringify(OUTFITS.worn(SAVED)) : '{}')
        .then((url) => put(n, url));
    // nobody needs the cards before the first day is over, so the game opens without them
    names.filter(isCard).forEach(fetch);
    Promise.all(names.filter((n) => !isCard(n)).map(fetch)).then(() => (ICONS.ready = true));
  }
  // Makes sure of an icon that is about to be shown
  const need = (name) => isCard(name) && !document.getElementById(name).firstChild && redraw(name);
  return { names: Object.keys(list), heads, paint, redraw, need, install, ready: false };
})();
if (typeof importScripts === 'undefined') ICONS.install(); // a worker has no page to put them on
