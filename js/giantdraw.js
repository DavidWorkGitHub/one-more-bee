// How the last boss looks: the pieces of the Beekeeper, and everything he, Keith and the machine throw about.
// The pictures come from giantacts.js. What it all does is in giants.js.

const bit = (kind, name, i = 0) =>
  acting.pic(kind, name, i) || daylight.of(bakery.get('act', kind, name, i)[0]);
const INK = '#23120a',
  SLEEVE = ['#8e8a80', '#b9b4a8', '#cbc3b0'];
// A leg or an arm that goes up out of the picture: three flat strips, with an edge
function limb(x, y, half, X, Y, wide) {
  const at = (k) => [x + half * k, X + wide * k];
  const strip = (a, b, col) => {
    const [p, P] = at(a),
      [q, Q] = at(b);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(p, y);
    g.lineTo(q, y);
    g.lineTo(Q, Y);
    g.lineTo(P, Y);
    g.fill();
  };
  strip(-1.09, 1.09, INK);
  strip(-1, -0.4, SLEEVE[0]);
  strip(-0.4, 0.45, SLEEVE[1]);
  strip(0.45, 1, SLEEVE[2]);
}
const softDot = (made, col) =>
  (softDot[made] ??= mk(96, (x) => {
    const q = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    q.addColorStop(0, `rgba(${col},.95)`);
    q.addColorStop(0.55, `rgba(${col},.62)`);
    q.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = q;
    x.fillRect(0, 0, 96, 96);
  }));

// ==== His boots ====
const BOOT = 292; // how big the picture is on the map
function drawBoot(x, y, up, flip, tilt = 0) {
  const Y = y - 76 - up * 330,
    s = flip ? -1 : 1,
    top = Y - 90;
  if (top > -20) limb(x - 22 * s, top + 6, 49, x + (WW / 2 - x) * 0.3 - 22 * s, -30, 72);
  g.save();
  g.translate(x, Y);
  g.scale(s, 1);
  g.rotate(tilt);
  g.drawImage(bit('keeper', 'boot'), -BOOT / 2, -BOOT / 2, BOOT, BOOT);
  g.restore();
}
function shadowOf(x, y, w, h, up, stopped) {
  // it gets smaller and darker as whatever it is comes down
  const k = 1 + up * 0.45;
  ell(g, x, y, w * k, h * k, `rgba(20,16,10,${0.44 - up * 0.16})`);
  if (!up) return;
  g.lineWidth = stopped ? 7 : 4;
  g.strokeStyle = stopped ? 'rgba(255,84,58,.95)' : 'rgba(255,243,207,.75)';
  g.beginPath();
  g.ellipse(x, y, w * 1.12, h * 1.12, 0, 0, ROUND);
  g.stroke();
}

