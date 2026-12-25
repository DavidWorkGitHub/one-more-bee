// The tutorial, one entry per pop-up. Edit, reorder, add or remove entries here; js/tutorial.js runs them.
//
//   id        a name for the step
//   when      () => true while the right screen is showing. The step waits, hidden, until then
//   text      one short instruction, or { mouse, touch, pad } when the controls differ
//   target    what to point at: a CSS selector, a spot on the field from onField(), or a list.
//             The arrow points at the first one; every one is lit up
//   done      (ctx) => true once the player has done it. Leave it out to show a button instead
//   button    label for that button
//   enter     (ctx) => ... runs once when the step appears. ctx is a scratch object for this step
//   tick      (ctx) => ... runs every frame while it shows
//   calm      true: the day clock is stopped, no new enemies arrive and at most one bee can be lost
//   freeze    true: the field is paused while the player reads
//   moving    true: the target moves, so the panel stays put at the top or bottom
//   firstOnly true: left out when the tutorial is replayed from Settings

const onField = (o, r) => ({ x: (o.x - r) * Z, y: (o.y - r) * Z, w: r * 2 * Z, h: r * 2 * Z, round: true });
const nearestFlower = () => {
  const far = (f) => Math.hypot(f.x - G.x, f.y - G.y),
    clear = G.fl.filter((f) => !tutorial.covers(f)); // never point at one behind the panel
  return (clear.length ? clear : G.fl).reduce((a, f) => (!a || far(f) < far(a) ? f : a), null);
};
const flying = (firstDay) => mode === 'day' && G && G.intro <= 0 && (R.day === 1) === firstDay;
const choosing = () => mode === 'draft' && $('toast').hidden;

const TUTORIAL = [
  {
    id: 'start',
    firstOnly: true,
    when: () => mode === 'home',
    text: () =>
      M.run
        ? 'Welcome back! Press here to carry on.'
        : 'Welcome! You lead a little swarm of bees. Press here to begin.',
    target: () => (M.run ? '#b_c' : '#b_n'),
    done: () => mode !== 'home',
  },
  {
    id: 'steer',
    when: () => flying(true),
    text: {
      mouse: 'This is your swarm. Move the mouse or use the arrow keys to steer it.',
      touch: () =>
        joy.joystick()
          ? 'This is your swarm. Put your thumb down and push to steer it.'
          : 'This is your swarm. Drag your finger to steer it.',
      pad: 'This is your swarm. Push the left stick to steer it.',
    },
    target: () => onField(G, (G.reach || 60) + 6),
    enter: (c) => Object.assign(c, { x: G.x, y: G.y, far: 0 }),
    tick: (c) => {
      c.far += Math.hypot(G.x - c.x, G.y - c.y);
      c.x = G.x;
      c.y = G.y;
    },
    done: (c) => c.far > 160,
    calm: true,
    moving: true,
  },
  {
    id: 'gather',
    when: () => flying(true),
    text: 'Fly over this flower and stay there until its pollen is gone.',
    target: (c) => c.flower && onField(c.flower, 48),
    enter: () => (G.didFlower = 0),
    tick: (c) => {
      if (!G.fl.includes(c.flower)) c.flower = nearestFlower();
    },
    done: () => G.didFlower,
    calm: true,
    moving: true,
  },
  {
    id: 'clock',
    when: () => flying(true),
    text: 'The sun is your clock. Each day ends when it reaches the far side.',
    target: '#sky',
    button: 'Got it',
    freeze: true,
  },
  {
    id: 'dash',
    when: () => flying(true),
    text: {
      mouse: 'A wasp! It eats bees. Aim at it, then click or press Space to dash through it.',
      touch: 'A wasp! It eats bees. Steer at it, then tap Dash.',
      pad: () => `A wasp! It eats bees. Steer at it, then press ${pad.name('dash')} to dash through it.`,
    },
    target: () => {
      const wasp = G.ws[0] && onField(G.ws[0], 40);
      return tutorial.touch() ? ['#dash', wasp, '#cnt'] : [wasp, '#cnt'];
    },
    enter: () => (G.didHit = 0),
    tick: () => {
      if (!G.ws.length) wasp();
    },
    done: () => G.didHit,
    calm: true,
    moving: true,
  },
  {
    id: 'fill',
    when: () => flying(true),
    text: 'Now gather enough pollen to fill this jar. No rush, the clock is stopped.',
    target: () => {
      const f = nearestFlower();
      return ['#jar', f && onField(f, 48)];
    },
    done: () => G.got >= G.quota,
    calm: true,
  },
  {
    id: 'home',
    when: () => flying(true),
    text: {
      mouse: 'The jar is full! Press H or click here to fly home.',
      touch: 'The jar is full! Tap here to fly home.',
      pad: () => `The jar is full! Press ${pad.name('home')} to fly home.`,
    },
    target: '#home',
    done: () => mode !== 'day',
    calm: true,
  },
  {
    id: 'upgrade',
    when: () => choosing() && !R.picked,
    text: 'Pick one free upgrade. There is no wrong choice.',
    target: '.cards',
    done: () => R?.picked,
  },
  {
    id: 'route',
    when: () => choosing() && R.picked,
    text: 'Choose where to fly tomorrow. Harder places pay better rewards.',
    target: '.next',
    done: () => mode === 'day',
  },
  {
    id: 'ready',
    when: () => flying(false),
    text: "You're ready! Pause here any time. You can replay this from Settings.",
    target: '#pause',
    button: "Let's fly",
    freeze: true,
  },
];
