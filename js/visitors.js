// Visitors: every few days somebody friendly turns up on the map. Nigel the snail sells cards out of his shell, Pip the
// duckling needs walking home to his mum, and Gary the frog has a dare. Nobody has to stop for them, and nothing is
// lost by saying no. Their models are in visitmodels.js. Right now all three are in the vault: see VAULT in config.js.

// size on the map, how far his feet are down the picture, and how close the swarm has to be to talk to him
const GUESTS = {
  nigel: { name: 'Nigel', size: 196, foot: 0.93, near: 62, col: '#b98af5' },
  pip: { name: 'Pip', size: 120, foot: 0.93, near: 44, col: '#ffd84a' },
  gary: { name: 'Gary', size: 144, foot: 0.93, near: 50, col: '#5f9cf5' },
};
const guestPic = (name) => bakery.get('frames', 'v_' + name);

// ==== What they say ====
const CHAT = {
  psst: ['Psst... card?', 'Over here. Slowly.', 'Cards! Fresh cards!', 'I know a guy. It is me.'],
  hello: [
    'Welcome to my shell. Wipe your feet. All of them.',
    'Everything you see fell off something.',
    'Best prices in the meadow. I am the only shop in the meadow.',
    'Take your time. I certainly will.',
  ],
  sold: [
    'No refunds.',
    'Lovely. No refunds.',
    'A wise choice. Please do not read the back.',
    'Sold! Quick, hide it.',
  ],
  rock: [
    'A magnificent rock. It does nothing.',
    'You already have one? Now they can be friends.',
    'It is lighter than it looks. No, wait. It is heavier.',
    'I found that this morning. I mean, it is very old.',
  ],
  cheap: ['Fell off a lorry', 'Slightly chewed', 'Do not ask where I got it', 'Nobody else wanted it'],
  fair: ['A fair price. How boring', 'The normal price, for normal bees', 'My mum said to charge this'],
  dear: ['One of a kind!', 'Very rare. Trust me', 'A collector would cry', 'Hand made, by hands'],
  go: ['Got to dash!', 'I am late for lunch!', 'Mind your wings!', 'This bit always goes wrong!'],
  lost: ['Is this the sea?', 'Have you seen a pond?', 'My map is broken.', 'I am not lost. The pond is.'],
  walk: ['Wait for me!', 'My boots are squeaky!', 'Are we there yet?', 'You are very small geese.'],
  look: [
    'Ooh, a flower!',
    'Is THAT the sea?',
    'What does this button do?',
    'My map says left.',
    'I dropped a sock!',
  ],
  wah: ['WAAAH!', 'It looked at me!', 'I want my mum!'],
  mum: ['Pip! PIP! Over here!', 'Pippin Duckworth!', 'Your tea is getting cold!'],
  thanks: ['Thank you, little ones!', 'Three days! He only went to get milk!', 'Bless your stripy socks!'],
  dare: ['I dare you!', 'Hey! Stripy!', 'Bet you can not do this!', 'Tick tock, tick tock!'],
  cheer: ['Go on then!', 'Ooh, close one!', 'My gran is faster!', 'Tick tock!'],
  won: ['NO WAY!', 'Best of three?', 'I was not even looking!', 'My gran could do that. She did.'],
  ha: ['HA HA HA!', 'Oh, that was beautiful!', 'I am telling everybody!'],
  bye: ['Suit yourself!', 'Next time, then!', 'I will find another bee.'],
  late: ['Too late! It is nearly dark.', 'No time! Look at the sun!'],
};
const chat = (k) => pickOne(CHAT[k]);
const talk = (who, text, t = 2.4) => (who.say = { text, t });

// ==== Gary's dares ====
// Each lasts so many seconds. won() ends it early, and lost() is a reason to laugh
const DARES_OF_GARY = {
  calm: {
    secs: 14,
    text: "Go 14 seconds without losing a single bee. I'll send some friends round to help.",
    short: "Don't lose a bee",
    foes: 3,
    lost: (d) => G.lost > d.lost,
  },
  hunt: {
    secs: 15,
    text: 'Beat 4 enemies in 15 seconds. I happen to know where to find some.',
    short: () => `Beat ${Math.max(0, 4 - (R.kills - G.guest.dare.kills))} more`,
    foes: 4,
    won: (d) => R.kills - d.kills >= 4,
    timed: true,
  },
  brisk: {
    secs: 13,
    text: "Keep moving for 13 seconds. Stand still, and it's over.",
    short: "Don't stop!",
    foes: 2,
    lost: (d, dt) => {
      d.idle = G.dash > 0 || Math.hypot(G.vx, G.vy) > 70 ? 0 : (d.idle || 0) + dt;
      return d.idle > 0.75;
    },
  },
  bloom: {
    secs: 14,
    text: 'Empty 3 flowers in 14 seconds. All of them, right to the bottom.',
    short: () => `Empty ${Math.max(0, 3 - (M.tally.flowers - G.guest.dare.flowers))} more`,
    foes: 1,
    won: (d) => M.tally.flowers - d.flowers >= 3,
    timed: true,
  },
};

