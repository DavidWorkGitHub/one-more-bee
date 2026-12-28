// Music and sound effects, synthesised live with the Web Audio API.

// ==== Sound: music and effects are played live by the browser, no audio files ====
let ac,
  bus,
  combo = 0,
  comboT = 0;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);
function audioInit(c) {
  ac = c;
  const lim = c.createDynamicsCompressor();
  lim.threshold.value = -14;
  lim.ratio.value = 5;
  lim.connect(c.destination);
  const G0 = (v, to) => {
      const n = c.createGain();
      n.gain.value = v;
      n.connect(to);
      return n;
    },
    L = Math.floor(c.sampleRate * 1.9),
    ir = c.createBuffer(2, L, c.sampleRate),
    nz = c.createBuffer(1, c.sampleRate, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2);
  }
  const d = nz.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const rv = c.createConvolver();
  rv.buffer = ir;
  rv.connect(G0(0.5, lim));
  bus = {
    noise: nz,
    fx: G0(M.mute ? 0 : 0.9 * M.vs, lim),
    mus: G0(M.music === false ? 0 : 0.62 * M.vm, lim),
  };
  bus.fxr = G0(0.3, rv);
  bus.mr = G0(0.4, rv);
  bus.fx.connect(bus.fxr);
  bus.mus.connect(bus.mr);
}
function levels() {
  if (!bus) return;
  const t = ac.currentTime;
  bus.fx.gain.setTargetAtTime(M.mute ? 0 : 0.9 * M.vs, t, 0.05);
  bus.mus.gain.setTargetAtTime(
    M.music === false ? 0 : (opening.on ? 0.13 : mode === 'pause' ? 0.3 : 0.62) * M.vm,
    t,
    0.15,
  );
}
// one voice: a list of [wave, frequency multiple, level] shaped by attack and decay
function voice(to, t, f, d, v, parts, { a = 0.004, lp = 0, slide = 0, vib = 0 } = {}) {
  const e = ac.createGain();
  let out = to;
  if (lp) {
    out = ac.createBiquadFilter();
    out.type = 'lowpass';
    out.frequency.value = lp;
    out.connect(to);
  }
  e.connect(out);
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(v, t + a);
  e.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  for (const [w, m, l, dt = 0] of parts) {
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.type = w;
    o.detune.value = dt;
    o.frequency.setValueAtTime(f * m, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide * m), t + d);
    g.gain.value = l;
    if (vib) {
      const q = ac.createOscillator(),
        k = ac.createGain();
      q.frequency.value = 5.2;
      k.gain.value = f * vib;
      q.connect(k).connect(o.frequency);
      q.start(t);
      q.stop(t + a + d + 0.05);
    }
    o.connect(g).connect(e);
    o.start(t);
    o.stop(t + a + d + 0.05);
  }
}
function hiss(to, t, d, v, type, f, f2 = f, q = 1, a = 0.003) {
  const s = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    e = ac.createGain();
  s.buffer = bus.noise;
  s.loop = true;
  b.type = type;
  b.Q.value = q;
  b.frequency.setValueAtTime(f, t);
  b.frequency.exponentialRampToValueAtTime(f2, t + d);
  e.gain.setValueAtTime(0.0001, t);
  e.gain.linearRampToValueAtTime(v, t + a);
  e.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  s.connect(b).connect(e).connect(to);
  s.start(t, Math.random() * 0.5);
  s.stop(t + a + d + 0.05);
}
const INS = {
  box: (o, t, f, d, v) =>
    voice(o, t, f, 1.5, v, [
      ['sine', 1, 1],
      ['sine', 3, 0.25],
      ['sine', 5.4, 0.08],
    ]),
  marimba: (o, t, f, d, v) => {
    voice(o, t, f, 0.42, v * 1.2, [
      ['sine', 1, 1],
      ['triangle', 1, 0.25],
    ]);
    voice(o, t, f * 3.93, 0.09, v * 0.4, [['sine', 1, 1]]);
  },
  whistle: (o, t, f, d, v) =>
    voice(
      o,
      t,
      f,
      Math.max(0.25, d * 1.3),
      v * 0.95,
      [
        ['sine', 1, 1],
        ['triangle', 2, 0.12],
      ],
      { a: 0.03, vib: 0.006 },
    ),
  reed: (o, t, f, d, v) =>
    voice(
      o,
      t,
      f,
      Math.max(0.3, d * 1.5),
      v * 0.6,
      [
        ['square', 1, 0.5],
        ['triangle', 1, 0.9],
      ],
      { a: 0.035, lp: 1500, vib: 0.004 },
    ),
  brass: (o, t, f, d, v) =>
    voice(
      o,
      t,
      f,
      Math.max(0.22, d * 1.2),
      v * 0.5,
      [
        ['sawtooth', 1, 0.6, -6],
        ['sawtooth', 1, 0.6, 7],
      ],
      { a: 0.02, lp: 1900 },
    ),
  pad: (o, t, f, d, v) =>
    voice(
      o,
      t,
      f,
      d * 1.25,
      v,
      [
        ['sawtooth', 1, 0.4, -7],
        ['sawtooth', 1, 0.4, 8],
        ['triangle', 0.5, 0.4],
      ],
      { a: d * 0.25, lp: 850 },
    ),
  pluck: (o, t, f, d, v) =>
    voice(o, t, f, 0.3, v, [
      ['triangle', 1, 1],
      ['sine', 2, 0.3],
    ]),
  bass: (o, t, f, d, v) =>
    voice(
      o,
      t,
      f,
      Math.max(0.25, d),
      v,
      [
        ['triangle', 1, 1],
        ['sine', 1, 0.6],
      ],
      { lp: 700 },
    ),
};
const DRUM = {
  k: (o, t) => voice(o, t, 130, 0.16, 0.42, [['sine', 1, 1]], { slide: 42 }),
  s: (o, t) => {
    hiss(o, t, 0.11, 0.12, 'bandpass', 1900, 1500, 0.7);
    voice(o, t, 210, 0.07, 0.1, [['triangle', 1, 1]], { slide: 140 });
  },
  j: (o, t) => hiss(o, t, 0.07, 0.045, 'bandpass', 8200, 7600, 5), // sleigh bells
  h: (o, t) => hiss(o, t, 0.035, 0.05, 'highpass', 7500),
  w: (o, t) => voice(o, t, 880, 0.05, 0.1, [['sine', 1, 1]], { slide: 700 }),
  t: (o, t) =>
    voice(
      o,
      t,
      165,
      0.26,
      0.34,
      [
        ['sine', 1, 1],
        ['triangle', 1, 0.3],
      ],
      { slide: 70 },
    ),
};
// Melodies are scale steps, one character group per eighth note. "-" holds, "." rests.
const MAJ = [0, 2, 4, 5, 7, 9, 11],
  MIN = [0, 2, 3, 5, 7, 8, 10],
  DOR = [0, 2, 3, 5, 7, 9, 10],
  HAR = [0, 2, 3, 5, 7, 8, 11], // minor, with a sting in it
  PHR = [0, 1, 3, 5, 7, 8, 10], // dark and heavy
  MIX = [0, 2, 4, 5, 7, 9, 10]; // relaxed, and a little bit rude
const T_TITLE =
    '4 - - 2 4 5|7 - - 5 4 -|5 - 3 5 7 -|6 - - 4 - -|4 - - 2 4 5|6 - 4 6 9 -|7 - 5 7 - 5|8 - - 6 - -|7 - 9 10 - 9|8 - 6 8 - -|9 - 6 4 - 6|7 - 5 - - -|5 - 7 9 - 7|8 - 9 8 6 4|7 - - 4 - 2|0 - - . . .',
  C_TITLE = [0, 5, 3, 4, 0, 2, 3, 4, 3, 4, 2, 5, 3, 4, 0, 0];
