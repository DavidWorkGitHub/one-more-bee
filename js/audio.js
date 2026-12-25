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
  bus.mus.gain.setTargetAtTime(M.music === false ? 0 : (mode === 'pause' ? 0.3 : 0.62) * M.vm, t, 0.15);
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
  DOR = [0, 2, 3, 5, 7, 9, 10];
const T_TITLE =
    '4 - - 2 4 5|7 - - 5 4 -|5 - 3 5 7 -|6 - - 4 - -|4 - - 2 4 5|6 - 4 6 9 -|7 - 5 7 - 5|8 - - 6 - -|7 - 9 10 - 9|8 - 6 8 - -|9 - 6 4 - 6|7 - 5 - - -|5 - 7 9 - 7|8 - 9 8 6 4|7 - - 4 - 2|0 - - . . .',
  C_TITLE = [0, 5, 3, 4, 0, 2, 3, 4, 3, 4, 2, 5, 3, 4, 0, 0];
const T_DAY =
    '4 . 4 2 4 . 7 .|6 . 4 . 8 6 4 .|5 . 5 4 5 . 9 7|7 . 5 . 3 . 5 .|4 . 4 2 4 . 7 9|8 . 6 4 6 . 8 .|7 5 3 5 7 . 5 .|7 . 4 2 0 . . .|9 - 7 - 5 . 7 .|7 - 5 - 3 . 5 .|4 - 7 - 9 . 7 .|8 - - 6 4 . . .|9 - 7 9 11 - 9 .|10 - 9 7 5 . 7 .|8 . 6 . 8 . 9 .|8 - 6 - 4 . . .',
  C_DAY = [0, 4, 5, 3, 0, 4, 3, 0, 5, 3, 0, 4, 5, 3, 4, 4];
const T_LOW =
    '0 - 2 - 4 - 2 .|5 - 4 2 0 - . .|3 - 5 - 7 - 5 .|4 - - 2 1 - . .|0 - 2 - 4 - 7 .|6 - 4 - 2 - 4 .|5 - 7 5 4 - 2 .|1 - 2 - 4 - . .|7 - 5 - 7 - 8 .|9 - 7 - 4 - . .|7 - 9 7 5 - 4 .|6 - 4 - 1 - . .|3 - 5 7 10 - 9 .|9 - 7 - 4 - 2 .|4 - 2 - 1 - -1 .|0 - - - . . . .',
  C_LOW = [0, 5, 3, 4, 0, 2, 5, 4, 3, 0, 5, 4, 3, 0, 4, 0];
const T_BOSS =
    '0 . 0 7 . 6 4 .|0 . 0 4 . 3 2 .|5 . 5 9 . 7 5 .|6 . 8 . 6 . 4 .|0 . 0 7 . 8 9 .|7 . 4 . 2 . 0 .|3 . 5 7 . 5 3 .|4 6 8 6 4 . . .',
  C_BOSS = [0, 0, 5, 6, 0, 0, 3, 4];
const SONG = {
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
  boss: {
    bpm: 152,
    key: 52,
    sc: MIN,
    tune: T_BOSS,
    ch: C_BOSS,
    lead: 'brass',
    lv: 0.24,
    arp: 'pluck',
    av: 0.05,
    ap: '0 2 0 2 1 2 1 2',
    bp: '0 0 7 0 0 0 7 0',
    pad: 0.03,
    up: 12,
    dr: { k: 'x . . x x . . .', s: '. . x . . . x .', t: '. . . . . . x x', h: 'x x x x x x x x' },
  },
};
for (const k in SONG) {
  const s = SONG[k];
  s.m = s.tune.split('|').map((b) => b.split(' '));
  s.n = s.m[0].length;
  for (const p of ['ap', 'bp']) s[p] = s[p].split(' ');
  for (const d in s.dr) s.dr[d] = s.dr[d].split(' ');
}
const tone = (s, d) => s.key + s.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
let now_ = null;
const wantSong = () =>
  mode === 'day' || mode === 'pause'
    ? G && G.boss
      ? 'boss'
      : { 1: 'spring', 4: 'summer', 6: 'autumn', 9: 'night' }[biome().from]
    : mode === 'home'
      ? 'title'
      : 'rest';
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
    INS[s.lead](o, t + rnd(0.006), midi(tone(s, +x) + (s.up || 0)), h * len, s.lv * (k === 0 ? 1.1 : 0.92));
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
    const rush = mode === 'day' && G && !G.boss && G.t < 8 ? 1.18 : 1,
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
    // ---- crates ----
    unlock(t) {
      hiss(bus.fx, t, 0.09, 0.3, 'bandpass', 1500, 700, 1.4);
      voice(bus.fx, t + 0.09, 190, 0.2, 0.3, [['triangle', 1, 1]], { slide: 90 });
      seq('box', [67, 74], 0.1, 0.12);
    },
    // one tile passing the marker. It drops in pitch as the reel slows down
    click2(t, k) {
      voice(bus.fx, t, 1500 - 700 * k, 0.045, 0.1 + 0.08 * k, [['triangle', 1, 1]]);
    },
    // the better the prize, the longer the tune
    prize(t, tier) {
      const n = ['common', 'rare', 'epic', 'legendary', 'mythic'].indexOf(tier);
      seq('box', [72, 76, 79, 84, 88, 91, 96].slice(0, 3 + n), 0.085, 0.2);
      if (n > 1) seq('whistle', [84, 88, 91], 0.14, 0.08, 0.25);
      if (n > 2) hiss(bus.fx, t, 0.9, 0.05, 'highpass', 4000, 9000);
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
