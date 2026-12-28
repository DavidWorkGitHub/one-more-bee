// What boss fights draw besides the boss: shapes that warn, rings, falling things, cadets and a very long tongue.

// Each boss has its own colour, the same one as in its scene
const bossCol = (b, k = 0) => INTROS[b.kind].col[k];
// Soft round light in one colour
const light = (col) =>
  (light[col] ??= mk(128, (x) => {
    const q = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, col + 'd0');
    q.addColorStop(0.45, col + '60');
    q.addColorStop(1, col + '00');
    x.fillStyle = q;
    x.fillRect(0, 0, 128, 128);
  }));
// The map gets darker around the edges while a boss shows its finale, and stays a little dark in the last stage
const edges = () =>
  (edges.made ??= mk(128, (x) => {
    const q = x.createRadialGradient(64, 64, 26, 64, 64, 92);
    q.addColorStop(0, 'rgba(10,4,24,0)');
    q.addColorStop(1, 'rgba(10,4,24,1)');
    x.fillStyle = q;
    x.fillRect(0, 0, 128, 128);
  }));

// Under everything else
function drawWarnings(b, t) {
  if (b?.rage) {
    const want = b.gone !== undefined || b.low ? 0 : b.ward ? 0.85 : b.rage > 1 ? 0.42 : 0;
    b.dim = (b.dim || 0) + (want - (b.dim || 0)) * 0.08;
    if (b.dim > 0.01) {
      g.globalAlpha = b.dim;
      g.drawImage(edges(), -5, -5, WW + 10, WH + 10);
      g.globalAlpha = 1;
    }
  }
  giantUnder(b, t);
  drawLanes(b, t);
  for (const w of G.waves) {
    if (w.r < 24) continue;
    const a = Math.min(1, (470 - w.r) / 150);
    for (const [col, wide] of [
      [`rgba(70,30,10,${0.35 * a})`, 17],
      [w.hit ? `rgba(255,255,255,${0.35 * a})` : `rgba(255,226,140,${0.95 * a})`, 8],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = wide;
      g.beginPath();
      for (const [x, y] of SCENERY.ring(12, w.r)) g.lineTo(w.x + x, w.y + y);
      g.closePath();
      g.stroke();
    }
  }
  if (!b || b.gone !== undefined) return;
  const part = b.T ? 1 - Math.max(0, b.t) / b.T : 1;
  if (b.st === 'mark' || b.st === 'leap') landing(b.lx, b.ly, 82, b.st === 'mark' ? 1 - part : 0.05);
  if (b.st === 'track' || b.st === 'lock' || b.st === 'fall')
    landing(b.x, b.y, 78, b.st === 'track' ? 1 - part * 0.6 : 0.4 * (1 - part));
  if (b.st === 'aim') stripe(b);
  if (b.st === 'inhale') {
    // air rushing into his mouth
    g.strokeStyle = 'rgba(255,255,255,.75)';
    g.lineCap = 'round';
    g.lineWidth = 3.5;
    g.beginPath();
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        far = 330 * (1 - ((t * 0.9 + i * 0.137) % 1)) + 60;
      g.moveTo(b.x + Math.cos(a) * far, b.y + Math.sin(a) * far);
      g.lineTo(b.x + Math.cos(a + 0.05) * (far + 34), b.y + Math.sin(a + 0.05) * (far + 34));
    }
    g.stroke();
  }
  if (b.st === 'warn' || b.st === 'inhale') {
    const w = b.warn,
      shape = (k) => {
        g.beginPath();
        if (w.kind === 'line') g.rect(20, -w.half, (w.far - 20) * k, w.half * 2);
        else if (w.kind === 'ring') g.arc(0, 0, w.far * k, 0, TAU);
        else {
          g.moveTo(0, 0);
          g.arc(0, 0, w.far * k, -w.half, w.half);
          g.closePath();
        }
      };
    g.save();
    g.translate(b.x, b.y);
    g.rotate(w.a || 0);
    shape(1);
    g.fillStyle = 'rgba(225,40,25,.24)';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255,243,207,.9)';
    g.stroke();
    shape(part);
    g.fillStyle = 'rgba(225,40,25,.32)';
    g.fill();
    g.restore();
  }
  if (b.st === 'cut' && b.cut) {
    // the slash itself: three claws of light
    const w = b.cut;
    g.save();
    g.translate(b.x, b.y);
    g.rotate(w.a);
    g.lineCap = 'round';
    g.globalAlpha = 1 - part * 0.8;
    for (const k of [0.62, 0.8, 0.97]) {
      g.strokeStyle = k > 0.9 ? '#ffffff' : '#fff3cf';
      g.lineWidth = 11 * (1 - part) + 2;
      g.beginPath();
      g.arc(0, 0, w.far * k, -w.half, -w.half + w.half * 2 * Math.min(1, part * 1.8 + 0.2));
      g.stroke();
    }
    g.restore();
    g.globalAlpha = 1;
  }
  if (b.st === 'glow') {
    // about to shoot
    g.globalAlpha = 0.4 + part * 0.6;
    const r = 90 + part * 60;
    g.drawImage(glow, b.x - r, b.y - r, r * 2, r * 2);
    g.globalAlpha = 1;
  }
  if (b.rage && b.vol < 0.6) {
    g.lineWidth = 7;
    g.strokeStyle = `rgba(255,84,64,${1 - b.vol / 0.6})`;
    g.beginPath();
    g.arc(b.x, b.y, 60 + b.vol * 190, 0, TAU);
    g.stroke();
  }
}
// Stripes across the whole map, and whatever comes down them
function drawLanes(b, t) {
  for (const l of G.lanes) {
    const long = WW + WH,
      part = Math.min(1, 1 - l.t / l.T),
      after = l.t < 0 ? -l.t / FLASH : 0,
      thread = l.look === 'thread';
    g.save();
    g.translate(l.x, l.y);
    g.rotate(l.a);
    if (!after) {
      g.fillStyle = 'rgba(225,40,25,.2)';
      g.fillRect(-long, -l.half, long * 2, l.half * 2);
      g.fillStyle = 'rgba(225,40,25,.36)';
      g.fillRect(-long, -l.half * part, long * 2, l.half * 2 * part);
      g.fillStyle = 'rgba(255,243,207,.85)';
      g.fillRect(-long, -l.half - 1.5, long * 2, 3);
      g.fillRect(-long, l.half - 1.5, long * 2, 3);
      if (thread) {
        g.fillStyle = '#ffffff';
        g.fillRect(-long, -1.5, long * 2 * part, 3);
      }
    } else {
      g.globalAlpha = 1 - after;
      if (LANE_ART[l.look]) LANE_ART[l.look](l, after, long);
      else if (l.look === 'boss' && b) {
        // it goes by so fast that it is mostly a streak
        const at = (after * 2.4 - 1.2) * (long * 0.45);
        g.globalCompositeOperation = 'lighter';
        g.drawImage(light(bossCol(b)), at - 460, -l.half * 1.7, 620, l.half * 3.4);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
        const s = BOSSES[b.kind].size;
        g.drawImage(bossPic(b, t * 1000), at - s / 2, -s / 2, s, s);
      } else {
        const h = l.half * (thread ? 0.35 : 0.8) * (1 - after);
        g.fillStyle = l.look === 'claw' ? '#ffe0a0' : '#ffffff';
        g.beginPath();
        g.moveTo(-long, 0);
        g.lineTo(0, -h);
        g.lineTo(long, 0);
        g.lineTo(0, h);
        g.fill();
      }
    }
    g.restore();
    g.globalAlpha = 1;
  }
}
// The name of a finale, right across the screen
function drawCall() {
  const c = G.call;
  if (!c) return;
  g.font = '100px Caprasimo,Georgia,serif';
  const calm = still.matches,
    big = Math.min(96, (WW * 86) / (c.wide ??= g.measureText(c.text).width)),
    slam = calm ? 1 : 1 + 1.4 * Math.max(0, 1 - c.t / 0.16) ** 2,
    fade = Math.min(1, c.t / 0.1, (1.7 - c.t) / 0.4),
    y = WH * 0.3;
  g.save();
  g.globalAlpha = Math.max(0, fade);
  g.translate(WW / 2 + (calm ? 0 : (c.t - 0.8) * 14), y);
  g.rotate(-0.045);
  g.scale(slam, slam);
  g.fillStyle = 'rgba(12,6,22,.62)';
  g.beginPath();
  g.moveTo(-WW, -big * 0.78);
  g.lineTo(WW, -big * 0.62);
  g.lineTo(WW, big * 0.42);
  g.lineTo(-WW, big * 0.3);
  g.fill();
  txt(c.text, 0, big * 0.2 + big * 0.06, big, c.col[0]);
  txt(c.text, 0, big * 0.2, big, c.col[1]);
  g.restore();
  g.globalAlpha = 1;
}
// Flames around a boss that has powered up, one half behind it and one half in front
function fire(b, x, y, size, t, front) {
  const n = b.rage > 1 ? 18 : 12,
    calm = still.matches,
    power = (b.ward ? 1.3 : b.tired ? 0.35 : b.rage > 1 ? 1 : 0.72) * (b.show ?? 1);
  if (!front) {
    const r = size * (0.5 + 0.09 * b.rage) * (calm ? 1 : 1 + 0.05 * Math.sin(t * 9));
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, 0.62 * power);
    g.drawImage(light(bossCol(b)), x - r, y - r, r * 2, r * 2);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  if (picture.light) return;
  for (const [k, col, o] of [
    [1, bossCol(b), 0.55],
    [0.55, bossCol(b, 1), 0.8],
  ]) {
    g.globalAlpha = Math.min(1, o * power);
    g.fillStyle = col;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      if (Math.sin(a) > 0 !== front) continue;
      const lick = calm ? 0.8 : 0.62 + 0.38 * Math.sin(t * (7 + (i % 5)) + i * 2.1),
        X = x + Math.cos(a) * size * 0.36,
        Y = y + size * 0.29 + Math.sin(a) * size * 0.08,
        w = size * 0.062 * k,
        tall = size * (front ? 0.15 : 0.44) * lick * k * Math.min(1.2, power) * (0.7 + ((i * 7) % 5) * 0.12),
        tip = X + (calm ? 0 : Math.sin(t * 5 + i) * w * 0.8);
      g.moveTo(X - w, Y);
      g.quadraticCurveTo(X - w * 0.9, Y - tall * 0.55, tip, Y - tall);
      g.quadraticCurveTo(X + w * 0.9, Y - tall * 0.45, X + w, Y);
    }
    g.fill();
  }
  g.globalAlpha = 1;
}
// A circle that closes on the spot where something is about to land
function landing(x, y, r, open, fill = 'rgba(207,53,39,.32)', edge = '#fff3cf') {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = edge;
  g.beginPath();
  g.arc(x, y, Math.max(4, r * open), 0, TAU);
  g.stroke();
}
// The path of a charge
function stripe(b) {
  const far = b.kind === 'king' ? 640 : 400,
    X = b.x + b.vx * far,
    Y = b.y + b.vy * far;
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(225,40,25,.4)';
  g.lineWidth = b.kind === 'king' || b.kind === 'bear' ? 84 : 60;
  g.beginPath();
  g.moveTo(b.x, b.y);
  g.lineTo(X, Y);
  g.stroke();
  g.strokeStyle = 'rgba(255,235,190,.85)';
  g.lineWidth = 3;
  g.setLineDash([14, 12]);
  g.beginPath();
  g.moveTo(b.x, b.y);
  g.lineTo(X, Y);
  g.stroke();
  g.setLineDash([]);
}