// ==== Who comes, and when ====
// Decided the evening before, and kept with the run, so starting the day again doesn't bring somebody else
function guestTomorrow() {
  R.guest = null;
  if (R.daily || R.rush) return; // the same for everybody there
  R.guestIn = (R.guestIn ?? 1 + Math.round(Math.random())) - 1;
  if (R.guestIn > 0 || bossDay()) return;
  const all = Object.keys(GUESTS).filter((k) => k !== R.lastGuest && !VAULT.includes(k)),
    // the ones nobody has seen yet go first
    fresh = all.filter((k) => !(M.bugs?.['v_' + k] >= 0));
  if (!all.length) return;
  R.guest = pickOne(fresh.length ? fresh : all);
  R.lastGuest = R.guest;
  R.guestIn = 2 + Math.round(Math.random());
}
function guestAtDawn() {
  G.guest = null;
  if (VAULT.includes(R.guest)) R.guest = null; // from a run that was saved before he went into the vault
  if (!R.guest || tutorial.active) return;
  if (G.boss) {
    // nobody visits a boss. He comes tomorrow instead
    R.guestIn = 1;
    return;
  }
  const k = R.guest;
  G.guest = { k, st: 'away', x: 0, y: 0, t: 0, f: false, puffs: [], say: null };
  for (const name of VISITS[k]) bakery.want(false, 'frames', name);
}
// A free place on the map, at least so far from somebody
function openSpot(from, far, { left = 90, top = 0.42 } = {}) {
  let x, y;
  const low = Math.max(skyline() + 120, WH * top);
  for (let n = 0; n < 60; n++) {
    x = rnd(WW - left, left);
    y = rnd(WH - 46, Math.min(low, WH - 90));
    const room = far * (n < 30 ? 1 : 0.55);
    if (Math.hypot(x - from.x, y - from.y) > room && !blocked(x, y) && !underDash(x, y)) break;
  }
  return { x, y };
}
function guestArrives(q) {
  Object.assign(q, openSpot(G, Math.min(230, WW * 0.3)));
  q.home = { x: q.x, y: q.y };
  q.f = q.x > WW / 2; // he comes in from the nearer side
  q.x = q.f ? WW + 90 : -90;
  q.st = 'come';
  q.t = 0;
  meet('v_' + q.k, 1);
  if (q.k === 'nigel') sfx.rocket();
  if (q.k === 'gary') sfx.ribbit();
}

// ==== Every moment ====
const becomes = (q, st) => {
  q.st = st;
  q.t = 0;
};
// One step towards a place. Returns how far there is left
function stroll(q, to, v, dt) {
  const dx = to.x - q.x,
    dy = to.y - q.y,
    d = Math.hypot(dx, dy) || 1,
    s = Math.min(d, v * dt);
  q.x += (dx / d) * s;
  q.y += (dy / d) * s;
  if (Math.abs(dx) > 3) q.f = dx < 0;
  return d - s;
}
function guestStep(dt, rad) {
  const q = G.guest;
  if (!q || q.st === 'gone') return;
  q.t += dt;
  if (q.say && (q.say.t -= dt) <= 0) q.say = null;
  if (q.mum?.say && (q.mum.say.t -= dt) <= 0) q.mum.say = null;
  q.puffs = q.puffs.filter((p) => (p.l -= dt * p.v) > 0);
  if (q.st === 'away') {
    if (G.t < G.T * 0.9) guestArrives(q);
    return;
  }
  const { near } = GUESTS[q.k],
    close = G.dash <= 0 && Math.hypot(q.x - G.x, q.y - 30 - G.y) < rad + near;
  if (!close) q.shy = false;
  ({ nigel: nigelStep, pip: pipStep, gary: garyStep })[q.k](q, dt, close && !q.shy, rad);
}
const smoke = (q, x, y, c = '#fff3dc', r = 12, v = 1.3) => {
  if (q.puffs.length < 60) q.puffs.push({ x, y, r: r * rnd(1.3, 0.7), l: 1, v, c, a: rnd(6) });
};