const T_DAY =
    '4 . 4 2 4 . 7 .|6 . 4 . 8 6 4 .|5 . 5 4 5 . 9 7|7 . 5 . 3 . 5 .|4 . 4 2 4 . 7 9|8 . 6 4 6 . 8 .|7 5 3 5 7 . 5 .|7 . 4 2 0 . . .|9 - 7 - 5 . 7 .|7 - 5 - 3 . 5 .|4 - 7 - 9 . 7 .|8 - - 6 4 . . .|9 - 7 9 11 - 9 .|10 - 9 7 5 . 7 .|8 . 6 . 8 . 9 .|8 - 6 - 4 . . .',
  C_DAY = [0, 4, 5, 3, 0, 4, 3, 0, 5, 3, 0, 4, 5, 3, 4, 4];
const T_LOW =
    '0 - 2 - 4 - 2 .|5 - 4 2 0 - . .|3 - 5 - 7 - 5 .|4 - - 2 1 - . .|0 - 2 - 4 - 7 .|6 - 4 - 2 - 4 .|5 - 7 5 4 - 2 .|1 - 2 - 4 - . .|7 - 5 - 7 - 8 .|9 - 7 - 4 - . .|7 - 9 7 5 - 4 .|6 - 4 - 1 - . .|3 - 5 7 10 - 9 .|9 - 7 - 4 - 2 .|4 - 2 - 1 - -1 .|0 - - - . . . .',
  C_LOW = [0, 5, 3, 4, 0, 2, 5, 4, 3, 0, 5, 4, 3, 0, 4, 0];
// Every boss has a theme of its own
const T_QUEEN =
    '0 . 0 7 . 6 4 .|0 . 0 4 . 3 2 .|5 . 5 9 . 7 5 .|6 . 8 . 6 . 4 .|0 . 0 7 . 8 9 .|7 . 4 . 2 . 0 .|3 . 5 7 . 5 3 .|4 6 8 6 4 . . .|11 - - 9 7 - 8 9|8 - - 6 4 - . .|9 - - 7 5 - 7 5|4 - 6 8 11 - . .|7 . 7 9 . 8 7 .|6 . 4 . 8 . 6 .|5 . 7 . 9 . 10 .|11 . 8 . 6 . 4 .',
  C_QUEEN = [0, 0, 5, 6, 0, 0, 3, 4, 0, 4, 5, 4, 0, 4, 3, 4];
const T_HORNET =
    '0 1 2 1 0 1 2 4|3 2 1 2 0 . 0 .|0 1 2 1 0 1 2 4|5 4 3 4 2 . 2 .|7 6 5 6 4 5 6 7|8 7 6 7 5 . 4 .|3 4 5 3 4 5 6 4|7 . 6 . 4 . . .|7 . 7 6 7 . 9 .|8 . 7 . 5 . . .|6 . 6 5 6 . 8 .|7 . 6 . 4 . . .|5 6 7 5 6 7 8 6|7 8 9 7 8 9 10 8|11 . 9 . 7 . 6 .|4 6 4 3 1 . . .',
  C_HORNET = [0, 4, 0, 5, 0, 5, 3, 4, 0, 5, 4, 0, 3, 5, 0, 4];
const T_WEAVER =
    '4 - 2 4 - 2|7 - 6 4 - .|5 - 3 5 - 3|6 - 4 1 - .|4 - 2 4 - 7|9 - 8 7 - 5|4 - 3 2 - 1|0 - - . . .|7 - 9 11 - 9|8 - 6 4 - .|7 - 9 11 - 12|11 - - 8 - .|9 - 7 5 - 7|8 - 6 4 - 6|7 - 4 3 - 1|0 - - . . .',
  C_WEAVER = [0, 0, 3, 4, 0, 3, 4, 0, 0, 4, 0, 4, 3, 4, 4, 0];
const T_MANTIS =
    '0 - - 2 3 - 4 -|6 - 4 3 2 - . .|0 - - 2 3 - 4 6|7 - - 6 4 - . .|9 - 7 6 7 - 4 -|6 4 3 2 3 - . .|4 - 3 2 0 2 3 4|0 - - - . . . .|7 . 7 . 9 - 7 6|7 - - 4 - . 3 4|6 . 6 . 7 - 6 4|3 - - 2 - . . .|4 6 7 9 7 6 4 3|4 6 4 3 2 3 2 0|3 - 4 - 6 - 7 -|4 - - - . . . .',
  C_MANTIS = [0, 0, 0, 4, 3, 6, 4, 0, 0, 0, 6, 3, 0, 3, 6, 4];
const T_SARGE =
    '0 . 0 0 4 . 4 .|7 . 4 . 2 - . .|5 . 5 5 4 . 3 .|4 - 2 - 0 - . .|0 . 0 0 4 . 4 .|7 . 9 . 11 - . .|9 8 7 5 4 . 1 .|0 . 4 . 7 . . .|9 . 9 9 8 . 7 .|8 . 6 . 4 - . .|7 . 7 7 6 . 5 .|6 . 4 . 2 - . .|5 . 5 7 9 . 7 .|4 . 4 7 9 . 7 .|8 . 7 . 6 . 5 .|4 4 4 . 4 . . .',
  C_SARGE = [0, 0, 3, 0, 0, 5, 4, 0, 5, 4, 0, 4, 3, 0, 1, 4];
const T_RIME =
    '7 - - 4 - - 5 -|6 - - 4 2 - . .|5 - - 2 - - 3 -|4 - - - 1 - . .|7 - - 9 - - 8 -|11 - 9 - 8 - 6 -|5 - 4 - 2 - 1 -|0 - - - . . . .|9 - - 7 - - 8 -|9 - 11 - 9 - . .|8 - - 6 - - 7 -|8 - 10 - 8 - . .|7 - 8 - 9 - 11 -|13 - 11 - 9 - 8 -|7 - 5 - 6 - 4 -|4 - - - . . . .',
  C_RIME = [0, 4, 3, 4, 0, 6, 3, 0, 5, 0, 4, 6, 0, 3, 3, 4];
const T_TOAD =
    '0 . . 0 2 . 0 .|4 . 2 . 0 . . .|0 . . 0 3 . 4 .|6 . 4 . 2 . . .|7 . . 7 6 . 4 .|5 . 4 . 2 . . .|3 . 2 . 1 . -1 .|0 . . . 0 . . .|4 . . 4 5 . 6 .|7 . . . . . 4 .|5 . . 5 4 . 2 .|3 . . . . . . .|6 . . 6 5 . 4 .|2 . 4 . 2 . 0 .|-1 . 1 . 2 . 1 .|0 . 0 . . . . .',
  C_TOAD = [0, 0, 3, 6, 0, 3, 6, 0, 0, 0, 3, 3, 6, 0, 4, 0];
const T_KING =
    '4 4 5 4 2 . 0 .|4 4 5 4 2 . . .|3 3 4 3 1 . -1 .|0 . 2 . 4 . . .|7 7 8 7 4 . 2 .|5 5 6 5 3 . . .|4 . 3 . 2 . 1 .|0 . 0 . 0 . . .|7 . 9 . 11 . 9 .|8 9 8 7 6 . . .|6 . 8 . 10 . 8 .|7 8 7 6 5 . . .|5 . 7 . 9 . 7 .|4 . 7 . 9 . 7 .|6 6 7 6 5 . 4 .|4 . 4 . 4 . . .',
  C_KING = [0, 0, 4, 0, 0, 3, 4, 0, 0, 4, 4, 3, 3, 0, 1, 4];
const T_BEAR =
    '0 - - . 0 . 1 .|0 - - . -2 - . .|0 - - . 0 . 3 .|2 . 1 . 0 - . .|4 - - . 4 . 5 .|4 - 3 - 1 - . .|0 . 1 . 3 . 4 .|5 - 4 - 1 - . .|7 - - . 7 . 8 .|7 - 5 - 4 - . .|5 - - . 5 . 7 .|5 - 4 - 3 - . .|4 . 5 . 7 . 8 .|9 - 8 - 7 - . .|5 . 4 . 3 . 1 .|0 - - - . . . .',
  C_BEAR = [0, 0, 0, 1, 4, 1, 0, 1, 0, 3, 5, 3, 0, 5, 1, 0];
