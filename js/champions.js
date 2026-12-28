// Champions: once a day, from day 3, one enemy turns up that is bigger than the rest and has a trick of its own.
// Beating it leaves a prize on the ground. game.js moves them like other enemies, except where champMove says otherwise.

// name, what it does, the enemy it is based on, health next to that enemy, size, and how far it can reach
const CHAMPS = {
  split: {
    name: 'Double Doug',
    line: 'Beat him, and there are two of him',
    k: 'wasp',
    hp: 1.6,
    size: 150,
    big: 8,
  },
  shield: {
    name: 'Bubblewrap Beryl',
    line: 'Pop her bubble first. It grows back',
    k: 'wasp',
    hp: 1.6,
    size: 146,
    big: 8,
  },
  rush: { name: 'Turbo Trev', line: 'He never stops charging', k: 'fly', hp: 1.9, size: 142, big: 6 },
  nurse: {
    name: 'Nurse Nettle',
    line: 'She heals everyone around her',
    k: 'wasp',
    hp: 1.7,
    size: 144,
    big: 6,
  },
  mum: { name: 'Big Mum', line: 'She keeps calling her kids', k: 'wasp', hp: 2.1, size: 178, big: 16 },
  thief: {
    name: 'Sticky Steve',
    line: 'He steals your pollen. Get it back!',
    k: 'wasp',
    hp: 1.4,
    size: 146,
    big: 6,
  },
  bomb: {
    name: 'Short Fuse Susan',
    line: 'She goes off with a bang. Keep away!',
    k: 'wasp',
    hp: 1.5,
    size: 152,
    big: 8,
  },
  giant: {
    name: 'Massive Dave',
    line: 'Slow, but his bites are enormous',
    k: 'wasp',
    hp: 2.7,
    size: 236,
    big: 34,
  },
  ghost: { name: 'Boo', line: "Now you see her, now you don't", k: 'wasp', hp: 1.6, size: 150, big: 6 },
};
const champPic = (k) => bakery.get('frames', 'c_' + k);
// What they can leave behind: picture, how often, and what happens
const CHAMP_LOOT = {
  combs: ['comb', 26, () => ((G.combed = (G.combed || 0) + 4), '4 honeycombs!')],
  jelly: ['hive', 18, () => ((M.jelly += 2), '2 royal jelly!')],
  bees: [
    'bee',
    22,
    () => (join(Math.max(5, Math.round(Math.min(flock(), CROWD) * 0.15)), G.x, G.y - 26), 'New friends!'),
  ],
  pollen: ['jarI', 20, () => ((G.got += G.quota * 0.3), `+${fmt(G.quota * 0.3)} pollen!`)],
  card: ['k_dip', 14, () => ((G.extraCard = 1), 'One more free card tonight!')],
};

