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
  $('b_hive').onclick = home;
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
  }
  const extra = dareResult(win, done);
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
  $('b_hive').onclick = home;
  if ($('b_far')) $('b_far').onclick = keepFlying;
  $('b_pic').onclick = (e) => sharepic.show(win, e.currentTarget);
  const { daily, dares: rules } = R;
  $('b_again').onclick = () => (daily ? startDaily() : newRun({ dares: rules }));
  if ($('b_dc')) $('b_dc').onclick = (e) => copyDaily(e.currentTarget);
  $('b_fb').onclick = feedback;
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
    ? `<div class="tags">${k.map((i) => `<span>${ic(UPS[i][0])}${UPS[i][2]}${R.up[i] > 1 ? ' x' + R.up[i] : ''}</span>`).join('')}</div>`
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
function draft() {
  if (!R.offer && !bossDay()) offerRoutes(); // saves from before routes existed
  const cd = price(28),
    cr = price(9),
    cb = price(16),
    ct = price(12),
    x = R.extra || 0;
  panel(
    `${dots(R.day - 1)}<div class="row sp"><div><h2>${R.picked ? 'Spend your pollen, then choose where to fly' : R.free > 1 ? 'Choose 2 free upgrades' : 'Choose a free upgrade'}</h2><p>${note}</p></div><div class="jel" aria-label="${fmt(R.stash)} pollen in your stash">${ic('jarI')}${fmt(R.stash)} pollen</div></div>${speech(R.queen, eveningLine())}
 <div class="cards">${
   R.cards
     .map((k, i) => {
       if (!k) return '';
       const c = UPS[k];
       return `<button class="card" id="c${i}" style="--f:${F[c[1]]}" ${R.picked && R.stash < cd ? 'disabled' : ''}><span class="art">${ic(c[0])}</span><b>${c[2]}</b><span>${typeof c[3] === 'function' ? c[3]() : c[3]}</span><em>${BUILDS[c[1]][0]} build, ${R.picked ? fmt(cd) + ' pollen' : 'free'}</em></button>`;
     })
     .join('') || '<p>You took every card.</p>'
 }</div>
 <div class="row"><button id="b_be" ${R.stash < cb ? 'disabled' : ''}>+3 bees, ${fmt(cb)}</button><button id="b_ti" ${R.stash < ct || x >= 3 ? 'disabled' : ''}>+5 seconds tomorrow, ${fmt(ct)}</button><button id="b_re" ${R.stash < cr ? 'disabled' : ''}>New cards, ${fmt(cr)}</button><span>${R.bees} bees${x ? `, +${x * 5} seconds` : ''}</span></div>
 ${builds()}${tags()}${R.dares.length ? `<div class="tags dare">${R.dares.map(dareTag).join('')}</div>` : ''}<div class="next"><p><b>${R.picked ? '' : 'Pick your upgrade first. '}${R.offer ? `Day ${R.day}: where next?` : R.day === DAYS ? 'Final day: Vespera, the Hornet Queen' : { queen: 'Next: Vespera is back', rime: 'Next: Rime, the Frost Moth', weaver: 'Next: the Weaver, a giant spider', hornet: 'Next: a giant hornet' }[bossKind()]}</b></p>${R.offer ? `<div class="routes">${R.offer.map(routeCard).join('')}</div>` : `<button class="go" id="b_go" ${R.picked ? '' : 'disabled'}>Start day ${R.day}</button>`}</div>`,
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
        if (k === 'brood') R.bees += broodSize();
        if (k === 'mighty') R.bees = Math.ceil(R.bees / 2);
        R.up[k] = u(k) + 1;
        if (built(UPS[k][1])) earn('builder');
        R.cards[i] = null;
        sfx.pick();
        keep('draft');
        draft();
      };
  });
  buy('b_re', cr, deal);
  buy('b_be', cb, () => (R.bees += 3));
  buy('b_ti', ct, () => (R.extra = x + 1));
  if ($('b_go')) $('b_go').onclick = () => flyTo();
  R.offer?.forEach((_, i) => ($('r' + i).onclick = () => flyTo(i)));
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
  const run = M.run,
    m = META[sel],
    l = mu(sel),
    c = m[3] * (l + 1),
    mx = l >= m[4];
  panel(`<div class="hero"><h1 class="logo">${logo}${ic('bee')}</h1><p>${M.runs ? `Best run: ${M.best} of ${DAYS} days. Wins: ${M.wins}.${M.far ? ` Furthest flight: ${M.far} days.` : ''}` : ''}${M.winter ? ` Next up: Winter ${M.winter}.` : ''}</p>
 <p id="tapm" style="font-size:14px" ${ac && ac.state === 'running' ? 'hidden' : ''}>Tap anywhere for music</p>
 ${greeting()}
 <div class="row">${run ? `<button class="go" id="b_c">Continue day ${run.day}</button><button id="b_n">New run</button>` : '<button class="go" id="b_n">Start a run</button>'}<button id="b_shop">${ic('comb')}Shop${readyCount() ? `<i class="dot">${readyCount()}<span class="sr"> crates to open</span></i>` : ''}</button><button id="b_ch">Challenges</button><button id="b_set">Settings</button>${giftWaiting() ? `<button class="gift" id="b_gift"><img src="${giftPic()}" alt="" width="44" height="44"><span>Open your present</span></button>` : ''}</div></div>
 <div class="deck"><div><p class="wide">Steer with the mouse, a finger, the arrow keys or a controller. Hover over flowers to gather pollen, and hit the target before sunset. Click, press Space or tap Dash to charge through wasps. Once you hit the target, press H or tap Fly home to end the day early.</p>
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
 <div class="det"><div><b>${m[1]}</b><span class="pip" role="img" aria-label="Level ${l} of ${m[4]}">${[...Array(m[4])].map((_, i) => `<i class="${i < l ? 'y' : ''}"></i>`).join('')}</span><p>${m[2]}</p></div><button id="b_u" ${mx || M.jelly < c ? 'disabled' : ''}>${mx ? 'Maxed' : 'Grow, ' + c + ' jelly'}</button></div><p style="font-size:14px">Every run earns royal jelly, even when you lose. Upgrades here last forever.</p></section>${bugBook()}${dares()}${badges()}<div class="wide row sp"><p>Played a few runs? Your feedback helps improve the game.</p><button id="b_fb">Give feedback</button></div></div></div>`);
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
  $('b_shop').onclick = openShop;
  if ($('b_gift')) $('b_gift').onclick = openGift;
  $('b_set').onclick = openSettings;
  $('b_fb').onclick = feedback;
  daresOn();
  bugBookOn();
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
    home();
  };
}
// Volume sliders and the screen shake switch, shown in Settings and while paused
const settings = () => `<div class="set">
 <label>Music<input type="range" id="s_m" min="0" max="100" value="${M.music === false ? 0 : Math.round(M.vm * 100)}"></label>
 <label>Sounds<input type="range" id="s_s" min="0" max="100" value="${M.mute ? 0 : Math.round(M.vs * 100)}"></label>
 <label class="chk"><input type="checkbox" id="s_k" ${M.shake === false ? '' : 'checked'}>Screen shake</label></div>`;
