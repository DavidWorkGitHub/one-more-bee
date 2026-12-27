// The scene before each boss: a short play, and then its name in big letters with all its power showing.
//
//   play   what happens, second by second. s has the painters to use, and s.at(time, fn) does something once
//   pre    how long that takes. After it, every boss gets the same grand card
//
// The pictures are the clips from bossacts.js, drawn while the player was choosing an upgrade. Any key or tap skips it,
// it gets shorter once it has been seen a few times, and Settings can switch it off.

const CARD = 2.6, // seconds the name stays up
  OFTEN = 3; // after this many times a boss only shows its card
const cutscene = (() => {
  const { ring, mix, rgb } = SCENERY;
  const css = (c, a = 1) => `rgba(${c.map((v) => v | 0)},${a})`;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (p) => ((p = clamp(p)), p * p * (3 - 2 * p));
  const out = (p) => 1 - (1 - clamp(p)) ** 3;
  const over = (p) => ((p = clamp(p) - 1), 1 + 2.7 * p ** 3 + 1.7 * p ** 2); // a little too far, then back
  const dice = (n) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  let on = false,
    s = null,
    turn = 0;

  // ==== Painters ====
  let g, W, H, B, col, hot;
  let tinted = null;
  function tint(img, c) {
    tinted ??= document.createElement('canvas');
    tinted.width = tinted.height = 220;
    const q = tinted.getContext('2d');
    q.drawImage(img, 0, 0, 220, 220);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = c;
    q.fillRect(0, 0, 220, 220);
    return tinted;
  }
  // One picture of the boss. at is seconds into the clip, or p from 0 to 1. Without its clips there is a still one
  function shot(name, at, p) {
    const [who, clip] = name.includes('.') ? name.split('.') : [s.kind, name],
      c = ACTS[who][clip];
    if (!c) return [bakery.get('frames', who)[0], 1];
    let i = p !== undefined ? Math.floor(p * c.n) : Math.floor((at * 1000) / (c.ms || 70));
    if (p === undefined) i = c.once && i >= c.n ? c.n - (c.hold || 1) + ((i - c.n) % (c.hold || 1)) : i % c.n;
    const img = acting.pic(who, clip, clamp(i, 0, c.n - 1));
    return img ? [img, SHOT[who][2]] : [bakery.get('frames', who)[0], 1];
  }
  function actor(name, at, x, y, size, o = {}) {
    const [img, room] = shot(name, at, o.p),
      S = size * room;
    g.save();
    g.translate(x, y);
    g.rotate(o.rot || 0);
    g.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
    g.globalAlpha = o.a ?? 1;
    if (!o.only) g.drawImage(img, -S / 2, -S / 2, S, S);
    if (o.dark) {
      g.globalAlpha *= o.dark;
      g.drawImage(tint(img, o.only || '#0a0714'), -S / 2, -S / 2, S, S);
    }
    g.restore();
    g.globalAlpha = 1;
  }
  const poly = (pts, c) => {
    g.fillStyle = c;
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x, y);
    g.fill();
  };
  // An animal or a plant that already has a picture
  const pic = (img, x, y, size, o = {}) => {
    g.save();
    g.translate(x, y);
    g.rotate(o.rot || 0);
    g.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
    g.globalAlpha = o.a ?? 1;
    g.drawImage(img, -size / 2, -size / 2, size, size);
    g.restore();
    g.globalAlpha = 1;
  };
  function words(str, x, y, px, c = '#fff3cf', o = {}) {
    g.save();
    g.font = `400 ${px}px ${o.plain ? 'Figtree,system-ui,sans-serif' : 'Caprasimo,Georgia,serif'}`;
    if (o.plain) g.font = '700 ' + g.font.replace(/^\d+ /, '');
    const wide = g.measureText(str).width,
      k = (o.max ? Math.min(1, o.max / wide) : 1) * (o.scale || 1);
    g.translate(x, y);
    g.rotate(o.rot || 0);
    g.scale(k, k);
    g.textAlign = o.align || 'center';
    g.globalAlpha = o.a ?? 1;
    g.lineJoin = 'round';
    if (o.edge !== 0) {
      g.lineWidth = o.edge || px * 0.2;
      g.strokeStyle = o.ink || '#160a12';
      g.strokeText(str, 0, 0);
    }
    g.fillStyle = c;
    g.fillText(str, 0, 0);
    g.restore();
    g.globalAlpha = 1;
  }
  // Somebody says something. left puts the point of the bubble on the left
  function bubble(str, x, y, p = 1, left = true) {
    if (p <= 0) return;
    const px = clamp(W / 26, 15, 25);
    g.save();
    g.font = `700 ${px}px Figtree,system-ui,sans-serif`;
    const w = g.measureText(str).width + px * 1.7,
      h = px * 2.1,
      cut = px * 0.6,
      k = over(p * 1.6);
    x = clamp(x, w / 2 + 8, W - w / 2 - 8);
    g.translate(x, y);
    g.scale(k, k);
    poly(
      [
        [-w / 2 + cut, -h],
        [w / 2 - cut, -h],
        [w / 2, -h + cut],
        [w / 2, -cut],
        [w / 2 - cut, 0],
        [left ? -w * 0.1 : w * 0.24, 0],
        [left ? -w * 0.28 : w * 0.34, px * 0.8],
        [left ? -w * 0.26 : w * 0.12, 0],
        [-w / 2 + cut, 0],
        [-w / 2, -cut],
        [-w / 2, -h + cut],
      ],
      '#fff6e0',
    );
    g.fillStyle = '#2a1a22';
    g.textAlign = 'center';
    g.fillText(str, 0, -h * 0.34);
    g.restore();
  }
  // The player's own bees, who can't believe what they are seeing. fear goes from 0 to 1
  function crowd(t, fear = 0, x = W * 0.2, y = H * 0.8, n = 5) {
    const size = clamp(B * 0.15, 40, 74);
    for (let i = 0; i < n; i++) {
      const X =
          x +
          Math.cos(i * 2.4) * size * (0.95 - fear * 0.35) +
          (fear ? (dice(i + Math.floor(t * 30)) - 0.5) * 5 * fear : 0),
        Y = y + Math.sin(i * 2.4) * size * 0.5 + Math.sin(t * 5 + i * 1.7) * 5;
      pic(beeS[Math.floor(t * 25 + i) % 3], X, Y, size);
    }
  }
  const flash = (a, c = '#ffffff') => {
    if (a <= 0) return;
    g.globalAlpha = clamp(a);
    g.fillStyle = c;
    g.fillRect(-60, -60, W + 120, H + 120);
    g.globalAlpha = 1;
  };
  const shadow = (x, y, w, a = 0.4) => ell(g, x, y, w, w * 0.16, `rgba(0,0,0,${a})`);
  // Where the show happens: a sky, a line of trees and a dark field
  function stage({ sky, field, trees = '#0d0a18', moon, snow }) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(W / 2);
    c.height = Math.ceil(H / 2);
    const q = c.getContext('2d'),
      w = c.width,
      h = c.height,
      line = h * 0.7,
      cell = Math.max(30, w / 22),
      [a, b] = sky.map(rgb),
      [d, e] = field.map(rgb);
    SCENERY.mesh(q, -20, -20, w + 40, line + 50, cell, (_, y) => mix(a, b, clamp(y / line)), 0.07, 5);
    if (moon) {
      const r = Math.min(w, h) * 0.11;
      for (const [k, o] of [
        [1.8, 0.1],
        [1.35, 0.14],
        [1, 1],
      ]) {
        q.fillStyle = css(rgb(moon), o);
        q.beginPath();
        for (const [x, y] of ring(16, r * k)) q.lineTo(w * 0.74 + x, h * 0.2 + y);
        q.fill();
      }
    }
    for (const [low, k, sc] of [
      [0, 0.55, 1],
      [5, 1, 1.35],
    ])
      for (let i = -1; i < 26; i++) {
        const x = (i / 24) * w + dice(i + low) * 14,
          tall = h * (0.09 + 0.1 * dice(i * 3 + low)) * sc,
          half = tall * 0.24;
        q.fillStyle = css(mix(rgb(trees), b, 1 - k), 1);
        for (let j = 0; j < 3; j++) {
          q.beginPath();
          q.moveTo(x - half * (1 - j * 0.24), line + 4 + low - tall * j * 0.27);
          q.lineTo(x, line + 4 + low - tall * (0.5 + j * 0.25));
          q.lineTo(x + half * (1 - j * 0.24), line + 4 + low - tall * j * 0.27);
          q.fill();
        }
      }
    SCENERY.mesh(
      q,
      -20,
      line,
      w + 40,
      h - line + 30,
      cell,
      (_, y) => mix(d, e, clamp((y - line) / (h - line))),
      0.09,
      8,
    );
    if (snow) s.snowing = true;
    return c;
  }
  const snowfall = (t, n = 60) => {
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < n; i++) {
      const y = ((dice(i) + t * (0.12 + dice(i + 50) * 0.16)) % 1.05) * H,
        x = dice(i + 9) * W + Math.sin(t * 1.3 + i) * 18,
        r = 1.5 + dice(i + 3) * 2.6;
      g.fillRect(x, y, r, r);
    }
  };

  // ==== Aura ====
  // Flames from the ground, light behind, the boss outlined in its own colour, sparks, stones that forget to fall, and
  // lightning. power goes from 0 to 1. Drawn in two halves, one behind the boss and one in front
  function flames(x, y, size, t, power, front) {
    const n = 22;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        near = Math.sin(a) > 0;
      if (near !== front) continue;
      const bx = x + Math.cos(a) * size * 0.42,
        by = y + size * 0.31 + Math.sin(a) * size * 0.09,
        lick = 0.6 + 0.4 * Math.sin(t * (7 + dice(i) * 6) + i * 2.1),
        tall = size * (front ? 0.2 : 0.62) * (0.55 + dice(i + 7) * 0.6) * lick * power,
        w = size * 0.075 * (0.8 + dice(i + 4) * 0.6),
        tip = bx + (bx - x) * 0.12 + Math.sin(t * 5 + i) * w * 0.9;
      for (const [k, c, o] of [
        [1, col, 0.34],
        [0.6, hot, 0.4],
      ]) {
        g.fillStyle = css(c, o * power * (front ? 0.7 : 1));
        g.beginPath();
        g.moveTo(bx - w * k, by);
        g.quadraticCurveTo(bx - w * k * 0.9, by - tall * k * 0.55, tip, by - tall * k);
        g.quadraticCurveTo(bx + w * k * 0.9, by - tall * k * 0.45, bx + w * k, by);
        g.fill();
      }
    }
    g.globalCompositeOperation = 'source-over';
  }
  function aura(name, at, x, y, size, t, power, o = {}) {
    const calm = still.matches,
      beat = calm ? 1 : 1 + 0.05 * Math.sin(t * 9),
      glow = g.createRadialGradient(x, y, 0, x, y, size * 0.92 * beat);
    glow.addColorStop(0, css(hot, 0.62 * power));
    glow.addColorStop(0.35, css(col, 0.42 * power));
    glow.addColorStop(1, css(col, 0));
    g.fillStyle = glow;
    g.fillRect(x - size, y - size, size * 2, size * 2);
    shadow(x, y + size * 0.36, size * 0.44, 0.45);
    flames(x, y, size, t, power, false);
    // the ground can't take it
    g.strokeStyle = css(hot, 0.7 * power);
    g.lineWidth = Math.max(2, size * 0.007);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      let px = x + Math.cos(a) * size * 0.2,
        py = y + size * 0.36 + Math.sin(a) * size * 0.05;
      g.beginPath();
      g.moveTo(px, py);
      for (let k = 1; k < 4; k++) {
        const b = a + (dice(i * 5 + k) - 0.5) * 1.1;
        px += Math.cos(b) * size * 0.11 * power;
        py += Math.sin(b) * size * 0.034 * power;
        g.lineTo(px, py);
      }
      g.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const p = (dice(i + 20) + t * (0.16 + dice(i) * 0.2)) % 1,
        r = size * (0.014 + dice(i + 2) * 0.022),
        X = x + (dice(i + 31) - 0.5) * size * 1.25,
        Y = y + size * 0.4 - p * size * 0.85;
      g.save();
      g.translate(X, Y);
      g.rotate(t * (dice(i) - 0.5) * 5 + i);
      g.globalAlpha = Math.sin(p * Math.PI) * power;
      poly(ring(5, r), '#2b2430');
      poly(ring(5, r).slice(2, 5), css(mix(col, [40, 30, 44], 0.5)));
      g.restore();
    }
    g.globalAlpha = 1;
    for (const [k, a] of [
      [1.13, 0.2],
      [1.08, 0.3],
      [1.035, 0.55],
    ])
      actor(name, at, x, y - size * 0.012 * (k - 1) * 40, size * (1 + (k - 1) * beat), {
        ...o,
        only: css(k < 1.05 ? hot : col),
        dark: 1,
        a: a * power,
      });
    actor(name, at, x, y, size, o);
    flames(x, y, size, t, power, true);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 30; i++) {
      const p = (dice(i + 60) + t * (0.35 + dice(i + 61) * 0.5)) % 1,
        X = x + (dice(i + 62) - 0.5) * size * (1.05 - p * 0.3) + Math.sin(t * 3 + i) * 8,
        Y = y + size * 0.36 - p * size * 0.95,
        r = size * 0.011 * (1 - p) + 1;
      g.fillStyle = css(i % 3 ? hot : [255, 255, 255], (1 - p) * power);
      g.fillRect(X, Y, r, r * 1.9);
    }
    g.globalCompositeOperation = 'source-over';
    if (calm) return;
    // lightning, a few times a second at most
    const strike = Math.floor(t * 8);
    if (dice(strike) < 0.5)
      for (let i = 0; i < 2; i++) {
        const a = dice(strike * 3 + i) * Math.PI * 2;
        let px = x + Math.cos(a) * size * 0.3,
          py = y + Math.sin(a) * size * 0.3;
        g.beginPath();
        g.moveTo(px, py);
        for (let k = 0; k < 5; k++) {
          const b = a + (dice(strike + i * 9 + k) - 0.5) * 2;
          px += Math.cos(b) * size * 0.07;
          py += Math.sin(b) * size * 0.07;
          g.lineTo(px, py);
        }
        for (const [w, c] of [
          [size * 0.018, css(col, 0.6 * power)],
          [size * 0.006, `rgba(255,255,255,${power})`],
        ]) {
          g.lineWidth = w;
          g.strokeStyle = c;
          g.stroke();
        }
      }
  }

  // ==== The card at the end ====
  function card(t) {
    const tall = W < H * 0.95,
      size = tall ? Math.min(W * 1.12, H * 0.62) : Math.min(H * 0.92, W * 0.62),
      calm = still.matches,
      x = tall ? W * 0.5 : W * 0.66,
      y = tall ? H * 0.4 : H * 0.47,
      n = 26,
      far = Math.hypot(W, H),
      { name, title, line } = s.show,
      land = calm ? 1 : clamp(t / 0.16);
    // rays from behind the boss
    g.fillStyle = css(mix(col, [8, 5, 14], 0.82));
    g.fillRect(-60, -60, W + 120, H + 120);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (calm ? 0 : t * 0.16),
        w = 0.07 + 0.05 * dice(i);
      poly(
        [
          [x, y],
          [x + Math.cos(a - w) * far, y + Math.sin(a - w) * far],
          [x + Math.cos(a + w) * far, y + Math.sin(a + w) * far],
        ],
        css(mix(col, [8, 5, 14], i % 2 ? 0.55 : 0.68)),
      );
    }
    const dark = g.createLinearGradient(0, H * 0.5, 0, H);
    dark.addColorStop(0, 'rgba(8,4,14,0)');
    dark.addColorStop(1, 'rgba(8,4,14,.9)');
    g.fillStyle = dark;
    g.fillRect(-60, 0, W + 120, H + 60);
    const zoom = 1 + (1 - out(t / 0.45)) * 0.5 + t * 0.018;
    aura(ACTS[s.kind].hero ? 'hero' : 'move', t, x, y, size * zoom * (s.show.big || 1), s.t, out(t / 0.5));
    // a band in its colour, and the name stamped on top
    const by = tall ? H * 0.73 : H * 0.76,
      bh = clamp(H * 0.13, 58, 120),
      slide = (1 - out(t / 0.3)) * W * 1.3,
      px = clamp(Math.min(W / 8.5, H / 7), 34, 92),
      left = tall ? W / 2 : W * 0.055,
      align = tall ? 'center' : 'left',
      max = tall ? W * 0.92 : W * 0.86;
    g.save();
    g.translate(slide, 0);
    poly(
      [
        [-80, by - bh * 0.42],
        [W + 80, by - bh * 0.72],
        [W + 80, by + bh * 0.36],
        [-80, by + bh * 0.62],
      ],
      '#120a18',
    );
    poly(
      [
        [-80, by - bh * 0.32],
        [W + 80, by - bh * 0.62],
        [W + 80, by + bh * 0.26],
        [-80, by + bh * 0.52],
      ],
      css(mix(col, [20, 8, 18], 0.18)),
    );
    poly(
      [
        [-80, by - bh * 0.32],
        [W * 0.42, by - bh * 0.45],
        [W * 0.2, by + bh * 0.44],
        [-80, by + bh * 0.52],
      ],
      'rgba(255,255,255,.12)',
    );
    g.restore();
    const hit = clamp((t - 0.1) / 0.14);
    if (hit > 0 || calm)
      words(name, left, by + px * 0.27, px, '#fff6dc', {
        align,
        max,
        rot: -0.018,
        scale: calm
          ? 1
          : 2.3 - 1.3 * hit + 0.05 * Math.max(0, Math.sin((t - 0.24) * 26)) * Math.exp(-(t - 0.24) * 9),
        a: calm ? 1 : hit,
        edge: px * 0.24,
      });
    words(title, left, by - bh * 0.72, clamp(px * 0.36, 17, 30), css(mix(hot, [255, 255, 255], 0.35)), {
      align,
      max,
      a: clamp((t - 0.34) * 5),
      rot: -0.018,
    });
    const said = line.slice(0, Math.floor(clamp((t - 0.6) / 0.6) * line.length));
    if (said)
      words(said, left, by + bh * 0.62 + clamp(px * 0.44, 20, 38), clamp(px * 0.32, 16, 26), '#ffffff', {
        align,
        max,
        plain: true,
        edge: 5,
      });
    flash(calm ? 0 : 1 - land);
  }

  // ==== Running it ====
  function frame(now) {
    if (!on || !s.el.isConnected) return;
    requestAnimationFrame(frame);
    const dt = clamp((now - s.last) / 1000, 0, 0.05);
    s.last = now;
    s.t += dt;
    if (s.el.clientWidth !== W || s.el.clientHeight !== H) fit();
    const t = s.t,
      pre = s.pre;
    g.setTransform(s.K, 0, 0, s.K, 0, 0);
    s.shake *= Math.exp(-dt * 7);
    g.save();
    if (s.shake > 0.3 && M.shake) g.translate(rnd(s.shake, -s.shake), rnd(s.shake, -s.shake));
    if (t >= pre && s.show.end) return g.restore(), end(true);
    if (t < pre) {
      g.drawImage(s.back, 0, 0, W, H);
      s.show.play(s, t);
    } else {
      if (!s.slammed) {
        s.slammed = true;
        s.shake = 22;
        sfx.slam();
        rumble(1, 320);
        pump(); // its music starts right here
      }
      if (t < pre + CARD || !s.low) card(t - pre);
      else {
        s.lowFrom ??= pre + CARD;
        if (t > s.lowFrom + lowcam.HOLD) {
          // the game is already there, below
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, s.cv.width, s.cv.height);
          g.restore();
          s.el.style.background = 'none';
          draw(now);
        }
        lowcam.draw(g, t - s.lowFrom, s);
      }
    }
    g.restore();
    // black bars, like in a film
    const last = pre + CARD + (s.low ? lowcam.LONG : 0),
      bar = H * 0.075 * ease(t / 0.35) * (1 - ease((t - last + (s.low ? 0.6 : 0.3)) / 0.3));
    g.fillStyle = '#07040c';
    g.fillRect(0, 0, W, bar);
    g.fillRect(0, H - bar, W, bar + 1);
    if (s.low) flash(1 - Math.abs(t - pre - CARD) / 0.16);
    else flash((t - last + 0.22) / 0.22);
    if (s.low && t > pre + 0.6) lowcam.ready(s);
    if (t > last) end(true);
  }
  function fit() {
    W = s.el.clientWidth || innerWidth;
    H = s.el.clientHeight || innerHeight;
    B = Math.min(W * 0.72, H * 0.6);
    s.K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (W * H))) * Math.max(0.6, picture.sharp);
    s.cv.width = Math.round(W * s.K);
    s.cv.height = Math.round(H * s.K);
    g = s.cv.getContext('2d');
    s.W = W;
    s.H = H;
    s.B = B;
    s.back = stage(s.show.set);
  }
  // short leaves out everything but the card
  function play(kind, done, short) {
    const show = INTROS[kind],
      seen = short ? 0 : (M.shows[kind] = (M.shows[kind] || 0) + 1),
      brief = !show.end && (short || seen > OFTEN || still.matches),
      el = document.createElement('div');
    save();
    document.getElementById('scene')?.remove();
    el.id = 'scene';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', `${show.name}. ${show.title}. ${BOSSES[kind]?.hint || ''}`);
    el.innerHTML = '<canvas aria-hidden="true"></canvas><button id="b_past">Skip</button>';
    document.body.append(el);
    turn++;
    col = rgb(show.col[0]);
    hot = rgb(show.col[1]);
    const did = new Set();
    s = {
      kind,
      show,
      done,
      el,
      cv: el.firstChild,
      t: 0,
      pre: brief ? 0 : show.pre,
      low: daylight.on && !short && !show.end && !still.matches, // then down into the grass. See lowcam.js
      shake: 0,
      last: performance.now(),
      born: performance.now(),
      // painters for the scenes below
      actor,
      pic,
      poly,
      words,
      bubble,
      crowd,
      flash,
      shadow,
      snowfall,
      ring,
      css,
      ease,
      out,
      over,
      clamp,
      dice,
      jolt: (n) => (s.shake = Math.max(s.shake, n)),
      at(time, fn) {
        if (s.t < time || did.has(time)) return;
        did.add(time);
        fn();
      },
    };
    Object.defineProperty(s, 'g', { get: () => g });
    on = true;
    fit();
    el.querySelector('button').focus({ preventScroll: true });
    pump();
    requestAnimationFrame(frame);
  }
  // watched is true if nobody skipped it
  function end(watched = false) {
    if (!on) return;
    const { el, done, low, lowFrom } = s;
    on = false;
    // it has landed already, so it doesn't have to do that again
    if (low && lowFrom && G?.boss?.look) G.boss.look.age = 1;
    lowcam.end();
    el.remove();
    s = null;
    done?.(watched);
  }
  // Skips to the fight. Not in the first moment, because that is probably the click that started the day
  function skip() {
    if (on && performance.now() - s.born > 350) end();
  }
  addEventListener(
    'keydown',
    (e) => {
      if (!on) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat && ['Escape', 'Space', 'Enter', 'KeyP'].includes(e.code)) skip();
    },
    true,
  );
  addEventListener('pointerdown', (e) => on && (e.preventDefault(), skip()), true);
  return {
    play,
    skip,
    end,
    get on() {
      return on;
    },
    // true until the name lands, so the music can wait for it
    get quiet() {
      return on && !s.slammed;
    },
    get now() {
      return s;
    },
  };
})();