// ==== Nigel ====
function nigelStep(q, dt, close) {
  if (q.st === 'come') {
    // in at full speed, and the brakes only work at the very end
    const left = Math.abs(q.home.x - q.x);
    q.f = q.home.x < q.x;
    q.x += (q.f ? -1 : 1) * Math.min(left, Math.max(120, left * 4.5) * dt);
    if (left > 60) {
      smoke(q, q.x + (q.f ? 84 : -84), q.y - 86, '#ffb04a', 13, 2.4);
      singe(q, q.x, q.y - 60);
    } else smoke(q, q.x + (q.f ? -40 : 40), q.y - 4, '#e8dcc0', 9);
    if (left > 6) return;
    becomes(q, 'shop');
    q.stock = nigelStock();
    talk(q, chat('psst'), 3.4);
    sfx.psst();
    G.shake = Math.max(G.shake, 0.12);
    return;
  }
  if (q.st === 'shop') {
    q.x += Math.sin(q.t * 0.5) * 5 * dt; // he is going somewhere, eventually
    if (q.t > 8 && !q.say) {
      q.t = 0.1;
      talk(q, chat('psst'));
    }
    if (close) return openStall(q);
    if (G.t < 5) nigelLeaves(q);
    return;
  }
  // lighting the rocket, and then the rocket is in charge
  if (q.st === 'fuse') {
    smoke(q, q.x + (q.f ? 70 : -70), q.y - 90, q.t > 0.9 ? '#ffb04a' : '#e8e2d4', 9 + q.t * 9);
    const n = 3 - Math.floor(q.t / 0.45);
    if (n !== q.count && n > 0) {
      q.count = n;
      sfx.tick();
    }
    if (q.t < 1.35) return;
    becomes(q, 'fly');
    q.turn = q.f ? Math.PI : 0;
    q.way = (q.f ? -1 : 1) * (q.y > WH * 0.58 ? 1 : -1); // round over the top, or the other way where there is no room
    q.v = 160;
    talk(q, chat('go'), 1.6);
    sfx.rocket();
    G.shake = Math.max(G.shake, 0.2);
    return;
  }
  // straight on, once round in a circle that nobody asked for, and away
  q.v = Math.min(980, q.v + 900 * dt);
  if (q.t > 0.45 && (q.loop || 0) < 6.283) {
    const a = Math.min(6.283 - (q.loop || 0), dt * 8.5);
    q.loop = (q.loop || 0) + a;
    q.turn -= a * q.way;
    if (q.loop > 6.27) q.turn = q.f ? Math.PI : 0;
  }
  q.x += Math.cos(q.turn) * q.v * dt;
  q.y += Math.sin(q.turn) * q.v * dt;
  smoke(q, q.x - Math.cos(q.turn) * 70, q.y - 60 - Math.sin(q.turn) * 70, '#ff8a2a', 17, 2.2);
  smoke(q, q.x - Math.cos(q.turn) * 96, q.y - 60 - Math.sin(q.turn) * 96, '#fff3dc', 15, 1.2);
  singe(q, q.x, q.y - 60);
  if (q.x < -160 || q.x > WW + 160) becomes(q, 'gone');
}
// Whoever is in the way of the rocket wishes they weren't
function singe(q, x, y) {
  for (const w of G.ws)
    if (!(w.born > 0) && w.hp > 0 && !(q.burnt ??= new Set()).has(w) && Math.hypot(w.x - x, w.y - y) < 74) {
      q.burnt.add(w);
      if (w.arm) crack(w);
      harm(w, sting() * 2.5);
      burst(w.x, w.y, 1.8, '#ffb04a');
      sfx.hit();
    }
}
function nigelLeaves(q) {
  becomes(q, 'fuse');
  q.count = 0;
}
// The evening's prices go up with everything that is bought. His don't: he can't count that far
const asking = (k) => price(k) / (1 + 0.6 * R.buys);
// Three cards. One is a bargain, one is what it should be, and one is for people who don't look at prices
function nigelStock() {
  const better = ['rare', 'epic', 'legendary'],
    a = pickCards(1, (k) => better.includes(UPS[k][4]))[0],
    b = pickCards(1, (k) => k !== a)[0],
    c = pickCards(1, (k) => k !== a && k !== b && UPS[k][4] === 'common')[0];
  return [
    [a, 'cheap', 0.65],
    [b, 'fair', 1],
    [c, 'dear', 2.1],
  ]
    .filter(([k]) => k)
    .map(([k, deal, times]) => ({ k, says: chat(deal), cost: Math.max(3, Math.round(asking(36) * times)) }))
    .sort(() => Math.random() - 0.5);
}
// What the player can spend: the stash first, and then what is in today's jar
const toSpend = () => Math.floor(R.stash) + Math.floor(G.got);
function spend(n) {
  const saved = Math.min(n, Math.floor(R.stash));
  R.stash -= saved;
  G.got = Math.max(0, G.got - (n - saved));
}
// A page over the map, while the day waits. It counts as a pause, so Escape and the controller can close it with b_p
function guestPage(html) {
  mode = 'pause';
  holdClock();
  panel(html, 1);
  levels();
  // a click meant for the map must not buy anything
  $('ov').style.pointerEvents = 'none';
  setTimeout(() => ($('ov').style.pointerEvents = ''), 450);
}
function backToDay() {
  mode = 'day';
  levels();
  last = performance.now();
  panel('');
  G.safe = Math.max(G.safe || 0, 0.8);
  G.guest.shy = true;
}
const rockPrice = () => Math.max(1, Math.round(asking(3)));
function openStall(q, line = chat('hello')) {
  const have = toSpend(),
    rocks = M.tally.rocks || 0;
  guestPage(
    `<div class="shop stall"><div class="fitting"><canvas id="guestv" width="380" height="380" style="--f:${GUESTS.nigel.col}" role="img" aria-label="Nigel the snail, with a shop in his shell and a rocket on his back"></canvas><p class="quip" role="status">“${line}”</p></div>
 <div class="racks"><div class="row sp"><h2>Nigel's cards</h2><div class="jel" aria-label="${fmt(have)} pollen to spend">${ic('jarI')}${fmt(have)} pollen</div></div>
 <div class="cards">${
   q.stock
     .map(
       ({ k, cost, says }, i) =>
         `<button class="card ${UPS[k][4]} ${wouldFuse(k) ? 'joins' : ''}" id="n${i}" style="--f:${F[UPS[k][1]]};--t:${tierOf(k).col}" ${have < cost ? 'disabled' : ''}>${cardFace(k)}<em>“${says}”<strong class="tagged">${fmt(cost)} pollen</strong></em>${joinTag(k)}</button>`,
     )
     .join('') || '<p>That was everything. He is very proud.</p>'
 }</div>
 <p>This comes out of your stash first, and then out of today's jar.</p>
 <div class="row"><button class="go" id="b_p">Fly on</button><button id="b_rock" ${have < rockPrice() ? 'disabled' : ''}>A rock, ${fmt(rockPrice())} pollen${rocks ? `. You have ${rocks}` : ''}</button></div></div></div>`,
  );
  viewer.show(
    $('guestv'),
    (_, now) =>
      VISIT_MODELS.nigel({
        crawl: (now / 2600) % 1,
        talk: now % 5200 < 1500 ? (Math.sin(now / 90) + 1) / 2 : 0,
      }),
    { zoom: 0.108, up: 2.75, over: 0.2, turn: 0.6 },
  );
  q.stock.forEach(({ k, cost }, i) => {
    $('n' + i).onclick = () => {
      if (toSpend() < cost) return;
      spend(cost);
      q.stock.splice(i, 1);
      q.sold = true;
      tallyAdd('nigel');
      earn('nigel');
      takeCard(k);
      G.s = dayStats();
      const next = () =>
          openStall(q, k === 'dip' ? `It had ${R.dip.join(' and ')} inside. No refunds.` : chat('sold')),
        made = newSupers();
      sfx.buy();
      if (made.length) return showSupers(made, next);
      next();
    };
  });
  $('b_rock').onclick = () => {
    if (toSpend() < rockPrice()) return;
    spend(rockPrice());
    q.sold = true;
    tallyAdd('rocks');
    sfx.buy();
    openStall(q, chat('rock'));
    checkQuests();
  };
  $('b_p').onclick = () => {
    backToDay();
    // somebody who has just been paid doesn't hang around
    if (q.sold) nigelLeaves(q);
  };
}