// Jingle Bells, written by James Pierpont in 1857
const T_XMAS =
    '2 - 2 - 2 - - -|2 - 2 - 2 - - -|2 - 4 - 0 - - 1|2 - - - - - - -|3 - 3 - 3 - - 3|3 - 2 - 2 - 2 2|2 - 1 - 1 - 2 -|1 - - - 4 - - -|2 - 2 - 2 - - -|2 - 2 - 2 - - -|2 - 4 - 0 - - 1|2 - - - - - - -|3 - 3 - 3 - - 3|3 - 2 - 2 - 2 2|4 - 4 - 3 - 1 -|0 - - - - - . .|-3 - 2 - 1 - 0 -|-3 - - - - - -3 -3|-3 - 2 - 1 - 0 -|-2 - - - - - . .|-2 - 3 - 2 - 1 -|-1 - - - - - . .|4 - 4 - 3 - 1 -|2 - - - - - . .|-3 - 2 - 1 - 0 -|-3 - - - - - -3 -|-3 - 2 - 1 - 0 -|-2 - - - - - -2 -|-2 - 3 - 2 - 1 -|4 - 4 - 4 - 4 -|5 - 4 - 3 - 1 -|0 - - - 4 - - -',
  C_XMAS = [0, 0, 0, 0, 3, 0, 1, 4, 0, 0, 0, 0, 3, 0, 4, 0, 0, 0, 0, 3, 1, 4, 4, 0, 0, 0, 0, 3, 1, 4, 4, 0];
// The Flight of the Bumblebee, written by Nikolai Rimsky-Korsakov in 1900. It runs up and down in the smallest steps
// there are, so its numbers count half tones up from A instead of steps of a scale
const BUZZ = {
    A: '7 6 5 4 3 8 7 6',
    B: '7 6 5 4 3 4 5 6',
    C: '7 6 5 4 5 4 3 2',
    D: '3 4 5 6 7 8 7 6',
    E: '3 4 5 6 7 9 10 11',
    F: '15 14 13 12 11 10 9 8',
    G: '3 2 1 0 -1 -2 -3 -4',
  },
  bumble = (list, up = 0) =>
    list.split('').map((k) =>
      BUZZ[k]
        .split(' ')
        .map((n) => +n + up)
        .join(' '),
    );
const T_KEEPER = [
    ...bumble('C', 12),
    ...bumble('FCG'),
    ...bumble('ABABCDCE'),
    ...bumble('ABABCDCE', 5),
    ...bumble('ABAB'),
    ...bumble('CC', 12),
    ...bumble('CDCE'),
  ].join('|'),
  C_KEEPER = [4, 4, 4, 4, 0, 0, 0, 0, 4, 0, 4, 0, 3, 3, 3, 3, 0, 3, 0, 3, 0, 0, 0, 0, 4, 4, 4, 0, 4, 4];
const T_KEITH =
    '4 . 4 5 4 . 2 .|0 . 2 . 4 - . .|5 . 5 6 5 . 3 .|1 . 3 . 5 - . .|4 . 4 5 4 . 7 .|9 . 8 . 7 - 5 .|4 3 2 3 4 . 1 .|0 . 0 . 0 . . .|7 . . 7 6 7 8 .|7 . 5 . 4 - . .|5 . . 5 4 5 6 .|5 . 3 . 1 - . .|2 . 4 . 7 . 4 .|5 . 7 . 9 . 7 .|8 8 7 6 5 4 3 1|0 . -3 . 0 . . .',
  C_KEITH = [0, 0, 3, 4, 0, 5, 4, 0, 0, 0, 3, 4, 0, 3, 4, 0];
const T_MACHINE =
    '0 0 . 0 0 . 3 .|0 0 . 0 1 . . .|0 0 . 0 0 . 4 .|3 . 1 . 0 . . .|0 0 . 0 0 . 7 .|6 . 4 . 3 . 4 .|5 . 4 . 3 . 1 .|0 . 0 . 0 - . .|7 - - . 8 - - .|7 . 6 . 4 - - .|5 - - . 6 - - .|5 . 4 . 3 - - .|7 . 7 . 8 . 9 .|11 . 10 . 8 . 7 .|6 5 4 3 4 3 1 -1|0 . 0 . 0 . . .',
  C_MACHINE = [0, 0, 0, 1, 0, 4, 3, 0, 5, 4, 3, 4, 0, 1, 4, 0];
