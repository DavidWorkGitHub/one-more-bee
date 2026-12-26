// Runs the steps in tutorial-steps.js: spotlight, arrow, pop-up, progress, skip and replay.
// The rest of the game only calls launch(), replay(), frozen(), hold(), update() and reads active.
//
// Saved with the player's progress: M.tutorial is '' (new), 'active' or 'done'.
// M.tutorialKeep holds the player's own run while they replay, so a replay can never lose it.

const tutorial = (() => {
  let list = [],
    at = 0,
    ctx = {},
    entered = false,
    praisedAt = 0,
    replaying = false,
    byTouch = matchMedia('(hover:none)').matches,
    spot = '',
    goodbye = 0;
  const T = { active: false, touch: () => byTouch };
  // Is this spot on the field hidden behind the panel?
  T.covers = (o) => {
    const b = box.getBoundingClientRect(),
      x = o.x * Z,
      y = o.y * Z;
    return !ui.hidden && x > b.left - 30 && x < b.right + 30 && y > b.top - 30 && y < b.bottom + 30;
  };
  const step = () => list[at];

  // ---- The overlay, built once and kept outside the game's own screens ----
  const ui = document.createElement('div');
  ui.id = 'tut';
  ui.hidden = true;
  ui.innerHTML = `<svg aria-hidden="true"><path class="dim"/><g class="rings"></g><path class="arrow back"/><path class="arrow"/><path class="tip"/></svg>
 <div class="tut-panel" role="region" aria-label="Tutorial"><small></small><p role="status"></p><div class="row"><button class="tut-next"></button><button class="tut-skip">Skip tutorial</button></div></div>`;
  document.body.append(ui);
  const find = (s) => ui.querySelector(s),
    box = find('.tut-panel'),
    next = find('.tut-next'),
    skip = find('.tut-skip'),
    words = find('p');

  // ---- Progress ----
  function begin(replay) {
    T.active = true;
    goodbye = 0;
    replaying = replay;
    list = TUTORIAL.filter((s) => !(replay && s.firstOnly));
    go(0);
  }
  function go(i) {
    at = i;
    ctx = {};
    entered = false;
    praisedAt = 0;
    spot = '';
  }
  // An unfinished first day has nothing in it worth keeping, so the player gets a fresh one
  function dropFirstDay() {
    const r = M.run;
    if (!r || r.day !== 1 || r.phase !== 'day' || r.dares?.length) return false;
    M.run = null;
    M.runs = Math.max(0, M.runs - 1);
    save();
    return true;
  }
  function restoreRun() {
    const k = M.tutorialKeep;
    delete M.tutorialKeep;
    if (!k) return;
    M.run = k.run?.up && k.run.day ? k.run : null;
    M.runs = Number(k.runs) || 0;
  }
  function finish(skipped) {
    const back = replaying && (M.tutorialKeep?.run || mode === 'home');
    T.active = false;
    M.tutorial = 'done';
    if (skipped) M.taught = 1; // skipping means no more hints either
    if (back) {
      restoreRun();
      home();
    } else delete M.tutorialKeep;
    save();
    hide();
    if (skipped) farewell();
  }
  function farewell() {
    goodbye = performance.now() + 2600;
    ui.hidden = false;
    ui.className = 'bye';
    words.textContent = 'No problem. You can replay the tutorial from Settings.';
    place(null);
  }
  const hide = () => {
    ui.hidden = true;
    document.body.classList.remove('tut-frozen');
  };

  // ---- Drawing ----
  function rectOf(t) {
    if (typeof t === 'string') t = document.querySelector(t);
    if (!t) return null;
    if (!(t instanceof Element)) return t;
    const r = t.getBoundingClientRect();
    if (!r.width || t.closest('[hidden]')) return null;
    const p = 6,
      round = parseFloat(getComputedStyle(t).borderTopLeftRadius) || 16;
    return {
      x: r.x - p,
      y: r.y - p,
      w: r.width + p * 2,
      h: r.height + p * 2,
      r: Math.min(round + p, r.height / 2 + p),
    };
  }
  const overlap = (a, b) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const outline = ({ x, y, w, h, r, round }) => {
    const q = round ? w / 2 : Math.min(r, w / 2, h / 2);
    return `M${x + q} ${y}h${w - 2 * q}a${q} ${q} 0 0 1 ${q} ${q}v${h - 2 * q}a${q} ${q} 0 0 1 ${-q} ${q}h${2 * q - w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2 * q - h}a${q} ${q} 0 0 1 ${q} ${-q}Z`;
  };
  // Puts the panel where it covers the target least, and returns its box
  function place(t, moving) {
    const W = innerWidth,
      H = innerHeight,
      w = box.offsetWidth,
      h = box.offsetHeight,
      top = mode === 'day' ? 74 : 12,
      gap = 54,
      mid = (W - w) / 2,
      docks = {
        top: [mid, top],
        bottom: [mid, H - h - (W < 700 && mode === 'day' ? 136 : 20)],
        side: [12, top],
      };
    let spots = docks;
    if (t && !moving) {
      const cx = t.x + t.w / 2 - w / 2,
        cy = t.y + t.h / 2 - h / 2;
      spots = {
        below: [cx, t.y + t.h + gap],
        above: [cx, t.y - h - gap],
        right: [t.x + t.w + gap, cy],
        left: [t.x - w - gap, cy],
        ...docks,
      };
    }
    // the thumb needs room too
    const stick = mode === 'day' && joy.joystick() && { x: M.left ? W - 180 : 0, y: H - 180, w: 180, h: 180 };
    const fit = Object.entries(spots).map(([k, [x, y]]) => {
      const b = { x: Math.max(12, Math.min(W - w - 12, x)), y: Math.max(top, Math.min(H - h - 12, y)), w, h };
      // being pushed towards the target squeezes out the arrow; sliding sideways along it is fine
      const squeeze =
        k === 'left' || k === 'right'
          ? Math.abs(b.x - x)
          : k === 'above' || k === 'below'
            ? Math.abs(b.y - y)
            : 1;
      return { k, b, bad: (t ? overlap(b, t) + squeeze * 4 : 0) + (stick ? overlap(b, stick) * 0.7 : 0) };
    });
    let best = fit.reduce((a, c) => (c.bad < a.bad ? c : a));
    // stay put unless the target has moved under the panel
    const now = fit.find((f) => f.k === spot);
    if (now && moving && now.bad <= 4) best = now;
    spot = best.k;
    box.style.transform = `translate(${Math.round(best.b.x)}px,${Math.round(best.b.y)}px)`;
    return best.b;
  }
  // Where the line from the middle of a box towards a point crosses its edge
  function edge(b, x, y) {
    const cx = b.x + b.w / 2,
      cy = b.y + b.h / 2,
      dx = x - cx,
      dy = y - cy;
    const k = b.round
      ? b.w / 2 / (Math.hypot(dx, dy) || 1)
      : Math.min(b.w / 2 / (Math.abs(dx) || 1e-6), b.h / 2 / (Math.abs(dy) || 1e-6));
    return [cx + dx * k, cy + dy * k];
  }
  function draw(s) {
    const all = [s.target]
        .map((t) => (typeof t === 'function' ? t(ctx) : t))
        .flat()
        .map(rectOf)
        .filter(Boolean),
      main = all[0];
    // a second light that touches another would punch a hole in the dimming, so leave it out
    const lit = all.filter((a, i) => !all.slice(0, i).some((b) => overlap(a, b)));
    find('.dim').setAttribute('d', `M0 0H${innerWidth}V${innerHeight}H0Z` + lit.map(outline).join(''));
    find('.rings').innerHTML = lit.map((r) => `<path d="${outline(r)}"/>`).join('');
    const b = place(main, s.moving);
    let line = '',
      tip = '';
    if (main) {
      const [x1, y1] = edge(b, main.x + main.w / 2, main.y + main.h / 2),
        [x2, y2] = edge(main, x1, y1),
        d = Math.hypot(x2 - x1, y2 - y1);
      if (d > 26 && !overlap(b, main)) {
        const ux = (x2 - x1) / d,
          uy = (y2 - y1) / d,
          ex = x2 - ux * 8,
          ey = y2 - uy * 8;
        line = `M${x1 + ux * 4} ${y1 + uy * 4}L${ex - ux * 14} ${ey - uy * 14}`;
        tip = `M${ex} ${ey}L${ex - ux * 20 - uy * 12} ${ey - uy * 20 + ux * 12}L${ex - ux * 20 + uy * 12} ${ey - uy * 20 - ux * 12}Z`;
      }
    }
    for (const a of ui.querySelectorAll('.arrow')) a.setAttribute('d', line);
    find('.tip').setAttribute('d', tip);
  }
  function say(s) {
    // text can be a line, a function, or different lines for { mouse, touch, pad }
    const t = [s.text, s.text.mouse, byTouch && s.text.touch, pad.using() && s.text.pad]
        .filter((v) => typeof v === 'string' || typeof v === 'function')
        .map((v) => (typeof v === 'function' ? v() : v))
        .pop(),
      line = praisedAt ? 'Nice!' : t;
    if (words.textContent !== line) words.textContent = line;
  }
  function enter(s) {
    entered = true;
    if (s.id === 'start' && dropFirstDay()) home();
    s.enter?.(ctx);
    find('small').textContent = `Step ${at + 1} of ${list.length}`;
    next.hidden = !!s.done;
    next.textContent = s.button || 'Next';
    skip.hidden = at === list.length - 1; // its own button already ends the tutorial
    const t = typeof s.target === 'string' && document.querySelector(s.target);
    if (t && mode !== 'day') t.scrollIntoView({ block: 'nearest' });
    ui.hidden = false;
    document.body.classList.toggle('tut-frozen', !!s.freeze);
    if (s.freeze) next.focus({ preventScroll: true });
  }

  // ---- Called by the game ----
  T.launch = () => {
    // the game was closed during a replay: put the player's own run back
    if (M.tutorialKeep) restoreRun();
    if (M.tutorial === 'done') return;
    // someone who already played before the tutorial existed goes straight in
    if (M.tutorial !== 'active' && M.runs > 0) {
      M.tutorial = 'done';
      return save();
    }
    M.tutorial = 'active';
    dropFirstDay();
    save();
    begin(false);
  };
  T.replay = () => {
    M.tutorialKeep = { run: M.run, runs: M.runs };
    M.run = null;
    begin(true);
    newRun({ queen: 'honey' });
  };
  T.frozen = () => T.active && entered && !ui.hidden && !!step()?.freeze;
  // After each game step: keeps the first day gentle while a calm step is showing
  T.hold = (dt) => {
    if (!T.active || mode !== 'day' || !G || !entered || !step()?.calm) return;
    G.t = Math.min(G.T, G.t + dt);
    G.sp = Math.max(G.sp, 2);
    R.bees = Math.max(R.bees, (M.run?.bees || 8) - 1); // a wasp can take one bee to show what it does, never more
  };
  T.update = () => {
    if (!T.active) {
      if (goodbye && performance.now() > goodbye) {
        goodbye = 0;
        hide();
      }
      return;
    }
    // starting a challenge, ending a run, or leaving a replay means the player has moved on
    if (R?.dares?.length || mode === 'over' || (replaying && mode === 'home')) return finish();
    if (mode === 'pause' || mode === 'form') return hide();
    if (!step().when() && !praisedAt) {
      let i = list.findIndex((s, n) => n > at && s.when());
      if (i < 0) i = list.findIndex((s) => s.when());
      if (i < 0) return hide();
      go(i);
    }
    const s = step();
    if (!entered) enter(s);
    ui.hidden = false;
    document.body.classList.toggle('tut-frozen', !!s.freeze);
    ui.className = praisedAt ? 'nice' : mode === 'day' && !s.freeze ? 'play' : '';
    if (!praisedAt) {
      s.tick?.(ctx);
      if (s.done?.(ctx)) {
        praisedAt = performance.now();
        if (mode === 'day' && s.when()) sfx.pick();
        else return go(Math.min(at + 1, list.length - 1)); // the screen itself has changed, so no pause
      }
    } else if (performance.now() - praisedAt > 700) return at + 1 < list.length ? go(at + 1) : finish();
    say(s);
    if (s.when()) draw(s);
  };

  // ---- Input ----
  next.onclick = () => {
    sfx.click();
    if (at + 1 < list.length) go(at + 1);
    else finish();
  };
  skip.onclick = () => {
    sfx.click();
    finish(true);
  };
  // Space and Enter on these buttons must press them, not dash
  box.addEventListener('keydown', (e) => (e.code === 'Space' || e.code === 'Enter') && e.stopPropagation());
  // While the field is paused for reading, Space and Enter mean "next" wherever the focus is
  addEventListener(
    'keydown',
    (e) => {
      if (!T.frozen() || box.contains(e.target) || (e.code !== 'Space' && e.code !== 'Enter')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) next.click();
    },
    true,
  );
  // Wording follows whatever the player is using right now
  for (const n of ['pointerdown', 'pointermove'])
    addEventListener(n, (e) => (byTouch = e.pointerType === 'touch'), true);
  return T;
})();