// ==== The scenes ====
const DUSK = { sky: ['#1a1030', '#6a2a3c'], field: ['#2c2a1c', '#14120e'] },
  NIGHT = { sky: ['#07071a', '#1d1c48'], field: ['#12203a', '#080c18'], moon: '#e8ecff' },
  SNOW = { sky: ['#1a2c4e', '#7da2c8'], field: ['#cfe2f2', '#7f9fc0'], trees: '#25405f', snow: true };
const INTROS = {
  hornet: {
    name: 'The Giant Hornet',
    title: 'Terror of the picnic',
    line: 'He has already eaten the sandwiches.',
    col: ['#ff5a1f', '#ffc83a'],
    set: DUSK,
    pre: 3,
    // comes in at full speed, and finds out about the screen
    play(s, t) {
      const { W, H, B } = s;
      s.at(0.05, () => sfx.flyby());
      s.crowd(t, s.ease((t - 0.8) * 2));
      if (t < 1) {
        const p = s.ease(t / 1);
        s.actor(
          'move',
          t,
          W * (0.62 + 0.16 * Math.sin(t * 5)),
          H * (0.34 + 0.06 * Math.sin(t * 8)),
          B * (0.14 + 0.2 * p),
        );
      } else if (t < 1.22) {
        const p = (t - 1) / 0.22;
        s.actor('rush', t, W * (0.62 - 0.08 * p), H * (0.36 + 0.08 * p), B * (0.34 + 1.5 * p * p));
      } else {
        s.at(1.22, () => {
          sfx.smash();
          sfx.splat();
          s.jolt(26);
        });
        s.at(1.75, () => sfx.squeak());
        const slide = Math.max(0, t - 1.7),
          y = H * 0.44 + slide * slide * H * 0.42,
          k = 1 - 0.12 * Math.exp(-(t - 1.22) * 6) * Math.cos((t - 1.22) * 30);
        s.actor('call', 0.12, W * 0.54, y, B * 1.5, { sx: 1.16 * k, sy: 0.86 / k, rot: 0.12 + slide * 0.16 });
        // cracks in the glass
        const g = s.g;
        g.strokeStyle = 'rgba(255,255,255,.8)';
        for (let i = 0; i < 13; i++) {
          let a = (i / 13) * 6.283,
            x = W * 0.54,
            Y = H * 0.44;
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(x, Y);
          for (let k2 = 0; k2 < 4; k2++) {
            a += (s.dice(i * 7 + k2) - 0.5) * 0.8;
            x += Math.cos(a) * B * 0.2;
            Y += Math.sin(a) * B * 0.2;
            g.lineTo(x, Y);
          }
          g.stroke();
        }
        s.bubble('...is he okay?', W * 0.3, H * 0.66, (t - 1.9) * 3);
        s.at(2.55, () => sfx.charge());
        if (t > 2.55) s.flash((t - 2.55) * 0.9, '#ff5a1f');
      }
    },
  },
  weaver: {
    name: 'The Weaver',
    title: 'Grandmother of a thousand',
    line: 'Do sit down, dear. You seem stuck.',
    col: ['#8a3fe0', '#e8b0ff'],
    set: { ...NIGHT, moon: '#ffe9b8' },
    pre: 3.3,
    // comes down on a thread, offers tea, and then the room is full of web
    play(s, t) {
      const { W, H, B, g } = s,
        p = s.over(t / 1.1),
        x = W * 0.62 + Math.sin(t * 2.1) * W * 0.03,
        y = -B * 0.6 + (H * 0.42 + B * 0.6) * p,
        rock = Math.sin(t * 2.1) * 0.09;
      s.at(0.1, () => sfx.squeak());
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(W * 0.62, -10);
      g.lineTo(x, y - B * 0.12);
      g.stroke();
      s.actor(t > 2.3 ? 'cast' : 'idle', t, x, y, B * 0.95, { rot: rock, flip: true });
      s.crowd(t, s.ease((t - 2.2) * 3));
      if (t > 1.2 && t < 2.3) s.bubble('Tea, dear?', x - B * 0.3, y - B * 0.34, (t - 1.2) * 3, false);
      // a very small cup, on a very small thread
      if (t > 1.3) {
        const q = s.over((t - 1.3) / 0.5),
          cx = W * 0.36,
          cy = H * 0.68 - (1 - q) * H * 0.7,
          u = B * 0.05;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(cx, -10);
        g.lineTo(cx, cy - u);
        g.stroke();
        s.poly(
          [
            [cx - u, cy - u * 0.7],
            [cx + u, cy - u * 0.7],
            [cx + u * 0.6, cy + u * 0.8],
            [cx - u * 0.6, cy + u * 0.8],
          ],
          '#ffffff',
        );
        s.poly(
          [
            [cx - u * 0.8, cy - u * 0.7],
            [cx + u * 0.8, cy - u * 0.7],
            [cx + u * 0.7, cy - u * 0.4],
            [cx - u * 0.7, cy - u * 0.4],
          ],
          '#b5642a',
        );
      }
      if (t > 2.35) {
        s.at(2.35, () => {
          sfx.whistle();
          sfx.slash();
          s.jolt(12);
        });
        s.at(2.7, () => sfx.charge());
        const w = s.out((t - 2.35) / 0.4),
          far = Math.max(W, H) * 0.62 * w;
        g.strokeStyle = 'rgba(255,255,255,.85)';
        for (const [X, Y, a0] of [
          [0, 0, 0],
          [W, 0, 1.571],
          [W, H, 3.142],
          [0, H, 4.712],
        ]) {
          g.lineWidth = 3;
          for (let i = 0; i <= 5; i++) {
            const a = a0 + (i / 5) * 1.571;
            g.beginPath();
            g.moveTo(X, Y);
            g.lineTo(X + Math.cos(a) * far, Y + Math.sin(a) * far);
            g.stroke();
          }
          g.lineWidth = 2;
          for (let r = 1; r < 6; r++) {
            g.beginPath();
            for (let i = 0; i <= 5; i++) {
              const a = a0 + (i / 5) * 1.571;
              g.lineTo(X + Math.cos(a) * far * (r / 6), Y + Math.sin(a) * far * (r / 6));
              if (i < 5)
                g.lineTo(
                  X + Math.cos(a + 0.157) * far * (r / 6) * 0.93,
                  Y + Math.sin(a + 0.157) * far * (r / 6) * 0.93,
                );
            }
            g.stroke();
          }
        }
        s.bubble('We are fine, thank you!', W * 0.32, H * 0.66, (t - 2.5) * 4);
      }
    },
  },
  mantis: {
    name: 'Snip',
    title: 'The blade you never see',
    line: 'That was not a bush. It was never a bush.',
    col: ['#2fb84a', '#d8ff8a'],
    set: { sky: ['#0f2a2c', '#4f7a4a'], field: ['#1f3a20', '#0d1a10'], trees: '#0c1f1a' },
    pre: 3.5,
    // just a bush. Somebody waters it. And then the whole picture falls in half
    play(s, t) {
      const { W, H, B, g } = s,
        x = W * 0.62,
        y = H * 0.6,
        shake = t > 1.75 && t < 2.5 ? Math.sin(t * 60) * 4 : 0;
      if (t < 2.62) {
        s.crowd(t, 0);
        const bush = SCENERY.get('bush.green').img;
        s.shadow(x, y + B * 0.2, B * 0.32);
        s.pic(bush, x + shake, y, B * 1.05);
        // two eyes, looking as little like eyes as they can
        const open = t < 0.5 ? 0 : t < 1.75 ? 1 : 0.42,
          look = Math.sin(t * 2.6) * 4;
        if (open)
          for (const d of [-1, 1]) {
            const ex = x + d * B * 0.085 + shake,
              ey = y - B * 0.03,
              r = B * 0.056;
            ell(g, ex, ey, r, r * open, '#ffffff');
            ell(g, ex + look * 0.5, ey, r * 0.4, r * 0.5 * open, '#17100f');
          }
        // the watering can
        if (t > 0.7 && t < 2.5) {
          const q = s.out((t - 0.7) / 0.4) - s.ease((t - 2.1) / 0.35),
            cx = x + B * (1.1 - 0.62 * q),
            cy = y - B * 0.52,
            u = B * 0.13,
            tip = t > 1.05 && t < 2.05 ? -0.5 : 0;
          s.at(1.1, () => sfx.pour());
          g.save();
          g.translate(cx, cy);
          g.rotate(tip);
          s.poly(
            [
              [-u, -u * 0.7],
              [u, -u * 0.7],
              [u * 0.86, u * 0.8],
              [-u * 0.86, u * 0.8],
            ],
            '#4ab8e8',
          );
          s.poly(
            [
              [-u, -u * 0.7],
              [0, -u * 0.7],
              [-u * 0.1, u * 0.8],
              [-u * 0.86, u * 0.8],
            ],
            '#7fd4f5',
          );
          s.poly(
            [
              [-u * 0.8, u * 0.2],
              [-u * 2, -u * 0.6],
              [-u * 2.1, -u * 0.36],
              [-u * 0.8, u * 0.6],
            ],
            '#3a9ccc',
          );
          g.strokeStyle = '#3a9ccc';
          g.lineWidth = u * 0.2;
          g.beginPath();
          g.arc(u * 1.1, 0, u * 0.6, -1.3, 1.3);
          g.stroke();
          g.restore();
          if (tip)
            for (let i = 0; i < 12; i++) {
              const p = (s.dice(i) + t * 2.4) % 1;
              g.fillStyle = '#a8e4ff';
              g.fillRect(cx - u * 2 + (s.dice(i + 4) - 0.5) * u * 1.3, cy + u * 0.7 + p * B * 0.44, 3, 9);
            }
        }
        if (t > 1.8) s.bubble('...', x - B * 0.24, y - B * 0.26, (t - 1.8) * 4, false);
        s.at(2.5, () => sfx.slash());
        if (t > 2.5) {
          g.strokeStyle = '#ffffff';
          g.lineWidth = 5;
          const q = s.out((t - 2.5) / 0.1);
          g.beginPath();
          g.moveTo(-20, H * 0.86);
          g.lineTo(-20 + (W + 40) * q, H * 0.86 - H * 0.68 * q);
          g.stroke();
        }
        // keeps this picture for the next part
        if (t > 2.35) {
          s.half ??= document.createElement('canvas');
          if (s.half.width !== s.cv.width) [s.half.width, s.half.height] = [s.cv.width, s.cv.height];
          s.half.getContext('2d').drawImage(s.cv, 0, 0);
        }
        return;
      }
      // the last picture falls apart in two halves
      s.at(2.62, () => {
        s.jolt(16);
        sfx.smash();
      });
      s.at(2.85, () => sfx.charge());
      g.fillStyle = '#061208';
      g.fillRect(-40, -40, W + 80, H + 80);
      s.actor('cut', 0, x - W * 0.08, H * 0.5, B * 1.2, {
        p: Math.min(0.99, (t - 2.62) / 0.4),
        only: '#d8ff8a',
        dark: 1,
      });
      const d = s.ease((t - 2.72) / 0.75) * W * 0.5;
      for (const k of [-1, 1]) {
        g.save();
        g.translate(k * d, k * d * 0.72);
        g.beginPath();
        g.moveTo(-60, H * 0.86 + 40);
        g.lineTo(W + 60, H * 0.18 - 40);
        g.lineTo(W + 60, k > 0 ? H + 90 : -90);
        g.lineTo(-60, k > 0 ? H + 90 : -90);
        g.clip();
        if (s.half) g.drawImage(s.half, 0, 0, W, H);
        g.restore();
      }
    },
  },
  sarge: {
    name: 'Sarge',
    title: 'Captain of the Yellow Jackets',
    line: 'Twenty push-ups. All of you. NOW.',
    col: ['#ff8a1f', '#ffe06a'],
    set: { sky: ['#2a1a2c', '#a85a30'], field: ['#4a3a20', '#1f180e'], trees: '#1c1420' },
    pre: 3.3,
    // a parade. It goes well until somebody has to stop
    play(s, t) {
      const { W, H, B } = s,
        size = B * 0.3,
        stop = 1.7;
      for (let i = 0; i < 7; i++) s.at(0.05 + i * 0.24, () => t < stop && sfx.march());
      s.crowd(t, 0, W * 0.14, H * 0.84, 4);
      for (let i = 0; i < 5; i++) {
        const v = W * 0.42,
          lost = i === 0 && t > stop,
          go = lost ? t : Math.min(t, stop),
          home = -W * 0.18 - i * size * 0.72 + go * v,
          // everyone behind runs into the one in front
          bump =
            !lost && t > stop
              ? Math.max(0, 1 - (t - stop - i * 0.07) * 3) * (t > stop + i * 0.07 ? 1 : 0)
              : 0,
          pile = t > stop && i ? s.ease((t - stop) * 4) * i * size * 0.2 : 0,
          x = home + pile,
          y = H * 0.66 - Math.abs(Math.sin(go * 13)) * 9;
        s.shadow(x, H * 0.66 + size * 0.3, size * 0.26, 0.3);
        s.pic(waspS()[Math.floor(t * 25 + i) % 3], x, y, size, {
          sx: 1 - bump * 0.35,
          sy: 1 + bump * 0.25,
          rot: bump * (i % 2 ? 0.3 : -0.3),
        });
      }
      s.at(stop, () => {
        sfx.whistle();
        s.jolt(9);
      });
      s.at(stop + 0.12, () => sfx.boing());
      if (t > stop - 0.15) {
        const p = s.over((t - stop + 0.15) / 0.3);
        s.actor('call', t, W * 0.76, H * (0.42 - 0.6 * (1 - p)), B * 0.95, { flip: true });
        if (t < 2.45)
          s.words('HALT!', W * 0.5, H * 0.24, B * 0.2, '#ffe06a', {
            rot: -0.07,
            scale: s.over((t - stop) / 0.2),
          });
      }
      if (t > 2.55) s.bubble("That one's not mine.", W * 0.62, H * 0.2, (t - 2.55) * 4, false);
      s.at(2.75, () => sfx.charge());
    },
  },
  queen: {
    name: 'Vespera',
    title: 'The Hornet Queen',
    line: 'Kneel, little hive.',
    col: ['#e01f6e', '#ffd23a'],
    set: { sky: ['#080312', '#4a0f38'], field: ['#2a0a24', '#0a0410'], trees: '#0a0414', moon: '#ff8ab0' },
    pre: 3.2,
    // nobody laughs at this one
    play(s, t) {
      const { W, H, B, g } = s,
        x = W * 0.6,
        y = H * 0.44,
        bolt = Math.max(0, 1 - Math.abs(t - 1.42) * 9) + Math.max(0, 1 - Math.abs(t - 1.66) * 12) * 0.7;
      s.flash(0.62 - s.ease(t / 2.4) * 0.3, '#05020c');
      for (let i = 0; i < 26; i++) {
        const p = (s.dice(i) + t * 0.16) % 1;
        g.save();
        g.translate(s.dice(i + 5) * W + Math.sin(t + i) * 30, p * H);
        g.rotate(t * 2 + i);
        s.poly(
          [
            [0, -8],
            [5, 0],
            [0, 8],
            [-5, 0],
          ],
          i % 3 ? '#b01858' : '#ff5f9a',
        );
        g.restore();
      }
      s.crowd(t, s.ease((t - 1.3) * 3));
      s.at(0.15, () => sfx.rumble());
      s.at(1.36, () => {
        sfx.thunder();
        s.jolt(14);
      });
      if (t > 1.3)
        s.actor('call', t, x, y, B * (1.05 + (t - 1.3) * 0.1), {
          dark: 1 - bolt * 0.75,
          a: s.clamp((t - 1.3) * 7),
        });
      // first only the eyes
      const open = s.ease((t - 0.45) / 0.35);
      if (open > 0 && t < 1.34)
        for (const d of [-1, 1]) {
          const r = B * 0.07;
          s.poly(
            [
              [x + d * r * 0.5, y - r * 0.2 * open],
              [x + d * r * 2.1, y - r * 0.9 * open],
              [x + d * r * 1.5, y + r * 0.5 * open],
            ],
            '#ff2f6a',
          );
          ell(g, x + d * r * 1.35, y - r * 0.2, r * 0.18, r * 0.32 * open, '#fff0b0');
        }
      s.flash(bolt * 0.55, '#ffd0e4');
      // and a glint on the crown
      if (t > 2.05 && t < 2.6) {
        const q = Math.sin(((t - 2.05) / 0.55) * Math.PI) * B * 0.16;
        s.at(2.05, () => sfx.cell());
        s.poly(
          Array.from({ length: 8 }, (_, i) => [
            x + B * 0.18 + Math.cos(i * 0.785) * (i % 2 ? q * 0.12 : q),
            y - B * 0.2 + Math.sin(i * 0.785) * (i % 2 ? q * 0.12 : q),
          ]),
          '#fff6c8',
        );
      }
      s.at(2.3, () => sfx.charge());
    },
  },
  rime: {
    name: 'Rime',
    title: 'Keeper of the Long Cold',
    line: 'Hush. The snow is sleeping.',
    col: ['#3f9fe8', '#e0fbff'],
    set: { ...SNOW, sky: ['#0a1630', '#4a74a8'], moon: '#ffffff' },
    pre: 3.3,
    // the cold comes first. One of the bees does not take it well
    play(s, t) {
      const { W, H, B, g } = s,
        frost = s.ease(t / 2);
      s.snowfall(t);
      s.at(0.2, () => sfx.gale());
      s.at(1.75, () => sfx.ice());
      s.actor('move', t, W * 0.62, H * (0.08 + 0.36 * s.ease((t - 0.5) / 1.6)), B * 1.02, {
        dark: 0.75 * (1 - s.ease((t - 1.6) / 0.8)),
      });
      s.crowd(t < 1.8 ? t : 1.8, t < 1.8 ? 0.35 : 0);
      if (t > 1.8) {
        // a block of ice, with bees in it
        const u = s.clamp(B * 0.2, 50, 100),
          x = W * 0.2,
          y = H * 0.8,
          k = s.over((t - 1.8) / 0.25);
        g.globalAlpha = 0.62;
        s.poly(
          [
            [x - u * 1.25 * k, y - u * 0.75 * k],
            [x + u * 1.15 * k, y - u * 0.85 * k],
            [x + u * 1.3 * k, y + u * 0.7],
            [x - u * 1.3 * k, y + u * 0.76],
          ],
          '#a8e4ff',
        );
        g.globalAlpha = 0.7;
        s.poly(
          [
            [x - u * 1.25 * k, y - u * 0.75 * k],
            [x - u * 0.2, y - u * 0.8 * k],
            [x - u * 0.7, y + u * 0.74],
            [x - u * 1.3 * k, y + u * 0.76],
          ],
          '#ffffff',
        );
        g.globalAlpha = 1;
        s.bubble('b-b-brrr', x + u * 0.8, y - u * 1.1, (t - 2) * 4);
      }
      // frost grows in from the edges of the screen
      g.strokeStyle = 'rgba(235,250,255,.85)';
      for (let i = 0; i < 30; i++) {
        const side = i % 4,
          q = s.dice(i + 11),
          [X, Y, a] = [
            [q * W, 0, 1.571],
            [W, q * H, 3.142],
            [q * W, H, -1.571],
            [0, q * H, 0],
          ][side],
          l = B * (0.2 + 0.24 * s.dice(i + 40)) * frost;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l);
        for (const k of [0.35, 0.6, 0.82])
          for (const d of [-0.7, 0.7]) {
            const px = X + Math.cos(a) * l * k,
              py = Y + Math.sin(a) * l * k;
            g.moveTo(px, py);
            g.lineTo(px + Math.cos(a + d) * l * 0.26, py + Math.sin(a + d) * l * 0.26);
          }
        g.stroke();
      }
      s.at(2.5, () => sfx.charge());
    },
  },
  toad: {
    name: 'Gulp',
    title: 'Has not moved since Tuesday',
    line: 'Pardon me.',
    col: ['#7ab82a', '#f4ff9a'],
    set: { sky: ['#0a1420', '#2f4a30'], field: ['#26401f', '#0c160c'], trees: '#0a1614', moon: '#f4ffc8' },
    pre: 3.9,
    // waits. Waits. Lunch. And then manners
    play(s, t) {
      const { W, H, B, g } = s,
        x = W * 0.64,
        y = H * 0.54,
        eat = 1.95,
        burp = t > 2.75;
      s.shadow(x, y + B * 0.36, B * 0.46);
      const near = t > eat - 0.1 && t < eat + 0.32,
        name = near ? 'lick' : burp ? 'gape' : t > eat + 0.32 && t < 2.6 ? 'call' : 'move';
      s.actor(name, burp ? t - 2.75 : t, x, y, B * 1.15, {
        flip: true,
        p: near ? s.clamp((t - eat + 0.1) / 0.42) * 0.99 : undefined,
        sx: burp ? 1 + 0.06 * Math.sin(t * 70) : 1,
      });
      s.crowd(t, burp ? 0.7 : 0);
      if (t > 0.5 && t < 1.2)
        s.words('. . .', W * 0.5, H * 0.24, B * 0.16, '#f4ffc8', { a: s.clamp((t - 0.5) * 4) });
      const fx = W * (0.05 + 0.3 * (t - 1.05)) + Math.sin(t * 9) * 10,
        fy = H * 0.3 + Math.sin(t * 7) * H * 0.05;
      if (t > 1.05 && t < eat + 0.12) s.pic(flyS()[Math.floor(t * 30) % 3], fx, fy, B * 0.26);
      if (near) {
        s.at(eat, () => sfx.lick());
        const mouth = [x - B * 0.3, y + B * 0.02],
          p = Math.sin(s.clamp((t - eat) / 0.26) * Math.PI),
          X = mouth[0] + (W * 0.05 + W * 0.3 * (eat - 1.05) - mouth[0]) * p,
          Y = mouth[1] + (H * 0.3 - mouth[1]) * p;
        g.lineCap = 'round';
        for (const [c, w] of [
          ['#5a1428', B * 0.07],
          ['#f0608a', B * 0.048],
        ]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(...mouth);
          g.lineTo(X, Y);
          g.stroke();
        }
      }
      if (burp) {
        s.at(2.75, () => {
          sfx.burp();
          s.jolt(18);
        });
        s.words('BUUURP', W * 0.42, H * 0.3, B * 0.22, '#d8ff6a', {
          rot: -0.1 + Math.sin(t * 60) * 0.02,
          scale: s.over((t - 2.75) / 0.25),
          max: W * 0.8,
        });
        for (let i = 0; i < 16; i++) {
          const p = s.clamp((t - 2.75) * 1.2 - s.dice(i) * 0.4),
            r = B * (0.03 + 0.09 * p);
          g.globalAlpha = (1 - p) * 0.6;
          ell(
            g,
            x - B * 0.3 - p * W * 0.42,
            y - B * 0.02 - p * H * (s.dice(i + 3) - 0.4) * 0.5,
            r,
            r * 0.8,
            i % 2 ? '#a8d84a' : '#d0f07a',
          );
        }
        g.globalAlpha = 1;
      }
      s.at(3.2, () => sfx.charge());
    },
  },
  king: {
    name: 'Barnaby',
    big: 1.3, // without his snowball he is quite small
    title: 'The Snowball King',
    line: 'Bow! ...please?',
    col: ['#6a4ff0', '#bfe8ff'],
    set: SNOW,
    pre: 3.7,
    // rolls in like a king. Rolls out like something else
    play(s, t) {
      const { W, H, B, g } = s,
        y = H * 0.55,
        r = B * 0.27;
      s.snowfall(t);
      const ball = (X, Y, R, a) => {
        g.save();
        g.translate(X, Y);
        g.rotate(a);
        s.poly(s.ring(14, R * 1.05), '#35507a');
        const o = s.ring(14, R),
          q = s.ring(7, R * 0.55, 0.2);
        o.forEach((p, i) =>
          s.poly(
            [p, o[(i + 1) % 14], q[Math.floor(((i + 1) % 14) / 2) % 7], q[Math.floor(i / 2) % 7]],
            ['#ffffff', '#dfeef8', '#c4dcee'][i % 3],
          ),
        );
        s.poly(q, '#eef7fd');
        g.restore();
      };
      if (t < 1.25) {
        const x = -B * 0.6 + (W + B * 1.4) * (t / 1.25);
        s.at(0.1, () => sfx.rumble());
        s.actor('move3', t, x, y, B * 1.05, { p: (t * 5) % 1 });
        s.crowd(t, 0.4);
      } else if (t < 2.15) {
        // it is coming back, and it has got hold of him
        s.at(1.3, () => sfx.boing());
        const p = (t - 1.25) / 0.9,
          x = W + r * 1.4 - (W + r * 3) * p,
          run = x - r * 1.7;
        s.crowd(t, 1);
        if (run > W * 0.56) s.actor('dizzy', t * 3, run, y + Math.sin(t * 40) * 5, B * 0.86, { flip: true });
        else {
          s.at(1.9, () => sfx.splat());
          s.actor('dizzy', 0, W * 0.56, y + B * 0.27, B * 0.9, { sy: 0.12, sx: 1.35, flip: true });
        }
        ball(x, y + B * 0.02, r * 1.15, -t * 13);
      } else {
        const up = s.over((t - 2.45) / 0.35),
          k = 0.12 + 0.88 * up;
        s.at(2.45, () => sfx.pop());
        s.crowd(t, 0);
        s.shadow(W * 0.56, y + B * 0.23, B * 0.26, 0.25);
        s.actor('dizzy', t < 2.9 ? 0.2 : t, W * 0.56, y + B * 0.27 * (1 - k), B * 0.9, {
          sy: Math.max(0.12, k),
          sx: 1.35 - 0.35 * s.clamp(up),
          flip: true,
        });
        if (t > 2.65) s.bubble('I meant to do that.', W * 0.56, y - B * 0.28, (t - 2.65) * 4, false);
      }
      s.at(3.05, () => sfx.charge());
    },
  },
  bear: {
    name: 'Grumble',
    title: 'The Honey Bear',
    line: 'He brought his own napkin.',
    col: ['#e8941a', '#fff0a0'],
    set: { sky: ['#030308', '#14101c'], field: ['#14100e', '#050406'], trees: '#050308' },
    pre: 4.4,
    // in the dark, something is hungry
    play(s, t) {
      const { W, H, B, g } = s,
        noise = Math.max(0, 1 - Math.abs(t - 0.95) * 2.4) + Math.max(0, 1 - Math.abs(t - 2.1) * 1.9);
      s.at(0.6, () => sfx.rumble());
      s.at(1.75, () => {
        sfx.rumble();
        sfx.growl();
        s.jolt(12);
      });
      // it was behind them the whole time
      const near = s.ease((t - 2.5) / 0.8);
      if (t > 2.4 && t <= 3.6)
        s.actor('idle', t, W * 0.52, H * 0.42, B * (1.75 + near * 0.12), {
          flip: true,
          dark: 1 - near * 0.55,
          a: near,
        });
      // first only two eyes, then the rest of him
      if (t > 2.3 && t < 3.3) {
        g.globalAlpha = 1 - s.ease((t - 2.9) / 0.4);
        for (const d of [-1, 1]) {
          const o = s.ease((t - 2.3) / 0.2),
            X = W * 0.52 - B * 0.36 + d * B * 0.085,
            Y = H * 0.42 - B * 0.27;
          ell(g, X, Y, B * 0.05, B * 0.045 * o, '#fff0a0');
          ell(g, X - 3, Y, B * 0.018, B * 0.03 * o, '#1a0c08');
        }
        g.globalAlpha = 1;
      }
      // a small light, and some worried bees in it
      const lx = W * 0.32,
        ly = H * 0.78,
        lamp = g.createRadialGradient(lx, ly, 0, lx, ly, B * 0.5);
      lamp.addColorStop(0, 'rgba(255,214,120,.5)');
      lamp.addColorStop(1, 'rgba(255,214,120,0)');
      g.fillStyle = lamp;
      g.fillRect(lx - B * 0.5, ly - B * 0.5, B, B);
      s.crowd(t, 0.25 + 0.75 * s.ease((t - 2.4) * 3), lx, ly);
      if (noise > 0)
        s.words(t < 1.5 ? 'grrrr' : 'GRRRUMBLE', W * 0.52, H * 0.3, B * (t < 1.5 ? 0.14 : 0.26), '#ffb84a', {
          a: s.clamp(noise * 2),
          rot: Math.sin(t * 50) * 0.02,
          max: W * 0.86,
        });
      if (t > 1.05 && t < 1.75) s.bubble('Was that thunder?', lx + B * 0.12, ly - B * 0.16, (t - 1.05) * 4);
      if (t > 2.45 && t < 3.05) s.bubble('That was a tummy.', lx + B * 0.12, ly - B * 0.16, (t - 2.45) * 4);
      // honey, from quite high up
      if (t > 3.1) {
        s.at(3.1, () => sfx.splat());
        const p = s.clamp((t - 3.1) * 2.4);
        s.poly(
          [
            [lx - 7, ly - B * 0.55 + p * B * 0.3],
            [lx + 7, ly - B * 0.55 + p * B * 0.3],
            [lx + 12, ly - B * 0.4 + p * B * 0.34],
            [lx, ly - B * 0.32 + p * B * 0.34],
            [lx - 12, ly - B * 0.4 + p * B * 0.34],
          ],
          '#ffb01c',
        );
      }
      s.at(3.55, () => sfx.charge());
      if (t > 3.6) {
        s.actor('roar', t, W * 0.52, H * 0.44, B * (1.9 + (t - 3.6) * 0.5), { flip: true });
        s.jolt(6);
        s.at(3.6, () => sfx.growl());
      }
    },
  },
};