const SONG = {
  xmas: {
    bpm: 168,
    key: 67,
    sc: MAJ,
    tune: T_XMAS,
    ch: C_XMAS,
    lead: 'box',
    lv: 0.2,
    arp: 'pluck',
    av: 0.045,
    ap: '. . 1 2 . . 1 2',
    bp: '0 . . . 4 . . .',
    pad: 0.03,
    dr: { j: 'x . x . x . x .' },
  },
  title: {
    bpm: 104,
    key: 67,
    sc: MAJ,
    tune: T_TITLE,
    ch: C_TITLE,
    lead: 'box',
    lv: 0.2,
    arp: 'pluck',
    av: 0.055,
    ap: '. 1 2 . 1 2',
    bp: '0 . . . . .',
    pad: 0.035,
    dr: {},
  },
  rest: {
    bpm: 84,
    key: 60,
    sc: MAJ,
    tune: T_TITLE,
    ch: C_TITLE,
    lead: 'marimba',
    lv: 0.13,
    arp: 'box',
    av: 0.03,
    ap: '0 1 2 3 2 1',
    bp: '0 . . . . .',
    pad: 0.045,
    dr: {},
  },
  spring: {
    bpm: 118,
    key: 60,
    sc: MAJ,
    tune: T_DAY,
    ch: C_DAY,
    lead: 'marimba',
    lv: 0.21,
    arp: 'pluck',
    av: 0.05,
    ap: '. 1 . 2 . 1 . 2',
    bp: '0 . . . 4 . . .',
    pad: 0.022,
    dr: { k: 'x . . . x . . .', h: '. . x . . . x x' },
  },
  summer: {
    bpm: 126,
    key: 65,
    sc: MAJ,
    tune: T_DAY,
    ch: C_DAY,
    lead: 'whistle',
    lv: 0.17,
    arp: 'pluck',
    av: 0.06,
    ap: '0 . 2 1 . 2 1 .',
    bp: '0 . 0 . 4 . 4 .',
    pad: 0.022,
    dr: { k: 'x . . x x . . .', s: '. . x . . . x .', h: 'x x x x x x x x', w: '. . . x . . . x' },
  },
  autumn: {
    bpm: 112,
    key: 57,
    sc: DOR,
    tune: T_LOW,
    ch: C_LOW,
    lead: 'reed',
    lv: 0.2,
    arp: 'marimba',
    av: 0.06,
    ap: '0 1 2 1 3 1 2 1',
    bp: '0 . . 0 4 . . .',
    pad: 0.032,
    up: 12,
    dr: { k: 'x . . x . . x .', s: '. . . . x . . .', h: 'x . x . x . x .' },
  },
  night: {
    bpm: 96,
    key: 52,
    sc: MIN,
    tune: T_LOW,
    ch: C_LOW,
    lead: 'box',
    lv: 0.19,
    arp: 'pluck',
    av: 0.055,
    ap: '0 2 1 2 3 2 1 2',
    bp: '0 . . . . . 0 .',
    pad: 0.05,
    up: 12,
    dr: { k: 'x . . . . . . .', h: '. . . . x . . .', w: '. . . . . . x .' },
  },
  snow: {
    bpm: 108,
    key: 62,
    sc: MAJ,
    tune: T_LOW,
    ch: C_LOW,
    lead: 'box',
    lv: 0.2,
    arp: 'marimba',
    av: 0.05,
    ap: '0 2 1 2 3 2 1 2',
    bp: '0 . . . 4 . . .',
    pad: 0.045,
    up: 12,
    dr: { k: 'x . . . . . x .', j: 'x . x . x . x .' },
  },
  // The bosses, by name. See T_QUEEN and the others above
  queen: {
    bpm: 152,
    key: 52,
    sc: MIN,
    tune: T_QUEEN,
    ch: C_QUEEN,
    lead: 'brass',
    lv: 0.24,
    arp: 'pluck',
    av: 0.05,
    ap: '0 2 0 2 1 2 1 2',
    bp: '0 0 7 0 0 0 7 0',
    pad: 0.038,
    up: 12,
    dr: { k: 'x . . x x . . .', s: '. . x . . . x .', t: '. . . . . . x x', h: 'x x x x x x x x' },
  },
  hornet: {
    bpm: 166,
    key: 54,
    sc: HAR,
    tune: T_HORNET,
    ch: C_HORNET,
    lead: 'reed',
    lv: 0.26,
    arp: 'pluck',
    av: 0.045,
    ap: '0 . 2 . 1 . 2 .',
    bp: '0 0 . 0 0 0 . 7',
    pad: 0.024,
    up: 12,
    dr: { k: 'x . . x . . x .', s: '. . x . . . x .', h: 'x x x x x x x x' },
  },
  // a waltz, as if from a very old music box
  weaver: {
    bpm: 138,
    key: 57,
    sc: HAR,
    tune: T_WEAVER,
    ch: C_WEAVER,
    lead: 'box',
    lv: 0.21,
    arp: 'pluck',
    av: 0.055,
    ap: '. 1 2 . 1 2',
    bp: '0 . . 4 . .',
    pad: 0.034,
    up: 12,
    dr: { k: 'x . . . . .', w: '. . x . . x', h: '. x x . x x' },
  },
  mantis: {
    bpm: 144,
    key: 57,
    sc: MIN,
    tune: T_MANTIS,
    ch: C_MANTIS,
    lead: 'whistle',
    lv: 0.22,
    arp: 'marimba',
    av: 0.045,
    ap: '0 . . 2 . . 1 .',
    bp: '0 . . 0 . . 4 .',
    pad: 0.03,
    up: 12,
    dr: { t: 'x . . x . . x x', k: 'x . . . x . . .', w: '. . x . . x . .' },
  },
  // quick march
  sarge: {
    bpm: 126,
    key: 58,
    sc: MAJ,
    tune: T_SARGE,
    ch: C_SARGE,
    lead: 'brass',
    lv: 0.24,
    arp: 'reed',
    av: 0.03,
    ap: '. 1 . 2 . 1 . 2',
    bp: '0 . 4 . 0 . 4 .',
    pad: 0.018,
    dr: { k: 'x . . . x . . .', s: '. . x x . x x x', h: 'x . x . x . x .' },
  },
  rime: {
    bpm: 132,
    key: 62,
    sc: DOR,
    tune: T_RIME,
    ch: C_RIME,
    lead: 'box',
    lv: 0.22,
    arp: 'marimba',
    av: 0.05,
    ap: '0 1 2 3 2 1 2 1',
    bp: '0 . . 0 . . 4 .',
    pad: 0.05,
    dr: { k: 'x . . x . . x .', j: 'x x x x x x x x', t: '. . . . x . . x' },
  },
  // slow, wet and very pleased with itself
  toad: {
    bpm: 104,
    key: 48,
    sc: MIX,
    tune: T_TOAD,
    ch: C_TOAD,
    lead: 'reed',
    lv: 0.3,
    arp: 'pluck',
    av: 0.045,
    ap: '. . 1 . . 2 . 1',
    bp: '0 . 0 . 4 . 0 4',
    pad: 0.016,
    up: 12,
    dr: { k: 'x . . . . . x .', s: '. . . . x . . .', w: '. . x . . . . x' },
  },
  king: {
    bpm: 156,
    key: 60,
    sc: MAJ,
    tune: T_KING,
    ch: C_KING,
    lead: 'whistle',
    lv: 0.22,
    arp: 'reed',
    av: 0.035,
    ap: '. 1 . 2 . 1 . 2',
    bp: '0 . 4 . 0 . 4 .',
    pad: 0.016,
    dr: { k: 'x . . . x . . .', j: '. x . x . x . x', s: '. . x . . . x .' },
  },
  // the ground shakes on every beat
  bear: {
    bpm: 116,
    key: 45,
    sc: PHR,
    tune: T_BEAR,
    ch: C_BEAR,
    lead: 'brass',
    lv: 0.32,
    arp: 'pluck',
    av: 0.05,
    ap: '0 . 0 2 0 . 1 .',
    bp: '0 . 0 . 0 0 . 0',
    pad: 0.045,
    up: 12,
    dr: { k: 'x . . . x . . .', t: 'x . . x . . x x', s: '. . . . x . . .', h: 'x . x . x . x .' },
  },
  // raw: the tune is in half tones
  keeper: {
    bpm: 320,
    key: 57,
    sc: HAR,
    raw: true,
    tune: T_KEEPER,
    ch: C_KEEPER,
    lead: 'reed',
    lv: 0.27,
    arp: 'pluck',
    av: 0.075,
    ap: '. . 1 . . . 2 .',
    bp: '0 . . . 4 . . .',
    pad: 0.03,
    up: 12,
    dr: { k: 'x . . . x . . .', h: '. . x . . . x .', s: '. . . . x . . x' },
  },
  // a very large man in slippers
  keith: {
    bpm: 138,
    key: 53,
    sc: MAJ,
    tune: T_KEITH,
    ch: C_KEITH,
    lead: 'reed',
    lv: 0.3,
    arp: 'marimba',
    av: 0.06,
    ap: '. . 1 . . . 2 .',
    bp: '0 . . . 4 . . .',
    pad: 0.012,
    up: 12,
    dr: { k: 'x . . . x . . .', w: '. . x . . . x x', s: '. . . . x . . .', j: '. x . x . x . x' },
  },
  // everything that can rattle does
  machine: {
    bpm: 158,
    key: 40,
    sc: PHR,
    tune: T_MACHINE,
    ch: C_MACHINE,
    lead: 'brass',
    lv: 0.34,
    arp: 'pluck',
    av: 0.055,
    ap: '0 2 0 1 0 2 1 2',
    bp: '0 0 . 0 0 . 0 .',
    pad: 0.04,
    up: 12,
    dr: {
      k: 'x . x . x . x .',
      t: '. . . x . . x x',
      s: '. . . . x . . .',
      h: 'x x x x x x x x',
      w: '. x . . . x . .',
    },
  },
  // the village when it is dark: the title song, gone wrong
  dread: {
    bpm: 76,
    key: 57,
    sc: HAR,
    tune: T_WEAVER,
    ch: C_WEAVER,
    lead: 'box',
    lv: 0.15,
    arp: 'reed',
    av: 0.022,
    ap: '. . 2 . . 1',
    bp: '0 . . . . .',
    pad: 0.055,
    up: 12,
    dr: { t: 'x . . . . .' },
  },
  // and a day out in it. The drum is a heartbeat
  dark: {
    bpm: 118,
    key: 45,
    sc: PHR,
    tune: T_LOW,
    ch: C_LOW,
    lead: 'reed',
    lv: 0.2,
    arp: 'pluck',
    av: 0.05,
    ap: '0 . 2 . 1 . 2 .',
    bp: '0 0 . . 0 0 . .',
    pad: 0.05,
    up: 12,
    dr: { k: 'x x . . . . . .', t: '. . . . x . . .', w: '. . . . . . x .' },
  },
  // nearly nothing, while a boss is on its way
  hush: {
    bpm: 66,
    key: 40,
    sc: MIN,
    tune: '. . . . . . . .',
    ch: [0],
    lead: 'box',
    lv: 0,
    arp: 'pluck',
    av: 0,
    ap: '. . . . . . . .',
    bp: '0 . . . . . . .',
    pad: 0.03,
    dr: { k: 'x . x . . . . .' },
  },
};
for (const k in SONG) {
  const s = SONG[k];
  s.m = s.tune.split('|').map((b) => b.split(' '));
  s.n = s.m[0].length;
  for (const p of ['ap', 'bp']) s[p] = s[p].split(' ');
  for (const d in s.dr) s.dr[d] = s.dr[d].split(' ');
}
// one note of the tune, which might not be in the scale
const sung = (s, d) => (s.raw ? s.key + d : tone(s, d));
const tone = (s, d) => s.key + s.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
let now_ = null;
const wantSong = () =>
  cutscene.now?.show.song ||
  (mode === 'day' || mode === 'pause'
    ? G && G.boss
      ? cutscene.quiet || G.boss.low
        ? 'hush'
        : G.boss.kind
      : R.night
        ? 'dark'
        : { 1: 'spring', 4: 'summer', 6: 'autumn', 9: 'night', 11: 'snow' }[biome().from]
    : night.is()
      ? 'dread'
      : mode === 'home'
        ? CHRISTMAS
          ? 'xmas'
          : 'title'
        : 'rest');
