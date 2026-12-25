// Input, the game loop and start-up.

const aim = (e) => {
  if (mode !== 'day') return;
  const r = cv.getBoundingClientRect();
  G.moved = 1;
  G.tx = (e.clientX - r.left) / Z;
  G.ty = (e.clientY - r.top) / Z - (e.pointerType === 'touch' ? 46 : 0);
};
let finger = null;
cv.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') {
    if (finger === null) {
      finger = e.pointerId;
      aim(e);
    } else dash();
  } else {
    aim(e);
    dash();
  }
});
cv.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch' || e.pointerId === finger) aim(e);
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(n, (e) => {
    if (e.pointerId === finger) finger = null;
  });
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
  // a tiny freeze on big hits makes them land harder
  if (mode === 'day' && G.stop > 0) G.stop -= dt;
  else if (mode === 'day' && !tutorial.frozen()) {
    step(dt);
    tutorial.hold(dt);
  }
  frameRate(now);
  if (mode === 'day') {
    hud();
    picture.watch(gap);
  }
  if (!opening.on) draw(now);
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
  // the shake switch used to turn off vibration as well
  if (o.vib === undefined && o.shake === false) M.vib = false;
  checkOutfits();
  checkBugs();
  checkCrates();
  checkTally();
  const r = o.run;
  if (
    r &&
    r.up &&
    r.day >= 1 &&
    r.bees >= 1 &&
    QUEENS[r.queen] &&
    (r.phase !== 'draft' || Array.isArray(r.cards))
  )
    M.run = r;
}
// Leaving the page while a beaten boss is still flying off counts as the win it is
addEventListener('pagehide', () => mode === 'day' && G?.boss?.gone !== undefined && endDay(true));
function start() {
  if (SAVED) load(SAVED);
  applySettings();
  dress();
  checkQuests();
  tutorial.launch();
  home();
  wake();
  const ro = new ResizeObserver(paint);
  ro.observe($('stage'));
  requestAnimationFrame(loop);
}
loading.finish(start);
