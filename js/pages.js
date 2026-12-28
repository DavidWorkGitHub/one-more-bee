// The wave of yellow honeycomb between menu pages. The next page is swapped in while the screen is covered.
// It is never used between days, and Settings can switch it off.

const pages = (() => {
  const HALF = 520, // ms until the screen is covered and the page can change
    LONGEST = 2000; // ms to wait for pictures that are still being drawn on a slow device
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let busy = false;

  // The honeycomb, as cells that arrive a little later the further they are from the top left
  function comb(red) {
    const w = innerWidth,
      h = innerHeight,
      r = Math.max(46, Math.min(84, w / 11)), // from the middle of a cell to a corner
      dx = r * 1.732,
      dy = r * 1.5,
      cells = [];
    for (let j = 0; j * dy < h + r * 2; j++)
      for (let i = 0; i * dx < w + dx * 1.5; i++) {
        const x = i * dx + (j % 2 ? dx / 2 : 0) - dx / 2,
          y = j * dy - r / 2,
          late = Math.round(((x + y * 0.5) / (w + h * 0.5)) * 260),
          col = (red ? ['#8a1420', '#a5242c', '#6c0f1c'] : ['#ffc021', '#ffd257', '#f5a81c'])[
            (i + j * 2) % 3
          ];
        cells.push(
          `<i style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${(dx + 2).toFixed(0)}px;height:${(r * 2 + 2).toFixed(0)}px;--w:${late}ms;--c:${col}"></i>`,
        );
      }
    return cells.join('');
  }

  // Runs swap, which shows the next page, once the screen is covered. In a nightmare the honey is red
  async function turn(swap, red = night.is()) {
    if (busy) return;
    // new players are being shown around, so nothing gets in the way of that
    if (still.matches || !M.pages || document.querySelector('#tut:not([hidden])')) return swap();
    busy = true;
    const from = mode,
      menu = $('ov'),
      box = document.createElement('div');
    box.className = 'wipe';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = comb(red);
    document.body.append(box);
    // the old page can't be pressed any more
    menu.inert = true;
    sfx.sweep();
    await wait(HALF);
    const stop = performance.now() + LONGEST;
    while (bakery.left && performance.now() < stop) {
      if (!bakery.helpers) bakery.help();
      await wait(20);
    }
    menu.inert = false;
    // unless something else has happened in the meantime
    if (mode === from && !opening.on) swap();
    box.classList.add('out');
    await wait(560);
    box.remove();
    busy = false;
  }
  return { turn };
})();
