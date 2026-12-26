// How the cards look during a day. render.js calls these at the right depth.

const butterflyS = sprite('butterfly');
// On the ground, under the flowers and the swarm
function cardsUnder(t) {
  for (const q of G.thumps) {
    const p = 1 - q.l;
    g.globalAlpha = q.l * 0.75;
    g.lineWidth = (q.honey ? 30 : 16) * q.l + 2;
    g.strokeStyle = q.honey ? '#ffc021' : '#fff0c8';
    g.beginPath();
    g.ellipse(q.x, q.y + 6, q.far * (0.3 + 0.7 * p), q.far * (0.3 + 0.7 * p) * 0.8, 0, 0, TAU);
    g.stroke();
    g.globalAlpha = q.l * 0.3;
    ell(g, q.x, q.y + 6, q.far * (0.25 + 0.7 * p), q.far * (0.25 + 0.7 * p) * 0.8, '#ffcf6b');
  }
  g.globalAlpha = 1;
  for (const h of G.holes) blackHole(h, t);
  const d = G.decoy;
  if (d) {
    // a cardboard bee on a stick. It wobbles, and shakes when it is nearly out of time
    const shake = d.t < 0.8 && !still.matches ? Math.sin(t * 60) * 2 : 0,
      pop = Math.min(1, (3 - d.t) * 8);
    ell(g, d.x + 4, d.y + 32, 24, 8, 'rgba(5,30,25,.28)');
    g.drawImage(cardPic('k_decoy'), d.x - 42 * pop + shake, d.y + 32 - 88 * pop, 84 * pop, 84 * pop);
  }
  if (u('heavy') && G.rad) {
    g.setLineDash([5, 13]);
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(190,215,255,.4)';
    g.beginPath();
    g.arc(G.x, G.y, G.rad + 105, t * 0.3, t * 0.3 + TAU);
    g.stroke();
    g.setLineDash([]);
  }
}
// Pictures that are icons as well. They are drawn once, the first time
const cardPics = {};
const cardPic = (name) => (cardPics[name] ??= ICONS.paint(name, 168));

