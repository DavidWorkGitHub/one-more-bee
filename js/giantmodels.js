// The last boss, in three parts: a beekeeper so tall that only pieces of him fit on the map, Keith, who turns out to be
// under the hat, and the machine Keith climbs into. Like all models they look along +x, with y up.
// The other files about them are giantacts.js (how they move), giants.js (what they do) and giantdraw.js.

const GIANTS = (() => {
  const PI = Math.PI,
    TAU = PI * 2,
    both = (fn) => [-1, 1].forEach(fn),
    CLOTH = ['#ece5d3', '#d4cbb4'],
    LEATHER = '#8a5a34',
    CUFF = '#a56f42';
  // Builds a model that stands on the ground the same way the other bosses do
  const stand = (s, fn) => {
    const m = lowpoly.builder();
    m.at({ y: -0.75, s }, () => fn(m));
    return m.tris;
  };
  const flat = (m, y, r, thick, col) => m.at({ y, rx: PI / 2 }, () => m.hoop(r, r, thick, 6, col));

  // ==== Things they carry ====
  function jar(m, s = 1) {
    m.at({ s }, () => {
      m.lathe(
        [
          [0, 0.42],
          [0.08, 0.5],
          [0.66, 0.5],
          [0.67, 0.01],
        ],
        9,
        (i) => (i ? '#ffb52a' : '#f39a12'),
      );
      m.lathe(
        [
          [0.66, 0.49],
          [0.95, 0.51],
          [1.08, 0.4],
        ],
        9,
        '#dff4ff',
      );
      m.lathe(
        [
          [1.06, 0.45],
          [1.26, 0.45],
          [1.27, 0.01],
        ],
        9,
        '#c9402e',
      );
    });
  }
  // curl closes the fingers: 0 is flat and 1 is a fist
  function hand(m, col, cuff, curl = 0.9) {
    m.ball(0.42, 0.4, 0.44, 8, 6, col);
    for (let i = 0; i < 4; i++)
      m.at({ x: 0.28, y: -0.06, z: -0.3 + i * 0.2, rz: -curl * 0.4 }, () =>
        m.tube(
          [
            [0, 0, 0],
            [0.32, -0.05, 0],
            [0.62 - 0.12 * curl, -0.3 * curl, 0],
            [0.88 - 0.5 * curl, -0.55 * curl, 0],
          ],
          [0.13, 0.13, 0.12, 0.08],
          6,
          col,
        ),
      );
    m.at({ x: 0.1, y: 0.12, z: 0.36 }, () =>
      m.tube(
        [
          [0, 0, 0],
          [0.25, 0.1, 0.14],
          [0.45, -0.05, 0.1],
        ],
        [0.14, 0.13, 0.08],
        6,
        col,
      ),
    );
    if (cuff)
      m.at({ x: -0.45, rz: PI / 2 }, () =>
        m.lathe(
          [
            [-0.3, 0.4],
            [0.1, 0.46],
            [0.34, 0.62],
            [0.36, 0.5],
          ],
          9,
          cuff,
        ),
      );
  }
  // The can that makes the smoke, with its bellows
  function smoker(m) {
    m.lathe(
      [
        [-0.05, 0.4],
        [0, 0.52],
        [1.15, 0.52],
        [1.2, 0.56],
        [1.3, 0.56],
      ],
      10,
      (i, j) => (i === 1 ? (j % 2 ? '#aeb9c4' : '#c7d1da') : '#8996a3'),
    );
    m.lathe(
      [
        [1.3, 0.55],
        [1.75, 0.26],
      ],
      10,
      '#9aa7b3',
    );
    m.tube(
      [
        [0, 1.7, 0],
        [0.12, 1.95, 0],
        [0.5, 2.18, 0],
      ],
      [0.24, 0.2, 0.15],
      8,
      '#8996a3',
    );
    flat(m, 0.35, 0.54, 0.035, '#6d7985');
    flat(m, 0.85, 0.54, 0.035, '#6d7985');
    m.at({ x: -0.62, y: 0.1 }, () => {
      m.box([-0.42, 0, -0.38], [-0.3, 1.15, 0.38], LEATHER);
      m.box([-0.02, 0, -0.38], [0.08, 1.15, 0.38], LEATHER);
      for (let i = 0; i < 4; i++)
        m.box(
          [-0.3 + i * 0.07, 0.06, -0.32 + (i % 2) * 0.05],
          [-0.24 + i * 0.07, 1.08, 0.32 - (i % 2) * 0.05],
          i % 2 ? '#3a2618' : '#54371f',
        );
    });
  }
  const hiveTool = (m) => {
    m.box([-0.6, -0.09, -0.17], [3.1, 0.09, 0.17], (i) => (i % 2 ? '#c3ccd6' : '#e4ebf2'));
    m.box([3.1, -0.09, -0.17], [3.35, 0.8, 0.17], '#e4ebf2');
    m.box([-0.65, -0.13, -0.21], [0.5, 0.13, 0.21], '#d8362a');
  };
  // A slice of toast with honey on it, facing +x
  function slice(m) {
    const crust = [
        [-1.05, -1.1],
        [1.05, -1.1],
        [1.05, 0.55],
        [1.28, 0.85],
        [1.1, 1.3],
        [0.5, 1.42],
        [-0.5, 1.42],
        [-1.1, 1.3],
        [-1.28, 0.85],
        [-1.05, 0.55],
      ],
      up = (k, y, list) => list.map(([a, b]) => [-(b * k + y), a * k]);
    m.at({ rz: -PI / 2 }, () => {
      m.plate(up(1, 0, crust), 0.34, '#a8672a');
      m.at({ y: 0.16 }, () => m.plate(up(0.86, 0.02, crust), 0.14, '#f2cd86'));
      m.at({ y: 0.26 }, () =>
        m.plate(
          up(1, 0.1, [
            [-0.7, -0.6],
            [0.1, -0.8],
            [0.72, -0.4],
            [0.66, 0.5],
            [0.2, 0.9],
            [-0.55, 0.75],
            [-0.8, 0.1],
          ]),
          0.09,
          '#ffb11c',
        ),
      );
      m.at({ y: 0.27 }, () =>
        m.tube(
          [
            [0.55, 0, 0.35],
            [1.15, 0.02, 0.36],
            [1.5, 0.03, 0.36],
          ],
          [0.12, 0.1, 0.13],
          6,
          '#ffb11c',
        ),
      );
    });
  }
  const strawHat = (m, s = 1, band = '#3a2a1c') =>
    m.at({ s }, () => {
      m.lathe(
        [
          [0, 2.35],
          [0.08, 2.42],
          [0.28, 1.3],
          [1.08, 1.0],
          [1.3, 0.75],
          [1.32, 0.01],
        ],
        14,
        (i, j) => (i === 3 ? band : (i + j) % 2 ? '#d9bd80' : '#cbac6c'),
      );
      flat(m, 0.05, 2.38, 0.06, '#a98a4e');
    });

  // ==== The Beekeeper ====
  const EYE = '#ffd070';
  const lamps = (m, x, y, z, r, open = 1) =>
    both((s) => m.at({ x, y, z: s * z }, () => m.ball(r * 0.6, r * 0.66 * open, r, 8, 6, EYE)));
  // All of him, for the scene before the fight
  const tall = ({ arms = 0, nod = 0, breath = 0 } = {}) =>
    stand(0.36, (m) => {
      const sleeve = (i, j) => CLOTH[j % 4 ? 0 : 1];
      both((s) =>
        m.at({ z: s * 0.62 }, () => {
          m.lathe(
            [
              [0, 0.5],
              [0.16, 0.56],
              [1.7, 0.46],
              [1.9, 0.52],
            ],
            9,
            (i) => (i === 2 ? '#54705a' : '#3d5644'),
          );
          m.at({ x: 0.42, y: 0.27 }, () => m.ball(0.62, 0.3, 0.45, 8, 6, '#3d5644'));
        }),
      );
      m.lathe(
        [
          [1.15, 1.55],
          [1.35, 1.5],
          [2.6, 1.24],
          [4.1, 0.98],
          [4.4, 1.0],
          [5.6, 1.2 + breath * 0.05],
          [6.4, 1.12],
          [6.9, 0.62],
        ],
        11,
        (i, j) => CLOTH[(i * 3 + j) % 4 ? 0 : 1],
      );
      flat(m, 4.22, 1.04, 0.13, '#6b4526');
      m.box([0.95, 4.05, -0.2], [1.2, 4.42, 0.2], '#d9a83a');
      for (const a of [0.75, -0.75, 1.45])
        m.at({ x: Math.cos(a) * 1.32, z: Math.sin(a) * 1.32, y: 3.2 }, () => jar(m, 0.7));
      const r = arms * 1.9;
      m.tube(
        [
          [0, 6.35, 0.95],
          [0.3, 5.0 + r * 0.7, 2.0],
          [1.5 - r * 1.3, 4.35 + r * 1.5, 2.75 + r * 0.5],
        ],
        [0.5, 0.42, 0.36],
        9,
        sleeve,
      );
      m.at({ x: 1.8 - r * 1.3, y: 4.25 + r * 1.55, z: 2.95 + r * 0.5, rz: 0.1, ry: -0.3 }, () =>
        hand(m, LEATHER, CUFF),
      );
      m.at({ x: 2.3 - r * 1.3, y: 4.1 + r * 1.55, z: 3.1 + r * 0.5, rz: -0.2, s: 1.12 }, () => smoker(m));
      m.tube(
        [
          [0, 6.35, -0.95],
          [-0.1, 4.9 + r * 0.4, -2.0],
          [0.75, 3.55 + r, -2.15],
        ],
        [0.5, 0.42, 0.36],
        9,
        sleeve,
      );
      m.at({ x: 0.98, y: 3.2 + r * 1.05, z: -2.15, rz: -0.95 + r * 0.6 }, () => {
        hand(m, LEATHER, CUFF);
        m.at({ x: 0.3, y: -0.1, rz: 0.45 }, () => hiveTool(m));
      });
      m.at({ y: 6.5, rz: -nod * 0.25 }, () => {
        m.lathe(
          [
            [-0.05, 1.3],
            [0.2, 1.34],
            [1.0, 1.16],
            [2.05, 1.1],
          ],
          14,
          (i, j) => ((i + j) % 2 ? '#15110e' : '#241d18'),
        );
        flat(m, 0.05, 1.33, 0.09, '#6b4526');
        lamps(m, 1.12, 1.22, 0.42, 0.24);
        m.at({ y: 1.92 }, () => strawHat(m));
      });
    });
  // One boot. The leg above it is drawn by giantdraw.js, because it goes all the way up out of the picture
  const boot = () => {
    const m = lowpoly.builder();
    m.lathe(
      [
        [0.1, 1.35],
        [0.5, 1.5],
        [4.4, 1.25],
        [4.8, 1.45],
        [5.2, 1.45],
        [5.21, 0.01],
      ],
      12,
      (i, j) => (i >= 2 ? '#54705a' : (i + j) % 2 ? '#3d5644' : '#466350'),
    );
    m.at({ x: 1.6, y: 0.85 }, () =>
      m.ball(2.0, 0.95, 1.42, 11, 8, (i, j) => ((i + j) % 2 ? '#3d5644' : '#466350')),
    );
    m.box([-1.45, -0.05, -1.4], [3.2, 0.42, 1.4], '#1f2c1e');
    for (let i = 0; i < 7; i++)
      m.box([-1.3 + i * 0.66, -0.2, -1.42], [-0.98 + i * 0.66, 0.1, 1.42], '#17211a');
    return m.tris;
  };
  // His glove, seen from above. curl is as in hand(), and hold puts something in it
  const glove = (curl, hold) => {
    const m = lowpoly.builder();
    m.at({ rz: -0.25 }, () => {
      hand(m, LEATHER, CUFF, curl);
      if (hold === 'tool') m.at({ x: 0.3, y: -0.12, rz: 0.2, s: 0.62 }, () => hiveTool(m));
      m.tube(
        [
          [-0.7, 0.05, 0],
          [-1.6, 0.55, 0],
          [-2.6, 1.4, 0],
        ],
        [0.5, 0.56, 0.66],
        11,
        (i, j) => CLOTH[j % 4 ? 0 : 1],
      );
    });
    return m.tris;
  };
  // His head, for when he kneels down. look turns it, and open is how wide his eyes are
  const head = ({ look = 0, open = 1, nod = 0 } = {}) => {
    const m = lowpoly.builder();
    m.at({ ry: look, rz: -nod }, () => {
      m.lathe(
        [
          [-3, 3.2],
          [-2.2, 3.0],
          [0.4, 2.3],
          [2.6, 2.15],
        ],
        18,
        (i, j) => ((i + j) % 2 ? '#15110e' : '#241d18'),
      );
      for (let i = 0; i < 4; i++) flat(m, -2.4 + i * 1.1, [2.98, 2.68, 2.4, 2.26][i], 0.05, '#3a302a');
      flat(m, -3, 3.25, 0.2, '#6b4526');
      lamps(m, 2.3, 0.75, 0.86, 0.5, open);
      // the tear in his veil
      m.at({ x: 2.72, y: -1.5, z: 0.35, rz: 0.24 }, () => {
        m.at({ rz: -PI / 2 }, () => {
          const hole = Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * TAU,
              r = i % 2 ? 0.95 : 0.7;
            return [Math.cos(a) * r, Math.sin(a) * r];
          });
          m.plate(hole, 0.1, '#ff8a20');
          m.at({ y: 0.08 }, () =>
            m.plate(
              hole.map(([a, b]) => [a * 0.66, b * 0.66]),
              0.06,
              '#ffe08a',
            ),
          );
        });
      });
      m.at({ y: 2.3, s: 2.14 }, () => strawHat(m));
    });
    m.lathe(
      [
        [-5.6, 4.9],
        [-4.4, 4.3],
        [-3.0, 2.6],
      ],
      14,
      (i, j) => CLOTH[j % 4 ? 0 : 1],
    );
    return m.tris;
  };
  const hat = () => {
    const m = lowpoly.builder();
    strawHat(m, 1);
    return m.tris;
  };
  const smokerModel = () => {
    const m = lowpoly.builder();
    smoker(m);
    m.at({ x: -1.0, y: 0.5, ry: 0.2 }, () => hand(m, LEATHER, CUFF));
    return m.tris;
  };

  // ==== Keith ====
  const SKIN = '#f0b68a',
    HAIR = '#9c5420';
  // His face, looking along +x. shock is how surprised he is
  function face(m, { jaw = 0, shock = 0, cross = 0 } = {}) {
    m.ball(1.12, 1.12, 1.08, 12, 9, SKIN);
    both((s) => {
      m.at({ x: 0.82, y: -0.18, z: s * 0.6 }, () => m.ball(0.3, 0.28, 0.3, 8, 5, '#f08a72'));
      m.at({ x: 0.93, y: 0.3, z: s * 0.38 }, () => m.ball(0.2, 0.27 + 0.08 * shock, 0.23, 9, 6, '#ffffff'));
      m.at({ x: 1.1 + 0.02 * shock, y: 0.26 + 0.04 * shock, z: s * 0.34 }, () =>
        m.ball(0.07, 0.12 - 0.04 * shock, 0.1 - 0.03 * shock, 7, 5, '#241510'),
      );
      m.at({ x: 1.02, y: 0.68 + 0.16 * shock - 0.1 * cross, z: s * 0.4, rx: s * (0.28 - 0.62 * cross) }, () =>
        m.box([-0.08, -0.07, -0.27], [0.1, 0.08, 0.27], HAIR),
      );
      m.at({ z: s * 1.05, y: 0.05, x: -0.05 }, () => m.ball(0.16, 0.28, 0.18, 7, 5, '#e5a578'));
      m.at({ x: 1.12, y: -0.32, z: s * 0.06 }, () =>
        m.tube(
          [
            [0, 0.05, 0],
            [0.1, -0.05, s * 0.34],
            [-0.05, -0.08, s * 0.72],
            [-0.18, 0.2 + 0.12 * jaw, s * 0.98],
          ],
          [0.17, 0.22, 0.16, 0.03],
          7,
          HAIR,
        ),
      );
    });
    m.at({ x: 1.2, y: -0.02 }, () => m.ball(0.3, 0.27, 0.27, 9, 6, '#f29a78'));
    m.at({ x: 0.95, y: -0.66 - 0.06 * jaw }, () => m.ball(0.12, 0.13 + 0.17 * jaw, 0.3, 8, 5, '#7a2a22'));
  }
  // walk goes round once for two steps. toast and knife are how high each arm is, from -1 to 1. off holds the slippers
  // that are not on his feet, and lean bends all of him forwards
  const keith = ({
    walk,
    toast = 0.2,
    knife = -0.1,
    nod = 0,
    lean = 0,
    jaw = 0,
    shock = 0,
    cross = 0.5,
    empty = false, // no toast in his hand
    off = 0,
    low = 0,
    breath = 0,
    hat: hatOn = true,
    fling = 0,
  } = {}) =>
    stand(0.42, (m) => {
      const swing = walk === undefined ? 0 : walk * TAU,
        roll = walk === undefined ? 0 : Math.sin(swing) * 0.075,
        cloth = (i, j) => (j % 3 ? '#f3eddc' : '#ddd4bd');
      both((s) => {
        const x = walk === undefined ? 0 : Math.sin(swing + (s > 0 ? 0 : PI)) * 0.75,
          y = walk === undefined ? 0 : Math.max(0, Math.cos(swing + (s > 0 ? 0 : PI))) * 0.7,
          bare = off === 2 || (off === 1 && s > 0);
        m.at({ z: s * 0.95 }, () => {
          m.tube(
            [
              [x, y + 0.25, 0],
              [x * 0.8, y * 0.7 + 1.5, 0],
              [0, 2.5 - low * 0.5, 0],
            ],
            [0.6, 0.72, 0.95],
            9,
            cloth,
          );
          m.at({ x: x + 0.35, y: y + 0.32 }, () => {
            if (bare) {
              // odd socks
              m.ball(0.85, 0.36, 0.52, 9, 6, s > 0 ? '#5fb0e0' : '#7ac86a');
              m.at({ x: 0.55, y: 0.1 }, () => m.ball(0.3, 0.26, 0.4, 7, 5, '#f0b68a'));
            } else {
              m.ball(0.95, 0.42, 0.6, 9, 6, (i, j) => ((i + j) % 2 ? '#c83a4a' : '#8f2436'));
              m.at({ x: -0.45, y: 0.3, rx: PI / 2 }, () => m.hoop(0.5, 0.5, 0.17, 6, '#f7f0e6'));
            }
          });
        });
      });
      m.at({ y: 3.9 - low * 0.9, rz: -lean, rx: roll }, () => {
        const b = 1 + breath * 0.02;
        m.at({ rz: PI / 2 }, () =>
          m.ball(2.25, 2.5 * b, 2.35 * b, 16, 12, (i, j) =>
            ((j === 7 || j === 8) && i > 2 && i < 8) || ((j === 6 || j === 9) && i > 3 && i < 7)
              ? (i + j) % 2
                ? '#ffc021'
                : '#f2ae12'
              : (i + j) % 3
                ? '#f3eddc'
                : '#ddd4bd',
          ),
        );
        for (const [x, y] of [
          [1.92, 1.45],
          [2.02, -1.35],
        ])
          m.at({ x, y }, () => m.ball(0.1, 0.15, 0.15, 7, 4, '#7a4a24'));
        // the arm with the toast
        const sleeve = (i, j) => (j % 4 ? '#f3eddc' : '#ddd4bd'),
          ty = 1.15 + toast * 2.3,
          tx = 2.1 + fling * 1.3;
        m.tube(
          [
            [0.1, 1.4, -1.8],
            [0.9, 0.4 + toast * 1.6, -2.9],
            [tx, ty, -2.7],
          ],
          [0.72, 0.6, 0.46],
          9,
          sleeve,
        );
        m.at({ x: tx + 0.3, y: ty, z: -2.75, rz: 0.9 - fling }, () => hand(m, SKIN, '#ddd4bd', 0.6));
        if (!empty) m.at({ x: tx + 0.5, y: ty + 1.35, z: -2.95, ry: 0.12, rx: -0.1 }, () => slice(m));
        // the arm with the knife
        const ky = -0.1 + knife * 2.6,
          kx = 1.9 - Math.max(0, knife) * 2.1,
          kz = 3.0 + Math.max(0, knife) * 0.7;
        m.tube(
          [
            [0.1, 1.4, 1.8],
            [0.5, 0.2 + knife * 1.8, 3.0],
            [kx, ky, kz],
          ],
          [0.72, 0.6, 0.46],
          9,
          sleeve,
        );
        m.at({ x: kx + 0.4, y: ky - 0.06, z: kz, rz: 0.2 + knife * 0.4 }, () => {
          hand(m, SKIN, '#ddd4bd');
          m.at({ x: 0.3, rz: 0.65 }, () => {
            m.box([-0.7, -0.12, -0.16], [0.4, 0.12, 0.16], '#7a4a24');
            m.at({ rx: PI / 2 }, () =>
              m.plate(
                [
                  [0.4, -0.16],
                  [2.6, -0.2],
                  [2.95, 0],
                  [2.6, 0.22],
                  [0.4, 0.16],
                ],
                0.06,
                '#dfe7ee',
              ),
            );
            m.at({ x: 2.3, y: 0.12 }, () => m.ball(0.5, 0.14, 0.2, 8, 5, '#ffb11c'));
          });
        });
        m.at({ x: 0.35, y: 3.35, rz: -nod }, () => {
          face(m, { jaw, shock, cross });
          if (hatOn)
            m.at({ x: -0.15, y: 0.87, rz: -0.1 }, () => {
              strawHat(m, 0.57, '#d8362a');
              m.at({ x: -0.75, y: -0.1, rz: 0.5 }, () =>
                m.ball(0.5, 0.9, 1.15, 9, 6, (i, j) => ((i + j) % 2 ? '#2a2320' : '#3a322c')),
              );
            });
        });
      });
    });
  // Only his face, for the moment the hat comes off
  const mug = (o) => {
    const m = lowpoly.builder();
    face(m, o);
    both((s) => m.at({ x: -0.3, y: 0.75, z: s * 0.55 }, () => m.ball(0.5, 0.3, 0.4, 8, 5, HAIR)));
    return m.tris;
  };

  // ==== The Honey Machine ====
  const IRON = '#5b6672',
    DARK = '#3a434d',
    COPPER = '#c77a34',
    HONEY = '#ffb81f';
  // walk goes round once for two steps. hose is how high the hose is held and wide how far open its mouth is.
  // claw is how high the claw is, grip how far closed, lean bends it forwards, and roof is gone in the last stage
  const machine = ({
    walk,
    hose = 0,
    wide = 0.4,
    claw = 0,
    grip = 0.4,
    lean = 0,
    roof = true,
    bob = 0,
    panic = 0,
    turn = 0,
    empty = false, // nobody at the wheel
  } = {}) =>
    stand(0.36, (m) => {
      const p = walk === undefined ? 0 : walk * TAU;
      for (const [x, z, k] of [
        [1.5, 2.0, 0],
        [1.5, -2.0, PI],
        [-1.5, 1.9, PI],
        [-1.5, -1.9, 0],
      ]) {
        const go = walk === undefined ? 0 : Math.sin(p + k) * 0.8,
          up = walk === undefined ? 0 : Math.max(0, Math.cos(p + k)) * 0.9,
          fx = x * 1.7 + go,
          fz = z * 1.75;
        m.tube(
          [
            [x * 0.6, 3.3 + bob, z * 0.6],
            [x * 1.35 + go * 0.5, 4.6 + bob + up * 0.5, z * 1.5],
            [fx, 1.3 + up, fz],
          ],
          [0.36, 0.32, 0.24],
          7,
          (i, j) => (i ? (j % 2 ? IRON : DARK) : COPPER),
        );
        m.at({ x: x * 1.35 + go * 0.5, y: 4.6 + bob + up * 0.5, z: z * 1.5 }, () =>
          m.ball(0.5, 0.5, 0.5, 8, 6, COPPER),
        );
        m.at({ x: fx, y: up, z: fz }, () =>
          m.lathe(
            [
              [0, 0.85],
              [0.25, 0.8],
              [0.5, 0.45],
              [1.4, 0.3],
            ],
            8,
            (i, j) => (i === 1 ? (j % 2 ? HONEY : '#1f2329') : DARK),
          ),
        );
      }
      m.at({ y: bob, rz: -lean * 0.3, ry: turn }, () => {
        const crate = (y, h, w, col, trim) => {
          m.box([-w, y, -w], [w, y + h, w], col);
          for (const e of [y + 0.05, y + h - 0.14])
            m.box([-w - 0.07, e, -w - 0.07], [w + 0.07, e + 0.1, w + 0.07], trim);
          m.box([w, y + h * 0.45, -0.45], [w + 0.14, y + h * 0.62, 0.45], trim);
        };
        m.lathe(
          [
            [2.7, 0.9],
            [3.2, 1.5],
            [3.35, 1.5],
          ],
          10,
          DARK,
        );
        crate(3.35, 1.3, 1.62, '#e8dfc8', '#a89c80');
        crate(4.65, 1.3, 1.62, '#7fb6c9', '#4a8296');
        crate(5.95, 1.3, 1.62, HONEY, '#c07a12');
        for (let i = 0; i < 7; i++)
          m.at({ x: 1.7, z: -1.5 + i * 0.5, y: 3.46, rx: 0.5 }, () =>
            m.box([0, -0.02, -0.12], [0.06, 0.24, 0.12], i % 2 ? HONEY : '#1f2329'),
          );
        m.at({ y: 7.25 }, () => {
          m.lathe(
            [
              [0, 1.35],
              [0.15, 1.4],
              [0.16, 0.01],
            ],
            12,
            DARK,
          );
          if (roof) {
            for (let i = 0; i < 6; i++)
              m.at({ ry: (i * PI) / 3 + PI / 6 }, () =>
                m.tube(
                  [
                    [1.38, 0, 0],
                    [1.3, 1.5, 0],
                  ],
                  [0.07, 0.07],
                  5,
                  DARK,
                ),
              );
            m.lathe(
              [
                [1.42, 2.5],
                [1.52, 2.56],
                [1.75, 1.4],
                [2.35, 1.05],
                [2.5, 0.01],
              ],
              12,
              (i, j) => ((i + j) % 2 ? COPPER : '#a8622a'),
            );
          }
          // the driver
          if (!empty)
            m.at({ x: 0.35, y: 0.1, s: 0.48 }, () => {
              m.lathe(
                [
                  [0, 0.8],
                  [1.1, 0.75],
                  [1.3, 0.4],
                ],
                8,
                '#f3eddc',
              );
              if (panic)
                both((s) =>
                  m.at({ z: s * 0.7, y: 1.0 }, () =>
                    m.tube(
                      [
                        [0, 0, 0],
                        [0.1, 0.5, s * 0.5],
                        [0, 1.2 + 0.4 * panic, s * 0.6],
                      ],
                      [0.24, 0.2, 0.18],
                      6,
                      '#f3eddc',
                    ),
                  ),
                );
              m.at({ y: 1.9, s: 0.62 }, () => {
                face(m, { shock: panic, jaw: panic, cross: panic ? 0 : 1 });
                m.at({ x: -0.15, y: 0.87, rz: -0.1 }, () => strawHat(m, 0.57, '#d8362a'));
              });
            });
        });
        // headlights
        both((s) =>
          m.at({ x: 1.72, y: 6.6, z: s * 1.0, rz: -PI / 2 }, () =>
            m.lathe(
              [
                [-0.1, 0.36],
                [0.25, 0.42],
                [0.26, 0.01],
              ],
              9,
              (i) => (i ? '#fff0b0' : DARK),
            ),
          ),
        );
        // chimneys, and the tank on its back
        both((s) =>
          m.at({ x: -1.5, z: s * 1.05, y: 6.2, rz: 0.12 }, () =>
            m.lathe(
              [
                [0, 0.34],
                [2.9, 0.3],
                [3.0, 0.46],
                [3.3, 0.46],
                [3.31, 0.01],
              ],
              8,
              (i, j) => (i > 1 ? COPPER : j % 2 ? IRON : DARK),
            ),
          ),
        );
        m.at({ x: -2.35, y: 3.6 }, () => {
          m.lathe(
            [
              [0, 1.0],
              [2.2, 1.0],
            ],
            10,
            (i, j) => (j % 2 ? '#ffae1e' : '#ffbe3e'),
          );
          m.lathe(
            [
              [2.2, 1.0],
              [2.8, 1.0],
            ],
            10,
            '#e6f6ff',
          );
          for (const y of [0, 2.8])
            m.lathe(
              [
                [y - 0.1, 1.1],
                [y + 0.15, 1.1],
                [y + 0.16, 0.01],
              ],
              10,
              DARK,
            );
        });
        // the hose
        const hy = 2.9 + hose * 1.8,
          hx = 4.0 + hose * 0.6;
        m.tube(
          [
            [0.6, 5.6, 1.7],
            [1.4, 6.2 + hose * 0.6, 2.7],
            [2.8, 5.4 + hose, 3.0],
            [hx - 0.7, hy + 0.8, 2.6],
            [hx, hy, 2.2],
          ],
          [0.42, 0.42, 0.42, 0.42, 0.44],
          9,
          (i) => (i % 2 ? '#2f363e' : '#48525d'),
        );
        m.at({ x: hx, y: hy, z: 2.2, rz: -PI / 2 - 0.45 + hose * 0.4 }, () =>
          m.lathe(
            [
              [-0.1, 0.5],
              [0.5, 0.62],
              [1.3, 0.9 + wide * 0.5],
              [1.42, 0.95 + wide * 0.5],
              [1.36, 0.75 + wide * 0.5],
              [0.7, 0.01],
            ],
            11,
            (i, j) => (i === 2 || i === 3 ? (j % 2 ? HONEY : '#1f2329') : i > 3 ? '#0d0f12' : COPPER),
          ),
        );
        // the claw
        const cy = 4.75 + claw * 2.6;
        m.tube(
          [
            [0.6, 5.6, -1.7],
            [1.6, 5.9 + claw * 1.4, -3.0],
            [3.3, cy + 0.15, -3.1],
          ],
          [0.42, 0.38, 0.34],
          8,
          (i, j) => (i ? (j % 2 ? IRON : DARK) : COPPER),
        );
        m.at({ x: 1.6, y: 5.9 + claw * 1.4, z: -3.0 }, () => m.ball(0.52, 0.52, 0.52, 8, 6, COPPER));
        m.at({ x: 3.5, y: cy, z: -3.1, rz: -0.4 + claw * 0.5 }, () => {
          m.ball(0.5, 0.5, 0.5, 8, 6, DARK);
          for (let i = 0; i < 3; i++)
            m.at({ rx: i * 2.094 }, () =>
              m.tube(
                [
                  [0.2, 0.2, 0],
                  [1.0, 1.15 - grip * 0.5, 0],
                  [1.9, 0.95 - grip * 0.6, 0],
                  [2.35, 0.35 - grip * 0.4, 0],
                ],
                [0.2, 0.2, 0.15, 0.03],
                6,
                (k) => (k > 1 ? '#e4ebf2' : COPPER),
              ),
            );
        });
      });
    });
  // The claw on its own, for when it comes down from above
  const claw = (grip) => {
    const m = lowpoly.builder();
    m.at({ rz: -PI / 2 }, () => {
      m.ball(0.6, 0.6, 0.6, 9, 7, DARK);
      for (let i = 0; i < 4; i++)
        m.at({ rx: i * 1.571 + 0.5 }, () =>
          m.tube(
            [
              [0.2, 0.25, 0],
              [1.0, 1.35 - grip * 0.6, 0],
              [2.0, 1.15 - grip * 0.75, 0],
              [2.6, 0.4 - grip * 0.35, 0],
            ],
            [0.24, 0.24, 0.18, 0.03],
            6,
            (k) => (k > 1 ? '#e4ebf2' : COPPER),
          ),
        );
    });
    m.lathe(
      [
        [0.4, 0.3],
        [3.4, 0.3],
      ],
      8,
      (i, j) => (j % 2 ? IRON : DARK),
    );
    return m.tris;
  };
  const toastModel = () => {
    const m = lowpoly.builder();
    slice(m);
    return m.tris;
  };
  const slipper = () => {
    const m = lowpoly.builder();
    m.ball(0.95, 0.42, 0.6, 10, 7, (i, j) => ((i + j) % 2 ? '#c83a4a' : '#8f2436'));
    m.at({ x: -0.45, y: 0.3, rx: PI / 2 }, () => m.hoop(0.5, 0.5, 0.2, 7, '#f7f0e6'));
    m.box([-0.95, -0.42, -0.55], [0.95, -0.28, 0.55], '#5a1624');
    return m.tris;
  };
  return {
    tall,
    boot,
    glove,
    head,
    hat,
    smoker: smokerModel,
    keith,
    mug,
    machine,
    claw,
    toast: toastModel,
    slipper,
    face,
    strawHat,
  };
})();
