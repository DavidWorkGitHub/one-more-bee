// How each boss moves: a list of short clips, and the numbers that bend its model from one picture to the next.
// The background workers draw them (see bakery.js), and bossanim.js decides which one to show.
//
//   n       pictures in the clip
//   make    gets how far along the clip is, from 0 to 1, and gives back a model
//   ms      how long each picture stays. The clip goes round and round
//   once    plays through one time, and then keeps repeating its last few pictures (hold)
//   fit     is stretched to last exactly as long as the attack does
//   gait    moves on with the ground covered, so feet never slide
//   yaw     turns all the way round
//   cam     moves the camera: gives yaw and pitch for how far along the clip is

// Picture size and camera for each boss, shared with the still pictures in recipes.js.
// room makes space around the edges for the wider poses
const SHOT = {
  hornet: [380, { zoom: 0.248, up: 0.42 }, 1.12],
  weaver: [400, { zoom: 0.212, over: 0.2 }, 1.16],
  mantis: [420, { zoom: 0.2, up: 0.62 }, 1.14],
  sarge: [380, { zoom: 0.24, up: 0.42 }, 1.1],
  queen: [400, { zoom: 0.238, up: 0.42 }, 1.14],
  rime: [420, { zoom: 0.21, up: 0.5 }, 1.12],
  toad: [440, { zoom: 0.185, up: 0.32, over: -0.3 }, 1.04],
  king: [440, { zoom: 0.17, up: 0.36, over: 0.12 }, 1.02],
  bear: [460, { zoom: 0.18, up: 0.45 }, 1.12],
};

