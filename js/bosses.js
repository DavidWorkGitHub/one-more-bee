// Boss moves: the hornet and Hornet Queen charge, the Weaver lays webs and leaps, and Rime brings the winter.

const bossName = (b) =>
  ({ queen: 'Vespera, the Hornet Queen', weaver: 'The Weaver', rime: 'Rime, the Frost Moth' })[b.kind] ||
  'Giant hornet';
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

// Rime glides around the swarm, and takes turns between two attacks: icicles that drop where a circle appears,
// and an icy gale that pushes the swarm away and is full of shards
function moveRime(b, dx, dy, d, dt) {
  const angry = b.hp < b.max / 2;
  if (angry && !b.rage) {
    b.rage = 1;
    b.vol = 1; // no ring of stingers for this one
    b.sp = 1;
    say(b.x, b.y - 60, 'Blizzard!', '#d6f1ff');
    sfx.gale();
  }
  if (angry && (b.sp -= dt) <= 0) {
    b.sp = 8;
    if (G.ws.length < 5) wasp(null, null, 'moth');
  }
  if (b.st === 'chase') {
    // keeps to a circle around the swarm, bobbing up and down
    const far = d - 190,
      side = b.turn || 1;
    b.x += ((dx / d) * far * 1.1 + (-dy / d) * 105 * side) * dt;
    b.y += ((dy / d) * far * 1.1 + (dx / d) * 105 * side + Math.sin(b.t * 5) * 40) * dt;
    if (b.t > 0) return;
    b.gale = !b.gale;
    b.turn = -side;
    if (b.gale) {
      b.st = 'cast';
      b.t = 1.35;
      const n = angry ? 8 : 5;
      for (let i = 0; i < n; i++) {
        const a = rnd(6.28),
          far = i ? rnd(230, 90) : 0;
        G.fall.push({
          x: Math.max(40, Math.min(WW - 40, G.x + Math.cos(a) * far)),
          y: Math.max(100, Math.min(WH - 40, G.y + Math.sin(a) * far)),
          t: 1.05 + i * 0.1,
          T: 1.05 + i * 0.1,
        });
      }
      sfx.aim();
    } else {
      b.st = 'gust';
      b.t = 1.8;
      b.shot = 0.35;
      sfx.gale();
    }
  } else if (b.st === 'cast') {
    if (b.t <= 0) {
      b.st = 'chase';
      b.t = 1.8 * haste();
    }
  } else {
    // pushed back, but never so hard that it can't be flown against
    const push = G.dash > 0 ? 0 : 95;
    G.x += (dx / d) * push * dt;
    G.y += (dy / d) * push * dt;
    if ((b.shot -= dt) <= 0) {
      b.shot = angry ? 0.42 : 0.55;
      const a = Math.atan2(dy, dx),
        n = angry ? 2 : 1;
      for (let i = -n; i <= n; i++) {
        const q = a + i * 0.34 + rnd(0.08, -0.08);
        G.sh.push({ x: b.x, y: b.y, a: q, vx: Math.cos(q) * 210, vy: Math.sin(q) * 210, ice: 1 });
      }
      sfx.shard();
    }
    if (b.t <= 0) {
      b.st = 'chase';
      b.t = 1.7 * haste();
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
  G.fall = G.fall.filter((f) => {
    if ((f.t -= dt) > 0) return true;
    burst(f.x, f.y, 1.7, '#d6f1ff');
    sfx.smash();
    if (Math.random() < 0.3 && G.ice.length < 6) G.ice.push({ x: f.x, y: f.y, age: 0, a: rnd(6) });
    if (G.dash <= 0 && Math.hypot(f.x - G.x, f.y - G.y) < 34 + rad * 0.45) lose(bossBite(0.8), f.x, f.y);
    return false;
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