function playStep(p, t, len) {
  const s = p.s,
    b = Math.floor(p.i / s.n) % s.m.length,
    k = p.i % s.n,
    c = s.ch[b],
    o = p.g,
    x = s.m[b][k],
    loop = Math.floor(p.i / s.n / s.m.length);
  if (x !== '.' && x !== '-') {
    let h = 1;
    while (k + h < s.n && s.m[b][k + h] === '-') h++;
    INS[s.lead](o, t + rnd(0.006), midi(sung(s, +x) + (s.up || 0)), h * len, s.lv * (k === 0 ? 1.1 : 0.92));
    if (loop % 2 && h > 1) INS[s.lead](o, t, midi(tone(s, +x - 2) + (s.up || 0)), h * len, s.lv * 0.4);
  }
  const a = s.ap[k];
  if (a !== '.')
    INS[s.arp](
      o,
      t + rnd(0.008),
      midi(tone(s, c + [0, 2, 4, 7][a]) + (s.key > 62 ? 0 : 12) - (tone(s, c) > s.key + 7 ? 12 : 0)),
      len,
      s.av,
    );
  const q = s.bp[k];
  if (q !== '.')
    INS.bass(
      o,
      t,
      midi(tone(s, c + +q) - (s.key > 58 ? 24 : 12) - (tone(s, c) > s.key + 7 ? 12 : 0)),
      len * (s.n === 6 ? 4 : 1.6),
      0.2,
    );
  if (k === 0)
    for (const j of [0, 2, 4])
      INS.pad(o, t, midi(tone(s, c + j) - (tone(s, c) > s.key + 7 ? 12 : 0)), len * s.n, s.pad);
  for (const d in s.dr) if (s.dr[d][k] === 'x') DRUM[d](o, t);
}
function pump(ahead = 0.28) {
  if (!ac || ac.state === 'suspended') return;
  const w = wantSong(),
    t = ac.currentTime;
  if (!now_ || now_.k !== w) {
    if (now_) {
      now_.g.gain.setTargetAtTime(0, t, 0.18);
      const o = now_.g;
      setTimeout(() => o.disconnect(), 2500);
    }
    const g = ac.createGain();
    g.gain.value = 1;
    g.connect(bus.mus);
    now_ = { k: w, s: SONG[w], g, i: 0, t: t + (now_ ? 0.35 : 0.08) };
  }
  if (now_.t < t) now_.t = t + 0.05;
  while (now_.t < t + ahead) {
    // quicker at the end of a day, and when a boss loses its temper
    const rush = mode !== 'day' || !G ? 1 : G.boss ? 1 + 0.09 * (G.boss.rage || 0) : G.t < 8 ? 1.18 : 1,
      len = 30 / (now_.s.bpm * rush);
    playStep(now_, now_.t, len);
    now_.i++;
    now_.t += len;
  }
}
const on = () => ac && !M.mute && ac.state === 'running',
  seq = (ins, ns, gap, v, d = 0.3) =>
    ns.forEach((n, i) => INS[ins](bus.fx, ac.currentTime + i * gap, midi(n), d, v));
