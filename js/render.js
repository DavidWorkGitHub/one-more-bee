// Draws each frame.

function paint() {
  const r = $('stage').getBoundingClientRect();
  W = r.width || 800;
  H = r.height || 500;
  D = Math.min(2, devicePixelRatio || 1);
  D = Math.min(D, Math.max(0.75, D * picture.sharp));
  cv.width = W * D;
  cv.height = H * D;
  const ow = WW,
    oh = WH;
  Z = Math.sqrt((W * H) / 440000);
  WW = W / Z;
  WH = H / Z;
  if (G) {
    const a = WW / ow,
      b = WH / oh;
    for (const e of [
      ...G.fl,
      ...G.ws,
      ...G.bs,
      ...G.hz,
      ...G.webs,
      ...G.ice,
      ...G.fall,
      ...G.waves,
      ...G.march,
      ...G.sh,
      ...G.darts,
      ...G.drones,
      ...G.flies,
      ...G.stars,
      ...G.holes,
      ...G.fuses,
      ...G.loot,
      ...(G.decoy ? [G.decoy] : []),
      ...(G.twister ? [G.twister] : []),
      G,
      ...(G.boss ? [G.boss] : []),
    ]) {
      e.x *= a;
      e.y *= b;
    }
    G.tx = G.x;
    G.ty = G.y;
  }
  if (G) village.on = false;
  if (G) ({ img: back, solid } = map());
  else {
    back = sheet();
    const c = back.getContext('2d');
    c.scale(D, D);
    // the village is the main menu, and stays there behind its pages. The meadow at sunset is for days and results
    village.on = mode !== 'draft' && mode !== 'over';
    (village.on ? village.paint : scene)(c);
    if (!village.on && night.is()) night.dusk(c, cv.width, cv.height);
  }
  night.dress();
}
const sheet = () => Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height });
// The ground, trees and rocks of an area. The last two are kept, so a day in the same place starts at once.
// The upgrade menu asks for the next one early
const maps = new Map();
function map() {
  const b = biome(),
    name = [b.from, cv.width, cv.height, W, daylight.on, R.night].join();
  if (!maps.has(name)) {
    const img = sheet(),
      c = img.getContext('2d'),
      was = solid;
    c.scale(D * Z, D * Z);
    field(c, b);
    if (R.night) night.dusk(c, cv.width, cv.height);
    if (maps.size > 1) maps.delete(maps.keys().next().value);
    maps.set(name, { img, solid });
    solid = was;
  }
  return maps.get(name);
}
const wrap = (v, m) => ((v % m) + m) % m;
function ambient(now) {
  if (R.night) return night.embers(g, still.matches ? 0 : now / 1000, WW, WH, picture.light ? 12 : 26);
  const b = biome().from,
    t = still.matches ? 0 : now / 1000,
    w = R.winter > 0 || b === 11,
    n = (b === 11 ? 60 : w ? 46 : 26) >> (picture.light ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const x = wrap(i * 137.5 + t * (w ? 14 : b === 6 ? 26 : 12) + Math.sin(t + i) * 18, WW),
      y = wrap(i * 91.3 + t * (w ? 38 : b === 6 ? 30 : -9) * (1 + (i % 3) * 0.3), WH);
    if (w) ell(g, x, y, 2 + (i % 3), 2 + (i % 3), 'rgba(255,255,255,.8)');
    else if (b === 6) leaf(g, x, y, t * 1.5 + i, 13, 5, '#ffb04a', '#c9361f');
    else if (b === 9) {
      const a = 0.45 + 0.45 * Math.sin(t * 2.5 + i * 2);
      g.globalAlpha = a;
      g.drawImage(glow, x - 14, y - 14, 28, 28);
      g.globalAlpha = 1;
      ell(g, x, y, 1.8, 1.8, '#fffbd0');
    } else ell(g, x, y, 2, 2, 'rgba(255,250,190,.75)');
  }
}
function draw(now) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(back, 0, 0);
  const k = D * Z,
    t = still.matches ? 0 : now / 1000;
  if (!G) {
    g.setTransform(D, 0, 0, D, 0, 0);
    if (village.on) return village.draw(t, now);
    const s = Math.min(W, H) * 0.2;
    for (let i = 0; i < 13; i++) {
      const a = t * (0.5 + (i % 4) * 0.13) + i * 2.1,
        r = 0.7 + (i % 5) * 0.42,
        x = spot.x + Math.cos(a) * s * r * 1.25,
        y = spot.y + Math.sin(a * 1.3 + i) * s * r * 0.5;
      spr(beeS[Math.floor(now / 40 + i) % 3], x, y, 38 + (i % 4) * 8, Math.sin(a) > 0);
    }
    if (CHRISTMAS) festive.draw(g, t);
    return;
  }
  g.setTransform(k, 0, 0, k, 0, 0);
  if (G.shake > 0 && !still.matches && M.shake !== false) g.translate(rnd(4, -4), rnd(4, -4));
  for (const h of G.hz) {
    g.globalAlpha = Math.min(0.85, h.l * 0.6);
    if (fused('hot')) {
      hotHoney(h);
      continue;
    }
    ell(g, h.x, h.y + 3, 33, 20, '#b86400');
    ell(g, h.x, h.y, 31, 18, '#ffb52a');
    ell(g, h.x - 9, h.y - 6, 10, 4, '#fff0ae');
  }
  if (fused('hot')) for (const h of G.hz) honeyFlames(h, t);
  g.globalAlpha = 1;
  daylight.under(G.boss);
  cardsUnder(t);
  champGround(t);
  for (const f of G.fl) {
    const gl = f.k === 'gold',
      p = f.a / f.max,
      z = (gl ? 92 : f.k === 'bell' ? 84 : 74) * (0.62 + 0.38 * p) * Math.min(1, f.age * 3.5 + 0.15),
      blink = f.life - f.age < 2 && Math.floor(now / 130) % 2;
    if (blink) continue;
    if (f.k !== 'std') g.drawImage(glow, f.x - 70, f.y - 70, 140, 140);
    g.save();
    g.translate(f.x, f.y);
    g.rotate(Math.sin(t * 1.4 + f.x) * 0.07 + f.c);
    g.drawImage(daylight.of(FS[f.k === 'std' ? biome().fl[f.c] : f.k]), -z / 2, -z / 2, z, z);
    g.restore();
    if (p < 0.99) {
      g.lineCap = 'round';
      g.lineWidth = 5;
      g.strokeStyle = 'rgba(10,45,35,.6)';
      g.beginPath();
      g.arc(f.x, f.y, 40, 0, TAU);
      g.stroke();
      g.strokeStyle = '#ffd23a';
      g.beginPath();
      g.arc(f.x, f.y, 40, -1.57, -1.57 + 6.28 * p);
      g.stroke();
    }
  }
  drawCombs(now);
  guestUnder(t);
  const b = G.boss;
  for (const w of G.webs) web(w);
  for (const p of G.ice) p.honey ? puddle(p) : cold(p, t);
  drawWarnings(b, t);
  for (const f of G.fall) falling(f);
  OUTFITS.drawTrail(g);
  for (const p of G.tr) {
    g.globalAlpha = p.l * 0.4;
    ell(g, p.x, p.y, (G.rad + 14) * G.s.wide * p.l, (G.rad + 14) * G.s.wide * p.l, '#ffd23a');
  }
  g.globalAlpha = 1;
  if (G.reach) {
    g.fillStyle = G.fr > 0 ? 'rgba(255,215,60,.28)' : 'rgba(255,255,230,.13)';
    g.beginPath();
    g.arc(G.x, G.y, G.reach, 0, TAU);
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(255,255,235,.6)';
    g.stroke();
    if (G.cd > 0) {
      g.lineWidth = 5;
      g.strokeStyle = '#ff5440';
      g.beginPath();
      g.arc(G.x, G.y, G.reach, -1.57, -1.57 + 6.28 * (1 - G.cd / G.s.cd));
      g.stroke();
    }
  }
  for (const m of G.mo)
    ell(g, m.x, m.y, 1.5 + 2.5 * m.l, 1.5 + 2.5 * m.l, m.c === 'bell' ? '#c4f4ff' : '#ffe14f');
  ell(g, G.x + 6, G.y + 26, (G.rad || 20) * 1.05, (G.rad || 20) * 0.5, 'rgba(5,35,25,.24)');
  // Foxglove's bees grow with their training
  const z =
    R.queen === 'tiny'
      ? Math.min(82, 54 + (R.trained || 0) * 0.13)
      : G.bs.length > 120
        ? 35
        : G.bs.length > 40
          ? 42
          : 50;
  // the swarm would be lost behind anybody as big as the last three
  const huge = b && LAST_THREE.includes(b.kind);
  if (huge) drawBoss(b, now, t);
  for (const e of G.bs) spr(beeS[Math.floor(now / 35 + e.w * 3) % 3], e.x, e.y, z, e.f);
  if (u('orbit') && G.rad)
    for (const q of guards(G.rad)) {
      g.drawImage(glow, q.x - 30, q.y - 30, 60, 60);
      spr(beeS[Math.floor(now / 30) % 3], q.x, q.y, fused('royal') ? 72 : 61, q.y > G.y);
      if (fused('royal')) smallCrown(q.x + (q.y > G.y ? -12 : 12), q.y - 20);
    }
  for (const w of G.ws) {
    if (w.born > 0) {
      // warning at the edge before an enemy arrives
      const s = 1 + 0.18 * Math.sin(now / 70);
      ell(g, w.x, w.y, 21 * s, 21 * s, 'rgba(207,53,39,.35)');
      ell(g, w.x, w.y, 14 * s, 14 * s, '#cf3527');
      txt('!', w.x, w.y + 7, 20, '#fff3cf');
      continue;
    }
    const ball = w.k === 'roller' && w.arm;
    if (w.champ) champUnder(w, t);
    if (w.st === 'aim') {
      g.lineCap = 'round';
      g.strokeStyle = ball ? 'rgba(40,110,200,.42)' : 'rgba(200,50,220,.4)';
      g.lineWidth = ball ? 52 : 24;
      g.beginPath();
      g.moveTo(w.x, w.y);
      g.lineTo(w.x + w.vx * (ball ? 560 : 288), w.y + w.vy * (ball ? 560 : 288));
      g.stroke();
    }
    const walks = w.k === 'beetle' || w.k === 'roller' || w.k === 'spider',
      [set, size, pace] = {
        wasp: [waspS, 96, 40],
        fly: [flyS, 104, 40],
        beetle: [w.arm ? beetleS : crackedS, 98, 140],
        moth: [mothS, 112, 62],
        roller: [ball ? rollerS : looseS, ball ? 124 : 84, 140],
        spider: [weaverS, 88, 110],
        champ: [() => champPic(w.champ), w.size, w.champ === 'giant' ? 70 : 45],
      }[w.champ ? 'champ' : w.k],
      list = set();
    if (w.gone) {
      // Boo is only a shimmer until she is back
      g.globalAlpha = 0.13;
      spr(list[0], w.x, w.y, size, w.f);
      g.globalAlpha = 1;
      continue;
    }
    ell(g, w.x + 4, w.y + (walks ? 30 : 28), walks ? 30 : 20, walks ? 9 : 6, 'rgba(5,30,25,.26)');
    spr(
      list[Math.floor(ball ? (w.roll || 0) * 2 : now / pace + w.w) % list.length],
      w.x,
      w.k === 'wasp' || w.k === 'moth' ? w.y - 8 : w.y,
      size,
      w.f,
    );
    if (w.pz > 0) toxic(w, t, 20);
    if (w.champ) champOver(w, t);
    else if (w.hp < w.max) {
      g.fillStyle = '#0b2b26';
      g.fillRect(w.x - 21, w.y - 36, 42, 8);
      g.fillStyle = '#ff5440';
      g.fillRect(w.x - 19, w.y - 34, 38 * Math.max(0, w.hp / w.max), 4);
      // one notch for every dash it takes
      g.fillStyle = '#0b2b26';
      const one = sting() / w.max;
      if (one > 0.12) for (let k = one; k < 0.98; k += one) g.fillRect(w.x - 20 + 38 * k, w.y - 35, 2, 6);
    }
  }
  if (huge) keeperAbove(b);
  else if (b) drawBoss(b, now, t);
  drawShots(b, now);
  cardsOver(now, t);
  if (b && b.pz > 0) toxic(b, t, 48);
  for (const p of G.bu) {
    const o = 1 - p.l,
      r = (12 + o * 38) * p.s;
    g.globalAlpha = p.l;
    g.strokeStyle = p.c;
    g.lineWidth = 6 * p.l + 1;
    g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + p.a;
      g.beginPath();
      g.moveTo(p.x + Math.cos(a) * r * 0.6, p.y + Math.sin(a) * r * 0.6);
      g.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  ambient(now);
  if (!still.matches && !picture.light && !R.night && biome().from !== 9 && wx() !== 'mist')
    for (let i = 0; i < 3; i++)
      g.drawImage(cloud, wrap(i * 430 + t * 16, WW + 500) - 450, i * WH * 0.3 - 90, 460, 330);
  weather(t);
  cardsVeil();
  const dusk = Math.max(0, 0.55 - G.t / G.T) * 0.62;
  if (dusk > 0 && !R.night) {
    g.fillStyle = biome().from === 9 ? `rgba(255,150,130,${dusk * 0.45})` : `rgba(240,95,40,${dusk * 0.75})`;
    g.fillRect(-5, -5, WW + 10, WH + 10);
  }
  daylight.over();
  if (R.night) night.veil(t);
  for (const p of G.pa) {
    g.globalAlpha = Math.min(1, p.l * 2);
    const half = Math.min(WW / 2, p.t.length * 5); // long lines stay on the map
    txt(p.t, Math.max(half, Math.min(WW - half, p.x)), p.y - (1 - p.l) * 38, 19, p.c);
  }
  g.globalAlpha = 1;
  drawCall();
  guestOver(t);
  champBanner();
  if (G.intro > 0 && mode === 'day') {
    const y = WH * 0.34;
    g.fillStyle = 'rgba(15,58,51,.93)';
    g.fillRect(0, y - 62, WW, 116);
    txt(
      `${R.rush ? rush.label() : `${R.night ? 'Night' : 'Day'} ${R.day}`}: ${b ? bossName(b) : R.route ? ROUTES[R.route][1] : biome().name}${wx() === 'clear' ? '' : ', ' + WX[wx()][0].toLowerCase()}`,
      WW / 2,
      y - 8,
      Math.min(40, WW / 15),
      '#fff3cf',
    );
    txt(
      b
        ? BOSSES[b.kind].hint
        : `Gather ${fmt(G.quota)} pollen before ${R.night ? 'the moon is down' : 'sunset'}`,
      WW / 2,
      y + 30,
      Math.min(21, WW / 24),
      '#ffc94a',
    );
  }
}
// Green bubbles over a poisoned enemy
function toxic(w, t, r) {
  for (let i = 0; i < 6; i++) {
    const p = wrap(t * 1.1 + i / 6, 1),
      x = w.x + Math.cos(i * 2.4) * r,
      y = w.y + r * 0.5 - p * r * 2;
    g.globalAlpha = 1 - p;
    ell(g, x, y, 4 + (i % 3) * 1.5, 4 + (i % 3) * 1.5, '#3f8f1e');
    ell(g, x - 1, y - 1, 2.5 + (i % 3), 2.5 + (i % 3), '#b4f35a');
  }
  g.globalAlpha = 1;
}

