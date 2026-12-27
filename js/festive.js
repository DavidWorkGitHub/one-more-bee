// Christmas: snow and lights on the main menu, and one free present a year.
// It runs from 1 December to 6 January by the player's own clock. CHRISTMAS in config.js holds the year, or 0.

// Three things only found in presents. They come back every December
(() => {
  const { SHOP, HATS, COATS, TRAILS, OPEN, tools } = OUTFITS,
    { both, shape } = tools;
  for (const [slot, k, name] of [
    ['hat', 'antlers', 'Reindeer antlers'],
    ['coat', 'candy', 'Candy cane'],
    ['trail', 'lights', 'Fairy lights'],
  ])
    SHOP[slot].items[k] = [name, null, 'festive', 'christmas'];

  HATS.antlers = (m) => {
    const horn = (_, j) => (j % 2 ? '#b57a45' : '#9c6234');
    m.at({ y: -0.32 }, () =>
      m.lathe(
        [
          [0, 1.02],
          [0.16, 0.98],
        ],
        10,
        '#d43f2e',
      ),
    );
    both((s) => {
      m.tube(
        [
          [0, -0.12, s * 0.5],
          [-0.05, 0.62, s * 0.78],
          [-0.15, 1.2, s * 0.92],
          [-0.05, 1.7, s * 0.8],
        ],
        [0.17, 0.14, 0.11, 0.03],
        6,
        horn,
      );
      for (const [y, z, X, Y, Z] of [
        [0.5, 0.74, 0.5, 0.98, 0.86],
        [1.0, 0.88, 0.42, 1.5, 1.12],
        [0.8, 0.83, -0.4, 1.12, 1.24],
      ])
        m.tube(
          [
            [-0.08, y, s * z],
            [X * 0.7, (y + Y) / 2, (s * (z + Z)) / 2],
            [X, Y, s * Z],
          ],
          [0.11, 0.09, 0.02],
          5,
          horn,
        );
    });
    // holly, with three berries
    m.at({ x: 0.92, y: -0.16, ry: Math.PI / 2 }, () => {
      both((s) =>
        m.at({ x: s * 0.3, rz: s * -0.3 }, () =>
          m.gem(
            [
              [-0.34, 0],
              [-0.12, 0.17],
              [0.12, 0.13],
              [0.34, 0],
              [0.12, -0.13],
              [-0.12, -0.17],
            ],
            '#3f9a4a',
            { h: 0.07, thick: 0.04 },
          ),
        ),
      );
      for (const [x, y] of [
        [-0.09, 0],
        [0.09, 0.02],
        [0, 0.15],
      ])
        m.at({ x, y, z: 0.12 }, () => m.ball(0.1, 0.1, 0.1, 6, 4, '#e2342f'));
    });
  };
  OPEN.push('antlers');
  COATS.candy = {
    a: '#ffffff',
    b: '#d42f2c',
    head: '#ffffff',
    fur: '#fff4f0',
    paint: (i, j) => ((i + j) % 6 < 3 ? '#e2342f' : '#ffffff'),
  };
  TRAILS.lights = (g, n) => {
    const col = LIGHTS[n % LIGHTS.length];
    g.globalAlpha *= 0.3;
    shape(
      g,
      SCENERY.ring(8, 11).map(([x, y]) => [x, y]),
      col,
    );
    g.globalAlpha /= 0.3;
    shape(
      g,
      [
        [0, 8],
        [-4.5, 1],
        [-3, -4],
        [3, -4],
        [4.5, 1],
      ],
      col,
    );
    shape(
      g,
      [
        [-2.4, -4],
        [2.4, -4],
        [2, -8],
        [-2, -8],
      ],
      '#2f5a3a',
    );
    shape(
      g,
      [
        [-2.6, 1],
        [-1.4, -3],
        [0.4, -3],
        [-0.8, 3],
      ],
      'rgba(255,255,255,.6)',
    );
  };
})();
if (typeof importScripts === 'undefined')
  for (const [slot, k] of [
    ['hat', 'antlers'],
    ['coat', 'candy'],
    ['trail', 'lights'],
  ])
    bakery.want(false, 'thumb', slot, k);
const LIGHTS = ['#ff5a4a', '#ffd23a', '#5fd07a', '#5cb4f0', '#ff8fd0'];

