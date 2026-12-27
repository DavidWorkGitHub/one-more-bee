// The bug book: a page for every creature the player has met, with its model to turn around.
// M.bugs holds how many of each kind have been beaten. Being listed at all means it has been met.

// Bosses act out a few of their clips, one after another
const perform =
  (kind, ...names) =>
  (_, now) => {
    const LONG = 2300,
      { n, ms = 80, make, once, fit } = ACTS[kind][names[Math.floor(now / LONG) % names.length]],
      slow = Math.max(ms, 50), // the viewer draws fewer pictures than the game
      p = once || fit ? Math.min(1, (now % LONG) / (fit ? 620 : slow * n)) : (now / (slow * n)) % 1;
    return make(p, Math.round(p * (n - 1)));
  };
// A page for one of the champions, which are listed in champions.js
const champ = (k, about, tip, col, him) => ({
  name: {
    split: 'Double Doug',
    shield: 'Bubblewrap Beryl',
    rush: 'Turbo Trev',
    nurse: 'Nurse Nettle',
    mum: 'Big Mum',
    thief: 'Sticky Steve',
    bomb: 'Short Fuse Susan',
    giant: 'Massive Dave',
    ghost: 'Boo',
  }[k],
  where: k === 'giant' ? 'Champion, from day 6' : 'Champion, from day 3',
  about,
  tip,
  col,
  him,
  extra: true,
  champ: true,
  model: (flap) => CHAMP_MODELS[k](flap),
  view: { zoom: k === 'giant' ? 0.225 : 0.245, up: 0.32 },
});
// A page for a visitor, from visitors.js. They are friends, so there is nothing to beat
const visitor = (k, name, about, tip, col, him, view, pose) => ({
  name,
  where: 'Every few days',
  about,
  tip,
  col,
  him,
  extra: true,
  guest: true,
  model: (flap, now) => VISIT_MODELS[k](pose(now)),
  view,
});
const BUGS = {
  bee: {
    name: 'Your bees',
    where: 'At home in the hive',
    about: 'Small, round and very brave. They run on pollen and stubbornness.',
    tip: 'A bigger swarm gathers faster and hits harder, so look after every single one.',
    col: '#ffcf57',
    model: (flap) => MODELS.bee(flap, OUTFITS.look()),
    view: { zoom: 0.262, up: 0.3 },
  },
  wasp: {
    name: 'Wasp',
    where: 'From day 1',
    about: 'Thinks the meadow belongs to it. Has never planted a single flower.',
    tip: 'Dash straight through it. After a bite it needs a moment to get ready again, so hit back quickly.',
    col: '#ff9d5c',
    model: (flap) => MODELS.wasp(flap),
    view: { zoom: 0.265, up: 0.26 },
  },
  beetle: {
    name: 'Beetle',
    where: 'From day 3',
    about: 'Built like a tank, and about as good at turning round.',
    tip: 'The first dash only cracks its shell. Then dash again. Each bite costs you two bees.',
    col: '#6fd0bd',
    model: (_, now) => MODELS.beetle(Math.floor(now / 2600) % 2 === 1, Math.sin(now / 150)),
    view: { zoom: 0.27, up: 0.1 },
  },
  fly: {
    name: 'Dragonfly',
    where: 'From day 6',
    about: 'Fast, pretty and terrible at parking.',
    tip: 'It hovers, then darts in a straight line. Step out of the purple stripe and sting it while it stops.',
    col: '#d9a2f5',
    model: (flap) => MODELS.dragonfly(flap),
    view: { zoom: 0.232, up: 0.02 },
  },
  hornet: {
    name: 'Giant hornet',
    where: 'Day 5 boss',
    about: 'Ate a whole picnic once. Then the basket. Then the blanket.',
    tip: 'A red stripe shows where it will charge. Slip out of the way, then dash into its side as it slows down.',
    col: '#ff8a6a',
    boss: true,
    model: perform('hornet', 'move', 'sting', 'move', 'rush'),
    view: { zoom: 0.2, up: 0.34 },
  },
  weaver: {
    name: 'The Weaver',
    where: 'Day 5 boss',
    about: 'Knits webs, pours the tea and eats the guests. In that order.',
    tip: 'Webs slow you down, but a dash cuts through them. When a circle appears, that is where she will land.',
    col: '#b99ae0',
    boss: true,
    model: perform('weaver', 'move', 'cast', 'rest', 'leap'),
    view: { zoom: 0.184, up: 0.08 },
  },
  mantis: {
    name: 'Snip',
    where: 'Day 5 boss',
    about: 'Practises looking like a leaf for six hours a day. Has been watered twice by mistake.',
    tip: 'When he fades into the grass he is coming for you. Get out of the red fan, then hit him while his blades are stuck.',
    col: '#a8e07a',
    boss: true,
    extra: true,
    model: perform('mantis', 'move', 'wind', 'cut', 'rest'),
    view: { zoom: 0.19, up: 0.6 },
  },
  sarge: {
    name: 'Sarge',
    where: 'Boss lairs',
    about: 'Awarded himself every one of those medals. The moustache is real.',
    tip: 'His cadets fly in a row with a gap in it. Find the gap, or dash straight through. Then he charges, like a hornet.',
    col: '#8fa6e0',
    boss: true,
    extra: true,
    model: perform('sarge', 'move', 'call', 'move', 'rush'),
    view: { zoom: 0.205, up: 0.34 },
  },
  queen: {
    name: 'Vespera',
    where: 'Day 10 boss',
    about: 'Queen of the hornets. Wears the crown to bed, in case anyone asks.',
    tip: 'When she gets angry, crowns of stingers close in from all sides. Find the gap, or dash through them to knock them away.',
    col: '#f58ab8',
    boss: true,
    model: perform('queen', 'move', 'sting', 'move', 'call'),
    view: { zoom: 0.195, up: 0.34 },
  },
  moth: {
    name: 'Frost moth',
    where: 'Frozen north',
    about: 'Looks for a light to fly around. There is no light up here, so it flies around you.',
    tip: 'The cold air it leaves behind slows you down. Fly around it, or dash through to blow it away.',
    col: '#a9d8f5',
    extra: true,
    model: (flap) => MODELS.moth(flap),
    view: { zoom: 0.235, up: 0.4 },
  },
  roller: {
    name: 'Snowball beetle',
    where: 'Frozen north',
    about: 'Started with a tiny snowball. Got carried away.',
    tip: 'A blue stripe shows where it will roll. Step aside and dash into the snowball to smash it, then dash again.',
    col: '#9db4f0',
    extra: true,
    model: (_, now) => MODELS.roller(Math.floor(now / 3200) % 2 === 0, now / 420),
    view: { zoom: 0.225, up: 0.12 },
  },
  rime: {
    name: 'Rime',
    where: 'Day 15 boss',
    about: 'Has kept the north frozen for a hundred years, and complains about the heating every single day.',
    tip: 'Leave the circles before the icicles land. When the gale blows, dash through the shards and hit back.',
    col: '#8fd0f5',
    boss: true,
    extra: true,
    model: perform('rime', 'move', 'gust', 'rest', 'call'),
    view: { zoom: 0.166, up: 0.46 },
  },
  toad: {
    name: 'Gulp',
    where: 'Day 20 boss',
    about: 'Wears a lily pad for special occasions. Lunch is a special occasion.',
    tip: 'His tongue only goes in a straight line, so keep moving sideways. When he lands, dash through the ring.',
    col: '#c3dc7a',
    boss: true,
    extra: true,
    model: perform('toad', 'move', 'call', 'inhale', 'leap'),
    view: { zoom: 0.17, up: 0.36 },
  },
  king: {
    name: 'Barnaby',
    where: 'Day 25 boss',
    about: 'King of everything he can see. He mostly sees the back of a snowball.',
    tip: 'Three dashes break the snowball. Then he sits down, dizzy, and every hit counts until he has packed a new one.',
    col: '#b9a8f5',
    boss: true,
    extra: true,
    model: perform('king', 'move3', 'move1', 'dizzy', 'pack'),
    view: { zoom: 0.165, up: 0.36, over: 0.12 },
  },
  bear: {
    name: 'Grumble',
    where: 'Day 30 boss',
    about: 'Has been stung four hundred times and has learned nothing.',
    tip: 'Swipe, honey, stomp. Step out of the red shapes, fly around the puddles, and hit him while he gets his breath back.',
    col: '#e0a56a',
    boss: true,
    extra: true,
    model: perform('bear', 'move', 'wind', 'cut', 'roar'),
    view: { zoom: 0.165, up: 0.46 },
  },
  // The last three. They only turn up at the end of Boss Rush
  keeper: {
    name: 'The Beekeeper',
    where: 'After Boss Rush',
    about: 'Nobody has ever seen his face. There are rumours about crumbs.',
    tip: 'Sting his boots while they are on the ground. In the jar, dash into the glass three times. Then aim for the tear in his veil.',
    col: '#e8c060',
    him: 'him',
    boss: true,
    extra: true,
    final: true,
    model: perform('keeper', 'idle', 'hero'),
    view: { zoom: 0.158, up: 1.0 },
  },
  keith: {
    name: 'Big Keith',
    where: 'After Boss Rush',
    about: 'Lives next door. Has bought the same loaf of bread for eleven years, just in case.',
    tip: 'The edge of the toast is never far away, so go there first. A slipper that has flown past is on its way back.',
    col: '#ffb084',
    him: 'him',
    boss: true,
    extra: true,
    final: true,
    model: perform('keith', 'move', 'wind', 'toss', 'calm'),
    view: { zoom: 0.158, up: 1.05 },
  },
  machine: {
    name: 'The Honey Machine',
    where: 'After Boss Rush',
    about: 'Bought second-hand. The last owner cried with happiness when it left.',
    tip: 'Fly sideways out of the hose, not straight away from it. Lights turn one way only, so dash through them against the turn.',
    col: '#ff9a7a',
    boss: true,
    extra: true,
    final: true,
    model: perform('machine', 'move', 'inhale', 'cast', 'rest2'),
    view: { zoom: 0.15, up: 0.96, over: 0.12 },
  },
  // ==== Champions ====
  c_split: champ(
    'split',
    'Went to a magician once, to be sawn in half. Never went back to be put together.',
    'Save your dash for when he falls apart, and catch both halves in one go.',
    '#8fd0ff',
    'him',
  ),
  c_shield: champ(
    'shield',
    'Ordered a parcel, and kept the packaging.',
    'The first dash only pops her bubble. Hit her again within five seconds, before the next one is ready.',
    '#ffb4d6',
    'her',
  ),
  c_rush: champ(
    'rush',
    'Has had eleven speeding tickets. In a meadow.',
    'He charges in a straight line, again and again. Step out of the stripe, then dash into him as he turns.',
    '#ff8a7a',
    'him',
  ),
  c_nurse: champ(
    'nurse',
    'Very kind. To the wrong side.',
    'Go for her first. Every enemy near her keeps getting better.',
    '#b8f0c8',
    'her',
  ),
  c_mum: champ(
    'mum',
    'Has forty children, and knows all of their names. Most of them.',
    'She calls two of her kids every few seconds. The longer you wait, the bigger the family.',
    '#e0b4f0',
    'her',
  ),
  c_thief: champ(
    'thief',
    'Says he found it. Says he finds a lot of things.',
    'He takes pollen out of your jar and runs. Catch him, and you get back more than he took.',
    '#ffd9a0',
    'him',
  ),
  c_bomb: champ(
    'bomb',
    'Counts to ten when she is angry. Never gets past three.',
    'When she is beaten there is a red circle around her. Get out of it, and leave the other enemies in it.',
    '#ff9a7a',
    'her',
  ),
  c_giant: champ(
    'giant',
    "Ate his breakfast. Then everybody else's. Then the table.",
    'He is slow, so hit him and get away again. One of his bites is worth four of the others.',
    '#e0b080',
    'him',
  ),
  c_ghost: champ(
    'ghost',
    'Used to be a wasp. Is still not over it.',
    'Nothing can touch her while she is invisible. Wait until she is back, and keep a dash ready.',
    '#e8f2ff',
    'her',
  ),
  // ==== Visitors ====
  v_nigel: visitor(
    'nigel',
    'Nigel',
    'Sells cards out of his shell. Bought the rocket from a mole. It has only gone wrong eleven times.',
    "One of his three cards is always a bargain, and one is always far too expensive. He won't tell you which. Stay out of the way when the rocket starts, or use it.",
    '#b98af5',
    'him',
    { zoom: 0.108, up: 2.75, over: 0.2 },
    (now) => (now % 6000 > 4800 ? { fire: 0.6 + 0.4 * Math.sin(now / 40) } : { crawl: (now / 2600) % 1 }),
  ),
  v_pip: visitor(
    'pip',
    'Pip',
    'Has walked the wrong way for three days. Holds his map upside down, because it looks nicer.',
    'Stay close, and he follows you. Keep the wasps off him and bring him to his mum. She says thank you with new bees and honeycombs.',
    '#ffd84a',
    'him',
    { zoom: 0.155, up: 2.75 },
    (now) => (now % 6500 > 5000 ? { sad: 1 } : { step: Math.sin(now / 150), map: now % 6500 < 2500 }),
  ),
  v_gary: visitor(
    'gary',
    'Gary',
    'World champion of everything nobody else has ever tried. Trained by his gran.',
    'Take the dare. If it goes wrong, all he does is laugh. If it works out, you get one more free card in the evening.',
    '#5f9cf5',
    'him',
    { zoom: 0.145, up: 2.85, over: 0.1 },
    (now) =>
      now % 6000 > 4600
        ? { laugh: 0.7 + 0.3 * Math.sin(now / 60) }
        : { hop: Math.max(0, Math.sin(now / 170)) * 0.7, point: now % 3000 < 900 ? 1 : 0 },
  ),
};
for (const k of VAULT) delete BUGS['v_' + k];
const met = (k) => k === 'bee' || k in (M.bugs ?? {});
// Called when an enemy arrives, and again when it is beaten
function meet(k, beaten = 0) {
  if (!BUGS[k]) return; // the Weaver's grand arachnids don't get a page
  M.bugs ??= {};
  if (!(k in M.bugs)) {
    M.bugs[k] = 0;
    if (G) (G.news ??= []).push(BUGS[k].name);
  }
  M.bugs[k] += beaten;
  // the achievement only needs the ones from before the lairs and the snow
  if (Object.keys(BUGS).every((b) => met(b) || BUGS[b].extra)) earn('book');
}
// Saves from before the book existed: fill in what the player must have seen already
function checkBugs() {
  const old = M.bugs || {};
  M.bugs = {};
  for (const k in BUGS)
    if (k !== 'bee' && Number.isFinite(old[k])) M.bugs[k] = Math.max(0, Math.floor(old[k]));
  // whoever is in the vault stays in the save
  for (const k of VAULT) if (old['v_' + k] >= 0) M.bugs['v_' + k] = old['v_' + k];
  if (M.runs > 0) M.bugs.wasp ??= 0;
  if (M.best >= 3) M.bugs.beetle ??= 0;
  if (M.best >= 6) M.bugs.fly ??= 0;
  if (M.ach?.crown) M.bugs.queen ??= 0;
}
// "New in the bug book" for the note at the end of a day
const bugNews = () => (G?.news?.length ? ` New in the bug book: ${G.news.join(' and ')}.` : '');