// ==== Pip ====
function pipStep(q, dt, close, rad) {
  const { mum } = q;
  if (q.st === 'come') {
    if (stroll(q, q.home, 150, dt) > 3) return;
    becomes(q, 'lost');
    talk(q, CHAT.lost[0], 3.4);
    sfx.quack();
    return;
  }
  if (q.st === 'lost') {
    if (q.t > 6 && !q.say) {
      q.t = 0.1;
      talk(q, chat('lost'));
    }
    if (!close) return;
    // off to find his mum
    const pond = solid.find((o) => o.pond);
    q.mum = pond
      ? { x: pond.x - pond.r * 0.42, y: pond.y + 12, pic: 'mum' }
      : { ...openSpot(q, Math.max(WW, WH) * 0.5, { left: 110 }), pic: 'pool' };
    talk(q.mum, CHAT.mum[0], 3.4);
    talk(q, 'Can you take me there?', 2.6);
    q.dream = 2.6;
    becomes(q, 'walk');
    sfx.quack(1);
    for (let i = 0; i < 2; i++) wasp(null, null, 'wasp');
    return;
  }
  if (q.st !== 'walk') {
    // home at last
    if (q.st === 'home' && Math.random() < dt * 1.5)
      smoke(q, q.x + rnd(40, -40), q.y - 90, '#ff8fc0', 7, 0.8);
    return;
  }
  if (!mum.say && Math.random() < dt * 0.25) talk(mum, chat('mum'), 2);
  if (q.sad > 0) {
    q.sad -= dt;
    return;
  }
  for (const w of G.ws)
    if (!(w.born > 0) && w.hp > 0 && !w.gone && Math.hypot(w.x - q.x, w.y - (q.y - 36)) < 40 + (w.big || 0)) {
      q.sad = 2.2;
      const d = Math.hypot(w.x - q.x, w.y - q.y) || 1;
      w.kx = ((w.x - q.x) / d) * 520;
      w.ky = ((w.y - q.y) / d) * 520;
      w.cd = Math.max(w.cd, 1.4);
      talk(q, chat('wah'), 2);
      sfx.quack(2);
      return;
    }
  if (stroll({ x: q.x, y: q.y }, mum, 0, 0) < 96) return pipHome(q);
  // now and then something more interesting comes along
  q.dream -= dt;
  if (q.dream < 0) {
    if (!q.gaze) {
      q.gaze = true;
      talk(q, chat('look'), 1.4);
    }
    if (q.dream < -1) {
      q.dream = rnd(4.6, 2.8);
      q.gaze = false;
    }
    return;
  }
  const far = Math.hypot(G.x - q.x, G.y - q.y);
  q.idle = far > 270;
  if (q.idle) {
    if (!q.say) talk(q, CHAT.walk[0], 1.6);
    return;
  }
  // near enough to see her, he runs
  const sees = Math.hypot(mum.x - q.x, mum.y - q.y) < 190;
  if (sees) stroll(q, mum, 165, dt);
  else if (far > rad + 26) stroll(q, G, 128, dt);
  else q.idle = true;
  if (!q.say && Math.random() < dt * 0.3) talk(q, chat('walk'), 1.6);
}
function pipHome(q) {
  becomes(q, 'home');
  q.f = q.mum.x < q.x;
  talk(q, 'MUM!', 2.2);
  talk(q.mum, chat('thanks'), 4);
  tallyAdd('pip');
  earn('pip');
  G.combed = (G.combed || 0) + 2;
  join(Math.max(4, Math.round(Math.min(flock(), CROWD) * 0.12)), G.x, G.y - 26);
  say(q.x, q.y - 100, '2 honeycombs!', '#ffe36b');
  burst(q.x, q.y - 40, 2.4, '#ff8fc0');
  for (let i = 0; i < 9; i++) smoke(q, q.x + rnd(60, -60), q.y - rnd(110, 30), '#ff8fc0', 8, 0.8);
  sfx.win2();
  sfx.quack(1);
  checkQuests();
}