// A patch of freezing air: a ring of frost ferns over a pale cloud
function cold(p, t) {
  const s = Math.min(1, p.age * 3),
    fade = Math.min(1, (6 - p.age) * 1.2);
  g.save();
  g.translate(p.x, p.y);
  g.scale(s, s);
  g.globalAlpha = Math.max(0, fade);
  ell(g, 0, 0, 46, 38, 'rgba(120,180,225,.38)');
  ell(g, 0, 0, 34, 27, 'rgba(255,255,255,.45)');
  g.rotate(p.a + t * 0.12);
  g.strokeStyle = '#4f9bd0';
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047,
      [x, y] = [Math.cos(a), Math.sin(a) * 0.85];
    g.moveTo(x * 6, y * 6);
    g.lineTo(x * 35, y * 35);
    for (const k of [17, 26])
      for (const d of [-0.5, 0.5]) {
        g.moveTo(x * k, y * k);
        g.lineTo(x * k + Math.cos(a + d) * 9, y * k + Math.sin(a + d) * 7.6);
      }
  }
  g.stroke();
  g.restore();
  g.globalAlpha = 1;
}
function web(w) {
  const s = Math.min(1, w.age * 3),
    fade = Math.min(1, 11 - w.age);
  g.save();
  g.translate(w.x, w.y);
  g.rotate(w.a);
  g.scale(s, s);
  g.globalAlpha = Math.max(0, fade);
  ell(g, 0, 0, 48, 48, 'rgba(255,255,255,.22)');
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * 0.785,
      n = a + 0.785;
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * 50, Math.sin(a) * 50);
    for (const q of [15, 29, 43]) {
      g.moveTo(Math.cos(a) * q, Math.sin(a) * q);
      g.quadraticCurveTo(
        Math.cos(a + 0.39) * q * 0.8,
        Math.sin(a + 0.39) * q * 0.8,
        Math.cos(n) * q,
        Math.sin(n) * q,
      );
    }
  }
  g.stroke();
  g.restore();
  g.globalAlpha = 1;
}
const fogs = {};
const fog = (c) =>
  (fogs[c] ??= mk(512, (x) => {
    const q = x.createRadialGradient(256, 256, 95, 256, 256, 256);
    q.addColorStop(0, `rgba(${c},0)`);
    q.addColorStop(0.55, `rgba(${c},.72)`);
    q.addColorStop(1, `rgba(${c},.95)`);
    x.fillStyle = q;
    x.fillRect(0, 0, 512, 512);
  }));
