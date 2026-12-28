// Input, the game loop and start-up.

const aim = (e) => {
  if (mode !== 'day') return;
  const r = cv.getBoundingClientRect();
  G.moved = 1;
  G.point = true;
  G.tx = (e.clientX - r.left) / Z;
  G.ty = (e.clientY - r.top) / Z;
};
// Fingers have their own rules, in touch.js
cv.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') return joy.down(e);
  aim(e);
  dash();
});
cv.addEventListener('pointermove', (e) => (e.pointerType === 'touch' ? joy.move(e) : aim(e)));
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, joy.up);
$('dash').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  dash();
});
const KM = {
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
};
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (mode === 'pause') $('b_p').click();
    else pause();
    return;
  }
  if (mode !== 'day') return;
  if (e.code === 'KeyH' && !e.repeat) {
    $('home').click();
    return;
  }
  if (KM[e.code]) {
    keys[KM[e.code]] = 1;
    keys.any = 1;
    e.preventDefault();
  }
  if (e.code === 'Space') {
    e.preventDefault();
    document.activeElement?.blur?.();
    dash();
  }
});
addEventListener('keyup', (e) => {
  if (KM[e.code]) keys[KM[e.code]] = 0;
  keys.any = keys.l || keys.r || keys.u || keys.d;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = 0;
});

let last = performance.now();
function loop(now) {
  const gap = now - last,
    dt = Math.min(0.04, Math.max(0, gap / 1000));
  last = now;
  pad.update(now, dt);
  joy.update();
  // a tiny freeze on big hits makes them land harder
  if (cutscene.on) {
    // the day waits for the scene to finish
  } else if (mode === 'day' && G.stop > 0) G.stop -= dt;
  else if (mode === 'day' && !tutorial.frozen()) {
    step(dt);
    tutorial.hold(dt);
  }
  frameRate(now);
  if (mode === 'day') {
    hud();
    picture.watch(gap);
  }
  if (!opening.on && !cutscene.on) draw(now);
  tutorial.update();
  requestAnimationFrame(loop);
}
// Takes only the parts of a save that look right, so a damaged one can't stop the game from opening
function load(o) {
  const kind = (x) => (Array.isArray(x) ? 'list' : x === null ? 'null' : typeof x);
  const want = { ...M, log: [], ach: {}, wx: {}, dares: [], daily: {}, fb: {}, id: '' };
  for (const k in o) if (!(k in want) || kind(o[k]) === kind(want[k])) M[k] = o[k];
  M.queens = M.queens.filter((q) => QUEENS[q]);
  if (!M.queens.length) M.queens = ['honey'];
  if (!M.queens.includes(M.queen)) M.queen = 'honey';
  if (!LOOKS[M.gfx]) M.gfx = 'auto';
  if (!STEER[M.steer]) M.steer = 'float';
  // the shake switch used to turn off vibration as well
  if (o.vib === undefined && o.shake === false) M.vib = false;
  checkOutfits();
  checkBugs();
  checkCrates();
  checkTally();
  checkAch();
  rush.check();
  neighbour.check();
  night.check();
  const r = o.run;
  if (
    r &&
    r.up &&
    r.day >= 1 &&
    r.bees >= 1 &&
    QUEENS[r.queen] &&
    (r.phase !== 'draft' || Array.isArray(r.cards))
  ) {
    M.run = r;
    // cards this version doesn't have
    if (r.cards) r.cards = r.cards.map((k) => (Object.hasOwn(UPS, k) ? k : null));
  }
  if (M.daily) M.daily.laps = cleanLaps(M.daily.laps);
  M.fastest = Math.max(0, Math.floor(M.fastest) || 0);
  checkCards();
  checkSupers();
}
// Leaving the page while a beaten boss is still flying off counts as the win it is
addEventListener('pagehide', () => mode === 'day' && G?.boss?.gone !== undefined && endDay(true));
function start() {
  const newer = online.first(),
    from = newer || SAVED;
  if (from) load(from);
  if (newer) store();
  applySettings();
  dress();
  checkQuests(true);
  tutorial.launch();
  home();
  // somebody who came in through a friend's link, unless they are still being shown around
  if (friends.invite && mode === 'home' && !tutorial.active) openFriends();
  wake();
  const ro = new ResizeObserver(paint);
  ro.observe($('stage'));
  requestAnimationFrame(loop);
  online.nudge();
}
loading.finish(start);