// ==== Gary ====
// Hops along, a bit at a time. Returns how far there is left
function hopTo(q, to, dt) {
  q.hop = ((q.hop || 0) + dt * 2.3) % 1;
  if (q.hop < 0.72) return stroll(q, to, 300, dt);
  return Math.hypot(to.x - q.x, to.y - q.y);
}
function garyStep(q, dt, close) {
  if (q.st === 'come') {
    if (hopTo(q, q.home, dt) > 4) return;
    q.hop = 0;
    becomes(q, 'wait');
    talk(q, CHAT.dare[0], 3.4);
    sfx.ribbit();
    return;
  }
  if (q.st === 'wait') {
    if (q.t > 6 && !q.say) {
      q.t = 0.1;
      talk(q, chat('dare'));
    }
    if (close) openDare(q);
    return;
  }
  if (q.st === 'dared') {
    const d = q.dare,
      rule = DARES_OF_GARY[d.k];
    if (d.foes > 0 && (d.next -= dt) <= 0) {
      d.foes--;
      d.next = 1.7;
      wasp(null, null, Math.random() < 0.7 ? 'wasp' : enemyKind());
    }
    d.t -= dt;
    const s = Math.ceil(d.t);
    if (s !== d.sec && s <= 5 && s > 0) sfx.tick();
    d.sec = s;
    if (!q.say && Math.random() < dt * 0.35) talk(q, chat('cheer'), 1.6);
    if (rule.lost?.(d, dt)) return garyLaughs(q);
    if (rule.won?.(d)) return garyBeaten(q);
    if (d.t <= 0) (rule.timed ? garyLaughs : garyBeaten)(q);
    return;
  }
  if (q.st === 'laugh' || q.st === 'sulk') {
    if (q.t > 2.6) becomes(q, 'leave');
    return;
  }
  // off he goes, the way he came
  hopTo(q, { x: q.home.x > WW / 2 ? WW + 120 : -120, y: q.y }, dt);
  if (q.x < -100 || q.x > WW + 100) becomes(q, 'gone');
}
function openDare(q) {
  const list = Object.keys(DARES_OF_GARY).filter((k) => k !== R.lastDare),
    k = (q.pick ??= list[Math.floor(Math.random() * list.length)]),
    d = DARES_OF_GARY[k];
  if (G.t < d.secs + 1) {
    talk(q, chat('late'), 2.4);
    return becomes(q, 'sulk');
  }
  guestPage(
    `<div class="page"><div class="fitting"><canvas id="guestv" width="440" height="440" style="--f:${GUESTS.gary.col}" role="img" aria-label="Gary the frog, holding a stopwatch"></canvas></div>
 <div class="facts"><h2>Gary has a dare for you</h2><p class="quip">“${d.text}”</p><p>Do it, and you get one more free card tonight. If you don't, he laughs at you. That's all.</p>
 <div class="row"><button class="go" id="b_dare">You're on!</button><button id="b_p">Not today</button></div></div></div>`,
  );
  viewer.show(
    $('guestv'),
    (_, now) =>
      VISIT_MODELS.gary({ hop: Math.max(0, Math.sin(now / 170)) * 0.7, point: now % 4000 < 1600 ? 1 : 0 }),
    { zoom: 0.145, up: 2.95, over: 0.1, turn: 0.6 },
  );
  $('b_dare').onclick = () => {
    backToDay();
    R.lastDare = k;
    q.dare = {
      k,
      t: d.secs,
      foes: d.foes,
      next: 0.3,
      lost: G.lost,
      kills: R.kills,
      flowers: M.tally.flowers || 0,
    };
    M.tally.flowers ??= 0;
    becomes(q, 'dared');
    talk(q, 'Three, two, one, GO!', 1.6);
    sfx.toot();
  };
  $('b_p').onclick = () => {
    backToDay();
    talk(q, chat('bye'), 2);
    becomes(q, 'sulk');
  };
}
function garyBeaten(q) {
  becomes(q, 'sulk');
  q.dare = null;
  G.dareCard = 1;
  tallyAdd('gary');
  talk(q, chat('won'), 2.4);
  say(G.x, G.y - 40, 'One more free card tonight!', '#ffe36b');
  burst(G.x, G.y, 2.4, '#ffe36b');
  sfx.win2();
  checkQuests();
}
function garyLaughs(q) {
  becomes(q, 'laugh');
  q.dare = null;
  talk(q, chat('ha'), 2.4);
  sfx.giggle();
}
// What is left to say about it in the evening
function guestAtDusk() {
  const q = G.guest;
  if (!q) return '';
  if (G.dareCard) {
    R.free++;
    return ' Gary owes you one more free card.';
  }
  return q.st === 'walk' ? " Pip's mum came to fetch him. He waved." : '';
}
// Half of the wasps are more interested in a duckling
const bait = (w) => {
  const q = G.guest;
  if (q?.k !== 'pip' || q.st !== 'walk' || q.sad > 0 || w.champ) return null;
  w.nosy ??= Math.random() < 0.5;
  return w.nosy ? { x: q.x, y: q.y - 36 } : null;
};