function settingsOn() {
  $('s_m').oninput = (e) => {
    M.vm = e.target.value / 100;
    M.music = M.vm > 0;
    levels();
  };
  $('s_s').oninput = (e) => {
    M.vs = e.target.value / 100;
    M.mute = !M.vs;
    levels();
  };
  $('s_s').onchange = () => {
    save();
    sfx.gather('std');
  };
  $('s_m').onchange = save;
  $('s_k').onchange = (e) => {
    M.shake = e.target.checked;
    save();
  };
}
function openSettings() {
  mode = 'form';
  panel(
    `<h2>Settings</h2>${settings()}<div class="row"><button class="go" id="s_ok">Done</button><button id="s_tut">Replay tutorial</button></div>`,
    1,
  );
  settingsOn();
  $('s_ok').onclick = home;
  $('s_tut').onclick = tutorial.replay;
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
  if (!d) $('home').hidden = $('hint').hidden = true;
}
function pause() {
  if (mode !== 'day') return;
  mode = 'pause';
  panel(
    `<h2>Paused</h2>${dots(R.day - 1)}${R.dares.length ? `<div class="tags dare">${R.dares.map(dareTag).join('')}</div>` : ''}<p>Day ${R.day}, ${R.bees} bees. If you quit, this day starts again with 2 fewer bees.</p>${tags()}<div class="row"><button class="go" id="b_p">Keep flying</button><button id="b_q">Quit to hive</button></div>${settings()}`,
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
  $('b_q').onclick = () => {
    home();
    levels();
  };
}
$('pause').onclick = pause;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
$('home').onclick = () => {
  if (mode === 'day' && !G.boss && G.got >= G.quota) endDay(true);
};
function hud() {
  if (!G) return;
  hint();
  const b = G.boss,
    p = 1 - Math.max(0, G.t) / G.T;
  $('hbees').textContent = R.bees;
  $('hgoal').textContent = b ? fmt(G.got) : `${fmt(G.got)}/${fmt(G.quota)}`;
  $('fill').setAttribute('y', 36 - 25 * Math.min(1, b ? 1 : G.got / G.quota));
  $('sunpos').style.left = `calc(22px + (100% - 44px)*${p.toFixed(4)})`;
  $('boss').hidden = !b;
  if (b) {
    $('bname').textContent = bossName(b);
    $('bbar').style.width = Math.max(0, (b.hp / b.max) * 100) + '%';
  }
  $('home').hidden = !(mode === 'day' && !b && G.got >= G.quota);
  $('dash').style.setProperty('--p', 1 - G.cd / G.s.cd);
  $('dash').classList.toggle('two', !!G.ex);
}
