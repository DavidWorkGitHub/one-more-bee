// Every creature as a low-poly model: long, sharp, faceted bodies on six booted legs, with big cartoon faces.
// Each function takes a wing angle and returns triangles for lowpoly.js.

const MODELS = (() => {
  const DARK = '#24191c',
    WHITE = '#fbf8ee',
    PUPIL = '#17100f',
    GOLD = '#ffd23a',
    HORN = '#ffe2a8';
  const both = (fn) => [-1, 1].forEach(fn);
  const PALETTE = {
    bee: { a: '#ffc021', b: DARK, head: '#ffc021', wing: '#bfe9f7cc' },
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

  // ==== Faces ====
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

  // ==== Bodies ====
  // tuck folds them back out of the wind, and dangle lets the feet trail behind
  function legs(m, col, boot, spread = 1, step = 0, { tuck = 0, dangle = 0 } = {}) {
    for (let i = 0; i < 3; i++)
      both((s) => {
        const x = 0.26 - i * 0.27,
          a = (1 - i) * 0.32,
          k = step * 0.09 * (i % 2 ? -s : s);
        m.tube(
          [
            [x, -0.22, s * 0.2],
            [x + a * 0.5, -0.16, s * 0.6 * spread],
            [x + a * 1.1 + k - tuck * 0.62 - dangle, -0.68 + tuck * 0.3, s * (0.72 - tuck * 0.2) * spread],
          ],
          [0.075, 0.065, 0.055],
          5,
          col,
        );
        const foot = {
          x: x + a * 1.1 + 0.05 + k - tuck * 0.66 - dangle,
          y: -0.72 + tuck * 0.32,
          z: s * (0.73 - tuck * 0.2) * spread,
        };
        m.at(foot, () => m.ball(0.14, 0.09, 0.1, 5, 4, boot));
      });
  }
  // Wing outlines, one wing long, starting from the root
  const WING = {
    bee: '.06,0 .24,.55 .08,1 -.18,.72 -.08,0',
    round: '.08,0 .4,.34 .48,.72 .2,.98 -.24,.88 -.34,.5 -.1,0',
    bat: '.08,0 .24,.5 .16,1.02 -.08,.76 -.26,.86 -.24,.54 -.42,.5 -.28,.24 -.1,0',
    feather: '.08,0 .3,.42 .26,1.06 .06,.88 -.06,.96 -.16,.74 -.3,.76 -.34,.46 -.12,0',
    thin: '.05,0 .13,.6 .07,1.16 -.09,.95 -.06,0',
  };
  for (const k in WING) WING[k] = WING[k].split(' ').map((p) => p.split(',').map(Number));
  // col is one colour, or { shape, front, back, size } where front and back may be a colour for each facet
  function wings(m, flap, col, len) {
    const { shape = 'bee', front = col, back = front, size = 1 } = typeof col === 'object' ? col : {};
    for (const i of [0, 1])
      both((s) =>
        m.at(
          { x: 0.12 - i * 0.24, y: 0.34, z: s * 0.12, rx: -s * (flap - i * 0.2), ry: s * (0.35 + i * 0.4) },
          () => {
            const l = s * len * size * (1 - i * 0.3);
            m.plate(
              WING[shape].map(([x, z]) => [x, z * l]),
              0.012,
              i ? back : front,
            );
          },
        ),
      );
  }
  const fangs = (m, R) =>
    both((s) =>
      m.tube(
        [
          [R * 0.88, -R * 0.4, s * R * 0.2],
          [R, -R * 0.68, s * R * 0.16],
        ],
        [R * 0.09, 0.004],
        4,
        '#fff4dc',
      ),
    );
  const scowl = (m, R, col = '#1b0d0c') =>
    m.tube(
      [
        [R * 0.9, -R * 0.44, -R * 0.28],
        [R * 0.99, -R * 0.32, 0],
        [R * 0.9, -R * 0.44, R * 0.28],
      ],
      R * 0.055,
      4,
      col,
    );
  // Finds points just above the surface of a ball made with the same numbers: x along it, and an angle around it
  function skin(rx, r, seg, rings, shape) {
    const wedge = (2 * Math.PI) / seg;
    return (x, a) => {
      const t = (Math.acos(Math.max(-1, Math.min(1, -x / rx))) / Math.PI) * rings,
        i = Math.min(rings - 1, Math.floor(t)),
        at = (n) => -Math.cos((n / rings) * Math.PI) * rx,
        k = (x - at(i)) / (at(i + 1) - at(i)),
        size = shape(i / rings) * (1 - k) + shape((i + 1) / rings) * k,
        off = (((a % wedge) + wedge) % wedge) - wedge / 2,
        R = (size * r * Math.cos(wedge / 2)) / Math.cos(off) + 0.014;
      return [x, Math.cos(a) * R, Math.sin(a) * R];
    };
  }
  // The shape shared by bees, wasps, the giant hornet and Vespera.
  // o.pose bends it: arch curls the tail under, nod tips the head, and tuck and dangle move the legs
  function flyer(p, flap, o = {}) {
    const { sharp, brow, boot, wears, head = 0.52, wing = 1.6, fat = 1, stripes = 7 } = o,
      { feelers: antennae = true, legs: walks = true, fur } = o,
      m = lowpoly.builder(),
      pose = o.pose,
      // bends whatever is drawn in fn around the waist, or the neck
      bend = (x, y, rz, fn) => (pose ? m.at({ x, y, rz }, () => m.at({ x: -x, y: -y }, fn)) : fn());
    m.tail = (fn) => bend(-0.22, 0.02, pose?.arch || 0, fn);
    m.tail(() =>
      m.at({ x: -0.8, y: -0.06, rz: 0.2 }, () => {
        m.ball(
          sharp ? 0.96 : 0.8,
          0.5 * fat,
          0.5 * fat,
          6,
          stripes,
          (i, j) => p.paint?.(i, j) ?? (p.rings ? p.rings[i % p.rings.length] : i % 2 ? p.a : p.b),
          (t) => Math.sin(Math.pow(t, sharp ? 0.6 : 0.8) * Math.PI),
        );
        p.print?.(
          m,
          skin(0.8, 0.5 * fat, 6, stripes, (t) => Math.sin(Math.pow(t, 0.8) * Math.PI)),
          0,
        );
        m.tube(
          [
            [sharp ? -0.86 : -0.72, 0, 0],
            [sharp ? -1.36 : -1.02, -0.03, 0],
          ],
          [0.1, 0.004],
          4,
          sharp ? '#fff1d0' : p.b,
        );
      }),
    );
    m.at({ x: 0.06, y: 0.08 }, () =>
      m.ball(
        0.48,
        0.45 * fat,
        0.45 * fat,
        7,
        5,
        (i, j) => p.paint?.(i + 2, j) ?? fur ?? (j % 2 ? p.head : p.a),
      ),
    );
    p.print?.(
      { flat: (pts, col) => m.at({ x: 0.06, y: 0.08 }, () => m.flat(pts, col)) },
      skin(0.48, 0.45 * fat, 7, 5, (t) => Math.sin(t * Math.PI)),
      1,
    );
    if (walks) legs(m, p.b, boot, 1, 0, pose);
    wings(m, flap, p.wing, wing);
    bend(0.34, 0.2, pose?.nod || 0, () =>
      m.at({ x: 0.68, y: 0.36 }, () => {
        if (o.face) return m.at({ s: head }, () => o.face(m));
        m.ball(head, head * 0.96, head, 8, 6, (i, j) => (i < 1 ? p.b : (p.paint?.(i + 5, j) ?? p.head)));
        bigEyes(m, head, brow);
        if (antennae) feelers(m, head, p.b, p.a);
        if (brow) scowl(m, head);
        else mouth(m, head);
        wears?.(m, head);
      }),
    );
    return m;
  }

  // ==== Bees ====
  const BEE = { boot: '#e2553d', wing: 1.45, fur: '#ffdf7a' };
  // Dresses a bee in what OUTFITS.look() describes: a coat of colours, and a hat that may cover the feelers
  function dressed(flap, { coat, hat, face, wings: own, open = true } = {}, o = {}) {
    return flyer({ ...PALETTE.bee, ...coat, ...(own && { wing: own }) }, flap, {
      ...BEE,
      fur: coat?.fur || BEE.fur,
      ...o,
      feelers: open,
      wears: (m, R) => {
        o.wears?.(m, R);
        if (face) m.at({ s: R }, () => face(m));
        if (hat) m.at({ x: -R * 0.1, y: R * 0.78, rz: 0.16, s: R * (o.big || 1) }, () => hat(m));
      },
    }).tris;
  }
  const bee = (flap, outfit) =>
    dressed(flap, outfit, {
      wears: (m, R) => {
        cheeks(m, R);
        scarf(m, R);
      },
    });
  const royal = (flap) =>
    flyer(PALETTE.bee, flap, {
      ...BEE,
      feelers: false,
      wears: (m, R) => {
        cheeks(m, R);
        crown(m, R * 1.15, 0.72);
      },
    }).tris;
  // one of the queens, with her own head from icons.js on
  const queenBee = (flap, face) => flyer(PALETTE.bee, flap, { ...BEE, face, head: 0.56 }).tris;
  // the swarm: smaller heads, wide stripes and nothing too thin to see
  const swarm = (flap, outfit) =>
    dressed(flap, outfit, { head: 0.42, stripes: 6, fat: 1.15, legs: false, wing: 1.35, big: 1.25 });

  // ==== Enemies ====
  const wasp = (flap) =>
    flyer(PALETTE.wasp, flap, { sharp: true, brow: '#7a1f10', head: 0.46, boot: '#4a4f5c', wears: fangs })
      .tris;
  function hornet(flap, pose) {
    const m = flyer(PALETTE.hornet, flap, {
      pose,
      sharp: true,
      brow: '#4a0d0a',
      fat: 1.2,
      wing: 1.85,
      boot: '#ffb02a',
      feelers: false,
      wears: (m, R) =>
        both((s) => {
          m.tube(
            [
              [R * 0.1, R * 0.72, s * R * 0.6],
              [-R * 0.05, R * 1.25, s * R * 1.1],
              [R * 0.4, R * 1.75, s * R * 1.15],
            ],
            [R * 0.24, R * 0.16, 0.005],
            4,
            HORN,
          );
          m.tube(
            [
              [R * 0.72, -R * 0.45, s * R * 0.5],
              [R * 1.12, -R * 0.62, s * R * 0.5],
              [R * 1.28, -R * 0.66, s * R * 0.08],
            ],
            [R * 0.15, R * 0.12, 0.005],
            4,
            '#2a0e12',
          );
        }),
    });
    // a row of spikes down its back
    m.tail(() => {
      for (let i = 0; i < 4; i++) {
        const x = -0.35 - i * 0.29;
        m.tube(
          [
            [x, 0.42 - i * 0.07, 0],
            [x - 0.2, 0.92 - i * 0.14, 0],
          ],
          [0.14, 0.005],
          4,
          HORN,
        );
      }
    });
    return m.tris;
  }
  const vespera = (flap, pose) =>
    flyer(PALETTE.queen, flap, {
      pose,
      sharp: true,
      brow: '#3a0d33',
      head: 0.54,
      fat: 1.1,
      wing: 1.95,
      boot: '#ff4f9a',
      fur: '#fff0dc',
      feelers: false,
      wears: (m, R) => {
        fangs(m, R);
        crown(m, R, 0.82);
        cheeks(m, R, '#ffc0d8');
        // long lashes
        both((s) => {
          for (let i = 0; i < 3; i++)
            m.tube(
              [
                [R * 0.8, R * (0.5 - i * 0.05), s * R * (0.7 + i * 0.06)],
                [R * 0.86, R * (0.74 - i * 0.14), s * R * (0.88 + i * 0.1)],
              ],
              [R * 0.045, 0.004],
              3,
              '#1b0d18',
            );
        });
      },
    }).tris;
  function beetle(cracked, step = 0) {
    const m = lowpoly.builder(),
      R = 0.44;
    m.at({ x: -0.3, y: 0.08 }, () => {
      if (cracked) {
        // the shell has split in two, and the soft body shows
        m.ball(0.96, 0.5, 0.56, 7, 6, (i) => (i % 2 ? '#f0a596' : '#e08a86'));
        both((s) =>
          m.at({ x: -0.05, y: 0.38, z: s * 0.56, rx: s * 0.8, rz: 0.3 }, () =>
            m.ball(0.78, 0.15, 0.36, 6, 4, '#2bb39c'),
          ),
        );
      } else m.ball(0.98, 0.66, 0.74, 8, 5, (i, j) => (j % 2 ? '#2bb39c' : '#1c8f80'), undefined, 0.5);
    });
    legs(m, '#0d3a42', '#ffb02a', 1.2, step);
    m.at({ x: 0.82, y: 0.08 }, () => {
      m.ball(R, R * 0.95, R, 7, 6, '#1f5f6b');
      bigEyes(m, R, '#0a2a30');
      m.tube(
        [
          [R * 0.4, R * 0.7, 0],
          [R * 1.05, R * 1.2, 0],
          [R * 1.1, R * 2, 0],
        ],
        [R * 0.27, R * 0.19, 0.006],
        5,
        HORN,
      );
      scowl(m, R, '#0a1c20');
    });
    return m.tris;
  }
  function dragonfly(flap) {
    const m = lowpoly.builder(),
      R = 0.44;
    m.tube(
      [-1.9, -1.45, -1.05, -0.68, -0.3, 0.05].map((x) => [x, x < -0.7 ? (-0.7 - x) * 0.16 : 0, 0]),
      [0.1, 0.15, 0.13, 0.17, 0.18, 0.24],
      6,
      (i) => (i % 2 ? '#7a26ac' : '#b03fe0'),
    );
    m.at({ x: 0.15 }, () => m.ball(0.42, 0.36, 0.34, 6, 5, '#c45cf0'));
    for (const [x, a] of [
      [0.32, -0.12],
      [0.04, 0.25],
    ])
      both((s) =>
        m.at({ x, y: 0.3, z: s * 0.1, rx: -s * flap * 0.5, ry: s * a }, () =>
          m.plate(
            [
              [0.07, 0],
              [0.18, s],
              [0.04, s * 1.7],
              [-0.16, s * 1.3],
              [-0.08, 0],
            ],
            0.012,
            '#f3d4ffcc',
          ),
        ),
      );
    legs(m, '#4a1478', '#ffc021', 0.65);
    m.at({ x: 0.64, y: 0.14 }, () => {
      m.ball(R * 0.85, R * 0.85, R * 0.8, 8, 6, '#c45cf0');
      both((s) =>
        m.at({ x: R * 0.35, y: R * 0.32, z: s * R * 0.58 }, () => {
          m.ball(R * 0.62, R * 0.66, R * 0.55, 7, 6, '#ff5a48');
          m.at({ x: R * 0.5, y: R * 0.08, z: s * R * 0.12 }, () =>
            m.ball(R * 0.16, R * 0.2, R * 0.18, 6, 4, '#2a0608'),
          );
        }),
      );
      scowl(m, R * 0.86, '#3a0f5a');
    });
    return m.tris;
  }
  // rig: walk goes round once for each stride, low crouches, raise lifts the front legs and beat waves them, air spreads them for a jump,
  // and sway bobs the big round tail
  function weaver(step, { walk, low = 0, raise = 0, beat = 0, air = 0, sway = 0, nod = 0 } = {}) {
    const m = lowpoly.builder(),
      R = 0.54,
      moves = walk !== undefined;
    m.at({ x: -0.75, y: 0.2 - low * 0.8, rz: -0.2 + sway }, () =>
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
    // round granny glasses over two big eyes, two small eyes above, and a hair bun
    m.at({ x: 0.45, y: 0.2 - low, rz: nod }, () => {
      m.ball(R, R * 0.92, R, 8, 6, '#8a4fc0');
      both((s) => {
        m.at({ x: R * 0.74, y: R * 0.12, z: s * R * 0.42 }, () => {
          m.ball(R * 0.3, R * 0.32, R * 0.32, 7, 6, WHITE);
          m.at({ x: R * 0.24, z: -s * 0.02 }, () => m.ball(R * 0.1, R * 0.13, R * 0.12, 6, 4, PUPIL));
          m.at({ x: R * 0.24, ry: Math.PI / 2 }, () => m.hoop(R * 0.38, R * 0.38, R * 0.05, 4, '#ffc021'));
        });
        m.at({ x: R * 0.6, y: R * 0.66, z: s * R * 0.3 }, () =>
          m.ball(R * 0.13, R * 0.13, R * 0.13, 5, 4, '#ff5a48'),
        );
      });
      m.at({ s: 1.25, x: -R * 0.14 }, () => fangs(m, R));
      m.at({ x: -R * 0.35, y: R * 0.95 }, () => m.ball(R * 0.42, R * 0.38, R * 0.42, 6, 5, '#e8e2ee'));
    });
    for (let i = 0; i < 4; i++)
      both((s) => {
        const a = 1.05 - i * 0.65,
          lift = Math.sin(step * 3 + i * 2 + s) * 0.07;
        // half of the feet are on the ground while the other half swing forward
        const turn = moves ? walk * 2 * Math.PI + ((i + (s > 0 ? 1 : 0)) % 2) * Math.PI : 0,
          up = moves ? Math.max(0, Math.sin(turn)) * 0.34 * (1 - air) : 0,
          along = moves ? -Math.cos(turn) * 0.2 * (1 - air) : 0,
          wave = i === 0 ? raise * (1 + 0.16 * Math.sin(beat * 6.283 + (s > 0 ? 0 : 2.4))) : 0,
          foot = [
            0.2 + a * 1.3 * (1 + air * 0.16) + along + wave * 0.1,
            -0.75 + up + air * 0.42 + wave * 2.1,
            s * (1.5 + air * 0.16 - wave * 0.62),
          ];
        m.tube(
          [
            [0.2 + a * 0.15, -low, s * 0.3],
            [
              0.2 + a * 0.75 + along * 0.5 + wave * 0.24,
              0.72 + lift + up * 0.5 - low * 0.35 + air * 0.24 + wave * 0.3,
              s * (1 - wave * 0.12),
            ],
            foot,
          ],
          [0.1, 0.085, 0.04],
          4,
          (k) => (k ? '#4a2070' : '#6a349c'),
        );
        m.at({ x: foot[0] + a * 0.04, y: foot[1] - 0.03, z: foot[2] + s * 0.02 }, () =>
          m.ball(0.13, 0.09, 0.1, 5, 4, '#ff8fb8'),
        );
      });
    return m.tris;
  }

  // ==== The Frozen north ====
  // A feathery feeler on each side
  function plumes(m, R, col, long = 1) {
    both((s) => {
      const at = (t) => [R * (0.25 + 0.6 * t * t), R * (0.8 + 1.05 * t * long), s * R * (0.3 + 0.55 * t)];
      m.tube([at(0), at(0.5), at(1)], [R * 0.07, R * 0.06, 0.01], 4, col);
      for (const t of [0.35, 0.55, 0.75, 0.92]) {
        const [x, y, z] = at(t),
          l = R * 0.34 * (1.15 - t * 0.5);
        for (const d of [-1, 1])
          m.tube(
            [
              [x, y, z],
              [x + d * l, y + l * 0.5, z + s * l * 0.2],
            ],
            [R * 0.055, 0.004],
            3,
            col,
          );
      }
    });
  }
  const mothWing = (a, b, c, size) => ({
    shape: 'round',
    front: (i) => [a, b, c][i % 3],
    back: (i) => [c, a, b][i % 3],
    size,
  });
  const moth = (flap) =>
    flyer(
      {
        a: '#b4d6ef',
        b: '#5b8fc0',
        head: '#d8ebf8',
        wing: mothWing('#cfeafaee', '#6fb4e2ee', '#a3d3f2ee', 1.2),
      },
      flap,
      {
        brow: '#5a86ad',
        fat: 1.3,
        stripes: 5,
        head: 0.48,
        boot: '#5cb4f0',
        fur: '#ffffff',
        feelers: false,
        wears: (m, R) => {
          plumes(m, R, '#7fb0d6');
          cheeks(m, R, '#a9dcff');
        },
      },
    ).tris;
  // A small beetle behind a big snowball. Without the ball it is just a cross little beetle in a hat
  function roller(ball, step = 0) {
    const m = lowpoly.builder(),
      R = 0.4;
    m.at({ x: ball ? -0.95 : -0.1, s: ball ? 0.8 : 1 }, () => {
      m.at({ x: -0.3, y: 0.04 }, () =>
        m.ball(0.8, 0.54, 0.62, 8, 5, (i, j) => (j % 2 ? '#5a74cc' : '#435bb0'), undefined, 0.5),
      );
      legs(m, '#22305e', '#ff8a5c', 1.15, step);
      m.at({ x: 0.66, y: 0.14 }, () => {
        m.ball(R, R * 0.95, R, 7, 6, '#7d95e0');
        bigEyes(m, R, '#22305e');
        scowl(m, R, '#1a2448');
        // a bobble hat
        m.at({ x: -R * 0.12, y: R * 0.62, rz: 0.16 }, () => {
          m.lathe(
            [
              [-0.04, R * 0.98],
              [0.1, R * 1.02],
            ],
            8,
            '#ffffff',
          );
          m.lathe(
            [
              [0.08, R * 0.9],
              [0.26, R * 0.62],
              [0.38, 0.03],
            ],
            8,
            (_, j) => (j % 2 ? '#e2553d' : '#c94330'),
          );
          m.at({ y: 0.42 }, () => m.ball(0.1, 0.1, 0.1, 6, 4, '#ffffff'));
        });
      });
      if (ball)
        both((s) =>
          m.tube(
            [
              [0.4, -0.05, s * 0.3],
              [0.85, 0.12, s * 0.42],
              [1.12, 0.2, s * 0.36],
            ],
            [0.075, 0.065, 0.06],
            5,
            '#22305e',
          ),
        );
    });
    if (ball)
      m.at({ x: 0.78, y: 0.14, rz: -step }, () =>
        m.ball(0.92, 0.92, 0.92, 9, 7, (i, j) => ['#ffffff', '#e3f0f8', '#c9e0ee'][(i * 2 + j) % 3]),
      );
    return m.tris;
  }
  const rime = (flap, pose) =>
    flyer(
      {
        a: '#cfeaf8',
        b: '#3f6ea6',
        head: '#e9f6fd',
        wing: mothWing('#eefaffee', '#5aa6dcee', '#a5daf5ee', 1.28),
      },
      flap,
      {
        pose,
        brow: '#2a4a78',
        fat: 1.35,
        head: 0.54,
        wing: 1.95,
        boot: '#8fd4f5',
        fur: '#ffffff',
        feelers: false,
        wears: (m, R) => {
          plumes(m, R, '#5f93c4', 1.15);
          crown(m, R * 1.05, 0.72, '#bfeaff', '#5cb4f0', 7);
          cheeks(m, R, '#8fd0f5');
          // a thick fur collar
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * 2 * Math.PI;
            m.at({ x: -R * 0.85, y: Math.cos(a) * R * 0.82 - R * 0.25, z: Math.sin(a) * R * 0.95 }, () =>
              m.ball(R * 0.38, R * 0.36, R * 0.36, 6, 4, i % 2 ? '#ffffff' : '#e3f1fa'),
            );
          }
          // and an icicle beard
          for (const [z, l] of [
            [-0.3, 0.5],
            [-0.1, 0.8],
            [0.12, 0.66],
            [0.32, 0.42],
          ])
            m.tube(
              [
                [R * 0.82, -R * 0.55, z * R],
                [R * 0.86, -R * (0.55 + l), z * R],
              ],
              [R * 0.13, 0.004],
              4,
              '#c9f0ff',
            );
        },
      },
    ).tris;

  return {
    parts: { both, bigEyes, feelers, mouth, cheeks, crown, scowl, fangs, flyer, legs, DARK },
    bee,
    royal,
    queenBee,
    swarm,
    wasp,
    hornet,
    vespera,
    beetle,
    dragonfly,
    weaver,
    moth,
    roller,
    rime,
  };
})();