// ==== Drawing ====
// Something standing on the ground, with its shadow. up lifts it off
function standing(img, x, y, size, foot, flip, up = 0, turn = 0) {
  if (daylight.on) daylight.cast(g, img, x + up * 0.5, y, size, foot, 0.34, flip);
  else ell(g, x, y - 2, size * 0.28 * (1 - up / 300), size * 0.07, 'rgba(5,30,25,.3)');
  g.save();
  g.translate(x, y - up);
  if (turn) {
    // round its middle
    g.translate(0, -size * 0.36);
    g.rotate(turn);
    g.translate(0, size * 0.36);
  }
  if (flip) g.scale(-1, 1);
  g.drawImage(daylight.of(img), -size / 2, -size * foot, size, size);
  g.restore();
}
const puffOf = (p) => {
  g.globalAlpha = Math.min(1, p.l * 1.4) * 0.85;
  g.fillStyle = p.c;
  g.beginPath();
  const r = p.r * (1.7 - p.l * 0.7);
  for (let i = 0; i < 7; i++) {
    const a = p.a + i * 0.898;
    g.lineTo(p.x + Math.cos(a) * r, p.y - (1 - p.l) * 26 + Math.sin(a) * r);
  }
  g.fill();
  g.globalAlpha = 1;
};
function guestUnder(t) {
  const q = G.guest;
  if (!q || ['away', 'gone', 'fly'].includes(q.st) || (q.k === 'nigel' && q.st === 'come')) return;
  const { size, foot, near, col } = GUESTS[q.k];
  if (['shop', 'lost', 'wait'].includes(q.st)) {
    // a ring on the ground: come over here
    const r = near + 22 + Math.sin(t * 3) * 3;
    g.lineWidth = 4;
    g.strokeStyle = col;
    g.globalAlpha = 0.85;
    g.setLineDash([14, 9]);
    g.lineDashOffset = -t * 26;
    g.beginPath();
    g.ellipse(q.x, q.y - 8, r, r * 0.5, 0, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
  }
  if (q.mum) {
    const { mum } = q,
      list = guestPic(mum.pic),
      waves = mum.say || q.st === 'home';
    if (q.st === 'walk') {
      const r = 96 + Math.sin(t * 4) * 5;
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(255,143,192,.9)';
      g.setLineDash([14, 9]);
      g.lineDashOffset = t * 26;
      g.beginPath();
      g.ellipse(mum.x, mum.y - 14, r, r * 0.52, 0, 0, TAU);
      g.stroke();
      g.setLineDash([]);
    }
    standing(
      list[waves ? 2 + (Math.floor(t * 5) % 2) : Math.floor(t * 1.6) % 2],
      mum.x,
      mum.y,
      184,
      0.93,
      mum.x > q.x,
    );
  }
  const list = guestPic(q.k);
  if (q.k === 'nigel') {
    const shake = q.st === 'fuse' ? Math.sin(t * 70) * (1 + q.t * 2.4) : 0;
    standing(list[q.say && q.st === 'shop' ? 4 : Math.floor(t * 2.6) % 4], q.x + shake, q.y, size, foot, q.f);
  } else if (q.k === 'pip') {
    const step = Math.floor(t * 7) % 2,
      pic =
        q.sad > 0
          ? 3 + (Math.floor(t * 9) % 2)
          : q.st === 'home'
            ? 5 + (Math.floor(t * 7) % 2)
            : q.st === 'lost' || q.gaze || q.idle
              ? 0
              : 1 + step;
    standing(list[pic], q.x, q.y, size, foot, q.f, q.st === 'home' ? Math.abs(Math.sin(t * 7)) * 12 : 0);
  } else {
    const air = q.st === 'come' || q.st === 'leave' ? Math.min(1, (q.hop || 0) / 0.72) : (t * 1.7) % 1,
      calm = q.st === 'laugh' ? 0 : q.st === 'come' || q.st === 'leave' ? 62 : 16,
      up = Math.sin(Math.min(1, air) * Math.PI) * calm;
    standing(
      list[q.st === 'laugh' ? 3 + (Math.floor(t * 9) % 2) : up > 5 ? 1 : q.say ? 2 : 0],
      q.x,
      q.y,
      size,
      foot,
      q.st === 'come' || q.st === 'leave' ? q.f : G.x < q.x,
      up,
    );
  }
}
function guestOver(t) {
  const q = G.guest;
  if (!q || q.st === 'away') return;
  if (q.k === 'nigel') q.puffs.forEach(puffOf);
  else q.puffs.forEach((p) => heart(p));
  if (q.k === 'nigel' && (q.st === 'fly' || q.st === 'come')) {
    const [a, b] = guestPic('zoom'),
      left = q.f;
    standing(
      Math.floor(t * 24) % 2 ? a : b,
      q.x,
      q.y,
      214,
      0.86,
      left,
      0,
      left ? q.turn - Math.PI || 0 : q.turn || 0,
    );
  }
  if (q.st === 'gone') return;
  const { size, foot } = GUESTS[q.k];
  if (q.k === 'nigel' && q.st === 'fuse' && q.count > 0)
    txt(`${q.count}`, q.x, q.y - size * 0.8, 40, '#ffd23a');
  // one at a time, when they are next to each other
  if (q.mum?.say && !(q.say && q.st === 'home')) speechOver(q.mum.say.text, q.mum.x, q.mum.y - 152);
  if (q.say) speechOver(q.say.text, q.x, q.y - size * (foot - (q.k === 'pip' ? 0.06 : 0.02)));
  if (q.dare) dareBar(q.dare);
}
const heart = (p) => {
  const s = p.r,
    y = p.y - (1 - p.l) * 34;
  g.globalAlpha = Math.min(1, p.l * 1.6);
  g.fillStyle = p.c;
  g.beginPath();
  for (const [u, v] of [
    [0, 1],
    [-1, 0],
    [-1, -0.55],
    [-0.5, -0.9],
    [0, -0.45],
    [0.5, -0.9],
    [1, -0.55],
    [1, 0],
  ])
    g.lineTo(p.x + u * s, y + v * s);
  g.fill();
  g.globalAlpha = 1;
};
// A cut-out speech bubble that stays on the map
function speechOver(text, x, y) {
  g.font = '19px Caprasimo,Georgia,serif';
  g.textAlign = 'center';
  const w = g.measureText(text).width / 2 + 15,
    X = Math.max(w + 6, Math.min(WW - w - 6, x)),
    Y = Math.max(skyline() + 26, y - 18),
    c = 7;
  g.fillStyle = '#fff6e0';
  g.strokeStyle = 'rgba(35,18,10,.55)';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.beginPath();
  for (const [u, v] of [
    [X - w + c, Y - 18],
    [X + w - c, Y - 18],
    [X + w, Y - 18 + c],
    [X + w, Y + 18 - c],
    [X + w - c, Y + 18],
    [Math.min(X + w - c, x + 9), Y + 18],
    [Math.max(X - w, Math.min(X + w, x)), Y + 31],
    [Math.max(X - w + c, x - 9), Y + 18],
    [X - w + c, Y + 18],
    [X - w, Y + 18 - c],
    [X - w, Y - 18 + c],
  ])
    g.lineTo(u, v);
  g.closePath();
  g.stroke();
  g.fill();
  g.fillStyle = '#241510';
  g.fillText(text, X, Y + 6.5);
}
// The dare at the top of the map, with the time running out
function dareBar(d) {
  const { secs, short } = DARES_OF_GARY[d.k],
    w = Math.min(330, WW - 30),
    x = WW / 2,
    y = skyline() + 26 + (G.banner ? 76 : 0),
    p = Math.max(0, d.t / secs);
  g.fillStyle = 'rgba(15,20,40,.84)';
  g.beginPath();
  for (const [u, v] of [
    [-w / 2 + 10, -22],
    [w / 2 - 10, -22],
    [w / 2, -12],
    [w / 2, 16],
    [w / 2 - 10, 26],
    [-w / 2 + 10, 26],
    [-w / 2, 16],
    [-w / 2, -12],
  ])
    g.lineTo(x + u, y + v);
  g.fill();
  txt(
    `${typeof short === 'function' ? short() : short}  ${Math.ceil(d.t)}`,
    x,
    y + 3,
    22,
    d.t < 4 ? '#ff9a6a' : '#ffe9a8',
  );
  g.fillStyle = '#0b2b26';
  g.fillRect(x - w / 2 + 14, y + 12, w - 28, 7);
  g.fillStyle = d.t < 4 ? '#ff5440' : '#5f9cf5';
  g.fillRect(x - w / 2 + 14, y + 12, (w - 28) * p, 7);
}
