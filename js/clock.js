// The clock: how long a run has been in the air. It drives the times in the daily challenge, Boss Rush and the fastest win.
// It only runs while the swarm flies, in game time, so menus, scenes and a slow device don't count against anybody.
// Times are kept in tenths of a second. R.laps holds the time at the end of each cleared day.

const clockText = (n) =>
  `${Math.floor(n / 600)}:${String(Math.floor(n / 10) % 60).padStart(2, '0')}.${Math.floor(n) % 10}`;
const clockNow = () => Math.round((R.clock || 0) * 10);
const secondsText = (n) => `${(n / 10).toFixed(1)} ${n === 10 ? 'second' : 'seconds'}`;
function tickClock(dt) {
  R.clock = (R.clock || 0) + dt;
}
// Leaving a day halfway starts it again, but the time that was used stays used
function holdClock() {
  if (!R || R.rush || !M.run || M.run.day !== R.day) return;
  M.run.clock = R.clock;
  save();
}
// Further is better, and then sooner
const quicker = (a, b) => !b?.length || a.length > b.length || (a.length === b.length && a.at(-1) < b.at(-1));
// Only whole numbers that go up, at most one for each day
function cleanLaps(x) {
  const out = [];
  for (const n of Array.isArray(x) ? x.slice(0, DAYS) : []) {
    if (!Number.isFinite(n) || n < 1 || n > 99999 || n <= (out.at(-1) || 0)) break;
    out.push(Math.floor(n));
  }
  return out;
}
// A day has been cleared. Returns a line for the evening, if there is somebody to race
function lapDone() {
  (R.laps ??= []).push(clockNow());
  return !R.daily || R.day >= DAYS ? '' : gapLine(rivalAt(R.day), R.laps.at(-1), 'best today');
}
// How far ahead or behind somebody is. best is what to call the player's own time
function gapLine(r, now, best) {
  const at = `Your clock says ${clockText(now)}.`;
  if (!r) return ` ${at}`;
  const gap = now - r.lap;
  if (r.me)
    return ` ${at} ${gap < 0 ? `That is ${secondsText(-gap)} faster than your ${best}!` : gap ? `Your ${best} was ${secondsText(gap)} faster.` : `Exactly as fast as your ${best}.`}`;
  return ` ${at} ${gap < 0 ? `You are ${secondsText(-gap)} ahead of ${r.name}!` : gap ? `${r.name} was here ${secondsText(gap)} sooner.` : `Neck and neck with ${r.name}!`}`;
}
// Whoever was the fastest to get this far: a friend if there is one, or else the player's own best.
// The times are today's, unless there is another list to look in
function rivalAt(day, times = friends.times()) {
  const list = times
    .filter((r) => r.laps.length >= day)
    .map((r) => ({ me: r.me, name: r.name, lap: r.laps[day - 1] }))
    .sort((a, b) => a.lap - b.lap);
  return list.find((r) => !r.me) || list[0] || null;
}
// The time in the corner. It turns red once somebody else would have been home by now
function clockHud(change) {
  const on = !!R.daily || (!!R.rush && rush.timed());
  change('clock', on ? clockText((R.clock || 0) * 10) : '', (v) => {
    $('clock').hidden = !v;
    $('clock').firstChild.textContent = v;
  });
  if (!on) return;
  if (G.rival === undefined) G.rival = R.rush ? rush.rival() : rivalAt(R.day);
  const r = G.rival;
  change(
    'rival',
    r ? `${r.me ? 'Your best' : r.name} ${clockText(r.lap)}` : '',
    (v) => ($('clock').lastChild.textContent = v),
  );
  change('late', !!r && clockNow() > r.lap, (v) => $('clock').classList.toggle('late', v));
}
// A win: is it the fastest one ever? Returns a line for the results
function winTime() {
  const n = clockNow();
  if (!n || (R.laps?.length || 0) < DAYS) return '';
  const best = !M.fastest || n < M.fastest;
  if (best) M.fastest = n;
  if (R.daily) return best ? '<p><b>Your fastest win ever!</b></p>' : ''; // the daily challenge shows the time itself
  return `<p><b>All ten days in ${clockText(n)}.</b> ${best ? 'Your fastest win yet!' : `Your fastest win is ${clockText(M.fastest)}.`}</p>`;
}