const ACTS = (() => {
  const TAU = Math.PI * 2;
  const wave = (p, turns = 1, late = 0) => Math.sin((p * turns + late) * TAU);
  const ease = (p) => p * p * (3 - 2 * p);
  const quick = (p) => 1 - (1 - p) ** 3; // fast at first, then slows down
  const beat = (p) => 0.48 + 0.56 * Math.cos(p * TAU); // wings, up and down once
  // once() clips tremble while they wait, which is what the last few pictures are for
  const shiver = (p, i) => (p === 1 || i % 2 ? 1 : -1);

  // ==== The ones that fly ====
  // more adds clips for one of them, or takes one away
  const flier = (model, more = {}) => {
    const all = {
      move: { n: 8, ms: 22, make: (p) => model(beat(p), { arch: 0.05 * wave(p), dangle: 0.05 }) },
      // rears back with its wings held high
      wind: {
        n: 9,
        ms: 34,
        once: true,
        hold: 4,
        make: (p, i) => {
          const q = quick(Math.min(1, p * 1.7));
          return model(0.5 + 0.55 * q + 0.12 * shiver(p, i) * q, {
            arch: 0.42 * q,
            nod: 0.3 * q,
            tuck: 0.35 * q,
          });
        },
      },
      // stretched out as straight as an arrow
      rush: {
        n: 4,
        ms: 24,
        make: (p) => model(0.62 + 0.3 * Math.cos(p * TAU), { arch: -0.24, nod: -0.16, tuck: 1, dangle: 0.1 }),
      },
      // the tail comes round underneath, ready to fire
      sting: {
        n: 8,
        ms: 24,
        make: (p) => model(beat(p), { arch: 0.92 + 0.1 * wave(p), nod: 0.16, dangle: -0.05 }),
      },
      // out of breath
      rest: {
        n: 10,
        ms: 38,
        make: (p) =>
          model(0.42 + 0.42 * wave(p, 2), {
            arch: 0.3 + 0.05 * wave(p),
            nod: -0.2 + 0.05 * wave(p),
            dangle: 0.16,
          }),
      },
      // head up, calling for help
      call: {
        n: 8,
        ms: 24,
        make: (p) => model(beat(p), { arch: -0.12, nod: 0.4 + 0.06 * wave(p, 2), dangle: 0.12 }),
      },
      ...more,
    };
    for (const name in all) if (!all[name]) delete all[name];
    return all;
  };

  // ==== The ones that walk ====
  const weaver = (rig) => MODELS.weaver(0, rig);
  const mantis = (rig) => MODELS.mantis(0, 0, rig);
  const toad = (rig) => MODELS.toad(0, rig);
  const bear = (rig) => MODELS.bear(0, 0, rig);
  // Barnaby looks the same with every size of snowball, so his clips are made once for each
  const BALLS = [0, 0.35, 0.68, 1];
  const rolling = (size) => ({
    n: 6,
    gait: 46,
    make: (p) => MODELS.king(BALLS[size], p * 0.785, { walk: p, nod: 0.03 * wave(p, 2) }),
  });
  const cheering = (size) => ({
    n: 6,
    ms: 60,
    make: (p) =>
      MODELS.king(BALLS[size], 0, { arms: 0.85 + 0.15 * wave(p, 2), nod: 0.22 + 0.05 * wave(p), lean: 0.06 }),
  });

  // The camera swings round and looks up at the boss, for the card with its name. The last six pictures repeat
  const HERO = 16;
  const hero = (make) => ({
    n: HERO,
    ms: 62,
    once: true,
    hold: 6,
    cam: (i) => {
      const q = quick(Math.min(1, i / (HERO - 7)));
      return { yaw: 2.1 - 1.45 * q, pitch: 0.5 - 0.62 * q };
    },
    // q grows from 0 to 1 as it strikes the pose, and w goes round while it holds it
    make: (_, i) => make(quick(Math.min(1, i / (HERO - 7))), Math.max(0, i - (HERO - 6)) / 6),
  });
  const heroic = (model, arch = 0.1) =>
    hero((q, w) =>
      model(0.72 + 0.32 * Math.cos(w * TAU) * q, { arch: arch * q, nod: 0.26 * q, dangle: 0.1 * q }),
    );

  return {
    hornet: flier(MODELS.hornet, { hero: heroic(MODELS.hornet, 0.5) }),
    sarge: flier(MODELS.sarge, { sting: undefined, hero: heroic(MODELS.sarge, -0.1) }),
    queen: flier(MODELS.vespera, { hero: heroic(MODELS.vespera, 0.3) }),
    rime: flier(MODELS.rime, {
      hero: heroic(MODELS.rime, 0.15),
      sting: undefined,
      // big slow wings that push the air
      move: { n: 10, ms: 40, make: (p) => MODELS.rime(beat(p), { arch: 0.08 * wave(p), dangle: 0.08 }) },
      gust: {
        n: 8,
        ms: 30,
        make: (p) =>
          MODELS.rime(0.3 + 0.95 * Math.cos(p * TAU), {
            arch: 0.34 - 0.2 * wave(p),
            nod: 0.2,
            dangle: -0.12,
          }),
      },
    }),
    weaver: {
      hero: hero((q, w) =>
        weaver({ raise: 0.95 * q, beat: w, low: -0.1 * q, nod: 0.24 * q, sway: 0.05 * wave(w) }),
      ),
      move: {
        n: 10,
        gait: 46,
        make: (p) => weaver({ walk: p, sway: 0.035 * wave(p, 2), low: 0.02 * wave(p, 2) }),
      },
      idle: {
        n: 10,
        ms: 90,
        make: (p) => weaver({ low: 0.04 * wave(p), sway: 0.05 * wave(p, 1, 0.2), nod: 0.04 * wave(p) }),
      },
      // down low, about to jump
      wind: {
        n: 8,
        ms: 42,
        once: true,
        hold: 2,
        make: (p, i) => {
          const q = quick(Math.min(1, p * 1.3));
          return weaver({ low: 0.44 * q + 0.018 * shiver(p, i), sway: -0.16 * q, nod: 0.12 * q });
        },
      },
      leap: {
        n: 5,
        fit: true,
        make: (p) =>
          weaver({ air: Math.sin(Math.min(1, 0.25 + p) * Math.PI * 0.8), low: -0.08, sway: 0.16 - 0.3 * p }),
      },
      // waves her front legs about
      cast: {
        n: 10,
        ms: 48,
        make: (p) =>
          weaver({ raise: 0.86, beat: p, low: 0.04 + 0.03 * wave(p, 2), nod: 0.14, sway: 0.04 * wave(p) }),
      },
      rest: {
        n: 10,
        ms: 80,
        make: (p) =>
          weaver({ low: 0.17 + 0.05 * wave(p), sway: 0.08 * wave(p, 1, 0.2), nod: -0.12 + 0.04 * wave(p) }),
      },
    },
    mantis: {
      hero: hero((q, w) =>
        mantis({ arm: q, guard: 0.12 * wave(w), lean: 0.12 * q, low: 0.04 + 0.02 * wave(w), nod: 0.08 * q }),
      ),
      move: {
        n: 10,
        gait: 44,
        make: (p) =>
          mantis({ walk: p, guard: 0.13 * wave(p), low: 0.03 + 0.03 * wave(p, 2), nod: 0.03 * wave(p, 2) }),
      },
      idle: {
        n: 10,
        ms: 70,
        make: (p) => mantis({ guard: 0.16 * wave(p), low: 0.05 + 0.04 * wave(p, 2), lean: 0.03 * wave(p) }),
      },
      wind: {
        n: 8,
        ms: 40,
        once: true,
        hold: 2,
        make: (p, i) => {
          const q = quick(Math.min(1, p * 1.3));
          return mantis({ arm: q, lean: 0.24 * q + 0.012 * shiver(p, i), low: 0.12 * q, nod: -0.1 * q });
        },
      },
      cut: {
        n: 7,
        fit: true,
        make: (p) => {
          const q = quick(Math.min(1, p * 1.35));
          return mantis({
            arm: 1 + q,
            guard: 0.18 * (1 - q),
            lean: 0.24 - 0.62 * q,
            low: 0.12,
            nod: 0.2 * q,
          });
        },
      },
      spin: {
        n: 10,
        ms: 34,
        yaw: true,
        make: (p) => mantis({ arm: 1.5, guard: 0.12 * wave(p, 2), low: 0.1 }),
      },
      rest: {
        n: 12,
        ms: 62,
        once: true,
        hold: 6,
        make: (p, i) => {
          const q = ease(Math.min(1, p * 2)),
            r = i > 5 ? wave((i - 6) / 6) : 0;
          return mantis({
            arm: 2 - 2 * q,
            lean: -0.36 * (1 - q) - 0.1 * q,
            low: 0.12 + 0.03 * r,
            nod: -0.16 * q + 0.03 * r,
          });
        },
      },
    },
    toad: {
      hero: hero((q, w) => toad({ puff: q * (0.7 + 0.3 * wave(w)), breath: 1.2 * q, crouch: -0.6 * q })),
      // sits there, and now and then blinks
      move: {
        n: 14,
        ms: 95,
        make: (p, i) =>
          toad({
            puff: 0.5 * Math.max(0, wave(p, 2)),
            breath: 0.5 * wave(p, 1),
            lid: [0, 0.7, 1, 0.5][i - 9] || 0,
          }),
      },
      wind: {
        n: 7,
        ms: 46,
        once: true,
        hold: 2,
        make: (p, i) => toad({ crouch: 1.5 * quick(p) + 0.07 * shiver(p, i), breath: 0.6 * p }),
      },
      leap: {
        n: 6,
        fit: true,
        make: (p) =>
          toad({
            far: Math.min(1, Math.sin(Math.min(1, p + 0.22) * Math.PI) * 1.3),
            crouch: p === 1 ? 0.8 : 0,
          }),
      },
      gape: {
        n: 7,
        ms: 50,
        once: true,
        hold: 2,
        make: (p, i) => toad({ jaw: 0.3 * quick(p) + 0.02 * shiver(p, i), crouch: 0.4 * p, breath: 1.1 * p }),
      },
      lick: {
        n: 5,
        fit: true,
        make: (p) => toad({ jaw: [0.4, 0.5, 0.5, 0.4, 0.12][Math.round(p * 4)], crouch: -0.1, breath: 0.3 }),
      },
      inhale: {
        n: 10,
        ms: 45,
        once: true,
        hold: 6,
        make: (p, i) =>
          toad({ jaw: 0.46 * quick(Math.min(1, p * 2)), breath: 0.4 + 1.5 * p + 0.12 * shiver(p, i) }),
      },
      call: {
        n: 8,
        ms: 55,
        make: (p) => toad({ puff: 0.55 + 0.5 * wave(p), jaw: 0.1 + 0.08 * wave(p), breath: 0.4 }),
      },
      rest: {
        n: 10,
        ms: 85,
        make: (p) => toad({ breath: 0.9 * wave(p), crouch: 0.45, lid: 0.55, jaw: 0.07 + 0.05 * wave(p) }),
      },
    },
    king: {
      hero: hero((q, w) => MODELS.king(0, 0, { arms: q, nod: 0.24 * q + 0.04 * wave(w), lean: 0.1 * q })),
      move1: rolling(1),
      move2: rolling(2),
      move3: rolling(3),
      call1: cheering(1),
      call2: cheering(2),
      call3: cheering(3),
      dizzy: {
        n: 10,
        ms: 70,
        make: (p) =>
          MODELS.king(0, 0, { tilt: 0.34 * wave(p), nod: 0.14 * Math.cos(p * TAU), lean: 0.03 * wave(p, 2) }),
      },
      // pats a new snowball together
      pack: {
        n: 8,
        fit: true,
        make: (p) =>
          MODELS.king(0.02 + 0.98 * ease(p), p * 1.6, {
            arms: 0.32 * Math.max(0, wave(p, 3)),
            nod: 0.08 * wave(p, 3),
            back: Math.min(1, p * 2),
          }),
      },
    },
    bear: {
      hero: hero((q, w) =>
        bear({
          up: 0.95 * q,
          hand: 0.6 * q,
          paw: 0.05,
          jaw: q * (0.95 + 0.1 * wave(w, 2)),
          nod: 0.16 * q + 0.05 * wave(w),
        }),
      ),
      move: {
        n: 10,
        gait: 62,
        make: (p) => bear({ walk: p, low: 0.03 * wave(p, 2), nod: 0.05 * wave(p, 2, 0.1) }),
      },
      idle: { n: 10, ms: 100, make: (p) => bear({ breath: wave(p), nod: 0.04 * wave(p, 1, 0.2) }) },
      // up on his back legs with a paw in the air
      wind: {
        n: 9,
        ms: 46,
        once: true,
        hold: 2,
        make: (p, i) => {
          const q = quick(Math.min(1, p * 1.25));
          return bear({ up: 0.86 * q, hand: q, jaw: 0.5 * q, nod: 0.08 * q + 0.015 * shiver(p, i) });
        },
      },
      cut: {
        n: 7,
        fit: true,
        make: (p) => {
          const q = quick(Math.min(1, p * 1.3));
          return bear({ up: 0.86 - 0.8 * q, hand: 1, paw: q, jaw: 0.75, nod: -0.12 * q });
        },
      },
      // head down, ready to charge
      brace: {
        n: 7,
        ms: 46,
        once: true,
        hold: 2,
        make: (p, i) => {
          const q = quick(p);
          return bear({ low: 0.14 * q + 0.012 * shiver(p, i), nod: -0.34 * q, jaw: 0.25 * q, breath: 0.6 });
        },
      },
      toss: {
        n: 10,
        ms: 62,
        make: (p) =>
          bear({ up: 0.72 + 0.1 * wave(p, 2), hand: 1, paw: 0.5 - 0.5 * Math.cos(p * 2 * TAU), jaw: 0.35 }),
      },
      roar: {
        n: 8,
        ms: 42,
        make: (p) => bear({ up: 0.95, jaw: 0.95 + 0.12 * wave(p, 2), nod: 0.2 + 0.07 * wave(p) }),
      },
      rest: {
        n: 10,
        ms: 78,
        make: (p) =>
          bear({ breath: 1.2 * wave(p), nod: -0.16 + 0.04 * wave(p), jaw: 0.24 + 0.1 * wave(p), low: 0.05 }),
      },
    },
  };
})();

// Which clip goes with what the boss is doing. The first one on the list that it has is used
const CUES = {
  aim: ['brace', 'wind'],
  warn: ['wind'],
  mark: ['wind'],
  lock: ['rush'],
  fall: ['rush'],
  rush: ['rush'],
  glow: ['sting', 'cast', 'wind'],
  spin: ['spin', 'sting'],
  cast: ['call', 'cast'],
  gust: ['gust'],
  call: ['cast', 'call', 'roar'],
  toss: ['toss'],
  roar: ['roar'],
  cut: ['cut'],
  leap: ['leap', 'rush'],
  lick: ['lick'],
  inhale: ['inhale'],
  pack: ['pack'],
  dizzy: ['dizzy', 'rest'],
  rest: ['rest'],
  beaten: ['rest', 'dizzy'],
};
