// Everything drawn in code: bees, wasps, flowers, trees, the hive and both backgrounds.

const cv = $('cv'),
  g = cv.getContext('2d'),
  still = matchMedia('(prefers-reduced-motion:reduce)');
let W = 800,
  H = 500,
  D = 1,
  Z = 1,
  WW = 800,
  WH = 500,
  back,
  pond = null;
const TAU = 7,
  ell = (c, x, y, a, b, f, r = 0) => {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU);
    c.fill();
  };
const rad = (c, x, y, r, ...s) => {
    const q = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
    s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v));
    return q;
  },
  lin = (c, x, y, X, Y, ...s) => {
    const q = c.createLinearGradient(x, y, X, Y);
    s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v));
    return q;
  };
const mk = (n, f) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  f(c.getContext('2d'));
  return c;
};
const pth = (c, d, f, s, w) => {
  const p = new Path2D(d);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.stroke(p);
  }
  return p;
};
const glow = mk(128, (x) => {
  x.fillStyle = (() => {
    const q = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,240,160,.9)');
    q.addColorStop(0.4, 'rgba(255,225,110,.35)');
    q.addColorStop(1, 'rgba(255,220,90,0)');
    return q;
  })();
  x.fillRect(0, 0, 128, 128);
});
const cloud = mk(256, (x) => {
  for (const [a, b, r] of [
    [90, 130, 80],
    [150, 110, 90],
    [180, 150, 70],
    [110, 160, 70],
  ]) {
    const q = x.createRadialGradient(a, b, 0, a, b, r);
    q.addColorStop(0, 'rgba(8,40,50,.16)');
    q.addColorStop(1, 'rgba(8,40,50,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, 256, 256);
  }
});
function leaf(c, x, y, a, l, w, A, B) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const p = new Path2D(`M0 0Q${l * 0.35} ${-w} ${l} 0Q${l * 0.35} ${w} 0 0Z`);
  c.fillStyle = lin(c, 0, -w, 0, w, A, B);
  c.fill(p);
  c.strokeStyle = 'rgba(255,255,255,.16)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(3, 0);
  c.lineTo(l * 0.88, 0);
  c.stroke();
  c.restore();
}
function blossom(c, k) {
  const [n, l, w, A, B, ly, C1, C2, r] = KIND[k];
  for (let i = 0; i < 4; i++) leaf(c, 0, 0, i * 1.6 + 0.5, 82, 17, '#57a046', '#1f5a34');
  ell(c, 5, 9, l * 0.95, l * 0.9, 'rgba(10,40,20,.28)');
  for (let y = 0; y < ly; y++) {
    const s = 1 - y * 0.27;
    for (let i = 0; i < n; i++) {
      c.save();
      c.rotate(((i + y * 0.5) / n) * Math.PI * 2);
      const L = l * s,
        V = w * s;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-V * 1.25, -L * 0.35, -V * 1.1, -L * 0.98, 0, -L);
      c.bezierCurveTo(V * 1.1, -L * 0.98, V * 1.25, -L * 0.35, 0, 0);
      c.fillStyle = lin(c, 0, 0, 0, -L, B, A);
      c.fill();
      c.strokeStyle = 'rgba(60,10,40,.16)';
      c.lineWidth = 1.4;
      c.stroke();
      c.beginPath();
      c.moveTo(0, -r);
      c.lineTo(0, -L * 0.72);
      c.stroke();
      c.restore();
    }
  }
  ell(c, 0, 2, r * 1.12, r * 1.12, 'rgba(50,15,5,.3)');
  ell(c, 0, 0, r, r, rad(c, 0, 0, r, C1, C2));
  c.fillStyle = 'rgba(255,255,255,.35)';
  for (let i = 0; i < 14; i++) {
    const q = i * 2.4,
      d = r * 0.8 * Math.sqrt(i / 14);
    c.fillRect(Math.cos(q) * d - 1.3, Math.sin(q) * d - 1.3, 2.6, 2.6);
  }
}
const FS = {};
for (const k in KIND)
  FS[k] = mk(200, (x) => {
    x.translate(100, 100);
    x.scale(1.15, 1.15);
    blossom(x, k);
  });
