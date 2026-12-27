// Boss Rush: nine bosses one after another, with no flowers and no rest, and one clock for all of them. After every
// boss the player picks one card. Whoever beats all nine meets the Beekeeper, and he has two more surprises.
//
// It is a run like any other, only with R.rush in it. R.rush.i counts the bosses that are down. Everybody gets the
// same queen and the same number of bees, and permanent upgrades are switched off, so the times can be compared.
// A rush is never saved, and it leaves a saved run alone.

const rush = (() => {
  // Each boss has a day, but only for the look of the map: it fights at home
  const LINE = [
      ['hornet', 1],
      ['mantis', 4],
      ['weaver', 6],
      ['sarge', 2],
      ['toad', 5],
      ['queen', 10],
      ['rime', 11],
      ['king', 13],
      ['bear', 7],
      ['keeper', 9],
      ['keith', 3],
      ['machine', 8],
    ],
    NINE = 9,
    ALL = LINE.length;
  const BEES = 70, // to start with
    FIRST = 3, // cards before the first boss
    HELP = 15, // bees, for whoever would rather have those than a card
    LAST_CARDS = 7, // and for going straight to the Beekeeper
    COMBS = [2, 20, 40]; // for one boss, for all nine, and for the end
  // How many good hits each of them takes, how hard they bite, and how much stronger the swarm should be each time.
  // As everywhere, a stronger swarm meets a stronger boss, but only part of the way
  const HITS = [8, 8.5, 8.5, 9, 9, 10, 10, 10.5, 11.5, 16, 16, 16],
    BITE = [0.02, 0.033],
    MILD = { toad: 0.7, queen: 0.75 }, // two who would empty the hive on their own
    GROW = 1.13,
    FIT = 0.72;
  // Cards that would do nothing here: there are no flowers, no days, no shop and next to no enemies
  const USELESS =
    'bounty chain finish plague pop streak thorn day overtime stopwatch encore adopt dawn feast interest lunch nursery search deal'.split(
      ' ',
    );
  const useful = (k) => UPS[k][1] !== 'pollen' && !USELESS.includes(k),
    hand = () => pickCards(3 + u('wise'), useful);

  const at = () => R.rush.i,
    kind = (i = at()) => LINE[Math.min(i, ALL - 1)][0],
    part = () => at() / (ALL - 1);
  const bite = () =>
    (BITE[0] + (BITE[1] - BITE[0]) * part()) * (MILD[kind()] || 1) * Math.max(1, 36 / Math.max(1, R.bees));
  const health = () => {
    // going straight there means fewer cards
    const usual = (3 + BEES * 0.5) * GROW ** (at() + (R.rush.straight ? LAST_CARDS - NINE : FIRST));
    return HITS[at()] * usual * (might() / usual) ** FIT * (BOSSES[kind()].tough || 1);
  };

  // ==== Progress ====
  // What is kept: the times of the best rush, whether the Beekeeper has been met, how often the end was reached, and
  // the day of the last crate
  function check() {
    const { laps, met, ends, crate } = M.rush;
    M.rush = {
      laps: cleanLaps(laps).slice(0, NINE),
      met: met === 1 ? 1 : 0,
      ends: Math.max(0, Math.floor(ends) || 0),
      crate: typeof crate === 'string' ? crate.slice(0, 10) : '',
    };
  }
  // It opens after so many won runs, and stays open for whoever has already been through all of it
  const WINS = 10,
    open = () => M.wins >= WINS || M.rush.ends > 0;
  const howFar = (laps) =>
    laps.length === NINE
      ? `All nine in ${clockText(laps.at(-1))}`
      : `${laps.length === 1 ? '1 boss' : laps.length + ' bosses'} in ${clockText(laps.at(-1))}`;

  // ==== Starting ====
  function start(straight = false) {
    if (!open()) return pages.turn(openRush);
    R = {
      daily: null,
      dares: [],
      rush: { i: straight ? NINE : 0, laps: [], straight },
      day: 1,
      bees: straight ? BEES + 40 : BEES,
      stash: 0,
      up: {},
      queen: 'honey',
      winter: 0,
      buys: 0,
      kills: 0,
      total: 0,
      life: 0,
      bosses: 0,
      mid: 'hornet',
      cards: null,
      picked: false,
      free: straight ? LAST_CARDS : FIRST,
    };
    note = straight
      ? `He is waiting. ${LAST_CARDS} cards first, because you will need them.`
      : `Nine bosses, one after another. ${FIRST} cards to start with, and one more after each boss.`;
    choose();
  }
  function choose() {
    R.day = LINE[at()][1];
    R.cards = hand();
    mode = 'draft';
    G = null;
    paint();
    page();
  }
  // Little faces in a row: who is down, who is next, and who is still to come
  const faces = () => {
    const from = at() >= NINE ? NINE : 0,
      list = LINE.slice(from, from ? ALL : NINE);
    return `<ol class="queue" aria-label="${at() - from} of ${list.length} down">${list
      .map(([k], n) => {
        const i = n + from,
          known = met(k) || i <= at();
        return `<li class="${i < at() ? 'down' : i === at() ? 'now' : ''}">${known ? `<img src="${bakery.get('mug', k, true, '{}')}" alt="${i < at() ? `${BOSSES[k].name}, beaten` : BOSSES[k].name}">` : '<b>?</b>'}</li>`;
      })
      .join('')}</ol>`;
  };
  function page() {
    acting.ahead();
    setTimeout(() => mode === 'draft' && R?.rush && map(), 300);
    const left = R.free;
    panel(
      `${faces()}<div class="row sp"><div><h2>${left > 1 ? `Choose ${left} cards` : 'Choose a card'}</h2><p>${note}</p></div><div class="jel">${ic('bee')}${fmt(R.bees)} bees</div></div>
 <div class="cards">${R.cards
   .map(
     (k, i) =>
       `<button class="card ${UPS[k][4]} ${wouldFuse(k) ? 'joins' : ''}" id="c${i}" style="--f:${F[UPS[k][1]]};--t:${tierOf(k).col}">${cardFace(k)}<em>${BUILDS[UPS[k][1]][0]} build${u(k) ? `. You have ${u(k)}` : ''}</em>${joinTag(k)}</button>`,
   )
   .join('')}</div>
 <div class="row"><button id="b_bees">${ic('bee')}No card, but ${HELP} more bees</button></div>${tags()}
 <div class="next"><p><b>Next: ${next()}</b></p></div>`,
      1,
    );
    $('b_bees').onclick = () => {
      R.bees += moreBees(HELP);
      sfx.hatch();
      on();
    };
    R.cards.forEach((k, i) => ($('c' + i).onclick = () => take(k)));
  }
  const next = () => (kind() === 'keeper' && !M.rush.met ? '???' : BOSSES[kind()].next);
  function take(k) {
    takeCard(k);
    if (k === 'dip') note = `The lucky dip gave you ${R.dip.join(' and ')}!`;
    const made = newSupers();
    if (made.length) return showSupers(made, on);
    sfx.pick();
    on();
  }
  // One choice made. Is there another one?
  function on() {
    if (--R.free > 0) {
      R.cards = hand();
      page();
    } else fight();
  }
  function fight() {
    R.day = LINE[at()][1];
    R.free = 0;
    note = '';
    startDay();
  }

  // ==== After a boss ====
  function end(ok, why) {
    if (!ok) {
      bank();
      return results(false, why);
    }
    const last = at() === ALL - 1;
    bank(COMBS[0] + (at() === NINE - 1 ? COMBS[1] : last ? COMBS[2] : 0));
    const more = cardsAtDusk(),
      lost = G.lost - G.home,
      name = bossName(G.boss);
    let line = '';
    if (at() < NINE) {
      const now = clockNow(),
        rival = rivalAt(at() + 1, friends.rushTimes());
      R.rush.laps.push(now);
      line = gapLine(rival, now, 'best');
    }
    R.rush.i++;
    remember();
    if (last) return results(true);
    if (at() === NINE) return nineDown(name, line);
    if (at() > NINE) {
      // no time for cards. He is already getting up again
      R.bees += Math.round(lost * 0.6);
      return fight();
    }
    note = `${name} is down.${more}${line}`;
    R.free = 1;
    sfx.day();
    choose();
  }
  // The best rush so far. Straight to the end doesn't count, and neither does anything after the ninth boss
  function remember() {
    const { laps, straight } = R.rush;
    if (!straight && laps.length && quicker(laps, M.rush.laps)) {
      M.rush.laps = [...laps];
      R.rush.best = 1;
    }
    if (laps.length === NINE && at() === NINE) {
      earn('rush');
      if (laps.at(-1) <= 2400) earn('express');
    }
    save();
  }
  function nineDown(name, line) {
    const back = Math.max(0, BEES - R.bees),
      first = !M.rush.met;
    R.bees += back;
    M.jelly += 30;
    R.jelly = 30;
    const loot = crate();
    M.rush.met = 1;
    save();
    checkQuests();
    sfx.win();
    R.day = LINE[NINE][1];
    acting.ahead();
    mode = 'over';
    panel(
      `<div class="ninedown"><h1>All nine!</h1><p>${name} was the last one. Nine bosses in <b>${clockText(R.rush.laps.at(-1))}</b>.${line.replace(/^ Your clock says [\d:.]+\./, '')}${R.rush.best ? ' <b>Your best rush yet!</b>' : ''}</p>${loot}
 <p class="omen">${first ? 'And then it goes very quiet. The birds stop singing. Something is walking up to the hive. Something with <b>boots</b>.' : 'The ground shakes. He is back.'}</p>
 <p>${back ? `${fmt(back)} bees have come home to help. ` : ''}Your time is safe, whatever happens now.</p>
 <div class="row"><button class="go" id="b_face">Face him</button><button id="b_stop">Stop here</button></div></div>`,
      1,
    );
    $('b_face').onclick = () => {
      R.free = 1;
      note = 'One last card. Choose well.';
      choose();
    };
    $('b_stop').onclick = () => results(true, '', true);
  }
  // A boss crate and its key, once a day
  function crate() {
    if (M.rush.crate === today()) return '';
    M.rush.crate = today();
    const c = CRATES.boss;
    if (!inside('boss').length) {
      M.combs += c.crate + c.key;
      R.combs += c.crate + c.key;
      return `<p>You found a boss crate, and swapped it for ${c.crate + c.key} honeycombs.</p>`;
    }
    M.crates.boss++;
    M.keys.boss++;
    (R.loot ??= []).push(c.name + ' and key');
    return '<p>You found a <b>boss crate and its key</b>! Open it in the shop. There is one every day.</p>';
  }

  // ==== The end ====
  function results(win, why, stopped) {
    const done = at(),
      { laps, straight, best } = R.rush,
      whole = done >= ALL,
      j = Math.max(1, (straight ? 0 : Math.min(done, NINE) * 2) + Math.max(0, done - NINE) * 10);
    if (whole) M.rush.ends++;
    M.jelly += j;
    save();
    checkQuests();
    mode = 'over';
    if (whole) return ending(j);
    if (!win) sfx.over();
    const inTheEnd = done >= NINE;
    panel(
      `<h1>${stopped ? 'Nine down!' : inTheEnd ? 'So close!' : best ? 'Your best rush yet!' : 'The rush is over'}</h1><p>${why ? why + '.' : ''} ${inTheEnd ? (stopped ? 'You left before he could see you.' : 'You can go straight back to him from the Boss Rush page.') : `You beat ${done} of ${NINE} bosses${laps.length ? `, in ${clockText(laps.at(-1))}` : ''}.${!best && M.rush.laps.length ? ` Your best is ${howFar(M.rush.laps).replace(/^All/, 'all')}.` : ''}`}</p>${faces()}${speech('honey', stopped ? 'Nine of them! I will put the kettle on.' : inTheEnd ? 'He is only a man in a hat, dear. A very, very big one.' : 'Up you get. They will still be there tomorrow.')}
 ${sums(j)}${tags()}
 <div class="row"><button class="go" id="b_more">${inTheEnd && !stopped ? 'Face him again' : 'Rush again'}</button><button id="b_rush">Boss Rush</button><button id="b_hive">Back to the hive</button></div>`,
      1,
    );
    buttons(inTheEnd && !stopped);
  }
  const sums = (j) =>
    `<div class="nums"><div><div class="big">+${j + (R.jelly || 0)}</div>royal jelly</div>${R.combs ? `<div><div class="big">+${fmt(R.combs)}</div>honeycombs</div>` : ''}${R.bees ? `<div><div class="big">${fmt(R.bees)}</div>bees left</div>` : ''}</div>${lootLine()}`;
  function buttons(straight) {
    $('b_more').onclick = () => start(straight);
    $('b_rush').onclick = () => pages.turn(openRush);
    $('b_hive').onclick = () => pages.turn(home);
  }
  function ending(j) {
    const show = () => {
      sfx.win();
      panel(
        `<div class="ninedown"><h1>Breakfast is saved</h1><p>The machine is scrap, the hive is safe, and Keith has finally had his toast. He says sorry. ${M.rush.ends === 1 ? 'He is moving in next door, and he has promised to knock.' : 'He has promised to knock next time.'}</p>${speech('honey', 'One jar a week, Keith. And you wipe your boots.')}
 ${sums(j)}${tags()}
 <div class="row"><button class="go" id="b_hive">Back to the hive</button><button id="b_rush">Boss Rush</button><button id="b_more">Do it again</button></div></div>`,
        1,
      );
      buttons(true);
    };
    if (M.scenes) cutscene.play('toast', show);
    else show();
  }

  // ==== In the corner while it flies ====
  function bars(change) {
    const from = at() >= NINE ? NINE : 0,
      n = from ? ALL - NINE : NINE;
    change('rush', at() + '/' + n, () => {
      $('nine').innerHTML = Array.from(
        { length: n },
        (_, i) => `<i class="${i + from < at() ? 'down' : i + from === at() ? 'now' : ''}"></i>`,
      ).join('');
      $('nine').setAttribute('aria-label', `Boss ${at() - from + 1} of ${n}`);
    });
  }

  return {
    WINS,
    NINE,
    LINE,
    BEES,
    check,
    open,
    start,
    kind,
    bite,
    health,
    howFar,
    hand,
    end,
    bars,
    // whose pictures are needed now, and soon
    cast: () => (at() === ALL - 1 ? ['machine', 'keith'] : [kind(), kind(at() + 1)]),
    timed: () => at() < NINE,
    label: () =>
      at() < NINE ? `Boss ${at() + 1} of ${NINE}` : ['And then', 'Oh no', 'Last of all'][at() - NINE],
    rival: () => rivalAt(at() + 1, friends.rushTimes()),
  };
})();