// ==== The main menu, and the evenings ====
const festive = (() => {
  let bulbs = [];
  const halo = {};
  const glowOf = (col) =>
    (halo[col] ??= mk(64, (x) => {
      const q = x.createRadialGradient(32, 32, 0, 32, 32, 32),
        c = SCENERY.rgb(col);
      q.addColorStop(0, `rgba(${c},.85)`);
      q.addColorStop(0.35, `rgba(${c},.3)`);
      q.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = q;
      x.fillRect(0, 0, 64, 64);
    }));
  // The wire they hang on, from x, y to X, Y. Returns where it is, from 0 to 1 along it
  function cord(c, [x, y, X, Y, sag], size) {
    const at = (t) => [x + (X - x) * t, y + (Y - y) * t + Math.sin(t * Math.PI) * sag];
    c.strokeStyle = '#1d4a35';
    c.lineWidth = Math.max(1.5, size * 0.22);
    c.beginPath();
    for (let i = 0; i <= 12; i++) c.lineTo(...at(i / 12));
    c.stroke();
    return at;
  }
  // One bulb. They twinkle slowly
  function bulb(g, t, i, x, y, s) {
    const on = 0.62 + 0.38 * Math.sin(t * 1.5 + i * 2.2),
      col = LIGHTS[i % LIGHTS.length];
    g.globalAlpha = on;
    g.drawImage(glowOf(col), x - s * 2.4, y - s * 2.4, s * 4.8, s * 4.8);
    g.globalAlpha = 1;
    g.fillStyle = col;
    g.beginPath();
    for (const [a, b] of [
      [0, 0.75],
      [-0.45, 0],
      [-0.25, -0.5],
      [0.25, -0.5],
      [0.45, 0],
    ])
      g.lineTo(x + a * s, y + b * s);
    g.fill();
    g.fillStyle = `rgba(255,255,255,${0.25 + on * 0.4})`;
    g.beginPath();
    g.lineTo(x - s * 0.28, y);
    g.lineTo(x - s * 0.1, y - s * 0.42);
    g.lineTo(x + s * 0.05, y + s * 0.2);
    g.fill();
  }
  // Snow, in front of everything
  function snow(g, t) {
    const n = W < 600 ? 46 : 84;
    g.fillStyle = '#ffffff';
    for (let i = 0; i < n; i++) {
      const near = 1 + (i % 4) * 0.55,
        x = wrap(i * 137.5 + t * 13 * near + Math.sin(t * 0.9 + i) * 15, W + 20) - 10,
        y = wrap(i * 91.3 + t * 33 * near, H + 20) - 10,
        r = 1.2 * near;
      g.globalAlpha = 0.5 + 0.12 * (i % 4);
      g.beginPath();
      for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * 1.047 + i) * r, y + Math.sin(k * 1.047 + i) * r);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  return {
    // For the picture behind the pages: the wires are part of it, and draw() adds the bulbs every time.
    // hidden(x) leaves out bulbs behind something
    start: () => (bulbs = []),
    wire(c, x, y, X, Y, sag, n, size, hidden = () => false) {
      const at = cord(c, [x, y, X, Y, sag], size);
      for (let i = 0; i < n; i++) {
        const [a, b] = at((i + 0.5) / n);
        if (!hidden(a)) bulbs.push([a, b + size * 0.55, size]);
      }
    },
    draw(g, t) {
      bulbs.forEach(([x, y, s], i) => bulb(g, t, i, x, y, s));
      snow(g, t);
    },
    // For something that moves: the wire and its bulbs in one go
    string(g, t, line, n, size) {
      const at = cord(g, line, size);
      for (let i = 0; i < n; i++) {
        const [a, b] = at((i + 0.5) / n);
        bulb(g, t, i, a, b + size * 0.55, size);
      }
    },
    snow,
  };
})();

// ==== The present ====
// pull is how far the ribbon has been undone, from 0 to 3
function giftModel(open = 0, pull = 0, near = 1, col = '#d8352c', band = '#ffd23a') {
  const m = lowpoly.builder(),
    dark = shade(col, 0.8),
    loose = Math.min(1, pull / 3);
  m.box([-0.86, 0, -0.86], [0.86, 1.1, 0.86], (i) => (i < 2 ? col : dark));
  for (const s of [-1, 1]) {
    m.box([-0.17, 0, s * 0.86 - 0.03], [0.17, 1.1, s * 0.86 + 0.03], band);
    m.box([s * 0.86 - 0.03, 0, -0.17], [s * 0.86 + 0.03, 1.1, 0.17], band);
  }
  if (open) m.box([-0.74, 1, -0.74], [0.74, 1.13, 0.74], '#ffe68a');
  m.at({ x: open * 1.25, y: 1.1 + open * 0.75 - open * open * 0.5, rz: -open * 1.25 }, () => {
    m.box([-0.95, 0, -0.95], [0.95, 0.27, 0.95], (i) => (i === 2 ? col : dark));
    m.box([-0.18, 0.005, -0.98], [0.18, 0.31, 0.98], band);
    m.box([-0.98, 0.005, -0.18], [0.98, 0.31, 0.18], band);
    const k = 1 - loose * 0.72;
    for (const [ry, len] of [
      [0.5, 1],
      [0.5 + Math.PI, 1],
      [2.1, 0.8],
      [2.1 + Math.PI, 0.8],
    ])
      m.at({ y: 0.3, ry }, () =>
        m.tube(
          [
            [0, 0.02, 0],
            [0.36 * len * k, 0.42 * k, 0.08],
            [0.68 * len * k, 0.3 * k, 0],
            [0.36 * len * k, 0.06, -0.08],
            [0, 0.02, 0],
          ],
          [0.05, 0.1, 0.11, 0.1, 0.05],
          4,
          (_, j) => (j % 2 ? band : shade(band, 0.86)),
        ),
      );
    m.at({ y: 0.42 }, () => m.ball(0.17 * k, 0.14, 0.17 * k, 6, 4, shade(band, 0.92)));
    // the loose end being pulled
    m.tube(
      [
        [0.1, 0.36, 0.2],
        [0.4, 0.33, 0.9],
        [0.5 + loose * 0.5, 0.05 - loose * 0.2, 1.1 + loose * 0.55],
      ],
      [0.05, 0.08, 0.07],
      4,
      band,
    );
  });
  return m.tris;
}
const giftView = { zoom: 0.31, up: 0.82, pitch: 0.34, bright: 1.1 };
// New players finish a run first, so it doesn't get in the way of the tutorial
const giftWaiting = () => CHRISTMAS > 0 && M.gift !== CHRISTMAS && M.runs > 0;

