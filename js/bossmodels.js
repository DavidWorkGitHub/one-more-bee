// The bigger bosses as low-poly models, in the same style as models.js: long gem bodies, booted feet, big faces.
// Each takes a pose: 0 is at rest, and the others are described above each one.

Object.assign(
  MODELS,
  (() => {
    const { both, bigEyes, mouth, cheeks, crown, scowl, fangs, flyer, legs } = MODELS.parts;
    const GOLD = '#ffd23a';
    const two = (a, b) => (i, j) => ((i + j) % 2 ? a : b);
    const flat = (n, r) => SCENERY.ring(n, r);

    // ==== Snip, the mantis ====
    // pose 1: blades raised to strike. pose 2: blades down in front
    function mantis(pose = 0, sway = 0) {
      const m = lowpoly.builder(),
        R = 0.5,
        LEAF = two('#6fc24a', '#55a63c'),
        LIME = '#a5e06a';
      m.at({ x: -0.95, y: 0.05, rz: 0.24 + sway * 0.04 }, () =>
        m.ball(1.05, 0.4, 0.42, 7, 6, LEAF, (t) => Math.sin(Math.pow(t, 0.72) * Math.PI)),
      );
      // two leaves for wings, folded along its back
      both((s) =>
        m.at({ x: -0.5, y: 0.42, z: s * 0.12, rz: 0.2, rx: s * 0.45, ry: s * 0.06 }, () =>
          m.plate(
            [
              [0.35, 0],
              [0, s * 0.3],
              [-0.8, s * 0.36],
              [-1.5, s * 0.08],
              [-0.8, -s * 0.05],
            ],
            0.02,
            (i) => (i % 2 ? '#8fd65c' : LIME),
          ),
        ),
      );
      m.tube(
        [
          [-0.25, 0.1, 0],
          [0.15, 0.42, 0],
          [0.5, 0.95 + sway * 0.03, 0],
        ],
        [0.3, 0.25, 0.2],
        7,
        two('#7fce54', '#64b545'),
      );
      for (const [x, z, X] of [
        [-0.25, 0.75, 0.05],
        [-0.75, 0.85, -1.05],
      ])
        both((s) => {
          m.tube(
            [
              [x, 0, s * 0.2],
              [(x + X) / 2, 0.32, s * z * 0.72],
              [X, -0.7, s * z],
            ],
            [0.08, 0.075, 0.05],
            5,
            '#3f7f30',
          );
          m.at({ x: X + 0.05, y: -0.73, z: s * z }, () => m.ball(0.15, 0.09, 0.11, 5, 4, '#ffb02a'));
        });
      // the blades: upper arm, then a long curved scythe with teeth
      both((s) => {
        const elbow = [
            [0.95, 0.5, s * 0.52],
            [0.72, 1.1, s * 0.72],
            [1.15, 0.45, s * 0.4],
          ][pose],
          tip = [
            [0.98, 1.36, s * 0.34],
            [0.85, 2.05, s * 0.95],
            [2.0, -0.12, s * 0.12],
          ][pose],
          mid = elbow.map((v, i) => (v + tip[i]) / 2 + (i === 0 ? 0.22 : i === 1 && pose === 2 ? 0.2 : 0));
        m.tube([[0.42, 0.72, s * 0.16], elbow], [0.12, 0.1], 5, '#55a63c');
        m.tube([elbow, mid, tip], [0.13, 0.17, 0.006], 4, (_, j) => (j % 2 ? '#e9f7b0' : '#bfe878'));
        for (const t of [0.25, 0.5, 0.75]) {
          const p = elbow.map((v, i) => v + (mid[i] - v) * t);
          m.tube([p, [p[0] - 0.02, p[1] - 0.06, p[2] - s * 0.17]], [0.05, 0.004], 3, '#fff4dc');
        }
      });
      m.at({ x: 0.66, y: 1.2 + sway * 0.03 }, () => {
        m.ball(R * 0.92, R * 0.84, R * 1.05, 8, 6, two('#8fd65c', '#7fce54'));
        bigEyes(m, R, '#2f6a26');
        mouth(m, R * 0.95, -0.6);
        both((s) =>
          m.tube(
            [
              [R * 0.2, R * 0.8, s * R * 0.3],
              [R * 0.5, R * 1.6, s * R * 0.5],
              [R * 0.2, R * 2.1, s * R * 0.9],
            ],
            [0.04, 0.03, 0.01],
            4,
            '#3f7f30',
          ),
        );
        // a red headband, tied at the back
        m.at({ y: R * 0.52, rx: Math.PI / 2 }, () => m.hoop(R * 0.86, R * 0.98, 0.07, 4, '#e2342f'));
        for (const a of [0.25, -0.15])
          m.at({ x: -R * 0.85, y: R * 0.5, rz: a + sway * 0.1 }, () =>
            m.plate(
              [
                [0, -0.07],
                [0, 0.07],
                [-0.62, 0.12],
                [-0.5, 0],
                [-0.62, -0.1],
              ],
              0.02,
              '#e2342f',
            ),
          );
      });
      return m.tris;
    }

    // ==== Sarge, the wasp captain ====
    const sarge = (flap) => {
      const m = flyer({ a: '#ff9a2b', b: '#23304f', head: '#ffa640', wing: '#d8dee6cc' }, flap, {
        sharp: true,
        brow: '#e9e2d2',
        head: 0.5,
        fat: 1.22,
        wing: 1.75,
        boot: '#2a2330',
        fur: '#2f4270',
        feelers: false,
        wears: (m, R) => {
          fangs(m, R);
          // a peaked cap with a gold badge
          m.at({ x: -R * 0.05, y: R * 0.62, rz: 0.12 }, () => {
            m.lathe(
              [
                [-0.02, R * 0.92],
                [R * 0.32, R * 0.94],
              ],
              9,
              '#23304f',
            );
            m.lathe(
              [
                [R * 0.32, R * 0.96],
                [R * 0.62, R * 1.32],
                [R * 0.8, R * 1.1],
                [R * 0.86, 0.02],
              ],
              9,
              (_, j) => (j % 2 ? '#3a5190' : '#2f4270'),
            );
            m.at({ x: R * 0.72, y: 0.02, rz: -0.28 }, () =>
              m.plate(
                [
                  [0, -R * 0.72],
                  [R * 0.5, -R * 0.5],
                  [R * 0.66, 0],
                  [R * 0.5, R * 0.5],
                  [0, R * 0.72],
                ],
                0.03,
                '#17100f',
              ),
            );
            m.at({ x: R * 1.0, y: R * 0.44, ry: Math.PI / 2 }, () =>
              m.gem(flat(6, R * 0.24), GOLD, { h: 0.06, thick: 0.03 }),
            );
          });
          // and a moustache he is very proud of
          both((s) =>
            m.tube(
              [
                [R * 0.98, -R * 0.16, 0],
                [R * 1.04, -R * 0.24, s * R * 0.34],
                [R * 0.86, -R * 0.06, s * R * 0.74],
              ],
              [R * 0.15, R * 0.14, 0.006],
              5,
              '#f3ead8',
            ),
          );
        },
      });
      // medals
      for (const [x, z] of [
        [0.34, 0.36],
        [0.2, 0.41],
      ])
        m.at({ x, y: 0.05, z }, () => {
          m.box([-0.05, 0, 0], [0.05, 0.15, 0.03], '#e2342f');
          m.at({ y: -0.05, z: 0.02 }, () => m.gem(flat(6, 0.085), GOLD, { h: 0.04, thick: 0.02 }));
        });
      return m.tris;
    };

    // ==== Gulp, the old toad ====
    // pose 1: crouched to jump. pose 2: stretched out in the air. pose 3: mouth open
    function toad(pose = 0) {
      const m = lowpoly.builder(),
        SKIN = two('#8aa83e', '#718f30'),
        low = pose === 1 ? -0.16 : 0;
      m.at({ x: -0.5, y: 0.16 + low, rz: pose === 2 ? 0.1 : 0.3 }, () =>
        m.ball(1.12, 0.74, 0.92, 9, 6, SKIN),
      );
      m.at({ x: -0.2, y: -0.12 + low }, () => m.ball(0.98, 0.5, 0.78, 8, 5, '#efe6a8'));
      m.at({ x: 0.62, y: 0.42 + low }, () => {
        const jaw = pose === 3 ? 0.34 : 0;
        m.at({ rz: jaw * 0.7, y: jaw * 0.35 }, () => m.ball(0.78, 0.44, 0.88, 9, 6, SKIN));
        m.at({ y: -0.14 - jaw * 0.55, rz: -jaw * 0.6 }, () => m.ball(0.76, 0.3, 0.84, 9, 5, '#f4ecb4'));
        if (jaw) m.at({ x: 0.25, y: -0.02 }, () => m.ball(0.5, 0.26, 0.6, 7, 4, '#c93a5c'));
        else
          m.tube(
            [
              [0.18, 0.02, -0.84],
              [0.68, -0.13, -0.48],
              [0.8, -0.1, 0],
              [0.68, -0.13, 0.48],
              [0.18, 0.02, 0.84],
            ],
            0.045,
            5,
            '#4a3a14',
          );
        // eyes on top of his head, half closed
        both((s) =>
          m.at({ x: 0.2, y: 0.46 + jaw * 0.4, z: s * 0.44 }, () => {
            m.ball(0.31, 0.31, 0.31, 8, 6, '#fbf8ee');
            m.at({ x: 0.23, y: 0 }, () => m.ball(0.1, 0.1, 0.15, 6, 4, '#17100f'));
            m.at({ x: -0.03, y: 0.1, rz: 0.12 }, () => m.ball(0.34, 0.26, 0.35, 8, 4, SKIN));
          }),
        );
        both((s) =>
          m.at({ x: 0.74, y: 0.13, z: s * 0.12 }, () => m.ball(0.04, 0.035, 0.035, 4, 3, '#4a3a14')),
        );
        // a lily pad, worn at an angle
        m.at({ x: -0.12, y: 0.62 + jaw * 0.4, rz: 0.16, rx: 0.1 }, () => {
          m.lathe(
            [
              [0, 0.56],
              [0.06, 0.6],
              [0.1, 0.05],
            ],
            10,
            (_, j) => (j % 2 ? '#3f9a4a' : '#57b454'),
          );
          m.at({ y: 0.2, x: -0.1 }, () => {
            for (let i = 0; i < 6; i++)
              m.at({ ry: i * 1.047 }, () =>
                m.tube(
                  [
                    [0, -0.08, 0],
                    [0.16, 0.05, 0],
                    [0.26, 0.24, 0],
                  ],
                  [0.03, 0.09, 0.005],
                  4,
                  i % 2 ? '#ffb3d4' : '#ff8fc0',
                ),
              );
            m.ball(0.09, 0.09, 0.09, 6, 4, GOLD);
          });
        });
      });
      for (const [x, y, z, r] of [
        [-0.7, 0.86, 0.3, 0.12],
        [-0.35, 0.9, -0.25, 0.1],
        [-1.1, 0.62, 0.45, 0.11],
        [-0.55, 0.72, 0.62, 0.1],
        [-1.2, 0.6, -0.2, 0.12],
      ])
        m.at({ x, y: y + low, z }, () => m.ball(r, r * 0.8, r, 5, 4, '#a9c65a'));
      both((s) => {
        // back legs fold like a spring
        const far = pose === 2;
        m.at({ x: far ? -1.25 : -0.9, y: -0.02 + low, z: s * 0.86, rz: far ? 0.5 : -0.2 }, () =>
          m.ball(far ? 0.66 : 0.56, far ? 0.24 : 0.4, 0.3, 7, 5, SKIN),
        );
        m.tube(
          [
            [far ? -1.7 : -1.2, -0.25 + low, s * 0.9],
            [far ? -2.2 : -0.7, far ? -0.5 : -0.62, s * 1.05],
          ],
          [0.16, 0.1],
          5,
          '#718f30',
        );
        m.at({ x: far ? -2.3 : -0.5, y: far ? -0.55 : -0.68, z: s * 1.08 }, () =>
          m.ball(0.32, 0.1, 0.24, 6, 4, '#ff8a5c'),
        );
        m.tube(
          [
            [0.25, 0, s * 0.62],
            [0.55, -0.28 + low * 0.5, s * 0.86],
            [far ? 0.95 : 0.6, -0.66, s * 0.8],
          ],
          [0.2, 0.15, 0.1],
          5,
          '#718f30',
        );
        m.at({ x: far ? 1.05 : 0.7, y: -0.7, z: s * 0.82 }, () => m.ball(0.24, 0.09, 0.2, 6, 4, '#ff8a5c'));
      });
      return m.tris;
    }

    // ==== Barnaby, the Snowball King ====
    // The same kind of beetle as the ones that roll snowballs, but this one has been made king of them.
    // ball is how big his snowball is, from 0 to 1
    function king(ball = 1, step = 0) {
      const m = lowpoly.builder(),
        R = 0.5,
        r = 0.62 + 0.42 * ball;
      m.at({ x: ball ? -0.85 : -0.1, y: 0.02 }, () => {
        // a red cloak with a white edge hangs over his back
        m.at({ x: -0.35, y: 0.08 }, () =>
          m.ball(0.92, 0.66, 0.74, 12, 7, (i, j) => {
            const side = Math.min(j, 11 - j);
            if (i > 0 && i < 6 && side < 3)
              return side === 2 || i === 5 ? '#ffffff' : j % 2 ? '#e2342f' : '#c42a30';
            return j % 2 ? '#7a5fd0' : '#6248b8';
          }),
        );
        legs(m, '#2f2260', '#ffd23a', 1.25, step);
        m.at({ x: 0.74, y: 0.3 }, () => {
          m.ball(R, R * 0.94, R, 8, 6, '#a08cf0');
          bigEyes(m, R, '#2f2260');
          scowl(m, R, '#231848');
          crown(m, R * 1.12, 0.74, GOLD, '#e2342f', 6);
          cheeks(m, R, '#ffb0d8');
        });
        if (ball)
          both((s) =>
            m.tube(
              [
                [0.45, 0, s * 0.35],
                [0.85, 0.2, s * 0.5],
                [1.15, 0.3, s * 0.42],
              ],
              [0.085, 0.075, 0.07],
              5,
              '#2f2260',
            ),
          );
      });
      if (ball)
        m.at({ x: 0.5 + r * 0.72, y: r - 0.78, rz: -step }, () =>
          m.ball(r, r, r, 10, 8, (i, j) => ['#ffffff', '#dfeef8', '#bcd9eb'][(i * 2 + j) % 3]),
        );
      return m.tris;
    }

    // ==== Grumble, the honey bear ====
    // pose 1: reared up. pose 2: a paw comes down. step moves his legs
    function bear(pose = 0, step = 0) {
      const m = lowpoly.builder(),
        FUR = two('#8a5632', '#754524'),
        DARK = '#5a3419',
        R = 0.66,
        up = pose === 1;
      m.at({ rz: up ? 0.62 : 0, x: up ? -0.2 : 0, y: up ? 0.1 : 0 }, () => {
        m.at({ x: -0.55, y: 0.28 }, () => m.ball(1.22, 0.82, 0.84, 9, 7, FUR));
        m.at({ x: -0.35, y: 0.0 }, () => m.ball(0.92, 0.62, 0.66, 8, 5, '#a9713f'));
        m.at({ x: -1.72, y: 0.62 }, () => m.ball(0.17, 0.17, 0.17, 6, 4, DARK));
        for (const [i, x] of [-1.15, 0.1].entries())
          both((s) => {
            const k = step * 0.16 * (i ? s : -s),
              raised = i && (up || (pose === 2 && s > 0)),
              foot = raised
                ? [x + 1.05, up ? 0.62 : -0.05, s * 0.72]
                : [x + k, up && !i ? -0.95 : -0.72, s * 0.62];
            m.tube(
              [
                [x, 0.1, s * 0.46],
                [(x + foot[0]) / 2, (0.1 + foot[1]) / 2 + (raised ? 0.15 : 0), s * 0.66],
                foot,
              ],
              [0.36, 0.29, 0.23],
              7,
              FUR,
            );
            m.at({ x: foot[0] + 0.08, y: foot[1] - 0.05, z: foot[2] }, () => {
              m.ball(0.34, 0.2, 0.29, 7, 5, DARK);
              for (const z of [-0.14, 0, 0.14])
                m.tube(
                  [
                    [0.26, 0, z],
                    [0.5, -0.07, z * 1.2],
                  ],
                  [0.06, 0.004],
                  4,
                  '#fff1d0',
                );
            });
          });
        m.at({ x: 0.72, y: 0.82, rz: up ? -0.5 : 0 }, () => {
          m.ball(R, R * 0.92, R, 9, 7, FUR);
          both((s) =>
            m.at({ x: -0.14, y: 0.56, z: s * 0.44 }, () => {
              m.ball(0.21, 0.23, 0.13, 7, 5, DARK);
              m.at({ x: 0.08 }, () => m.ball(0.13, 0.14, 0.11, 6, 4, '#d99a72'));
            }),
          );
          bigEyes(m, R * 0.86, '#3a1f0e');
          // his muzzle is covered in honey
          m.at({ x: 0.58, y: -0.16 }, () => {
            m.ball(0.34, 0.27, 0.36, 8, 6, '#e6b985');
            m.at({ x: 0.29, y: 0.13 }, () => m.ball(0.12, 0.09, 0.14, 6, 4, '#24140c'));
            m.at({ x: 0.03, y: -0.14 }, () => m.ball(0.33, 0.17, 0.35, 8, 4, '#ffc021'));
            for (const [z, l] of [
              [-0.16, 0.26],
              [0.05, 0.42],
              [0.2, 0.2],
            ])
              m.tube(
                [
                  [0.16, -0.2, z],
                  [0.17, -0.24 - l * 0.6, z],
                  [0.17, -0.26 - l, z],
                ],
                [0.06, 0.04, 0.055],
                5,
                '#ffb010',
              );
          });
          // a plaster, from the last time he tried this
          m.at({ x: 0.46, y: 0.42, z: 0.1, ry: 1.25, rx: -0.55 }, () => {
            for (const a of [0.6, -0.7])
              m.at({ rz: a }, () => m.box([-0.2, -0.05, 0], [0.2, 0.05, 0.05], '#ffd9b8'));
          });
        });
        // a napkin, because he came for dinner
        m.at({ x: 0.62, y: 0.32, rz: -0.5 }, () =>
          m.gem(
            [
              [-0.02, 0.3],
              [0.1, 0.3],
              [0.1, -0.42],
              [-0.02, -0.42],
            ],
            '#ffffff',
            { h: 0.02, thick: 0.46 },
          ),
        );
        both((s) =>
          m.at({ x: 0.76, y: 0.12, z: s * 0.2, rz: -0.5 }, () =>
            m.box([0, -0.2, -0.09], [0.03, 0.28, 0.09], '#e2342f'),
          ),
        );
      });
      return m.tris;
    }

    return { mantis, sarge, toad, king, bear };
  })(),
);
