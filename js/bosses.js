// Boss moves: the hornet and Hornet Queen charge, the Weaver lays webs and leaps.

const bossName = (b) =>
  b.q ? 'Vespera, the Hornet Queen' : b.kind === 'weaver' ? 'The Weaver' : 'Giant hornet';
const haste = () => (dare('boss') ? 0.65 : 1);
const bossBite = (k) => Math.max(1, Math.ceil(R.bees * BAL.bite * k));

function moveHornet(b, dx, dy, d, dt) {
  if (b.st === 'chase') {
    b.x += (dx / d) * 75 * dt;
    b.y += (dy / d) * 75 * dt;
    if (b.t <= 0) {
      b.st = 'aim';
      b.t = b.q ? 0.65 : 0.85;
      b.vx = dx / d;
      b.vy = dy / d;
      sfx.aim();
    }
  } else if (b.st === 'aim') {
    if (b.t <= 0) {
      b.st = 'rush';
      b.t = 0.55;
      sfx.rush();
    }
  } else {
    b.x += b.vx * (b.q ? 760 : 640) * dt;
    b.y += b.vy * (b.q ? 760 : 640) * dt;
    if (b.t <= 0) {
      b.st = 'chase';
      b.t = (b.q ? 1.3 : 1.9) * haste();
    }
  }
  if (!b.q) return;
  if ((b.sp -= dt) <= 0) {
    b.sp = 6;
    wasp();
    wasp();
  }
  // second half of the fight: rings of stingers
  if (b.hp < b.max / 2) {
    if (!b.rage) {
      b.rage = 1;
      b.vol = 1.4;
      say(b.x, b.y - 60, 'Enraged!', '#ff8a7a');
      sfx.aim();
    }
    if ((b.vol -= dt) <= 0) {
      b.vol = 2.7 * haste();
      const a = rnd(6.28);
      for (let i = 0; i < 9; i++)
        G.sh.push({
          x: b.x,
          y: b.y,
          a: a + i * 0.698,
          vx: Math.cos(a + i * 0.698) * 185,
          vy: Math.sin(a + i * 0.698) * 185,
        });
      sfx.rush();
    }
  }
}

function moveWeaver(b, dx, dy, d, dt) {
  if (b.st === 'chase') {
    b.x += (dx / d) * 52 * dt;
    b.y += (dy / d) * 52 * dt;
    if ((b.web -= dt) <= 0 && G.webs.length < 7) {
      b.web = 1.3;
      G.webs.push({
        x: Math.max(50, Math.min(WW - 50, G.x + rnd(130, -130))),
        y: Math.max(110, Math.min(WH - 50, G.y + rnd(130, -130))),
        age: 0,
        a: rnd(6),
      });
    }
    if (b.t <= 0) {
      b.st = 'aim';
      b.t = 0.9;
      b.lx = G.x;
      b.ly = G.y;
      sfx.aim();
    }
  } else if (b.st === 'aim') {
    if (b.t <= 0) {
      b.st = 'leap';
      b.t = 0.4;
      b.sx = b.x;
      b.sy = b.y;
      sfx.rush();
    }
  } else {
    const p = 1 - Math.max(0, b.t) / 0.4;
    b.x = b.sx + (b.lx - b.sx) * p;
    b.y = b.sy + (b.ly - b.sy) * p;
    if (b.t <= 0) {
      b.st = 'chase';
      b.t = 2.1 * haste();
      b.cd = 0.8;
      G.shake = 0.3;
      burst(b.x, b.y, 3, '#fff3cf');
      sfx.boss();
      if (G.dash <= 0 && Math.hypot(G.x - b.x, G.y - b.y) < G.rad * 0.6 + 72) lose(bossBite(2), G.x, G.y);
    }
  }
}

// Webs slow the swarm until it dashes through them. Stingers hurt unless they are dashed away.
function bossHazards(dt, rad) {
  G.stuck = false;
  G.webs = G.webs.filter((w) => {
    w.age += dt;
    const near = Math.hypot(w.x - G.x, w.y - G.y) < 46 + rad * 0.4;
    if (near && G.dash > 0) {
      burst(w.x, w.y, 1.4, '#ffffff');
      return false;
    }
    if (near && w.age > 0.5) G.stuck = true;
    return w.age < 11;
  });
  G.sh = G.sh.filter((s) => {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const d = Math.hypot(s.x - G.x, s.y - G.y);
    if (G.dash > 0 && d < rad + 26) {
      burst(s.x, s.y, 0.6);
      return false;
    }
    if (d < rad * 0.65 + 6) {
      lose(Math.max(1, Math.ceil(R.bees * 0.02)), s.x, s.y);
      return false;
    }
    return s.x > -20 && s.x < WW + 20 && s.y > -20 && s.y < WH + 20;
  });
}