function openGift() {
  if (!giftWaiting()) return;
  const skins = ['trail.lights', 'coat.candy', 'hat.antlers'],
    fresh = skins.filter((id) => !M.own.includes(id)),
    k = Object.keys(CRATES).find((c) => inside(c).length && !sealed(c));
  // Everything is saved first, so closing the page can't lose it
  M.gift = CHRISTMAS;
  M.own.push(...fresh);
  if (k) {
    M.crates[k]++;
    M.keys[k]++;
  }
  M.combs += 25;
  save();
  const next = ['b_next', 'What else?', () => show.next(), 1];
  const prizes = [
    {
      rank: 0,
      col: '#ffc021',
      kicker: 'Christmas present',
      name: '25 honeycombs',
      html: '<p>Spend them in the shop.</p>',
      look: { model: combModel, zoom: 0.27, up: 0 },
      buttons: [next],
    },
    ...(k
      ? [
          {
            rank: 1,
            col: CRATES[k].col,
            kicker: 'Christmas present',
            name: `${CRATES[k].name} and key`,
            html: '<p>Open it in the shop.</p>',
            look: { model: () => crateModel(k, 0, 0, 1), ...crateView, zoom: 0.27 },
            buttons: [next],
          },
        ]
      : []),
    ...fresh.map((id, i) => ({
      ...wonSkin(id),
      rank: 1 + i,
      col: ['#5fd07a', '#ff6b5a', '#ffd23a'][i],
      kicker: 'Christmas skin',
      html: `<p>${['You only get this one in a present.', 'You only get this one in a present.', 'You only get this one in a present. Happy Christmas!'][i]}</p>`,
      buttons: [next],
    })),
  ];
  const leave = [
    'b_done',
    'Back to the hive',
    () => {
      opening.close();
      home();
      $('b_shop').focus({ preventScroll: true });
    },
  ];
  prizes.at(-1).buttons = fresh.length
    ? [
        [
          'b_wear',
          'Wear it all',
          (b) => {
            for (const id of fresh) wear(...id.split('.'));
            sfx.pick();
            b.textContent = 'Wearing it all';
            b.disabled = true;
            b.nextElementSibling.focus({ preventScroll: true });
          },
          1,
        ],
        leave,
      ]
    : [[...leave, 1]];
  const show = opening.show({
    label: 'Opening your present',
    box: {
      model: giftModel,
      view: giftView,
      col: '#d8352c',
      trim: '#ffd23a',
      verb: 'Pull the ribbon',
      turns: 3,
      soft: true,
    },
    prizes,
  });
}
// a stack of honeycomb, for the present
function combModel() {
  const m = lowpoly.builder();
  for (const [x, y] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0.5, 0.87],
    [-0.5, 0.87],
    [0.5, -0.87],
    [-0.5, -0.87],
  ])
    m.at({ x: x * 0.98, y: y * 0.98, z: (Math.abs(x * 3 + y) % 1) * 0.12 }, () => {
      const hex = SCENERY.ring(6, 0.55).map(([a, b]) => [b, a]);
      m.gem(hex, (i) => (i % 2 ? '#ffd23a' : '#ffc021'), {
        h: 0.12,
        thick: 0.2,
        flat: 0.62,
        side: '#c97a10',
      });
      m.at({ z: 0.32 }, () =>
        m.gem(
          SCENERY.ring(6, 0.26).map(([a, b]) => [b, a]),
          '#e08a10',
          { h: 0.02, thick: 0.02 },
        ),
      );
    });
  return m.tris;
}
