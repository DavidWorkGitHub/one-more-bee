// The main menu: a small village. Every building is a button, and the row at the bottom has the rest. The buildings
// come from places.js and the plants from scenery.js. home() in ui.js puts the buttons on the page and says what they do.
//
//   PLAN       where everything stands, once for tall screens and once for wide ones
//   menu()     the buttons, as text
//   arrange()  puts them where the buildings are
//   paint()    draws everything that never moves
//   draw()     draws what does: the buildings, the queen, the bees and whoever walks past

const village = (() => {
  const T = Math.PI * 2,
    winter = CHRISTMAS > 0,
    // left to right and top to bottom as parts of the screen, and how tall. Things stand on that spot
    PLAN = {
      tall: {
        keith: [0.17, 0.4, 92],
        boss: [0.82, 0.4, 82],
        hive: [0.5, 0.525, 178],
        shop: [0.21, 0.645, 128],
        books: [0.78, 0.645, 122],
        dares: [0.82, 0.785, 88],
        tree: [0.14, 0.77, 104],
      },
      wide: {
        keith: [0.09, 0.535, 128],
        boss: [0.91, 0.535, 116],
        hive: [0.5, 0.66, 242],
        shop: [0.248, 0.68, 172],
        books: [0.752, 0.68, 164],
        dares: [0.895, 0.78, 118],
        tree: [0.1, 0.77, 146],
      },
    },
    BUTTON = {
      keith: 'b_keith',
      boss: 'b_rush',
      shop: 'b_shop',
      books: 'b_books',
      dares: 'b_ch',
      tree: 'b_gift',
    };
  let spots = [],
    hits = {}, // when something was last tapped
    bees = [],
    bits = [],
    grown = [], // flowers the player has planted
    snowy = winter, // there is no snow in a nightmare
    dark = false,
    stares = [], // where something looks out of the trees
    walker = null,
    pokes = 0,
    planted = 0,
    splashes = 0,
    quiet = 0, // for how many seconds nobody has touched anything
    last = 0,
    hush = 0;
  const tall = () => H > W * 1.05,
    small = () => Math.min(W, H),
    pic = (name) => (dark ? night.dim(bakery.get('place', name)[0]) : bakery.get('place', titled(name))[0]),
    // everything is measured in this, so it fits any screen
    unit = () => Math.min(W * (tall() ? 1.7 : 1), H * 1.5),
    // the red moon: where it is, and how big
    moon = () => {
      const r = unit() * (tall() ? 0.066 : 0.077);
      return tall() ? [Math.min(W * 0.815, W - r * 0.9), H * 0.172, r] : [W * 0.735, H * 0.2, r];
    };
  // Is it day or night? Asked again every time the village is painted or its buttons are made
  function clock() {
    dark = night.is();
    snowy = winter && !dark;
    LAND = dark ? LANDS.dark : winter ? LANDS.snow : LANDS.green;
  }

  // ==== Where things are ====
  const picOf = (id) =>
    ({
      keith: neighbour.here() ? 'cottage.home' : 'cottage.empty',
      boss: rush.open() ? 'cave.open' : 'cave.shut',
      hive: 'hive',
      shop: 'stall',
      books: 'books',
      dares: 'target',
      tree: 'xmas',
    })[id];
  function look() {
    const P = tall(),
      s = P ? Math.min(W / 390, H / 700) : Math.min(H / 640, W / 1060);
    spots = Object.entries(PLAN[P ? 'tall' : 'wide'])
      .filter(([id]) => id !== 'tree' || snowy)
      .map(([id, [x, y, h]]) => {
        const name = picOf(id),
          { width, height } = pic(name);
        return { id, name, x: x * W, y: y * H, h: h * s, w: (h * s * width) / height };
      })
      .sort((a, b) => a.y - b.y);
  }
  const at = (id) => spots.find((s) => s.id === id);
  // Play and its name, for the tutorial to point at
  function play() {
    const b = $(M.run ? 'b_c' : 'b_n').getBoundingClientRect(),
      n = $('ov').querySelector('.play .name').getBoundingClientRect(),
      x = Math.min(b.left, n.left) - 6;
    return { x, y: b.top - 6, w: Math.max(b.right, n.right) + 6 - x, h: n.bottom - b.top + 12, r: 22 };
  }
  // Where the queen sits, and how big she is
  const seat = () => (tall() ? [W * 0.445, H * 0.66, H * 0.088] : [W * 0.44, H * 0.79, H * 0.15]);
  // The road for whoever walks past
  const road = () => [H * (tall() ? 0.82 : 0.8), H * (tall() ? 0.078 : 0.13)];

  // ==== The buttons ====
  const dot = (n, what) => (n ? `<i class="dot">${n}<span class="sr"> ${what}</span></i>` : ''),
    badge = (name) => `<img src="${bakery.get('badge', name)}" alt="">`;
  const round = (id, img, name, more = '', kind = '') =>
    `<button class="round ${kind}" id="${id}"><span class="hex"></span>${img}${more}<span class="${kind === 'little' ? 'sr' : 'name'}">${name}</span></button>`;
  const place = (id, name, more = '') =>
    `<button class="spot" id="${id}"><span class="plank">${name}</span>${more}</button>`;
  function menu() {
    clock();
    const run = M.run,
      red = run ? run.night : dark,
      medals = dot(waiting().length, 'to collect'),
      won = `<small class="sofar">${M.wins}/${rush.WINS}<span class="sr"> runs won</span></small>`,
      newRush = !M.rush.laps.length && !M.rush.ends;
    return `<nav class="village" aria-label="Main menu"><h1 class="logo">${logo}${ic('bee')}</h1>
 <p id="tapm" ${ac && ac.state === 'running' ? 'hidden' : ''}>Tap anywhere for music</p>
 <button class="chip" id="b_me">${ic('face_' + M.queen)}<span><b>${CAST[M.queen].name}</b><small>${dark ? `Longest night: ${M.night.best || '-'}` : `Wins: ${M.wins}`}</small></span></button>
 <div class="chip purse"><span>${ic('comb')}${fmt(M.combs)}<span class="sr"> honeycombs</span></span><span>${badge('jelly')}${fmt(M.jelly)}<span class="sr"> royal jelly</span></span></div>
 ${friends.invite ? '<button class="plank fresh invite" id="b_invite">Add your friend</button>' : ''}
 ${neighbour.here() ? place('b_keith', 'Keith', dot(neighbour.wants() ? 1 : 0, 'favour')) : place('b_empty', 'Empty house')}
 ${place('b_rush', `Boss Rush${rush.open() ? '' : won}`, rush.open() && newRush ? dot('!', 'new') : '')}
 ${place('b_shop', 'Shop', dot(readyCount(), 'crates to open'))}${place('b_books', 'Collection')}${place('b_ch', 'Challenges')}
 ${giftWaiting() && !dark ? place('b_gift', 'Open me!') : ''}
 ${night.open() ? place('b_moon', dark ? 'Wake up' : 'Nightmare', M.night.seen ? '' : dot('!', 'new')) : ''}
 <div class="hive" aria-hidden="true"></div>
 ${run ? round('b_c', badge('play'), 'Continue', `<b class="day">${red ? 'Night' : 'Day'} ${run.day}</b>`, red ? 'play red' : 'play') : round('b_n', badge('play'), dark ? 'Nightmare' : 'Play', '', dark ? 'play red' : 'play')}
 ${run ? `<button class="plank fresh" id="b_n">New run</button>` : ''}
 ${round('b_queens', ic('face_' + M.queen), 'Queens')}${round('b_up', badge('jelly'), 'Upgrades')}${round('b_ach', badge('trophies'), 'Trophies', medals)}
 ${friends.ready() ? round('b_pals', ic('pals'), 'Friends', dot(friends.news(), 'new')) + round('b_set', badge('cog'), 'Settings', '', 'little') : round('b_set', badge('cog'), 'Settings')}
 <p class="bubble" role="status" hidden></p></nav>`;
  }
  // When something new arrives while the menu is open
  function news() {
    const b = mode === 'home' && $('b_pals');
    if (!b) return;
    b.querySelector('.dot')?.remove();
    b.insertAdjacentHTML('beforeend', dot(friends.news(), 'new'));
  }
  // Achievements that are won right here
  function won(k) {
    if (achieved(k)) return;
    earn(k);
    checkEarned();
    const b = $('b_ach');
    b?.querySelector('.dot')?.remove();
    b?.insertAdjacentHTML('beforeend', dot(waiting().length, 'to collect'));
  }
  const put = (el, x, y, w, h) =>
    el &&
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w && w + 'px', height: h && h + 'px' });
  function arrange() {
    const nav = $('ov').querySelector('.village');
    if (!nav) return;
    look();
    const P = tall(),
      f = Math.max(13, Math.min(19, Math.min(W * (P ? 1.7 : 1), H * 1.6) / 48)),
      logoW = P ? Math.min(W * 0.5, H * 0.27) : Math.min(W * 0.2, H * 0.3);
    nav.style.setProperty('--f', f + 'px');
    put(nav.querySelector('.logo'), W / 2 - logoW / 2, P ? 62 : 8, logoW);
    put($('tapm'), 0, (P ? 62 : 8) + logoW * 0.62, W);
    for (const s of spots) {
      const b =
        $(BUTTON[s.id]) ||
        (s.id === 'keith' && $('b_empty')) ||
        (s.id === 'hive' && nav.querySelector('.hive'));
      if (!b) continue;
      const w = Math.max(48, s.w);
      put(b, s.x - w / 2, s.y - s.h, w, s.h);
      b.classList.toggle('low', s.y > H * 0.7);
    }
    // the row at the bottom, with Play in the middle
    const row = ['b_queens', 'b_up', M.run ? 'b_c' : 'b_n', 'b_ach', $('b_pals') ? 'b_pals' : 'b_set'],
      big = P ? Math.min(132, W * 0.25, H * 0.15) : Math.min(132, H * 0.2),
      gap = P ? Math.min(24, W * 0.02) : 26,
      side = Math.min(big * 0.7, (W - 20 - big - gap * 4) / 4),
      tag = Math.max(10, Math.min(f * 0.86, (side + gap) * 0.172)),
      low = Math.max(8, tag * 2.75 - big * 0.12 + 6);
    let x = W / 2 - (big + side * 4 + gap * 4) / 2;
    nav.style.setProperty('--tag', tag + 'px');
    row.forEach((id, i) => {
      const s = i === 2 ? big : side;
      put($(id), x, H - big * 1.08 - low + (big - s) * 0.9, s, s * 1.08);
      x += s + gap;
    });
    if ($('b_pals')) put($('b_set'), 12, P ? 62 : 64, 46, 50);
    if ($('b_moon')) {
      const [x, y, r] = moon();
      put($('b_moon'), x - r, y - r, r * 2, r * 2);
    }
    // the sign for a new run stands above Play, or beside it where there is no room for that
    if (M.run) {
      const b = $('b_n'),
        top = H - big * 1.08 - low;
      if (P) put(b, W / 2, top - f * 1.1);
      else put(b, W / 2 + big * 0.5 + 6, top + (big - side) * 0.9 - b.offsetHeight * 0.45 - 4);
      // it gets longer when it asks if you are sure, and then it mustn't cover Play
      b.classList.toggle('beside', !P);
    }
    // somebody came in through a friend's link and hasn't added them yet
    if ($('b_invite')) {
      const b = $('b_invite'),
        r = $('b_pals').getBoundingClientRect();
      if (P) put(b, r.x + r.width / 2, r.y - f * 0.4);
      else put(b, W - 10 - b.offsetWidth / 2, 78);
    }
    // no sign may hang over the edge
    for (const p of nav.querySelectorAll('.plank')) {
      p.style.marginLeft = '';
      const b = p.getBoundingClientRect(),
        off = Math.max(0, 5 - b.left) - Math.max(0, b.right - W + 5);
      if (off) p.style.marginLeft = off + 'px';
    }
  }

  // ==== What never moves ====
  const LANDS = {
    dark: {
      sky: ['#12061f', '#3a0d33', '#7a1a35', '#c23a2c'],
      far: ['#3a1238', '#22092a'],
      mid: ['#2a1238', '#180a28'],
      ground: ['#312659', '#241a48', '#150e33'],
      path: ['#120c26', '#3d3258'],
      stone: '#463a63',
      beds: ['poppy', 'poppy', 'poppy', 'poppy', 'poppy', 'poppy'],
      stem: '#1f3a2c',
    },
    snow: {
      sky: ['#4f9fcb', '#93cbe2', '#d6ebf2', '#ffe6cf'],
      far: ['#d3e8f3', '#a9cde2'],
      mid: ['#e2f0f8', '#b4d3e6'],
      ground: ['#fbfdff', '#e3eff7', '#c9dfed'],
      path: ['#c3ab8c', '#eadcc0'],
      stone: '#f1e6cd',
      beds: ['poppy', 'daisy', 'mallow', 'poppy', 'mallow', 'daisy'],
      stem: '#3d7d4a',
    },
    green: {
      sky: ['#3fb4cc', '#7fd6d2', '#c9efd0', '#fff0b4'],
      far: ['#b6e6cf', '#8fd2b4'],
      mid: ['#8fd6a0', '#66bd84'],
      ground: ['#a4e06a', '#6cc050', '#4ba648'],
      path: ['#c9b06c', '#e8d59a'],
      stone: '#eedca6',
      beds: ['poppy', 'daisy', 'cosmos', 'aster', 'cosmos', 'daisy'],
      stem: '#3f8f3a',
    },
  };
  let LAND = LANDS.green;
  // Whatever is drawn again and again gets a copy in exactly the right size, which is a lot quicker to draw
  let copies = {};
  const copy = (name, w, h) =>
    (copies[name] ??= (() => {
      const c = document.createElement('canvas');
      c.width = Math.round(w * D);
      c.height = Math.round(h * D);
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(pic(name), 0, 0, c.width, c.height);
      return c;
    })());
  // Stands a picture on its feet at x, y. With squash it is wider and lower for a moment
  function stand(c, name, x, y, h, { flip, squash = 0, shade = 0.2, after } = {}) {
    const m = pic(name),
      w = (h * m.width) / m.height;
    if (shade) shadow(c, x, y - h * 0.02, w * 0.46, Math.min(w, h) * 0.1, shade);
    c.save();
    c.translate(x, y);
    c.scale((flip ? -1 : 1) * (1 + squash * 0.13), 1 - squash * 0.15);
    c.drawImage(c === g ? copy(name, w, h) : m, -w / 2, -h, w, h);
    after?.(w, h);
    c.restore();
  }
  function shadow(c, x, y, w, h, a) {
    c.fillStyle = snowy ? `rgba(40,70,110,${a})` : `rgba(6,30,30,${a})`;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, T);
    c.fill();
  }
  function flower(c, k, x, y, h) {
    const s = h * 0.72;
    c.strokeStyle = LAND.stem;
    c.lineWidth = Math.max(2, h * 0.06);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + h * 0.08, y - h * 0.4, x, y - h * 0.66);
    c.stroke();
    c.drawImage(dark ? night.dim(FS[k]) : FS[k], x - s / 2, y - h * 0.7 - s / 2, s, s);
  }
  // How high the honey stands at the bottom of the screen
  const shore = () => H * (tall() ? 0.865 : 0.835);
  function paint(c) {
    clock();
    look();
    const P = tall(),
      { mesh, ramp, hill, sun, rgb } = SCENERY,
      u = unit(),
      gy = H * (P ? 0.31 : 0.42), // where the meadow starts
      land = (y, a, p, cols, step, deep = 0.2) =>
        hill(c, W, H, { y, a, p, cols, step, deep: H * deep, cell: Math.max(34, small() / 12), bump: 0.05 });
    mesh(c, -10, -10, W + 20, gy * 1.25, u / 13, (_, y) => ramp(LAND.sky, y / gy), 0.03, 3);
    if (!dark) {
      // on a tall screen the sun moves over when there is a moon as well
      const sx = W * (P ? (night.open() ? 0.17 : 0.72) : 0.33),
        sy = gy * (P ? (night.open() ? 0.76 : 0.66) : 0.5);
      c.drawImage(glow, sx - u * 0.2, sy - u * 0.2, u * 0.4, u * 0.4);
      sun(c, sx, sy, u * 0.062, [
        [1, '#ffe27a', '#ffd65a'],
        [0.74, '#fff2b0', '#ffeb94'],
      ]);
    }
    if (night.open()) {
      const [x, y, r] = moon();
      if (dark) {
        night.shine(c, x, y, r * 5, night.BLOOD, 0.45);
        night.shine(c, x, y, r * 2.3, night.BLOOD, 0.6);
      } else c.globalAlpha = 0.82; // in daylight it is only a pale one
      night.moon(c, x, y, r * (dark ? 1 : 0.8));
      c.globalAlpha = 1;
    }
    land(gy * 0.84, gy * 0.13, 3.7, LAND.far, 9);
    let f = land(gy * 0.94, gy * 0.05, 0.6, LAND.mid, 11);
    // two even rows of pines, and the bigger trees in front of them
    const n = Math.round(W / (u * 0.034));
    for (const r of [0, 1])
      for (let i = 0; i <= n; i++) {
        const x = ((i + r * 0.5) / n) * W;
        stand(
          c,
          r ? 'pine.green' : 'pine.deep',
          x,
          f(x) + u * (0.008 + r * 0.012),
          u * (0.05 + 0.008 * ((i * 2 + r) % 3)),
          { shade: 0 },
        );
      }
    f = land(gy * 1.03, gy * 0.03, 2.5, LAND.ground, 12, 0.62);
    [
      [0, 0.2, 'tree.deep'],
      [0.1, 0.15, 'tree.lime'],
      [0.22, 0.14, 'tree.pink'],
      [0.36, 0.11, 'tree.green'],
      [0.64, 0.11, 'tree.lime'],
      [0.78, 0.14, 'tree.pink'],
      [0.9, 0.16, 'tree.green'],
      [1, 0.21, 'tree.deep'],
    ].forEach(([x, h, name], i) => {
      const size = u * h * (P ? 0.72 : 1),
        y = f(x * W) + u * 0.02;
      stand(c, dark ? 'tree.deep' : name, x * W, y, size, { flip: i % 2 });
      stares[i] = [
        Math.max(16, Math.min(W - 16, x * W + size * 0.16 * (i % 2 ? 1 : -1))),
        y - size * 0.6,
        size * 0.055,
      ];
    });

    // the paths all meet in front of the hive
    const px = W / 2,
      py = H * (P ? 0.56 : 0.69),
      lanes = ['shop', 'books', 'dares', 'boss', 'keith'].map((id) => {
        const { x, y } = at(id);
        return [
          [px, py],
          [(px + x) / 2, py + (y + 4 - py) * 0.15],
          [x, y + 4],
        ];
      });
    lanes.push([
      [px, py],
      [px + W * 0.04, H * 0.78],
      [px, H * 0.9],
    ]);
    c.lineJoin = c.lineCap = 'round';
    [0.062, 0.05].forEach((w, i) => {
      c.strokeStyle = c.fillStyle = LAND.path[i];
      c.lineWidth = u * w;
      for (const [a, b, d] of lanes) {
        c.beginPath();
        c.moveTo(...a);
        c.quadraticCurveTo(...b, ...d);
        c.stroke();
      }
      c.beginPath();
      c.ellipse(px, py, u * (w + 0.13), u * (w + 0.13) * 0.36, 0, 0, T);
      c.fill();
    });
    c.save();
    c.beginPath();
    for (let i = 0; i < 14; i++)
      c.lineTo(px + Math.cos((i / 14) * T) * u * 0.165, py + Math.sin((i / 14) * T) * u * 0.058);
    c.clip();
    mesh(c, px - u * 0.18, py - u * 0.07, u * 0.36, u * 0.14, u * 0.032, () => rgb(LAND.stone), 0.07, 5);
    c.restore();

    // a lake of honey along the bottom, with a pale edge
    const ly = shore(),
      lake = (off) => {
        c.beginPath();
        for (let i = 0; i <= 12; i++)
          c.lineTo(
            (i / 12) * (W + 8) - 4,
            ly + off + Math.sin(i * 1.1) * H * 0.012 - Math.abs(i / 6 - 1) * H * 0.045,
          );
        c.lineTo(W + 4, H + 4);
        c.lineTo(-4, H + 4);
      };
    for (const [off, col] of [
      [-H * 0.014, dark ? '#a8412f' : '#fff0bd'],
      [0, dark ? '#8f2720' : '#ffd66b'],
    ]) {
      lake(off);
      c.fillStyle = col;
      c.fill();
    }
    c.save();
    lake(H * 0.01);
    c.clip();
    const cols = dark ? ['#8a2320', '#69151c', '#400a18'] : ['#ffc94a', '#f9ad1e', '#e58d0c'],
      honey = (_, y) => ramp(cols, (y - ly) / (H * 0.18));
    mesh(c, -10, ly - H * 0.08, W + 20, H * 0.32, u / 17, honey, 0.05, 9);
    c.restore();

    // rows of grass and beds of flowers, away from the paths
    const free = (x, y) =>
      Math.hypot(x - px, (y - py) * 2.6) > u * 0.2 &&
      lanes.every(([a, b, d]) => {
        for (let t = 0; t <= 1; t += 0.1) {
          const [X, Y] = [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * d[i]);
          if (Math.hypot(X - x, (Y - y) * 2) < u * 0.045) return false;
        }
        return true;
      });
    const cell = u * 0.07;
    for (let j = 0, y = gy * 1.16; y < ly - H * 0.05; j++, y += cell * 0.62)
      for (let x = (j % 2) * cell * 0.5; x < W + cell; x += cell)
        if (free(x, y)) stand(c, snowy ? 'tuft.snow' : 'tuft.1', x, y, u * 0.017, { shade: 0 });
    (P
      ? [[0.06, 0.52], [0.95, 0.5], [0.5, 0.735], ...(snowy ? [] : [[0.05, 0.8]]), [0.95, 0.8]]
      : [
          [0.36, 0.775],
          [0.64, 0.775],
          ...(snowy ? [] : [[0.04, 0.72]]),
          [0.96, 0.74],
          [0.395, 0.52],
          [0.61, 0.52],
        ]
    ).forEach(([x, y], i) => {
      for (const [dx, dy, h] of [
        [0, 0, 1],
        [-0.034, 0.008, 0.82],
        [0.034, 0.01, 0.86],
      ])
        flower(c, LAND.beds[i], x * W + dx * u, y * H + dy * u, u * 0.056 * h);
    });
    const cot = at('keith');
    for (let i = -1; i < 3; i++)
      stand(c, 'fence', cot.x + (P ? 0.62 : 0.5) * cot.h * i - cot.h * 0.3, cot.y + u * 0.017, u * 0.036, {
        shade: 0,
      });
    for (const s of spots) shadow(c, s.x, s.y - s.h * 0.02, s.w * 0.46, Math.min(s.w, s.h) * 0.1, 0.2);
    copies = {};
    swarm();
    arrange();
  }

  // ==== What moves ====
  function swarm() {
    const n = Math.min(16, 8 + (W * H) / 90000),
      { x, y } = at('hive');
    bees = Array.from({ length: n }, (_, k) => ({
      a: rnd(T, 0),
      r: rnd(1, 0.35),
      s: rnd(1.2, 0.6),
      x: x + rnd(W * 0.4, -W * 0.4),
      y: y - rnd(H * 0.4, 0),
      k,
    }));
    bits = [];
    grown = [];
  }
  // Sends the nearest bees somewhere for a moment
  function call(x, y, r = 46) {
    const far = (b) => Math.hypot(b.x - x, b.y - y);
    for (const b of [...bees].sort((a, b) => far(a) - far(b)).slice(0, 7))
      b.to = { x, y, r, t: performance.now() + 1700 };
  }
  function puffs(x, y, n, cols, { fast = 150, up = 60, r = 6, fall = 260 } = {}) {
    for (let i = 0; i < n && bits.length < 200; i++) {
      const a = rnd(T, 0),
        v = rnd(fast, 30);
      bits.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - up,
        life: 1,
        fade: rnd(1.6, 0.9),
        r: rnd(r, 2.5),
        col: cols[i % cols.length],
        fall,
      });
    }
  }
  const WALKERS = {
    nigel: [26, 'psst', ['Psst... card?', 'Mind the rocket.', 'Best prices in the grass!']],
    gary: [74, 'ribbit', ['I dare you!', 'Watch this! Ow.', 'My gran taught me that.']],
    pip: [48, 'quack', ['Is this the sea?', 'Have you seen my mum?', 'I am not lost.']],
  };
  for (const k of VAULT) delete WALKERS[k];
  function move(dt, now) {
    const hive = at('hive');
    for (const b of bees) {
      b.a += dt * b.s;
      const busy = b.to && now < b.to.t,
        x = busy
          ? b.to.x + Math.cos(b.a * 5 + b.k) * b.to.r
          : hive.x + Math.cos(b.a + b.k * 2.1) * W * 0.42 * b.r,
        y = busy
          ? b.to.y + Math.sin(b.a * 6 + b.k * 2) * b.to.r * 0.6
          : hive.y - hive.h * 0.45 + Math.sin(b.a * 1.3 + b.k) * small() * 0.32 * b.r,
        k = 1 - Math.exp(-dt * (busy ? 7 : 2.2)),
        was = b.x;
      b.x += (x - b.x) * k;
      b.y += (y - b.y) * k;
      if (Math.abs(b.x - was) > 0.2) b.left = b.x < was;
    }
    for (const q of bits) {
      q.life -= dt * q.fade;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += q.fall * dt;
      q.vx *= 1 - dt * 1.5;
    }
    bits = bits.filter((q) => q.life > 0);
    // smoke from the chimneys
    for (const s of spots) {
      const over = { books: -0.27, 'cottage.home': 0.2 }[s.name];
      if (over && Math.random() < dt * 1.6)
        bits.push({
          x: s.x + s.w * over,
          y: s.y - s.h * 0.98,
          vx: rnd(8, -4),
          vy: -26,
          life: 1,
          fade: 0.5,
          r: s.h * 0.055,
          col: dark ? 'rgba(150,120,190,.45)' : 'rgba(255,255,255,.75)',
          fall: -6,
          smoke: 1,
        });
    }
    // now and then somebody walks past
    const who = Object.keys(WALKERS);
    if (!who.length) return;
    walker ??= { k: anyOf(who), wait: rnd(9, 4) };
    if (walker.wait > 0) {
      walker.wait -= dt;
      walker.left = Math.random() < 0.5;
      walker.x = walker.left ? W + 90 : -90;
    } else {
      walker.x += (walker.left ? -1 : 1) * dt * WALKERS[walker.k][0] * (walker.hurry ? 5 : 1);
      if (walker.x < -120 || walker.x > W + 120) walker = null;
    }
  }
  // From 0 to 1 in the moment after a tap, and nothing the rest of the time
  const since = (id, now, long) => {
    const k = (now - (hits[id] ?? -1e9)) / long;
    return k < 1 && !still.matches ? k : 0;
  };
  function draw(t, now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    if (!still.matches) move(dt, now);
    if (mode === 'home' && !tutorial.active && (quiet += dt) > 60) won('rest');
    last = now;
    // two clouds, or a few dark ones that pass in front of the moon
    if (dark) wisps(t);
    const cloud = !dark && pic('cloud');
    for (const [i, y, s] of dark
      ? []
      : [
          [0, 0.11, 1],
          [1, 0.2, 0.62],
        ]) {
      const w = small() * 0.24 * s,
        h = (w * cloud.height) / cloud.width,
        x = ((t * (6 + i * 4) + i * W * 0.6 + W * 0.1) % (W + w * 2)) - w;
      g.drawImage(cloud, x - w / 2, H * y - h, w, h);
    }
    // everything that stands on the ground, from back to front
    const list = spots.map((s) => [s.y, () => building(s, t, now)]);
    const [qx, qy, qh] = seat(),
      hop = Math.sin(since('queen', now, 500) * Math.PI) * qh * 0.5 + Math.abs(Math.sin(t * 2.2)) * qh * 0.05;
    list.push([
      qy,
      () => {
        const s = qh * 1.7,
          own = bakery.get('frames', 'q_' + M.queen)[[0, 1, 2, 1][Math.floor(t * 14) % 4]],
          flap = dark ? night.dim(own) : own;
        if (dark) night.shine(g, qx, qy - qh * 0.4, qh * 1.5, night.GLOW, 0.3);
        shadow(g, qx, qy, qh * 0.42, qh * 0.1, 0.24);
        g.drawImage(flap, qx - s / 2, qy - hop - s * 0.86, s, s);
      },
    ]);
    if (walker && !(walker.wait > 0)) list.push([road()[0], () => passer(t)]);
    for (const q of grown)
      list.push([
        q.y,
        () => {
          const k = Math.min(1, (now - q.t) / 260);
          g.save();
          g.translate(q.x, q.y);
          if (k < 1) g.scale(1.15 * Math.sin(k * 1.9), 1.15 * Math.sin(k * 1.9));
          flower(g, q.k, 0, 0, q.h);
          g.restore();
        },
      ]);
    if (dark) peek(t);
    list.sort((a, b) => a[0] - b[0]).forEach(([, go]) => go());
    for (const q of bits) {
      g.globalAlpha = Math.min(1, q.life * 1.6);
      g.fillStyle = q.col;
      g.beginPath();
      g.arc(q.x, q.y, q.r * (q.smoke ? 1.9 - q.life : 1), 0, T);
      g.fill();
    }
    g.globalAlpha = 1;
    const size = Math.max(26, small() * 0.056);
    for (const b of bees)
      spr(
        dark ? night.dim(beeS[Math.floor(t * 26 + b.k) % 3]) : beeS[Math.floor(t * 26 + b.k) % 3],
        b.x,
        b.y + Math.sin(t * 5 + b.k) * 2,
        size * (0.95 + (b.k % 4) * 0.12),
        b.left,
      );
    if (snowy) festive.snow(g, t);
    if (dark) night.embers(g, t, W, H, picture.light ? 10 : 22);
  }
  // Thin dark clouds that drift past the moon
  function wisps(t) {
    const [x, y, r] = moon();
    [
      [-0.42, 2.2, 1.6],
      [0.3, 1.7, 2.3],
      [0.62, 1.3, 1.1],
    ].forEach(([up, wide, speed], i) => {
      const w = wide * r,
        span = r * 9,
        X = x + ((((t * speed * 5 + i * span * 0.37) % span) + span) % span) - span / 2,
        Y = y + up * r;
      g.globalAlpha = 0.85 * Math.min(1, (1 - Math.abs(X - x) / (span / 2)) * 3);
      for (const [col, h, low] of [
        ['#2a0d33', 0.24, 0.13],
        ['#451741', 0.15, 0],
      ]) {
        g.fillStyle = col;
        g.beginPath();
        for (const [a, b] of [
          [-0.5, 0],
          [-0.24, -h],
          [0.1, -h * 0.6],
          [0.28, -h * 0.9],
          [0.55, 0],
          [0.2, low],
          [-0.25, low * 0.6],
        ])
          g.lineTo(X + a * w, Y + b * r);
        g.fill();
      }
    });
    g.globalAlpha = 1;
  }
  // Eyes in the trees. They blink, and now and then they are gone for a while
  function peek(t) {
    stares.forEach(([x, y, s], i) => {
      const k = (t * 0.13 + i * 0.37) % 1,
        blink = Math.sin(t * 1.7 + i * 5) > 0.985 || k > 0.8;
      if (blink && !still.matches) return;
      night.eyes(g, x, y, Math.max(5, s));
    });
  }
  function building(s, t, now) {
    const k = since(s.id, now, 620),
      cave = s.id === 'boss',
      up = cave ? 0 : Math.sin(Math.min(1, k * 1.6) * Math.PI) * s.h * 0.07;
    stand(g, s.name, s.x, s.y - up, s.h, {
      squash: Math.sin(k * 11) * (1 - k),
      shade: 0,
      after: (w, h) => snowy && lights(s.id, w, h, t),
    });
    if (dark) lanterns(s, t);
    if (s.id === 'tree') presents(s);
    if (s.name === 'cottage.home') {
      const size = s.h * 0.98;
      shadow(g, s.x + s.w * 0.6, s.y + s.h * 0.04, size * 0.24, size * 0.05, 0.2);
      g.drawImage(
        dark ? night.dim(neighbour.picture(t)) : neighbour.picture(t),
        s.x + s.w * 0.6 - size / 2,
        s.y + s.h * 0.05 - size * 0.9,
        size,
        size,
      );
    }
  }
  // Light from inside: where it is as parts of the building, how far it reaches, and its colour
  const LAMPS = {
    boss: [0, 0.3, 0.95, 'FIRE', 0.85],
    shop: [0.08, 0.36, 0.6, 'GLOW', 0.5],
    books: [-0.1, 0.24, 0.5, 'GLOW', 0.5],
    hive: [0, 0.34, 0.36, 'GLOW', 0.6],
    keith: [0.02, 0.4, 0.55, 'GLOW', 0.4],
  };
  function lanterns(s, t) {
    const l = LAMPS[s.id];
    if (!l || s.name === 'cottage.empty') return;
    const [x, y, r, col, a] = l,
      flicker = still.matches ? 1 : 0.88 + 0.12 * Math.sin(t * 9 + s.x) * Math.sin(t * 5.3);
    night.shine(g, s.x + x * s.w, s.y - y * s.h, r * s.h, night[col], a * flicker);
    if (s.id === 'boss') night.eyes(g, s.x, s.y - s.h * 0.34, s.h * 0.12);
  }
  // The strings of lights at Christmas, as parts of the picture they hang on
  const WIRES = {
    hive: [
      [0.2, 0.64, 0.86, 0.64, 0.05, 11],
      [0.24, 0.43, 0.8, 0.43, 0.05, 9],
      [0.36, 0.2, 0.7, 0.2, 0.03, 5],
    ],
    shop: [[0.23, 0.43, 0.97, 0.49, 0.03, 9]],
    books: [
      [0.02, 0.43, 0.56, 0.12, 0.02, 7],
      [0.56, 0.12, 0.98, 0.4, 0.02, 6],
    ],
  };
  function lights(id, w, h, t) {
    WIRES[id]?.forEach(([x, y, X, Y, sag, n], i) =>
      festive.string(
        g,
        t + i,
        [(x - 0.5) * w, (y - 1) * h, (X - 0.5) * w, (Y - 1) * h, sag * h],
        n,
        Math.max(3, h * 0.026),
      ),
    );
  }
  // Under the Christmas tree. The red one is the player's, until it has been opened
  function presents(s) {
    for (const [name, x, y, z] of [
      ['gift.blue', 0.34, 0.03, 0.2],
      ['gift.green', -0.42, 0.02, 0.17],
      ...(giftWaiting() ? [['gift.red', 0, 0.14, 0.4]] : []),
    ])
      stand(g, name, s.x + s.h * x, s.y + s.h * y, s.h * z);
  }
  function passer(t) {
    const [y, h] = road(),
      { k, left, x } = walker,
      list = bakery.peek('frames', 'v_' + k);
    if (!list) return;
    const jump = k === 'gary' ? Math.abs(Math.sin(t * 6)) * 0.22 : 0,
      frame =
        k === 'gary' ? +(jump > 0.05) : k === 'pip' ? 1 + (Math.floor(t * 7) % 2) : Math.floor(t * 3) % 4,
      size = h * { nigel: 2, gary: 1.7, pip: 1.4 }[k];
    shadow(g, x, y, h * 0.4, h * 0.08, 0.2);
    g.save();
    g.translate(x, y - jump * h);
    if (left) g.scale(-1, 1);
    g.drawImage(list[frame], -size / 2, -size * 0.93, size, size);
    g.restore();
  }

  // ==== Tapping things that are not buttons ====
  // Says something in a speech bubble that points at x, y
  function say(text, x, y, long = 1600 + text.length * 55) {
    const b = $('ov').querySelector('.village .bubble');
    if (!b) return;
    b.hidden = false;
    b.textContent = text;
    const w = b.offsetWidth,
      left = Math.max(6, Math.min(W - w - 6, x - w / 2));
    put(b, left, Math.max(6, y - b.offsetHeight - 12));
    b.style.setProperty('--tip', Math.max(16, Math.min(w - 16, x - left)) + 'px');
    clearTimeout(hush);
    hush = setTimeout(() => (b.hidden = true), long);
  }
  const anyOf = (list) => list[Math.floor(rnd(list.length, 0))];
  // What the queen says when the menu opens. Keith has his turn too, once he lives here
  function greet() {
    if (tutorial.active) return; // that does the talking
    const [x, y, h] = seat(),
      cot = at('keith');
    if (neighbour.here() && !giftWaiting() && M.runs % 3 === 1)
      return say(neighbour.hello(), cot.x + cot.w * 0.6, cot.y - cot.h * 0.85, 6000);
    say(greeting(), x, y - h * 1.25, 7000);
  }
  const what = (x, y) => {
    const [qx, qy, qh] = seat(),
      [ry, rh] = road(),
      hive = at('hive');
    if (Math.hypot(x - qx, y - qy + qh * 0.5) < qh * 0.65) return 'queen';
    if (
      walker &&
      !(walker.wait > 0) &&
      Math.abs(x - walker.x) < rh * 0.6 &&
      Math.abs(y - ry + rh * 0.5) < rh * 0.7
    )
      return 'walker';
    if (Math.abs(x - hive.x) < hive.w * 0.42 && y > hive.y - hive.h && y < hive.y) return 'hive';
    return '';
  };
  function tap(x, y) {
    const now = performance.now(),
      it = what(x, y);
    if (it === 'hive') return $(M.run ? 'b_c' : 'b_n').click();
    if (it === 'queen') {
      const [qx, qy, qh] = seat();
      hits.queen = now;
      sfx.boing();
      if (++pokes === 10) won('poke');
      return say(anyOf(CAST[M.queen].hi), qx, qy - qh * 1.4);
    }
    if (it === 'walker') {
      const [ry, rh] = road(),
        [, noise, lines] = WALKERS[walker.k];
      walker.hurry = walker.k !== 'nigel';
      sfx[noise]();
      return say(anyOf(lines), walker.x, ry - rh * 1.15);
    }
    if (y >= shore() - H * 0.01) {
      sfx.splat();
      if (++splashes === 15) won('splash');
      return puffs(x, y, 18, dark ? ['#8f2720', '#c2392c', '#5c0f1a'] : ['#ffb52a', '#ffe08a', '#e8890c'], {
        fall: 700,
        up: 190,
        r: 8,
      });
    }
    if (y > H * (tall() ? 0.36 : 0.47)) {
      if (grown.length > 40) grown.shift();
      grown.push({ x, y, t: now, k: anyOf(PLANTS), h: small() * rnd(0.115, 0.085) });
      if (++planted === 30) won('garden');
      if (snowy) puffs(x, y, 8, ['#ffffff', '#dcecf6']);
      call(x, y - 24, 26);
      return sfx.gather('std');
    }
    sfx.pop();
    puffs(x, y, 14, ['#ffffff', '#fff0b4'], { fall: 40, fast: 110 });
  }
  const PLANTS = ['daisy', 'cosmos', 'poppy', 'sunflower', 'aster', 'mallow'];
  // A building that has been tapped jumps, and the bees come to look
  function bump(b) {
    const id = Object.keys(BUTTON).find((k) => BUTTON[k] === b.id) || (b.id === 'b_empty' && 'keith'),
      s = id && at(id);
    if (!s) {
      const r = b.getBoundingClientRect();
      return call(r.x + r.width / 2, r.y + r.height / 2);
    }
    hits[id] = performance.now();
    call(s.x, s.y - s.h * 0.5, s.h * 0.45);
    puffs(s.x, s.y - s.h * 0.2, 12, ['#ffd257', '#fff6e0', '#ffb81f']);
  }
  function wake() {
    const nav = $('ov').querySelector('.village');
    quiet = 0;
    nav.onclick = (e) => {
      quiet = 0;
      const b = e.target.closest('button');
      if (b) bump(b);
      else tap(e.clientX, e.clientY);
    };
    nav.onpointermove = (e) => {
      quiet = 0;
      nav.style.cursor = what(e.clientX, e.clientY) ? 'pointer' : '';
    };
    if ($('b_empty'))
      $('b_empty').onclick = () => {
        const s = at('keith');
        say('Nobody lives here yet. Finish Boss Rush, and somebody very big moves in.', s.x, s.y - s.h * 0.9);
      };
  }
  // names are wider in the real letters, if those arrive late
  document.fonts?.addEventListener?.('loadingdone', () => mode === 'home' && arrange());

  // What the menu can't open without
  for (const name of 'hive cloud fence pine.deep pine.green tree.green tree.deep tree.lime tree.pink stall books cave.shut cave.open cottage.empty cottage.home target'
    .concat(winter ? ' tuft.snow xmas gift.red gift.blue gift.green' : ' tuft.1')
    .split(' '))
    bakery.want(true, 'place', titled(name));
  // and the village without snow, for whoever can switch the lights off
  if (winter && SAVED?.wins > 0)
    for (const name of 'hive cloud fence pine.deep pine.green tree.deep stall books cave.shut cave.open cottage.empty cottage.home target tuft.1'.split(
      ' ',
    ))
      bakery.want(!!SAVED.night?.on, 'place', name);
  for (const name of ['play', 'jelly', 'trophies', 'cog']) bakery.want(true, 'badge', name);
  for (const k in QUEENS) bakery.want(k === (SAVED?.queen || 'honey'), 'frames', 'q_' + k);
  if (SAVED?.rush?.ends > 0) bakery.want(true, 'frames', 'n_keith');
  return {
    on: false, // is it what's on the screen? See paint() in render.js
    menu,
    arrange,
    paint,
    draw,
    wake,
    greet,
    play,
    news,
    tap,
  };
})();
