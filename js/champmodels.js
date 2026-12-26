// The champions as 3D models. They are all built on the same flying body as the wasps, then dressed up.

const CHAMP_MODELS = (() => {
  const { both, cheeks, fangs, flyer, DARK } = MODELS.parts,
    TAU = 2 * Math.PI;
  const make =
    (palette, o = {}) =>
    (flap) => {
      const m = flyer({ wing: '#e4edf4cc', ...palette }, flap, {
        brow: '#1c1014',
        boot: '#4a4f5c',
        head: 0.5,
        ...o,
      });
      o.more?.(m);
      return m.tris;
    };
  // a flat patch that sits on the front of the head
  const badge = (m, R, fn) => m.at({ x: R * 0.94, y: R * 0.78, rz: 0.72 }, fn);

  return {
    // two halves that don't match
    split: make(
      { a: '#ff8a3c', b: '#7a2a10', head: '#4ab4f0' },
      {
        sharp: true,
        fur: '#2f8fd0',
        wears: (m, R) => {
          fangs(m, R);
          // the seam where he comes apart
          for (let i = 0; i < 5; i++) {
            const a = 0.5 + i * 0.42;
            m.at({ x: Math.cos(a) * R * 0.98, y: Math.sin(a) * R * 0.96, rz: a }, () =>
              m.box([-0.02, -0.03, -R * 0.22], [0.05, 0.03, R * 0.22], '#fff3cf'),
            );
          }
        },
      },
    ),
    // bath hat, and always in bubble wrap
    shield: make(
      { a: '#ff9ac8', b: '#6a2352', head: '#ffb4d6' },
      {
        feelers: false,
        fat: 1.15,
        wears: (m, R) => {
          cheeks(m, R, '#ff5a96');
          m.at({ x: -R * 0.12, y: R * 0.62, rz: 0.2 }, () => {
            m.ball(R * 0.92, R * 0.72, R * 0.92, 8, 6, (i, j) => ((i + j) % 2 ? '#e8fbff' : '#a9e4f5'));
            m.at({ rx: Math.PI / 2 }, () => m.hoop(R * 0.86, R * 0.86, R * 0.12, 5, '#ffffff'));
          });
        },
      },
    ),
    // helmet, visor and go-faster stripes
    rush: make(
      { a: '#e8322a', b: '#ffffff', head: '#e8322a' },
      {
        sharp: true,
        wing: 1.35,
        feelers: false,
        boot: '#ffd23a',
        wears: (m, R) => {
          m.at({ x: -R * 0.14, y: R * 0.32, rz: 0.12 }, () => {
            m.ball(
              R * 1.12,
              R * 1.02,
              R * 1.12,
              9,
              7,
              (i, j) => (j === 1 || j === 4 ? '#ffffff' : '#e8322a'),
              undefined,
              0.52,
            );
          });
          m.at({ x: R * 0.72, y: R * 0.82, rz: -0.5 }, () =>
            m.box([-R * 0.1, -R * 0.06, -R * 0.78], [R * 0.52, R * 0.06, R * 0.78], '#2b2f3a'),
          );
          fangs(m, R);
        },
        more: (m) =>
          m.tail(() => {
            // an exhaust pipe on each side
            both((s) =>
              m.tube(
                [
                  [-0.5, -0.32, s * 0.42],
                  [-1.25, -0.24, s * 0.46],
                ],
                [0.12, 0.15],
                6,
                '#aeb9c2',
              ),
            );
          }),
      },
    ),
    // a little cap with a heart
    nurse: make(
      { a: '#f4fbf6', b: '#3aa66a', head: '#dff5e6' },
      {
        feelers: false,
        wears: (m, R) => {
          cheeks(m, R, '#ff8fa8');
          m.at({ x: -R * 0.1, y: R * 0.78, rz: 0.18 }, () => {
            m.lathe(
              [
                [0, R * 0.7],
                [R * 0.5, R * 0.92],
                [R * 0.56, R * 0.6],
              ],
              8,
              '#ffffff',
            );
            m.at({ x: R * 0.84, y: R * 0.28, ry: Math.PI / 2 }, () => {
              m.box([-R * 0.08, -R * 0.24, 0], [R * 0.08, R * 0.24, R * 0.08], '#3aa66a');
              m.box([-R * 0.24, -R * 0.08, 0], [R * 0.24, R * 0.08, R * 0.08], '#3aa66a');
            });
          });
        },
      },
    ),
    // hair curlers and lipstick
    mum: make(
      { a: '#c98ae0', b: '#4a2a5c', head: '#d9a5ec' },
      {
        fat: 1.5,
        head: 0.56,
        feelers: false,
        boot: '#ff5a96',
        wears: (m, R) => {
          cheeks(m, R, '#ff7ab0');
          for (const [x, y, z] of [
            [0.42, 0.98, 0],
            [0, 1.1, 0.42],
            [0, 1.1, -0.42],
            [-0.5, 0.94, 0.3],
            [-0.5, 0.94, -0.3],
            [-0.1, 1.28, 0],
          ])
            m.at({ x: x * R, y: y * R, z: z * R, rx: Math.PI / 2 }, () => {
              m.lathe(
                [
                  [-R * 0.3, R * 0.2],
                  [R * 0.3, R * 0.2],
                ],
                7,
                '#ff8fc0',
              );
              m.lathe(
                [
                  [-R * 0.12, R * 0.27],
                  [R * 0.12, R * 0.27],
                ],
                7,
                '#8a4a24',
              );
            });
          m.at({ x: R * 0.96, y: -R * 0.4 }, () => m.ball(R * 0.1, R * 0.1, R * 0.24, 6, 5, '#e0264f'));
        },
      },
    ),
    // stripy jumper, eye mask, woolly hat and a sack
    thief: make(
      { a: '#f2ead6', b: '#2b2f3a', head: '#ffb45a' },
      {
        feelers: false,
        wears: (m, R) => {
          m.at({ x: R * 0.08, y: R * 0.22 }, () => m.ball(R * 1.0, R * 0.34, R * 1.02, 10, 5, '#15181f'));
          m.at({ x: -R * 0.12, y: R * 0.56, rz: 0.2 }, () => {
            m.ball(
              R * 0.92,
              R * 0.76,
              R * 0.92,
              8,
              6,
              (i) => (i % 2 ? '#2f3b4c' : '#3d4c62'),
              undefined,
              0.5,
            );
            m.at({ rx: Math.PI / 2 }, () => m.hoop(R * 0.9, R * 0.9, R * 0.13, 5, '#54657e'));
          });
        },
        more: (m) =>
          m.at({ x: -0.62, y: 0.72, z: 0, rz: 0.3 }, () => {
            m.ball(0.52, 0.56, 0.52, 7, 6, (i) => (i % 2 ? '#b98a4a' : '#a4763a'));
            m.at({ x: 0.12, y: 0.52 }, () =>
              m.lathe(
                [
                  [0, 0.12],
                  [0.24, 0.26],
                ],
                7,
                '#8a5f2c',
              ),
            );
            m.at({ x: -0.06, y: 0.04, z: 0.5 }, () =>
              m.gem(
                [
                  [0, 0.22],
                  [0.2, 0.1],
                  [0.2, -0.12],
                  [0, -0.24],
                  [-0.2, -0.12],
                  [-0.2, 0.1],
                ],
                '#ffc021',
                { h: 0.05, thick: 0.05 },
              ),
            );
          }),
      },
    ),
    // round, black and lit
    bomb: make(
      { a: '#454c5c', b: '#1c2029', head: '#343a48', wing: '#ffd9a8cc' },
      {
        fat: 1.45,
        head: 0.56,
        brow: '#ff5a2a',
        boot: '#e8322a',
        feelers: false,
        wears: (m, R) => {
          m.at({ y: R * 0.92 }, () =>
            m.lathe(
              [
                [0, R * 0.3],
                [R * 0.24, R * 0.3],
              ],
              7,
              '#8a94a4',
            ),
          );
          m.tube(
            [
              [0, R * 1.1, 0],
              [-R * 0.1, R * 1.5, 0],
              [R * 0.3, R * 1.8, 0],
            ],
            [R * 0.08, R * 0.08, R * 0.07],
            5,
            '#e8d9b4',
          );
          m.at({ x: R * 0.34, y: R * 1.86 }, () => {
            for (let i = 0; i < 7; i++)
              m.at({ rz: (i / 7) * TAU }, () =>
                m.tube(
                  [
                    [0, 0, 0],
                    [0, R * 0.42, 0],
                  ],
                  [R * 0.12, 0.004],
                  4,
                  i % 2 ? '#ff7a2a' : '#ffe27a',
                ),
              );
          });
          cheeks(m, R, '#ff5a2a');
        },
      },
    ),
    // hardly fits on the map
    giant: make(
      { a: '#b5793c', b: '#3a2414', head: '#c98a48' },
      {
        fat: 1.75,
        head: 0.6,
        wing: 1.15,
        brow: '#2a1608',
        boot: '#2f4a7a',
        wears: (m, R) => {
          // two teeth that point the wrong way
          both((s) =>
            m.tube(
              [
                [R * 0.86, -R * 0.5, s * R * 0.3],
                [R * 1.02, -R * 0.08, s * R * 0.32],
              ],
              [R * 0.12, 0.01],
              5,
              '#fff3cf',
            ),
          );
          // and a plaster
          badge(m, R, () => {
            m.at({ z: -R * 0.3, ry: Math.PI / 2, rz: 0.6 }, () => {
              m.box([-R * 0.3, -R * 0.09, 0], [R * 0.3, R * 0.09, R * 0.05], '#ffd9b0');
              m.box([-R * 0.09, -R * 0.09, 0.01], [R * 0.09, R * 0.09, R * 0.07], '#f0b98a');
            });
          });
        },
      },
    ),
    ghost: make(
      { a: '#f4faffd0', b: '#c4d8eec0', head: '#ffffffe0', wing: '#ffffff80' },
      {
        legs: false,
        feelers: false,
        brow: '#8aa0c0',
        head: 0.6,
        wears: (m, R) => {
          m.at({ x: R * 0.98, y: -R * 0.42 }, () => m.ball(R * 0.08, R * 0.24, R * 0.18, 7, 5, DARK));
          // the hem of the sheet
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * TAU;
            m.tube(
              [
                [Math.cos(a) * R * 0.86, -R * 0.42, Math.sin(a) * R * 0.86],
                [Math.cos(a) * R * 1.1, -R * (1.15 + (i % 2) * 0.3), Math.sin(a) * R * 1.1],
              ],
              [R * 0.36, 0.01],
              4,
              i % 2 ? '#f4faffd0' : '#dce8f6d0',
            );
          }
        },
      },
    ),
  };
})();
