// What makes the newer queens play differently. Who they are and what they cost is in config.js, and what they say is in
// story.js. The first three only change a few numbers, so those are in state.js.

// ==== Foxglove: a tiny swarm ====
// She never has more than this many bees. Any others train the ones that fly, so nothing is wasted
const TINY = 24;
function squeeze() {
  if (R.queen !== 'tiny' || R.bees <= TINY) return;
  R.trained = (R.trained || 0) + R.bees - TINY;
  R.bees = TINY;
}
// How many ordinary bees the swarm is worth
const flock = () => (R.queen === 'tiny' ? R.bees * (1 + (R.trained || 0) / TINY) : R.bees);
const eachWorth = () =>
  R.queen === 'tiny' && R.trained ? `, each worth ${(flock() / R.bees).toFixed(1)}` : '';

// ==== Dandelion: no dash ====
// Her drones do the work. The Dash button is a whistle that sends all of them out at once
const crewSize = () => 3 * u('drones') + (R.queen === 'lazy' ? 1 + Math.floor(R.day / 4) : 0);
// cards that need the swarm itself to dash
const HER_DASH = ['long', 'honey', 'wide'];
const dashWord = () => (R.queen === 'lazy' ? 'whistle' : 'dash');
function whistle() {
  G.hit.clear();
  G.combo = 0;
  for (const q of G.drones) {
    q.rush = 0.9;
    q.cd = 0;
  }
  if (u('frenzy')) G.fr = 2;
  cardsAtLanding(sting() * spirit());
  sfx.whistle();
}
// A drone on its way after a whistle. It hits like a small dash
function rushing(q, i, dt, hurt) {
  q.rush -= dt;
  const list = near(G.tx, G.ty, 620),
    w = list[i % Math.max(1, list.length)];
  if (!w) return false;
  const dx = w.x - q.x,
    dy = w.y - q.y,
    d = Math.hypot(dx, dy) || 1,
    v = 880;
  q.x += (dx / d) * Math.min(d, v * dt);
  q.y += (dy / d) * Math.min(d, v * dt);
  q.f = dx < 0;
  const boss = w === G.boss;
  if (d > (boss ? 56 : 30) + (w.big || 0)) return true;
  q.rush = 0;
  q.cd = 0.9;
  let hard =
    hurt * 0.62 * cardsAtHit(w, hurt * 0.62) * (boss ? guard(w) * (w.ward ? WARD : w.tired ? 1.5 : 1) : 1);
  if (w.arm && !boss) {
    crack(w);
    if (w.champ) w.trick = 5;
    sfx.clank();
    say(
      w.x,
      w.y,
      w.champ ? 'Bubble popped!' : w.k === 'roller' ? 'Snowball smashed!' : 'Shell cracked!',
      '#9ff0dc',
    );
    if (!u('shell')) hard = 0;
  }
  w.hp -= hard;
  if (u('venom')) poison(w, hurt);
  if (boss) {
    w.struck = (w.struck || 0) + 1;
    w.cd = Math.max(w.cd, 0.4);
    sfx.boss();
  } else {
    w.kx = (dx / d) * 300;
    w.ky = (dy / d) * 300;
    w.cd = Math.max(w.cd, 0.9 + 2 * u('stun'));
    if (hard) sfx.hit();
    cardsAfterHit(w);
  }
  G.didHit = 1;
  if (hard)
    say(
      w.x + rnd(16, -16),
      w.y - (boss ? 30 : 6),
      fmt(hard) + (w.crit ? '!' : ''),
      w.crit || G.lucky ? '#ffb04a' : '#fff',
    );
  burst(w.x, w.y, boss ? 1.4 : 1);
  return true;
}

// ==== Bramble: pollen from fights ====
const HUNT = 0.02; // how much of the target every beaten enemy pays
const huntPay = () =>
  R.queen === 'hunter' && !G.boss ? G.quota * HUNT * harvest() * Math.min(2.2, G.s.yield ** 0.5) : 0;

// ==== Primrose: nothing is free, but everything is cheap ====
function merchantEvening() {
  if (R.queen !== 'trade') return;
  R.free = Math.max(0, (R.free ?? 1) - 1);
  R.picked = R.free <= 0;
}
