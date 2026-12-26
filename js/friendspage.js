// The friends page: joining, adding somebody, today's scores, and everybody's bee.

const TROUBLE = {
  off: "Can't reach your friends right now. Check your internet, or try again later.",
  none: 'Nobody has that code. Check it and try again.',
  self: "That's your own code. Give it to a friend!",
  already: 'You two are friends already.',
  asked: 'You have asked them already. Now they need to say yes.',
  no: "You can't ask this player. They can still add you with your code.",
  full: 'You have 30 friends, and there is no room for more.',
  theirs: 'They have no room for more friends.',
  slow: 'That was a lot of codes for one day. Try again tomorrow.',
  packed: 'There is no room for new players right now. Try again later.',
  busy: 'That went wrong. Try again.',
};
const DAY_ICON = ['#ffc021', '#cfe0e6', '#d98a4e']; // gold, silver, bronze

// A bee in its outfit. The picture arrives a moment later, so the page never waits for it. It goes to the front of the
// list, or right after opening the game it would be behind every boss
const palPic = (wear) =>
  `<span class="hexa"><img alt="" data-wear="${encodeURIComponent(JSON.stringify(wear))}"></span>`;
function palPics() {
  for (const img of $('ov').querySelectorAll('img[data-wear]'))
    bakery.want(true, 'pal', decodeURIComponent(img.dataset.wear)).then((url) => (img.src = url));
  if (bakery.left) bakery.finish();
}
const palsLabel = () => {
  const n = friends.news();
  return `${ic('pals')}Friends${n ? `<i class="dot">${n}<span class="sr"> new</span></i>` : ''}`;
};
// Called when something new has arrived
function friendNews() {
  if (mode === 'home' && $('b_pals')) $('b_pals').innerHTML = palsLabel();
}

function openFriends() {
  mode = 'form';
  told = '';
  pot = M.combs;
  if (!friends.circle) {
    if (!online.link()) return joinPage();
    panel(`<h2>Friends</h2><p role="status">Looking for your friends...</p>${backRow}`, 1);
    $('b_shut').onclick = () => pages.turn(home);
  } else palsPage();
  const waited = $('ov').firstChild;
  friends.refresh().then(() => {
    // only if the player is still here, and hasn't started typing
    if (!waited.isConnected || (friends.circle && $('f_in')?.value)) return;
    if (friends.circle) {
      palsPage();
      if (friends.invite) $('f_in').scrollIntoView({ block: 'center' });
    } else if (friends.trouble) lostPage();
    else joinPage();
  });
}
const backRow = '<div class="row"><button id="b_shut">Back<small> to the hive</small></button></div>';
function lostPage() {
  panel(
    `<h2>Friends</h2><p>${TROUBLE.off}</p><div class="row"><button class="go" id="f_retry">Try again</button><button id="b_shut">Back to the hive</button></div>`,
    1,
  );
  $('b_shut').onclick = () => pages.turn(home);
  $('f_retry').onclick = openFriends;
}

// ==== Joining ====
let offer = friends.anyName(); // the name on show, as a number
const nameBox = (n) => `<p class="beename" id="f_name" role="status">${friends.nameOf(n)}</p>`;
const roll = () => {
  offer = friends.anyName();
  $('f_name').textContent = friends.nameOf(offer);
  sfx.pick();
};
function joinPage() {
  panel(
    `<h2>Friends</h2><div class="palsjoin">${palPic(M.wear)}<div><p>See how your friends dress their bees, race them for the fastest time in the daily challenge, and send each other honeycombs.</p><p>Everybody gets a made-up bee name, and there is no chat. Pick the name your friends will see:</p>${nameBox(offer)}<div class="row"><button class="go" id="f_join">Join as this bee</button><button id="f_roll">Another name</button></div><p id="f_said" role="status"></p></div></div>${online.link() ? '' : '<p class="tip">This also saves your bees online. Your save code will be in Settings. Never give that one to anybody: friends only need your friend code.</p>'}${friends.invite ? '<p class="tip">The code from your friend is ready for when you have joined.</p>' : ''}${backRow}`,
    1,
  );
  palPics();
  $('f_roll').onclick = roll;
  $('b_shut').onclick = () => pages.turn(home);
  $('f_join').onclick = async (e) => {
    const b = e.currentTarget;
    b.disabled = $('f_roll').disabled = true;
    $('f_said').textContent = 'One moment...';
    const { ok, why } = await friends.join(offer);
    if (!b.isConnected) return;
    if (ok) {
      sfx.prize?.(2);
      return palsPage();
    }
    b.disabled = $('f_roll').disabled = false;
    $('f_said').textContent = TROUBLE[why === 'full' ? 'packed' : why] || TROUBLE.off;
  };
}

