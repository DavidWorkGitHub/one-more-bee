// Challenge mode: optional rules that make a run harder, and a daily challenge that is the same for everyone.

const DARES = {
  greed: ['jarI', 'Hungry hive', 'Pollen targets are 25% higher'],
  foes: ['wasp', 'Wasp season', 'Twice as many enemies from day 3'],
  few: ['bee', 'Small start', 'Start with 3 fewer bees'],
  short: ['sun', 'Short days', 'Days are 4 seconds shorter'],
  boss: ['sting', 'Angry bosses', 'Bosses are 50% tougher and charge more often'],
  storm: ['wing', 'Wild weather', 'Every normal day has weather'],
  frail: ['shield', 'Fragile bees', 'Enemies eat twice as many bees from day 3'],
  slim: ['flower', 'Slim pickings', 'One fewer upgrade card each day'],
};
const DARE_PAY = 0.2;
// Two of the rules wait until day 3, when the swarm can survive them
const LATE = ['foes', 'frail'];
const dare = (k) => !!(R && R.dares && R.dares.includes(k) && !(LATE.includes(k) && R.day < 3));
const link = 'https://davidworkgithub.github.io/one-more-bee/';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
// The date picks the queen and three rules, so everyone gets the same challenge on the same day
function dailyRules(date) {
  let s =
    [...date].reduce(
      (h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0) % 2147483647,
      2166136261 % 2147483647,
    ) || 1;
  const next = (n) => (s = (s * 48271) % 2147483647) % n,
    all = Object.keys(DARES),
    qs = Object.keys(QUEENS),
    dares = [];
  next(7);
  const queen = qs[next(qs.length)];
  while (dares.length < 3) dares.push(all.splice(next(all.length), 1)[0]);
  return { queen, dares, mid: MID[next(MID.length)] };
}
const score = (days) => days * 1000 + R.kills * 20 + R.bees * 5;
const niceDate = (d) =>
  new Date(d + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

function startDaily() {
  const date = today();
  newRun({ ...dailyRules(date), daily: date });
}
// Called when a run ends. Returns the extra lines for the results screen.
function dareResult(win, days) {
  if (!R.dares?.length) return '';
  const n = R.dares.length;
  if (win && !R.daily) {
    M.dareBest = Math.max(M.dareBest || 0, n);
    if (n >= 3) earn('dare');
  }
  if (!R.daily)
    return `<p>Challenge run with ${n === 1 ? '1 rule' : n + ' rules'}: +${Math.round(n * DARE_PAY * 100)}% royal jelly.</p>`;
  const laps = cleanLaps(R.laps),
    first = laps.length && quicker(laps, M.daily?.date === R.daily ? M.daily.laps : null),
    pts = score(days),
    old = M.daily?.date === R.daily ? M.daily : null,
    best = !old || pts > old.best;
  if (!old) bank(COMB.daily);
  M.daily = {
    date: R.daily,
    best: Math.max(pts, old?.best || 0),
    days: best ? days : old.days,
    laps: quicker(laps, old?.laps) ? laps : old.laps,
    tries: (old?.tries || 0) + 1,
  };
  earn('daily');
  return `<p><b>Daily challenge, ${niceDate(R.daily)}: ${fmt(pts)} points.</b> ${old ? (best ? 'A new best today!' : `Your best today is ${fmt(M.daily.best)}.`) : 'Can you beat it on a second try?'}</p>${laps.length ? `<p><b>${days === 1 ? '1 day' : days + ' days'} in ${clockText(laps.at(-1))}.</b> ${first ? (old ? 'That is your fastest today!' : '') : `Your fastest today is ${dayTime(M.daily.laps)}.`}</p>` : ''}${friendRank()}`;
}
const dayTime = (laps) =>
  `${laps.length === 1 ? '1 day' : laps.length + ' days'} in ${clockText(laps.at(-1))}`;
// How that compares with what friends have done today
function friendRank() {
  const list = friends.times().filter((r) => r.laps.length),
    at = list.findIndex((r) => r.me);
  if (at < 0 || list.length < 2) return '';
  const r = list[at ? at - 1 : 1];
  return `<p>${at ? `${r.name} is just ahead of you, with ${dayTime(r.laps)}.` : `The fastest of your friends today, ahead of ${r.name}!`}</p>`;
}
const dailyText = () =>
  `One More Bee daily challenge, ${niceDate(M.daily.date)}\n${M.daily.best.toLocaleString('en-US')} points, ${M.daily.days} of ${DAYS} days${M.daily.laps?.length ? `\nFastest: ${dayTime(M.daily.laps)}` : ''}\nCan you beat me? ${link}`;
async function copyDaily(btn) {
  try {
    await navigator.clipboard.writeText(dailyText());
    btn.textContent = 'Copied, now paste it to a friend';
  } catch {
    btn.textContent = 'Copying is blocked in this browser';
  }
}

const dareTag = (k) => `<span>${ic(DARES[k][0])}${DARES[k][1]}</span>`;
function dares() {
  const t = dailyRules(today()),
    d = M.daily?.date === today() ? M.daily : null,
    on = (M.dares ??= []),
    rival = friends.times().find((r) => !r.me && r.laps.length);
  return `<section class="wide" id="challenge"><h2>Challenge mode</h2><div class="chal">
 <div class="daily"><h3>Daily challenge</h3><p>${niceDate(today())}. Everyone gets the same queen and rules, and permanent upgrades are switched off, so scores are fair.</p>
 <div class="tags"><span>${ic(QUEENS[t.queen][0])}${QUEENS[t.queen][1]}</span></div><ul>${t.dares.map((k) => `<li>${ic(DARES[k][0])}<span><b>${DARES[k][1]}.</b> ${DARES[k][2]}</span></li>`).join('')}</ul>
 <p>${d ? `<b>Your best today: ${fmt(d.best)} points${d.laps?.length ? `, and ${dayTime(d.laps)}` : ''}.</b> ` : ''}${rival ? `<b>The time to beat: ${rival.name}, ${dayTime(rival.laps)}.</b> ` : ''}The clock runs while you fly, so go home as soon as you can. You also get 1,000 points a day, 20 for each enemy beaten and 5 for each bee left.</p>
 <div class="row"><button class="go" id="b_day">${d ? 'Try again' : 'Play today'}</button>${d ? '<button id="b_dc">Copy my score</button>' : ''}</div></div>
 <div><h3>Make your own</h3><p>Pick the rules. Each one adds ${DARE_PAY * 100}% royal jelly.${M.dareBest ? ` Most rules beaten in one win: ${M.dareBest}.` : ''}</p>
 <div class="dares">${Object.entries(DARES)
   .map(
     ([k, v]) =>
       `<button id="d_${k}" aria-pressed="${on.includes(k)}">${ic(v[0])}<span><b>${v[1]}</b>${v[2]}</span></button>`,
   )
   .join('')}</div>
 <div class="row"><button class="go" id="b_dare" ${on.length ? '' : 'disabled'}>Start challenge</button><span>${on.length ? `${on.length === 1 ? '1 rule' : on.length + ' rules'}, +${Math.round(on.length * DARE_PAY * 100)}% jelly` : 'Pick at least one rule'}</span></div></div></div></section>`;
}
function daresOn() {
  $('b_day').onclick = (e) => begin(e.currentTarget, startDaily);
  if ($('b_dc')) $('b_dc').onclick = (e) => copyDaily(e.currentTarget);
  $('b_dare').onclick = (e) => begin(e.currentTarget, () => newRun({ dares: [...M.dares] }));
  $('b_ch').onclick = () => $('challenge').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  for (const k in DARES)
    $('d_' + k).onclick = () => {
      M.dares = M.dares.includes(k) ? M.dares.filter((x) => x !== k) : [...M.dares, k];
      save();
      home();
    };
}