const wings = (x, a, b, cx, cy, l, w, f) => {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  x.fillStyle = lin(x, 0, 0, 0, -l, 'rgba(150,215,235,.75)', 'rgba(255,255,255,.95)');
  x.beginPath();
  x.ellipse(0, -l * 0.5, w, l * 0.5, 0, 0, TAU);
  x.fill();
  x.strokeStyle = 'rgba(60,120,140,.45)';
  x.lineWidth = 1.2;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, -l * 0.85);
  x.moveTo(0, -l * 0.35);
  x.lineTo(w * 0.5, -l * 0.7);
  x.stroke();
  x.restore();
};
const beeS = [-0.75, -0.2, 0.3].map((f) =>
  mk(96, (x) => {
    wings(x, f - 0.35, 0, 46, 44, 40, 11);
    const b = pth(
      x,
      'M8 58Q14 36 44 37Q66 38 66 57Q66 76 42 77Q16 76 8 58Z',
      rad(x, 38, 56, 34, '#ffe88a', '#ffb91f', '#d67900'),
    );
    x.save();
    x.clip(b);
    x.fillStyle = '#43200a';
    for (const q of [20, 36, 52]) {
      x.beginPath();
      x.moveTo(q, 30);
      x.quadraticCurveTo(q + 10, 56, q, 84);
      x.lineTo(q + 9, 84);
      x.quadraticCurveTo(q + 19, 56, q + 9, 30);
      x.fill();
    }
    ell(x, 38, 82, 34, 13, 'rgba(130,50,0,.28)');
    x.restore();
    x.strokeStyle = '#ffdf7a';
    x.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      x.beginPath();
      x.moveTo(62 + (i % 2) * 3, 42 + i * 5);
      x.lineTo(57, 40 + i * 5);
      x.stroke();
    }
    ell(x, 72, 56, 13, 13.5, rad(x, 72, 56, 14, '#7a4314', '#3a1a06'));
    ell(x, 76, 52, 4.8, 5.4, '#fff');
    ell(x, 77.5, 52.5, 2.6, 3.2, '#1a0800');
    ell(x, 78, 51, 1, 1, '#fff');
    ell(x, 70, 61, 3, 2, 'rgba(255,120,110,.75)');
    pth(x, 'M71 43Q72 32 80 31M77 45Q82 38 88 39', 0, '#3a1a06', 2.4);
    wings(x, f + 0.2, 0, 54, 44, 42, 12);
  }),
);
function waspDraw(x, f, big) {
  wings(x, f - 0.7, 0, 52, 46, 52, 10);
  pth(x, 'M58 66Q54 82 46 88M64 66Q66 80 60 90M70 64Q78 76 76 88', 0, '#1f0c06', 3);
  const b = pth(
    x,
    'M1 78Q14 40 44 46Q58 50 54 60Q40 76 1 78Z',
    rad(x, 34, 56, 38, '#ffc04a', '#ff7a1a', '#b83a06'),
  );
  x.save();
  x.clip(b);
  x.fillStyle = '#1f0c06';
  for (const q of [12, 24, 36, 48]) {
    x.beginPath();
    x.moveTo(q, 36);
    x.quadraticCurveTo(q + 9, 60, q - 2, 84);
    x.lineTo(q + 4, 84);
    x.quadraticCurveTo(q + 15, 60, q + 6, 36);
    x.fill();
  }
  x.restore();
  ell(x, 62, 56, 13, 12, rad(x, 62, 56, 14, '#7a2f10', '#260d05'));
  pth(x, 'M70 44Q88 34 100 50L103 64Q92 74 74 68Q68 54 70 44Z', rad(x, 86, 54, 20, '#ffb03a', '#e2610f'));
  pth(x, 'M82 44L99 53L86 59Z', '#1f0c06');
  ell(x, 91, 53, 3.2, 2.6, '#ff3a24');
  pth(x, 'M96 66L106 70L100 60M90 69L98 77L97 66', '#1f0c06');
  pth(x, 'M80 42Q84 26 98 24M88 43Q96 32 108 34', 0, '#1f0c06', 2.6);
  wings(x, f, 0, 60, 46, 54, 11);
  if (big) {
    pth(
      x,
      'M68 42L64 16L77 27L84 8L92 26L105 17L100 44Q84 36 68 42Z',
      lin(x, 64, 8, 100, 44, '#fff0a0', '#e08a00'),
    );
    ell(x, 84, 30, 3.5, 3.5, '#e03a2a');
  }
}
function beetleDraw(x, f, armour) {
  pth(x, `M30 80L${22 + f} 96M50 84L${50 - f} 99M70 80L${78 + f} 95`, 0, '#0a2a30', 5);
  const shell = pth(
    x,
    'M8 72Q8 34 48 32Q84 32 88 70Q70 86 44 86Q16 86 8 72Z',
    armour
      ? rad(x, 48, 58, 44, '#b8fff0', '#25a596', '#0a4650')
      : rad(x, 48, 58, 44, '#ffd9c9', '#e08a86', '#8a3a56'),
  );
  x.save();
  x.clip(shell);
  if (armour) {
    x.strokeStyle = '#07343c';
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(4, 62);
    x.quadraticCurveTo(46, 48, 90, 58);
    x.stroke();
    for (const [a, b, r] of [
      [28, 48, 6],
      [52, 42, 5],
      [66, 54, 5.5],
      [38, 70, 6],
      [62, 74, 5],
    ])
      ell(x, a, b, r, r * 0.8, 'rgba(6,50,60,.65)');
    ell(x, 40, 40, 20, 5, 'rgba(255,255,255,.55)', -0.15);
  } else {
    x.strokeStyle = 'rgba(110,30,60,.5)';
    x.lineWidth = 2.5;
    for (const k of [26, 42, 58, 72]) {
      x.beginPath();
      x.moveTo(k, 28);
      x.quadraticCurveTo(k + 7, 58, k, 90);
      x.stroke();
    }
  }
  x.restore();
  if (!armour) {
    pth(x, 'M10 58Q10 30 34 24L42 42L28 48L30 60Z', rad(x, 26, 40, 22, '#b8fff0', '#25a596', '#0a4650'));
    pth(x, 'M56 30L66 22Q80 28 86 46L70 50L66 38Z', rad(x, 70, 36, 18, '#b8fff0', '#25a596', '#0a4650'));
  }
  ell(x, 90, 70, 14, 13, rad(x, 90, 70, 15, '#3d6a78', '#0a2a30'));
  pth(x, 'M92 60Q106 54 104 34Q116 52 102 68Z', lin(x, 92, 60, 108, 40, '#0a2a30', '#5fd6c4'));
  pth(x, 'M88 62L103 68L91 73Z', '#ffe27a');
  ell(x, 95, 68, 2.6, 2.4, '#b3201a');
}
function flyDraw(x, f) {
  wings(x, f - 0.55, 0, 66, 50, 58, 8);
  wings(x, f - 1.05, 0, 60, 52, 50, 8);
  for (let i = 0; i < 6; i++) {
    const X = 8 + i * 9.5;
    ell(x, X, 60 - i * 0.7, 6.4, 4 + i * 0.4, rad(x, X, 58, 7, '#f3c4ff', '#b03fe0', '#5a1a8a'));
  }
  pth(x, 'M60 66L56 80M68 68L68 82M75 66L80 79', 0, '#3a0f5a', 3);
  ell(x, 68, 56, 13, 11, rad(x, 68, 56, 14, '#f7d0ff', '#a838dc', '#4a1478'));
  wings(x, f + 0.05, 0, 72, 48, 58, 8);
  ell(x, 88, 57, 11, 10, rad(x, 88, 57, 12, '#c070f0', '#4a1478'));
  ell(x, 92, 53, 8, 8.5, rad(x, 92, 53, 9, '#ffb0a0', '#e0301f', '#7a0a10'));
  ell(x, 95, 50, 2.2, 2.4, '#fff');
}
function weaverDraw(x, f) {
  // far legs, body, then near legs
  const leg = (sx, k, y, col) =>
    pth(
      x,
      `M${sx} 62Q${sx + k * 0.55} ${y - 26 + f} ${sx + k} ${y}L${sx + k * 1.22} ${y + 26 - f}`,
      0,
      col,
      5,
    );
  for (const [s, k, y] of [
    [54, -34, 42],
    [58, -20, 36],
    [66, 18, 36],
    [70, 32, 42],
  ])
    leg(s, k, y, '#2a1238');
  const b = pth(
    x,
    'M4 56Q6 24 36 24Q62 26 62 56Q60 84 34 84Q8 84 4 56Z',
    rad(x, 34, 54, 34, '#a06ad0', '#5b2a86', '#220c38'),
  );
  x.save();
  x.clip(b);
  x.fillStyle = '#ffcf57';
  for (const [X, Y, r] of [
    [33, 38, 8],
    [33, 55, 11],
    [33, 72, 7],
  ]) {
    x.beginPath();
    x.moveTo(X, Y - r);
    x.lineTo(X + r * 0.8, Y);
    x.lineTo(X, Y + r);
    x.lineTo(X - r * 0.8, Y);
    x.fill();
  }
  ell(x, 22, 36, 12, 6, 'rgba(255,255,255,.3)', -0.6);
  x.restore();
  ell(x, 72, 60, 19, 17, rad(x, 72, 60, 20, '#8a55ba', '#4a2070', '#1c0a30'));
  for (const [X, Y, r] of [
    [80, 54, 5.5],
    [87, 57, 4.5],
    [76, 47, 3],
    [84, 47, 3],
  ]) {
    ell(x, X, Y, r, r, '#ff5440');
    ell(x, X + r * 0.3, Y - r * 0.3, r * 0.35, r * 0.35, '#fff');
  }
  pth(x, 'M82 70Q86 80 81 86Q79 78 76 73ZM89 68Q95 77 91 84Q88 77 84 72Z', '#fff3cf');
  for (const [s, k, y] of [
    [52, -42, 58],
    [58, -24, 52],
    [70, 22, 52],
    [76, 34, 56],
  ])
    leg(s, k, y, '#5b2a86');
}
const weaverS = [-3, 3].map((f) =>
  mk(336, (x) => {
    x.scale(2.5, 2.5);
    x.translate(22, 20);
    weaverDraw(x, f);
  }),
);
const beetleS = [true, false].map((a) =>
    [-3, 3].map((f) =>
      mk(224, (x) => {
        x.scale(1.85, 1.85);
        x.translate(2, 6);
        beetleDraw(x, f, a);
      }),
    ),
  ),
  flyS = [-0.5, 0.35].map((f) =>
    mk(224, (x) => {
      x.scale(1.85, 1.85);
      x.translate(6, 12);
      flyDraw(x, f);
    }),
  );