// ==== The page itself ====
let byTime = true; // which of the two boards is showing
const boardRow = (r, i) =>
  `<li class="${r.me ? 'me' : ''}" style="--m:${DAY_ICON[i] || '#6f9488'}"><b class="place">${i + 1}</b>${palPic(r.wear)}<span><b>${r.name}</b><small>${byTime ? (r.laps.length === DAYS ? 'All ten days!' : r.laps.length ? plural(r.laps.length, 'day') + ' cleared' : 'No day cleared yet') : plural(r.days, 'day')}</small></span><b class="points">${byTime ? (r.laps.length ? clockText(r.laps.at(-1)) : '&ndash;') : fmt(r.points)}</b></li>`;
function boardBox(c) {
  const list = byTime ? friends.times() : friends.board(),
    left = c.friends.filter((f) => f.day?.date !== today()).length,
    played = list.some((r) => r.me),
    { queen, dares: rules } = dailyRules(today());
  return `<section><h3>Today's challenge</h3><p class="tip">The same for everybody: ${CAST[queen].name}, with ${rules
    .map((k) => DARES[k][1].toLowerCase())
    .join(', ')
    .replace(/, ([^,]*)$/, ' and $1')}.</p>
 ${list.length ? `<div class="tabs small" role="tablist"><button role="tab" id="f_time" aria-selected="${byTime}">Fastest</button><button role="tab" id="f_pts" aria-selected="${!byTime}">Most points</button></div><ol class="board">${list.map(boardRow).join('')}</ol>${byTime ? '<p class="tip">Whoever gets furthest wins. If it is a tie, the fastest does.</p>' : ''}` : '<p>Nobody has played yet. Be the first!</p>'}
 <div class="row"><button class="${played ? '' : 'go'}" id="f_day">${played ? 'Try again' : 'Play today'}</button>${left && list.length ? `<span class="tip">${plural(left, 'friend')} still to play</span>` : ''}</div></section>`;
}
const palCard = (f) => {
  const n = friends.waitingFrom(f) * friends.PRESENT;
  return `<li class="pal" id="p_${f.key}">${palPic(f.wear)}<div><b>${f.name}</b><p>${f.far > DAYS ? `Flew for ${f.far} days` : f.best ? `Best run: ${f.best} of ${DAYS} days` : 'Has only just started'}</p><small>${[f.feats && plural(f.feats, 'achievement'), f.wins && plural(f.wins, 'win'), f.quick && `fastest win ${clockText(f.quick)}`].filter(Boolean).join(', ')}</small></div>
 <div class="row">${n ? `<button class="go" id="g_${f.key}" aria-label="Collect ${n} honeycombs from ${f.name}">${combPay(n)}</button>` : ''}<button id="s_${f.key}" ${f.gave ? 'disabled' : ''} aria-label="${f.gave ? `Present sent to ${f.name}` : `Send ${f.name} a present`}">${f.gave ? 'Sent today' : 'Send a present'}</button><button class="quiet" id="x_${f.key}" aria-label="Remove ${f.name}">Remove</button></div></li>`;
};
let told = '', // the last thing said next to the code box
  pot = 0; // the number in the corner. It runs behind while honeycombs are still in the air

