// The card book: every upgrade card, sorted by build. Cards the player has never picked are only a shadow.
// M.cards holds how often each card has been picked.

const cardsFound = () => Object.keys(UPS).filter((k) => M.cards[k]);
// Keeps only real cards from a save. Saves from before the book start with the cards of the run they are in
function checkCards() {
  const old = { ...(M.run?.up || {}), ...M.cards };
  M.cards = {};
  for (const k in UPS) if (Number.isFinite(old[k]) && old[k] >= 1) M.cards[k] = Math.floor(old[k]);
}
// The strip on the collection page
function cardShelf() {
  const n = cardsFound().length,
    all = Object.keys(UPS);
  return `<section class="shelf"><div class="row sp"><h2>Card book</h2><span>${n} of ${all.length} found, and ${supersFound().length} of ${Object.keys(SUPERS).length} combos</span></div><div class="piles">${Object.keys(
    BUILDS,
  )
    .map((b) => {
      const mine = all.filter((k) => UPS[k][1] === b);
      return `<span class="pile" style="--f:${F[b]}">${ic(UPS[mine[0]][0])}<b>${BUILDS[b][0]}</b><small>${mine.filter((k) => M.cards[k]).length} of ${mine.length}</small></span>`;
    })
    .join('')}<button id="b_cards">Open the card book</button></div></section>`;
}
function bookCard(k) {
  const n = M.cards[k],
    [icon, build, name, , tier] = UPS[k];
  ICONS.need(icon);
  return `<li class="leafcard ${n ? tier : 'unseen'}" style="--f:${F[build]};--t:${tierOf(k).col}"><span class="art">${ic(icon)}</span><div><b>${n ? name : 'Not picked yet'}</b>${n ? `<p>${cardText(k)}</p>` : ''}<small>${tierOf(k).name}${n ? `, picked ${n === 1 ? 'once' : n === 2 ? 'twice' : fmt(n) + ' times'}` : ''}</small></div></li>`;
}
function openCards() {
  mode = 'form';
  const all = Object.keys(UPS),
    n = cardsFound().length,
    run = R;
  R = null; // the texts are about any run, not about the one that is waiting
  panel(
    `<div class="row sp wallhead"><h2>Card book</h2><div class="row"><button id="b_shut">Back<small> to the collection</small></button></div></div>
 <div class="wallsum"><span class="meter" role="img" aria-label="${n} of ${all.length} found"><i style="width:${(n / all.length) * 100}%"></i></span><b>${n} of ${all.length}</b>${Object.values(
   TIER,
 )
   .map((t) => {
     const mine = all.filter((k) => tierOf(k) === t);
     return `<span class="tally" style="--m:${t.col}"><i></i>${t.name} ${mine.filter((k) => M.cards[k]).length}/${mine.length}</span>`;
   })
   .join('')}</div>
 <section><h3>Combos</h3><p>Some cards join into a super card when you have both of them in the same run. You have found ${supersFound().length} of ${Object.keys(SUPERS).length}.</p><ul class="leaves">${Object.keys(SUPERS).map(bookSuper).join('')}</ul></section>
 ${Object.keys(BUILDS)
   .map(
     (b) =>
       `<section><h3>${BUILDS[b][0]}</h3><ul class="leaves">${all
         .filter((k) => UPS[k][1] === b)
         .map(bookCard)
         .join('')}</ul></section>`,
   )
   .join('')}`,
    1,
    'cards',
  );
  R = run;
  $('b_shut').onclick = () => pages.turn(openBooks);
}
