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
  const dt = Math.min(0.04, Math.max(0, (now - last) / 1000));
  last = now;
  if (mode === 'day') step(dt);
  if (mode === 'day') hud();
  draw(now);
  requestAnimationFrame(loop);
}
function start() {
  let o = null;
  try {
    o = JSON.parse(localStorage.getItem(KEY));
  } catch {}
  if (o && o.up) M = { ...M, ...o };
  home();
  wake();
  const ro = new ResizeObserver(paint);
  ro.observe($('stage'));
  requestAnimationFrame(loop);
}
start();
