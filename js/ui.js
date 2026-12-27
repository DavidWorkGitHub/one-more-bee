// Menus, upgrade cards and the in-game display.

// The end of a flight past day 10. The win itself was already paid and logged
function farOver(why) {
  const done = R.day - 1,
    best = done > (M.far || 0),
    j = Math.max(
      1,
      Math.round(
        ((done - DAYS) * 3 + (R.bosses - R.before) * 5) * (1 + 0.25 * R.winter + DARE_PAY * R.dares.length),
      ),
    );
  M.jelly += j;
  M.far = Math.max(M.far || 0, done);
  if (done >= 15) earn('far');
  M.run = null;
  save();
  mode = 'over';
  checkQuests();
  sfx.over();
  panel(
    `<h1>${best ? 'Your furthest flight!' : 'What a flight!'}</h1><p>${why}. You cleared ${done} days.${best ? '' : ` Your best is ${M.far}.`}</p>${speech(R.queen, CAST[R.queen].lose)}
 <div class="nums"><div><div class="big">+${j}</div>royal jelly</div><div><div class="big">${fmt(R.total + (G ? G.got : 0))}</div>pollen</div><div><div class="big">${R.kills}</div>enemies beaten</div>${R.combs ? `<div><div class="big">+${fmt(R.combs)}</div>${R.combs === 1 ? 'honeycomb' : 'honeycombs'}</div>` : ''}</div>${lootLine()}${tags()}
 <div class="row"><button class="go" id="b_hive">Back to the hive</button><button id="b_pic">Share picture</button></div>`,
    1,
  );
  $('b_hive').onclick = () => pages.turn(home);
  $('b_pic').onclick = (e) => sharepic.show(false, e.currentTarget);
}
function over(win, why) {
  if (R.endless) return farOver(why);
  const done = win ? DAYS : R.day - 1,
    j = Math.max(
      1,
      Math.round(
        (done * 2 + R.bosses * 5 + (win ? 10 : 0)) * (1 + 0.25 * R.winter + DARE_PAY * R.dares.length),
      ),
    );
  M.jelly += j;
  M.best = Math.max(M.best, done);
  let ex = '';
  if (win) {
    M.wins++;
    if (!R.daily && R.winter === M.winter) {
      M.winter++;
      ex = `Winter ${M.winter} unlocked: higher targets, tougher wasps and 25% more jelly.`;
    }
    if (M.wins === rush.WINS) ex += ' Boss Rush is open! Nine bosses, one after another.';
    else if (!rush.open()) ex += ` That is ${M.wins} of the ${rush.WINS} wins that open Boss Rush.`;
  }
  if (!win && R.day === 1) earn('oops');
  const extra = (win ? winTime() : '') + dareResult(win, done);
  logRun(win, why);
  M.run = null;
  save();
  mode = 'over';
  checkQuests();
  if (!win) sfx.over();
  panel(
    `<h1>${win ? 'The hive survives!' : 'Run over'}</h1><p>${win ? 'You beat Vespera, the Hornet Queen.' : why + ' on day ' + R.day + '.'} ${ex}</p>${speech(R.queen, CAST[R.queen][win ? 'win' : 'lose'])}${extra}${dots(done, win)}
 <div class="nums"><div><div class="big">+${j}</div>royal jelly</div><div><div class="big">${fmt(R.total + (!win && G ? G.got : 0))}</div>pollen</div><div><div class="big">${R.kills}</div>enemies beaten</div>${R.combs ? `<div><div class="big">+${fmt(R.combs)}</div>${R.combs === 1 ? 'honeycomb' : 'honeycombs'}</div>` : ''}</div>${lootLine()}${tags()}
${win && !R.daily ? '<p>A cold wind is blowing from the north. Keep flying, and see where it comes from.</p>' : ''}
 <div class="row">${win && !R.daily ? '<button class="go" id="b_far">Keep flying</button><button id="b_hive">Back to the hive</button>' : '<button class="go" id="b_hive">Back to the hive</button>'}<button id="b_pic">Share picture</button><button id="b_again">Run again</button>${R.daily ? '<button id="b_dc">Copy my score</button>' : ''}<button id="b_fb">Give feedback</button></div>`,
    1,
  );
  $('b_hive').onclick = () => pages.turn(home);
  if ($('b_far')) $('b_far').onclick = keepFlying;
  $('b_pic').onclick = (e) => sharepic.show(win, e.currentTarget);
  const { daily, dares: rules } = R;
  $('b_again').onclick = () => (daily ? startDaily() : newRun({ dares: rules }));
  if ($('b_dc')) $('b_dc').onclick = (e) => copyDaily(e.currentTarget);
  $('b_fb').onclick = () => pages.turn(feedback);
}
const dots = (done, end) =>
  done >= DAYS && !end
    ? `<p class="jel">Day ${done + 1}, past the edge of the meadow</p>`
    : `<div class="days" role="img" aria-label="${done} of ${DAYS} days cleared">${[...Array(DAYS)].map((_, i) => `<i class="${i < done ? 'y' : i === done && !end ? 'n' : ''} ${i === 4 || i === 9 ? 'b' : ''}"></i>`).join('')}</div>`;