// ==== Its page in the hive ====
function openRush() {
  mode = 'form';
  const { laps, met: seen, ends } = M.rush,
    list = friends.rushTimes(),
    pals = friends.circle?.friends.length;
  const cell = ([k], i) => {
    const last = i >= rush.NINE,
      known = last ? seen && met(k) : met(k),
      won = beatenOf(k) > 0;
    return `<li class="${won ? 'beat' : ''} ${last ? 'late' : ''}"><span class="hexa">${known ? `<img src="${bakery.get('mug', k, true, '{}')}" alt="">` : '<b aria-hidden="true">?</b>'}</span><small>${known ? BOSSES[k].name.split(',')[0] : '???'}</small></li>`;
  };
  panel(
    `<div class="row sp wallhead slim"><h2>Boss Rush</h2><div class="row"><button id="b_shut">Back<small> to the hive</small></button></div></div>
 <div class="rushpage"><div>
 <p class="lead">Nine bosses, one after another. No flowers, no days, no rest.</p>
 <div class="row"><button class="go" id="r_go" ${rush.open() ? '' : 'disabled'}>Start the rush</button></div>${rush.open() ? '' : `<div class="favour"><h3>Win ${rush.WINS} runs to open this</h3><span class="meter"><i style="width:${(M.wins / rush.WINS) * 100}%"></i></span><span>${M.wins} of ${rush.WINS}. A run is won when you get through day ${DAYS}.</span></div>`}
 <ol class="gang">${rush.LINE.slice(0, rush.NINE).map(cell).join('')}</ol>
 <ul class="rules"><li><b>${rush.BEES} bees.</b> The ones you lose don't come back.</li><li><b>One card</b> after each boss, or 15 fresh bees.</li><li><b>One clock.</b> It stops when the ninth boss falls.</li><li>Everybody starts the same, so permanent upgrades don't count.</li></ul>
 </div><div>
 <section><h3>Your best rush</h3>${laps.length ? `<p class="besttime"><b>${clockText(laps.at(-1))}</b><span>${laps.length === rush.NINE ? 'All nine bosses' : `${laps.length} of ${rush.NINE} bosses`}</span></p>` : '<p>Nothing yet. Somebody has to be first.</p>'}</section>
 ${
   list.length > 1 || (pals && list.length)
     ? `<section><h3>Fastest friends</h3><ol class="board">${list
         .map(
           (r, i) =>
             `<li class="${r.me ? 'me' : ''}" style="--m:${DAY_ICON[i] || '#6f9488'}"><b class="place">${i + 1}</b>${palPic(r.wear)}<span><b>${r.name}</b><small>${r.laps.length === rush.NINE ? 'All nine!' : plural(r.laps.length, 'boss').replace('bosss', 'bosses')}</small></span><b class="points">${clockText(r.laps.at(-1))}</b></li>`,
         )
         .join('')}</ol></section>`
     : ''
 }
 <section class="lastone ${seen ? 'seen' : ''}"><h3>${seen ? 'The one after that' : 'And then?'}</h3><ol class="gang three">${rush.LINE.slice(
   rush.NINE,
 )
   .map((row, i) => cell(row, i + rush.NINE))
   .join('')}</ol><p>${
   ends
     ? `You have saved breakfast ${ends === 1 ? 'once' : ends + ' times'}.`
     : seen
       ? `He is still out there, and he is very cross.${rush.open() ? ' You can go straight to him.' : ''}`
       : 'Nobody has seen what comes after the ninth boss. There are footprints, though. Big ones.'
 }</p>${seen && rush.open() ? '<button id="r_last">Face the Beekeeper</button>' : ''}</section>
 </div></div>`,
    1,
  );
  palPics();
  $('b_shut').onclick = () => pages.turn(home);
  $('r_go').onclick = () => rush.start();
  if ($('r_last')) $('r_last').onclick = () => rush.start(true);
}
