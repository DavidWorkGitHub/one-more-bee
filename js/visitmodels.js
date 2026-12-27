// The visitors as 3D models: Nigel the snail, Pip the duckling, Pip's mum and Gary the frog. visitors.js says what they do.

const VISIT_MODELS = (() => {
  const PI = Math.PI,
    FRONT = PI / 2,
    both = (f) => [-1, 1].forEach(f),
    two = (a, b) => (i, j) => ((i + j) % 2 ? a : b),
    row = (cols) => (i) => cols[i];

  // an eye with an upper lid. lid goes from 0, wide open, to 1, shut
  function eye(m, s, r, { lid = 0, skin = '#ffffff', x = 0.62, y = 0, z = 0 } = {}) {
    m.ball(r, r, r, 9, 7, '#ffffff');
    if (lid < 0.95)
      m.at({ x: r * (x + 0.2), y: r * y, z: s * r * z }, () =>
        m.ball(r * 0.3, r * 0.44, r * 0.4, 7, 5, '#241510'),
      );
    if (lid)
      m.at({ x: -r * 0.02, y: r * (0.34 - lid * 0.62), rz: -0.2 }, () =>
        m.lathe(
          [
            [-0.02, r * 1.16],
            [r * 0.34, r * 1.14],
            [r * 0.72, r * 1.0],
            [r * (1 + lid * 0.4), r * 0.6],
            [r * (1.12 + lid * 0.5), 0.01],
          ],
          10,
          skin,
        ),
      );
  }
  // a line of points, bent into a tube
  const line = (m, pts, r, col, n = 5) => m.tube(pts, r, n, col);

  // ==== Nigel ====
  // He sells cards out of his shell. crawl goes round once for one wriggle, lid is how sleepy he looks, talk opens his
  // mouth, and fire lights the rocket on his back
  function nigel({ crawl = 0, lid = 0.62, talk = 0, fire = 0, shake = 0 } = {}) {
    const m = lowpoly.builder(),
      SKIN = '#c3a4e8',
      DARK = '#a583d2',
      w = Math.sin(crawl * 2 * PI),
      long = 1 + 0.07 * w,
      push = 0.16 * w;
    m.at({ y: 0.3, x: 0.2 }, () => m.ball(2.7 * long, 0.42 - 0.04 * w, 0.95, 12, 8, two(SKIN, DARK)));
    m.at({ x: 2.2 + push, y: 0.28 }, () => m.ball(0.9, 0.34, 0.8, 9, 6, '#d6bdf4'));
    const back = fire ? -0.35 : 0; // pressed back into his collar by the speed
    m.tube(
      [
        [1.7, 0.4, 0],
        [2.3 + push, 1.0, 0],
        [2.55 + push + back, 1.75, 0],
      ],
      [0.75, 0.62, 0.56],
      10,
      two(SKIN, DARK),
    );
    m.at({ x: 2.7 + push + back, y: 2.35, rz: fire ? 0.2 : 0.03 * w }, () => {
      m.ball(0.86, 0.8, 0.82, 11, 8, SKIN);
      m.at({ x: 0.5, y: -0.24 }, () => m.ball(0.52, 0.36, 0.6, 9, 6, '#dcc6f6'));
      both((s) =>
        m.at({ x: 0.6, y: 0.2, z: s * 0.36 }, () =>
          eye(m, s, fire ? 0.4 : 0.33, { lid: fire ? 0 : lid, skin: DARK, y: fire ? 0 : -0.18, z: -0.2 }),
        ),
      );
      both((s) =>
        m.at({ x: 0.8, y: fire ? 0.78 : 0.58, z: s * 0.36, rx: s * (fire ? -0.4 : 0.35), rz: -0.1 }, () =>
          m.box([-0.05, -0.05, -0.24], [0.09, 0.06, 0.24], '#4a3468'),
        ),
      );
      if (fire || talk)
        m.at({ x: 0.92, y: -0.36 }, () =>
          m.ball(0.12, fire ? 0.24 : 0.07 + 0.12 * talk, fire ? 0.28 : 0.2, 8, 5, '#4a2348'),
        );
      else
        line(
          m,
          [
            [0.96, -0.3, -0.3],
            [1.03, -0.36, 0],
            [0.9, -0.2, 0.42],
          ],
          0.045,
          '#5a3f7c',
        );
      // his hat, with the feelers sticking out of it. At full speed it only just stays on
      m.at({ y: fire ? 0.9 : 0.62, x: fire ? -0.3 : -0.06, rz: fire ? 0.5 : -0.1 }, () => {
        m.lathe(
          [
            [-0.02, 1.14],
            [0.05, 1.18],
            [0.1, 0.72],
          ],
          12,
          '#4a4152',
        );
        m.lathe(
          [
            [0.08, 0.72],
            [0.26, 0.72],
          ],
          12,
          '#e0a020',
        );
        m.lathe(
          [
            [0.24, 0.71],
            [0.72, 0.6],
            [0.8, 0.3],
            [0.7, 0.02],
          ],
          12,
          two('#5a5064', '#4f4659'),
        );
      });
      both((s) => {
        const lean = fire ? -0.7 : 0.1 * w;
        m.tube(
          [
            [0.04, 1.4, s * 0.4],
            [0.24 + lean, 2.1, s * 0.66],
          ],
          [0.07, 0.05],
          5,
          DARK,
        );
        m.at({ x: 0.24 + lean, y: 2.2, z: s * 0.68 }, () => m.ball(0.14, 0.14, 0.14, 7, 5, '#f28ab8'));
      });
    });
    // a tall, pointy shell
    m.at({ x: -0.55, y: 0.55 + 0.04 * w, rz: 0.14 + 0.02 * w + shake }, () => {
      const R = [1.55, 1.42, 1.18, 0.94, 0.7, 0.46],
        H = [0, 0.95, 1.8, 2.55, 3.18, 3.68];
      R.forEach((r, i) =>
        m.at({ y: H[i] }, () =>
          m.lathe(
            [
              [0, r * 0.86],
              [0.22 * (1 - i * 0.07), r],
              [0.62 * (1 - i * 0.08), r * 0.97],
              [0.98 * (1 - i * 0.1), (R[i + 1] || 0.12) * 0.86],
            ],
            13,
            (a, b) => ['#2fa59d', '#f4e3b8', '#27908a'][a === 1 ? 1 : b % 2 ? 0 : 2],
          ),
        ),
      );
      // the lamp on top
      m.at({ y: 4.25 }, () => {
        line(
          m,
          [
            [0, -0.2, 0],
            [0, 0.5, 0],
            [0.5, 0.62, 0],
          ],
          0.045,
          '#6a5030',
        );
        m.at({ x: 0.5, y: 0.32 }, () => {
          m.lathe(
            [
              [-0.24, 0.16],
              [-0.2, 0.2],
              [0.12, 0.2],
              [0.2, 0.06],
            ],
            8,
            '#ffd257',
          );
          m.lathe(
            [
              [0.18, 0.2],
              [0.26, 0.05],
            ],
            8,
            '#6a5030',
          );
        });
      });
      stall(m, fire);
      rocket(m, fire);
    });
    return m.tris;
  }
  // The shop window in his shell. It is shut while he is flying
  function stall(m, shut) {
    m.at({ z: 1.28, y: 0.98, x: 0.12 }, () => {
      m.box([-0.86, -0.5, -0.35], [0.86, 0.5, 0.12], (i) => (i === 0 ? '#3a2418' : '#8a5a34'));
      m.box([-1.02, -0.62, -0.2], [1.02, -0.46, 0.46], '#b07a44');
      if (shut) {
        m.box([-0.82, -0.44, 0.1], [0.82, 0.48, 0.18], '#c98a4a');
        return;
      }
      for (let i = 0; i < 7; i++)
        m.at({ x: -0.9 + i * 0.3, y: 0.62 }, () =>
          m.flat(
            [
              [-0.15, 0.08, 0.02],
              [0.15, 0.08, 0.02],
              [0.15, -0.2, 0.66],
              [0, -0.33, 0.72],
              [-0.15, -0.2, 0.66],
            ],
            i % 2 ? '#fff6e0' : '#e2442f',
          ),
        );
      [
        ['#ffb81f', '#e2442f', -0.5],
        ['#5cc8f5', '#ffffff', 0.02],
        ['#b48af5', '#ffd23a', 0.52],
      ].forEach(([col, mark, x], i) =>
        m.at({ x, y: -0.02, z: 0.2, rz: (i - 1) * -0.12, s: 0.86 }, () => {
          const box = (a, b) => [
            [-a, -b],
            [a, -b],
            [a, b],
            [-a, b],
          ];
          m.gem(box(0.3, 0.42), '#fff6e0', { h: 0.01, thick: 0.03, flat: 0.98, side: '#d8c8a0' });
          m.at({ z: 0.05, y: 0.1 }, () => m.gem(box(0.23, 0.23), col, { h: 0.01, thick: 0.01, flat: 0.95 }));
          m.at({ z: 0.08, y: 0.11 }, () =>
            m.gem(
              [
                [0, 0.17],
                [0.12, 0],
                [0, -0.17],
                [-0.12, 0],
              ],
              mark,
              { h: 0.03, thick: 0.01 },
            ),
          );
        }),
      );
    });
  }
  // Bought from a mole. It has only gone wrong eleven times
  function rocket(m, fire) {
    m.at({ x: -0.15, y: 2.72, z: 1.08, rz: -FRONT + 0.06, s: 1.3 }, () => {
      m.lathe(
        [
          [-1.05, 0.42],
          [-0.9, 0.5],
          [0.55, 0.5],
          [0.7, 0.46],
        ],
        10,
        row(['#8a94a4', '#f4ead2', '#e2442f']),
      );
      m.at({ y: -0.35 }, () =>
        m.lathe(
          [
            [0, 0.52],
            [0.3, 0.52],
          ],
          10,
          two('#e2442f', '#ffffff'),
        ),
      );
      m.lathe(
        [
          [0.7, 0.46],
          [1.0, 0.34],
          [1.3, 0.01],
        ],
        10,
        two('#e2442f', '#c93622'),
      );
      m.lathe(
        [
          [-1.38, 0.5],
          [-1.05, 0.3],
        ],
        10,
        '#59667a',
      );
      for (let i = 0; i < 4; i++)
        m.at({ ry: i * FRONT + 0.6 }, () =>
          m.at({ x: 0.5 }, () =>
            m.gem(
              [
                [0, -0.2],
                [0.62, -1.05],
                [0.5, -1.3],
                [0, -0.95],
              ],
              '#ffc021',
              { h: 0.02, thick: 0.07, side: '#d99410' },
            ),
          ),
        );
      if (fire) {
        for (const [r, long, col] of [
          [0.46, 2.3, '#ff6a1f'],
          [0.33, 1.6, '#ffb52a'],
          [0.19, 1.0, '#fff3b0'],
        ])
          m.lathe(
            [
              [-1.38 - long * (0.85 + 0.15 * fire), 0.01],
              [-1.38 - long * 0.4, r * 1.15],
              [-1.34, r * 0.8],
            ],
            8,
            col,
          );
      } else
        line(
          m,
          [
            [0, -1.4, 0],
            [0.12, -1.75, 0.1],
            [0.4, -1.8, 0.1],
          ],
          0.045,
          '#fff3cf',
        );
    });
    // the straps that hold it, more or less
    for (const x of [-0.55, 0.35])
      m.at({ x: x * 0.7, y: 2.72 }, () =>
        m.tube(
          [
            [x * 0.3, 0.1, -0.86],
            [x * 0.5, 0.62, 0.5],
            [x * 0.5, 0.72, 1.12],
            [x * 0.5, 0, 1.78],
            [x * 0.5, -0.66, 1.0],
          ],
          0.09,
          5,
          '#6a4326',
        ),
      );
  }

  // ==== Pip ====
  // step goes from -1 to 1 for one foot and then the other. sad hides him in his hat, and map is what he is holding
  function pip({ step = 0, sad = 0, map = true, wave = 0 } = {}) {
    const m = lowpoly.builder(),
      YELLOW = '#ffd84a',
      ORANGE = '#ff9a2e',
      down = sad * 0.55;
    both((s) => {
      const up = Math.max(0, step * s) * 0.45,
        go = step * s * 0.4 + sad * 0.5;
      m.at({ z: s * 0.52, x: s * 0.06 + go, y: up }, () => {
        if (!sad)
          line(
            m,
            [
              [0, 0.55, 0],
              [-go * 0.6, 1.3, 0],
            ],
            0.13,
            ORANGE,
            6,
          );
        m.lathe(
          [
            [0, 0.36],
            [0.1, 0.42],
            [0.85, 0.36],
            [1.0, 0.42],
          ],
          9,
          (i) => (i === 2 ? '#7ab8f0' : '#3f86d6'),
        );
        m.at({ x: 0.28, y: 0.2 }, () => m.ball(0.52, 0.26, 0.36, 8, 5, '#3f86d6'));
      });
    });
    m.at({ y: -down, rx: step * 0.09 }, () => {
      m.at({ y: 2.0 }, () => m.ball(1.25, 1.05, 1.05, 12, 8, two(YELLOW, '#ffcb33')));
      m.tube(
        [
          [-1.0, 2.2, 0],
          [-1.7, 2.85, 0],
        ],
        [0.5, 0.05],
        7,
        YELLOW,
      );
      m.at({ x: 0.35, y: 1.75 }, () => m.ball(0.95, 0.8, 0.85, 10, 7, '#fff0b0'));
      m.at({ x: 0.55, y: 3.6 - sad * 0.25, rz: -sad * 0.16 }, () => {
        m.ball(1.05, 1.0, 1.0, 12, 9, two(YELLOW, '#ffcf3c'));
        both((s) => {
          m.at({ x: 0.7, y: 0.16, z: s * 0.43 }, () =>
            eye(m, s, 0.36, { x: 0.6, y: 0.1, z: -0.1, lid: sad, skin: '#f0b92a' }),
          );
          if (!sad)
            m.at({ x: 0.8, y: 0.68, z: s * 0.42, rx: s * 0.5 }, () =>
              m.box([-0.05, -0.04, -0.22], [0.08, 0.05, 0.22], '#c98a14'),
            );
          m.at({ x: 0.62, y: -0.26, z: s * 0.68 }, () => m.ball(0.16, 0.14, 0.18, 7, 5, '#ffab7a'));
          // crying, in both directions at once
          if (sad)
            for (const [x, y, z] of [
              [1.02, -0.05, 0.56],
              [1.2, 0.22, 0.86],
              [1.18, 0.06, 1.16],
            ])
              m.at({ x, y, z: s * z }, () => m.ball(0.1, 0.15, 0.1, 6, 5, '#7accff'));
        });
        m.at({ x: 1.0, y: -0.24 }, () => {
          m.ball(0.52, 0.15, 0.38, 9, 5, ORANGE);
          m.at({ y: -0.13 - (sad || wave) * 0.2, x: -0.08 }, () => m.ball(0.4, 0.1, 0.3, 8, 5, '#e87a18'));
          if (sad || wave) m.at({ y: -0.16, x: -0.14 }, () => m.ball(0.3, 0.14, 0.26, 8, 5, '#a83a2a'));
        });
        // a knitted hat, one size too big
        m.at({ y: 0.5 - sad * 0.24, x: -0.12 + sad * 0.12, rz: 0.16 - sad * 0.26 }, () => bobbleHat(m));
      });
      // his bag, with a bed roll on top
      m.at({ x: -0.85, y: 2.35, rz: 0.12 }, () => {
        m.box(
          [-0.72, -0.75, -0.62],
          [0.1, 0.62, 0.62],
          row(['#4fae7a', '#3f9a68', '#66c08c', '#3f9a68', '#3a8c5e', '#4fae7a']),
        );
        m.box([-0.86, -0.6, -0.42], [-0.7, 0.05, 0.42], '#7ac89a');
        m.at({ y: 0.82, x: -0.3 }, () =>
          m.tube(
            [
              [0, 0, -0.7],
              [0, 0, 0.7],
            ],
            0.24,
            8,
            '#e8c890',
          ),
        );
      });
      both((s) =>
        line(
          m,
          [
            [-0.6, 2.95, s * 0.72],
            [0.45, 2.72, s * 0.95],
            [0.55, 1.9, s * 1.04],
            [-0.6, 1.6, s * 0.8],
          ],
          0.08,
          '#2f7a52',
        ),
      );
      const wing = two(YELLOW, '#ffc62e');
      if (map) {
        both((s) =>
          m.tube(
            [
              [0.1, 2.3, s],
              [0.95, 1.9, s * 0.95],
              [1.5, 2.15, s * 0.56],
            ],
            [0.34, 0.26, 0.1],
            7,
            wing,
          ),
        );
        m.at({ x: 1.62, y: 2.2, ry: FRONT - 0.05, rx: -0.35 }, () => treasureMap(m));
      } else
        both((s) =>
          m.tube(
            [
              [0.1, 2.3, s],
              [wave ? 0.2 : -0.1, 2.0 + wave * 1.2, s * (1.25 + wave * 0.4)],
              [wave ? 0.4 : -0.5, 1.6 + wave * 2.2, s * (1.2 + wave * 0.5)],
            ],
            [0.34, 0.28, 0.08],
            7,
            wing,
          ),
        );
    });
    return m.tris;
  }
  function bobbleHat(m) {
    m.lathe(
      [
        [0, 1.0],
        [0.05, 1.08],
        [0.36, 1.06],
        [0.4, 0.98],
      ],
      13,
      two('#f4ead2', '#e4d6b4'),
    );
    m.lathe(
      [
        [0.36, 0.96],
        [0.75, 0.8],
        [1.02, 0.45],
        [1.1, 0.02],
      ],
      13,
      (i, j) => (i === 1 ? '#ffffff' : j % 2 ? '#3fa58a' : '#2f8c74'),
    );
    m.at({ y: 1.22 }, () => m.ball(0.3, 0.3, 0.3, 8, 6, two('#ffffff', '#e8e2d0')));
  }
  // He holds it upside down
  function treasureMap(m) {
    for (let i = 0; i < 3; i++)
      m.flat(
        [
          [-0.75 + i * 0.5, -0.42, (i % 2) * 0.12],
          [-0.25 + i * 0.5, -0.42, ((i + 1) % 2) * 0.12],
          [-0.25 + i * 0.5, 0.42, ((i + 1) % 2) * 0.12],
          [-0.75 + i * 0.5, 0.42, (i % 2) * 0.12],
        ],
        i % 2 ? '#efe0b8' : '#fff3d2',
      );
    for (const z of [0.17, -0.05]) {
      for (const [x, y] of [
        [-0.6, -0.25],
        [-0.35, -0.05],
        [-0.1, -0.16],
        [0.12, 0.06],
        [0.34, 0],
      ])
        m.at({ x, y, z }, () => m.box([-0.08, -0.045, -0.012], [0.08, 0.045, 0.012], '#e2442f'));
      m.at({ x: 0.56, y: 0.18, z }, () => {
        for (const rz of [0.78, -0.78])
          m.at({ rz }, () => m.box([-0.17, -0.05, -0.012], [0.17, 0.05, 0.012], '#e2442f'));
      });
    }
  }
  // His mum, swimming. Where there is no pond, she has brought her own
  function mum({ bob = 0, wave = 0, pool = false } = {}) {
    const m = lowpoly.builder(),
      CREAM = '#fff3dc',
      SHADE = '#ecd9b6',
      feather = two(CREAM, SHADE);
    m.at({ y: bob * 0.16, rz: bob * 0.03 }, () => {
      m.at({ y: 1.0 }, () => m.ball(2.2, 1.15, 1.35, 13, 8, feather));
      m.tube(
        [
          [-1.6, 1.3, 0],
          [-2.7, 2.3, 0],
        ],
        [0.8, 0.06],
        8,
        feather,
      );
      both((s) =>
        m.at({ x: -0.3, y: 1.35, z: s * 1.2, rx: s * 0.16 }, () =>
          m.ball(1.3, 0.66, 0.26, 10, 6, two('#f0dcb4', '#e2c998')),
        ),
      );
      m.tube(
        [
          [1.3, 1.4, 0],
          [1.75, 2.5, 0],
          [1.7, 3.3, 0],
        ],
        [0.85, 0.58, 0.55],
        10,
        feather,
      );
      // pearls
      for (let i = 0; i < 11; i++)
        m.at(
          {
            x: 1.72 + Math.cos(i * 0.571) * 0.66,
            y: 2.32 + Math.cos(i * 0.571) * -0.14,
            z: Math.sin(i * 0.571) * 0.66,
          },
          () => m.ball(0.13, 0.13, 0.13, 6, 4, '#ffffff'),
        );
      m.at({ x: 1.95, y: 3.85 }, () => {
        m.ball(0.92, 0.84, 0.86, 12, 9, feather);
        both((s) => {
          m.at({ x: 0.58, y: 0.16, z: s * 0.4 }, () =>
            eye(m, s, 0.29, { x: 0.6, lid: 0.3, skin: '#7ab8e8' }),
          );
          m.at({ x: 0.55, y: -0.24, z: s * 0.62 }, () => m.ball(0.17, 0.13, 0.18, 7, 5, '#ff9a9a'));
          // lashes
          for (const q of [-0.3, 0, 0.3])
            m.at({ x: 0.86, y: 0.42, z: s * (0.42 + q * 0.5), rx: s * q, rz: -0.5 }, () =>
              m.box([-0.02, 0, -0.025], [0.02, 0.2, 0.025], '#4a3420'),
            );
        });
        m.at({ x: 0.95, y: -0.16 }, () => {
          m.ball(0.5, 0.14, 0.34, 9, 5, '#ff9a2e');
          m.at({ y: -0.12 - wave * 0.14, x: -0.08 }, () => m.ball(0.38, 0.09, 0.27, 8, 5, '#e87a18'));
        });
        // her Sunday hat
        m.at({ y: 0.52, x: -0.1, rz: 0.14 }, () => {
          m.lathe(
            [
              [-0.02, 1.4],
              [0.04, 1.46],
              [0.12, 0.8],
            ],
            13,
            two('#f28ab8', '#e8749f'),
          );
          m.lathe(
            [
              [0.1, 0.8],
              [0.28, 0.79],
            ],
            13,
            '#ffffff',
          );
          m.lathe(
            [
              [0.26, 0.78],
              [0.6, 0.62],
              [0.72, 0.02],
            ],
            13,
            two('#f28ab8', '#e8749f'),
          );
          m.at({ x: 0.62, y: 0.26, z: 0.56 }, () => {
            for (let i = 0; i < 5; i++)
              m.at({ y: Math.sin(i * 1.257) * 0.2, z: Math.cos(i * 1.257) * 0.2 }, () =>
                m.ball(0.12, 0.17, 0.17, 6, 5, '#ffd84a'),
              );
            m.ball(0.17, 0.12, 0.12, 6, 5, '#ff8a2a');
          });
        });
      });
      // one wing up, to wave with
      if (wave)
        m.tube(
          [
            [0.4, 1.7, 1.2],
            [0.6, 2.7, 1.8],
            [0.5 + wave * 0.5, 3.6, 2.1 - wave * 0.4],
          ],
          [0.4, 0.42, 0.08],
          7,
          two('#f0dcb4', '#e2c998'),
        );
      if (!pool)
        m.at({ y: 0.28 }, () =>
          m.lathe(
            [
              [0, 2.7],
              [0.06, 2.35],
            ],
            16,
            '#d8f4ffb0',
          ),
        );
    });
    if (pool) {
      m.at({ y: 0.42 }, () =>
        m.lathe(
          [
            [0, 2.75],
            [0.05, 0.01],
          ],
          18,
          two('#6fd0ee', '#5cc2e6'),
        ),
      );
      for (const [y, col] of [
        [0.1, '#e2442f'],
        [0.52, '#fff6e0'],
      ])
        m.at({ y, rx: FRONT }, () => m.hoop(2.85, 2.85, 0.3, 18, col));
    }
    return m.tris;
  }

  // ==== Gary ====
  // He never stands still. hop lifts him off the ground, laugh throws his head back, and point is his free arm
  function gary({ hop = 0, laugh = 0, point = 0, tilt = 0 } = {}) {
    const m = lowpoly.builder(),
      BLUE = '#3a7be8',
      DEEP = '#2f66cc',
      ORANGE = '#ff8a2a',
      limb = two(ORANGE, '#ef7618'),
      low = (1 - hop) * 0.3; // knees bent
    m.at({ y: hop * 0.35 }, () => {
      both((s) =>
        m.at({ z: s * 0.95 }, () => {
          m.at({ x: 0.35 - hop * 0.3, y: 0.16 - hop * 0.2, rz: -hop * 0.7 }, () =>
            m.ball(0.85, 0.18, 0.5, 9, 5, ORANGE),
          );
          m.tube(
            [
              [0, 0.25 - hop * 0.1, 0],
              [-0.55 + hop * 0.35, 0.95 - low * 0.3, s * 0.3],
              [0.25 - hop * 0.25, 1.55 - low * 0.7, -s * 0.1],
              [-0.1, 2.05 - low, -s * 0.3],
            ],
            [0.24, 0.3, 0.36, 0.42],
            8,
            limb,
          );
        }),
      );
      m.at({ y: -low, rx: tilt, rz: laugh * 0.16 }, () => {
        m.at({ x: -0.1, y: 2.6 }, () => m.ball(0.98, 1.0, 1.02, 12, 8, two(BLUE, DEEP)));
        m.at({ x: 0.28, y: 2.5 }, () => m.ball(0.76, 0.78, 0.82, 10, 7, '#ffe9b8'));
        m.at({ x: 0.25, y: 3.95, rz: laugh * 0.22 }, () => garyHead(m, laugh, BLUE, DEEP));
        // shorts, whistle and stopwatch
        m.at({ y: 1.62, x: -0.05 }, () =>
          m.lathe(
            [
              [0, 0.8],
              [0.1, 1.0],
              [0.52, 1.09],
              [0.62, 1.02],
            ],
            13,
            (i, j) => (i === 1 ? (j % 4 === 0 ? '#ffffff' : '#e2442f') : '#c93622'),
          ),
        );
        line(
          m,
          [
            [0.5, 3.3, -0.5],
            [0.92, 2.75, -0.1],
            [0.95, 2.65, 0.05],
            [0.55, 3.3, 0.5],
          ],
          0.045,
          '#e2442f',
        );
        m.at({ x: 1.02, y: 2.52 }, () => {
          m.ball(0.17, 0.17, 0.17, 8, 6, '#ffc021');
          m.box([0, -0.02, -0.08], [0.36, 0.13, 0.08], '#f0a010');
        });
        const up = laugh ? -0.9 : 0;
        m.tube(
          [
            [-0.05, 3.05, 1.0],
            [0.2, 2.5, 1.75],
            [0.75, 2.95 + up, 2.3 + up * 0.8],
          ],
          [0.26, 0.24, 0.2],
          7,
          limb,
        );
        m.at({ x: 0.9, y: 3.2 + up, z: 2.42 + up * 0.8 }, () => stopwatch(m, ORANGE));
        m.tube(
          point
            ? [
                [-0.05, 3.05, -1.0],
                [0.7, 2.9, -1.5],
                [1.7, 3.0 + point * 0.3, -1.3],
              ]
            : [
                [-0.05, 3.05, -1.0],
                [-0.5, 2.35, -1.5],
                [0.1, 2.0, -1.1],
              ],
          [0.26, 0.24, 0.2],
          7,
          ORANGE,
        );
        if (point)
          m.at({ x: 1.95, y: 3.05 + point * 0.36, z: -1.24 }, () => m.ball(0.36, 0.13, 0.13, 7, 5, ORANGE));
      });
    });
    return m.tris;
  }
  function garyHead(m, laugh, BLUE, DEEP) {
    m.ball(1.12, 0.8, 1.2, 13, 8, two(BLUE, DEEP));
    m.at({ x: 0.32, y: -0.22 - laugh * 0.28 }, () => m.ball(0.92, 0.5, 1.06, 11, 6, '#ffe9b8'));
    both((s) => {
      m.at({ x: 0.35, y: 0.72, z: s * 0.62 }, () => {
        m.ball(0.46, 0.46, 0.5, 9, 6, BLUE);
        m.at({ x: 0.3, y: 0.04 }, () => eye(m, s, 0.42, { z: -0.12, lid: laugh ? 0.98 : 0, skin: DEEP }));
      });
      m.at({ x: -0.4, y: 0.25, z: s * 0.95 }, () => m.ball(0.34, 0.24, 0.2, 7, 5, '#ffb43a'));
    });
    if (laugh) {
      m.at({ x: 0.82, y: -0.26 }, () => m.ball(0.46, 0.34, 0.84, 11, 6, '#7a2a3a'));
      m.at({ x: 0.98, y: -0.4 }, () => m.ball(0.36, 0.14, 0.56, 9, 5, '#ff7a8a'));
      m.at({ x: 1.2, y: -0.04, z: 0.3 }, () => m.box([-0.06, -0.16, -0.14], [0.08, 0.06, 0.14], '#ffffff'));
    } else {
      line(
        m,
        [
          [0.95, -0.18, -0.8],
          [1.27, -0.3, -0.2],
          [1.26, -0.28, 0.3],
          [0.96, 0, 0.84],
        ],
        0.05,
        '#1a3c80',
      );
      m.at({ x: 1.1, y: -0.36, z: 0.34, rz: -0.2 }, () =>
        m.box([-0.06, -0.14, -0.14], [0.08, 0.06, 0.14], '#ffffff'),
      );
    }
    sweatband(m, 1.13);
  }
  const sweatband = (m, r) =>
    m.at({ y: 0.3 }, () =>
      m.lathe(
        [
          [0, r],
          [0.05, r * 1.06],
          [0.24, r * 1.01],
          [0.28, r * 0.9],
        ],
        14,
        (i, j) => (i === 1 ? (j % 3 === 0 ? '#ffffff' : '#e2442f') : '#c93622'),
      ),
    );
  function stopwatch(m, skin) {
    m.ball(0.28, 0.24, 0.28, 8, 5, skin);
    m.at({ y: 0.55, ry: FRONT - 0.55 }, () => {
      m.at({ rx: FRONT }, () =>
        m.lathe(
          [
            [-0.12, 0.46],
            [-0.12, 0.5],
            [0.12, 0.5],
            [0.14, 0.44],
          ],
          14,
          '#ffc021',
        ),
      );
      const face = Array.from({ length: 12 }, (_, i) => [
        Math.cos(i * 0.5236) * 0.41,
        Math.sin(i * 0.5236) * 0.41,
      ]);
      m.at({ z: 0.15 }, () => m.gem(face, '#ffffff', { h: 0.01, thick: 0.02, flat: 0.96 }));
      m.at({ z: 0.2 }, () => {
        m.box([-0.03, 0, 0], [0.03, 0.3, 0.02], '#241510');
        m.box([0, -0.03, 0], [0.22, 0.03, 0.02], '#e2442f');
      });
      m.box([-0.08, 0.48, -0.08], [0.08, 0.68, 0.08], '#e0a020');
    });
  }
  // A completely ordinary rock. Nigel says it isn't
  function rockOn(m, eyes) {
    m.at({ y: 0.9, rz: 0.08 }, () =>
      m.ball(1.5, 1.0, 1.25, 8, 6, (i, j) => ['#9aa3ad', '#868f9b', '#a9b2bb'][(i * 2 + j) % 3]),
    );
    if (eyes) both((s) => m.at({ x: 1.16, y: 1.3, z: s * 0.42 }, () => eye(m, s, 0.3)));
  }
  // Keith's letter box. The flag goes up when he wants something
  function letterBox(up) {
    const m = lowpoly.builder();
    m.box([-0.16, 0, -0.16], [0.16, 2.4, 0.16], '#8a5a34');
    m.at({ y: 2.4 }, () => {
      m.box(
        [-0.95, 0, -0.62],
        [0.95, 0.85, 0.62],
        (i) => ['#e2442f', '#c93622', '#ff7a5c', '#c93622', '#c93622', '#e2442f'][i],
      );
      m.at({ y: 0.85, rz: FRONT }, () =>
        m.tube(
          [
            [0, -0.95, 0],
            [0, 0.95, 0],
          ],
          0.62,
          10,
          two('#ff6a4c', '#e2442f'),
        ),
      );
      m.box([0.95, 0.2, -0.36], [1.02, 0.36, 0.36], '#5a1a12');
      m.at({ x: -0.2, y: 0.7, z: 0.7, rz: up ? 0 : -FRONT }, () => {
        m.box([-0.06, 0, -0.05], [0.06, 1.35, 0.05], '#f4ead2');
        m.box([0.06, 0.85, -0.04], [0.66, 1.32, 0.04], '#ffc021');
      });
    });
    return m.tris;
  }
  return { letterBox, nigel, pip, mum, gary, rockOn, bobbleHat, sweatband };
})();