const lootLine = () =>
  R.loot?.length ? `<p><b>Found on this run:</b> ${R.loot.join(', ')}. Open them in the shop.</p>` : '';
const tags = () => {
  const k = Object.keys(R.up).filter((i) => UPS[i]);
  return k.length
    ? `<div class="tags">${fusedNow()
        .map((i) => `<span class="gem">${ic(SUPERS[i][0])}${SUPERS[i][2]}</span>`)
        .join(
          '',
        )}${k.map((i) => `<span>${ic(UPS[i][0])}${UPS[i][2]}${R.up[i] > 1 ? ' x' + R.up[i] : ''}</span>`).join('')}</div>`
    : '';
};
function retry() {
  panel(`<h2>One more chance</h2><p>${note}</p><button class="go" id="b_r">Start day ${R.day}</button>`, 1);
  $('b_r').onclick = startDay;
}

// Progress towards each build bonus
const builds = () =>
  `<div class="builds">${Object.entries(BUILDS)
    .map(([k, b]) => {
      const n = Math.min(BUILD_AT, picks(k));
      return `<div class="${built(k) ? 'on' : ''}" style="--f:${F[k]}"><b>${b[0]} ${built(k) ? 'complete' : n + ' of ' + BUILD_AT}</b><span class="meter"><i style="width:${(n / BUILD_AT) * 100}%"></i></span><span>${b[1]}</span></div>`;
    })
    .join('')}</div>`;

