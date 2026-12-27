// The scenes of the last boss, and the one at the very end. cutscene.js explains how a scene works.

Object.assign(INTROS, {
  keeper: {
    name: 'The Beekeeper',
    title: 'He has come for ALL of it',
    line: 'Every hive. Every jar. Every last drop.',
    col: ['#e8a020', '#fff0b0'],
    set: { sky: ['#06060f', '#2a1c34'], field: ['#1a1a18', '#08080a'], moon: '#ffd9a0', trees: '#07060c' },
    pre: 5.6,
    big: 1.06,
    // footsteps. Then a boot, and then the rest of him, for as far as anyone can look up
    play(s, t) {
      const { W, H, B, g } = s,
        steps = [0.5, 1.25, 2];
      for (const at of steps)
        s.at(at, () => {
          sfx.land();
          s.jolt(5 + at * 6);
        });
      const near = steps.filter((x) => x < t).length;
      // puddles of honey tremble
      for (let i = 0; i < 3; i++) {
        const p = s.clamp((t - steps[i]) / 0.7);
        if (p > 0 && p < 1) {
          g.strokeStyle = `rgba(255,205,90,${0.8 * (1 - p)})`;
          g.lineWidth = 4;
          g.beginPath();
          g.ellipse(W * 0.26, H * 0.86, B * 0.5 * p + 6, B * 0.13 * p + 2, 0, 0, 7);
          g.stroke();
        }
      }
      s.crowd(t, 0.2 + near * 0.26, W * 0.24, H * 0.78);
      if (t > 0.62 && t < 1.25) s.bubble('Was that thunder?', W * 0.3, H * 0.62, (t - 0.62) * 4);
      if (t > 1.4 && t < 2.15) s.bubble('Thunder has no feet.', W * 0.3, H * 0.62, (t - 1.4) * 4);
      // the boot
      if (t > 2.3 && t < 3.9) {
        const p = s.clamp((t - 2.3) / 0.16),
          up = s.ease((t - 3.3) / 0.5),
          size = B * 1.15,
          x = W * 0.66,
          y = H * 0.62 - (1 - p * p) * H - up * H * 1.1;
        s.at(2.46, () => {
          sfx.slam();
          sfx.boss();
          s.jolt(34);
        });
        const top = y - size * 0.3;
        for (const [k, c] of [
          [1.12, '#120a08'],
          [1, '#8d8674'],
          [0.45, '#a59d88'],
        ])
          s.poly(
            [
              [x - size * 0.09 - size * 0.18 * k, top + size * 0.04],
              [x - size * 0.09 + size * 0.18 * k, top + size * 0.04],
              [x - size * 0.09 + size * 0.24 * k, -20],
              [x - size * 0.09 - size * 0.24 * k, -20],
            ],
            c,
          );
        s.pic(bit('keeper', 'boot'), x, y, size);
        if (t > 2.7 && t < 3.5) s.bubble('That is a very big tree.', W * 0.3, H * 0.6, (t - 2.7) * 4);
      }
      // and everything above it
      if (t > 3.8) {
        const p = s.ease((t - 3.8) / 1.3),
          size = B * 2;
        s.at(3.85, () => sfx.growl());
        s.at(4.7, () => sfx.thunder());
        s.pic(bit('keeper', 'head', Math.floor(t / 0.13) % 8), W * 0.64, H * 0.6 - p * H * 0.02, size, {
          a: p,
        });
        g.fillStyle = `rgba(6,6,15,${0.62 - 0.5 * s.ease((t - 4.6) / 0.3)})`;
        g.fillRect(-60, -60, W + 120, H + 120);
        if (t > 4.4) {
          const q = s.ease((t - 4.4) / 0.25);
          g.globalCompositeOperation = 'lighter';
          for (const k of [-1, 1]) {
            const r = B * 0.34 * q;
            g.drawImage(
              softDot('eye', '255,176,48'),
              W * 0.64 + (HEAD.eyes[0] + k * HEAD.apart) * size - r / 2,
              H * 0.58 + HEAD.eyes[1] * size - r / 2,
              r,
              r,
            );
          }
          g.globalCompositeOperation = 'source-over';
        }
        s.crowd(t, 1, W * 0.2, H * 0.84);
        if (t > 4.75) s.bubble('It is not a tree.', W * 0.28, H * 0.68, (t - 4.75) * 4);
      }
      s.at(5.2, () => sfx.charge());
    },
  },
  keith: {
    name: 'Big Keith',
    title: 'He is not evil. He just really wants toast',
    line: 'And there is NEVER any honey left.',
    col: ['#ff7a3a', '#ffe08a'],
    set: { sky: ['#2a2350', '#ffa07a'], field: ['#5a7a34', '#24371c'], trees: '#2c2a4a' },
    pre: 5.2,
    big: 0.9,
    // the hat is off. Everybody has a good look
    play(s, t) {
      const { W, H, B } = s,
        off = s.ease((t - 0.5) / 0.9),
        shame = s.ease((t - 1.5) / 0.4);
      s.at(0.45, () => sfx.whoosh());
      s.at(1.5, () => sfx.squeak());
      if (t < 3.3) {
        const x = W * 0.63,
          y = H * 0.5;
        s.pic(bit('keeper', 'mug', Math.floor(t * 9) % 4), x, y, B * 1.35, {
          rot: Math.sin(t * 24) * 0.02 * shame,
        });
        if (off < 1)
          s.pic(
            bit('keeper', 'hat'),
            x + off * W * 0.4,
            y - B * 0.3 - Math.sin(off * 2) * H * 0.42,
            B * 1.5,
            {
              rot: off * 3,
              a: 1 - Math.max(0, off - 0.7) * 3,
            },
          );
        s.crowd(t, 0.6, W * 0.2, H * 0.82);
        if (t > 1.2 && t < 2) s.bubble('KEITH?!', W * 0.27, H * 0.64, (t - 1.2) * 4);
        if (t > 2.1) s.bubble('...hello.', W * 0.5, H * 0.2, (t - 2.1) * 4, false);
      } else {
        const p = s.over((t - 3.3) / 0.45);
        s.at(3.3, () => {
          sfx.land();
          s.jolt(16);
        });
        s.actor(t > 4.3 ? 'roar' : 'idle', t, W * 0.63, H * 0.51 + (1 - p) * H * 0.3, B * 1.38);
        s.crowd(t, 0.7, W * 0.2, H * 0.84);
        if (t < 4.3) s.bubble('I only wanted some toast.', W * 0.44, H * 0.16, (t - 3.35) * 4, false);
        else {
          s.at(4.3, () => {
            sfx.growl();
            s.jolt(20);
          });
          s.bubble('WITH HONEY!', W * 0.44, H * 0.16, (t - 4.3) * 5, false);
          s.jolt(4);
        }
      }
      s.at(4.7, () => sfx.charge());
    },
  },
  machine: {
    name: 'The Honey Machine',
    title: 'Nine thousand horsepower. No instructions',
    line: 'He has pressed every single button.',
    col: ['#ff4a2a', '#ffd23a'],
    set: { sky: ['#140c1c', '#7a3226'], field: ['#3a2a18', '#150e0a'], trees: '#1c0f18' },
    pre: 5,
    big: 1.05,
    // he climbs in, and finds the button that says DO NOT PRESS
    play(s, t) {
      const { W, H, B, g } = s,
        x = W * 0.62,
        y = H * 0.46,
        size = B * 1.75,
        wake = t > 2.5;
      s.crowd(t, wake ? 1 : 0.4, W * 0.16, H * 0.84);
      s.at(0.2, () => sfx.rumble());
      if (t < 1.3) {
        // Keith walks off, very cross
        const p = t / 1.3;
        s.actor('machine.idle', 0, x, y, size, { dark: 0.78 });
        s.actor('keith.move', t, W * (0.12 + 0.36 * p), H * 0.55, B * 1.05);
        s.bubble('Right. That is IT.', W * (0.14 + 0.34 * p), H * 0.24, t * 4);
      } else {
        s.at(1.3, () => sfx.clank());
        const shake = t > 1.8 && !wake ? Math.sin(t * 60) * 3 : 0;
        s.actor(wake ? 'roar' : 'idle', t, x + shake, y, size, { dark: wake ? 0 : 0.78 });
        if (t < 2.4) s.bubble('What does this one do?', W * 0.5, H * 0.17, (t - 1.35) * 4, false);
        s.at(1.9, () => sfx.rumble());
        s.at(2.5, () => {
          sfx.slam();
          sfx.thunder();
          s.jolt(30);
        });
        if (wake) {
          // the headlights
          const q = 1 - s.ease((t - 2.5) / 0.6);
          g.globalCompositeOperation = 'lighter';
          for (const k of [-0.12, -0.014]) {
            const r = B * (0.42 + q * 0.7);
            g.drawImage(softDot('eye', '255,176,48'), x + k * size - r / 2, y - size * 0.14 - r / 2, r, r);
          }
          g.globalCompositeOperation = 'source-over';
          s.jolt(3);
          s.at(3.1, () => sfx.gale());
          if (t > 2.8 && t < 3.9)
            s.bubble('Has he got a licence for that?', W * 0.26, H * 0.68, (t - 2.8) * 4);
          if (t > 3.95) s.bubble('WHERE IS THE BRAKE?!', W * 0.5, H * 0.17, (t - 3.95) * 4, false);
        }
      }
      s.at(4.4, () => sfx.charge());
    },
  },
  // nobody to fight any more. Only breakfast
  toast: {
    name: 'Breakfast',
    title: 'The end',
    line: '',
    end: true,
    song: 'title',
    col: ['#ffc83a', '#fff0b0'],
    set: { sky: ['#6fc4ee', '#fff0cc'], field: ['#8fcf52', '#4f9440'], trees: '#3f8a5a' },
    pre: 10,
    play(s, t) {
      const { W, H, B, g } = s,
        x = W * 0.6,
        y = H * 0.52,
        calm = t > 2.2;
      // the sun comes up over what is left of the machine
      const sun = s.ease(t / 3);
      g.globalAlpha = 0.9;
      g.fillStyle = '#fff3b8';
      g.beginPath();
      for (const [px, py] of s.ring(14, B * 0.17)) g.lineTo(W * 0.2 + px, H * (0.5 - 0.27 * sun) + py);
      g.fill();
      g.globalAlpha = 1;
      s.actor('machine.wreck', 0, W * 0.88, H * 0.5, B * 0.9, { flip: true, rot: 0.24, dark: 0.35 });
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.3 + i / 5) % 1;
        g.globalAlpha = 0.5 * (1 - p);
        s.poly(
          s
            .ring(7, B * (0.04 + p * 0.09))
            .map(([a, b]) => [W * 0.88 + a + p * 26, H * 0.34 - p * H * 0.24 + b]),
          '#6f7a80',
        );
      }
      g.globalAlpha = 1;
      s.actor(calm ? 'keith.calm' : 'keith.shock', t, x, y, B * 1.35);
      // everybody lands on him, one after another
      const list = beeS;
      for (let i = 0; i < 16; i++) {
        const p = s.ease((t - 3.2 - i * 0.1) / 0.9),
          a = i * 2.4,
          X = x + Math.cos(a) * B * (0.2 + (i % 4) * 0.1),
          Y = y - B * 0.1 + Math.sin(a * 1.7) * B * 0.36,
          fx = W * (0.05 + 0.03 * (i % 5)),
          fy = H * (0.75 - 0.05 * (i % 4));
        if (p <= 0) {
          s.pic(
            list[Math.floor(t * 20 + i) % 3],
            fx + Math.sin(t * 3 + i) * 9,
            fy + Math.cos(t * 4 + i) * 7,
            B * 0.12,
          );
          continue;
        }
        s.pic(
          list[p < 1 ? Math.floor(t * 20 + i) % 3 : 0],
          fx + (X - fx) * p + (p < 1 ? Math.sin(t * 9 + i) * 8 : Math.sin(t * 2 + i) * 2),
          fy + (Y - fy) * p - Math.sin(p * Math.PI) * H * 0.12,
          B * 0.12,
          { flip: i % 2 && p >= 1 },
        );
      }
      const says = [
        [0.5, 'Sorry about the stomping.', false],
        [2.3, 'And the hose. And the jar.', false],
        [4.4, 'You could have just asked, Keith.', true],
        [6.2, '...can I have some honey?', false],
        [7.8, 'ONE jar. And wipe your boots.', true],
      ];
      for (const [at, text, bees] of says)
        if (t > at && t < at + 1.65)
          s.bubble(text, bees ? W * 0.26 : W * 0.5, bees ? H * 0.68 : H * 0.17, (t - at) * 4, bees);
      s.at(0.5, () => sfx.squeak());
      s.at(3.3, () => sfx.hatch());
      s.at(8.3, () => sfx.lick());
      if (t > 8.6)
        s.words('The end', W / 2, H * 0.9, B * 0.2, '#fff6dc', {
          scale: s.over((t - 8.6) / 0.5),
          rot: -0.02,
        });
      s.at(8.6, () => sfx.cell());
    },
  },
});