// ==== Things that fall ====
const FALLING = {
  ice: ['rgba(40,110,200,.28)', '#ffffff'],
  ball: ['rgba(40,110,200,.28)', '#ffffff'],
  pot: ['rgba(200,110,10,.3)', '#fff3cf'],
  sting: ['rgba(207,53,39,.3)', '#fff3cf'],
};
function falling(f) {
  if (LANDS[f.kind]) return giantFall(f);
  const p = 1 - Math.max(0, f.t) / f.T;
  landing(f.x, f.y, 42, 1 - p, ...FALLING[f.kind]);
  if (f.kind === 'pot') {
    // thrown in a high curve, turning over and over
    g.save();
    g.translate(f.x, f.y - Math.sin((1 - p) * 1.571) * 330);
    g.rotate((1 - p) * 7);
    pth(g, 'M-15 -8L-19 4L-14 17H14L19 4L15 -8Z', '#c9682e', '#23120a', 3);
    pth(g, 'M-15 -8L-19 4L-14 17H-3L-5 -8Z', '#e08a4c');
    pth(g, 'M-16 -14H16V-6H-16Z', '#ffc021', '#23120a', 3);
    g.restore();
    return;
  }
  if (p < 0.55) return;
  g.save();
  g.translate(f.x, f.y - 420 * (1 - (p - 0.55) / 0.45));
  if (f.kind === 'ball') {
    pth(g, 'M-24 -14L-10 -29L12 -28L26 -12L25 8L11 24L-11 25L-25 9Z', '#e3f0f8', '#1f5f9a', 3);
    pth(g, 'M-24 -14L-10 -29L12 -28L2 -6L-12 6L-25 9Z', '#ffffff');
  } else {
    const ice = f.kind === 'ice';
    pth(g, 'M-13 -62L13 -62L3 6L0 12Z', ice ? '#8fd0f5' : '#ffcf57', ice ? '#1f5f9a' : '#cf3527', 3);
    pth(g, 'M-7 -58L0 -58L0 2Z', '#ffffff');
  }
  g.restore();
}
// What a pot of honey leaves behind
function puddle(p) {
  if (p.what === 'egg') return eggPuddle(p);
  const s = Math.min(1, p.age * 4);
  g.globalAlpha = Math.max(0, Math.min(0.9, (6 - p.age) * 1.2));
  ell(g, p.x, p.y + 3, 46 * s, 33 * s, '#b86400');
  ell(g, p.x, p.y, 43 * s, 30 * s, '#ffb52a');
  ell(g, p.x - 12 * s, p.y - 9 * s, 13 * s, 6 * s, '#fff0ae');
  g.globalAlpha = 1;
}