// ==== Between days ====
const cardFace = (k) => {
  ICONS.need(UPS[k][0]);
  return `<span class="art">${ic(UPS[k][0])}${UPS[k][4] === 'common' ? '' : `<i class="tier">${tierOf(k).name}</i>`}${M.cards[k] ? '' : '<i class="fresh">New</i>'}</span><b>${UPS[k][2]}</b><span>${cardText(k)}</span>`;
};
// "Combo!" on a card that would join with one the player has
const joinTag = (k) => {
  const s = wouldFuse(k);
  if (!s) return '';
  const other = SUPERS[s][1].find((c) => c !== k);
  return `<strong class="joint">${ic(UPS[other][0])}${M.supers[s] ? `Makes ${SUPERS[s][2]}` : `Combo with ${UPS[other][2]}!`}</strong>`;
};
function draft() {
  // gets tomorrow's map ready while the player is choosing
  setTimeout(() => mode === 'draft' && map(), 400);
  acting.ahead();
  if (!R.offer && !bossDay()) offerRoutes(); // saves from before routes existed
  const cd = price(28),
    cr = price(9),
    cb = price(16),
    ct = price(12),
    x = R.extra || 0;
  panel(
    `${dots(R.day - 1)}<div class="row sp"><div><h2>${R.picked ? 'Spend your pollen, then choose where to fly' : R.free > 1 ? `Choose ${R.free} free upgrades` : 'Choose a free upgrade'}</h2><p>${note}</p></div><div class="jel" aria-label="${fmt(R.stash)} pollen in your stash">${ic('jarI')}${fmt(R.stash)} pollen</div></div>${speech(R.queen, eveningLine())}
 <div class="cards">${
   R.cards
     .map((k, i) =>
       k
         ? `<button class="card ${UPS[k][4]} ${wouldFuse(k) ? 'joins' : ''}" id="c${i}" style="--f:${F[UPS[k][1]]};--t:${tierOf(k).col}" ${R.picked && R.stash < cd ? 'disabled' : ''}>${cardFace(k)}<em>${BUILDS[UPS[k][1]][0]} build, ${R.picked ? fmt(cd) + ' pollen' : 'free'}${u(k) ? `. You have ${u(k)}` : ''}</em>${joinTag(k)}</button>`
         : '',
     )
     .join('') || '<p>You took every card.</p>'
 }</div>
 <div class="row"><button id="b_be" ${R.stash < cb ? 'disabled' : ''}>+${3 + 3 * u('lunch')} bees, ${fmt(cb)}</button><button id="b_ti" ${R.stash < ct || x >= 3 ? 'disabled' : ''}>+5 seconds tomorrow, ${fmt(ct)}</button><button id="b_re" ${R.stash < cr ? 'disabled' : ''}>New cards, ${fmt(cr)}</button><span>${R.bees} bees${eachWorth()}${x ? `, +${x * 5} seconds` : ''}</span></div>
 ${builds()}${tags()}${R.dares.length ? `<div class="tags dare">${R.dares.map(dareTag).join('')}</div>` : ''}<div class="next"><p><b>${R.picked ? '' : 'Pick your upgrade first. '}${R.offer ? `Day ${R.day}: where next?` : R.day === DAYS ? 'Final day: Vespera, the Hornet Queen' : `Next: ${bossKind() === 'queen' ? 'Vespera is back' : BOSSES[bossKind()].next}`}</b>${R.offer ? `<span class="foes">${foeLine()}</span>` : ''}</p>${R.offer ? `<div class="routes">${R.offer.map(routeCard).join('')}</div>` : `<button class="go" id="b_go" ${R.picked ? '' : 'disabled'}>Start day ${R.day}</button>`}</div>`,
    1,
  );
  const buy = (id, c, f) =>
    ($(id).onclick = () => {
      if (R.stash < c) return;
      R.stash -= c;
      R.buys++;
      f();
      sfx.buy();
      keep('draft');
      draft();
    });
  R.cards.forEach((k, i) => {
    if (k)
      $('c' + i).onclick = () => {
        if (R.picked) {
          if (R.stash < cd) return;
          R.stash -= cd;
          R.buys++;
        } else {
          R.free = (R.free || 1) - 1;
          R.picked = R.free <= 0;
        }
        R.cards[i] = null;
        takeCard(k);
        if (k === 'dip') note = `The lucky dip gave you ${R.dip.join(' and ')}!`;
        const made = newSupers();
        keep('draft');
        if (made.length) return showSupers(made, draft);
        sfx.pick();
        draft();
      };
  });
  buy('b_re', cr, deal);
  buy('b_be', cb, () => (R.bees += moreBees(3 + 3 * u('lunch'))));
  buy('b_ti', ct, () => (R.extra = x + 1));
  if ($('b_go')) $('b_go').onclick = () => flyTo();
  R.offer?.forEach((_, i) => ($('r' + i).onclick = () => flyTo(i)));
}

// How tough tomorrow's enemies are, next to what the swarm can do. It changes as soon as an upgrade is picked
function foeLine() {
  const s = stats(),
    hp = foeHp('wasp', s),
    hit = sting(s),
    n = Math.ceil(hp / hit - 0.001);
  return `${ic('wasp')} A wasp takes <b>${R.queen === 'lazy' ? (n === 1 ? 'one good sting' : n + ' good stings') : n === 1 ? 'one dash' : n + ' dashes'}</b> (${fmt(Math.ceil(hp))} health)`;
}