const PENTA = [0, 2, 4, 7, 9];
let rising = null; // the build-up under a spinning reel
const sfx = Object.fromEntries(
  Object.entries({
    gather(t, k) {
      combo = t - comboT < 2.2 ? combo + 1 : 0;
      comboT = t;
      const n = Math.min(combo, 14),
        m = 72 + PENTA[n % 5] + 12 * Math.floor(n / 5);
      if (k === 'gold') {
        seq('box', [79, 83, 86, 91, 95], 0.055, 0.2);
        hiss(bus.fx, t, 0.5, 0.03, 'highpass', 5000, 9000);
      } else if (k === 'bell') {
        for (const [x, l] of [
          [1, 0.2],
          [2.76, 0.09],
          [5.4, 0.04],
        ])
          voice(bus.fx, t, 660 * x, 1.3, l, [['sine', 1, 1]]);
        seq('whistle', [84, 88], 0.12, 0.09, 0.1);
      } else {
        INS.marimba(bus.fx, t, midi(m), 0.2, 0.2);
        voice(bus.fx, t + 0.03, midi(m + 12), 0.12, 0.05, [['sine', 1, 1]]);
      }
    },
    comb(t) {
      seq('box', [84, 91], 0.07, 0.17);
      voice(bus.fx, t, midi(96), 0.18, 0.05, [['triangle', 1, 1]]);
    },
    // ---- opening a crate ----
    whoosh(t) {
      hiss(bus.fx, t, 0.3, 0.42, 'bandpass', 2400, 320, 0.8, 0.2);
    },
    land(t) {
      voice(bus.fx, t, 96, 0.55, 0.75, [['sine', 1, 1]], { slide: 32 });
      voice(bus.fx, t, 210, 0.1, 0.3, [['triangle', 1, 1]], { slide: 95 });
      hiss(bus.fx, t, 0.2, 0.45, 'lowpass', 1400, 160, 0.7);
      for (const [d, v] of [
        [0.13, 0.13],
        [0.21, 0.06],
      ])
        voice(bus.fx, t + d, 260, 0.05, v, [['triangle', 1, 1]], { slide: 140 });
    },
    keyin(t) {
      for (const [d, f] of [
        [0.06, 4300],
        [0.13, 3400],
      ])
        hiss(bus.fx, t + d, 0.035, 0.28, 'bandpass', f, f * 0.8, 5);
      voice(bus.fx, t + 0.13, 1250, 0.05, 0.08, [['triangle', 1, 1]], { slide: 900 });
    },
    // each turn of the key is a heavy ratchet and a higher note
    notch(t, n) {
      for (let i = 0; i < 3; i++) hiss(bus.fx, t + i * 0.034, 0.02, 0.3, 'bandpass', 3000 - i * 350, 2200, 4);
      voice(bus.fx, t + 0.09, 170 + n * 12, 0.2, 0.55, [['triangle', 1, 1]], { slide: 62 });
      hiss(bus.fx, t + 0.09, 0.09, 0.26, 'lowpass', 1800, 500, 0.8);
      for (const k of [0, 7]) INS.box(bus.fx, t + 0.09, midi([67, 71, 74][n] + k), 0.3, 0.17 + n * 0.03);
    },
    // paper and ribbon, for presents
    rustle(t) {
      for (let i = 0; i < 4; i++) hiss(bus.fx, t + i * 0.05, 0.05, 0.12, 'highpass', 2600 + i * 500, 5200);
    },
    tug(t, n) {
      hiss(bus.fx, t, 0.2, 0.26, 'bandpass', 900, 4200, 1.2, 0.05);
      voice(bus.fx, t + 0.12, 200, 0.16, 0.3, [['triangle', 1, 1]], { slide: 90 });
      for (const k of [0, 4, 7]) INS.box(bus.fx, t + 0.1 + k * 0.012, midi([72, 77, 79][n] + k), 0.3, 0.13);
    },
    strain(t) {
      hiss(bus.fx, t, 0.12, 0.34, 'bandpass', 160, 900, 0.8, 0.36);
      voice(bus.fx, t, 70, 0.1, 0.34, [['sawtooth', 1, 1]], { a: 0.36, lp: 420, slide: 190 });
    },
    burst(t) {
      voice(bus.fx, t, 170, 0.8, 0.8, [['sine', 1, 1]], { slide: 28 });
      hiss(bus.fx, t, 0.5, 0.42, 'bandpass', 500, 6000, 0.6);
      hiss(bus.fx, t + 0.05, 1.3, 0.07, 'highpass', 6000, 9500);
      seq('box', [67, 74, 79, 83, 86, 91, 95], 0.035, 0.15);
      for (const n of [55, 62, 67]) INS.brass(bus.fx, t + 0.02, midi(n), 0.5, 0.17);
    },
    // one card passing the marker: a wooden click, a note for the rarer ones, and a heartbeat as it slows
    reel(t, [slow, rank]) {
      hiss(bus.fx, t, 0.016, 0.2 + 0.16 * slow, 'bandpass', 2700 - 900 * slow, 1700, 3);
      voice(bus.fx, t, 760 - 330 * slow, 0.035 + 0.03 * slow, 0.11 + 0.14 * slow, [['triangle', 1, 1]], {
        slide: 330,
      });
      if (rank)
        INS.box(bus.fx, t, midi([0, 76, 81, 86, 93][rank]), 0.2, (0.02 + 0.09 * slow) * (rank > 2 ? 1.5 : 1));
      if (slow > 0.6) voice(bus.fx, t, 82, 0.24, 0.45 * (slow - 0.35), [['sine', 1, 1]], { slide: 40 });
    },
    // tension that builds under the whole spin
    swell(t, dur) {
      const e = ac.createGain(),
        f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(180, t);
      f.frequency.exponentialRampToValueAtTime(1500, t + dur);
      e.gain.setValueAtTime(0.0001, t);
      e.gain.linearRampToValueAtTime(0.028, t + dur * 0.45);
      e.gain.linearRampToValueAtTime(0.1, t + dur);
      e.gain.linearRampToValueAtTime(0.0001, t + dur + 0.05);
      f.connect(e).connect(bus.fx);
      for (const [n, d] of [
        [43, -7],
        [43, 7],
        [50, 0],
        [55, 4],
      ]) {
        const o = ac.createOscillator();
        o.type = 'sawtooth';
        o.detune.setValueAtTime(d, t);
        o.frequency.setValueAtTime(midi(n), t);
        o.frequency.setValueAtTime(midi(n), t + dur * 0.6);
        o.frequency.linearRampToValueAtTime(midi(n + 2), t + dur);
        o.connect(f);
        o.start(t);
        o.stop(t + dur + 0.1);
      }
      rising = e;
    },
    hush(t) {
      if (!rising) return;
      rising.gain.cancelScheduledValues(t);
      rising.gain.setTargetAtTime(0, t, 0.04);
      rising = null;
    },
    snap(t) {
      hiss(bus.fx, t, 0.05, 0.45, 'bandpass', 2600, 1200, 2);
      voice(bus.fx, t, 300, 0.24, 0.42, [['triangle', 1, 1]], { slide: 70 });
      voice(bus.fx, t, 66, 0.4, 0.4, [['sine', 1, 1]], { slide: 36 });
    },
    // climbing through the rarities, one chord each
    climb(t, i) {
      DRUM.k(bus.fx, t);
      const root = [60, 62, 65, 69, 72][i];
      for (const n of [0, 4, 7]) INS.brass(bus.fx, t, midi(root + n), 0.2, 0.13 + i * 0.025);
      INS.box(bus.fx, t, midi(root + 24), 0.3, 0.16 + i * 0.02);
      hiss(bus.fx, t, 0.12, 0.1 + i * 0.03, 'bandpass', 1800 + i * 500, 4200, 1);
    },
    jackpot(t, n) {
      voice(bus.fx, t, 130, 0.5, 0.5 + n * 0.08, [['sine', 1, 1]], { slide: 34 });
      hiss(bus.fx, t, 0.5 + n * 0.45, 0.07 + n * 0.018, 'highpass', 4200, 8800);
      seq('box', [72, 76, 79, 84, 88, 91, 96, 100].slice(0, 4 + n), 0.07, 0.2);
      for (const k of [60, 64, 67, 72]) INS.pad(bus.fx, t, midi(k), 0.8 + n * 0.5, 0.05 + n * 0.012);
      if (n > 1) seq('whistle', [84, 88, 91, 96], 0.12, 0.09, 0.22);
      if (n > 2) {
        seq('brass', [67, 72, 76, 79, 76, 79, 84], 0.13, 0.3, 0.32);
        seq('marimba', [48, 48, 55, 55, 48, 55, 60], 0.13, 0.26);
      }
      if (n > 3) setTimeout(() => on() && seq('box', [84, 88, 91, 96, 100, 103, 108], 0.06, 0.18), 950);
    },
    // honey filling one cell of the comb
    cell(t) {
      voice(bus.fx, t, 260, 0.13, 0.3, [['sine', 1, 1]], { slide: 720 });
      seq('box', [84, 91], 0.09, 0.2);
    },
    // a small crackle, a stinger being fired, and a thump on the ground
    zap(t) {
      for (let i = 0; i < 4; i++)
        hiss(bus.fx, t + i * 0.028, 0.025, 0.24, 'bandpass', 5200 - i * 700, 2600, 3);
      voice(bus.fx, t, 1500, 0.12, 0.06, [['sawtooth', 1, 1]], { slide: 260, lp: 3600 });
    },
    dart(t) {
      hiss(bus.fx, t, 0.1, 0.16, 'bandpass', 3600, 1800, 1.4, 0.01);
      voice(bus.fx, t, 980, 0.07, 0.05, [['triangle', 1, 1]], { slide: 520 });
    },
    thump(t) {
      voice(bus.fx, t, 120, 0.26, 0.42, [['sine', 1, 1]], { slide: 44 });
      hiss(bus.fx, t, 0.12, 0.22, 'lowpass', 1100, 260, 0.7);
    },
    pop(t) {
      voice(bus.fx, t, 420, 0.09, 0.22, [['triangle', 1, 1]], { slide: 120 });
      hiss(bus.fx, t + 0.02, 0.35, 0.09, 'highpass', 3000, 7000);
    },
    // the better the prize, the longer the tune
    prize(t, tier) {
      const n = ['common', 'rare', 'epic', 'legendary', 'mythic'].indexOf(tier);
      seq('box', [72, 76, 79, 84, 88, 91, 96].slice(0, 3 + n), 0.085, 0.2);
      if (n > 1) seq('whistle', [84, 88, 91], 0.14, 0.08, 0.25);
      if (n > 2) hiss(bus.fx, t, 0.9, 0.05, 'highpass', 4000, 9000);
    },
    // two fingers in the mouth
    toot(t) {
      voice(bus.fx, t, 1500, 0.12, 0.14, [['sine', 1, 1]], { slide: 2300 });
      voice(bus.fx, t + 0.13, 2300, 0.2, 0.15, [['sine', 1, 1]], { slide: 1500 });
      hiss(bus.fx, t, 0.3, 0.04, 'bandpass', 2400, 3000, 2, 0.02);
    },
    // ---- visitors ----
    rocket(t) {
      hiss(bus.fx, t, 1.1, 0.34, 'bandpass', 420, 1900, 0.7, 0.12);
      voice(bus.fx, t, 90, 1, 0.22, [['sawtooth', 1, 1]], { slide: 260, lp: 900, a: 0.1 });
      voice(bus.fx, t + 0.35, 1300, 0.7, 0.05, [['sine', 1, 1]], { slide: 2300 });
    },
    psst(t) {
      hiss(bus.fx, t, 0.05, 0.12, 'highpass', 3800, 5200);
      hiss(bus.fx, t + 0.08, 0.34, 0.16, 'highpass', 5200, 7600, 0.7, 0.04);
    },
    // 0 asks something, 1 is happy and 2 is not
    quack(t, how = 0) {
      const say = how === 1 ? [430, 520, 640] : how === 2 ? [560, 430, 520, 400] : [400, 520];
      say.forEach((f, i) =>
        voice(
          bus.fx,
          t + i * (how === 2 ? 0.17 : 0.15),
          f,
          0.13,
          0.2,
          [
            ['sawtooth', 1, 0.7],
            ['square', 1.01, 0.4],
          ],
          { slide: f * (how === 2 ? 0.6 : 0.78), lp: 1700 },
        ),
      );
    },
    ribbit(t) {
      for (const [d, f] of [
        [0, 150],
        [0.17, 210],
      ])
        for (let i = 0; i < 4; i++)
          voice(bus.fx, t + d + i * 0.026, f + i * 9, 0.03, 0.26, [['sawtooth', 1, 1]], { lp: 1300 });
    },
    giggle(t) {
      for (let i = 0; i < 7; i++)
        voice(
          bus.fx,
          t + i * 0.115,
          310 - i * 13 + (i % 2) * 26,
          0.075,
          0.24,
          [
            ['sawtooth', 1, 0.6],
            ['triangle', 2, 0.5],
          ],
          { slide: 210 - i * 8, lp: 1900 },
        );
    },
    // somebody big is coming
    champ(t) {
      voice(
        bus.fx,
        t,
        98,
        0.5,
        0.3,
        [
          ['sawtooth', 1, 0.6],
          ['square', 0.5, 0.4],
        ],
        { slide: 73, lp: 900 },
      );
      seq('marimba', [43, 43, 46, 50], 0.13, 0.3, 0.04);
      hiss(bus.fx, t, 0.5, 0.1, 'bandpass', 300, 1400, 0.9, 0.3);
    },
    // and is on the floor
    win2(t) {
      voice(bus.fx, t, 140, 0.4, 0.34, [['sine', 1, 1]], { slide: 42 });
      seq('box', [67, 71, 74, 79, 83], 0.07, 0.2, 0.08);
    },
    // two cards rush together, meet, and turn into something better
    fuse(t) {
      hiss(bus.fx, t, 0.75, 0.16, 'bandpass', 400, 5200, 1.2, 0.6);
      voice(bus.fx, t + 0.72, 95, 0.5, 0.4, [['sine', 1, 1]], { slide: 40 });
      hiss(bus.fx, t + 0.72, 0.5, 0.2, 'highpass', 2600, 7000);
      seq('box', [67, 72, 76, 79, 84, 88], 0.075, 0.2, 0.76);
      seq('whistle', [79, 84, 91], 0.13, 0.08, 1.0);
    },
    // the honeycomb wave between pages
    sweep(t) {
      hiss(bus.fx, t, 0.55, 0.12, 'bandpass', 500, 2600, 0.9, 0.2);
      seq('marimba', [60, 64, 67, 72], 0.07, 0.08);
    },
    dash(t) {
      hiss(bus.fx, t, 0.26, 0.3, 'bandpass', 500, 3600, 1.1, 0.02);
      voice(
        bus.fx,
        t,
        170,
        0.24,
        0.12,
        [
          ['sawtooth', 1, 0.5],
          ['sawtooth', 1.01, 0.5],
        ],
        { slide: 340, lp: 1800 },
      );
    },
    hit(t) {
      hiss(bus.fx, t, 0.07, 0.32, 'bandpass', 2400, 900, 0.8);
      voice(bus.fx, t, 240, 0.12, 0.3, [['triangle', 1, 1]], { slide: 75 });
    },
    // a snowball or an icicle coming apart
    smash(t) {
      hiss(bus.fx, t, 0.22, 0.34, 'bandpass', 3200, 900, 0.7);
      voice(bus.fx, t, 190, 0.12, 0.26, [['triangle', 1, 1]], { slide: 60 });
      for (const [d, f] of [
        [0.02, 2900],
        [0.07, 3700],
      ])
        voice(bus.fx, t + d, f, 0.12, 0.035, [['sine', 1, 1]]);
    },
    // ---- the scenes before a boss ----
    // the name lands
    slam(t) {
      voice(bus.fx, t, 88, 0.95, 0.8, [['sine', 1, 1]], { slide: 30 });
      hiss(bus.fx, t, 0.34, 0.5, 'lowpass', 2600, 180, 0.7);
      for (const [n, v] of [
        [38, 0.24],
        [45, 0.2],
        [50, 0.17],
        [57, 0.1],
      ])
        INS.brass(bus.fx, t + 0.015, midi(n), 0.95, v);
      hiss(bus.fx, t + 0.02, 1.3, 0.1, 'highpass', 6500, 3500);
    },
    // power gathering underneath it
    charge(t) {
      voice(
        bus.fx,
        t,
        70,
        1.5,
        0.16,
        [
          ['sawtooth', 1, 0.7],
          ['sawtooth', 1.01, 0.7],
        ],
        { a: 0.5, lp: 700, slide: 150 },
      );
      hiss(bus.fx, t, 1.5, 0.12, 'bandpass', 300, 1500, 1.2, 0.6);
    },
    flyby(t) {
      voice(
        bus.fx,
        t,
        172,
        0.95,
        0.12,
        [
          ['sawtooth', 1, 1],
          ['sawtooth', 1.03, 0.6],
        ],
        { a: 0.45, lp: 1300, vib: 0.05, slide: 260 },
      );
    },
    squeak(t) {
      for (let i = 0; i < 3; i++)
        voice(bus.fx, t + i * 0.2, 1250 - i * 170, 0.17, 0.09, [['triangle', 1, 1]], {
          vib: 0.05,
          slide: 830 - i * 130,
        });
    },
    thunder(t) {
      hiss(bus.fx, t, 1.5, 0.5, 'lowpass', 900, 90, 0.7);
      voice(bus.fx, t, 58, 1.2, 0.4, [['sine', 1, 1]], { slide: 28 });
    },
    rumble(t) {
      for (let i = 0; i < 5; i++)
        voice(
          bus.fx,
          t + i * 0.13,
          70 - i * 4,
          0.2,
          0.34,
          [
            ['sawtooth', 1, 0.6],
            ['sine', 1, 1],
          ],
          { lp: 320, slide: 44 },
        );
    },
    burp(t) {
      for (let i = 0; i < 9; i++)
        voice(bus.fx, t + i * 0.045, 118 - i * 3 + (i % 2) * 16, 0.07, 0.36, [['sawtooth', 1, 1]], {
          lp: 620,
          slide: 74,
        });
    },
    pour(t) {
      for (let i = 0; i < 8; i++)
        voice(bus.fx, t + i * 0.085, 700 + ((i * 7) % 5) * 130, 0.07, 0.05, [['sine', 1, 1]], {
          slide: 1300,
        });
      hiss(bus.fx, t, 0.8, 0.05, 'highpass', 4200, 3600);
    },
    boing(t) {
      voice(bus.fx, t, 150, 0.4, 0.32, [['triangle', 1, 1]], { vib: 0.09, slide: 420 });
    },
    // boots in step
    march(t) {
      for (let i = 0; i < 2; i++) DRUM.s(bus.fx, t + i * 0.13);
      DRUM.k(bus.fx, t);
    },
    ice(t) {
      seq('box', [91, 86, 88, 83, 79], 0.07, 0.07);
      hiss(bus.fx, t, 0.8, 0.06, 'highpass', 5000, 9000);
    },
    // ---- bigger bosses ----
    slash(t) {
      hiss(bus.fx, t, 0.16, 0.42, 'bandpass', 5200, 1400, 1.1, 0.01);
      voice(bus.fx, t, 1700, 0.12, 0.05, [['triangle', 1, 1]], { slide: 500 });
    },
    whistle(t) {
      for (const d of [0, 0.16])
        voice(bus.fx, t + d, 2350, d ? 0.42 : 0.1, 0.13, [['sine', 1, 1]], { vib: 0.03 });
    },
    lick(t) {
      voice(bus.fx, t, 240, 0.16, 0.34, [['sine', 1, 1]], { slide: 820 });
      voice(bus.fx, t + 0.17, 700, 0.2, 0.2, [['sine', 1, 1]], { slide: 190 });
      hiss(bus.fx, t, 0.1, 0.16, 'lowpass', 2400, 700);
    },
    growl(t) {
      voice(
        bus.fx,
        t,
        92,
        0.75,
        0.42,
        [
          ['sawtooth', 1, 1],
          ['sawtooth', 1.02, 0.7],
        ],
        { a: 0.08, lp: 520, slide: 58, vib: 0.09 },
      );
    },
    splat(t) {
      hiss(bus.fx, t, 0.16, 0.34, 'lowpass', 1500, 260, 0.8);
      voice(bus.fx, t, 210, 0.16, 0.32, [['sine', 1, 1]], { slide: 70 });
    },
    gale(t) {
      hiss(bus.fx, t, 1.1, 0.24, 'bandpass', 420, 1300, 1.6, 0.35);
      hiss(bus.fx, t + 0.1, 1, 0.07, 'highpass', 3000, 6000, 1, 0.4);
    },
    shard(t) {
      voice(bus.fx, t, 1900, 0.1, 0.06, [['triangle', 1, 1]], { slide: 2700 });
      hiss(bus.fx, t, 0.09, 0.08, 'highpass', 5000, 8000);
    },
    clank(t) {
      for (const [f, l] of [
        [1250, 0.16],
        [1890, 0.1],
        [2730, 0.06],
      ])
        voice(bus.fx, t, f, 0.22, l, [['triangle', 1, 1]]);
      hiss(bus.fx, t, 0.05, 0.25, 'highpass', 3000);
    },
    kill(t) {
      voice(
        bus.fx,
        t,
        900,
        0.2,
        0.12,
        [
          ['square', 1, 0.4],
          ['triangle', 1, 0.6],
        ],
        { slide: 160, lp: 2600 },
      );
      hiss(bus.fx, t, 0.16, 0.2, 'lowpass', 2600, 300);
      seq('box', [84, 91], 0.06, 0.13);
    },
    lose(t) {
      voice(
        bus.fx,
        t,
        430,
        0.3,
        0.14,
        [
          ['sawtooth', 1, 0.5],
          ['sawtooth', 1.03, 0.5],
        ],
        { slide: 110, lp: 1500 },
      );
      voice(bus.fx, t, 120, 0.16, 0.24, [['sine', 1, 1]], { slide: 55 });
    },
    aim(t) {
      voice(
        bus.fx,
        t,
        75,
        0.6,
        0.26,
        [
          ['sawtooth', 1, 0.6],
          ['sawtooth', 1.02, 0.6],
        ],
        { a: 0.25, slide: 190, lp: 900, vib: 0.12 },
      );
    },
    rush(t) {
      hiss(bus.fx, t, 0.5, 0.36, 'bandpass', 280, 1900, 0.9, 0.05);
      voice(bus.fx, t, 150, 0.5, 0.2, [['sawtooth', 1, 1]], { slide: 80, lp: 900 });
    },
    boss(t) {
      voice(
        bus.fx,
        t,
        150,
        0.26,
        0.5,
        [
          ['sine', 1, 1],
          ['triangle', 1, 0.4],
        ],
        { slide: 42 },
      );
      hiss(bus.fx, t, 0.12, 0.36, 'bandpass', 1500, 500, 0.7);
    },
    hatch(t) {
      voice(bus.fx, t, 900, 0.08, 0.07, [['sine', 1, 1]], { slide: 1500 });
    },
    goal() {
      seq('box', [76, 79, 84], 0.09, 0.2);
    },
    tick(t) {
      voice(bus.fx, t, 1300, 0.05, 0.13, [['sine', 1, 1]], { slide: 900 });
    },
    day() {
      seq('marimba', [67, 72, 76, 79], 0.09, 0.22);
      setTimeout(() => on() && seq('box', [84, 88, 91], 0, 0.12), 380);
    },
    win() {
      seq('brass', [67, 67, 67, 72, 76, 79, 84], 0.14, 0.24, 0.3);
      setTimeout(() => on() && seq('box', [84, 88, 91, 96], 0.08, 0.16), 1000);
    },
    over() {
      seq('reed', [67, 65, 63, 58], 0.24, 0.26, 0.4);
      voice(bus.fx, ac.currentTime + 0.96, midi(36), 0.9, 0.3, [['triangle', 1, 1]]);
    },
    click(t) {
      voice(
        bus.fx,
        t,
        620,
        0.045,
        0.14,
        [
          ['sine', 1, 1],
          ['triangle', 2, 0.3],
        ],
        { slide: 430 },
      );
    },
    pick() {
      seq('box', [72, 76, 79, 84], 0.055, 0.18);
    },
    buy() {
      seq('marimba', [79, 84], 0.07, 0.2);
    },
  }).map(([k, f]) => [
    k,
    (a) => {
      if (on()) f(ac.currentTime, a);
    },
  ]),
);
// quiet wing buzz that follows how fast the swarm is moving
let hum = null,
  air = null;