// ==== Over the boss ====
const SHOTS = {
  sting: ['rgba(60,5,0,.35)', 'M-12 -6Q2 -7 16 0Q2 7 -12 6Z', '#ffcf57', '#cf3527'],
  ice: ['rgba(20,70,120,.3)', 'M-13 0L-3 -7L17 0L-3 7Z', '#74c0f2', '#1f5f9a'],
  bean: [
    'rgba(90,20,0,.3)',
    'M-12 -3Q-9 -10 0 -7Q9 -11 13 -3Q14 8 3 8Q-3 5 -7 8Q-15 6 -12 -3Z',
    '#e8662a',
    '#7a2a0c',
  ],
  leaf: ['rgba(10,50,10,.3)', 'M-15 0L-4 -8L16 0L-4 8Z', '#a5e06a', '#2f6a26'],
};
function drawShots(b, now) {
  for (const s of G.sh) {
    const [shade, path, fill, edge] = SHOTS[s.kind || 'sting'];
    g.save();
    g.translate(s.x, s.y);
    if (s.wait > 0) {
      // not moving yet: it grows out of a red dot
      ell(g, 0, 0, 15, 15, 'rgba(207,53,39,.4)');
      g.scale(0.6 + 0.4 * Math.max(0, 1 - s.wait), 0.6 + 0.4 * Math.max(0, 1 - s.wait));
    }
    g.rotate(s.a + (s.kind === 'leaf' ? now / 90 : 0));
    ell(g, 0, 0, 15, 8, shade);
    pth(g, path, fill, edge, 2.8);
    g.restore();
  }
  for (const c of G.march) {
    if (c.wait > 0) {
      const s = 1 + 0.18 * Math.sin(now / 70);
      ell(g, c.x, c.y, 17 * s, 17 * s, 'rgba(207,53,39,.4)');
      txt('!', c.x, c.y + 7, 19, '#fff3cf');
      continue;
    }
    ell(g, c.x + 4, c.y + 26, 18, 6, 'rgba(5,30,25,.26)');
    spr(waspS()[Math.floor(now / 40) % 3], c.x, c.y - 6, 78, c.vx < 0);
  }
  if (b?.st === 'lick') tongue(b);
  giantOver(b, now / 1000);
}
function tongue(b) {
  const part = 1 - Math.max(0, b.t) / LICK,
    far = b.warn.far * (part < 0.36 ? part / 0.36 : 1 - (part - 0.36) / 0.64),
    x = b.x + (Math.cos(b.warn.a) < 0 ? -44 : 44),
    y = b.y - 8,
    X = b.x + Math.cos(b.warn.a) * far,
    Y = b.y + Math.sin(b.warn.a) * far;
  g.lineCap = 'round';
  for (const [col, w] of [
    ['#5a1428', 21],
    ['#f0608a', 14],
    ['#ff9ab8', 4],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
  }
  ell(g, X, Y, 17, 15, '#5a1428');
  ell(g, X, Y, 13.5, 11.5, '#f0608a');
}
