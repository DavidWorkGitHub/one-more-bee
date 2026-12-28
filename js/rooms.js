// The pages behind the main menu that have no file of their own: the queens, the royal upgrades and the collection.

const pageHead = (title, more = '', back = 'hive') =>
  `<div class="row sp wallhead"><h2>${title}</h2><div class="row">${more}<button id="b_shut">Back<small> to the ${back}</small></button></div></div>`;
const jellyLeft = () =>
  `<span class="jel"><img src="${bakery.get('badge', 'jelly')}" alt="">${fmt(M.jelly)} jelly</span>`;

// ==== Queens ====
// How the player has done so far
const record = () =>
  M.runs
    ? `Best run: ${M.best} of ${DAYS} days. Wins: ${M.wins}.${M.far ? ` Furthest flight: ${M.far} days.` : ''}${M.winter ? ` Next up: Winter ${M.winter}.` : ''}`
    : 'She leads the swarm. Each one plays a little differently.';
function openQueens() {
  mode = 'form';
  panel(
    `${pageHead('Your queen', jellyLeft())}<p>${record()}</p><section class="queens">${Object.entries(QUEENS)
      .map(([k, q]) => {
        const own = M.queens.includes(k);
        return `<button class="q ${M.queen === k ? 'on' : ''}" style="--f:${q[4]}" id="q_${k}" ${!own && M.jelly < q[3] ? 'disabled' : ''} aria-pressed="${M.queen === k}">${ic(q[0])}<b>${q[1]}</b><span>${q[2]}</span><em>${M.queen === k ? 'Chosen' : own ? 'Choose' : q[3] + ' jelly'}</em></button>`;
      })
      .join('')}</section>`,
    1,
    'queens',
  );
  $('b_shut').onclick = () => pages.turn(home);
  for (const k in QUEENS)
    $('q_' + k).onclick = () => {
      if (!M.queens.includes(k)) {
        M.jelly -= QUEENS[k][3];
        M.queens.push(k);
        if (M.queens.length === Object.keys(QUEENS).length) earn('court');
      }
      M.queen = k;
      save();
      openQueens();
    };
}

// ==== Royal upgrades ====
let sel = 'start';
function openUpgrades() {
  mode = 'form';
  const m = META[sel],
    l = mu(sel),
    c = m[3] * (l + 1),
    full = l >= m[4];
  panel(
    `${pageHead('Royal upgrades', jellyLeft())}<p>Every run earns royal jelly, even when you lose. What you grow here lasts forever.</p>
 <section class="growing"><div class="comb">${Object.entries(META)
   .map(
     ([k, v]) =>
       `<button id="m_${k}" class="${k === sel ? 'sel' : mu(k) ? 'own' : ''}" aria-pressed="${k === sel}">${ic(v[0])}${v[1]}</button>`,
   )
   .join('')}</div>
 <div class="det"><div><b>${m[1]}</b><span class="pip" role="img" aria-label="Level ${l} of ${m[4]}">${[...Array(m[4])].map((_, i) => `<i class="${i < l ? 'y' : ''}"></i>`).join('')}</span><p>${m[2]}</p></div><button id="b_u" ${full || M.jelly < c ? 'disabled' : ''}>${full ? 'Maxed' : 'Grow, ' + c + ' jelly'}</button></div></section>`,
    1,
    'upgrades',
  );
  $('b_shut').onclick = () => pages.turn(home);
  for (const k in META)
    $('m_' + k).onclick = () => {
      sel = k;
      openUpgrades();
    };
  $('b_u').onclick = () => {
    M.jelly -= c;
    M.up[sel] = l + 1;
    sfx.pick();
    save();
    checkEarned();
    openUpgrades();
  };
}

// ==== Collection: the cards and the bugs ====
function openBooks() {
  mode = 'form';
  panel(`${pageHead('Collection')}${cardShelf()}${bugBook()}`, 1, 'books');
  $('b_shut').onclick = () => pages.turn(home);
  $('b_cards').onclick = () => pages.turn(openCards);
  bugBookOn();
}