// Weather drawn over the field
function weather(t) {
  const k = wx();
  if (k === 'snow') {
    g.fillStyle = 'rgba(190,215,235,.16)';
    g.fillRect(-5, -5, WW + 10, WH + 10);
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 110; i++) {
      const v = 95 + (i % 5) * 32,
        x = wrap(i * 97.3 - t * v * 0.5 + Math.sin(t * 1.3 + i) * 12, WW + 40) - 20,
        y = wrap(i * 61.7 + t * v, WH + 40) - 20,
        z = 1.6 + (i % 4) * 0.8;
      g.globalAlpha = 0.6 + 0.1 * (i % 4);
      g.fillRect(x - z, y - z, z * 2, z * 2);
    }
    g.globalAlpha = 1;
  } else if (k === 'rain') {
    g.fillStyle = 'rgba(30,60,110,.2)';
    g.fillRect(-5, -5, WW + 10, WH + 10);
    g.strokeStyle = 'rgba(215,238,255,.55)';
    g.lineWidth = 1.8;
    g.beginPath();
    for (let i = 0; i < 80; i++) {
      const v = 620 + (i % 5) * 70,
        x = wrap(i * 97.3 - t * v * 0.22, WW + 40),
        y = wrap(i * 61.7 + t * v, WH + 40) - 20;
      g.moveTo(x, y);
      g.lineTo(x - 5, y + 21);
    }
    g.stroke();
    g.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      const p = wrap(t * 1.6 + i * 0.37, 1),
        n = Math.floor(t * 1.6 + i * 0.37);
      g.strokeStyle = `rgba(225,243,255,${0.6 * (1 - p)})`;
      g.beginPath();
      g.ellipse(wrap(n * 173 + i * 211, WW), wrap(n * 117 + i * 89, WH), 3 + p * 13, 1.5 + p * 6, 0, 0, TAU);
      g.stroke();
    }
  } else if (k === 'wind' && G.wind) {
    const a = Math.atan2(G.wind[1], G.wind[0]);
    g.save();
    g.translate(WW / 2, WH / 2);
    g.rotate(a);
    g.lineCap = 'round';
    const L = WW + WH;
    for (let i = 0; i < 13; i++) {
      const x = wrap(i * 263 + t * (330 + (i % 4) * 60), L) - L / 2,
        y = (((i * 0.618) % 1) - 0.5) * L * 0.8;
      g.strokeStyle = `rgba(255,255,255,${0.28 + (i % 3) * 0.12})`;
      g.lineWidth = 2 + (i % 2);
      g.beginPath();
      g.moveTo(x - 90, y);
      g.bezierCurveTo(x - 40, y - 9, x, y + 9, x + 30, y);
      if (i % 3 === 0) g.arc(x + 30, y - 10, 10, 1.57, -2.2, true);
      g.stroke();
    }
    g.restore();
  } else if (k === 'mist') {
    const r = (G.reach || 60) + 225,
      c = biome().from === 9 ? '120,150,180' : '226,234,226',
      x = G.x - r,
      y = G.y - r;
    // a ready-made ring of fog around the swarm, and flat fog everywhere else
    g.drawImage(fog(c), x, y, r * 2, r * 2);
    g.fillStyle = `rgba(${c},.95)`;
    g.fillRect(-5, -5, WW + 10, y + 5);
    g.fillRect(-5, y + 2 * r, WW + 10, WH);
    g.fillRect(-5, y, x + 5, 2 * r);
    g.fillRect(x + 2 * r, y, WW, 2 * r);
  } else if (k === 'heat') {
    g.fillStyle = 'rgba(255,170,40,.17)';
    g.fillRect(-5, -5, WW + 10, WH + 10);
    g.save();
    g.translate(WW, 0);
    for (let i = 0; i < 6; i++) {
      const a = 1.65 + i * 0.27 + Math.sin(t * 0.5 + i) * 0.03;
      g.fillStyle = 'rgba(255,240,170,.13)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * 1500, Math.sin(a) * 1500);
      g.lineTo(Math.cos(a + 0.11) * 1500, Math.sin(a + 0.11) * 1500);
      g.fill();
    }
    g.restore();
  }
}
function spr(s, x, y, z, f) {
  g.save();
  g.translate(x, y);
  if (f) g.scale(-1, 1);
  g.drawImage(G ? daylight.of(s) : s, -z / 2, -z / 2, z, z);
  g.restore();
}
function txt(t, x, y, z, c) {
  g.font = z + 'px Caprasimo,Georgia,serif';
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = z / 4.5;
  g.strokeStyle = R?.night ? '#1c0828' : '#0b2b26';
  g.strokeText(t, x, y);
  g.fillStyle = c;
  g.fillText(t, x, y);
}