// ==== His hands ====
const HAND = 330;
function drawHand(name, x, y, up, flip) {
  const S = HAND,
    s = flip ? -1 : 1,
    Y = y - up * 250,
    top = Y - 0.58 * S;
  g.save();
  g.translate(x, Y);
  g.scale(s, 1);
  g.drawImage(bit('keeper', name), -0.67 * S, -0.68 * S, S, S);
  g.restore();
  // the sleeve carries on where the picture ends
  const [from, half] = name === 'tool' ? [0.372, 0.119] : [0.288, 0.138];
  if (top > -30)
    limb(x - from * S * s, top + 2, half * S, x - (from * S + (top + 40) * 0.42) * s, -40, half * S * 1.2);
}
const LOW = 60; // the glass stands around the swarm, so its bottom is lower down
// The jar: glass that can be seen through. broken is how many hits it has taken
function drawJar(x, y, broken = 0, bees = 0, shake = 0) {
  const w = JAR,
    h = 138;
  x += shake ? Math.sin(shake * 90) * 5 : 0;
  g.save();
  g.translate(x, y);
  ell(g, 0, 8, w, w * 0.34, 'rgba(10,40,40,.3)');
  g.beginPath();
  g.moveTo(-w, 6);
  g.lineTo(-w, -h + 40);
  g.quadraticCurveTo(-w, -h + 12, -w * 0.72, -h + 6);
  g.lineTo(w * 0.72, -h + 6);
  g.quadraticCurveTo(w, -h + 12, w, -h + 40);
  g.lineTo(w, 6);
  g.quadraticCurveTo(0, 40, -w, 6);
  g.fillStyle = 'rgba(214,242,250,.26)';
  g.fill();
  g.lineWidth = 5;
  g.strokeStyle = 'rgba(235,250,255,.92)';
  g.stroke();
  g.lineWidth = 9;
  g.strokeStyle = 'rgba(255,255,255,.55)';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-w * 0.76, -h + 44);
  g.lineTo(-w * 0.76, -22);
  g.moveTo(w * 0.8, -h + 40);
  g.lineTo(w * 0.8, -h + 66);
  g.stroke();
  for (let i = 0; i < bees; i++)
    spr(
      beeS[(i + Math.floor(performance.now() / 45)) % 3],
      Math.cos(i * 2.4 + performance.now() / 500) * w * 0.5,
      -44 + Math.sin(i * 1.7 + performance.now() / 430) * 32,
      38,
      i % 2,
    );
  g.strokeStyle = '#ffffff';
  g.lineWidth = 3;
  for (let k = 0; k < broken; k++)
    for (let i = 0; i < 5; i++) {
      let a = i * 1.256 + k,
        px = (k ? -0.4 : 0.45) * w,
        py = k ? -34 : -70;
      g.beginPath();
      g.moveTo(px, py);
      for (let j = 0; j < 3; j++) {
        a += j % 2 ? 0.5 : -0.4;
        px += Math.cos(a) * 15;
        py += Math.sin(a) * 15;
        g.lineTo(px, py);
      }
      g.stroke();
    }
  g.restore();
}

