// The achievements page: every medal, how far along it is, and the honeycombs that are waiting to be collected.

const WALL = [
  ['fly', 'Flights'],
  ['fight', 'Fights'],
  ['boss', 'Bosses'],
  ['hive', 'Collection'],
  ['dare', 'Challenges'],
  ['night', 'Nightmares'],
  ['secret', 'Secrets'],
];
const medalPic = (icon) => {
  ICONS.need(icon);
  return achPic(icon) ? `<img src="${bakery.get(...achPic(icon))}" alt="">` : ic(icon);
};
const combPay = (n) =>
  `${n}<svg aria-hidden="true"><use href="#comb"/></svg><span class="sr"> honeycombs</span>`;

function medal(k) {
  const { icon, name, text, medal: m, hint: secret, goal, jelly } = ACH[k],
    { col, name: metal } = MEDALS[m],
    got = achieved(k),
    ready = M.ach?.[k] === 1,
    hidden = secret && !got,
    n = goal && !got && !secret ? gotOf(k) : 0,
    all = goal ? goalOf(k) : 0;
  return `<li class="medal ${got ? 'got' : ''} ${ready ? 'ready' : ''}" id="a_${k}" style="--m:${col}">
 <span class="hexa">${hidden ? '<b aria-hidden="true">?</b>' : medalPic(icon)}</span>
 <div><b>${hidden ? '???' : name}</b><p>${hidden ? secret : text + '.'}</p>${
   all > 1 && !got && !secret
     ? `<span class="meter"><i style="width:${(n / all) * 100}%"></i></span><small>${n.toLocaleString('en-US')} of ${all.toLocaleString('en-US')}</small>`
     : jelly && !got
       ? `<small>Also gives ${ACH_PAY} royal jelly</small>`
       : ''
 }</div>${
   ready
     ? `<button class="go" id="c_${k}" aria-label="Collect ${payOf(k)} honeycombs for ${name}">${combPay(payOf(k))}</button>`
     : `<span class="pay">${got ? 'Done' : `<span class="sr">${metal}, </span>${combPay(payOf(k))}`}</span>`
 }</li>`;
}
// The page shows one group at a time, because there are far too many for one long list. It opens with what is waiting
// and with whatever is nearly done
let shelf = 'next';
const almost = (k) => (ACH[k].goal ? gotOf(k) / goalOf(k) : 0);
function nearly() {
  const left = Object.keys(ACH).filter((k) => !achieved(k) && !ACH[k].hint);
  return left.sort((a, b) => almost(b) - almost(a)).slice(0, 8);
}
function onShelf() {
  const list = (name, mine) =>
    mine.length ? `<section><h3>${name}</h3><ul class="wall">${mine.map(medal).join('')}</ul></section>` : '';
  if (shelf === 'next') return list('Ready to collect', waiting()) + list('Nearly there', nearly());
  // waiting ones first, and finished ones last
  const mine = Object.keys(ACH).filter((k) => ACH[k].group === shelf),
    turn = (k) => (M.ach[k] === 1 ? 0 : M.ach[k] ? 2 : 1);
  return list(
    WALL.find(([g]) => g === shelf)[1],
    mine.sort((a, b) => turn(a) - turn(b)),
  );
}
function openMedals() {
  shelf = 'next';
  medalPage();
}
function medalPage() {
  mode = 'form';
  checkEarned();
  const all = Object.keys(ACH),
    got = all.filter(achieved),
    chip = (k, name, note) =>
      `<button id="g_${k}" aria-pressed="${shelf === k}">${name}${note ? ` <small>${note}</small>` : ''}</button>`;
  panel(
    `<div class="row sp wallhead"><h2>Achievements</h2><div class="row"><button id="b_all" class="go" hidden></button><button id="b_shut">Back<small> to the hive</small></button></div><span class="jel" id="a_bank">${ic('comb')}<span></span></span></div>
 <div class="wallsum"><span class="meter" role="img" aria-label="${got.length} of ${all.length} earned"><i style="width:${(got.length / all.length) * 100}%"></i></span><b>${got.length} of ${all.length}</b>${Object.values(
   MEDALS,
 )
   .map((m) => {
     const mine = all.filter((k) => MEDALS[ACH[k].medal] === m);
     return `<span class="tally" style="--m:${m.col}"><i></i>${m.name} ${mine.filter(achieved).length}/${mine.length}</span>`;
   })
   .join('')}</div>
 <div class="chips shelves">${chip('next', 'Up next')}${WALL.map(([g, name]) => {
   const mine = all.filter((k) => ACH[k].group === g);
   return chip(g, name, `${mine.filter(achieved).length}/${mine.length}`);
 }).join('')}</div>
 ${onShelf()}`,
    1,
    'medals ' + shelf,
  );
  for (const k of ['next', ...WALL.map(([g]) => g)])
    $('g_' + k).onclick = () => {
      if (shelf === k) return;
      shelf = k;
      medalPage();
    };
  purse = M.combs;
  count();
  const on = $('g_' + shelf);
  on.parentNode.scrollLeft = on.offsetLeft - 90;
  $('b_shut').onclick = () => pages.turn(home);
  $('b_all').onclick = async () => {
    const list = waiting();
    $('b_all').disabled = true;
    // a short wait between them, so each one gets its moment
    for (const k of list) {
      if (!$('a_bank')) return waiting().forEach(pay);
      collect(k);
      if (!still.matches) await new Promise((r) => setTimeout(r, 160));
    }
  };
  for (const k of waiting()) if ($('c_' + k)) $('c_' + k).onclick = () => collect(k, true);
}

