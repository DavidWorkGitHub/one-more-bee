// How the three parts of the last boss move. It adds to the lists in bossacts.js, which explains what everything means.
// The Beekeeper is drawn in pieces, so each of his clips has a camera of its own.

Object.assign(SHOT, {
  keeper: [440, { zoom: 0.2, up: 1 }, 1.1],
  keith: [420, { zoom: 0.2, up: 1.05, over: 0.1 }, 1.1],
  machine: [440, { zoom: 0.19, up: 0.98, over: 0.14 }, 1.08],
});

Object.assign(
  ACTS,
  (() => {
    const TAU = Math.PI * 2,
      wave = (p, turns = 1, late = 0) => Math.sin((p * turns + late) * TAU),
      quick = (p) => 1 - (1 - p) ** 3,
      ease = (p) => p * p * (3 - 2 * p),
      shiver = (p, i) => (p === 1 || i % 2 ? 1 : -1),
      HERO = 16,
      hero = (make, to = 0.8) => ({
        n: HERO,
        ms: 62,
        once: true,
        hold: 6,
        cam: (i) => {
          const q = quick(Math.min(1, i / (HERO - 7)));
          return { yaw: 2.1 - (2.1 - to) * q, pitch: 0.34 - 0.5 * q };
        },
        make: (_, i) => make(quick(Math.min(1, i / (HERO - 7))), Math.max(0, i - (HERO - 6)) / 6),
      }),
      // one piece of the Beekeeper, seen by its own camera
      piece = (size, view, make) => ({ n: 1, ms: 1000, size, cam: () => view, make });
    const { tall, boot, glove, head, hat, smoker, keith, mug, machine, claw, toast, slipper } = GIANTS;

    // the machine has no roof left in the last stage
    const rig = (roof) => ({
      ['move' + (roof ? '' : 2)]: {
        n: 10,
        gait: 150,
        make: (p) =>
          machine({
            walk: p,
            roof,
            bob: 0.12 * wave(p, 2),
            hose: 0.12 * wave(p),
            claw: 0.2,
            panic: roof ? 0 : 1,
          }),
      },
      ['idle' + (roof ? '' : 2)]: {
        n: 8,
        ms: 90,
        make: (p) =>
          machine({
            roof,
            bob: 0.1 * wave(p),
            hose: 0.15 + 0.08 * wave(p),
            claw: 0.15 + 0.1 * wave(p, 1, 0.3),
            grip: 0.4 + 0.3 * wave(p),
            panic: roof ? 0 : 1,
          }),
      },
      ['rest' + (roof ? '' : 2)]: {
        n: 8,
        ms: 80,
        make: (p) =>
          machine({
            roof,
            bob: -0.9 + 0.08 * wave(p, 2),
            lean: 0.3,
            hose: -0.35,
            claw: -0.35 + 0.04 * wave(p),
            grip: 0,
            panic: 0.7 + 0.3 * wave(p, 2),
          }),
      },
      // the mouth of the hose opens
      ['inhale' + (roof ? '' : 2)]: {
        n: 6,
        ms: 46,
        make: (p) =>
          machine({
            roof,
            panic: roof ? 0 : 1,
            hose: 0.45 + 0.1 * wave(p),
            wide: 1.1 + 0.25 * wave(p),
            claw: 0.1,
            bob: 0.06 * wave(p, 2),
            lean: 0.35,
          }),
      },
      ['cast' + (roof ? '' : 2)]: {
        n: 6,
        ms: 70,
        make: (p) =>
          machine({
            roof,
            panic: roof ? 0 : 1,
            claw: 1 + 0.12 * wave(p),
            grip: 0.5 + 0.5 * wave(p),
            hose: 0.1,
            lean: -0.2,
          }),
      },
      ['spin' + (roof ? '' : 2)]: {
        n: 6,
        ms: 52,
        make: (p) =>
          machine({
            roof,
            panic: roof ? 0 : 1,
            claw: 0.4,
            hose: 0.4,
            bob: 0.3 + 0.06 * wave(p, 2),
            turn: 0.12 * wave(p),
            grip: 1,
          }),
      },
    });
    return {
      keeper: {
        boot: piece(440, { yaw: 0.5, pitch: 0.36, zoom: 0.118, up: 2.2, over: 0.75 }, boot),
        palm: piece(420, { yaw: 0.9, pitch: 0.62, zoom: 0.225, up: 0.3, over: -0.65 }, () => glove(0.05)),
        fist: piece(420, { yaw: 0.9, pitch: 0.5, zoom: 0.225, up: 0.3, over: -0.65 }, () => glove(0.95)),
        tool: piece(420, { yaw: 0.9, pitch: 0.5, zoom: 0.2, up: 0.35, over: -0.2 }, () =>
          glove(0.95, 'tool'),
        ),
        smoker: piece(300, { yaw: 0.5, pitch: 0.2, zoom: 0.3, up: 0.95, over: -0.3 }, smoker),
        hat: piece(420, { yaw: 0.6, pitch: 0.25, zoom: 0.19, up: 0.55 }, hat),
        head: {
          n: 8,
          ms: 130,
          size: 620,
          cam: () => ({ yaw: 1.42, pitch: 0.15, zoom: 0.064, up: 0.7 }),
          make: (p) => head({ look: 0.1 * wave(p), nod: 0.02 + 0.03 * wave(p, 2) }),
        },
        blink: piece(620, { yaw: 1.42, pitch: 0.15, zoom: 0.064, up: 0.7 }, () =>
          head({ open: 0.12, nod: 0.05 }),
        ),
        // what is under the hat
        mug: {
          n: 4,
          ms: 110,
          size: 420,
          cam: () => ({ yaw: 1.3, pitch: 0.1, zoom: 0.27, up: 0.05 }),
          make: (p) => mug({ shock: 1, jaw: 0.5 + 0.5 * wave(p) }),
        },
        hero: hero((q, w) => tall({ arms: 0.42 * q, nod: 0.5 - 0.6 * q, breath: wave(w) })),
        idle: { n: 8, ms: 120, make: (p) => tall({ breath: wave(p), nod: 0.06 * wave(p) }) },
      },
      keith: {
        hero: hero((q, w) =>
          keith({
            toast: 0.2 + 0.85 * q,
            knife: -0.1 + 0.8 * q,
            nod: 0.14 * q + 0.04 * wave(w),
            jaw: q * (0.7 + 0.3 * wave(w, 2)),
            cross: q,
          }),
        ),
        // waddles, with everything wobbling
        move: {
          n: 10,
          gait: 92,
          make: (p) =>
            keith({
              walk: p,
              toast: 0.2 + 0.1 * wave(p),
              knife: -0.1 + 0.12 * wave(p, 1, 0.5),
              nod: 0.05 * wave(p, 2),
            }),
        },
        idle: {
          n: 8,
          ms: 100,
          make: (p) => keith({ breath: wave(p), toast: 0.2 + 0.05 * wave(p), nod: 0.04 * wave(p, 1, 0.2) }),
        },
        // the toast goes up, and everybody should look out
        wind: {
          n: 8,
          ms: 46,
          once: true,
          hold: 2,
          make: (p, i) => {
            const q = quick(Math.min(1, p * 1.25));
            return keith({
              toast: 0.2 + 0.9 * q,
              knife: 0.1,
              lean: -0.12 * q + 0.01 * shiver(p, i),
              jaw: 0.5 * q,
            });
          },
        },
        toss: {
          n: 7,
          fit: true,
          make: (p) => {
            const q = quick(Math.min(1, p * 1.5));
            return keith({
              toast: 1.1 - 0.9 * q,
              fling: Math.sin(q * Math.PI),
              empty: p > 0.25,
              lean: 0.24 * q,
              jaw: 0.9,
            });
          },
        },
        cut: {
          n: 7,
          fit: true,
          make: (p) => {
            const q = quick(Math.min(1, p * 1.4));
            return keith({ knife: 1 - 1.5 * q, toast: 0.1, lean: 0.22 * q, jaw: 0.7 });
          },
        },
        // kicks off his slippers, and stands there on odd socks
        kick: {
          n: 8,
          ms: 80,
          make: (p) =>
            keith({
              off: 2,
              toast: 0.75 + 0.15 * wave(p, 2),
              knife: 0.6 + 0.15 * wave(p, 2, 0.5),
              jaw: 0.4,
              walk: p,
              cross: 0,
            }),
        },
        leap: {
          n: 2,
          ms: 90,
          make: (p) => keith({ toast: 1.05, knife: 0.95, lean: 0.35, jaw: 1, low: -0.2 - p * 0.2 }),
        },
        roar: {
          n: 6,
          ms: 46,
          make: (p) =>
            keith({
              toast: 0.9 + 0.12 * wave(p, 2),
              knife: 0.8 + 0.12 * wave(p, 2, 0.5),
              jaw: 1,
              cross: 1,
              nod: 0.16,
            }),
        },
        rest: {
          n: 8,
          ms: 84,
          make: (p) =>
            keith({
              toast: -0.25,
              knife: -0.45,
              breath: 2.4 * wave(p),
              lean: 0.12,
              nod: -0.2 + 0.05 * wave(p),
              jaw: 0.5 + 0.3 * wave(p),
              cross: 0,
              low: 0.14,
            }),
        },
        // the end: caught without a word to say
        shock: {
          n: 4,
          ms: 90,
          make: (p) => keith({ shock: 1, jaw: 0.8, cross: 0, toast: 0.7, knife: 0.5, nod: 0.04 * wave(p) }),
        },
        calm: {
          n: 8,
          ms: 110,
          make: (p) =>
            keith({ cross: 0, breath: wave(p), toast: 0.32 + 0.04 * wave(p), jaw: 0.2 + 0.2 * wave(p, 2) }),
        },
      },
      machine: {
        ...rig(true),
        ...rig(false),
        hero: hero(
          (q, w) =>
            machine({
              hose: 0.12 * q,
              wide: 0.4 + 0.25 * q,
              claw: 0.9 * q,
              grip: 0.5 - 0.5 * q + 0.2 * wave(w),
              bob: 0.25 * q,
              lean: -0.3 * q,
            }),
          1.2,
        ),
        wind: {
          n: 6,
          ms: 50,
          once: true,
          hold: 2,
          make: (p, i) =>
            machine({
              bob: -0.5 * quick(p) + 0.03 * shiver(p, i),
              lean: -0.5 * quick(p),
              claw: 0.5,
              hose: 0.3,
            }),
        },
        roar: {
          n: 6,
          ms: 44,
          make: (p) =>
            machine({
              claw: 1,
              hose: 0.8,
              wide: 1 + 0.2 * wave(p),
              bob: 0.3 + 0.1 * wave(p, 2),
              grip: 0.3 + 0.3 * wave(p, 2),
            }),
        },
        // after the fight
        wreck: {
          n: 1,
          ms: 1000,
          make: () =>
            machine({ roof: false, empty: true, bob: -1.5, lean: 0.9, hose: -0.5, claw: -0.5, grip: 0 }),
        },
        // things of theirs that are drawn on their own
        claw: {
          n: 2,
          ms: 1000,
          size: 300,
          cam: () => ({ yaw: 0.6, pitch: 0.25, zoom: 0.17, up: 0.1 }),
          make: (p) => claw(p ? 1 : 0),
        },
      },
    };
  })(),
);
// Loose things belong to whoever throws them, so they are ready at the same time
Object.assign(ACTS.keith, {
  toast: {
    n: 1,
    ms: 1000,
    size: 420,
    cam: () => ({ yaw: 1.32, pitch: 0.1, zoom: 0.33, up: 0.1 }),
    make: GIANTS.toast,
  },
  slipper: {
    n: 1,
    ms: 1000,
    size: 200,
    cam: () => ({ yaw: 0.5, pitch: 0.5, zoom: 0.42, up: 0 }),
    make: GIANTS.slipper,
  },
});
Object.assign(CUES, {
  toss: ['toss'],
  swipe: ['cut'],
  kick: ['kick'],
  suck: ['inhale'],
  grab: ['cast'],
  lights: ['spin'],
});
