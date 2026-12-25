// Chunky low-poly lettering for the studio logo and the game's title.
// Each letter is a cut-out shape with a bevelled face and a solid side, returned as one SVG.

const letters = (() => {
  // Outlines on a grid 100 high: the outside first, then any holes
  const SHAPES = {
    2: ['0,22 20,0 62,0 82,20 82,44 44,73 84,73 84,100 0,100 0,76 52,38 52,30 46,26 36,26 30,34 0,34'],
    B: [
      '0,0 58,0 80,18 80,38 70,49 86,62 86,82 64,100 0,100',
      '29,22 46,22 52,28 52,34 46,40 29,40',
      '29,59 50,59 57,65 57,72 50,78 29,78',
    ],
    D: ['0,0 56,0 88,28 88,72 56,100 0,100', '30,28 46,28 58,40 58,60 46,72 30,72'],
    E: ['0,0 72,0 72,26 30,26 30,38 64,38 64,62 30,62 30,74 74,74 74,100 0,100'],
    I: ['0,0 32,0 32,100 0,100'],
    M: ['0,0 30,0 54,40 78,0 108,0 108,100 80,100 80,46 54,84 28,46 28,100 0,100'],
    N: ['0,0 30,0 60,48 60,0 88,0 88,100 60,100 28,50 28,100 0,100'],
    O: ['22,0 68,0 90,24 90,76 68,100 22,100 0,76 0,24', '36,28 54,28 62,38 62,62 54,72 36,72 28,62 28,38'],
    R: [
      '0,0 60,0 84,20 84,46 66,62 88,100 56,100 40,68 29,68 29,100 0,100',
      '29,25 48,25 55,32 55,40 48,46 29,46',
    ],
    S: [
      '18,0 80,0 80,28 34,28 30,34 34,39 66,39 84,56 84,80 64,100 2,100 2,72 50,72 54,67 50,62 20,62 0,46 0,18',
    ],
    T: ['0,0 84,0 84,28 57,28 57,100 27,100 27,28 0,28'],
    U: ['0,0 30,0 30,64 38,73 50,73 58,64 58,0 88,0 88,74 64,100 24,100 0,74'],
  };
  const INK = '#23120a',
    LIGHT = [-0.5, -0.87], // from the top left
    DEPTH = [5, 13], // which way the sides run
    BEVEL = 6;

  const area = (p) =>
    p.reduce((a, [x, y], i) => a + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);
  // Every outline goes round so that the letter itself is on the same side
  const outlines = Object.fromEntries(
    Object.entries(SHAPES).map(([ch, list]) => [
      ch,
      list.map((s, i) => {
        const p = s.split(' ').map((q) => q.split(',').map(Number));
        return area(p) > 0 === (i === 0) ? p : p.reverse();
      }),
    ]),
  );
  const width = (ch) => Math.max(...outlines[ch][0].map(([x]) => x));
  // Lightens (k above 0) or darkens a colour
  const shade = (hex, k) =>
    '#' +
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16))
      .map((v) =>
        Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const path = (p) => 'M' + p.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L') + 'Z';
  // The outward direction of the edge that starts at each point
  const normals = (p) =>
    p.map(([x, y], i) => {
      const [X, Y] = p[(i + 1) % p.length],
        l = Math.hypot(X - x, Y - y);
      return [(Y - y) / l, (x - X) / l];
    });
  const inset = (p, d) => {
    const n = normals(p);
    return p.map(([x, y], i) => {
      const a = n[(i + p.length - 1) % p.length],
        b = n[i],
        k = d / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
      return [x - (a[0] + b[0]) * k, y - (a[1] + b[1]) * k];
    });
  };

  function glyph(ch, col) {
    const list = outlines[ch],
      sides = [],
      bevels = [],
      silhouette = [path(list[0]), path(list[0].map(([x, y]) => [x + DEPTH[0], y + DEPTH[1]]))];
    for (const p of list) {
      const n = normals(p),
        q = inset(p, BEVEL);
      p.forEach(([x, y], i) => {
        const j = (i + 1) % p.length,
          [X, Y] = p[j],
          [a, b] = n[i],
          side = path([
            [x, y],
            [X, Y],
            [X + DEPTH[0], Y + DEPTH[1]],
            [x + DEPTH[0], y + DEPTH[1]],
          ]),
          lit = a * LIGHT[0] + b * LIGHT[1];
        if (a * DEPTH[0] + b * DEPTH[1] > 0) {
          sides.push([y + Y, `<path d="${side}" fill="${shade(col, -0.42 + lit * -0.12 - a * 0.1)}"/>`]);
          if (p === list[0]) silhouette.push(side);
        }
        bevels.push(
          `<path d="${path([[x, y], [X, Y], q[j], q[i]])}" fill="${shade(col, lit > 0 ? lit * 0.5 : lit * 0.24)}"/>`,
        );
      });
    }
    sides.sort((a, b) => a[0] - b[0]);
    const face = list.map((p) => path(inset(p, BEVEL))).join('');
    return (
      `<path d="${silhouette.join('')}" fill="${INK}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>` +
      sides.map((s) => s[1]).join('') +
      `<path d="${face}" fill="${col}" stroke="${col}" stroke-width=".6" fill-rule="evenodd"/>` +
      bevels.join('')
    );
  }

  // Draws letters, each { ch, x, y, s: size, r: turn in degrees, col }, cropped to fit
  function svg(list, label) {
    const box = [1e9, 1e9, -1e9, -1e9];
    const body = list.map(({ ch, x, y, s = 1, r = 0, col }) => {
      const cx = width(ch) / 2,
        a = (r * Math.PI) / 180;
      for (const [px, py] of outlines[ch][0].flatMap(([u, v]) => [
        [u, v],
        [u + DEPTH[0], v + DEPTH[1]],
      ])) {
        const X = x + ((px - cx) * Math.cos(a) - (py - 50) * Math.sin(a)) * s,
          Y = y + ((px - cx) * Math.sin(a) + (py - 50) * Math.cos(a)) * s;
        box[0] = Math.min(box[0], X);
        box[1] = Math.min(box[1], Y);
        box[2] = Math.max(box[2], X);
        box[3] = Math.max(box[3], Y);
      }
      return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(${-cx} -50)"><g class="letter">${glyph(ch, col)}</g></g>`;
    });
    const m = 12,
      [l, t, w, h] = [box[0] - m, box[1] - m, box[2] - box[0] + m * 2, box[3] - box[1] + m * 2].map(
        Math.round,
      );
    return `<svg class="letters" viewBox="${l} ${t} ${w} ${h}" style="aspect-ratio:${w}/${h}" role="img" aria-label="${label}">${body.join('')}</svg>`;
  }
  // Lays out one line of text. wobble gives each letter its own [turn, lift]
  function line(text, { x = 0, y = 0, s = 1, gap = 12, space = 44, cols, wobble = [[0, 0]] }) {
    const out = [];
    [...text].forEach((ch, i) => {
      if (ch === ' ') return (x += space * s);
      const [r, dy] = wobble[i % wobble.length];
      out.push({ ch, x: x + (width(ch) * s) / 2, y: y + dy * s, s, r, col: cols[i % cols.length] });
      x += (width(ch) + gap) * s;
    });
    return out;
  }

  const COL = {
    honey: '#ffc021',
    red: '#ef5236',
    sky: '#62c4dd',
    pink: '#f2719f',
    cream: '#fff0c4',
    leaf: '#7ecb55',
  };
  return {
    // D squared Studios: a big D, a small 2 and a jangled row of blocks underneath
    studio: () =>
      svg(
        [
          { ch: 'D', x: 236, y: 112, s: 2.1, r: -9, col: COL.honey },
          { ch: '2', x: 378, y: 48, s: 0.98, r: 14, col: COL.red },
          ...line('STUDIOS', {
            y: 306,
            s: 0.86,
            gap: 11,
            cols: [COL.sky, COL.cream, COL.pink, COL.honey, COL.red, COL.leaf, COL.sky],
            wobble: [
              [-11, 6],
              [8, -9],
              [-6, 8],
              [11, -4],
              [-9, 7],
              [7, -8],
              [13, 5],
            ],
          }),
        ],
        'D Squared Studios',
      ),
    title: () =>
      svg(
        [
          ...line('ONE MORE', {
            y: 44,
            s: 0.74,
            gap: 10,
            cols: [COL.cream],
            wobble: [
              [-7, 3],
              [5, -5],
              [-4, 4],
              [0, 0],
              [6, -3],
              [-6, 5],
              [5, -4],
              [-5, 4],
            ],
          }),
          ...line('BEE', {
            x: 6,
            y: 176,
            s: 1.62,
            gap: 8,
            cols: [COL.honey],
            wobble: [
              [-7, 2],
              [4, -3],
              [-4, 2],
            ],
          }),
        ],
        'One More Bee',
      ),
  };
})();
