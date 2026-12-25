// What your bees can wear: hats, glasses, wings, colours and dash trails.
// Outfits are only for looks. Nothing here changes how the game plays.
// The things found in crates and won in challenges are added by crate-items.js.

const OUTFITS = (() => {
  const both = (fn) => [-1, 1].forEach(fn);
  const GOLD = '#ffd23a',
    RED = '#e2442f';

  // ==== Hats. They sit on top of a head of radius 1, with x pointing forward ====
  const brim = (m, r, col, y = 0, thick = 0.1) =>
    m.lathe(
      [
        [y, r * 0.97],
        [y + thick / 2, r],
        [y + thick, r * 0.95],
      ],
      10,
      col,
    );
  const HATS = {
    party(m) {
      m.lathe(
        [
          [-0.08, 0.6],
          [0.42, 0.42],
          [0.88, 0.22],
          [1.36, 0.02],
        ],
        8,
        (i, j) => (i % 2 ? '#ffe27a' : j % 2 ? '#ff6fa3' : '#62c4dd'),
      );
      m.at({ y: 1.42 }, () => m.ball(0.2, 0.2, 0.2, 7, 5, '#fff3cf'));
    },
    straw(m) {
      brim(m, 1.28, (_, j) => (j % 2 ? '#f2cf6b' : '#e3b94c'), -0.06);
      m.lathe(
        [
          [0, 0.72],
          [0.5, 0.62],
          [0.64, 0.4],
        ],
        9,
        (_, j) => (j % 2 ? '#f7d97e' : '#e8c258'),
      );
      m.lathe(
        [
          [0.05, 0.75],
          [0.25, 0.71],
        ],
        9,
        RED,
      );
    },
    cowboy(m) {
      const hide = (_, j) => (j % 2 ? '#a5673a' : '#8f5530');
      brim(m, 1.05, hide, -0.04);
      both((s) =>
        m.tube(
          [
            [-0.8, 0.04, s * 0.78],
            [0, 0.34, s * 1.08],
            [0.8, 0.04, s * 0.78],
          ],
          [0.1, 0.17, 0.1],
          5,
          hide,
        ),
      );
      m.tube(
        [
          [-0.1, 0, 0],
          [-0.08, 0.62, 0],
          [0, 0.92, 0],
        ],
        [0.68, 0.6, 0.36],
        8,
        hide,
      );
      m.lathe(
        [
          [0.06, 0.73],
          [0.24, 0.72],
        ],
        8,
        '#3a1c06',
      );
      m.at({ x: 0.76, y: 0.16, ry: Math.PI / 2 }, () => m.gem(star(0.19), GOLD, { h: 0.08, thick: 0.03 }));
    },
    santa(m) {
      m.tube(
        [
          [0, 0.02, 0],
          [-0.1, 0.62, 0.05],
          [-0.55, 1.08, 0.2],
          [-1.08, 0.86, 0.42],
        ],
        [0.8, 0.6, 0.34, 0.12],
        8,
        (_, j) => (j % 2 ? '#e2342f' : '#c92823'),
      );
      m.lathe(
        [
          [-0.16, 0.84],
          [-0.06, 0.98],
          [0.14, 0.98],
          [0.22, 0.82],
        ],
        9,
        '#ffffff',
      );
      m.at({ x: -1.18, y: 0.78, z: 0.46 }, () => m.ball(0.25, 0.25, 0.25, 7, 5, '#ffffff'));
    },
    top(m) {
      const felt = (_, j) => (j % 2 ? '#4a3f78' : '#3a3162');
      brim(m, 1.08, felt, -0.05);
      m.lathe(
        [
          [0, 0.68],
          [1.05, 0.78],
          [1.14, 0.66],
        ],
        9,
        felt,
      );
      m.lathe(
        [
          [0.05, 0.73],
          [0.28, 0.75],
        ],
        9,
        RED,
      );
    },
    viking(m) {
      const steel = (_, j) => (j % 2 ? '#c4ccd2' : '#a6b0b8');
      m.lathe(
        [
          [-0.1, 0.9],
          [0.3, 0.84],
          [0.62, 0.54],
          [0.84, 0.04],
        ],
        9,
        steel,
      );
      m.lathe(
        [
          [-0.16, 0.95],
          [0.08, 0.95],
        ],
        9,
        '#d99a2e',
      );
      both((s) =>
        m.tube(
          [
            [0, 0.2, s * 0.78],
            [0, 0.42, s * 1.3],
            [0.1, 1.18, s * 1.42],
          ],
          [0.27, 0.22, 0.01],
          6,
          '#fff0c4',
        ),
      );
    },
    wizard(m) {
      const cloth = (_, j) => (j % 2 ? '#5b4fd0' : '#483dae');
      brim(m, 1.26, cloth, -0.06);
      m.tube(
        [
          [0, 0, 0],
          [-0.02, 0.7, 0],
          [-0.22, 1.3, 0],
          [-0.7, 1.72, 0.05],
        ],
        [0.72, 0.5, 0.27, 0.02],
        8,
        cloth,
      );
      m.lathe(
        [
          [0.04, 0.76],
          [0.22, 0.72],
        ],
        8,
        GOLD,
      );
      m.at({ x: 0.56, y: 0.62, ry: Math.PI / 2, rx: -0.25 }, () =>
        m.gem(star(0.25), GOLD, { h: 0.1, thick: 0.03 }),
      );
    },
    halo: (m) => m.at({ x: 0, y: 0.92, rx: Math.PI / 2 }, () => m.hoop(0.76, 0.76, 0.13, 6, '#ffe27a')),
    crown: (m) => MODELS.parts.crown(m, 1.45, 0),
  };
  // a five pointed star of radius r
  function star(r) {
    return Array.from({ length: 10 }, (_, i) => {
      const a = (0.25 + i / 10) * 2 * Math.PI,
        k = i % 2 ? r * 0.46 : r;
      return [Math.cos(a) * k, Math.sin(a) * k];
    });
  }
  // these leave room for feelers
  const OPEN = ['halo'];

  // ==== Colours ====
  const COATS = {
    honey: null,
    berry: { a: '#ff7fae', b: '#5a1838', head: '#ff8fb8', fur: '#ffd6e4' },
    mint: { a: '#5fd6a4', b: '#14463a', head: '#74e2b4', fur: '#d2f7e4' },
    blue: { a: '#5cb4f0', b: '#152f5c', head: '#74c2f7', fur: '#d4ecff' },
    plum: { a: '#b58af0', b: '#3a1c5c', head: '#c39cf7', fur: '#eadcff' },
    snow: { a: '#f4f7fa', b: '#5b6b80', head: '#ffffff', fur: '#e3edf5' },
    night: { a: '#4a5578', b: '#161a2c', head: '#5a6690', fur: '#8d9ac8' },
    rainbow: {
      a: '#ffc021',
      b: '#6a3fb0',
      head: '#ffc021',
      fur: '#fff3cf',
      rings: ['#ef4a4a', '#8a4fd8', '#4a8cf0', '#3fc48a', '#ffd23a', '#ff8a2b'],
    },
  };

  // ==== Trails ====
  // Each piece is drawn at 0, 0, about 10 pixels across. n numbers the pieces, so colours can take turns
  const shape = (g, pts, col) => {
    g.fillStyle = col;
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x, y);
    g.fill();
  };
  const TRAILS = {
    none: null,
    petals(g, n) {
      const [a, b] = n % 2 ? ['#ffb3d0', '#ff7fae'] : ['#ffffff', '#ffd0e0'];
      shape(
        g,
        [
          [-7, 0],
          [0, -4.5],
          [7, 0],
        ],
        a,
      );
      shape(
        g,
        [
          [-7, 0],
          [0, 4.5],
          [7, 0],
        ],
        b,
      );
    },
    bubbles(g) {
      g.fillStyle = 'rgba(190,240,255,.35)';
      g.strokeStyle = 'rgba(235,252,255,.95)';
      g.lineWidth = 1.6;
      g.beginPath();
      for (let i = 0; i < 8; i++) g.lineTo(Math.cos(i * 0.785) * 7, Math.sin(i * 0.785) * 7);
      g.closePath();
      g.fill();
      g.stroke();
      shape(
        g,
        [
          [-3.6, -3.4],
          [-0.6, -4.6],
          [-2.6, -1.4],
        ],
        '#ffffff',
      );
    },
    hearts(g) {
      shape(
        g,
        [
          [0, 7],
          [-7, -1],
          [-6, -5.5],
          [-2.8, -6.5],
          [0, -3.5],
        ],
        '#ff5f86',
      );
      shape(
        g,
        [
          [0, 7],
          [7, -1],
          [6, -5.5],
          [2.8, -6.5],
          [0, -3.5],
        ],
        '#e23d68',
      );
    },
    stars(g, n) {
      const p = Array.from({ length: 8 }, (_, i) => {
        const r = i % 2 ? 2.8 : 8.5;
        return [Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r];
      });
      shape(g, p, n % 2 ? '#fff6c4' : '#ffd23a');
    },
    snow(g) {
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i < 3; i++) {
        const [x, y] = [Math.cos(i * 1.047) * 7, Math.sin(i * 1.047) * 7];
        g.moveTo(-x, -y);
        g.lineTo(x, y);
      }
      g.stroke();
    },
    rainbow: { ribbon: ['#ef4a4a', '#ff9a2b', '#ffd23a', '#4fc46a', '#4a9cf0', '#8a5fe0'] },
  };

  // ==== Rarities ====
  // odds is the share of crate openings that land on each one, while any are left
  const TIERS = {
    common: { name: 'Common', col: '#9fc2b4', odds: 60 },
    rare: { name: 'Rare', col: '#5cb4f0', odds: 26 },
    epic: { name: 'Epic', col: '#c58af5', odds: 10 },
    legendary: { name: 'Legendary', col: '#ffc021', odds: 3 },
    mythic: { name: 'Mythic', col: '#ff5f7e', odds: 1 },
    festive: { name: 'Christmas', col: '#ff8a78', odds: 0 }, // from presents, never in a crate
  };

  // ==== Every item: name, price, rarity ====
  // A price of null means it is not for sale. Then the fourth entry says where it comes from: a crate, 'quest' or 'christmas'
  const SHOP = {
    hat: {
      name: 'Hats',
      free: 'none',
      items: {
        none: ['No hat', 0],
        party: ['Party hat', 25, 'common'],
        straw: ['Straw hat', 40, 'common'],
        santa: ['Santa hat', 50, 'common'],
        cowboy: ['Cowboy hat', 60, 'rare'],
        top: ['Top hat', 80, 'rare'],
        viking: ['Viking helmet', 100, 'rare'],
        wizard: ['Wizard hat', 120, 'epic'],
        halo: ['Halo', 150, 'epic'],
        crown: ['Royal crown', 200, 'legendary'],
      },
    },
    face: { name: 'Glasses', free: 'none', items: { none: ['Nothing', 0] } },
    wings: { name: 'Wings', free: 'bee', items: { bee: ['Bee wings', 0] } },
    coat: {
      name: 'Colours',
      free: 'honey',
      items: {
        honey: ['Honey', 0],
        berry: ['Strawberry', 40, 'common'],
        mint: ['Mint', 40, 'common'],
        blue: ['Blueberry', 60, 'rare'],
        plum: ['Plum', 60, 'rare'],
        snow: ['Snow', 90, 'rare'],
        night: ['Midnight', 90, 'rare'],
        rainbow: ['Rainbow', 180, 'legendary'],
      },
    },
    trail: {
      name: 'Trails',
      free: 'none',
      items: {
        none: ['No trail', 0],
        petals: ['Petals', 30, 'common'],
        bubbles: ['Bubbles', 50, 'common'],
        hearts: ['Hearts', 60, 'rare'],
        stars: ['Stars', 70, 'rare'],
        snow: ['Snowflakes', 80, 'rare'],
        rainbow: ['Rainbow trail', 150, 'epic'],
      },
    },
  };
  const FACES = {},
    WINGS = {};
  // What the bees have on. Without an argument, that is what the player has chosen
  const wearing = (slot, set = M.wear) => (SHOP[slot].items[set?.[slot]] ? set[slot] : SHOP[slot].free);
  // What somebody with this save has on, leaving out anything they don't own
  const worn = (save) => {
    const out = {};
    for (const slot in SHOP) {
      const k = save?.wear?.[slot];
      if (k === SHOP[slot].free || (k && save.own?.includes?.(slot + '.' + k))) out[slot] = k;
    }
    return out;
  };
  // The same, in the form models.js wants
  const look = (set) => {
    const hat = wearing('hat', set);
    return {
      coat: COATS[wearing('coat', set)],
      hat: HATS[hat],
      face: FACES[wearing('face', set)],
      wings: WINGS[wearing('wings', set)],
      open: hat === 'none' || OPEN.includes(hat),
    };
  };

  // ==== Trails in the field ====
  let bits = [],
    count = 0,
    rest = 0;
  // Leaves pieces behind the swarm: plenty in a dash, a few in normal flight
  function shed(dt) {
    const kind = wearing('trail');
    bits = bits.filter((b) => (b.l -= dt * (TRAILS[kind]?.ribbon ? 1.9 : 1.15)) > 0);
    if (kind === 'none') return;
    const going = Math.hypot(G.x - (G.px ?? G.x), G.y - (G.py ?? G.y)) / Math.max(dt, 0.001) > 40;
    G.px = G.x;
    G.py = G.y;
    rest -= dt;
    if (!going || rest > 0) return;
    const dash = G.dash > 0;
    if (TRAILS[kind].ribbon) {
      rest = 0.016;
      return bits.push({ x: G.x, y: G.y, l: 1, big: dash });
    }
    rest = dash ? 0.012 : 0.13;
    const r = (G.rad || 20) * 0.7;
    if (bits.length < 90)
      bits.push({
        x: G.x + rnd(r, -r),
        y: G.y + rnd(r, -r),
        l: 1,
        a: rnd(6.3),
        v: rnd(2, -2),
        z: rnd(1.7, 1),
        n: count++,
      });
  }
  function drawTrail(g) {
    const kind = wearing('trail'),
      art = TRAILS[kind];
    if (!art || !bits.length) return;
    if (art.ribbon) {
      g.lineCap = 'butt';
      const middle = (art.ribbon.length - 1) / 2;
      for (let i = 1; i < bits.length; i++) {
        const [p, q] = [bits[i - 1], bits[i]],
          d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d < 0.5 || d > 90) continue;
        const [u, v] = [-(q.y - p.y) / d, (q.x - p.x) / d],
          w = (q.big ? 6.5 : 4) * q.l + 1;
        g.lineWidth = w + 0.5;
        g.globalAlpha = Math.min(1, q.l * 1.4) * 0.9;
        art.ribbon.forEach((col, k) => {
          const o = (k - middle) * w;
          g.strokeStyle = col;
          g.beginPath();
          g.moveTo(p.x + u * o, p.y + v * o);
          g.lineTo(q.x + u * o, q.y + v * o);
          g.stroke();
        });
      }
    } else
      for (const b of bits) {
        g.save();
        g.translate(b.x, b.y - (1 - b.l) * 14);
        g.rotate(b.a + b.v * (1 - b.l));
        const z = b.z * Math.min(1, b.l * 2.2);
        g.scale(z, z);
        g.globalAlpha = Math.min(1, b.l * 2);
        art(g, b.n);
        g.restore();
      }
    g.globalAlpha = 1;
  }

  // The same trail behind the bee in the shop window
  function showTrail(g, now, set) {
    const art = TRAILS[wearing('trail', set)],
      size = g.canvas.width;
    if (!art) return;
    g.save();
    g.globalCompositeOperation = 'destination-over';
    if (art.ribbon)
      art.ribbon.forEach((col, k) => {
        g.strokeStyle = col;
        g.lineWidth = size * 0.036;
        g.beginPath();
        for (let x = 0; x <= size; x += size / 12)
          g.lineTo(
            x,
            size * (0.52 + (k - (art.ribbon.length - 1) / 2) * 0.034) +
              Math.sin((x / size) * 5 + now / 500) * size * 0.05,
          );
        g.stroke();
      });
    else
      for (let i = 0; i < 14; i++) {
        const t = (now / 2600 + i / 14) % 1,
          a = i * 2.4,
          far = size * (0.16 + 0.36 * t);
        g.save();
        g.translate(size / 2 + Math.cos(a) * far, size * 0.5 + Math.sin(a) * far * 0.9);
        g.rotate(a + t * 2);
        g.scale(size / 210, size / 210);
        g.globalAlpha = Math.min(1, t * 4, (1 - t) * 3);
        art(g, i);
        g.restore();
      }
    g.restore();
  }

  return {
    SHOP,
    TIERS,
    HATS,
    FACES,
    WINGS,
    COATS,
    TRAILS,
    OPEN,
    wearing,
    worn,
    look,
    shed,
    drawTrail,
    showTrail,
    clear: () => (bits = []),
    tools: { both, brim, star, shape },
  };
})();