// Over the swarm and the enemies
function cardsOver(now, t) {
  for (const q of G.flies) {
    ell(g, q.x + 5, q.y + 34, 13, 4, 'rgba(5,30,25,.22)');
    const list = butterflyS();
    spr(list[Math.floor(now / 90 + q.w) % list.length], q.x, q.y + Math.sin(t * 5 + q.w) * 4, 74, q.f);
  }
  for (const q of G.drones) {
    // a red tail light, so they stand out from the swarm
    ell(g, q.x + 3, q.y + 19, 11, 4, 'rgba(5,30,25,.24)');
    g.drawImage(glow, q.x - 24, q.y - 24, 48, 48);
    spr(beeS[Math.floor(now / 30 + q.a) % 3], q.x, q.y, 50, q.f);
    if (Math.sin(t * 9 + q.a) > 0) ell(g, q.x + (q.f ? 13 : -13), q.y + 2, 3.5, 3.5, '#ff4a3a');
  }
  if (G.twister) tornado(G.twister, t);
  g.lineCap = 'round';
  const green = fused('toxic');
  for (const p of G.darts) {
    const [x, y] = [Math.cos(p.a), Math.sin(p.a)];
    g.strokeStyle = green ? 'rgba(140,240,90,.5)' : 'rgba(255,220,120,.4)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(p.x - x * 30, p.y - y * 30);
    g.lineTo(p.x, p.y);
    g.stroke();
    g.fillStyle = green ? '#c8ff9a' : '#fff6da';
    g.strokeStyle = green ? '#255c12' : '#6b3d0c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(p.x + x * 13, p.y + y * 13);
    g.lineTo(p.x - x * 8 - y * 5, p.y - y * 8 + x * 5);
    g.lineTo(p.x - x * 8 + y * 5, p.y - y * 8 - x * 5);
    g.closePath();
    g.stroke();
    g.fill();
  }
  for (const w of G.ws) if (w.out > 0.15) dizzyStars(w, t);
  for (const c of G.confetti) {
    g.globalAlpha = Math.min(1, c.l * 2);
    g.save();
    g.translate(c.x, c.y);
    g.rotate(c.a + t * 6);
    g.fillStyle = c.c;
    const tip = Math.abs(Math.cos(t * 9 + c.a));
    g.fillRect(-7, -4.5 * tip, 14, 9 * tip + 1.5);
    g.restore();
  }
  g.globalAlpha = 1;
  if (u('thunder')) stormCloud(t);
  for (const z of G.zaps)
    for (const [w, c] of [
      [9, 'rgba(120,190,255,.45)'],
      [4.5, '#ffffff'],
    ]) {
      g.globalAlpha = Math.min(1, z.l * 1.6);
      g.strokeStyle = c;
      g.lineWidth = w * (0.4 + 0.6 * z.l);
      g.lineJoin = 'round';
      g.beginPath();
      z.pts.forEach(([x, y]) => g.lineTo(x, y));
      g.stroke();
    }
  g.globalAlpha = 1;
  for (const s of G.stars) {
    const p = s.t / 0.65,
      x = s.x + p * 230,
      y = s.y - p * 420,
      ring = 110 * (1 - p * 0.5);
    g.globalAlpha = 0.55 * (1 - p);
    g.lineWidth = 4;
    g.strokeStyle = '#ffe36b';
    g.beginPath();
    g.arc(s.x, s.y, ring, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
    for (let i = 7; i > 0; i--) {
      g.globalAlpha = 0.5 - i * 0.06;
      ell(g, x + i * 12, y - i * 22, 17 - i * 1.7, 17 - i * 1.7, i % 2 ? '#ffb84a' : '#ffe99a');
    }
    g.globalAlpha = 1;
    g.save();
    g.translate(x, y);
    g.rotate(t * 7);
    fiveStar(26, '#ffd23a', '#8a4a00');
    g.restore();
  }
  if (G.bubble) bubble(t, 1);
  else if (u('bubble') && G.bubbleT < 1.2 && G.bubbleT > 0) bubble(t, 1 - G.bubbleT / 1.2);
  if (G.angry) {
    // the next dash is a hard one
    g.lineWidth = 5;
    g.strokeStyle = `rgba(255,70,40,${0.55 + 0.3 * Math.sin(t * 12)})`;
    g.beginPath();
    g.arc(G.x, G.y, (G.rad || 20) + 9, 0, TAU);
    g.stroke();
  }
  if (G.risen > 0) {
    g.globalAlpha = Math.min(1, G.risen);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + t * 2,
        r = (1.5 - G.risen) * 120 + (i % 3) * 14;
      ell(
        g,
        G.x + Math.cos(a) * r,
        G.y + Math.sin(a) * r - (1.4 - G.risen) * 30,
        11,
        15,
        i % 2 ? '#ff7a2a' : '#ffd23a',
      );
    }
    g.globalAlpha = 1;
  }
}
// Everybody else is slow for a moment
function cardsVeil() {
  if (!(G.slowT > 0)) return;
  g.fillStyle = `rgba(90,120,200,${Math.min(0.2, G.slowT * 0.25)})`;
  g.fillRect(-5, -5, WW + 10, WH + 10);
}
function fiveStar(r, col, edge) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU - 1.57,
      k = i % 2 ? r * 0.48 : r;
    g.lineTo(Math.cos(a) * k, Math.sin(a) * k);
  }
  g.closePath();
  g.lineWidth = 4;
  g.lineJoin = 'round';
  g.strokeStyle = edge;
  g.stroke();
  g.fillStyle = col;
  g.fill();
}
function stormCloud(t) {
  const c = stormAt(),
    hot = G.thunderT < 0.3,
    big = fused('storm') ? 1.75 : 1;
  g.save();
  g.translate(c.x, c.y);
  g.scale(big, big);
  c.x = c.y = 0;
  for (const [dy, col] of [
    [3, big > 1 ? '#1d2338' : '#2e3a55'],
    [0, hot ? '#a9b8dc' : big > 1 ? '#4a5474' : '#6d7b9c'],
  ])
    for (const [x, y, r] of [
      [-19, 2, 12],
      [19, 2, 12],
      [-7, -6, 15],
      [9, -4, 14],
      [0, 3, 14],
    ])
      ell(g, c.x + x, c.y + y + dy, r + (dy ? 2 : 0), r * 0.86 + (dy ? 2 : 0), col);
  ell(g, c.x - 8, c.y - 9, 7, 4, 'rgba(255,255,255,.35)');
  g.strokeStyle = 'rgba(170,215,255,.8)';
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const y = wrap(t * 60 + i * 9, 26);
    g.moveTo(c.x - 16 + i * 10, c.y + 14 + y);
    g.lineTo(c.x - 17 + i * 10, c.y + 20 + y);
  }
  g.stroke();
  g.restore();
}
// The honey bubble, or part of it while it grows back
function bubble(t, part) {
  const r = (G.rad || 20) + 21 + Math.sin(t * 3) * 1.5;
  g.globalAlpha = part;
  g.fillStyle = 'rgba(255,205,70,.13)';
  g.strokeStyle = '#ffdf7a';
  g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i < 6; i++)
    g.lineTo(G.x + Math.cos(i * 1.0472 + t * 0.25) * r, G.y + Math.sin(i * 1.0472 + t * 0.25) * r);
  g.closePath();
  if (part === 1) g.fill();
  else g.setLineDash([r * 6 * part, r * 6]);
  g.stroke();
  g.setLineDash([]);
  if (part === 1) ell(g, G.x - r * 0.45, G.y - r * 0.5, r * 0.2, r * 0.1, 'rgba(255,255,255,.75)');
  g.globalAlpha = 1;
}

