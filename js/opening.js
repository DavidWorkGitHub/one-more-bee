// The full-screen opening: a box lands, the player works it open, the lid bursts, the reel spins, the prize appears.
// Crates and presents both use it. What is inside was picked and saved before any of this starts, so nothing here
// can change it, and closing the page can't lose it.
//
//   drop -> work -> burst -> spin -> snap -> climb -> won
//
// Skip goes straight to "won" from anywhere. With reduced motion, that is also where it starts.

const opening = (() => {
  const RANKS = Object.values(OUTFITS.TIERS).map((t) => t.col);
  const FROM = 4, // the tile the reel starts on
    ROOM = 0.74,
    { mix, rgb, ring } = SCENERY;
  const css = (c, a = 1) => `rgba(${c.map((v) => v | 0)},${a})`;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const back_ = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // goes a little too far, then settles
  const HEX = new Path2D(),
    HALF = new Path2D();
  ring(6, 1).forEach(([x, y]) => HEX.lineTo(x, y));
  HEX.closePath();
  ring(6, 1)
    .slice(0, 4)
    .forEach(([x, y]) => HALF.lineTo(x, y));

  let on = false,
    run = 0,
    quick = false; // the second box in a row spins for less time

  // ==== One card on the reel ====
  const cards = {};
  function card(x) {
    return (cards[x.id] ??= (() => {
      const secret = x.tier === 'mythic',
        w = 300,
        h = 360,
        c = document.createElement('canvas'),
        q = c.getContext('2d'),
        col = rgb(OUTFITS.TIERS[x.tier].col);
      c.width = w;
      c.height = h;
      const cut = 26;
      q.beginPath();
      for (const [a, b] of [
        [cut, 0],
        [w - cut, 0],
        [w, cut],
        [w, h - cut],
        [w - cut, h],
        [cut, h],
        [0, h - cut],
        [0, cut],
      ])
        q.lineTo(a, b);
      q.clip();
      const f = q.createLinearGradient(0, 0, 0, h);
      f.addColorStop(0, css(mix(col, [10, 44, 38], 0.82)));
      f.addColorStop(1, css(mix(col, [10, 44, 38], 0.32)));
      q.fillStyle = f;
      q.fillRect(0, 0, w, h);
      q.fillStyle = 'rgba(255,255,255,.09)';
      q.beginPath();
      q.moveTo(0, 0);
      q.lineTo(w * 0.62, 0);
      q.lineTo(w * 0.2, h);
      q.lineTo(0, h);
      q.fill();
      q.fillStyle = css(col);
      q.fillRect(0, h - 20, w, 20);
      q.fillStyle = 'rgba(255,255,255,.3)';
      q.fillRect(0, 0, w, 6);
      q.textAlign = 'center';
      if (secret) {
        q.fillStyle = css(mix(col, [255, 255, 255], 0.35));
        q.font = '190px Caprasimo,Georgia,serif';
        q.fillText('?', w / 2, 212);
      } else {
        const img = new Image();
        img.onload = () => q.drawImage(img, w / 2 - 105, 28, 210, 210);
        img.src = thumb(x.slot, x.k);
      }
      q.fillStyle = '#fff3cf';
      q.font = '700 31px Figtree,system-ui,sans-serif';
      const words = (secret ? '???' : x.name).split(' '),
        rows = [''];
      for (const v of words) {
        const longer = (rows.at(-1) + ' ' + v).trim();
        if (rows.at(-1) && q.measureText(longer).width > w - 40) rows.push(v);
        else rows[rows.length - 1] = longer;
      }
      rows.forEach((r, i) => q.fillText(r, w / 2, 292 + (i - (rows.length - 1) / 2) * 34));
      return c;
    })());
  }

  // ==== Places a box can be opened in ====
  // Each one paints the whole background once. Without one, it is a dark room tinted by the box
  const SCENES = {
    nights(q, w, h) {
      const road = h * 0.7;
      SCENERY.mesh(
        q,
        -20,
        -20,
        w + 40,
        road + 50,
        Math.max(30, w / 24),
        (_, y) => mix(rgb('#0d0a26'), rgb('#3a1c6e'), clamp(y / road) ** 1.6),
        0.07,
        5,
      );
      for (let i = 0; i < 60; i++) {
        q.fillStyle = `rgba(255,255,255,${0.25 + (i % 4) * 0.16})`;
        q.fillRect(((i * 0.618034) % 1) * w, ((i * 0.754878) % 1) * road * 0.6, 1.3, 1.3);
      }
      const M_ = [w * 0.8, h * 0.15, Math.min(w, h) * 0.07];
      for (const [k, c] of [
        [1.7, 'rgba(200,180,255,.12)'],
        [1, '#f1eaff'],
      ]) {
        q.fillStyle = c;
        q.beginPath();
        for (const [x, y] of ring(14, M_[2] * k)) q.lineTo(M_[0] + x, M_[1] + y);
        q.fill();
      }
      // a street of tall buildings, each with a sign
      const NEON = ['#ff3fa4', '#2ee6d6', '#ffd23a', '#a06aff'],
        lines = (pts, c, x, y, s, shut) => {
          for (const [wide, a] of [
            [6, 0.16],
            [3.4, 0.34],
            [1.3, 1],
          ]) {
            q.globalAlpha = a;
            q.strokeStyle = wide < 2 ? css(mix(rgb(c), [255, 255, 255], 0.55)) : c;
            q.lineWidth = wide;
            q.lineJoin = q.lineCap = 'round';
            q.beginPath();
            for (const [a_, b_] of pts) q.lineTo(x + a_ * s, y + b_ * s);
            if (shut) q.closePath();
            q.stroke();
          }
          q.globalAlpha = 1;
        },
        SIGNS = [
          ring(6, 1),
          [
            [0, 1],
            [-1, 0],
            [-0.85, -0.65],
            [-0.4, -0.75],
            [0, -0.35],
            [0.4, -0.75],
            [0.85, -0.65],
            [1, 0],
          ],
          [
            [0.3, -1],
            [-0.6, 0.15],
            [0, 0.15],
            [-0.3, 1],
            [0.6, -0.25],
            [0, -0.25],
          ],
          ring(10, 1).map(([a, b], k) => (k % 2 ? [a * 0.45, b * 0.45] : [a, b])),
        ],
        u = Math.max(34, w / 9),
        n = Math.ceil(w / u);
      for (let i = 0; i <= n; i++) {
        const x = i * u - u * 0.3,
          off = Math.abs(x + u / 2 - w / 2) / (w / 2),
          tall = road * (0.2 + 0.52 * off ** 0.8 + ((i * 7) % 4) * 0.05),
          c = NEON[i % 4];
        q.fillStyle = ['#1b1244', '#231752', '#150e38'][i % 3];
        q.fillRect(x, road - tall, u + 1, tall);
        for (let a = 0; a < u / 9 - 1; a++)
          for (let b = 0; b < tall / 11 - 2; b++)
            if ((a * 3 + b * 5 + i) % 4 === 0) {
              q.fillStyle = (a + b) % 3 ? 'rgba(255,214,130,.55)' : 'rgba(120,220,255,.5)';
              q.fillRect(x + 5 + a * 9, road - tall + 9 + b * 11, 4, 5);
            }
        if (off > 0.3) lines(SIGNS[i % 4], c, x + u / 2, road - tall * 0.72, u * 0.24, true);
        lines(
          [
            [0, 0],
            [u, 0],
          ],
          c,
          x,
          road - 3,
          1,
        );
      }
      // the wet road shows all of it again, upside down
      SCENERY.mesh(
        q,
        -20,
        road,
        w + 40,
        h - road + 30,
        Math.max(30, w / 24),
        (_, y) => mix(rgb('#2a1656'), rgb('#0b0820'), clamp((y - road) / (h - road))),
        0.09,
        8,
      );
      for (let i = 0; i <= n; i++) {
        const x = i * u + u * 0.2,
          c = rgb(NEON[i % 4]);
        for (let k = 0; k < 5; k++) {
          q.fillStyle = css(c, 0.26 - k * 0.045);
          const y = road + 4 + k * (h - road) * 0.15,
            l = u * (0.34 - k * 0.03) * (k % 2 ? 0.75 : 1);
          q.beginPath();
          q.moveTo(x - l, y);
          q.lineTo(x, y - 2 - k);
          q.lineTo(x + l, y);
          q.lineTo(x, y + 2 + k);
          q.fill();
        }
      }
      q.fillStyle = 'rgba(255,230,150,.4)';
      for (let k = 0; k < 4; k++) {
        const y = road + (h - road) * (0.14 + k * 0.24),
          s = 1.5 + k * 1.6;
        q.beginPath();
        q.moveTo(w / 2 - s, y);
        q.lineTo(w / 2 + s, y);
        q.lineTo(w / 2 + s * 1.6, y + (h - road) * 0.13);
        q.lineTo(w / 2 - s * 1.6, y + (h - road) * 0.13);
        q.fill();
      }
    },
    beach(q, w, h) {
      const sea = h * 0.61,
        sky = [
          [0, rgb('#24124e')],
          [0.35, rgb('#7a2b94')],
          [0.7, rgb('#e2457c')],
          [1, rgb('#ff9450')],
        ],
        at = (t) => {
          const i = Math.max(
              1,
              sky.findIndex(([k]) => k >= Math.min(1, t)),
            ),
            [a, A] = sky[i - 1],
            [b, B] = sky[i];
          return mix(A, B, clamp((t - a) / (b - a)));
        };
      SCENERY.mesh(
        q,
        -20,
        -20,
        w + 40,
        sea + 50,
        Math.max(30, w / 24),
        (_, y) => at(clamp(y / sea)),
        0.06,
        4,
      );
      // the sun, cut into strips as it goes down
      const r = Math.min(w * 0.3, h * 0.27),
        cx = w / 2,
        cy = sea - r * 0.32;
      q.fillStyle = 'rgba(255,190,110,.16)';
      for (const k of [1.55, 1.25]) {
        q.beginPath();
        for (const [x, y] of ring(20, r * k)) q.lineTo(cx + x, cy + y);
        q.fill();
      }
      for (let i = 0; i < 9; i++) {
        const top = -r + (i / 9) * r * 2,
          low = top + (r * 2) / 9 - Math.max(0, i - 2) * r * 0.018,
          wide = (y) => Math.sqrt(Math.max(0, r * r - y * y));
        q.fillStyle = css(mix(rgb('#ffe27a'), rgb('#ff3f86'), i / 7));
        q.beginPath();
        q.moveTo(cx - wide(top), cy + top);
        q.lineTo(cx + wide(top), cy + top);
        q.lineTo(cx + wide(low), cy + low);
        q.lineTo(cx - wide(low), cy + low);
        q.fill();
      }
      // a city along the shore, with its lights coming on
      const u = Math.max(9, w / 46);
      for (let i = 0; i * u < w; i++) {
        const x = i * u,
          off = Math.abs(x - w / 2) / (w / 2),
          tall = u * (0.8 + ((i * 7) % 5) * 0.62) * (0.35 + off * 1.5);
        q.fillStyle = i % 2 ? '#3c1a66' : '#4b2078';
        q.fillRect(x, sea - tall, u + 1, tall);
        q.fillStyle = ['#ff7ac0', '#2ee6d6', '#ffd97a'][i % 3];
        for (let j = 0; j < tall / 5 - 1; j++)
          for (const o of [0.25, 0.62])
            if ((i * 5 + j * 3 + (o > 0.5 ? 1 : 0)) % 4 === 0)
              q.fillRect(x + u * o, sea - tall + 3 + j * 5, u * 0.16, 2);
      }
      SCENERY.mesh(
        q,
        -20,
        sea,
        w + 40,
        h - sea + 30,
        Math.max(30, w / 24),
        (_, y) => mix(rgb('#5a2280'), rgb('#120c30'), clamp((y - sea) / (h - sea))),
        0.08,
        7,
      );
      // its light on the water
      for (let i = 0; i < 9; i++) {
        const y = sea + 4 + i * i * h * 0.0042,
          l = r * (1.05 - i * 0.07) * (i % 2 ? 0.7 : 1);
        q.fillStyle = css(mix(rgb('#ffb45a'), rgb('#ff4f8f'), i / 8), 0.75 - i * 0.07);
        q.beginPath();
        q.moveTo(cx - l, y);
        q.lineTo(cx, y - 1.6 - i * 0.2);
        q.lineTo(cx + l, y);
        q.lineTo(cx, y + 1.6 + i * 0.2);
        q.fill();
      }
      // palm trees on both sides
      const palm = (x, foot, tall, lean) => {
        const tx = x + lean * tall * 0.3,
          ty = foot - tall,
          f = tall * 0.034;
        q.fillStyle = '#190d38';
        q.beginPath();
        q.moveTo(x - f * 1.4, foot);
        q.quadraticCurveTo(x + lean * tall * 0.02 - f, foot - tall * 0.6, tx - f * 0.6, ty);
        q.lineTo(tx + f * 0.6, ty);
        q.quadraticCurveTo(x + lean * tall * 0.02 + f, foot - tall * 0.6, x + f * 1.4, foot);
        q.fill();
        for (let i = 0; i < 8; i++) {
          const a = -2.9 + (i / 7) * 2.66,
            l = tall * (0.4 + 0.05 * (i % 3)),
            ex = tx + Math.cos(a) * l,
            ey = ty + Math.sin(a) * l * 0.55 + l * 0.42,
            mx = tx + Math.cos(a) * l * 0.55,
            my = ty + Math.sin(a) * l * 0.62;
          q.fillStyle = i % 2 ? '#190d38' : '#24124a';
          q.beginPath();
          q.moveTo(tx, ty);
          q.quadraticCurveTo(mx, my - l * 0.12, ex, ey);
          q.quadraticCurveTo(mx, my + l * 0.16, tx, ty);
          q.fill();
        }
      };
      const s = Math.min(h * 0.62, w * 0.62);
      palm(w * 0.09, h * 1.02, s * 1.12, 0.5);
      palm(w * -0.01, h * 1.02, s * 0.82, 0.7);
      palm(w * 0.92, h * 1.02, s * 1.0, -0.55);
      palm(w * 1.02, h * 1.02, s * 1.22, -0.4);
    },
  };

  // ==== The show ====
  // box: { model(open, turn, near), view, col, trim, verb, turns, scene }
  // reel: the cards on it and which one wins, or nothing
  // prizes: what to show at the end, one at a time. Each has { rank, name, html, look, buttons }
  function show({ label, box, reel, prizes }) {
    const me = ++run,
      calm = still.matches;
    $('show')?.remove();
    for (const c of $('ov').children) c.inert = true;
    const el = document.createElement('div');
    el.id = 'show';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', label);
    el.innerHTML = `<canvas id="showc" aria-hidden="true"></canvas><button id="b_skip">Skip</button><div class="ask" hidden><button class="go" id="b_turn">${box.verb}</button></div><div class="won" hidden></div>`;
    $('ov').append(el);
    on = true;
    levels();
    const cv = $('showc'),
      g = cv.getContext('2d'),
      won = el.querySelector('.won'),
      ask = el.querySelector('.ask'),
      col = rgb(box.col),
      trim = rgb(box.trim),
      poses = {};

    let W,
      H,
      K,
      sharp = 1,
      ground,
      phase = '',
      at = 0,
      last = performance.now(),
      bits = [],
      rings = [],
      shake = 0,
      bloom = 0,
      light = col,
      turned = 0, // how many times the key has been turned
      turn = 0, // where the key is drawn
      kickAt = -9,
      landed = false,
      bakedAt = 0,
      slowFrames = 0,
      pos = FROM,
      tick = FROM,
      needle = 0,
      swing = 0,
      nth = 0,
      hits = 0,
      rain = 0,
      flare = 0,
      gone = false;
    const SPIN = quick ? 4300 : 6300;

    function fit() {
      W = el.clientWidth;
      H = el.clientHeight;
      K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / (W * H))) * sharp;
      cv.width = Math.round(W * K);
      cv.height = Math.round(H * K);
      // the dark faceted room, tinted by the box
      ground = document.createElement('canvas');
      ground.width = Math.ceil(W / 2);
      ground.height = Math.ceil(H / 2);
      if (SCENES[box.scene]) return SCENES[box.scene](ground.getContext('2d'), W / 2, H / 2);
      const q = ground.getContext('2d'),
        dark = mix(col, [6, 26, 24], 0.86),
        near = mix(col, [8, 36, 32], 0.62);
      SCENERY.mesh(
        q,
        -10,
        -10,
        W / 2 + 20,
        H / 2 + 20,
        Math.max(34, W / 26),
        (x, y) => {
          const d = Math.hypot((x - W / 4) / (W * 0.42), (y - H * 0.23) / (H * 0.42));
          return mix(near, dark, clamp(d));
        },
        0.11,
        9,
      );
    }
    const thump = rumble;
    const jolt = (n) => (shake = M.shake === false ? 0 : Math.max(shake, n));

    // ---- Pieces that fly ----
    function chips(
      n,
      x,
      y,
      {
        speed = 420,
        up = 0.4,
        cols = [trim, [255, 243, 207], col],
        size = 9,
        life = 1.6,
        wide = 6.3,
        turn = 0,
      } = {},
    ) {
      for (let i = 0; i < n && bits.length < 340; i++) {
        const a = turn + (Math.random() - 0.5) * wide,
          v = speed * (0.35 + Math.random() * 0.85);
        bits.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - speed * up,
          r: Math.random() * 6.3,
          vr: (Math.random() - 0.5) * 12,
          f: Math.random() * 6.3,
          vf: 5 + Math.random() * 9,
          z: size * (0.5 + Math.random() * 0.8),
          c: cols[(Math.random() * cols.length) | 0],
          l: life * (0.7 + Math.random() * 0.6),
          t: 0,
        });
      }
    }
    const wave = (x, y, c, far = 1, wide = 16) => rings.push({ x, y, c, far, wide, t: 0 });

    // ---- Changing scene ----
    function go(p) {
      phase = p;
      at = performance.now();
      if (p === 'drop') sfx.whoosh();
      if (p === 'work') {
        ask.hidden = false;
        $('b_turn').focus({ preventScroll: true });
        box.soft ? sfx.rustle() : sfx.keyin();
      }
      if (p === 'burst') {
        ask.hidden = true;
        if (reel) $('b_skip').focus({ preventScroll: true });
        sfx.burst();
        bloom = 0.85;
        jolt(20);
        thump(1, 260);
        const { x, y, s } = place();
        chips(70, x, y - s * 0.16, { speed: 760, up: 0.75, wide: 2.6, turn: -1.571, size: 11, life: 1.9 });
        wave(x, y - s * 0.1, trim, 1.2, 26);
      }
      if (p === 'spin') sfx.swell(SPIN / 1000);
      if (p === 'snap') {
        sfx.snap();
        jolt(9);
        thump(0.8, 90);
        chips(18, W / 2, reelY(), {
          speed: 340,
          up: 0.2,
          cols: [rgb(RANKS[prizes[0].rank]), trim],
          size: 6,
          life: 0.8,
        });
      }
      if (p === 'climb') hits = 0;
      if (p === 'won') result();
    }
    // Each shape of the box is drawn once and kept. Shaking and squashing just move the picture.
    // The ones that are coming up are drawn ahead of time, so the lid flies open smoothly on any phone
    function pose(open, turn, near) {
      const at = [Math.round(open * 16) / 16, Math.round(turn * 3) / 3, Math.round(near * 2) / 2];
      if (at[0] > 0.2) at.splice(0, 3, Math.round(open * 4) / 4, box.turns, 1);
      return (poses[at.join()] ??= lowpoly.bake(innerWidth < 600 ? 460 : 560, box.model(...at), {
        ...box.view,
        zoom: box.view.zoom * ROOM,
        yaw: -0.34,
        outline: 3.2,
      }));
    }
    const ahead = [];
    for (let i = 1; i <= box.turns * 3; i++) ahead.push([Math.min(2, Math.ceil(i / 3)) * 0.0625, i / 3, 1]);
    for (const o of [0.25, 0.5, 0.75, 1, 1.25]) ahead.push([o, box.turns, 1]);
    const reelY = () => H * (H < 520 ? 0.46 : 0.43);
    // Where the box is, and its size on screen
    function place() {
      const big = Math.min(W * 0.92, H * 0.68, 520),
        t = (performance.now() - at) / 1000,
        away =
          phase === 'burst' && reel
            ? clamp((t - 0.42) / 0.5)
            : ['spin', 'snap', 'climb'].includes(phase)
              ? 1
              : 0,
        e = away * away * (3 - 2 * away);
      return { x: W / 2, y: H * (0.47 + 0.4 * e), s: big * (1 - 0.36 * e) };
    }
    function work() {
      if (phase !== 'work' || turned >= box.turns) return;
      turned++;
      kickAt = performance.now();
      const { x, y, s } = place();
      box.soft ? sfx.tug(turned - 1) : sfx.notch(turned - 1);
      thump(0.35 + turned * 0.18, 70 + turned * 25);
      jolt(3 + turned * 3);
      chips(9 + turned * 7, x, y + s * 0.02, {
        speed: 300 + turned * 90,
        up: 0.35,
        cols: [trim, [255, 250, 220]],
        size: 6,
        life: 0.75,
      });
      if (turned === box.turns) {
        ask.hidden = true;
        sfx.strain();
        setTimeout(() => me === run && phase === 'work' && go('burst'), 430);
      }
    }
    $('b_turn').onclick = work;
    cv.onpointerdown = work;
    $('b_skip').onclick = () => {
      if (phase === 'won') return;
      sfx.hush();
      bits = [];
      go('won');
    };

    // ---- The prize ----
    function result() {
      const p = prizes[nth],
        c = rgb(p.col || RANKS[p.rank]);
      light = c;
      ask.hidden = $('b_skip').hidden = true;
      el.style.setProperty('--t', p.col || RANKS[p.rank]);
      won.hidden = false;
      won.className = 'won r' + p.rank;
      won.innerHTML = `<canvas id="prize" width="460" height="460" role="img" aria-label="${p.name}"></canvas><div class="facts"><div role="status"><em class="tier">${p.kicker ?? Object.values(OUTFITS.TIERS)[p.rank].name}</em><h2>${p.name}</h2></div>${p.html || ''}<div class="row"></div></div>`;
      viewer.show($('prize'), p.look.model, {
        zoom: 0.235,
        up: 0.42,
        ...p.look,
        kick: calm ? 0 : 17 + p.rank * 4,
      });
      const row = won.querySelector('.row');
      p.buttons.forEach(([id, text, fn, main], i) => {
        const b = document.createElement('button');
        b.id = id;
        b.textContent = text;
        if (main) b.className = 'go';
        b.onclick = () => fn(b);
        row.append(b);
        if (!i) b.focus({ preventScroll: true });
      });
      sfx.jackpot(p.rank);
      if (calm) return;
      const [x, y] = heart();
      bloom = Math.max(bloom, 0.5 + p.rank * 0.09);
      jolt(8 + p.rank * 5);
      thump(0.5 + p.rank * 0.12, 160 + p.rank * 110);
      const party = [c, mix(c, [255, 255, 255], 0.55), [255, 243, 207], trim];
      chips(34 + p.rank * 38, x, y, {
        speed: 520 + p.rank * 130,
        up: 0.35,
        cols: party,
        size: 9 + p.rank * 1.4,
        life: 1.7 + p.rank * 0.25,
      });
      for (let i = 0; i <= Math.min(2, p.rank); i++)
        setTimeout(() => me === run && wave(x, y, c, 1 + i * 0.3, 24 - i * 6), i * 130);
      rain = p.rank > 2 ? 2 + p.rank * 0.9 : 0;
      flare = 0;
      const cell = won.querySelector('.cell.new');
      if (cell)
        setTimeout(() => {
          if (me !== run || !cell.isConnected) return;
          cell.classList.add('in');
          sfx.cell();
          thump(0.25, 40);
        }, 1050);
    }
    // the middle of the bee
    const heart = () => {
      const b = $('prize')?.getBoundingClientRect(),
        o = el.getBoundingClientRect();
      return b ? [b.left - o.left + b.width / 2, b.top - o.top + b.height / 2] : [W / 2, H * 0.4];
    };

    // ==== Drawing ====
    function frame(now) {
      if (me !== run || !el.isConnected) return stop();
      requestAnimationFrame(frame);
      const real = now - last,
        dt = clamp(real / 1000, 0, 0.04);
      last = now;
      // draws at a lower resolution on devices that can't keep up
      if (real > 27 && sharp === 1 && !document.hidden && ++slowFrames > 24) {
        sharp = 0.62;
        fit();
      }
      if (el.clientWidth !== W || el.clientHeight !== H) fit();
      const t = (now - at) / 1000;
      if (!calm) {
        if (phase === 'drop') {
          if (!landed && t > 0.42) {
            landed = true;
            const { x, y, s } = place();
            sfx.land();
            jolt(15);
            thump(0.8, 130);
            for (const d of [0, Math.PI])
              chips(13, x, y + s * 0.3, { speed: 460, up: 0.12, wide: 0.7, turn: d, size: 8, life: 0.8 });
            wave(x, y + s * 0.3, trim, 0.7, 12);
          }
          if (t > (quick ? 0.72 : 0.95)) go('work');
        }
        // nobody gets stuck: the key turns by itself after a while
        if (phase === 'work' && turned < box.turns && now - Math.max(at, kickAt) > 2600) work();
        if ((phase === 'work' || (phase === 'drop' && landed)) && ahead.length && now - bakedAt > 70) {
          bakedAt = now;
          pose(...ahead.shift());
        }
        if (phase === 'burst' && t > (reel ? 0.95 : 0.7)) go(reel ? 'spin' : 'won');
        if (phase === 'spin') spin(t);
        if (phase === 'snap') {
          pos += (reel.win - pos) * Math.min(1, dt * 22);
          if (t > 0.46) go('climb');
        }
        if (phase === 'climb') {
          const gap = 0.21;
          while (hits <= prizes[0].rank && t > hits * gap) {
            sfx.climb(hits);
            light = rgb(RANKS[hits]);
            wave(W / 2, reelY(), light, 0.55 + hits * 0.12, 14 + hits * 3);
            chips(8 + hits * 5, W / 2, reelY(), {
              speed: 380 + hits * 70,
              up: 0.2,
              cols: [light, [255, 255, 255]],
              size: 7,
              life: 0.8,
            });
            jolt(4 + hits * 2.5);
            thump(0.3 + hits * 0.14, 60);
            hits++;
          }
          if (t > prizes[0].rank * gap + 0.34) go('won');
        }
      }
      paint(now, t, dt);
    }
    function spin(t) {
      const wind = 0.26,
        ms = SPIN / 1000;
      if (t < wind) pos = FROM - 0.55 * Math.sin((t / wind) * 1.571);
      else {
        const q = clamp((t - wind) / (ms - wind));
        pos = FROM - 0.55 + (reel.win + reel.off - FROM + 0.55) * (1 - (1 - q) ** 4.3);
        if (q === 1) return go('snap');
      }
      const here = Math.floor(pos + 0.5);
      if (here !== tick && t > wind) {
        tick = here;
        const slow = clamp(1 - reel.speed / 9),
          x = reel.cards[here];
        sfx.reel([slow, Object.keys(OUTFITS.TIERS).indexOf(x.tier)]);
        swing -= 9 + 7 * slow;
        if (slow > 0.72) {
          jolt(1.5 + 2 * slow);
          thump(0.2 * slow, 24);
        }
      }
    }
    function crate(now, t) {
      const { x, y, s } = place(),
        up = ['spin', 'snap', 'climb'].includes(phase);
      let dy = 0,
        sx = 1,
        sy = 1,
        tilt = 0,
        near = 0,
        open = 0;
      if (phase === 'drop') {
        const f = clamp(t / 0.42);
        dy = -(1 - f * f) * (H * 0.75 + s * 0.4);
        tilt = (1 - f) * -0.7;
        const e = t > 0.42 ? Math.exp(-(t - 0.42) * 7.5) * Math.cos((t - 0.42) * 21) : -0.35 * f;
        sx = 1 + 0.2 * e;
        sy = 1 - 0.24 * e;
      }
      if (phase === 'work') {
        const since = (now - kickAt) / 1000,
          e = Math.exp(-since * 8) * Math.cos(since * 24),
          n = turned / box.turns;
        near = clamp(t / 0.2);
        turn += (turned - turn) * 0.3;
        dy = -Math.abs(Math.sin(Math.min(1, since / 0.26) * Math.PI)) * 13 * turned;
        sx = 1 + 0.07 * e * turned * 0.6;
        sy = 1 - 0.09 * e * turned * 0.6;
        tilt = Math.sin(now / 21) * 0.006 * n * (turned === box.turns ? 3 : 1);
        open = 0.0625 * Math.min(2, turned);
      }
      if (phase === 'burst') {
        open = back_(clamp(t / 0.24));
        dy = -Math.sin(clamp(t / 0.4) * Math.PI) * 34;
        const e = Math.exp(-t * 7) * Math.cos(t * 20);
        sx = 1 - 0.13 * e;
        sy = 1 + 0.17 * e;
        near = 1;
      }
      if (up) open = 1;
      // the light inside
      const glowing = phase === 'work' ? turned / box.turns : phase === 'burst' ? 1 : up ? 0.75 : 0;
      SCENERY.blob(g, x, y + s * 0.3, s * 0.44 * (1 + dy / H), s * 0.09, 'rgba(0,14,12,.45)');
      if (glowing) shine(x, y + dy - s * 0.06, s * (0.5 + 0.42 * glowing), light, glowing * 0.9);
      if (phase === 'burst' || up)
        beam(x, y + dy - s * 0.07, s * 0.27, now, phase === 'burst' ? clamp(t / 0.2) : 1);
      const img = pose(open, turn, near);
      g.save();
      g.translate(x, y + dy + s * 0.3);
      g.rotate(tilt);
      g.scale(sx, sy);
      const z = s / ROOM; // the picture has room around the box for an open lid
      g.drawImage(img, -z / 2, -z * 0.5 - s * 0.3, z, z);
      g.restore();
      // slits of light escape as it gives way
      if (phase === 'work' && turned) {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < turned * 4; i++) {
          const a = -1.571 + Math.sin(i * 7.3 + now / 900) * 1.25,
            l = s * (0.3 + 0.16 * turned) * (0.6 + 0.4 * Math.sin(now / 130 + i * 2.1));
          const q = g.createRadialGradient(x, y + dy - s * 0.02, 0, x, y + dy - s * 0.02, l);
          q.addColorStop(0, css(mix(trim, [255, 250, 220], 0.5), 0.3));
          q.addColorStop(1, css(trim, 0));
          g.fillStyle = q;
          g.beginPath();
          g.moveTo(x, y + dy - s * 0.02);
          g.lineTo(x + Math.cos(a - 0.05) * l, y + dy + Math.sin(a - 0.05) * l);
          g.lineTo(x + Math.cos(a + 0.05) * l, y + dy + Math.sin(a + 0.05) * l);
          g.fill();
        }
        g.globalCompositeOperation = 'source-over';
      }
    }
    function shine(x, y, r, c, a) {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, css(mix(c, [255, 255, 230], 0.6), a));
      q.addColorStop(0.35, css(c, a * 0.5));
      q.addColorStop(1, css(c, 0));
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // the light that pours out of an open box
    function beam(x, y, w, now, a) {
      const top = -20,
        wide = w * 3.1;
      for (const [k, v] of [
        [1, 0.2],
        [0.62, 0.22],
        [0.3, 0.28],
      ]) {
        const s = 1 + 0.05 * Math.sin(now / 240 + k * 9),
          q = g.createLinearGradient(0, y, 0, top);
        q.addColorStop(0, css(mix(light, [255, 250, 215], 0.6), v * a));
        q.addColorStop(1, css(light, 0));
        g.fillStyle = q;
        g.beginPath();
        g.moveTo(x - w * k, y);
        g.lineTo(x + w * k, y);
        g.lineTo(x + wide * k * s, top);
        g.lineTo(x - wide * k * s, top);
        g.fill();
      }
    }
    function drum(now, t) {
      const y = reelY(),
        tw = Math.min(158, W * 0.36, H * 0.3),
        th = tw * 1.2,
        R = Math.max(780, W * 0.66),
        step = (tw + 12) / R,
        grow = phase === 'burst' ? back_(clamp((t - 0.45) / 0.45)) : 1;
      if (phase === 'burst' && t < 0.45) return;
      const alone = phase === 'climb' ? clamp(t / 0.18) : 0,
        h2 = (th / 2 + 20) * grow;
      g.save();
      g.globalAlpha = 1 - alone;
      g.fillStyle = 'rgba(4,20,18,.86)';
      g.fillRect(-60, y - h2, W + 120, h2 * 2);
      for (const d of [-1, 1]) {
        const e = y + d * h2;
        g.fillStyle = '#23120a';
        g.fillRect(-60, e - 9, W + 120, 18);
        g.fillStyle = css(trim);
        g.fillRect(-60, e - 6, W + 120, 12);
        g.fillStyle = 'rgba(255,255,255,.45)';
        g.fillRect(-60, e - 6, W + 120, 4);
      }
      g.restore();
      const mid = Math.round(pos),
        far = Math.ceil(1.35 / step),
        blur = phase === 'spin' ? clamp((reel.speed - 11) / 20) : 0;
      for (let d = far; d >= 0; d--)
        for (const sgn of d ? [-1, 1] : [1]) {
          const i = mid + d * sgn,
            x = reel.cards[i];
          if (!x) continue;
          const a = (i - pos) * step;
          if (Math.abs(a) > 1.4) continue;
          const cos = Math.cos(a),
            near = clamp(1 - Math.abs(i - pos)),
            hot = i === reel.win && (phase === 'snap' || phase === 'climb'),
            bump = hot
              ? 0.16 +
                0.1 *
                  Math.exp(-(phase === 'climb' ? (t * 1000) % 210 : t * 1000) / 70) *
                  (phase === 'climb' ? 1.8 : 1)
              : 0,
            z = (0.86 + 0.14 * cos + near * 0.09 + bump) * grow,
            w = tw * cos * z,
            h = th * z,
            X = W / 2 + Math.sin(a) * R + (hot ? 0 : Math.sign(i - pos) * alone * alone * W);
          g.globalAlpha = clamp(
            cos ** 2.4 * (0.76 + 0.24 * near) * (hot ? 1 : 1 - alone) * (phase === 'snap' && !hot ? 0.55 : 1),
          );
          if (blur) {
            const keep = g.globalAlpha;
            g.globalAlpha = keep * (1 - 0.45 * blur);
            g.drawImage(card(x), X - w / 2, y - h / 2, w, h);
            g.globalAlpha = keep * 0.3 * blur;
            for (const o of [-0.34, 0.34]) g.drawImage(card(x), X - w / 2 + o * tw, y - h / 2, w, h);
          } else g.drawImage(card(x), X - w / 2, y - h / 2, w, h);
          if (hot) {
            g.globalAlpha = 1;
            g.lineWidth = 6;
            g.strokeStyle = phase === 'climb' ? css(mix(light, [255, 255, 255], 0.35)) : '#fff';
            const u = w / 2,
              v = h / 2,
              c = w * 0.087;
            g.beginPath();
            for (const [p, q] of [
              [c - u, -v],
              [u - c, -v],
              [u, c - v],
              [u, v - c],
              [u - c, v],
              [c - u, v],
              [-u, v - c],
              [-u, c - v],
            ])
              g.lineTo(X + p, y + q);
            g.closePath();
            g.stroke();
          }
        }
      g.globalAlpha = 1 - alone;
      // the marker flicks as each card goes past
      for (const d of [-1, 1]) {
        g.save();
        g.translate(W / 2, y + d * (h2 + 15));
        g.scale(1, -d);
        g.rotate(d < 0 ? needle : -needle * 0.5);
        g.fillStyle = '#23120a';
        g.beginPath();
        g.moveTo(-23, -4);
        g.lineTo(23, -4);
        g.lineTo(0, 47);
        g.fill();
        g.fillStyle = '#ffb81f';
        g.beginPath();
        g.moveTo(-17, 0);
        g.lineTo(17, 0);
        g.lineTo(0, 38);
        g.fill();
        g.fillStyle = '#ffe07a';
        g.beginPath();
        g.moveTo(-17, 0);
        g.lineTo(0, 0);
        g.lineTo(0, 38);
        g.fill();
        g.restore();
      }
      g.globalAlpha = 1;
    }
    function rays(now, x, y, c, a) {
      const n = 14,
        far = Math.hypot(W, H);
      g.save();
      g.translate(x, y);
      g.rotate(calm ? 0.1 : now / 5200);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, far * 0.62);
      q.addColorStop(0, css(mix(c, [255, 255, 255], 0.3), a));
      q.addColorStop(1, css(c, 0));
      g.fillStyle = q;
      for (let i = 0; i < n; i++) {
        const b = (i / n) * 2 * Math.PI,
          w = i % 2 ? 0.1 : 0.17;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(b - w) * far, Math.sin(b - w) * far);
        g.lineTo(Math.cos(b + w) * far, Math.sin(b + w) * far);
        g.fill();
      }
      g.restore();
    }
    function paint(now, t, dt) {
      g.setTransform(K, 0, 0, K, 0, 0);
      g.drawImage(ground, 0, 0, W, H);
      if (phase === 'spin') {
        reel.speed = Math.abs(pos - (reel.was ?? pos)) / Math.max(dt, 0.001);
        reel.was = pos;
      }
      const slow =
        phase === 'spin' && t > 0.6 ? clamp(1 - reel.speed / 7) : ['snap', 'climb'].includes(phase) ? 1 : 0;
      if (phase === 'spin' && slow > 0.25) {
        const c = rgb(OUTFITS.TIERS[reel.cards[Math.round(pos)].tier].col);
        light = mix(light, c, Math.min(1, dt * 7));
      }
      swing += (-needle * 420 - swing * 17) * dt;
      needle = clamp(needle + swing * dt, -0.55, 0.55);
      shake *= Math.exp(-dt * 8.5);
      const zoom = 1 + 0.13 * slow * slow * (W < 600 ? 0.6 : 1);
      g.save();
      g.translate(W / 2 + rnd(shake, -shake), reelY() + rnd(shake, -shake));
      g.scale(zoom, zoom);
      g.translate(-W / 2, -reelY());
      if (phase === 'won') {
        const [x, y] = heart(),
          p = prizes[nth],
          a = calm ? 1 : clamp(t / 0.3);
        rays(now, x, y, light, (0.2 + p.rank * 0.07) * a);
        shine(x, y, Math.min(W, H) * (0.4 + p.rank * 0.04), light, 0.62 * a);
      } else {
        crate(now, t);
        if (reel && phase !== 'drop' && phase !== 'work') drum(now, t);
      }
      g.restore();

      for (const r of rings) {
        r.t += dt * 1.5;
        const e = 1 - (1 - clamp(r.t)) ** 3,
          s = e * Math.min(W, H) * 0.75 * r.far;
        g.save();
        g.translate(r.x, r.y);
        g.rotate(0.52);
        g.scale(s, s);
        g.lineWidth = (r.wide * (1 - e) + 0.5) / Math.max(1, s);
        g.strokeStyle = css(mix(r.c, [255, 255, 255], 0.35), 1 - e);
        g.stroke(HEX);
        g.restore();
      }
      rings = rings.filter((r) => r.t < 1);

      // time crawls for a moment when something great lands
      const rank = phase === 'won' ? prizes[nth].rank : 0,
        pace = dt * (rank > 2 && t < 0.55 ? 0.22 + t * 0.9 : 1);
      if (phase === 'won' && !calm) party(t, dt, rank);
      for (const b of bits) {
        b.t += pace;
        b.vx *= Math.exp(-pace * 1.5);
        b.vy = b.vy * Math.exp(-pace * 1.5) + 760 * pace;
        b.x += b.vx * pace;
        b.y += b.vy * pace;
        b.r += b.vr * pace;
        b.f += b.vf * pace;
        const z = b.z * Math.min(1, (b.l - b.t) * 3);
        if (z <= 0) continue;
        g.setTransform(K, 0, 0, K, b.x * K, b.y * K);
        g.rotate(b.r);
        g.scale(z, z * Math.cos(b.f));
        g.fillStyle = css(b.c);
        g.fill(HEX);
        g.fillStyle = 'rgba(255,255,255,.3)';
        g.fill(HALF);
      }
      bits = bits.filter((b) => b.t < b.l && b.y < H + 40);
      g.setTransform(K, 0, 0, K, 0, 0);
      if (slow > 0.05) {
        const q = g.createRadialGradient(
          W / 2,
          reelY(),
          Math.min(W, H) * 0.24,
          W / 2,
          reelY(),
          Math.max(W, H) * 0.62,
        );
        q.addColorStop(0, 'rgba(3,12,11,0)');
        q.addColorStop(1, `rgba(3,12,11,${0.72 * slow})`);
        g.fillStyle = q;
        g.fillRect(0, 0, W, H);
      }
      // one soft flash. It never repeats quickly, so it is easy on the eyes
      if (bloom > 0.01) {
        g.fillStyle = css(mix(light, [255, 252, 235], 0.7), Math.min(0.8, bloom));
        g.fillRect(0, 0, W, H);
        bloom *= Math.exp(-dt * 5.5);
      }
    }
    // legendary and mythic prizes get fireworks and falling gold
    function party(t, dt, rank) {
      if (t > rain) return;
      const c = [light, mix(light, [255, 255, 255], 0.6), [255, 210, 58]];
      if (Math.random() < dt * 34) chips(1, rnd(W), -12, { speed: 60, up: -1, cols: c, size: 11, life: 4 });
      flare -= dt;
      if (flare > 0 || t < 0.5) return;
      flare = 0.62 - rank * 0.05;
      const x = rnd(W * 0.9, W * 0.1),
        y = rnd(H * 0.55, H * 0.1);
      sfx.pop();
      chips(22, x, y, { speed: 380, up: 0.15, cols: c, size: 7, life: 1 });
      wave(x, y, light, 0.24, 7);
    }
    function stop() {
      if (gone) return;
      gone = true;
      if (me !== run) return;
      sfx.hush();
      on = false;
      levels();
    }
    const api = {
      // on to the next prize from the same box
      next() {
        nth++;
        go('won');
      },
      last: () => nth >= prizes.length - 1,
    };
    fit();
    reel?.cards.forEach(card);
    if (reel) reel.speed = 0;
    if (calm || M.quick) go('won');
    else {
      $('b_skip').focus({ preventScroll: true });
      go('drop');
    }
    quick = true;
    requestAnimationFrame(frame);
    return api;
  }
  return {
    show,
    get on() {
      return on;
    },
    // Leaves without waiting for a frame, so the page behind can be drawn at once
    close() {
      run++;
      on = false;
      sfx.hush();
      levels();
      $('show')?.remove();
      for (const c of $('ov').children) c.inert = false;
    },
  };
})();
