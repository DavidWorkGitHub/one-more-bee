// Every creature as a low-poly model. Your bees have big friendly faces. Enemies are long, sharp and faceted.
// Each function takes a wing angle and returns triangles for lowpoly.js.

const MODELS = (() => {
  const DARK = '#24191c',
    WHITE = '#fbf8ee',
    PUPIL = '#17100f',
    GOLD = '#ffd23a',
    HORN = '#ffe2a8';
  const both = (fn) => [-1, 1].forEach(fn);
  const PALETTE = {
    bee: { a: '#ffc021', b: DARK, head: '#ffc021', limb: DARK, wing: '#bfe9f7cc' },
    wasp: { a: '#ff7a1c', b: '#2b1210', head: '#ff8f2a', wing: '#d8dee6cc' },
    hornet: { a: '#e8471c', b: '#2a0e12', head: '#f0601f', wing: '#e8c9b4cc' },
    queen: { a: '#ffb400', b: '#4a1040', head: '#c22a6e', wing: '#f7b3c6cc' },
  };

  function crown(m, R, up, col = GOLD, jewel = '#ff4f6a', n = 6) {
    const y = R * up,
      r = R * 0.5,
      at = (a, k, h) => [Math.cos(a) * r * k, y + h, Math.sin(a) * r * k];
    m.at({ x: -R * 0.08, rz: 0.12 }, () => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * Math.PI,
          b = ((i + 1) / n) * 2 * Math.PI,
          [x, h, z] = at(a, 1.06, R * 0.02);
        m.tube([at(a, 1, 0), at(b, 1, 0)], R * 0.09, 4, col);
        m.tube([at((a + b) / 2, 1, 0), at((a + b) / 2, 1.22, R * 0.58)], [R * 0.17, 0.006], 4, col);
        m.at({ x, y: h, z }, () => m.ball(R * 0.08, R * 0.08, R * 0.08, 5, 3, jewel));
      }
    });
  }

  // ==== Bees ====
  function bigEyes(m, R, brow) {
    both((s) =>
      m.at({ x: R * 0.72, y: R * 0.24, z: s * R * 0.47 }, () => {
        m.ball(R * 0.36, R * 0.36, R * 0.36, 8, 6, WHITE);
        m.at({ x: R * 0.28, y: brow ? -R * 0.03 : R * 0.02, z: s * R * 0.03 }, () =>
          m.ball(R * 0.12, R * 0.15, R * 0.14, 6, 4, PUPIL),
        );
        if (brow)
          m.tube(
            [
              [R * 0.33, R * 0.1, -s * R * 0.36],
              [R * 0.36, R * 0.27, 0],
              [R * 0.16, R * 0.5, s * R * 0.38],
            ],
            [R * 0.09, R * 0.11, R * 0.05],
            5,
            brow,
          );
      }),
    );
  }
  function feelers(m, R, col, tip) {
    both((s) => {
      m.tube(
        [
          [R * 0.2, R * 0.85, s * R * 0.3],
          [R * 0.32, R * 1.3, s * R * 0.42],
          [R * 0.62, R * 1.62, s * R * 0.55],
        ],
        R * 0.07,
        5,
        col,
      );
      m.at({ x: R * 0.66, y: R * 1.68, z: s * R * 0.57 }, () =>
        m.ball(R * 0.15, R * 0.15, R * 0.15, 6, 4, tip),
      );
    });
  }
  // curve above 0 smiles, below 0 frowns
  const mouth = (m, R, curve = 1) =>
    m.tube(
      [
        [R * 0.9, -R * (0.29 - 0.09 * curve), -R * 0.3],
        [R * 0.95, -R * (0.29 + 0.09 * curve), 0],
        [R * 0.9, -R * (0.29 - 0.09 * curve), R * 0.3],
      ],
      R * 0.05,
      5,
      '#5a1c14',
    );
  const cheeks = (m, R, col = '#ff8b62') =>
    both((s) =>
      m.at({ x: R * 0.86, y: -R * 0.12, z: s * R * 0.52 }, () =>
        m.ball(R * 0.05, R * 0.1, R * 0.12, 6, 3, col),
      ),
    );
  function limbs(m, p, boots) {
    both((s) => {
      m.tube(
        [
          [0.34, -0.06, s * 0.36],
          [0.5, -0.3, s * 0.58],
          [0.74, -0.36, s * 0.56],
        ],
        [0.075, 0.065, 0.06],
        5,
        p.limb,
      );
      m.at({ x: 0.82, y: -0.36, z: s * 0.55 }, () => m.ball(0.13, 0.12, 0.12, 6, 4, p.a));
      m.tube(
        [
          [-0.18, -0.42, s * 0.22],
          [-0.1, -0.76, s * 0.26],
          [-0.2, -1.02, s * 0.26],
        ],
        [0.085, 0.075, 0.07],
        5,
        p.limb,
      );
      m.at({ x: -0.1, y: -1.1, z: s * 0.26, rz: -0.25 }, () => {
        m.ball(0.21, 0.13, 0.13, 7, 5, boots);
        m.at({ x: -0.1, y: 0.1 }, () => m.ball(0.1, 0.1, 0.11, 6, 4, p.a));
      });
    });
  }
  function scarf(m, R) {
    m.tube(
      [
        [-R * 0.42, -R * 0.62, -R * 0.55],
        [R * 0.12, -R * 0.86, -R * 0.5],
        [R * 0.34, -R * 0.9, 0],
        [R * 0.12, -R * 0.86, R * 0.5],
        [-R * 0.42, -R * 0.62, R * 0.55],
      ],
      R * 0.13,
      6,
      '#e2553d',
    );
    m.at({ x: -R * 0.5, y: -R * 0.5, z: R * 0.45, rz: 0.25, ry: -0.3 }, () =>
      m.plate(
        [
          [0, -0.1],
          [0, 0.1],
          [-0.62, 0.17],
          [-0.5, 0],
          [-0.66, -0.1],
        ],
        0.03,
        '#e2553d',
      ),
    );
  }
  function buddy(flap, { head = 0.62, stripes = 8, fat = 1, arms = true, wing = 1.25, wears } = {}) {
    const m = lowpoly.builder(),
      p = PALETTE.bee;
    m.at({ rz: 0.3 }, () => {
      m.at({ x: -0.28, y: -0.06 }, () =>
        m.ball(0.78, 0.56 * fat, 0.56 * fat, 9, stripes, (i) => (i % 2 ? p.a : p.b)),
      );
      for (const i of [0, 1])
        both((s) =>
          m.at(
            {
              x: -0.05 - i * 0.24,
              y: 0.42 - i * 0.05,
              z: s * 0.18,
              rx: -s * (flap - i * 0.28),
              ry: s * (0.2 + i * 0.4),
            },
            () => {
              const l = s * wing * (1 - i * 0.28);
              m.plate(
                [
                  [0.08, 0],
                  [0.2, l * 0.45],
                  [0.16, l * 0.85],
                  [-0.02, l],
                  [-0.22, l * 0.86],
                  [-0.27, l * 0.45],
                  [-0.08, 0],
                ],
                0.018,
                p.wing,
              );
            },
          ),
        );
    });
    if (arms) limbs(m, p, '#e2553d');
    m.at({ x: 0.66, y: 0.44 }, () => {
      m.ball(head, head * 0.98, head, 10, 8, (i) => (i < 2 ? p.b : p.head));
      bigEyes(m, head);
      feelers(m, head, p.limb, p.a);
      mouth(m, head);
      wears?.(m, head);
    });
    return m.tris;
  }

  // ==== Enemies ====
  function legs(m, col, spread = 1, step = 0) {
    for (let i = 0; i < 3; i++)
      both((s) => {
        const x = 0.32 - i * 0.24,
          a = (1 - i) * 0.35,
          k = step * 0.1 * (i % 2 ? -s : s);
        m.tube(
          [
            [x, -0.22, s * 0.2],
            [x + a * 0.5, -0.08, s * 0.62 * spread],
            [x + a * 1.1 + k, -0.64, s * 0.82 * spread],
          ],
          [0.07, 0.065, 0.022],
          4,
          col,
        );
      });
  }
  function sharpWings(m, flap, col, len) {
    for (const i of [0, 1])
      both((s) =>
        m.at(
          { x: 0.12 - i * 0.24, y: 0.34, z: s * 0.12, rx: -s * (flap - i * 0.2), ry: s * (0.35 + i * 0.4) },
          () => {
            const l = s * len * (1 - i * 0.3);
            m.plate(
              [
                [0.06, 0],
                [0.23, l * 0.55],
                [0.07, l],
                [-0.18, l * 0.72],
                [-0.08, 0],
              ],
              0.012,
              col,
            );
          },
        ),
      );
  }
  // one long cut eye on each side, with a single glint
  const cutEyes = (m, R, col = PUPIL, glint = '#8d95b0') =>
    both((s) =>
      m.at({ x: R * 0.45, y: R * 0.24, z: s * R * 0.62, ry: -s * 0.5, rz: 0.35 }, () => {
        m.ball(R * 0.42, R * 0.6, R * 0.36, 6, 5, col);
        m.at({ x: R * 0.2, y: R * 0.3, z: s * R * 0.22 }, () =>
          m.ball(R * 0.13, R * 0.13, R * 0.1, 5, 3, glint),
        );
      }),
    );
  function stinger(p, flap, { long = 1, wing = 1.7, eye, glint, fur, wears } = {}) {
    const m = lowpoly.builder(),
      R = 0.38;
    m.at({ x: -0.78, y: -0.1, rz: 0.16 }, () => {
      m.ball(
        0.88 * long,
        0.44 * long,
        0.44 * long,
        6,
        7,
        (i) => (i % 2 ? p.a : p.b),
        (t) => Math.sin(Math.pow(t, 0.6) * Math.PI),
      );
      m.tube(
        [
          [-0.8 * long, 0, 0],
          [-1.25 * long, -0.03, 0],
        ],
        [0.09, 0.004],
        4,
        '#fff1d0',
      );
    });
    m.at({ x: 0.08, y: 0.06 }, () => m.ball(0.46, 0.42, 0.42, 7, 5, (i, j) => fur || (j % 2 ? p.head : p.a)));
    m.at({ x: 0.64, y: 0.08 }, () => {
      m.ball(R * 0.9, R, R * 1.05, 7, 5, p.head);
      cutEyes(m, R, eye, glint);
      both((s) => {
        m.tube(
          [
            [R * 0.5, R * 0.7, s * R * 0.25],
            [R, R * 1.35, s * R * 0.5],
            [R * 1.75, R * 1.3, s * R * 0.75],
          ],
          [0.045, 0.04, 0.025],
          4,
          p.b,
        );
        m.tube(
          [
            [R * 0.75, -R * 0.45, s * R * 0.35],
            [R * 1.3, -R * 0.8, s * R * 0.12],
          ],
          [0.085, 0.005],
          4,
          p.b,
        );
      });
      wears?.(m, R);
    });
    legs(m, p.b);
    sharpWings(m, flap, p.wing, wing);
    return m;
  }

  const wasp = (flap) => stinger(PALETTE.wasp, flap).tris;
  function hornet(flap) {
    const m = stinger(PALETTE.hornet, flap, {
      long: 1.12,
      wing: 1.9,
      eye: '#ffc021',
      glint: WHITE,
      wears: (m, R) =>
        both((s) =>
          m.tube(
            [
              [-R * 0.1, R * 0.75, s * R * 0.55],
              [-R * 0.1, R * 1.5, s * R * 1.05],
              [R * 0.55, R * 2.05, s * R * 1.05],
            ],
            [R * 0.24, R * 0.17, 0.005],
            4,
            HORN,
          ),
        ),
    });
    // a row of spikes down its back
    for (let i = 0; i < 4; i++) {
      const x = -0.42 - i * 0.28;
      m.tube(
        [
          [x, 0.32 - i * 0.05, 0],
          [x - 0.2, 0.8 - i * 0.13, 0],
        ],
        [0.13, 0.005],
        4,
        HORN,
      );
    }
    return m.tris;
  }
  const vespera = (flap) =>
    stinger(PALETTE.queen, flap, {
      long: 1.15,
      wing: 2,
      eye: '#ffe27a',
      glint: WHITE,
      fur: '#fff0dc',
      wears: (m, R) => crown(m, R * 1.55, 0.74),
    }).tris;
  function beetle(cracked, step = 0) {
    const m = lowpoly.builder(),
      R = 0.4;
    m.at({ x: -0.25, y: 0.05 }, () => {
      if (cracked) {
        // the shell has split in two, and the soft body shows
        m.ball(0.95, 0.5, 0.56, 7, 6, (i) => (i % 2 ? '#f0a596' : '#e08a86'));
        both((s) =>
          m.at({ x: -0.05, y: 0.36, z: s * 0.56, rx: s * 0.8, rz: 0.3 }, () =>
            m.ball(0.78, 0.15, 0.36, 6, 4, '#2bb39c'),
          ),
        );
      } else m.ball(0.98, 0.64, 0.72, 8, 5, (i, j) => (j % 2 ? '#2bb39c' : '#1c8f80'), undefined, 0.5);
    });
    m.at({ x: 0.74, y: 0.02 }, () => {
      m.ball(R, R, R * 1.1, 7, 5, '#1f5a66');
      m.at({ x: R * 0.12, y: R * 0.04 }, () => cutEyes(m, R * 1.02, '#ff5a48', WHITE));
      m.tube(
        [
          [R * 0.4, R * 0.6, 0],
          [R * 1.25, R * 1.25, 0],
          [R * 1.2, R * 2.4, 0],
        ],
        [0.15, 0.12, 0.005],
        5,
        HORN,
      );
    });
    legs(m, '#0d3a42', 1.25, step);
    return m.tris;
  }
  function dragonfly(flap) {
    const m = lowpoly.builder();
    m.tube(
      [-1.9, -1.45, -1.05, -0.65, -0.3, 0.05].map((x) => [x, x < -1 ? (-1 - x) * 0.14 : 0, 0]),
      [0.1, 0.15, 0.13, 0.17, 0.18, 0.24],
      6,
      (i) => (i % 2 ? '#7a26ac' : '#b03fe0'),
    );
    m.at({ x: 0.2 }, () => m.ball(0.44, 0.36, 0.34, 6, 5, '#c45cf0'));
    m.at({ x: 0.68, y: 0.05 }, () => {
      m.ball(0.28, 0.28, 0.28, 6, 5, '#7a26ac');
      cutEyes(m, 0.48, '#ff5a48', WHITE);
    });
    for (const [x, a] of [
      [0.34, -0.12],
      [0.06, 0.25],
    ])
      both((s) =>
        m.at({ x, y: 0.28, z: s * 0.1, rx: -s * flap * 0.5, ry: s * a }, () =>
          m.plate(
            [
              [0.07, 0],
              [0.18, s],
              [0.04, s * 1.75],
              [-0.16, s * 1.3],
              [-0.08, 0],
            ],
            0.012,
            '#f3d4ffcc',
          ),
        ),
      );
    legs(m, '#4a1478', 0.7);
    return m.tris;
  }
  function weaver(step) {
    const m = lowpoly.builder();
    m.at({ x: -0.75, y: 0.2, rz: -0.2 }, () =>
      m.ball(
        0.88,
        0.64,
        0.68,
        8,
        6,
        (i, j) => (j === 0 && i > 0 && i < 5 ? '#ffc021' : j % 2 ? '#7a3fb0' : '#5b2a86'),
        (t) => Math.sin(Math.pow(t, 0.8) * Math.PI),
      ),
    );
    m.at({ x: 0.3, y: 0.05 }, () => {
      m.ball(0.52, 0.38, 0.44, 7, 5, '#8a4fc0');
      both((s) => {
        for (const [y, z, r] of [
          [0.08, 0.13, 0.11],
          [0.25, 0.22, 0.075],
          [0.27, 0.07, 0.065],
        ])
          m.at({ x: 0.43 - y * 0.3, y, z: s * z }, () => m.ball(r, r, r, 6, 4, '#ff5440'));
        m.tube(
          [
            [0.42, -0.14, s * 0.13],
            [0.62, -0.46, s * 0.08],
          ],
          [0.1, 0.005],
          4,
          '#fff4dc',
        );
      });
    });
    for (let i = 0; i < 4; i++)
      both((s) => {
        const a = 1.05 - i * 0.65,
          lift = Math.sin(step * 3 + i * 2 + s) * 0.07;
        m.tube(
          [
            [0.2 + a * 0.15, 0, s * 0.3],
            [0.2 + a * 0.75, 0.72 + lift, s],
            [0.2 + a * 1.3, -0.75, s * 1.5],
          ],
          [0.1, 0.085, 0.02],
          4,
          (k) => (k ? '#4a2070' : '#6a349c'),
        );
      });
    return m.tris;
  }

  return {
    PALETTE,
    parts: { both, bigEyes, feelers, mouth, cheeks, crown, DARK, WHITE },
    bee: (flap) =>
      buddy(flap, {
        wears: (m, R) => {
          cheeks(m, R);
          scarf(m, R);
        },
      }),
    royal: (flap) =>
      buddy(flap, {
        wears: (m, R) => {
          cheeks(m, R);
          crown(m, R * 1.15, 0.72);
        },
      }),
    // the swarm: smaller heads, wide stripes and nothing too thin to see
    swarm: (flap) => buddy(flap, { head: 0.46, stripes: 6, fat: 1.12, arms: false, wing: 1.1 }),
    wasp,
    hornet,
    vespera,
    beetle,
    dragonfly,
    weaver,
  };
})();