// ==== The super cards ====
// Little flames on the honey
function hotHoney(h) {
  ell(g, h.x, h.y + 3, 33, 20, '#7a1f08');
  ell(g, h.x, h.y, 31, 18, '#ff6a1f');
  ell(g, h.x, h.y - 1, 20, 11, '#ffb52a');
}
function honeyFlames(h, t) {
  g.globalAlpha = Math.min(1, h.l * 1.5);
  for (let i = 0; i < 3; i++) {
    const x = h.x + (i - 1) * 17,
      tall = 26 + 10 * Math.sin(t * 11 + (h.w || 0) + i * 2.3);
    for (const [k, c] of [
      [1, '#ff7a2a'],
      [0.55, '#ffe27a'],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x - 9 * k, h.y + 2);
      g.lineTo(x + Math.sin(t * 8 + i) * 3, h.y + 2 - tall * k);
      g.lineTo(x + 9 * k, h.y + 2);
      g.fill();
    }
  }
}
function blackHole(h, t) {
  const p = Math.min(1, (1.1 - h.t) * 6) * Math.min(1, h.t * 5),
    r = Math.max(46, G.rad + 20) * p;
  g.save();
  g.translate(h.x, h.y);
  g.globalAlpha = 0.35 * p;
  g.lineWidth = 3;
  g.strokeStyle = '#c9a8ff';
  for (let i = 0; i < 4; i++) {
    // arms that wind towards the middle
    g.beginPath();
    for (let j = 0; j < 14; j++) {
      const a = i * 1.57 + j * 0.24 - t * 7,
        q = r * 0.8 + (h.far * 0.62 - r) * (j / 13) * p;
      g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.86);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  ell(g, 0, 0, r * 1.25, r * 1.08, '#8a4af0');
  ell(g, 0, 0, r * 1.08, r * 0.93, '#ffb84a');
  ell(g, 0, 0, r * 0.94, r * 0.8, '#0d0618');
  g.restore();
}
function tornado(q, t) {
  ell(g, q.x + 4, q.y + 8, 34, 11, 'rgba(5,30,25,.25)');
  for (let i = 0; i < 8; i++) {
    const k = i / 7,
      y = q.y + 4 - k * 82,
      x = q.x + Math.sin(t * 5 + k * 5) * 9 * k,
      w = 11 + k * 34;
    g.globalAlpha = 0.8;
    ell(g, x, y, w, w * 0.3, i % 2 ? '#ffe9a6' : '#fff8e2');
    g.globalAlpha = 0.9;
    g.lineWidth = 3;
    g.strokeStyle = i % 2 ? '#e0a83a' : '#ffd257';
    const a = t * 9 + i * 1.3;
    g.beginPath();
    g.ellipse(x, y, w, w * 0.3, 0, a, a + 2.4);
    g.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const a = t * 6 + i * 0.9,
      k = (i / 7 + t * 0.35) % 1;
    ell(
      g,
      q.x + Math.cos(a) * (18 + k * 34),
      q.y - k * 80 + Math.sin(a) * 8,
      4,
      4,
      i % 2 ? '#ffb52a' : '#ff8fb8',
    );
  }
  g.globalAlpha = 1;
}
// Round the head of an enemy that has been knocked out
function dizzyStars(w, t) {
  for (let i = 0; i < 3; i++) {
    const a = t * 5 + i * 2.09;
    g.save();
    g.translate(w.x + Math.cos(a) * 24, w.y - 30 + Math.sin(a) * 8);
    fiveStar(7, '#ffe36b', '#7a4a00');
    g.restore();
  }
}
// For the guard bees of the Royal army
function smallCrown(x, y) {
  g.beginPath();
  for (const [a, b] of [
    [-9, 4],
    [-11, -8],
    [-4, -2],
    [0, -11],
    [4, -2],
    [11, -8],
    [9, 4],
  ])
    g.lineTo(x + a, y + b);
  g.closePath();
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.strokeStyle = '#6b3d0c';
  g.stroke();
  g.fillStyle = '#ffd23a';
  g.fill();
}
