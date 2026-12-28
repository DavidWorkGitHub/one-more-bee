// A picture of a finished run to send to friends: your bee in its outfit, on the map where the run ended.
// It is drawn on this device and goes nowhere unless the player shares it.

const sharepic = (() => {
  const SIZE = 1080,
    LINK = 'davidworkgithub.github.io/one-more-bee';
  const picture = (src) =>
    new Promise((ok) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ok(null);
      i.src = src;
    });
  // A panel with its corners sliced off, like the ones in the menus
  function slab(g, x, y, w, h, cut, col) {
    g.beginPath();
    for (const [a, b] of [
      [x + cut, y],
      [x + w - cut, y],
      [x + w, y + cut],
      [x + w, y + h - cut],
      [x + w - cut, y + h],
      [x + cut, y + h],
      [x, y + h - cut],
      [x, y + cut],
    ])
      g.lineTo(a, b);
    g.closePath();
    g.fillStyle = col;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w * 0.42, y);
    g.lineTo(x + w * 0.24, y + h);
    g.lineTo(x, y + h);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(x, y + h - 9, w, 9);
    g.restore();
  }
  function text(g, t, x, y, size, col, { face = 'Caprasimo,Georgia,serif', most = 1e4, weight = '' } = {}) {
    g.font = `${weight} ${size}px ${face}`;
    while (g.measureText(t).width > most && size > 16) g.font = `${weight} ${(size -= 2)}px ${face}`;
    g.fillStyle = col;
    g.fillText(t, x, y);
    return g.measureText(t).width;
  }
  const PLAIN = { face: 'Figtree,system-ui,sans-serif', weight: '700' };

  // The map, drawn fresh for a square. The one in play is put back afterwards
  function map(c) {
    const keep = [WW, WH, solid];
    WW = WH = 700;
    c.save();
    c.scale(SIZE / WW, SIZE / WH);
    try {
      field(c);
    } finally {
      [WW, WH, solid] = keep;
      c.restore();
    }
  }
  // run: { title, line, stats: [[number, label]], ups: [icon names] }
  async function draw(run) {
    await document.fonts.ready;
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      { mix, rgb } = SCENERY;
    c.width = c.height = SIZE;
    map(g);
    const mid = [SIZE * 0.58, SIZE * 0.42];
    // light behind the bee, and shade at the edges so everything else can be read
    const shade_ = g.createRadialGradient(...mid, 120, ...mid, SIZE * 0.8);
    shade_.addColorStop(0, 'rgba(6,32,28,0)');
    shade_.addColorStop(1, 'rgba(6,32,28,.82)');
    g.fillStyle = shade_;
    g.fillRect(0, 0, SIZE, SIZE);
    const ray = g.createRadialGradient(...mid, 0, ...mid, SIZE * 0.62);
    ray.addColorStop(0, 'rgba(255,240,170,.62)');
    ray.addColorStop(1, 'rgba(255,210,58,0)');
    g.fillStyle = ray;
    for (let i = 0; i < 14; i++) {
      const a = i * 0.4488 + 0.12,
        w = i % 2 ? 0.1 : 0.17;
      g.beginPath();
      g.moveTo(...mid);
      g.lineTo(mid[0] + Math.cos(a - w) * SIZE, mid[1] + Math.sin(a - w) * SIZE);
      g.lineTo(mid[0] + Math.cos(a + w) * SIZE, mid[1] + Math.sin(a + w) * SIZE);
      g.fill();
    }
    g.drawImage(glow, mid[0] - 420, mid[1] - 420, 840, 840);

    // the rest of the swarm, then your bee
    [
      [0.3, 0.41, 104, 0],
      [0.2, 0.55, 86, 0],
      [0.9, 0.2, 96, 1],
      [0.93, 0.42, 78, 1],
      [0.38, 0.58, 74, 0],
      [0.77, 0.12, 70, 1],
      [0.1, 0.43, 64, 0],
    ].forEach(([x, y, z, f], i) => {
      g.save();
      g.translate(x * SIZE, y * SIZE);
      if (f) g.scale(-1, 1);
      g.drawImage(beeS[i % 3], -z / 2, -z / 2, z, z);
      g.restore();
    });
    const bee = lowpoly.bake(640, MODELS.bee(0.72, OUTFITS.look()), {
      yaw: 0.72,
      pitch: 0.16,
      zoom: 0.24,
      up: 0.42,
    });
    OUTFITS.showTrail(bee.getContext('2d'), 900, M.wear);
    g.drawImage(bee, mid[0] - 335, mid[1] - 335, 670, 670);

    const logo = letters
        .title()
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
        .replace(/viewBox="(\S+) (\S+) (\S+) (\S+)"/, '$& width="$3" height="$4"'),
      name = await picture('data:image/svg+xml,' + encodeURIComponent(logo));
    if (name) g.drawImage(name, 44, 40, 400, (400 * name.height) / name.width);

    // what happened
    slab(g, 44, 668, SIZE - 88, 280, 30, '#0f3a33');
    text(g, run.title, 84, 752, 70, '#fff3cf', { most: SIZE - 168 });
    text(g, run.line, 84, 797, 28, '#a9d6c3', { ...PLAIN, most: SIZE - 168 });
    let x = 84;
    for (const [n, label] of run.stats) {
      const w = text(g, n, x, 878, 58, '#ffb81f');
      x += Math.max(w, text(g, label, x, 914, 25, '#fff3cf', PLAIN)) + 46;
    }
    const icons = run.ups.slice(0, Math.max(0, Math.floor((SIZE - 84 - x) / 66)));
    icons.forEach((k, i) =>
      g.drawImage(ICONS.paint(k, 132), SIZE - 78 - (icons.length - i) * 66, 838, 66, 66),
    );
    slab(g, 44, 966, SIZE - 88, 76, 22, '#ffb81f');
    text(g, 'Can you beat it?', 78, 1017, 38, '#3a1c00');
    g.textAlign = 'right';
    text(g, LINK, SIZE - 78, 1014, 27, '#3a1c00', PLAIN);
    g.textAlign = 'left';
    return c;
  }

  // ==== What the run looks like on the picture ====
  function describe(win) {
    const days = win ? DAYS : R.day - 1,
      far = R.endless && !win,
      queen = CAST[R.queen].name,
      rules = R.dares.length;
    return {
      title: R.night
        ? win
          ? 'I woke up!'
          : `${days} ${days === 1 ? 'night' : 'nights'} in the dark`
        : win
          ? 'The hive survives!'
          : far
            ? `${days} days survived`
            : `Made it to day ${R.day}`,
      line: [
        R.daily
          ? `Daily challenge, ${niceDate(R.daily)}`
          : win
            ? `Beat Vespera with ${queen}`
            : `Flying with ${queen}`,
        !R.daily && rules && `${rules} extra rule${rules > 1 ? 's' : ''}`,
        !R.daily && R.winter && `Winter ${R.winter}`,
        R.night && 'Nightmare mode',
      ]
        .filter(Boolean)
        .join('. '),
      stats: [
        R.daily ? [fmt(score(days)), 'points'] : [fmt(R.total + (!win && G ? G.got : 0)), 'pollen'],
        [fmt(R.kills), 'enemies beaten'],
        ...(R.bosses ? [[String(R.bosses), R.bosses > 1 ? 'bosses beaten' : 'boss beaten']] : []),
      ],
      ups: [
        ...new Set(
          Object.keys(R.up)
            .filter((k) => UPS[k])
            .map((k) => UPS[k][0]),
        ),
      ],
      words: `${R.night ? (win ? 'I got through a whole nightmare' : `I lasted ${days} ${days === 1 ? 'night' : 'nights'} of nightmare mode`) : win ? 'I saved the hive' : `I made it to day ${R.day}`} in One More Bee! Can you beat it? https://${LINK}/`,
      file: `one-more-bee-day-${days + (win ? 0 : 1)}.png`,
    };
  }

  // ==== The page it is shown on ====
  async function show(win, from) {
    const run = describe(win),
      box = document.createElement('div');
    from.disabled = true;
    const c = await draw(run),
      blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
    from.disabled = false;
    if (!blob || mode !== 'over') return;
    earn('share');
    const url = URL.createObjectURL(blob),
      file = new File([blob], run.file, { type: 'image/png' }),
      canShare = !!navigator.canShare?.({ files: [file] }),
      canCopy = !!(navigator.clipboard?.write && window.ClipboardItem);
    for (const el of $('ov').children) el.inert = true;
    box.id = 'snap';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Your picture');
    box.innerHTML = `<img src="${url}" alt="${run.title} ${run.line}. ${run.stats.map((s) => s.join(' ')).join(', ')}."><div class="row">${canShare ? '<button class="go" id="p_share">Share</button>' : ''}${canCopy ? `<button ${canShare ? '' : 'class="go"'} id="p_copy">Copy picture</button>` : ''}<button ${canShare || canCopy ? '' : 'class="go"'} id="p_save">Save picture</button><button id="p_shut">Back</button></div>`;
    $('ov').append(box);
    box.querySelector('.go').focus({ preventScroll: true });
    if (canShare)
      $('p_share').onclick = () =>
        navigator.share({ files: [file], text: run.words }).catch((e) => {
          // closing the share sheet is not a problem worth mentioning
          if (e.name !== 'AbortError') $('p_share').textContent = 'Sharing is blocked here';
        });
    if (canCopy)
      $('p_copy').onclick = async (e) => {
        const b = e.currentTarget;
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          b.textContent = 'Copied, now paste it to a friend';
        } catch {
          b.textContent = 'Copying is blocked in this browser';
        }
      };
    $('p_save').onclick = () => {
      const a = document.createElement('a');
      a.href = url;
      a.download = run.file;
      a.click();
    };
    $('p_shut').onclick = () => {
      box.remove();
      for (const el of $('ov').children) el.inert = false;
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      from.focus({ preventScroll: true });
    };
  }
  return { show, draw, describe };
})();
