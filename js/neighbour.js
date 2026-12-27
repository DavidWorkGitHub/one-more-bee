// Keith, next door. Whoever gets to the very end of Boss Rush has him as a neighbour, in the house at the edge of the
// village. He asks for one favour a day. It is always about toast. M.keith holds how many he has had, and the one he
// is waiting for.

const neighbour = (() => {
  const PAY = 6; // honeycombs for a favour
  const seen = (k) => M.bugs?.[k] || 0,
    guests = () => ['v_nigel', 'v_pip', 'v_gary'].reduce((n, k) => n + seen(k), 0),
    champs = () => Object.keys(CHAMPS).reduce((n, k) => n + seen('c_' + k), 0),
    bosses = () =>
      Object.keys(BUGS)
        .filter((k) => BUGS[k].boss)
        .reduce((n, k) => n + seen(k), 0);
  // what he says, what that means, how many, and what is counted
  const FAVOURS = [
    [
      'My toast looks sad. It needs flowers. Do not ask me why.',
      'Empty 60 flowers',
      60,
      () => M.tally.flowers,
    ],
    [
      'There is a wasp in my jam. Well. There are twenty-five wasps in my jam.',
      'Beat 25 wasps',
      25,
      () => seen('wasp'),
    ],
    ['Shhh! I am boiling an egg. It needs six days of quiet.', 'Clear 6 days', 6, () => M.tally.days],
    [
      'Do that whoosh thing for me. It butters both sides at once.',
      'Dash 90 times',
      90,
      () => M.tally.dashes,
    ],
    [
      'I need something golden. This toast is far too brown.',
      'Empty 4 golden flowers',
      4,
      () => M.tally.gold,
    ],
    [
      'Something crunchy fell in my cereal, and it is still walking.',
      'Beat 8 beetles',
      8,
      () => seen('beetle'),
    ],
    [
      'I have run out of honeycomb. Find some, and I will pay you. In honeycomb.',
      'Pick up 5 honeycombs on the maps',
      5,
      () => M.tally.combs,
    ],
    [
      'A snail sold me a toaster with no holes in it. Go and have a word.',
      'Say hello to 2 visitors',
      2,
      guests,
    ],
    ['Big fellas keep standing in my sun. How am I meant to tan my toast?', 'Beat 2 bosses', 2, bosses],
    ['Somebody enormous has eaten my crusts. I was saving those.', 'Beat 3 champions', 3, champs],
  ];
  const HELLO = [
      'Got any honey, neighbour?',
      'Morning! Toast?',
      'Nice hive. Smells of toast.',
      'Oi! Neighbour!',
    ],
    THANKS = [
      'Lovely. That goes straight on the toast.',
      'You are a good neighbour. Better than the last one. That was a hedge.',
      'Perfect! I have already forgotten what it was for.',
      'Here, take these. They were stuck to my slippers.',
    ],
    LATER = [
      'Come back tomorrow. I am chewing.',
      'Nothing today. The toaster and I are having a moment.',
      'I am all out of favours. And bread. Tomorrow!',
    ];
  // he can't send anybody to the visitors while they are all in the vault
  const asks = FAVOURS.filter((f) => f[3] !== guests || VAULT.length < 3);
  const here = () => M.rush?.ends > 0,
    face = () => bakery.get('mug', 'keith', true, '{}'),
    job = () => FAVOURS[M.keith.i],
    count = (f) => f[3]() || 0,
    done = () => (job() ? Math.min(job()[2], Math.max(0, count(job()) - M.keith.from)) : 0),
    ready = () => !!job() && done() >= job()[2];
  // A new favour, unless he has already asked for one today
  function wake() {
    const k = M.keith;
    if (!here() || job() || k.day === today()) return;
    Object.assign(k, { i: FAVOURS.indexOf(asks[k.n % asks.length]), day: today(), seen: 0 });
    k.from = count(job());
  }
  // Damaged saves
  function check() {
    const k = M.keith,
      whole = (n) => (Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);
    // a favour he can't ask for any more makes way for another one
    const gone = FAVOURS[k.i] && !asks.includes(FAVOURS[k.i]);
    M.keith = {
      n: whole(k.n),
      day: typeof k.day === 'string' && !gone ? k.day : '',
      i: Number.isInteger(k.i) && FAVOURS[k.i] && !gone ? k.i : -1,
      from: whole(k.from),
      seen: k.seen ? 1 : 0,
      hi: k.hi && here() ? 1 : 0,
    };
  }

  // ==== On the main menu ====
  // Which picture of him to show. When he wants something he waves his toast about
  const wants = () => here() && (!M.keith.seen || ready());
  function picture(t) {
    const wave = wants() && t % 5 < 2.4;
    return bakery.get('frames', 'n_keith')[(Math.floor(t * (wants() ? 7 : 5)) % 6) + (wave ? 6 : 0)];
  }
  const hello = () => pickOne(HELLO);
  function on() {
    if (!here()) return;
    $('b_keith').onclick = () => pages.turn(open);
    if (M.keith.hi) return;
    M.keith.hi = 1;
    // after whatever else there is to say
    setTimeout(() =>
      toast({ img: face(), title: 'Keith has moved in next door', text: 'He would like a favour.' }),
    );
    save();
  }

  // ==== His page ====
  function open(said) {
    mode = 'form';
    wake();
    M.keith.seen = 1;
    const f = job(),
      full = ready(),
      line = typeof said === 'string' ? said : !f ? pickOne(LATER) : f[0];
    save();
    panel(
      `<div class="page"><div class="fitting"><canvas id="keithv" width="440" height="440" style="--f:#f2b04a" role="img" aria-label="Keith, with a slice of toast"></canvas></div>
 <div class="facts"><h2>Keith, next door</h2><p class="quip" role="status">“${line}”</p>
 ${
   f
     ? `<h3>${f[1]}</h3><div class="favour"><span class="meter"><i style="width:${(done() / f[2]) * 100}%"></i></span><span>${done()} of ${f[2]}</span></div><p>He pays ${combCount(PAY)}.</p>`
     : `<p>He asks for one favour a day.</p>`
 }${M.keith.n ? `<p>Favours so far: ${M.keith.n}.</p>` : ''}
 <div class="row">${f ? `<button class="go" id="b_give" ${full ? '' : 'disabled'}>${full ? 'Here you go' : 'Not finished yet'}</button>` : ''}<button id="b_shut">Back to the hive</button></div></div></div>`,
      1,
    );
    const { calm, wind } = ACTS.keith;
    viewer.show(
      $('keithv'),
      (_, now) => (full && now % 3400 < 900 ? wind.make((now % 3400) / 900, 0) : calm.make((now / 900) % 1)),
      BUGS.keith.view,
    );
    $('b_shut').onclick = () => pages.turn(home);
    if (full)
      $('b_give').onclick = () => {
        M.combs += PAY;
        M.keith.n++;
        M.keith.i = -1;
        checkQuests();
        sfx.prize('rare');
        toast({ img: face(), title: combCount(PAY), text: 'From Keith. They are a little sticky.' });
        open(pickOne(THANKS));
      };
  }
  return { here, wake, check, wants, picture, hello, on, open, ready, done, FAVOURS };
})();