// ==== Hive (home) ====
let sel = 'start';
const logo = letters.title();
function home() {
  const fresh = mode !== 'home' || !back || $('ov').hidden;
  mode = 'home';
  R = null;
  G = null;
  if (fresh) paint();
  if (onlineFirst()) return;
  neighbour.wake();
  const run = M.run,
    m = META[sel],
    l = mu(sel),
    c = m[3] * (l + 1),
    mx = l >= m[4];
  panel(`${neighbour.knock()}<div class="hero"><h1 class="logo">${logo}${ic('bee')}</h1><p>${M.runs ? `Best run: ${M.best} of ${DAYS} days. Wins: ${M.wins}.${M.far ? ` Furthest flight: ${M.far} days.` : ''}` : ''}${M.winter ? ` Next up: Winter ${M.winter}.` : ''}</p>
 <p id="tapm" style="font-size:14px" ${ac && ac.state === 'running' ? 'hidden' : ''}>Tap anywhere for music</p>
 ${greeting()}
 <div class="row">${run ? `<button class="go" id="b_c">Continue day ${run.day}</button><button id="b_n">New run</button>` : '<button class="go" id="b_n">Start a run</button>'}<button id="b_shop">${ic('comb')}Shop${readyCount() ? `<i class="dot">${readyCount()}<span class="sr"> crates to open</span></i>` : ''}</button><button id="b_ach">${ic('stars')}Achievements${waiting().length ? `<i class="dot">${waiting().length}<span class="sr"> to collect</span></i>` : ''}</button>${friends.ready() ? `<button id="b_pals">${palsLabel()}</button>` : ''}<button id="b_rush">${ic('queen')}Boss Rush${rush.open() ? (M.rush.laps.length || M.rush.ends ? '' : '<i class="dot">!<span class="sr"> new</span></i>') : `<small class="sofar">${M.wins}/${rush.WINS}<span class="sr"> runs won</span></small>`}</button>${neighbour.button()}<button id="b_ch">Challenges</button><button id="b_set">Settings</button>${friends.invite ? '<button class="gift" id="b_invite"><span>Add your friend</span></button>' : ''}${giftWaiting() ? `<button class="gift" id="b_gift"><img src="${giftPic()}" alt="" width="44" height="44"><span>Open your present</span></button>` : ''}</div></div>
 <div class="deck"><div><p class="wide">Steer with the mouse, the arrow keys, a controller or the joystick on touch screens. Hover over flowers to gather pollen, and hit the target before sunset. Click, press Space or tap Dash to charge through wasps. Once you hit the target, press H or tap Fly home to end the day early.</p>
 <section><h2>Your queen</h2>${Object.entries(QUEENS)
   .map(([k, q]) => {
     const own = M.queens.includes(k);
     return `<button class="q ${M.queen === k ? 'on' : ''}" style="--f:${q[4]}" id="q_${k}" ${!own && M.jelly < q[3] ? 'disabled' : ''} aria-pressed="${M.queen === k}">${ic(q[0])}<b>${q[1]}</b><span>${q[2]}</span><em>${M.queen === k ? 'Chosen' : own ? 'Choose' : q[3] + ' jelly'}</em></button>`;
   })
   .join('')}</section>
 <section><div class="row sp"><h2>Royal upgrades</h2><span class="jel">${ic('hive')}${M.jelly} jelly</span></div>
 <div class="comb">${Object.entries(META)
   .map(
     ([k, v]) =>
       `<button id="m_${k}" class="${k === sel ? 'sel' : mu(k) ? 'own' : ''}" aria-pressed="${k === sel}">${ic(v[0])}${v[1]}</button>`,
   )
   .join('')}</div>
 <div class="det"><div><b>${m[1]}</b><span class="pip" role="img" aria-label="Level ${l} of ${m[4]}">${[...Array(m[4])].map((_, i) => `<i class="${i < l ? 'y' : ''}"></i>`).join('')}</span><p>${m[2]}</p></div><button id="b_u" ${mx || M.jelly < c ? 'disabled' : ''}>${mx ? 'Maxed' : 'Grow, ' + c + ' jelly'}</button></div><p style="font-size:14px">Every run earns royal jelly, even when you lose. Upgrades here last forever.</p></section>${cardShelf()}${bugBook()}${dares()}<div class="wide row sp"><p>Played a few runs? Your feedback helps improve the game.</p><button id="b_fb">Give feedback</button></div></div></div>`);
  $('b_n').onclick = (e) => begin(e.currentTarget, newRun);
  if (run)
    $('b_c').onclick = () => {
      R = { dares: [], ...clone(run) };
      if (R.phase === 'draft') {
        mode = 'draft';
        note = 'Welcome back.';
        paint();
        draft();
      } else {
        // starting a day over is not free, or quitting would undo every mistake
        R.bees = Math.max(3, R.bees - 2);
        startDay();
      }
    };
  $('b_shop').onclick = () => pages.turn(openShop);
  neighbour.on();
  $('b_ach').onclick = () => pages.turn(openMedals);
  if ($('b_pals')) $('b_pals').onclick = () => pages.turn(openFriends);
  if ($('b_invite')) $('b_invite').onclick = () => pages.turn(openFriends);
  if ($('b_gift')) $('b_gift').onclick = openGift;
  $('b_set').onclick = () => pages.turn(openSettings);
  $('b_rush').onclick = () => pages.turn(openRush);
  $('b_fb').onclick = () => pages.turn(feedback);
  daresOn();
  bugBookOn();
  $('b_cards').onclick = () => pages.turn(openCards);
  friends.soon();
  for (const k in QUEENS)
    $('q_' + k).onclick = () => {
      if (!M.queens.includes(k)) {
        M.jelly -= QUEENS[k][3];
        M.queens.push(k);
        if (M.queens.length === Object.keys(QUEENS).length) earn('court');
      }
      M.queen = k;
      save();
      home();
    };
  for (const k in META)
    $('m_' + k).onclick = () => {
      sel = k;
      home();
    };
  $('b_u').onclick = () => {
    M.jelly -= c;
    M.up[sel] = l + 1;
    sfx.pick();
    save();
    checkEarned();
    home();
  };
}
// Asks for a second tap before a new run replaces a saved one
function begin(btn, go) {
  if (M.run && M.run.day > 1 && !btn.dataset.sure) {
    btn.dataset.sure = 1;
    btn.textContent = `Tap again to drop your day ${M.run.day} run`;
    return;
  }
  note = '';
  go();
}
let shown = '';
function panel(h, dim) {
  const o = $('ov'),
    t = o.scrollTop,
    id = document.activeElement?.id;
  o.hidden = !h;
  o.className = dim ? 'dim' : '';
  o.innerHTML = h ? (dim ? `<div class="pan">${h}</div>` : h) : '';
  o.scrollTop = shown === mode ? t : 0;
  // a click meant for the field must not land on a card that has just appeared
  if (h && shown === 'day' && mode !== 'pause') {
    o.style.pointerEvents = 'none';
    setTimeout(() => (o.style.pointerEvents = ''), 450);
  }
  shown = mode;
  if (id && o.contains($(id))) $(id).focus({ preventScroll: true });
  const d = mode === 'day';
  $('hud').hidden = !d;
  $('dash').hidden = !d;
  if (d) $('dash').querySelector('b').textContent = R.queen === 'lazy' ? 'Whistle' : 'Dash';
  if (!d) $('home').hidden = $('hint').hidden = true;
}
function pause() {
  if (mode !== 'day' || cutscene.on || G.boss?.gone !== undefined) return;
  mode = 'pause';
  holdClock();
  panel(
    `<h2>Paused</h2>${R.rush ? '' : dots(R.day - 1)}${R.dares.length ? `<div class="tags dare">${R.dares.map(dareTag).join('')}</div>` : ''}<p>${R.rush ? `${R.bees} bees. If you quit, this rush is over.` : `Day ${R.day}, ${R.bees} bees. If you quit, this day starts again with 2 fewer bees.`}</p>${tags()}<div class="row"><button class="go" id="b_p">Keep flying</button><button id="b_q">Quit to hive</button></div>${settings()}`,
    1,
  );
  levels();
  settingsOn();
  $('b_p').onclick = () => {
    mode = 'day';
    levels();
    last = performance.now();
    panel('');
  };
  $('b_q').onclick = () =>
    pages.turn(() => {
      home();
      levels();
    });
}
$('pause').onclick = pause;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
$('home').onclick = () => {
  if (mode === 'day' && !G.boss && G.got >= G.quota) endDay(true);
};
// Only touches the page when something has changed, because every change makes the browser do its layout again
const shownHud = {};
function hud() {
  if (!G) return;
  hint();
  const b = G.boss,
    change = (k, v, how) => shownHud[k] !== v && how((shownHud[k] = v)),
    text = (id) => (v) => ($(id).textContent = v),
    hide = (id, v) => $(id).hidden !== v && ($(id).hidden = v);
  change('bees', R.bees, text('hbees'));
  change('goal', b ? fmt(G.got) : `${fmt(G.got)}/${fmt(G.quota)}`, text('hgoal'));
  change('jar', (36 - 25 * Math.min(1, b ? 1 : G.got / G.quota)).toFixed(1), (v) =>
    $('fill').setAttribute('y', v),
  );
  change(
    'sun',
    ((1 - Math.max(0, G.t) / G.T) * 100).toFixed(1),
    (v) => ($('sunpos').style.transform = `translateX(${v}%)`),
  );
  hide('boss', !b);
  if (b) {
    change('name', bossName(b), text('bname'));
    change(
      'health',
      Math.max(0, b.hp / b.max).toFixed(3),
      (v) => ($('bbar').style.transform = $('blag').style.transform = `scaleX(${v})`),
    );
    change('stage', b.ward ? 'ward' : 's' + (b.rage || 0), (v) => ($('boss').className = v));
  }
  clockHud(change);
  hide('sky', !!R.rush);
  hide('jar', !!R.rush);
  hide('nine', !R.rush);
  if (R.rush) rush.bars(change);
  hide('home', !(mode === 'day' && !b && G.got >= G.quota));
  change('dash', (1 - Math.max(0, G.cd) / G.s.cd).toFixed(2), (v) => $('dash').style.setProperty('--p', v));
  change('ready', G.cd <= 0, (v) => $('dash').classList.toggle('ready', v));
  change('extra', !!G.ex, (v) => $('dash').classList.toggle('two', v));
}