const waspS = [-0.9, 0.1].map((f) =>
    mk(224, (x) => {
      x.translate(8, 20);
      x.scale(1.8, 1.8);
      waspDraw(x, f);
    }),
  ),
  queenS = [-0.9, 0.1].map((f) =>
    mk(336, (x) => {
      x.translate(14, 34);
      x.scale(2.65, 2.65);
      waspDraw(x, f, 1);
    }),
  );
const wet = (x, y) => pond && Math.hypot(pond.x - x, (pond.y - y) * 1.25) < pond.r + 16;
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function mush(c, x, y, s, A, B) {
  ell(c, x + 4 * s, y + 3 * s, 13 * s, 5 * s, 'rgba(0,0,0,.25)');
  c.fillStyle = lin(c, x - 5 * s, 0, x + 5 * s, 0, '#fff3dc', '#c9ad8c');
  c.fillRect(x - 4 * s, y - 14 * s, 8 * s, 16 * s);
  pth(
    c,
    `M${x - 16 * s} ${y - 11 * s}Q${x - 13 * s} ${y - 31 * s} ${x} ${y - 31 * s}Q${x + 13 * s} ${y - 31 * s} ${x + 16 * s} ${y - 11 * s}Q${x} ${y - 5 * s} ${x - 16 * s} ${y - 11 * s}Z`,
    rad(c, x, y - 18 * s, 17 * s, A, B),
  );
  for (const [a, b, r] of [
    [-6, -19, 3],
    [4, -25, 2.4],
    [8, -15, 2.2],
  ])
    ell(c, x + a * s, y + b * s, r * s, r * 0.8 * s, 'rgba(255,255,255,.85)');
}
function field(c) {
  const b = biome(),
    q = seeded(b.from * 977 + 3),
    n = b.from === 9;
  c.fillStyle = lin(c, 0, 0, WW, WH, ...b.g);
  c.fillRect(0, 0, WW, WH);
  for (let i = 0; i < 22; i++) {
    const x = q() * WW,
      y = q() * WH,
      r = 70 + q() * 150,
      k = i % 2;
    c.save();
    c.translate(x, y);
    c.scale(1.6, 0.75);
    const f = c.createRadialGradient(0, 0, 0, 0, 0, r);
    f.addColorStop(0, k ? b.hi + '66' : b.g[2] + '66');
    f.addColorStop(1, (k ? b.hi : b.g[2]) + '00');
    c.fillStyle = f;
    c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
  }
  const cs = Math.max(3, Math.round(WW / 150)),
    rs = Math.max(3, Math.round(WH / 125));
  for (let y = 0; y < rs; y++)
    for (let x = 0; x < cs; x++) {
      const X = ((x + 0.5 + (y % 2 ? 0.25 : -0.25) + Math.sin(x * 3 + y * 5) * 0.16) / cs) * WW,
        Y = ((y + 0.6 + Math.sin(x * 4 + y * 2) * 0.24) / rs) * WH;
      if (wet(X, Y)) continue;
      clump(c, q, X, Y, 30 + ((x * 7 + y * 5) % 3) * 8, 0.85, b.g[2], (x + y) % 2 ? b.hi : b.g[0]);
    }
  for (let i = 0; i < 90; i++) {
    const e = Math.floor(i / 9),
      d = Math.sqrt(i % 9) * 11,
      x = ((e * 0.37 + 0.12) % 1) * WW + Math.cos(i * 2.4) * d,
      y = ((e * 0.61 + 0.2) % 1) * WH + Math.sin(i * 2.4) * d * 0.7;
    for (let j = 0; j < 4; j++)
      ell(
        c,
        x + Math.cos(j * 1.57) * 2.4,
        y + Math.sin(j * 1.57) * 2.4,
        2,
        2,
        n ? '#a8e8e0' : i % 3 ? '#fff' : '#ffe27a',
      );
  }
  pond = null;
  if (b.from === 1 || n) {
    const x = WW * 0.93,
      y = WH * 0.8,
      r = Math.min(150, WW * 0.28);
    pond = { x, y, r: r + 22 };
    c.save();
    c.translate(x, y);
    c.scale(1, 0.8);
    ell(c, 0, 4, r + 13, r + 13, n ? '#0d2442' : '#3f7a3a');
    ell(c, 0, 0, r + 5, r + 5, n ? '#56708a' : '#cdbf8d');
    ell(c, 0, 0, r, r, lin(c, -r, -r, r, r, n ? '#5a9ac0' : '#b5f0ee', n ? '#1f3f7a' : '#2c93b5'));
    c.strokeStyle = 'rgba(255,255,255,.45)';
    c.lineWidth = 3;
    for (const [a, s] of [
      [0.75, 3.3],
      [0.5, 3.7],
    ]) {
      c.beginPath();
      c.arc(0, 0, r * a, s, s + 0.9);
      c.stroke();
    }
    for (const [a, d, s] of [
      [2.7, 0.6, 22],
      [3.6, 0.35, 17],
      [4.5, 0.7, 19],
    ]) {
      const X = Math.cos(a) * r * d,
        Y = Math.sin(a) * r * d;
      c.fillStyle = '#2f8a4a';
      c.beginPath();
      c.moveTo(X, Y);
      c.arc(X, Y, s, 0.4, 5.9);
      c.fill();
      if (s > 18) c.drawImage(FS.mallow, X - 13, Y - 13, 26, 26);
    }
    c.restore();
  }
  if (b.from === 4)
    for (const [X, Y, s] of [
      [0.08, 0.3, 1],
      [0.93, 0.86, 1.2],
    ]) {
      const x = X * WW,
        y = Y * WH,
        r = 44 * s;
      ell(c, x + 12, y + r * 0.7, r * 1.3, r * 0.45, 'rgba(60,50,0,.3)');
      c.fillStyle = lin(c, 0, y - r, 0, y + r, '#ffe07a', '#b87a18');
      c.beginPath();
      c.roundRect(x - r * 0.2, y - r, r * 1.4, r * 1.8, r * 0.4);
      c.fill();
      ell(c, x - r * 0.2, y - r * 0.1, r * 0.62, r * 0.9, rad(c, x - r * 0.2, y, r, '#fff0a8', '#d09a2a'));
      c.strokeStyle = '#a86c12';
      c.lineWidth = 2.5;
      for (let i = 1; i < 4; i++) {
        c.beginPath();
        c.ellipse(x - r * 0.2, y - r * 0.1, r * 0.15 * i, r * 0.22 * i, 0, 0, TAU);
        c.stroke();
      }
    }
  if (b.from === 6) {
    const x = WW * 0.86,
      y = WH * 0.82;
    ell(c, x + 8, y + 26, 100, 20, 'rgba(40,10,0,.3)');
    c.fillStyle = lin(c, 0, y - 28, 0, y + 28, '#b07a4c', '#4a2716');
    c.beginPath();
    c.roundRect(x - 90, y - 26, 180, 52, 24);
    c.fill();
    ell(c, x - 80, y, 17, 26, rad(c, x - 80, y, 26, '#f0c890', '#a8713f'));
    c.strokeStyle = '#7a4a26';
    c.lineWidth = 2;
    for (const r of [0.35, 0.65]) {
      c.beginPath();
      c.ellipse(x - 80, y, 17 * r, 26 * r, 0, 0, TAU);
      c.stroke();
    }
    ell(c, x + 20, y - 24, 50, 9, '#7c9a3a');
    mush(c, x + 30, y - 24, 1, '#ff8a6a', '#b3241a');
    for (let i = 0; i < 70; i++)
      leaf(
        c,
        q() * WW,
        q() * WH,
        q() * 6,
        13 + q() * 7,
        5,
        ['#ffb04a', '#e85a2a', '#c9361f'][i % 3],
        '#7a2a14',
      );
  }
  for (let i = 0; i < 7; i++) {
    const x = q() * WW,
      y = q() * WH,
      z = 9 + q() * 12;
    if (wet(x, y)) continue;
    ell(c, x + 4, y + z * 0.6, z * 1.5, z * 0.7, 'rgba(0,20,10,.25)');
    ell(c, x, y, z * 1.4, z, rad(c, x, y, z * 1.4, n ? '#a9c4d6' : '#f4efe0', n ? '#3f5878' : '#8d8a7c'));
    for (const [a, s] of [
      [-1.2, 0.6],
      [1.25, 0.7],
      [-0.6, 0.5],
      [0.7, 0.45],
    ])
      tuft(c, q, x + a * z, y + z * 0.95, s, b.g[2], b.hi);
  }
  if (b.from !== 4)
    for (let i = 0; i < 6; i++) {
      const x = (i % 2 ? 0.05 + q() * 0.12 : 0.8 + q() * 0.15) * WW,
        y = (0.2 + q() * 0.75) * WH;
      if (wet(x, y)) continue;
      if (n) c.drawImage(glow, x - 45, y - 62, 90, 90);
      mush(c, x, y, 0.7 + q() * 0.5, n ? '#c8fff2' : '#ff9a7a', n ? '#2aa89a' : '#c4302a');
    }
  if (!n) {
    c.fillStyle = 'rgba(255,250,200,.11)';
    for (const [a, w] of [
      [-0.1, 0.16],
      [0.2, 0.1],
      [0.48, 0.2],
    ]) {
      c.beginPath();
      c.moveTo(WW * a, 0);
      c.lineTo(WW * (a + w), 0);
      c.lineTo(WW * (a + w + 0.5), WH);
      c.lineTo(WW * (a + 0.38), WH);
      c.fill();
    }
  }
  const A = n ? '#1c5560' : b.from === 6 ? '#7a3f24' : '#2a7a3c',
    B = n ? '#081a38' : b.from === 6 ? '#36160f' : '#0d3f2c';
  for (let i = 0; i < 64; i++) {
    const e = i % 4,
      t = q();
    const x = e === 0 ? t * WW : e === 1 ? t * WW : e === 2 ? -8 : WW + 8,
      y = e === 0 ? WH + 10 : e === 1 ? -10 : t * WH,
      a = (e === 0 ? -1.57 : e === 1 ? 1.57 : e === 2 ? 0 : 3.14) + (q() - 0.5) * 1.7;
    leaf(c, x, y, a, e === 1 ? 90 : 46 + q() * 46, 11 + q() * 9, A, B);
  }
}
// one tapered tuft of grass, dark at the root and light at the tips
function tuft(c, q, x, y, s, A, B) {
  c.fillStyle = lin(c, 0, y, 0, y - 21 * s, A, B);
  for (const j of [-3, 3, -2, 2, -1, 1, 0]) {
    const X = x + j * 2 * s,
      h = (21 - Math.abs(j) * 3.2 + q() * 4) * s,
      T = X + j * 3.6 * s;
    c.beginPath();
    c.moveTo(X - 1.7 * s, y);
    c.quadraticCurveTo(X - 1.4 * s + j * s * 0.6, y - h * 0.6, T, y - h);
    c.quadraticCurveTo(X + 2 * s + j * s * 0.8, y - h * 0.5, X + 1.7 * s, y);
    c.fill();
  }
}
// an oval clump: tall in the middle, short at the rim, drawn back to front
function clump(c, q, x, y, r, s, A, B) {
  const p = [];
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i / 15);
    p.push([x + Math.cos(a) * d * r, y + Math.sin(a) * d * r * 0.42, s * (1.15 - d * 0.5)]);
  }
  p.sort((a, b) => a[1] - b[1]);
  ell(c, x, y + 2, r * 1.25, r * 0.5, 'rgba(5,45,25,.08)');
  for (const [a, b, z] of p) tuft(c, q, a, b, z, A, B);
}
function pine(c, x, y, h, A, B) {
  c.fillStyle = A;
  c.fillRect(x - h * 0.025, y - h * 0.12, h * 0.05, h * 0.13);
  for (let i = 0; i < 6; i++) {
    const t = i / 6,
      w = h * (0.23 - t * 0.19),
      b = y - h * (0.08 + t * 0.72),
      e = b - h * 0.3;
    c.fillStyle = lin(c, x - w, 0, x + w, 0, B, A);
    c.beginPath();
    c.moveTo(x, e);
    c.quadraticCurveTo(x + w * 0.35, b - h * 0.1, x + w, b);
    for (let k = 1; k < 6; k++) c.lineTo(x + w - (w * 2 * k) / 6, b + (k % 2 ? h * 0.022 : -h * 0.008));
    c.lineTo(x - w, b);
    c.quadraticCurveTo(x - w * 0.35, b - h * 0.1, x, e);
    c.fill();
  }
}
// broadleaf tree: flared trunk, branches, overlapping leaf masses lit from the sun's side
function tree(c, x, y, h, wd, P, lit, sd) {
  const q = seeded(sd),
    [dk, md, lt, hi, tk, tl] = P,
    cy = y - h * 0.63,
    w = h * wd;
  ell(c, x - lit * h * 0.08, y + h * 0.012, w * 1.05, h * 0.045, 'rgba(5,45,30,.28)');
  pth(
    c,
    `M${x - h * 0.075} ${y + h * 0.01}Q${x - h * 0.03} ${y - h * 0.06} ${x - h * 0.028} ${y - h * 0.45}L${x + h * 0.028} ${y - h * 0.45}Q${x + h * 0.03} ${y - h * 0.06} ${x + h * 0.08} ${y + h * 0.01}Q${x} ${y - h * 0.012} ${x - h * 0.075} ${y + h * 0.01}Z`,
    lin(c, x - h * 0.04 * lit, 0, x + h * 0.04 * lit, 0, tk, tl),
  );
  for (const [a, b] of [
    [-0.6, 0.52],
    [0.62, 0.56],
    [-0.25, 0.68],
    [0.3, 0.72],
  ])
    pth(
      c,
      `M${x} ${y - h * 0.26}Q${x + w * a * 0.3} ${y - h * 0.38} ${x + w * a} ${y - h * b}`,
      0,
      tk,
      h * 0.026,
    );
  const L = [
    [0, -0.62, 0.5],
    [-0.42, -0.36, 0.5],
    [0.44, -0.34, 0.5],
    [-0.7, 0.06, 0.42],
    [0.7, 0.08, 0.42],
    [0, -0.08, 0.6],
    [-0.38, 0.34, 0.4],
    [0.4, 0.35, 0.4],
    [0, 0.4, 0.36],
  ].map(([a, b, r]) => [
    x + a * w + (q() - 0.5) * w * 0.1,
    cy + b * h * 0.36 + (q() - 0.5) * h * 0.03,
    r * w * (0.95 + q() * 0.16),
  ]);
  for (const [a, b, r] of L) ell(c, a, b + r * 0.13, r * 1.04, r * 0.96, dk);
  L.sort((a, b) => a[1] - b[1]);
  const top = [L[0], ...L.slice(1)].reverse();
  for (const [a, b, r] of top) {
    const gx = a + lit * r * 0.35,
      gy = b - r * 0.42,
      f = c.createRadialGradient(gx, gy, r * 0.05, a, b, r);
    f.addColorStop(0, lt);
    f.addColorStop(0.55, md);
    f.addColorStop(1, dk);
    ell(c, a, b, r, r * 0.92, f);
    for (let i = 0; i < 46; i++) {
      const t = q() * 6.283,
        d = Math.sqrt(q()) * r * 1.03,
        X = a + Math.cos(t) * d,
        Y = b + Math.sin(t) * d * 0.92,
        k = ((X - a) * lit - (Y - b) * 1.3) / r;
      ell(c, X, Y, h * 0.0135, h * 0.0075, k > 0.55 ? hi : k > 0.05 ? lt : k > -0.5 ? md : dk, q() * 3);
    }
  }
}
// straw hive: coiled ropes of straw, bound with bramble, shaded as one round dome
function skep(c, x, y, s, n) {
  const q = seeded(77),
    N = 12,
    R = (t) => s * 0.55 * Math.pow(1 - Math.pow(t, 2.5) * 0.93, 0.55),
    bot = y - s * 0.07,
    top = s * 1.06,
    h = top / N;
  ell(c, x + s * 0.05, y + s * 0.36, s * 0.86, s * 0.1, 'rgba(0,35,20,.38)');
  // stand
  for (const k of [-0.55, 0.43]) {
    c.fillStyle = lin(c, x + k * s, 0, x + (k + 0.12) * s, 0, '#b57a45', '#5a3118');
    c.beginPath();
    c.moveTo(x + k * s, y);
    c.lineTo(x + (k + 0.12) * s, y);
    c.lineTo(x + (k + (k < 0 ? 0.08 : 0.16)) * s, y + s * 0.37);
    c.lineTo(x + (k + (k < 0 ? -0.04 : 0.04)) * s, y + s * 0.37);
    c.fill();
  }
  c.fillStyle = '#4a2814';
  c.fillRect(x - s * 0.5, y + s * 0.17, s, s * 0.045);
  c.fillStyle = lin(c, 0, y - s * 0.08, 0, y + s * 0.09, '#e0a769', '#8a5128');
  c.beginPath();
  c.roundRect(x - s * 0.74, y - s * 0.075, s * 1.48, s * 0.085, s * 0.02);
  c.fill();
  c.fillStyle = lin(c, 0, y, 0, y + s * 0.07, '#9a5f33', '#5e351b');
  c.beginPath();
  c.roundRect(x - s * 0.74, y, s * 1.48, s * 0.07, s * 0.015);
  c.fill();
  c.strokeStyle = 'rgba(60,28,8,.4)';
  c.lineWidth = Math.max(1, s * 0.006);
  for (let i = 0; i < 9; i++) {
    const X = x - s * 0.7 + q() * s * 1.1,
      Y = y + s * (0.012 + q() * 0.045);
    c.beginPath();
    c.moveTo(X, Y);
    c.quadraticCurveTo(X + s * 0.12, Y + s * 0.012 * (q() - 0.5), X + s * 0.26, Y);
    c.stroke();
  }
  ell(c, x, bot + s * 0.02, s * 0.6, s * 0.045, 'rgba(50,20,0,.45)');
  // coils, bottom to top
  const dome = new Path2D();
  for (let i = 0; i < N; i++) {
    const t = (i + 0.35) / N,
      w = R(t),
      Y = bot - h * (i + 0.5),
      sag = h * 0.2,
      b = new Path2D();
    b.moveTo(x - w + h * 0.3, Y - h * 0.56);
    b.quadraticCurveTo(x, Y - h * 0.56 + sag, x + w - h * 0.3, Y - h * 0.56);
    b.bezierCurveTo(
      x + w + h * 0.32,
      Y - h * 0.5,
      x + w + h * 0.32,
      Y + h * 0.5,
      x + w - h * 0.3,
      Y + h * 0.56,
    );
    b.quadraticCurveTo(x, Y + h * 0.56 + sag, x - w + h * 0.3, Y + h * 0.56);
    b.bezierCurveTo(
      x - w - h * 0.32,
      Y + h * 0.5,
      x - w - h * 0.32,
      Y - h * 0.5,
      x - w + h * 0.3,
      Y - h * 0.56,
    );
    dome.addPath(b);
    c.fillStyle = lin(c, 0, Y - h * 0.55, 0, Y + h * 0.75, '#ffe6a0', '#efb64c', '#a5661b');
    c.fill(b);
    c.save();
    c.clip(b);
    for (let k = 0; k < (w * 2.2) / (s * 0.0085); k++) {
      const u = -1 + 2 * q(),
        X = x + u * w,
        yy = Y - h * 0.5 + q() * h + sag * (1 - u * u);
      c.strokeStyle = ['rgba(255,244,190,.6)', 'rgba(150,88,20,.42)', 'rgba(224,160,50,.6)'][k % 3];
      c.lineWidth = s * 0.0055;
      c.beginPath();
      c.moveTo(X - s * 0.035, yy + h * 0.09);
      c.quadraticCurveTo(X, yy - h * 0.02, X + s * 0.035, yy - h * 0.09);
      c.stroke();
    }
    const m = Math.max(5, Math.round(w / (s * 0.052)));
    for (let k = 0; k <= m; k++) {
      const a = -1.45 + (2.9 * (k + (i % 2) * 0.5)) / m,
        u = Math.sin(a),
        X = x + u * w,
        o = sag * (1 - u * u),
        l = h * 0.1 * Math.cos(a) + h * 0.05;
      for (const [dx, col, lw] of [
        [0.006, 'rgba(90,45,8,.55)', 0.017],
        [0, '#c98a35', 0.013],
        [-0.003, '#ffe09a', 0.005],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = s * lw * (0.45 + 0.55 * Math.cos(a));
        c.beginPath();
        c.moveTo(X + dx * s - l, Y - h * 0.56 + o);
        c.quadraticCurveTo(X + dx * s + h * 0.12 * u, Y + o, X + dx * s + l, Y + h * 0.56 + o);
        c.stroke();
      }
    }
    c.restore();
    c.strokeStyle = 'rgba(95,48,8,.55)';
    c.lineWidth = s * 0.008;
    c.beginPath();
    c.moveTo(x - w + h * 0.2, Y + h * 0.55);
    c.quadraticCurveTo(x, Y + h * 0.55 + sag, x + w - h * 0.2, Y + h * 0.55);
    c.stroke();
  }
  // whole-dome light and shade
  c.save();
  c.clip(dome);
  const f = c.createRadialGradient(x - s * 0.2, y - s * 0.76, s * 0.08, x - s * 0.05, y - s * 0.5, s * 0.86);
  f.addColorStop(0, n ? 'rgba(255,200,170,.3)' : 'rgba(255,252,215,.5)');
  f.addColorStop(0.4, 'rgba(255,210,110,0)');
  f.addColorStop(0.75, 'rgba(135,66,8,.34)');
  f.addColorStop(1, 'rgba(75,28,8,.68)');
  c.fillStyle = f;
  c.fillRect(x - s, y - s * 1.4, s * 2, s * 1.5);
  if (n) {
    c.fillStyle = 'rgba(70,30,95,.25)';
    c.fillRect(x - s, y - s * 1.4, s * 2, s * 1.5);
  }
  c.restore();
  // top loop
  const ty = bot - top;
  c.lineCap = 'round';
  for (const [a, b] of [
    ['#7a4210', 0.052],
    ['#e3a540', 0.036],
    ['#ffe29a', 0.01],
  ]) {
    c.strokeStyle = a;
    c.lineWidth = s * b;
    c.beginPath();
    c.ellipse(x, ty - s * 0.035, s * 0.055, s * 0.06, 0, 2.6, 6.82);
    c.stroke();
  }
  // doorway
  const d = (k) =>
    `M${x - s * k} ${bot + s * 0.03}V${bot - s * 0.13}Q${x - s * k} ${bot - s * (0.13 + k)} ${x} ${bot - s * (0.13 + k)}Q${x + s * k} ${bot - s * (0.13 + k)} ${x + s * k} ${bot - s * 0.13}V${bot + s * 0.03}Z`;
  pth(c, d(0.175), lin(c, x - s * 0.17, 0, x + s * 0.17, 0, '#ffe29a', '#d99a3a', '#8a4f16'));
  c.strokeStyle = 'rgba(105,55,10,.6)';
  c.lineWidth = s * 0.009;
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (1 + i / 12),
      X = Math.cos(a),
      Y = Math.sin(a);
    c.beginPath();
    c.moveTo(x + X * s * 0.125, bot - s * 0.13 + Y * s * 0.125);
    c.lineTo(x + X * s * 0.172, bot - s * 0.13 + Y * s * 0.172);
    c.stroke();
  }
  pth(
    c,
    d(0.125),
    n
      ? lin(c, 0, bot - s * 0.25, 0, bot, '#ff9a2a', '#ffe07a')
      : lin(c, 0, bot - s * 0.25, 0, bot, '#1d0b03', '#6b340c'),
  );
  if (n) c.drawImage(glow, x - s * 0.42, bot - s * 0.5, s * 0.84, s * 0.84);
  // landing board
  c.fillStyle = 'rgba(50,22,4,.35)';
  c.fillRect(x - s * 0.21, bot + s * 0.075, s * 0.42, s * 0.03);
  c.fillStyle = lin(c, 0, bot + s * 0.01, 0, bot + s * 0.08, '#f0bd80', '#a5683a');
  c.beginPath();
  c.moveTo(x - s * 0.17, bot + s * 0.015);
  c.lineTo(x + s * 0.17, bot + s * 0.015);
  c.lineTo(x + s * 0.22, bot + s * 0.078);
  c.lineTo(x - s * 0.22, bot + s * 0.078);
  c.fill();
  // honey running from the door
  pth(
    c,
    `M${x + s * 0.03} ${bot + s * 0.03}H${x + s * 0.13}Q${x + s * 0.14} ${bot + s * 0.09} ${x + s * 0.115} ${bot + s * 0.15}Q${x + s * 0.09} ${bot + s * 0.17} ${x + s * 0.085} ${bot + s * 0.1}Q${x + s * 0.07} ${bot + s * 0.08} ${x + s * 0.06} ${bot + s * 0.11}Q${x + s * 0.04} ${bot + s * 0.12} ${x + s * 0.03} ${bot + s * 0.03}Z`,
    lin(c, 0, bot, 0, bot + s * 0.16, '#ffcf4a', '#e08a00'),
  );
  pth(c, `M${x + s * 0.108} ${bot + s * 0.05}V${bot + s * 0.11}`, 0, 'rgba(255,255,255,.75)', s * 0.011);
}
let spot = { x: 600, y: 300 };
function scene(c) {
  const n = mode === 'draft' || mode === 'over',
    gy = H * 0.4,
    q = seeded(41);
  c.fillStyle = lin(
    c,
    0,
    0,
    0,
    gy * 1.15,
    ...(n ? ['#241f5c', '#8b3f86', '#ff9a62'] : ['#43b8c4', '#a6e2cf', '#fff0b0']),
  );
  c.fillRect(0, 0, W, H);
  const sx = W * 0.55,
    sy = gy * 0.66,
    sr = Math.min(W, H) * 0.09;
  c.drawImage(glow, sx - sr * 4, sy - sr * 4, sr * 8, sr * 8);
  ell(c, sx, sy, sr, sr, n ? '#ffd9a0' : '#fffbe0');
  for (const [a, b, s] of [[0.9, 0.14, 1]]) {
    const v = Math.min(W, 900) * 0.06 * s,
      x = a * W,
      y = b * gy;
    for (const [i, j, r] of [
      [-1.1, 0.25, 0.7],
      [1.2, 0.2, 0.8],
      [0.5, -0.35, 0.8],
      [0, 0, 1],
    ])
      ell(c, x + i * v, y + j * v, r * v, r * v * 0.62, n ? 'rgba(255,170,150,.5)' : 'rgba(255,255,255,.9)');
  }
  const hill = (y, a, p, A, B) => {
    const f = (x) => y + Math.sin((x / W) * 4.5 + p) * a + Math.sin((x / W) * 11 + p) * a * 0.25;
    c.fillStyle = lin(c, 0, y - a, 0, y + H * 0.2, A, B);
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, f(x));
    c.lineTo(W + 16, H);
    c.fill();
    return f;
  };
  // distant hills and two hazy tree lines, evenly planted
  hill(gy * 0.84, gy * 0.1, 3.7, n ? '#a85a8c' : '#c3e8c6', n ? '#7a4684' : '#a4d9b4');
  let f = hill(gy * 0.93, gy * 0.05, 0.6, n ? '#7c4585' : '#9bd6a6', n ? '#4f3570' : '#6fbf86');
  const pw = gy * 0.075;
  for (let i = 0; i * pw < W + pw; i++) {
    const x = i * pw + ((i % 3) - 1) * pw * 0.15;
    pine(
      c,
      x,
      f(x) + 4,
      gy * (0.17 + 0.05 * Math.sin(i * 1.9) + 0.025 * (i % 3)),
      n ? '#5f3a78' : '#6db890',
      n ? '#8d5590' : '#94d2a4',
    );
  }
  // the grove
  const G1 = n
      ? ['#1d2a52', '#35457a', '#6a5a94', '#e08f8c', '#2a1c38', '#7a4a5c']
      : ['#1c6a3c', '#3f9a45', '#86cc4f', '#d2ef86', '#5a3720', '#a5713f'],
    G2 = n
      ? ['#262a5a', '#4b4a80', '#8a6296', '#f0a088', '#2a1c38', '#7a4a5c']
      : ['#2f7a34', '#6aae3c', '#b2d94c', '#ecf79a', '#5a3720', '#a5713f'],
    G3 = n
      ? ['#182a4a', '#2c4a70', '#55608e', '#c98090', '#2a1c38', '#7a4a5c']
      : ['#125a42', '#2a8a55', '#5fbd6c', '#b0e6a0', '#4c3020', '#946238'];
  f = hill(gy * 1.02, gy * 0.035, 2.5, n ? '#4a4a7c' : '#93d661', n ? '#2f3a62' : '#4ea64a');
  const T = [
    [0.33, 0.3, 0.34, G3],
    [0.665, 0.32, 0.34, G2],
    [0.41, 0.22, 0.36, G1],
    [0.2, 0.46, 0.32, G1],
    [0.74, 0.6, 0.31, G3],
    [0.99, 0.74, 0.33, G1],
    [0.02, 0.52, 0.34, G3],
    [0.115, 0.4, 0.38, G2],
    [0.905, 0.5, 0.36, G2],
    [0.27, 0.3, 0.38, G2],
  ];
  T.forEach(([a, h, w, P], i) => {
    const x = a * W;
    tree(
      c,
      x,
      f(x) + gy * (0.02 + 0.012 * (i % 4)),
      gy * h * Math.min(1.1, 0.62 + W / 1500),
      w,
      P,
      x < sx ? 1 : -1,
      i * 311 + 19,
    );
  });
  for (let i = 0; i < W / (gy * 0.09); i++) {
    const x = (i + 0.5) * gy * 0.09,
      k = gy * (0.035 + 0.012 * Math.sin(i * 2.3));
    ell(
      c,
      x,
      f(x) + gy * 0.055,
      k * 1.5,
      k,
      rad(c, x, f(x) + gy * 0.05, k * 1.5, n ? '#4c6280' : '#8fd05a', n ? '#22405a' : '#2f8a44'),
    );
  }
  hill(gy * 1.11, gy * 0.03, 0.2, n ? '#2f5a62' : '#7cc94d', n ? '#12363c' : '#256f3c');
  // meadow: rows of grass from back to front, with flowers planted in groups and the hive standing among them
  const s = Math.min(W * 0.36, H * 0.28, 290),
    hx = W * (W < 560 ? 0.76 : 0.78),
    base = gy * 1.075;
  spot = { x: hx, y: base - s * 0.5 };
  const ks = ['cosmos', 'daisy', 'poppy', 'aster', 'sunflower', 'mallow'],
    bed = [];
  const B = Math.max(4, Math.round(W / 170));
  for (let i = 0; i < B; i++)
    [
      [0, 0, 1],
      [-0.3, 0.05, 0.78],
      [0.3, 0.07, 0.7],
    ].forEach(([a, b, z]) =>
      bed.push([
        ((i + 0.5 + a) / B) * W,
        gy * (1.125 + 0.03 * (i % 2) + b),
        ks[i % 6],
        Math.min(92, W * 0.16) * z,
      ]),
    );
  // keep flowers from hiding the legs of the stand
  const clear = bed.filter(
    ([X, , , d]) => ![-0.49, 0.49].some((k) => Math.abs(X - (hx + k * s)) < d * 0.5 + s * 0.09),
  );
  let y = gy * 1.13,
    r = 0,
    hv = 0;
  while (y < H + 30) {
    const z = 0.55 + (y / gy - 1.13) * 2.2,
      st = 11 * z,
      A = n ? ['#143a40', '#1a4650'][r % 2] : ['#237038', '#2f8038'][r % 2],
      C = n ? ['#3f7f7c', '#5a8f86'][r % 2] : ['#93d453', '#b4e265'][r % 2];
    if (!hv && y > base + s * 0.25) {
      hv = 1;
      skep(c, hx, base, s, n);
    }
    for (let x = -st + (r % 2) * st * 0.5; x < W + st; x += st)
      tuft(
        c,
        q,
        x,
        y + Math.sin((x / W) * 9 + r) * 3 * z,
        Math.min(z, 2.4) * (0.92 + 0.16 * Math.sin(x * 0.021 + r * 1.7)),
        A,
        C,
      );
    for (const [X, Y, k, d] of clear)
      if (Y + d * 0.62 >= y && Y + d * 0.62 < y + st * 0.8 + 4) {
        c.strokeStyle = n ? '#1c4a3e' : '#2b7a36';
        c.lineWidth = d * 0.06;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(X, Y);
        c.quadraticCurveTo(X + d * 0.1, Y + d * 0.6, X, Y + d * 1.4);
        c.stroke();
        leaf(
          c,
          X + d * 0.03,
          Y + d * 0.75,
          -0.6,
          d * 0.5,
          d * 0.11,
          n ? '#2c6656' : '#5cb04a',
          n ? '#16403a' : '#22693a',
        );
        c.drawImage(FS[k], X - d / 2, Y - d / 2, d, d);
      }
    y += st * 0.8 + 4;
    r++;
  }
}