// ==== His head ====
function drawHead(b, look, t) {
  const S = headSize(),
    kneel = b.kneel ?? 1,
    calm = still.matches,
    // the picture hangs so that the tear is where the fight thinks it is
    x = b.x - HEAD.tear[0] * S,
    y = b.y - HEAD.tear[1] * S - (1 - ease3(kneel)) * 430,
    bob = calm ? 0 : Math.sin(t * 1.7) * 3,
    glare = b.st === 'glare',
    blink = (t * 0.31) % 1 < 0.035 && !glare,
    img = blink ? bit('keeper', 'blink') : bit('keeper', 'head', Math.floor(t / 0.13) % 8),
    hurt = look.hit < 0.13;
  const put = (pic) =>
    g.drawImage(
      pic,
      0,
      0,
      pic.width,
      pic.height * SHOWN,
      x - S / 2 + (look.hit < 0.24 && !calm ? Math.sin(look.hit * 80) * 7 : 0),
      y - S / 2 + bob,
      S,
      S * SHOWN,
    );
  // the ground gets dark below him
  ell(g, x, y + S * 0.38, S * 0.46, S * 0.1, 'rgba(5,20,20,.4)');
  put(img);
  if (hurt) {
    g.globalAlpha = 0.6 * (1 - look.hit / 0.13);
    put(silhouette(img, '#ffffff'));
    g.globalAlpha = 1;
  }
  mist(x, y, S, t, kneel);
  if (!blink) {
    // his eyes
    const s = S * (glare ? 0.34 : 0.17) * (calm ? 1 : 1 + 0.06 * Math.sin(t * 5));
    g.globalCompositeOperation = 'lighter';
    for (const k of [-1, 1]) {
      const { dx, dy } = toEye(k);
      g.globalAlpha = glare ? 0.8 : 0.6;
      g.drawImage(
        softDot('eye', '255,150,30'),
        b.x + dx - s / 2,
        y + (b.y + dy - y) * kneel + bob - s / 2,
        s,
        s,
      );
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  // the tear in his veil lets the light through
  const p = calm ? 0.6 : 0.5 + 0.5 * Math.sin(t * 6),
    s = S * (0.25 + 0.07 * p);
  g.globalAlpha = b.tired ? 1 : 0.6;
  g.globalCompositeOperation = 'lighter';
  g.drawImage(softDot('tear', '255,140,30'), b.x - s / 2, b.y - s / 2, s, s);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  // the smoker, on the side it is blowing from
  if (b.puffing || b.st === 'puff') {
    const side = b.puffing || 1,
      w = 170;
    g.save();
    g.translate(b.x + side * S * 0.4, b.y - 10);
    g.scale(-side, 1);
    g.rotate(0.5);
    g.drawImage(bit('keeper', 'smoker'), -w / 2, -w / 2, w, w);
    g.restore();
  }
}
const SHOWN = 0.9; // how much of the picture is used, from the top
// Hides where he ends
function mist(x, y, S, t, much) {
  for (let i = 0; i < 11; i++) {
    const s = S * (0.24 + (i % 3) * 0.05);
    g.globalAlpha = 0.8 * much;
    g.drawImage(
      softDot('mist', '176,196,206'),
      x + (i - 5) * S * 0.085 - s / 2 + (still.matches ? 0 : Math.sin(t + i) * 6),
      y + S * 0.39 - s / 2,
      s,
      s * 0.75,
    );
  }
  g.globalAlpha = 1;
}
const ease3 = (p) => p * p * (3 - 2 * p);

// Above this he is over the swarm, and below it the swarm is over him
const OVER = 0.12;
function keeperHand(b, jolt = 0) {
  const flip = (b.flip = Math.abs(b.x - WW / 2) > 40 ? b.x > WW / 2 : b.flip),
    up = b.up || 0,
    name = b.grip === 'palm' ? 'palm' : b.grip === 'tool' ? 'tool' : 'fist',
    jar = b.grip === 'jar';
  if (jar && !G.jar) drawJar(b.x, b.y + LOW - up * 250);
  // with the jar, his fingers are on top of it
  drawHand(b.tired ? 'palm' : name, b.x + jolt, b.y - (jar ? 116 - LOW : 0), up, flip);
}
// Whatever he has in the air
function keeperAbove(b) {
  if (b.kind !== 'keeper' || b.gone !== undefined) return;
  if (partOf(b) === 'boots') {
    bootsOf(b).forEach((f, i) => f.up > OVER && !f.away && drawBoot(f.x, f.y, f.up, i === 0));
  } else if (partOf(b) === 'hands' && b.st !== 'gone' && b.up > OVER) keeperHand(b);
}
// Instead of drawBoss() for the Beekeeper
function drawKeeper(b, now, t) {
  const running = mode === 'day' && !(G.stop > 0),
    dt = running && b.look ? Math.max(0, Math.min(0.05, (now - (b.look.now ?? now)) / 1000)) : 0,
    look = (b.look ??= { hit: 9, struck: b.struck });
  look.now = now;
  look.hit += dt;
  if (look.struck !== b.struck) {
    look.struck = b.struck;
    look.hit = 0;
  }
  if (b.gone !== undefined) return unmask(b, t);
  const part = partOf(b),
    jolt = look.hit < 0.24 && !still.matches ? Math.sin(look.hit * 80) * 6 : 0;
  if (part === 'boots') {
    // the one further back goes first
    const list = bootsOf(b)
      .map((f, i) => ({ f, i }))
      .sort((p, q) => p.f.y - q.f.y);
    for (const { f, i } of list) {
      if (f.away || f.up > OVER) continue;
      const near = f.up < 0.25 && Math.hypot(f.x - b.x, f.y - b.y) < 2;
      drawBoot(f.x + (near ? jolt : 0), f.y, f.up, i === 0);
      if (near && look.hit < 0.13) {
        g.globalAlpha = 0.6 * (1 - look.hit / 0.13);
        g.save();
        g.translate(f.x + jolt, f.y - 76);
        g.scale(i ? 1 : -1, 1);
        g.drawImage(silhouette(bit('keeper', 'boot'), '#ffffff'), -BOOT / 2, -BOOT / 2, BOOT, BOOT);
        g.restore();
        g.globalAlpha = 1;
      }
    }
  } else if (part === 'hands') {
    if (b.st === 'gone') return;
    if ((b.up || 0) <= OVER) keeperHand(b, jolt);
    if (look.hit < 0.13) {
      g.globalAlpha = 0.55 * (1 - look.hit / 0.13);
      ell(g, b.x, b.y - 14, 46, 34, '#ffffff');
      g.globalAlpha = 1;
    }
  } else if (b.st !== 'gone') drawHead(b, look, t);
  if (b.st === 'dizzy')
    for (let i = 0; i < 5; i++) {
      const a = t * 4 + i * 1.257;
      g.drawImage(starPic(), b.x + Math.cos(a) * 58 - 13, b.y - 74 + Math.sin(a) * 15 - 13, 26, 26);
    }
}
// Beaten: the hat comes off, and it is only Keith
function unmask(b, t) {
  const S = headSize(),
    x = b.x - HEAD.tear[0] * S,
    y = b.y - HEAD.tear[1] * S,
    p = b.gone,
    off = Math.max(0, Math.min(1, (p - 0.35) / 0.8)),
    img = bit('keeper', 'head'),
    jolt = p < 0.35 && !still.matches ? Math.sin(p * 70) * 7 : 0,
    // from here down it is only his collar
    from = p < 0.35 ? 0 : 0.74;
  g.drawImage(
    img,
    0,
    img.height * from,
    img.width,
    img.height * (SHOWN - from),
    x - S / 2 + jolt,
    y - S / 2 + S * from,
    S,
    S * (SHOWN - from),
  );
  if (from) {
    const face = S * 0.66 * (0.85 + 0.15 * Math.min(1, off * 3)),
      h = S * 0.8;
    g.drawImage(bit('keeper', 'mug', Math.floor(t * 9) % 4), x - face / 2, y - face * 0.44, face, face);
    g.save();
    g.translate(x + off * S * 0.5, y - S * 0.25 - Math.sin(off * 1.9) * S * 0.42);
    g.rotate(off * 2.6);
    g.globalAlpha = Math.max(0, 1 - Math.max(0, off - 0.7) * 3);
    g.drawImage(bit('keeper', 'hat'), -h / 2, -h / 2, h, h);
    g.restore();
    g.globalAlpha = 1;
  }
  mist(x, y, S, t, 1);
}

// ==== On the ground, under everybody ====
function giantUnder(b, t) {
  for (const c of G.cracks) {
    g.save();
    g.translate(c.x, c.y);
    g.rotate(c.a);
    g.scale(1, 0.8);
    g.globalAlpha = Math.min(0.6, (7 - c.age) * 0.4);
    g.strokeStyle = '#2b2012';
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7,
        q = 26 * c.r,
        w = (i * 37) % 20;
      g.lineWidth = 5 * c.r;
      g.beginPath();
      g.moveTo(Math.cos(a) * q, Math.sin(a) * q);
      g.lineTo(Math.cos(a + 0.12) * (q + 24 * c.r + w), Math.sin(a + 0.12) * (q + 24 * c.r + w));
      g.stroke();
      g.lineWidth = 2.6 * c.r;
      g.beginPath();
      g.moveTo(Math.cos(a + 0.12) * (q + 24 * c.r + w), Math.sin(a + 0.12) * (q + 24 * c.r + w));
      g.lineTo(Math.cos(a - 0.06) * (q + 46 * c.r + w), Math.sin(a - 0.06) * (q + 46 * c.r + w));
      g.stroke();
    }
    g.restore();
  }
  g.globalAlpha = 1;
  // ---- toast on its way: the part of the map that will be under it
  const s = G.slab;
  if (s && s.t > 0) {
    const p = 1 - s.t / s.T;
    g.fillStyle = 'rgba(225,40,25,.2)';
    g.fillRect(s.x, s.y, s.w, s.h);
    g.fillStyle = 'rgba(225,40,25,.34)';
    g.fillRect(s.x + (s.w / 2) * (1 - p), s.y + (s.h / 2) * (1 - p), s.w * p, s.h * p);
    g.lineWidth = 5;
    g.strokeStyle = 'rgba(255,243,207,.95)';
    g.strokeRect(s.x + 2, s.y + 2, s.w - 4, s.h - 4);
  }
  for (const q of G.jars) {
    g.globalAlpha = Math.min(1, q.t);
    drawJar(q.x, q.y + 20, 0, Math.min(5, q.n), 0);
    g.globalAlpha = 1;
  }
  if (b?.st === 'suck' && b.gone === undefined) wind(b, t);
  if (!b || b.gone !== undefined || b.kind !== 'keeper') return;
  // ---- shadows of the boots and hands
  const part = partOf(b);
  if (part === 'boots')
    for (const f of bootsOf(b))
      if (!f.away) shadowOf(f.x + 14, f.y + 4, 86, 40, f.up, f === b.lift && b.stopped);
  if (part === 'hands' && b.st !== 'gone') {
    const jar = b.grip === 'jar',
      w = jar ? JAR : b.grip === 'palm' ? 88 : 52;
    shadowOf(b.x, b.y + 4, w, jar ? w * 0.86 : w * 0.8, b.up || 0, b.stopped);
  }
}
// Air on its way into the hose
function wind(b, t) {
  const { a = 0, half = Math.PI, far } = b.warn,
    round = b.warn.kind === 'ring',
    reach = round ? 620 : far;
  g.save();
  g.translate(b.x, b.y);
  g.rotate(a);
  if (round) {
    g.beginPath();
    g.arc(0, 0, far, 0, ROUND);
    g.fillStyle = 'rgba(225,40,25,.3)';
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(255,243,207,.9)';
    g.stroke();
  } else {
    const q = g.createRadialGradient(0, 0, 40, 0, 0, far);
    q.addColorStop(0, 'rgba(255,255,255,.5)');
    q.addColorStop(1, 'rgba(255,255,255,.06)');
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, far, -half, half);
    g.closePath();
    g.fillStyle = q;
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255,255,255,.6)';
    g.stroke();
  }
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 26; i++) {
    const p = (t * 1.5 + i * 0.137) % 1,
      u = (((i * 0.618) % 1) * 2 - 1) * half * 0.94,
      d = 60 + (reach - 60) * (1 - p) ** 1.3;
    g.lineWidth = 2 + 3 * p;
    g.globalAlpha = Math.min(1, p * 3);
    g.beginPath();
    g.moveTo(Math.cos(u) * d, Math.sin(u) * d);
    g.lineTo(Math.cos(u) * (d + 38), Math.sin(u) * (d + 38));
    g.stroke();
  }
  g.restore();
  g.globalAlpha = 1;
}
function drawBeams() {
  for (const l of G.beams) {
    const on = l.t >= 0,
      a = l.a + l.turn * (Math.max(0, l.t) / l.T),
      long = WW + WH,
      fade = on ? Math.min(1, l.t * 8, (l.T - l.t) * 6) : 1;
    g.save();
    g.translate(l.b.x + l.dx, l.b.y + l.dy);
    g.rotate(a);
    if (on) {
      g.globalCompositeOperation = 'lighter';
      for (const [k, col] of [
        [1.7, 'rgba(255,150,30,.2)'],
        [1, 'rgba(255,196,70,.45)'],
        [0.42, 'rgba(255,244,205,.85)'],
      ]) {
        g.globalAlpha = Math.max(0, fade);
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(26, -l.half * k * 0.5);
        g.lineTo(long, -l.half * k * 1.15);
        g.lineTo(long, l.half * k * 1.15);
        g.lineTo(26, l.half * k * 0.5);
        g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    } else {
      g.globalAlpha = 0.35 + 0.5 * (1 + l.t / l.wait);
      g.fillStyle = 'rgba(225,40,25,.3)';
      g.fillRect(26, -l.half, long, l.half * 2);
      g.strokeStyle = '#fff3cf';
      g.lineWidth = 3;
      g.setLineDash([16, 14]);
      g.beginPath();
      g.moveTo(26, 0);
      g.lineTo(long, 0);
      g.stroke();
      g.setLineDash([]);
      // which way it is going to turn
      const w = Math.sign(l.turn);
      g.fillStyle = '#fff3cf';
      for (const far of [120, 230]) {
        g.beginPath();
        g.moveTo(far - 13, w * 8);
        g.lineTo(far + 13, w * 8);
        g.lineTo(far, w * 30);
        g.fill();
      }
    }
    g.restore();
    g.globalAlpha = 1;
  }
}

// ==== Over everybody ====
function giantOver(b, t) {
  drawBeams();
  const j = G.jar;
  if (j) {
    drawJar(j.x, j.y + LOW, 3 - j.left, 0, j.shake || 0);
    if (b) drawHand('fist', b.x, b.y - 116 + LOW, 0, b.flip);
    // how long until the lid is on
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(20,10,10,.5)';
    g.beginPath();
    g.arc(j.x, j.y, JAR + 24, 0, ROUND);
    g.stroke();
    g.strokeStyle = j.t < 1.5 ? '#ff5440' : '#ffc021';
    g.beginPath();
    g.arc(j.x, j.y, JAR + 24, -1.571, -1.571 + (ROUND * j.t) / j.T);
    g.stroke();
  }
  for (const q of G.slip) {
    ell(g, q.x + 6, q.y + 30, 24, 9, 'rgba(5,30,25,.3)');
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.spin);
    g.drawImage(bit('keith', 'slipper'), -42, -42, 84, 84);
    g.restore();
  }
  const s = G.slab;
  if (s) {
    const p = 1 - s.t / s.T;
    if (s.t <= 0 || p > 0.66) {
      const q = s.t > 0 ? (p - 0.66) / 0.34 : 1,
        k = 1 + (1 - q * q) * 1.5,
        gone = s.t < -0.55 ? 1 - (-0.55 - s.t) / 0.35 : 1;
      g.globalAlpha = Math.max(0, Math.min(1, q * 1.6) * gone);
      const w = s.w * k * 1.04,
        h = s.h * k * 1.04;
      g.drawImage(bit('keith', 'toast'), s.x + s.w / 2 - w / 2, s.y + s.h / 2 - h / 2 - (1 - q) * 200, w, h);
      g.globalAlpha = 1;
    }
  }
  for (const q of G.smoke) {
    const w = q.r * 3.1;
    g.globalAlpha = Math.min(0.72, q.age * 3, (5.5 - q.age) * 0.7);
    g.drawImage(softDot('smoke', '196,206,206'), q.x - w / 2, q.y - w / 2, w, w);
  }
  g.globalAlpha = 1;
  const k = G.dark;
  if (k) {
    const a = Math.min(0.95, k.t * 0.9),
      q = g.createRadialGradient(k.x, k.y, k.r * 0.72, k.x, k.y, k.r * 1.22);
    q.addColorStop(0, 'rgba(150,164,170,0)');
    q.addColorStop(0.75, `rgba(120,134,142,${a * 0.8})`);
    q.addColorStop(1, `rgba(74,86,96,${a})`);
    g.fillStyle = q;
    g.fillRect(-10, -10, WW + 20, WH + 20);
    for (let i = 0; i < 16; i++) {
      const u = i * 0.3927 + t * 0.12,
        r = k.r * (1.42 + 0.16 * Math.sin(i * 2.1 + t)),
        w = 170;
      g.globalAlpha = a * 0.4;
      g.drawImage(
        softDot('smoke', '196,206,206'),
        k.x + Math.cos(u) * r - w / 2,
        k.y + Math.sin(u) * r - w / 2,
        w,
        w,
      );
    }
    g.globalAlpha = a;
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(255,220,130,.85)';
    g.setLineDash([12, 12]);
    g.beginPath();
    g.arc(k.x, k.y, k.r, 0, ROUND);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
    // anything about to land has to show through the smoke
    for (const f of G.fall) falling(f);
    if (k.t < 2.2) txt('Stay in the light!', k.x, k.y - k.r - 14, 24, '#ffe36b');
  }
  if (b?.kind === 'keith' && b.tired && b.gone === undefined) txt('Now!', b.x, b.y - 150, 26, '#ffe36b');
}