// ==== Collecting ====
let purse = 0; // the number in the corner. It runs behind while honeycombs are still in the air
function count() {
  const box = $('a_bank');
  if (!box) return;
  box.lastChild.innerHTML = combCount(purse).replace(/ .+/, '<small>$&</small>');
  const left = waiting(),
    all = $('b_all');
  all.hidden = left.length < 2;
  if (left.length > 1) all.innerHTML = `Collect all, ${combPay(left.reduce((n, k) => n + payOf(k), 0))}`;
}
// Banked straight away, so leaving the page can't lose any
function pay(k) {
  if (M.ach[k] !== 1) return 0;
  M.ach[k] = 2;
  M.combs += payOf(k);
  save();
  return payOf(k);
}
function collect(k, focus) {
  const from = $('c_' + k)?.getBoundingClientRect(),
    n = pay(k);
  if (!n) return;
  sfx.buy();
  rumble(0.4, 60);
  // it may be on another shelf
  if ($('a_' + k)) {
    $('a_' + k).outerHTML = medal(k);
    $('a_' + k).classList.add('pop');
  }
  if (focus) {
    // on to the next one, for keyboards and controllers
    const next = waiting().find((n) => $('c_' + n));
    (next ? $('c_' + next) : $('b_shut')).focus({ preventScroll: true });
  }
  if (still.matches || !from) {
    purse += n;
    return count();
  }
  count();
  combRain(from, n, (worth) => {
    purse += worth;
    count();
  });
}
// n honeycombs jump out of a button and fly to the number in the corner. landed gets a part of them each time
function combRain(from, n, landed) {
  if (still.matches) return landed(n);
  const pieces = Math.min(10, Math.max(5, Math.round(n / 5)));
  for (let i = 0; i < pieces; i++) {
    const worth = Math.floor(((i + 1) * n) / pieces) - Math.floor((i * n) / pieces);
    flyComb(from, i, () => {
      landed(worth);
      sfx.comb();
      $('a_bank')?.animate({ scale: ['1.14', '1'] }, 180);
    });
  }
}
// One honeycomb jumps out of the button and flies to the number in the corner
function flyComb(from, i, landed) {
  const el = document.createElement('div'),
    to = $('a_bank').getBoundingClientRect(),
    x = from.left + from.width / 2,
    y = from.top + from.height / 2,
    a = i * 2.4,
    r = 34 + (i % 3) * 16,
    at = (X, Y, s, turn) => ({ transform: `translate(${X}px,${Y}px) scale(${s}) rotate(${turn}deg)` });
  el.className = 'flycomb';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg><use href="#comb"/></svg>';
  document.body.append(el);
  el.animate(
    [
      { ...at(x, y, 0.3, 0), easing: 'cubic-bezier(.1,.8,.3,1)' },
      {
        ...at(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.15, a * 40),
        offset: 0.38,
        easing: 'cubic-bezier(.6,0,.9,.6)',
      },
      at(to.left + 18, to.top + to.height / 2, 0.7, 360),
    ],
    { duration: 620 + i * 55, fill: 'both' },
  ).onfinish = () => {
    el.remove();
    if ($('a_bank')) landed();
  };
}
