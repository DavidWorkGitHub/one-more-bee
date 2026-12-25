// What boss fights draw besides the boss: shapes that warn, rings, falling things, cadets and a very long tongue.

// Under everything else
function drawWarnings(b, t) {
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
  if (!b) return;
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
  leaf: ['rgba(10,50,10,.3)', 'M-15 0L-4 -8L16 0L-4 8Z', '#a5e06a', '#2f6a26'],
};
function drawShots(b, now) {
  for (const s of G.sh) {
    const [shade, path, fill, edge] = SHOTS[s.kind || 'sting'];
    g.save();
    g.translate(s.x, s.y);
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
const starPic = () =>
  (starPic.made ??= mk(52, (x) => {
    x.translate(26, 26);
    x.fillStyle = '#ffd23a';
    x.strokeStyle = '#23120a';
    x.lineWidth = 5;
    x.lineJoin = 'round';
    x.beginPath();
    for (let i = 0; i < 10; i++)
      x.lineTo(Math.cos(i * 0.628) * (i % 2 ? 9 : 20), Math.sin(i * 0.628) * (i % 2 ? 9 : 20));
    x.closePath();
    x.stroke();
    x.fill();
  }));
function drawBoss(b, now, t) {
  const { size: full } = BOSSES[b.kind],
    size = full * (b.mini ? 0.84 : 1),
    hop = b.st === 'leap' ? Math.sin((1 - Math.max(0, b.t) / b.T) * Math.PI) * 90 : 0,
    up = b.up || 0,
    walks = !['hornet', 'queen', 'rime', 'sarge'].includes(b.kind); // the ones that walk sit lower
  g.globalAlpha = b.show ?? 1;
  ell(
    g,
    b.x + 8,
    b.y + 58 - up * 50,
    (size / 4 - hop * 0.2) * (walks ? 1.1 : 1) * (1 - up * 0.35),
    16,
    'rgba(5,30,25,.32)',
  );
  if (up < 0.98) {
    g.globalAlpha *= 1 - up * up;
    spr(
      bossPic(b, now),
      b.x + (['aim', 'warn'].includes(b.st) && !still.matches ? rnd(3, -3) : 0),
      b.y - (b.kind === 'weaver' ? 8 : walks ? 20 : 26) - hop - up * 560,
      size,
      b.f,
    );
  }
  g.globalAlpha = 1;
  if (b.st === 'dizzy')
    for (let i = 0; i < 4; i++) {
      const a = t * 4 + i * 1.57;
      g.drawImage(starPic(), b.x + Math.cos(a) * 46 - 13, b.y - 84 + Math.sin(a) * 13 - 13, 26, 26);
    }
}
