// Controllers. The left stick or D-pad steers, and moves around the menus. main.js calls update() every frame.
//
//             Playing         Menus
//   bottom    dash            press
//   right     dash            back
//   left      dash
//   top       fly home
//   triggers  dash
//   start     pause           carry on, or start a run
//   right stick               scroll

const pad = (() => {
  const DEAD = 0.25, // how far a stick has to move before it counts
    GUARD = 550, // ms after a day ends when buttons do nothing, so a dash can't pick an upgrade
    REPEAT = [340, 125]; // ms before a held direction repeats, then between repeats
  // Names for the bottom, right, left and top buttons
  const NAMES = {
    xbox: ['A', 'B', 'X', 'Y', 'Menu'],
    sony: ['Cross', 'Circle', 'Square', 'Triangle', 'Options'],
    nintendo: ['B', 'A', 'Y', 'X', '+'],
  };
  const DASH = [0, 1, 2, 4, 5, 6, 7],
    HOME = 3,
    START = 9;
  let using = false,
    held = [], // buttons that were down last frame
    names = NAMES.xbox,
    steering = false,
    way = '',
    again = 0,
    lastMode = 'home',
    quiet = 0;

  const all = () => {
    try {
      return [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected && p.buttons.length > 3);
    } catch {
      return []; // some browsers block controllers inside a frame
    }
  };
  const down = (p, i) => !!p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5);
  function stick(p, i) {
    const x = p.axes[i] || 0,
      y = p.axes[i + 1] || 0,
      l = Math.hypot(x, y);
    if (l < DEAD) return [0, 0];
    const k = Math.min(1, (l - DEAD) / (0.92 - DEAD)) / l;
    return [x * k, y * k];
  }
  function lean(p) {
    const dx = down(p, 15) - down(p, 14),
      dy = down(p, 13) - down(p, 12);
    if (!dx && !dy) return stick(p, 0);
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  }
  function use(on, p) {
    if (on) {
      const id = p.id.toLowerCase();
      names = /054c|playstation|dualshock|dualsense/.test(id)
        ? NAMES.sony
        : /057e|nintendo|pro controller|joy-con/.test(id)
          ? NAMES.nintendo
          : NAMES.xbox;
    }
    if (using === on) return;
    using = on;
    document.body.classList.toggle('pad', on);
    const key = $('home').querySelector('kbd');
    key.textContent = on ? names[HOME] : 'H';
    if (on) wake();
  }

  // ==== Playing ====
  function play(x, y, hit) {
    if (x || y) {
      G.point = false;
      // the swarm flies at 9 times the distance to its target, up to its top speed. Below 8 it would lose its aim
      const push = Math.min(1, Math.hypot(x, y)),
        far = Math.max(8.5, (G.s.speed / 9) * push * (push > 0.95 ? 3 : 1));
      G.tx = G.x + (x / push) * far;
      G.ty = G.y + (y / push) * far;
      G.moved = 1;
      steering = true;
    } else if (steering) {
      G.tx = G.x;
      G.ty = G.y;
      steering = false;
    }
    if (hit(START)) return pause();
    if (hit(HOME) && !$('home').hidden) return $('home').click();
    if (DASH.some(hit)) dash();
  }

  // ==== Menus ====
  function choices() {
    const tut = document.querySelector('#tut:not([hidden]) .tut-panel'),
      list = [];
    if (tut) list.push(...tut.querySelectorAll('button:not([hidden])'));
    if (!tutorial.frozen())
      list.push(...$('ov').querySelectorAll('button:not(:disabled), input:not(:disabled), textarea'));
    return list.filter((el) => el.getClientRects().length && !el.closest('[inert]'));
  }
  function focus(el) {
    el.focus({ preventScroll: true, focusVisible: true });
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
  }
  const box = (el) => (el.matches('.pick input') ? el.parentElement : el).getBoundingClientRect();
  // The nearest choice in one direction. Things straight ahead beat things off to the side
  function towards(from, list, x, y) {
    const a = box(from);
    let best = null,
      least = 1e9;
    for (const el of list) {
      if (el === from) continue;
      const b = box(el),
        ahead = x
          ? ((b.left + b.right - a.left - a.right) / 2) * x
          : ((b.top + b.bottom - a.top - a.bottom) / 2) * y,
        aside = x
          ? Math.max(0, b.top - a.bottom, a.top - b.bottom) +
            Math.abs(b.top + b.bottom - a.top - a.bottom) / 8
          : Math.max(0, b.left - a.right, a.left - b.right) +
            Math.abs(b.left + b.right - a.left - a.right) / 8;
      // moving sideways stays on the same row
      if (ahead < 6 || (x && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) < 4)) continue;
      if (ahead + aside * 2.4 < least) {
        least = ahead + aside * 2.4;
        best = el;
      }
    }
    return best;
  }
  const first = (list) =>
    (tutorial.frozen() && list[0]) ||
    ['#b_turn', '.card', '.play', '.go', '.ware.on', '.route', 'button']
      .map((q) => list.find((el) => el.matches(q)))
      .find(Boolean);
  const back = () =>
    ({ pause: 'b_p', over: $('p_shut') ? 'p_shut' : 'b_hive' })[mode] ||
    'p_shut s_ok b_skip b_done b_shut fb_back'.split(' ').find((id) => $(id)?.getClientRects().length);
  function menu(x, y, scroll, hit, now, dt) {
    const list = choices(),
      at = list.includes(document.activeElement) ? document.activeElement : null;
    $('ov').scrollTop += scroll * dt * 1100;
    // one step for each push, then steady steps while it is held
    const next =
      Math.abs(x) > 0.5 || Math.abs(y) > 0.5
        ? Math.abs(x) > Math.abs(y)
          ? x > 0
            ? 'r'
            : 'l'
          : y > 0
            ? 'd'
            : 'u'
        : '';
    if (!at) {
      // nothing chosen yet: the first push only shows where you are
      way = next;
      again = now + REPEAT[0];
      if (list.length && !scroll) focus(first(list));
      return;
    }
    if (next !== way || (next && now > again)) {
      again = now + REPEAT[next === way ? 1 : 0];
      way = next;
      const [dx, dy] = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] }[next] || [0, 0];
      if (dx && at.type === 'range') {
        at.value = +at.value + dx * 5;
        at.dispatchEvent(new Event('input'));
        at.dispatchEvent(new Event('change'));
      } else if (next) {
        const to = towards(at, list, dx, dy);
        if (to) focus(to);
      }
    }
    // the shoulder buttons switch tabs
    if (hit(4) || hit(5)) document.querySelector('.tabs [aria-selected="false"]')?.click();
    if (hit(0) && at.type !== 'range') at.click();
    else if (hit(1)) $(back())?.click();
    else if (hit(START)) $({ pause: 'b_p', home: $('b_c') ? 'b_c' : 'b_n' }[mode])?.click();
  }

  function update(now, dt) {
    const p = all().sort((a, b) => b.timestamp - a.timestamp)[0];
    if (!p) return;
    const [x, y] = lean(p),
      scroll = stick(p, 2)[1],
      was = held,
      pressed = p.buttons.map((_, i) => down(p, i));
    held = pressed;
    if (x || y || scroll || pressed.some((on, i) => on && !was[i])) use(true, p);
    if (lastMode === 'day' && mode !== 'day' && mode !== 'pause') quiet = now + GUARD;
    lastMode = mode;
    if (!using) return;
    const hit = (i) => pressed[i] && !was[i] && now > quiet;
    if (cutscene.on) return pressed.some((_, i) => hit(i)) && cutscene.skip();
    if (mode === 'day' && !tutorial.frozen()) play(x, y, hit);
    else menu(x, y, scroll, hit, now, dt);
  }

  // Picking up the mouse, a finger or the keyboard takes over again
  for (const n of ['pointerdown', 'keydown', 'wheel'])
    addEventListener(n, (e) => e.isTrusted && use(false), true);
  addEventListener('pointermove', (e) => Math.hypot(e.movementX, e.movementY) > 3 && use(false), true);
  addEventListener('gamepaddisconnected', () => {
    if (!all().length) {
      use(false);
      pause();
    }
  });

  return {
    update,
    using: () => using,
    // what the button for dashing, flying home or pausing is called on this controller
    name: (what) => names[{ dash: 0, home: HOME, pause: 4 }[what]],
    // Called by rumble in settings.js, which knows whether the player wants it
    buzz(strong, ms) {
      all()[0]
        ?.vibrationActuator?.playEffect?.('dual-rumble', {
          duration: ms,
          strongMagnitude: strong,
          weakMagnitude: strong * 0.6,
        })
        ?.catch?.(() => {});
    },
  };
})();