function buzz() {
  if (!on()) return;
  if (!air) {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      n = ac.createGain();
    s.buffer = bus.noise;
    s.loop = true;
    f.type = 'bandpass';
    f.Q.value = 0.5;
    n.gain.value = 0;
    s.connect(f).connect(n).connect(bus.fx);
    s.start();
    air = { f, n };
  }
  // rain patter and wind
  const w = mode === 'day' ? wx() : '',
    now = ac.currentTime;
  air.f.frequency.setTargetAtTime(w === 'wind' ? 420 + 180 * Math.sin(now * 0.9) : 4200, now, 0.2);
  air.n.gain.setTargetAtTime(w === 'rain' ? 0.045 : w === 'wind' ? 0.07 : 0, now, 0.3);
  if (!hum) {
    const g = ac.createGain(),
      f = ac.createBiquadFilter(),
      o = [0, 9, -11].map((d) => {
        const o = ac.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = 165;
        o.detune.value = d;
        o.connect(f);
        o.start();
        return o;
      });
    f.type = 'lowpass';
    f.frequency.value = 620;
    g.gain.value = 0;
    f.connect(g).connect(bus.fx);
    hum = { g, o };
  }
  const d = mode === 'day' && G && G.intro <= 0,
    v = d ? Math.min(1, Math.hypot(G.tx - G.x, G.ty - G.y) / 60) : 0;
  hum.g.gain.setTargetAtTime(d ? 0.007 + 0.013 * v + (G.dash > 0 ? 0.03 : 0) : 0, ac.currentTime, 0.08);
  for (const o of hum.o)
    o.frequency.setTargetAtTime(150 + 45 * v + (d && G.dash > 0 ? 80 : 0), ac.currentTime, 0.08);
}
function wake() {
  try {
    if (!ac) audioInit(new AudioContext());
    if (ac.state === 'suspended' && !document.hidden) ac.resume().then(heard, () => {});
    else heard();
  } catch {}
}
const heard = () => {
  const h = $('tapm');
  if (h && ac && ac.state === 'running') h.hidden = true;
};
for (const n of ['pointerdown', 'pointerup', 'keydown']) addEventListener(n, wake, true);
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button') && e.target.closest('#ov,#pause,#home')) sfx.click();
  },
  true,
);
document.addEventListener('visibilitychange', () => {
  if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {});
});
setInterval(() => {
  pump();
  buzz();
}, 60);