const mug = (k) => bakery.get('mug', k, met(k), k === 'bee' ? JSON.stringify(M.wear) : '{}');
if (typeof importScripts === 'undefined')
  for (const k in BUGS)
    bakery.want(
      !BUGS[k].champ && !BUGS[k].guest,
      'mug',
      k,
      k === 'bee' || Number.isFinite(SAVED?.bugs?.[k]),
      k === 'bee' ? JSON.stringify(OUTFITS.worn(SAVED)) : '{}',
    );
function bugBook() {
  const all = Object.keys(BUGS),
    champs = all.filter((k) => BUGS[k].champ),
    guests = all.filter((k) => BUGS[k].guest);
  const shelf = (list) =>
    `<div class="book">${list
      .map((k) => {
        const b = BUGS[k];
        return `<button class="bug" id="g_${k}" style="--f:${met(k) ? b.col : '#2b6b58'}" ${met(k) ? '' : 'disabled'}><img src="${mug(k)}" alt="" width="96" height="96"><b>${met(k) ? b.name : 'Not met yet'}</b><span>${b.where}</span></button>`;
      })
      .join('')}</div>`;
  return `<section class="shelf"><div class="row sp"><h2>Bug book</h2><span>${all.filter(met).length} of ${all.length} met</span></div>${shelf(all.filter((k) => !BUGS[k].champ && !BUGS[k].guest))}<h3 class="champs">Champions</h3>${shelf(champs)}${guests.length ? `<h3 class="champs">Visitors</h3>${shelf(guests)}` : ''}</section>`;
}
function bugBookOn() {
  for (const k in BUGS) if (met(k)) $('g_' + k).onclick = () => openBug(k);
}
function openBug(k) {
  mode = 'form';
  const b = BUGS[k],
    known = Object.keys(BUGS).filter(met),
    at = known.indexOf(k),
    n = M.bugs?.[k] || 0;
  panel(
    `<div class="page"><div class="fitting"><canvas id="bugv" width="440" height="440" style="--f:${b.col}" role="img" aria-label="${b.name}, turning around"></canvas></div>
 <div class="facts"><h2>${b.name}</h2><p>${b.where}.${k === 'bee' ? '' : b.guest ? ` Met ${n < 2 ? 'once' : n === 2 ? 'twice' : fmt(n) + ' times'}.` : n ? ` Beaten ${n === 1 ? 'once' : n === 2 ? 'twice' : fmt(n) + ' times'}.` : ' Not beaten yet.'}</p><p class="quip">${b.about}</p>
 <h3>${k === 'bee' ? 'How to help them' : b.guest ? 'Good to know' : 'How to beat ' + (b.him || { weaver: 'her', queen: 'her', mantis: 'him', sarge: 'him', toad: 'him', king: 'him', bear: 'him' }[k] || 'it')}</h3><p>${b.tip}</p>
 <div class="row">${known.length > 1 ? '<button id="b_prev" aria-label="Previous creature">Previous</button><button id="b_next" aria-label="Next creature">Next</button>' : ''}<button class="go" id="b_shut">Close the book</button></div></div></div>`,
    1,
    'bug',
  );
  viewer.show($('bugv'), (flap, now) => b.model(flap, now), b.view);
  const turn = (d) => () => openBug(known[(at + d + known.length) % known.length]);
  if ($('b_prev')) $('b_prev').onclick = turn(-1);
  if ($('b_next')) $('b_next').onclick = turn(1);
  $('b_shut').onclick = () => {
    openBooks();
    $('g_' + k).scrollIntoView({ block: 'center' });
    $('g_' + k).focus({ preventScroll: true });
  };
}
