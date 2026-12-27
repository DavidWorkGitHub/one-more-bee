// The lighting: a sun or a moon in the top left corner, shadows that fall away from it, hills behind the trees, and
// a glow around bright things in a fight. Settings can switch it off, and then none of this file is used.
//
// Nearly all of it is drawn only once: on the map, on the creatures' pictures (see relight() in recipes.js) and on one
// sheet with the dark corners that lies over everything. So a frame costs hardly more than it did without it.

const daylight = (() => {
  const { rgb, mix, tri } = SCENERY,
    css = (c, a = 1) => `rgba(${c.map((v) => v | 0)},${a})`,
    box = (w, h = w) => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      return c;
    },
    hash = (i, k = 0) => {
      const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
  // The air of each area: sky, hills from far to near, mist, how dark the shade is, and the leaves in front
  const AIR = {
    1: {
      sky: ['#6cc3ea', '#fff0c4'],
      hills: ['#a6cfd6', '#7fbf96', '#4f9f5e'],
      mist: '#fff6d6',
      sun: '#ffee96',
      shade: '#9490c4',
      leaf: ['#1c4a34', '#0f2f2c'],
    },
    4: {
      sky: ['#64bcea', '#fff2be'],
      hills: ['#c8d6bc', '#b4bf74', '#8fa24a'],
      mist: '#fff4c4',
      sun: '#fff09a',
      shade: '#a596b4',
      leaf: ['#3c4a1c', '#232c14'],
    },
    6: {
      sky: ['#7aa8d8', '#ffdcae'],
      hills: ['#b8a4b4', '#a8806a', '#8a5a3a'],
      mist: '#ffe6bc',
      sun: '#ffdc8c',
      shade: '#94809c',
      leaf: ['#5a2418', '#2f1018'],
    },
    9: {
      sky: ['#141a4a', '#3a3f86'],
      hills: ['#4a5296', '#2e3a74', '#20305c'],
      mist: '#465aa0',
      sun: '#96beff',
      shade: '#6a6aac',
      leaf: ['#0f2c48', '#081a34'],
      night: true,
    },
    11: {
      sky: ['#8cc4ea', '#fdf0e2'],
      hills: ['#d4e4f2', '#b4cee4', '#94b6d4'],
      mist: '#ffffff',
      sun: '#fff4d8',
      shade: '#9ca4d8',
      leaf: ['#5c86ac', '#34587e'],
    },
  };
  const air = () => AIR[biome().from];

  // ==== Shadows ====
  // A soft dark copy of a picture, small enough that stretching it blurs the edge
  const shades = new WeakMap();
  function shade(img) {
    if (!shades.has(img)) {
      const c = box(44),
        q = c.getContext('2d');
      q.drawImage(img, 2, 2, 40, 40);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = '#06142c';
      q.fillRect(0, 0, 44, 44);
      shades.set(img, c);
    }
    return shades.get(img);
  }
  // Lies on the ground from x, y, and away from the light. ground is how far down the picture its feet are
  function cast(c, img, x, y, size, ground, dark, flip) {
    c.save();
    c.translate(x, y);
    c.transform(1, 0, -0.62, -0.36, 0, 0);
    if (flip) c.scale(-1, 1);
    c.globalAlpha *= dark;
    c.drawImage(shade(img), -size * 0.55, -size * (ground + 0.05), size * 1.1, size * 1.1);
    c.restore();
  }

  // ==== Pictures ====
  // The lit version of a picture, made the first time it is needed
  const lit = new WeakMap();
  function of(img) {
    if (!on()) return img;
    if (!lit.has(img)) lit.set(img, relight(img));
    return lit.get(img);
  }

  // ==== The map ====
  function put(c, name, x, y, unit, opt = {}) {
    const { view, night, flip, shadow } = opt,
      bush = /bush/.test(name),
      grass = /tuft|wheat/.test(name);
    // the trees along the far edge stand a little further back, so there is something to see behind them
    if (y < 90 && (bush || /tree|pine/.test(name))) {
      y += 9;
      unit *= bush ? 0.9 : 0.78;
    }
    const { img, zoom, ground } = SCENERY.get(name, view, night),
      size = unit / zoom;
    if (shadow !== 0) {
      SCENERY.blob(c, x + unit * 0.1, y + unit * 0.05, unit * 0.62, unit * 0.24, 'rgba(6,22,40,.34)');
      cast(c, img, x, y, size, ground, grass ? 0.2 : 0.36, flip);
    }
    c.save();
    c.translate(x, y);
    if (flip) c.scale(-1, 1);
    c.drawImage(of(img), -size / 2, -size * ground, size, size);
    c.restore();
  }
  function frond(c, x, y, turn, l, w, a, b) {
    const dim = (h) =>
      '#' +
      mix(rgb(h), [14, 20, 54], y > WH - 30 ? 0.42 : 0.25)
        .map((v) => Math.round(v).toString(16).padStart(2, '0'))
        .join('');
    SCENERY.frond(c, x, y, turn, l * 1.1, w * 1.1, dim(a), dim(b));
  }
  const mesh = (c, x, y, w, h, cell, colour, bump, ...rest) =>
    SCENERY.mesh(c, x, y, w, h, cell, colour, bump * 1.55, ...rest);
  const tools = { ...SCENERY, put, frond, mesh };
  // Sun and shade on the bare ground, and everything that is further away than the trees
  function ground(c) {
    const { sky, hills, mist, sun, shade: dark, night } = air(),
      all = [-20, -20, WW + 40, WH + 40],
      haze = rgb(mist);
    let q = c.createLinearGradient(0, 0, WW * 0.9, WH);
    q.addColorStop(0, '#ffffff');
    q.addColorStop(0.5, night ? '#d2d4f4' : '#efecf2');
    q.addColorStop(1, dark);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = q;
    c.fillRect(...all);
    c.globalCompositeOperation = 'soft-light';
    q = c.createRadialGradient(WW * 0.36, WH * 0.42, 0, WW * 0.36, WH * 0.42, Math.max(WW, WH) * 0.46);
    q.addColorStop(0, css(rgb(sun), night ? 0.5 : 0.85));
    q.addColorStop(1, css(rgb(sun), 0));
    c.fillStyle = q;
    c.fillRect(...all);
    c.globalCompositeOperation = 'source-over';
    // the shadows of clouds
    if (!night)
      for (const [u, v, r] of [
        [0.8, 0.32, 0.16],
        [0.2, 0.86, 0.15],
        [0.56, 0.78, 0.1],
      ]) {
        c.save();
        c.translate(WW * u, WH * v);
        c.scale(1.5, 0.6);
        q = c.createRadialGradient(0, 0, 0, 0, 0, 130 + 500 * (r - 0.1));
        q.addColorStop(0, 'rgba(20,34,84,.24)');
        q.addColorStop(0.6, 'rgba(20,34,84,.16)');
        q.addColorStop(1, 'rgba(20,34,84,0)');
        c.fillStyle = q;
        c.fillRect(-300, -300, 600, 600);
        c.restore();
      }
    // the sky, and hills one behind the other with mist in between
    const END = 74;
    q = c.createLinearGradient(0, -20, 0, END);
    q.addColorStop(0, sky[0]);
    q.addColorStop(1, sky[1]);
    c.fillStyle = q;
    c.fillRect(-20, -20, WW + 40, END + 20);
    q = c.createRadialGradient(WW * 0.2, 18, 0, WW * 0.2, 18, WW * 0.3);
    q.addColorStop(0, night ? 'rgba(190,215,255,.7)' : 'rgba(255,250,214,1)');
    q.addColorStop(1, 'rgba(255,240,190,0)');
    c.fillStyle = q;
    c.fillRect(-20, -20, WW + 40, END + 20);
    hills.forEach((col, k) => {
      const n = Math.max(4, Math.round((WW / 800) * (9 + k * 3))),
        step = WW / n,
        base = rgb(col),
        top = (i) => [8, 28, 44][k] + hash(i, k) * [26, 20, 14][k];
      for (let i = -1; i <= n; i++) {
        const x = i * step,
          a = [x, top(i)],
          b = [x + step, top(i + 1)],
          m = [x + step / 2, (a[1] + b[1]) / 2 + 16],
          l = [x, END],
          r = [x + step, END];
        for (const [t, bright] of [
          [[a, b, m], 1.12],
          [[a, m, l], 1],
          [[m, l, r], 0.95],
          [[b, m, r], 0.84],
        ])
          tri(
            c,
            t,
            base.map((v) => v * bright),
          );
      }
      q = c.createLinearGradient(0, 24 + k * 10, 0, END);
      q.addColorStop(0, css(haze, 0));
      q.addColorStop(1, css(haze, [0.6, 0.45, 0.2][k]));
      c.fillStyle = q;
      c.fillRect(-20, 20, WW + 40, END - 20);
    });
    // hazy air over the far half of the field
    q = c.createLinearGradient(0, 60, 0, WH * 0.5);
    q.addColorStop(0, css(haze, night ? 0.3 : 0.4));
    q.addColorStop(1, css(haze, 0));
    c.fillStyle = q;
    c.fillRect(-20, 60, WW + 40, WH * 0.5);
  }

  // ==== Over everything ====
  // Dark corners, slanting sunlight and blurred leaves right in front, all on one small sheet
  const sheets = new Map();
  function cover(fight) {
    const name = [biome().from, WW.toFixed(), WH.toFixed(), fight].join();
    if (!sheets.has(name)) {
      if (sheets.size > 3) sheets.clear();
      const { night, leaf: green } = air(),
        s = Math.min(1, 460 / Math.max(WW, WH)),
        c = box(WW * s, WH * s),
        q = c.getContext('2d');
      q.scale(s, s);
      for (const [a, wide, o] of night
        ? [
            [0.1, 0.1, 0.06],
            [0.3, 0.06, 0.05],
          ]
        : [
            [0.02, 0.1, 0.13],
            [0.2, 0.06, 0.1],
            [0.33, 0.14, 0.11],
          ]) {
        const f = q.createLinearGradient(0, 0, 0, WH * 0.95);
        f.addColorStop(0, night ? `rgba(150,190,255,${o})` : `rgba(255,236,170,${o})`);
        f.addColorStop(1, 'rgba(255,236,170,0)');
        q.fillStyle = f;
        q.beginPath();
        q.moveTo(WW * a, 0);
        q.lineTo(WW * (a + wide), 0);
        q.lineTo(WW * (a + wide * 2.4 + 0.34), WH);
        q.lineTo(WW * (a + 0.3), WH);
        q.fill();
      }
      // leaves, drawn tiny and then stretched, so they are out of focus
      const tiny = box(WW / 15, WH / 15),
        p = tiny.getContext('2d');
      p.scale(1 / 15, 1 / 15);
      const big = Math.min(1, WW / 700);
      for (const [u, v, turn, l] of [
        [0, 1, -0.9, 116],
        [0, 1, -0.35, 100],
        [0.02, 1.03, -1.5, 92],
        [1, 1, -2.2, 116],
        [1, 1, -2.8, 92],
        [0.98, 1.03, -1.65, 92],
      ])
        SCENERY.frond(p, WW * u, WH * v + 12, turn, l * big, l * big * 0.17, ...green);
      q.globalAlpha = 0.85;
      q.imageSmoothingQuality = 'high';
      q.drawImage(tiny, 0, 0, WW, WH);
      q.globalAlpha = 1;
      const far = Math.hypot(WW, WH) / 2,
        f = q.createRadialGradient(WW * 0.48, WH * 0.48, far * 0.5, WW * 0.5, WH * 0.5, far * 1.12),
        o = fight ? 0.5 : 0.3;
      f.addColorStop(0, 'rgba(12,8,50,0)');
      f.addColorStop(1, `rgba(12,8,50,${o})`);
      q.fillStyle = f;
      q.fillRect(0, 0, WW, WH);
      const low = q.createLinearGradient(WW * 0.4, WH * 0.4, WW, WH);
      low.addColorStop(0, 'rgba(24,18,80,0)');
      low.addColorStop(1, 'rgba(24,18,80,.16)');
      q.fillStyle = low;
      q.fillRect(0, 0, WW, WH);
      sheets.set(name, c);
    }
    return sheets.get(name);
  }
  // Bright things glow. The frame is copied to a very small sheet, multiplied by itself so only the bright parts are
  // left, and laid over the top again
  let small = null,
    tiny = null;
  function bloom() {
    small ??= box(4);
    tiny ??= box(4);
    const w = Math.round(WW / 5),
      h = Math.round(WH / 5);
    if (small.width !== w || small.height !== h) {
      small.width = w;
      small.height = h;
      tiny.width = Math.round(w / 3);
      tiny.height = Math.round(h / 3);
    }
    const a = small.getContext('2d'),
      b = tiny.getContext('2d');
    a.globalCompositeOperation = 'copy';
    a.drawImage(cv, 0, 0, w, h);
    a.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 2; i++) a.drawImage(small, 0, 0);
    b.globalCompositeOperation = 'copy';
    b.drawImage(small, 0, 0, tiny.width, tiny.height);
    a.globalCompositeOperation = 'lighter';
    a.drawImage(tiny, 0, 0, w, h);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = air().night ? 0.2 : 0.14;
    g.drawImage(small, 0, 0, WW, WH);
    g.restore();
  }

  const on = () => M.glow !== false;
  return {
    get on() {
      return on();
    },
    get tools() {
      return on() ? tools : SCENERY;
    },
    air,
    AIR,
    of,
    cast,
    ground,
    // Before the flowers and the creatures: what they cast on the ground
    under(b) {
      if (!on()) return;
      g.fillStyle = 'rgba(6,20,46,.32)';
      g.beginPath();
      const oval = (x, y, a, d) => {
        g.moveTo(x + a, y);
        g.ellipse(x, y, a, d, 0, 0, TAU);
      };
      for (const f of G.fl) {
        const z = 70 * (0.62 + (0.38 * f.a) / f.max) * Math.min(1, f.age * 3.5 + 0.15);
        oval(f.x + 12, f.y + 13, z * 0.42, z * 0.3);
      }
      for (const w of G.ws) if (!(w.born > 0) && !w.gone) oval(w.x + 20, w.y + 38, 26, 10);
      g.fill();
      if (!picture.light) {
        // one shape for all of them, or a thick swarm would be a black hole
        g.fillStyle = 'rgba(6,20,46,.2)';
        g.beginPath();
        for (const e of G.bs) oval(e.x + 16, e.y + 36, 11, 5.5);
        g.fill();
      }
      if (
        !b ||
        b.kind === 'keeper' ||
        b.gone !== undefined ||
        !b.look ||
        (b.up || 0) > 0.2 ||
        b.st === 'leap'
      )
        return;
      const [img, wide] = pictureOf(b, b.look, performance.now()),
        [, view] = SHOT[b.kind],
        size = BOSSES[b.kind].size * (b.mini ? 0.84 : 1) * (1 + (b.look.grown || 0)),
        foot = (0.75 + (view.up || 0) || 0.8) * 0.95 * view.zoom * size,
        flies = FLYING.includes(b.kind),
        s = size * wide;
      g.globalAlpha = b.show ?? 1;
      cast(
        g,
        img,
        b.x + (flies ? 26 : 0),
        b.y + (flies ? 34 : -20 + foot),
        s,
        flies ? 0.7 : 0.5 + foot / s,
        flies ? 0.36 : 0.56,
        b.look.face < 0,
      );
      g.globalAlpha = 1;
    },
    over() {
      if (!on()) return;
      if (G.boss && picture.glow > 1) bloom();
      g.drawImage(cover(!!G.boss), 0, 0, WW, WH);
    },
    // After the switch in Settings, or a new size
    renew() {
      maps.clear();
      acting.again();
      if (cv.width) paint();
    },
  };
})();