function palsPage(focus) {
  const c = friends.circle;
  if (!c) return openFriends();
  mode = 'form';
  const togive = c.friends.filter((f) => !f.gave).length,
    typed = $('f_in')?.value ?? (friends.invite ? friends.show(friends.invite) : '');
  panel(
    `<div class="row sp wallhead"><h2>Friends</h2><div class="row"><button id="f_all" class="go" hidden></button><button id="b_shut">Back<small> to the hive</small></button></div><span class="jel" id="a_bank">${ic('comb')}<span></span></span></div>
 <div class="pals ${c.friends.length ? 'some' : ''}"><div class="palme">
  <section class="mecard">${palPic(M.wear)}<div><p class="tip">Your bee name</p>${nameBox(c.number)}<div class="row small" id="f_names"><button id="f_roll">Change name</button></div></div></section>
  <section><h3>Your friend code</h3><p class="plate" id="f_code">${friends
    .show(c.code)
    .split('-')
    .map((w) => `<b>${w}</b>`)
    .join(
      '<i>-</i>',
    )}</p><div class="row small"><button id="f_share">${navigator.share ? 'Share it' : 'Copy an invitation'}</button><button id="f_new">New code</button></div><p id="f_cs" role="status" class="tip">Give this one to your friends, never your save code.</p></section>
  <section><h3><label for="f_in">Add a friend</label></h3><div class="row slot"><input id="f_in" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="400" placeholder="KX7-QP42"><button class="${typed ? 'go' : ''}" id="f_add">Add</button></div><p id="f_said" role="status">${told}</p></section>
 </div><div class="palmain">
 ${c.asks.length ? `<section><h3>${c.asks.length > 1 ? 'They want' : 'Somebody wants'} to be friends</h3><ul class="pallist">${c.asks.map((f) => `<li class="pal asks">${palPic(f.wear)}<div><b>${f.name}</b></div><div class="row"><button class="go" id="y_${f.key}" aria-label="Yes to ${f.name}">Yes</button><button id="n_${f.key}" aria-label="No to ${f.name}">No</button></div></li>`).join('')}</ul></section>` : ''}
 ${
   c.friends.length
     ? `${boardBox(c)}<section><div class="row sp"><h3>Your friends</h3><button id="f_more">Add a friend</button>${togive > 1 ? `<button id="f_give">Send everybody a present</button>` : ''}</div><ul class="pallist">${c.friends.map(palCard).join('')}</ul><p class="tip">A present holds ${friends.PRESENT} honeycombs and costs you nothing. You can send one to each friend every day.</p></section>`
     : c.asks.length
       ? ''
       : `<section><h3>How to add somebody</h3><ol class="steps"><li>Give your friend code to a friend.</li><li>They type it in on this page in their game.</li><li>Say yes when their bee turns up here.</li></ol><p>It works the other way round too, with their code.</p></section>`
 }
 ${c.asked.length ? `<section><h3>Waiting for an answer</h3><ul class="pallist">${c.asked.map((f) => `<li class="pal asked"><div><b>${f.name}</b></div><div class="row"><button class="quiet" id="z_${f.key}" aria-label="Stop asking ${f.name}">Take it back</button></div></li>`).join('')}</ul></section>` : ''}
 </div><p class="palsend"><button class="quiet" id="f_quit">Leave friends</button></p></div>`,
    1,
  );
  $('f_in').value = typed;
  palPics();
  potOn();
  palsOn(c);
  if (focus) ($(focus) || $('b_shut')).focus({ preventScroll: true });
}