// Decides in the morning who comes and when, so the pictures can be ready in time
function champsAtDawn() {
  G.champs = [];
  G.fuses = [];
  G.loot = [];
  G.banner = null;
  if (G.boss || R.day < (R.night ? 2 : 3) || tutorial.active) return;
  const likely = (R.day < 5 ? 0.65 : R.day < 8 ? 0.85 : 1) * (R.route === 'quiet' ? 0.5 : 1),
    kinds = Object.keys(CHAMPS).filter((k) => k !== R.champ && (R.day > 5 || k !== 'giant'));
  for (const at of R.day > (R.night ? 4 : 11) ? [0.8, 0.45] : [0.74]) {
    if (Math.random() > likely) continue;
    const k = kinds.splice(Math.floor(rnd(kinds.length)), 1)[0];
    G.champs.push({ k, at });
    bakery.want(false, 'frames', 'c_' + k);
  }
}
function champComes(k) {
  const c = CHAMPS[k],
    n = G.ws.length;
  wasp(null, null, c.k);
  if (G.ws.length === n) return;
  const w = G.ws.at(-1);
  Object.assign(w, {
    champ: k,
    hp: w.hp * c.hp,
    max: w.max * c.hp,
    big: c.big,
    size: c.size,
    born: 1.3,
    arm: k === 'shield',
    trick: 2.5,
  });
  R.champ = k;
  G.banner = { k, t: 3.2 };
  meet('c_' + k);
  sfx.champ();
  rumble(0.5, 160);
}
function champsStep(dt, rad) {
  if (G.champs[0] && G.t < G.T * G.champs[0].at) champComes(G.champs.shift().k);
  if (G.banner && (G.banner.t -= dt) <= 0) G.banner = null;
  G.fuses = G.fuses.filter((f) => {
    const was = Math.ceil(f.t * 4);
    if ((f.t -= dt) > 0) {
      if (Math.ceil(f.t * 4) !== was) sfx.tick();
      return true;
    }
    burst(f.x, f.y, 3.4, '#ff7a2a');
    blast(f.x, f.y, f.far, sting() * 2.5, '#ffb04a');
    G.thumps.push({ x: f.x, y: f.y, l: 1, far: f.far });
    if (Math.hypot(G.x - f.x, G.y - f.y) < f.far + rad * 0.3) lose(nip(4), G.x, G.y);
    G.shake = 0.3;
    sfx.thump();
    return false;
  });
  G.loot = G.loot.filter((l) => {
    l.age += dt;
    if (Math.hypot(l.x - G.x, l.y - G.y) > rad + 30 || l.age < 0.45) return true;
    takeLoot(l);
    return false;
  });
}
function takeLoot(l) {
  say(l.x, l.y - 20, CHAMP_LOOT[l.k][2](), '#ffe36b');
  burst(l.x, l.y, 2, '#ffe36b');
  sfx.prize('epic');
}
// Prizes nobody picked up are brought home at the end of the day. Returns a line for the evening
function champsAtDusk() {
  for (const l of G.loot.splice(0)) takeLoot(l);
  if (!G.extraCard) return '';
  R.free++;
  return ' A champion left you one more free card.';
}
// How one of them moves, if it isn't like the enemy it is based on. Returns true if it has been taken care of
function champMove(w, dx, dy, d, dt) {
  const go = (v, side = 0) => {
    w.x += ((dx / d) * v + (-dy / d) * side + w.kx) * dt;
    w.y += ((dy / d) * v + (dx / d) * side + w.ky) * dt;
    w.x = Math.max(20, Math.min(WW - 20, w.x));
    w.y = Math.max(84, Math.min(WH - 24, w.y));
    w.kx *= 0.92;
    w.ky *= 0.92;
    return true;
  };
  w.trick -= dt;
  switch (w.champ) {
    case 'shield':
      if (!w.arm && w.trick <= 0) {
        w.arm = true;
        burst(w.x, w.y, 1, '#a9e4f5');
        sfx.cell();
      }
      return false;
    case 'rush':
      // hardly any rest between two charges
      if (w.st === 'hover') w.t = Math.min(w.t, 0.35);
      return false;
    case 'nurse':
      if (w.trick <= 0) {
        w.trick = 3.4;
        w.heal = 1;
        for (const o of G.ws)
          if (o.hp > 0 && Math.hypot(o.x - w.x, o.y - w.y) < 260) {
            const n = Math.min(o.max - o.hp, o.max * (o === w ? 0.1 : 0.4));
            o.hp += n;
            if (n > 0) burst(o.x, o.y, 0.7, '#8be04e');
          }
      }
      if (w.heal > 0) w.heal -= dt * 1.6;
      return go(d > 250 ? 90 : d < 190 ? -70 : 0, 60);
    case 'mum':
      if (w.trick <= 0) {
        w.trick = 5.5;
        w.heal = 1;
        const room = Math.min(2, 16 - G.ws.length);
        for (let i = 0; i < room; i++) {
          wasp(w.x + rnd(50, -50), w.y + rnd(50, -50));
          Object.assign(G.ws.at(-1), { cd: 0.9, hp: G.ws.at(-1).hp * 0.6 });
        }
        if (room > 0) say(w.x, w.y - 96, pickOne(['Dinner time!', 'Kids!', 'Get in here!']), '#ffc0e0');
      }
      if (w.heal > 0) w.heal -= dt * 1.6;
      return go(w.cd > 0 ? 12 : 52);
    case 'thief':
      if (w.run > 0) {
        w.run -= dt;
        // away from the swarm, and along the edge once he gets there
        const edge = w.x < 60 || w.x > WW - 60 || w.y < 120 || w.y > WH - 60;
        return go(edge ? -60 : -185, edge ? 190 : 40);
      }
      return go(w.cd > 0 ? 20 : 165, Math.sin(w.w) * 60);
    case 'giant':
      return go(w.cd > 0 ? 8 : 40 + R.day * 1.6);
    case 'ghost': {
      const was = w.gone;
      if (w.trick <= 0) {
        w.gone = !w.gone;
        w.trick = w.gone ? 1.7 : 2.8;
        if (!w.gone) {
          // back again, somewhere else, but not on top of the swarm
          const a = rnd(6.283);
          w.x = Math.max(30, Math.min(WW - 30, G.x + Math.cos(a) * 190));
          w.y = Math.max(100, Math.min(WH - 40, G.y + Math.sin(a) * 170));
          w.cd = Math.max(w.cd, 0.7);
        }
        burst(w.x, w.y, 1.2, '#ffffff');
        if (was !== w.gone) sfx.whoosh();
      }
      return w.gone ? true : go(w.cd > 0 ? 30 : 105, Math.sin(w.w) * 70);
    }
  }
  return false;
}
// Steve doesn't eat bees. Returns true if that was all
function champBite(w) {
  if (w.champ !== 'thief') return false;
  const n = Math.min(G.got, G.quota * 0.14);
  w.cd = 1.2;
  w.run = 3.2;
  w.sack = (w.sack || 0) + n;
  G.got -= n;
  if (n >= 1) say(w.x, w.y - 40, `-${fmt(n)} pollen`, '#ff8a7a');
  sfx.lose();
  return true;
}
const champNip = (w) => (w.champ === 'giant' ? 4 : w.champ ? 2 : 0);
// One of them has been beaten
function champBeaten(w) {
  const k = w.champ;
  if (k === 'split' && !w.half) {
    for (const s of [-1, 1]) {
      const h = w.max * 0.42;
      G.ws.push({
        ...w,
        x: w.x + s * 30,
        kx: s * 380,
        ky: -60,
        hp: h,
        max: h,
        half: s,
        size: 108,
        big: 2,
        cd: 0.8,
        pz: 0,
      });
    }
    say(w.x, w.y - 30, 'Now there are two of him!', '#ffc94a');
    return;
  }
  if (k === 'bomb') {
    G.fuses.push({ x: w.x, y: w.y, t: 1.3, all: 1.3, far: 150 });
    say(w.x, w.y - 40, 'Run!', '#ff8a5a');
  }
  if (k === 'thief' && w.sack) {
    G.got += w.sack * 1.5;
    say(w.x, w.y - 44, `+${fmt(w.sack * 1.5)} pollen back!`, '#ffe36b');
  }
  if (G.ws.some((o) => o !== w && o.champ === k && o.hp > 0)) return; // the other half of Doug
  meet('c_' + k, 1);
  const list = Object.entries(CHAMP_LOOT);
  let r = Math.random() * list.reduce((n, [, l]) => n + l[1], 0);
  const [what] = list.find(([, l]) => (r -= l[1]) < 0) || list[0];
  ICONS.need(CHAMP_LOOT[what][0]);
  G.loot.push({
    x: Math.max(50, Math.min(WW - 50, w.x)),
    y: Math.max(130, Math.min(WH - 60, w.y)),
    k: what,
    age: 0,
  });
  earn('champ');
  if (Object.keys(CHAMPS).every((c) => M.bugs['c_' + c] > 0)) earn('champs');
  G.shake = 0.3;
  sfx.win2();
}
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