// ==== What comes down a red stripe ====
// after goes from 0 to 1 while it flashes past. The stripe itself runs along x
const LANE_ART = {
  boot(l, after, long) {
    const x = (after * 2.4 - 1.2) * long * 0.45 * (l.way || 1);
    g.save();
    g.rotate(-l.a);
    const X = Math.cos(l.a) * x,
      Y = Math.sin(l.a) * x;
    g.globalAlpha = 1;
    for (const k of [-1, 0]) {
      g.globalAlpha = k ? 0.35 : 1;
      drawBoot(X + k * 90 * (l.way || 1), Y + 40, 0, (l.way || 1) < 0, -0.2);
    }
    g.restore();
  },
  tool(l, after, long) {
    const h = l.half * (1 - after);
    g.fillStyle = '#ffffff';
    g.fillRect(-long, -h * 0.9, long * 2, h * 1.8);
    g.fillStyle = '#9fb0c2';
    g.fillRect(-long, h * 0.3, long * 2, h * 0.6);
    g.fillStyle = '#d8362a';
    g.fillRect(-long, -h * 0.12, long * 2, h * 0.24);
  },
  butter(l, after, long) {
    const x = (after * 2.4 - 1.2) * long * 0.45;
    g.globalAlpha = 1 - after * 0.5;
    g.fillStyle = '#ffb52a';
    g.fillRect(-long, -l.half * 0.62, long + x, l.half * 1.24);
    g.fillStyle = '#ffe08a';
    g.fillRect(-long, -l.half * 0.42, long + x, l.half * 0.3);
    g.globalAlpha = 1;
    pth(g, `M${x - 190} -14L${x + 40} -17L${x + 78} 0L${x + 40} 17L${x - 190} 14Z`, '#eef3f7', INK, 4);
    pth(g, `M${x - 290} -13H${x - 190}V13H${x - 290}Z`, '#7a4a24', INK, 4);
  },
  sausage(l, after, long) {
    const x = (after * 2.4 - 1.2) * long * 0.45,
      h = l.half * 0.86;
    g.globalAlpha = 1;
    g.lineCap = 'round';
    for (const [w, col] of [
      [h * 2 + 8, INK],
      [h * 2, '#a8502c'],
      [h * 1.1, '#c96a3c'],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = col;
      g.beginPath();
      g.moveTo(x - 110, 0);
      g.quadraticCurveTo(x, -16, x + 110, 0);
      g.stroke();
    }
    g.lineWidth = 5;
    g.strokeStyle = '#ffc9a0';
    g.beginPath();
    g.moveTo(x - 92, -h * 0.4);
    g.quadraticCurveTo(x, -h * 0.4 - 14, x + 60, -h * 0.4);
    g.stroke();
  },
};

// ==== What falls ====
const friedEgg = (k = 1) => {
  pth(
    g,
    'M-34 4Q-40 -14 -20 -20Q-6 -34 10 -24Q34 -26 34 -4Q44 14 22 20Q8 32 -8 22Q-32 26 -34 4Z',
    '#ffffff',
    INK,
    3,
  );
  ell(g, 0, -2, 15 * k, 13 * k, '#e08a10');
  ell(g, 0, -4, 13.5 * k, 11.5 * k, '#ffc021');
  ell(g, -4, -8, 4.5, 3, '#fff0ae');
};
function giantFall(f) {
  const p = 1 - Math.max(0, f.t) / f.T,
    r = LANDS[f.kind].r;
  landing(f.x, f.y, r, 1 - p, 'rgba(207,53,39,.32)', '#fff3cf');
  if (f.kind === 'palm') {
    if (p > 0.45) drawHand('palm', f.x, f.y, 1.6 * (1 - (p - 0.45) / 0.55) ** 1.4, f.side > 0);
    return;
  }
  if (p < 0.4) return;
  const q = (p - 0.4) / 0.6,
    y = f.y - 420 * (1 - q);
  g.save();
  g.translate(f.x, y);
  if (f.kind === 'claw') {
    g.lineWidth = 15;
    g.strokeStyle = INK;
    g.beginPath();
    g.moveTo(0, -90);
    g.lineTo(0, -900);
    g.stroke();
    g.lineWidth = 9;
    g.strokeStyle = '#5b6672';
    g.stroke();
    g.drawImage(bit('machine', 'claw', q > 0.93 ? 1 : 0), -100, -140, 200, 200);
  } else if (f.kind === 'egg') {
    g.rotate(q * 5);
    friedEgg();
  } else {
    g.rotate(q * 4);
    ell(g, 0, 0, 25, 25, INK);
    ell(g, 0, 0, 21, 21, '#4a5560');
    ell(g, -7, -7, 8, 6, '#8a98a6');
    pth(g, 'M-6 -30H6V-20H-6Z', '#c77a34', INK, 3);
    ell(g, 4, -36, 6 + 2 * Math.sin(f.t * 60), 6, '#ffd23a');
  }
  g.restore();
}
// Something that has been spilled. Honey is drawn by puddle() in bossdraw.js
function eggPuddle(p) {
  const s = Math.min(1, p.age * 5) * 1.2;
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, (6 - p.age) * 1.2));
  g.translate(p.x, p.y);
  g.rotate(p.a * 0.1);
  g.scale(s, s * 0.76);
  friedEgg();
  g.restore();
  g.globalAlpha = 1;
}