// ==== What the buttons do ====
function potOn() {
  $('a_bank').lastChild.innerHTML = combCount(pot).replace(/ .+/, '<small>$&</small>');
  const list = friends.presents(),
    all = $('f_all');
  all.hidden = list.length < 2;
  if (list.length > 1)
    all.innerHTML = `Collect all, ${combPay(list.reduce((n, f) => n + friends.waitingFrom(f) * friends.PRESENT, 0))}`;
}
function openPresents(list, from) {
  const at = from.getBoundingClientRect(),
    n = list.reduce((sum, f) => sum + friends.collect(f), 0);
  if (!n) return;
  sfx.buy();
  rumble(0.4, 60);
  palsPage(from.id === 'f_all' ? 'b_shut' : 's_' + list[0].key);
  combRain(at, n, (worth) => {
    if (!$('f_code')) return;
    pot += worth;
    potOn();
  });
}
// Asks for a second tap before something that can't be undone
function twiceTap(id, sure, act, warn) {
  $(id).onclick = (e) => {
    const b = e.currentTarget;
    if (b.dataset.sure) return act(b);
    b.dataset.sure = 1;
    b.textContent = sure;
    b.removeAttribute('aria-label');
    warn?.();
  };
}
function palsOn(c) {
  const said = $('f_said'),
    box = $('f_in');
  // Runs something that talks to the database, and shows the page again afterwards
  const send = async (b, job, focus, after) => {
    b.disabled = true;
    const r = await job();
    if (!b.isConnected || mode !== 'form') return;
    if (!friends.circle) return openFriends();
    told = r.ok ? '' : TROUBLE[r.why] || TROUBLE.off;
    after?.(r);
    palsPage(focus);
    if (told) $('f_said').scrollIntoView({ block: 'nearest' });
  };
  $('b_shut').onclick = () => pages.turn(home);
  $('f_all').onclick = (e) => openPresents(friends.presents(), e.currentTarget);

  // your name and code
  $('f_roll').onclick = () => {
    $('f_names').innerHTML =
      '<button class="go" id="f_keep">Keep it</button><button id="f_roll">Another name</button><button id="f_undo">Cancel</button>';
    roll();
    $('f_roll').onclick = roll;
    $('f_roll').focus({ preventScroll: true });
    $('f_undo').onclick = () => palsPage('f_roll');
    $('f_keep').onclick = (e) => send(e.currentTarget, () => friends.join(offer), 'f_roll');
  };
  $('f_share').onclick = async () => {
    const text = `Bee my friend in One More Bee! My friend code is ${friends.show(c.code)}. ${friends.link()}`;
    try {
      if (navigator.share) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      $('f_cs').textContent = 'Copied. Paste it to a friend.';
    } catch (e) {
      // closing the share sheet is not a problem worth mentioning
      if (e.name !== 'AbortError') $('f_cs').textContent = 'Give your friend the code above.';
    }
  };
  twiceTap(
    'f_new',
    'Tap again to change',
    (b) => send(b, () => friends.join(c.number, true), 'f_new'),
    () => ($('f_cs').textContent = 'You get a new code, and this one stops working. You keep your friends.'),
  );

  // adding somebody
  const add = () => {
    const code = friends.find(box.value);
    if (!code) {
      said.textContent = online.read(box.value)
        ? "That's a save code. Keep those to yourself! A friend code looks like KX7-QP42."
        : 'A friend code looks like KX7-QP42.';
      return box.focus();
    }
    said.textContent = 'Looking...';
    send(
      $('f_add'),
      () => friends.ask(code),
      'f_in',
      ({ why }) => {
        const { friends: list, asked } = friends.circle;
        if (why === 'off' || why === 'busy') return;
        if (code === friends.invite) friends.used();
        if ($('f_in')) $('f_in').value = why === 'none' ? box.value : '';
        if (why === 'sent') told = `You asked ${asked.at(-1)?.name}. Now they have to say yes.`;
        if (why === 'friends') {
          told = `You and ${list.at(-1)?.name} are friends now!`;
          sfx.prize?.(2);
        } else if (why === 'sent') sfx.pick();
      },
    );
  };
  $('f_add').onclick = add;
  box.onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    add();
  };

  // answers
  for (const f of c.asks) {
    $('y_' + f.key).onclick = (e) =>
      send(
        e.currentTarget,
        () => friends.answer(f.key, true),
        's_' + f.key,
        ({ ok }) => ok && sfx.prize?.(2),
      );
    $('n_' + f.key).onclick = (e) => send(e.currentTarget, () => friends.answer(f.key, false));
  }
  for (const f of c.asked)
    $('z_' + f.key).onclick = (e) => send(e.currentTarget, () => friends.answer(f.key, false));

  // friends
  if ($('f_day')) $('f_day').onclick = (e) => begin(e.currentTarget, startDaily);
  for (const [id, on] of [
    ['f_time', true],
    ['f_pts', false],
  ])
    if ($(id))
      $(id).onclick = () => {
        byTime = on;
        palsPage(id);
      };
  if ($('f_more'))
    $('f_more').onclick = () => {
      box.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' });
      box.focus({ preventScroll: true });
    };
  if ($('f_give'))
    $('f_give').onclick = (e) =>
      send(
        e.currentTarget,
        () => friends.give(),
        'f_day',
        ({ ok }) => ok && sfx.buy(),
      );
  for (const f of c.friends) {
    if ($('g_' + f.key)) $('g_' + f.key).onclick = (e) => openPresents([f], e.currentTarget);
    $('s_' + f.key).onclick = (e) =>
      send(
        e.currentTarget,
        () => friends.give(f.key),
        'x_' + f.key,
        ({ ok }) => ok && sfx.buy(),
      );
    twiceTap('x_' + f.key, 'Tap again to remove', (b) => send(b, () => friends.answer(f.key, false)));
  }
  twiceTap('f_quit', 'Tap again to leave. You lose all your friends here', async (b) => {
    b.disabled = true;
    const gone = await friends.leave();
    if (!b.isConnected) return;
    if (gone) return joinPage();
    b.disabled = false;
    b.textContent = TROUBLE.off;
  });
}