// ==== Drawing ====
// Under the champion: a ring in its colour, so nobody mistakes it for an ordinary wasp
function champUnder(w, t) {
  const r = w.size * 0.36,
    col = BUGS['c_' + w.champ].col;
  if (w.gone) return;
  g.globalAlpha = 0.55 + 0.2 * Math.sin(t * 5);
  g.drawImage(glow, w.x - r * 2, w.y - r * 2 + 8, r * 4, r * 4);
  g.lineWidth = 5;
  g.strokeStyle = col;
  g.setLineDash([16, 9]);
  g.lineDashOffset = -t * 40;
  g.beginPath();
  g.ellipse(w.x, w.y + w.size * 0.2, r * 1.15, r * 0.62, 0, 0, TAU);
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 1;
  if (w.heal > 0) {
    // help is on its way
    g.globalAlpha = w.heal;
    g.lineWidth = 8 * w.heal + 1;
    g.strokeStyle = w.champ === 'mum' ? '#ff8fc0' : '#8be04e';
    g.beginPath();
    g.arc(w.x, w.y, (w.champ === 'mum' ? 110 : 260) * (1 - w.heal * 0.8), 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  }
}
function champOver(w, t) {
  if (w.gone) return;
  if (w.champ === 'shield' && w.arm) {
    const r = w.size * 0.4 + Math.sin(t * 4) * 2;
    ell(g, w.x, w.y - 4, r, r, 'rgba(180,235,255,.26)');
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(225,248,255,.9)';
    g.beginPath();
    g.arc(w.x, w.y - 4, r, 0, TAU);
    g.stroke();
    ell(g, w.x - r * 0.42, w.y - r * 0.5, r * 0.2, r * 0.12, 'rgba(255,255,255,.85)');
  }
  const y = w.y - w.size * 0.42;
  if (!w.half) txt(CHAMPS[w.champ].name, w.x, y - 14, 16, '#ffe9a8');
  g.fillStyle = '#0b2b26';
  g.fillRect(w.x - 35, y - 6, 70, 10);
  g.fillStyle = '#ffb021';
  g.fillRect(w.x - 33, y - 4, 66 * Math.max(0, w.hp / w.max), 6);
}
// Things on the ground: fuses about to go off, and prizes
function champGround(t) {
  for (const f of G.fuses) {
    const p = 1 - f.t / f.all;
    ell(g, f.x, f.y, f.far, f.far * 0.86, `rgba(255,70,30,${0.16 + 0.16 * Math.sin(t * 24)})`);
    ell(g, f.x, f.y, f.far * p, f.far * p * 0.86, 'rgba(255,120,40,.35)');
    g.lineWidth = 4;
    g.strokeStyle = '#ff5a2a';
    g.beginPath();
    g.ellipse(f.x, f.y, f.far, f.far * 0.86, 0, 0, TAU);
    g.stroke();
    ell(g, f.x, f.y - 8, 19, 19, '#1c2029');
    ell(g, f.x - 6, f.y - 14, 5, 5, '#59667a');
    ell(g, f.x + 11, f.y - 29 + p * 8, 6 + 3 * Math.sin(t * 30), 6 + 3 * Math.sin(t * 30), '#ffd23a');
  }
  for (const l of G.loot) {
    const pop = Math.min(1, l.age * 4),
      y = l.y - 12 - Math.abs(Math.sin(t * 3)) * 8 - (1 - pop) * 60;
    ell(g, l.x, l.y + 22, 24, 8, 'rgba(5,30,25,.3)');
    g.save();
    g.translate(l.x, y);
    g.rotate(t * 0.7);
    g.fillStyle = 'rgba(255,227,107,.32)';
    for (let i = 0; i < 8; i++) {
      g.rotate(0.7854);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-11, 62 * pop);
      g.lineTo(11, 62 * pop);
      g.fill();
    }
    g.restore();
    g.drawImage(cardPic(CHAMP_LOOT[l.k][0]), l.x - 31 * pop, y - 31 * pop, 62 * pop, 62 * pop);
  }
}
// "Massive Dave" across the top when he arrives
function champBanner() {
  const b = G.banner;
  if (!b || G.intro > 0) return;
  const p = still.matches ? 1 : Math.min(1, (3.2 - b.t) * 5, b.t * 4),
    c = CHAMPS[b.k],
    y = skyline() + 34;
  g.save();
  g.globalAlpha = p;
  g.translate((1 - p) * -90, 0);
  g.fillStyle = 'rgba(15,20,40,.82)';
  g.beginPath();
  g.moveTo(0, y - 38);
  g.lineTo(WW, y - 30);
  g.lineTo(WW, y + 34);
  g.lineTo(0, y + 42);
  g.fill();
  const line = `Here comes ${c.name}!`;
  txt(line, WW / 2, y + 4, Math.min(38, (WW - 24) / (line.length * 0.6)), '#ffd23a');
  txt(c.line, WW / 2, y + 29, Math.min(18, (WW - 24) / (c.line.length * 0.55)), '#fff3cf');
  g.restore();
}
