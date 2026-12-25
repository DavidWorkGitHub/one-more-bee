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
};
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
      true,
      'mug',
      k,
      k === 'bee' || Number.isFinite(SAVED?.bugs?.[k]),
      k === 'bee' ? JSON.stringify(OUTFITS.worn(SAVED)) : '{}',
    );
function bugBook() {
  const all = Object.keys(BUGS);
  return `<section class="wide"><div class="row sp"><h2>Bug book</h2><span>${all.filter(met).length} of ${all.length} met</span></div><div class="book">${all
    .map((k) => {
      const b = BUGS[k];
      return `<button class="bug" id="g_${k}" style="--f:${met(k) ? b.col : '#2b6b58'}" ${met(k) ? '' : 'disabled'}><img src="${mug(k)}" alt="" width="96" height="96"><b>${met(k) ? b.name : 'Not met yet'}</b><span>${b.where}</span></button>`;
    })
    .join('')}</div></section>`;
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
 <div class="facts"><h2>${b.name}</h2><p>${b.where}.${k === 'bee' ? '' : n ? ` Beaten ${n === 1 ? 'once' : n === 2 ? 'twice' : fmt(n) + ' times'}.` : ' Not beaten yet.'}</p><p class="quip">${b.about}</p>
 <h3>${k === 'bee' ? 'How to help them' : 'How to beat ' + ({ weaver: 'her', queen: 'her', mantis: 'him', sarge: 'him', toad: 'him', king: 'him', bear: 'him' }[k] || 'it')}</h3><p>${b.tip}</p>
 <div class="row">${known.length > 1 ? '<button id="b_prev" aria-label="Previous creature">Previous</button><button id="b_next" aria-label="Next creature">Next</button>' : ''}<button class="go" id="b_shut">Close the book</button></div></div></div>`,
    1,
  );
  viewer.show($('bugv'), (flap, now) => b.model(flap, now), b.view);
  const turn = (d) => () => openBug(known[(at + d + known.length) % known.length]);
  if ($('b_prev')) $('b_prev').onclick = turn(-1);
  if ($('b_next')) $('b_next').onclick = turn(1);
  $('b_shut').onclick = () => {
    home();
    $('g_' + k).scrollIntoView({ block: 'center' });
    $('g_' + k).focus({ preventScroll: true });
  };
}
