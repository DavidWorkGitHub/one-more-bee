// Steering with a thumb. Three ways to choose from in Settings:
//
//   float   a joystick that appears wherever the thumb comes down, and follows if it wanders off
//   fixed   a joystick that stays in its corner
//   drag    no joystick, the swarm simply flies to the finger
//
// With a joystick, a tap anywhere or a second finger is a dash, so nobody has to look for the button.

const STEER = { float: 'Joystick', fixed: 'Fixed joystick', drag: 'Follow my finger' };
const joy = (() => {
  const REACH = 50, // how far the knob goes, in pixels on screen
    DEAD = 0.14, // a thumb is never quite still
    CORNER = [86, 96]; // where the joystick rests, from the side and the bottom of the screen
  const box = $('stick'),
    knob = box.firstElementChild;
  let held = null, // { id, x, y, from, x0, y0, moved } while a thumb is down
    push = [0, 0],
    steering = false,
    shown = '';

  const joystick = () => M.steer !== 'drag' && tutorial.touch() && !pad.using();
  const rest = () => [M.left ? W - CORNER[0] : CORNER[0], H - CORNER[1]];
  const place = (e) => {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  function follow(e) {
    G.moved = 1;
    G.point = true;
    const [x, y] = place(e);
    G.tx = x / Z;
    // above the finger, so the swarm can be seen
    G.ty = (y - 46) / Z;
  }
  // Is this close enough to the Dash button to have been meant for it?
  function nearDash(x, y) {
    const b = $('dash').getBoundingClientRect(),
      r = cv.getBoundingClientRect(),
      far = 30;
    return (
      x > b.left - r.left - far &&
      x < b.right - r.left + far &&
      y > b.top - r.top - far &&
      y < b.bottom - r.top + far
    );
  }
  function lean(x, y) {
    let dx = x - held.x,
      dy = y - held.y,
      d = Math.hypot(dx, dy);
    if (d > REACH && M.steer === 'float') {
      // the base comes along, so turning back always works at once
      held.x = x - (dx / d) * REACH;
      held.y = y - (dy / d) * REACH;
      [dx, dy, d] = [x - held.x, y - held.y, REACH];
    }
    const k = Math.min(1, d / REACH),
      far = k < DEAD ? 0 : (k - DEAD) / (1 - DEAD);
    push = d ? [(dx / d) * far, (dy / d) * far] : [0, 0];
    if (far) G.moved = 1;
    held.knob = d ? [(dx / d) * k * REACH, (dy / d) * k * REACH] : [0, 0];
  }
  function drop() {
    held = null;
    push = [0, 0];
  }

  // Each of these answers whether the touch was used
  function down(e) {
    if (mode !== 'day') return;
    if (held) return dash();
    const [x, y] = place(e);
    if (M.steer === 'drag') {
      held = { id: e.pointerId };
      return follow(e);
    }
    if (nearDash(x, y)) return dash();
    const [rx, ry] = rest(),
      base =
        M.steer === 'fixed'
          ? [rx, ry]
          : [
              Math.max(REACH + 14, Math.min(W - REACH - 14, x)),
              Math.max(REACH + 14, Math.min(H - REACH - 14, y)),
            ];
    if (M.steer === 'fixed' && Math.hypot(x - rx, y - ry) > REACH * 2.4) return dash();
    held = {
      id: e.pointerId,
      x: base[0],
      y: base[1],
      x0: x,
      y0: y,
      at: performance.now(),
      moved: false,
      knob: [0, 0],
    };
    lean(x, y);
  }
  function move(e) {
    if (!held || held.id !== e.pointerId || mode !== 'day') return;
    if (M.steer === 'drag') return follow(e);
    const [x, y] = place(e);
    if (Math.hypot(x - held.x0, y - held.y0) > 10) held.moved = true;
    lean(x, y);
  }
  function up(e) {
    if (held?.id !== e.pointerId) return;
    const tap =
      M.steer === 'float' && !held.moved && performance.now() - held.at < 220 && e.type === 'pointerup';
    drop();
    if (tap && joystick()) dash();
  }

  // Every frame, before the game moves on
  function update() {
    const on = mode === 'day' && !cutscene.on && joystick();
    document.body.classList.toggle('thumbs', joystick());
    if (box.hidden === on) box.hidden = !on;
    if (mode !== 'day' && held) drop();
    if (!on) return;
    const [x, y] = held?.knob ? [held.x, held.y] : rest(),
      [kx, ky] = held?.knob || [0, 0],
      now = [x, y, kx, ky].map(Math.round).join() + !!held;
    if (now !== shown) {
      shown = now;
      box.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      knob.style.transform = `translate(${kx.toFixed(1)}px,${ky.toFixed(1)}px)`;
      box.classList.toggle('held', !!held);
    }
    if (tutorial.frozen()) return;
    const l = Math.hypot(...push);
    if (l) {
      G.point = false;
      // the swarm flies at 9 times the distance to its target, up to its top speed. Below 8 it would lose its aim
      const far = Math.max(8.5, (G.s.speed / 9) * l * (l > 0.93 ? 3 : 1));
      G.tx = G.x + (push[0] / l) * far;
      G.ty = G.y + (push[1] / l) * far;
      steering = true;
    } else if (steering) {
      G.tx = G.x;
      G.ty = G.y;
      steering = false;
    }
  }
  return {
    down,
    move,
    up,
    update,
    joystick,
    // Is this spot on the map under the resting joystick? Flowers grow somewhere else
    covers: (x, y) => joystick() && y > WH - 160 / Z && (M.left ? x > WW - 150 / Z : x < 150 / Z),
  };
})();
