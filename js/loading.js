// The loading screen. Every picture in the game is drawn while the honey bar fills, so nothing has to be drawn
// in the middle of playing. bakery.js has the list, and this file watches over it.

const loading = (() => {
  const SHORTEST = 1700, // ms since the page opened, so there is time to see the logo
    LONGEST = [8000, 4500], // after this, open once the title screen is ready. Sooner with workers, which finish the rest unnoticed
    PATIENCE = 6000, // ms without a finished picture before giving up on the workers
    FONT_WAIT = 2500; // ms to wait for slow fonts before starting without them
  const box = document.getElementById('loading'),
    bar = box.querySelector('.bar');
  document.getElementById('studio').innerHTML = letters.studio();
  const jobs = [];
  let timer = 0,
    broken = false,
    whenDone = null,
    quietAt = 0, // when the list was last seen to get shorter
    left = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = () => new Promise((r) => requestAnimationFrame(r));

  function show(part) {
    bar.style.setProperty('--part', part);
    bar.setAttribute('aria-valuenow', Math.round(part * 100));
  }
  // Works in short bursts, so the honey and the bee keep moving. The workers do most of it, when there are any
  function run() {
    timer = 0;
    if (broken) return;
    const now = performance.now(),
      stop = now + (bakery.helpers ? 26 : 90);
    while (jobs.length && performance.now() < stop) jobs.shift()();
    while (!jobs.length && performance.now() < stop && bakery.help());
    if (bakery.left !== left) {
      left = bakery.left;
      quietAt = now;
    } else if (bakery.helpers && now - quietAt > PATIENCE) bakery.rest();
    show(1 - (left + jobs.length) / (bakery.all + 1));
    // slow devices don't have to wait for everything. The rest is finished quietly after opening
    if (!jobs.length && (!left || (!bakery.must && now > LONGEST[bakery.helpers ? 1 : 0]))) open();
    else timer = setTimeout(run, 8);
  }
  async function open() {
    const start = whenDone;
    show(1);
    await Promise.race([document.fonts.ready, wait(FONT_WAIT)]);
    await wait(Math.max(300, SHORTEST - performance.now())); // the bar needs a moment to look full
    start();
    // let the title screen draw once underneath before fading
    await frame();
    await frame();
    removeEventListener('error', failed, true);
    box.classList.add('gone');
    await wait(400);
    box.remove();
    // without workers the page has to finish the list. One at a time, well spread out, so it stays smooth
    while (bakery.left) {
      await wait(60);
      if (!bakery.helpers) bakery.help();
    }
    bakery.rest();
  }
  // If one of the game's scripts is missing or broken, say so instead of opening half a game
  function failed(e) {
    const ours = e.target.tagName === 'SCRIPT' ? e.target.src : e.filename;
    if (!ours?.startsWith(location.origin)) return;
    broken = true;
    box.querySelector('p').textContent = 'The game did not load. Check your connection and refresh the page.';
    box.classList.add('stuck');
  }
  addEventListener('error', failed, true);

  return {
    // A small job for the page itself. Pictures go through bakery.want instead
    add: (job) => jobs.push(job),
    // A real bee pulls the honey along, as soon as it has been drawn
    bees(frames) {
      const strip = document.createElement('canvas'),
        size = frames[0].width;
      strip.width = size * frames.length;
      strip.height = size;
      frames.forEach((f, i) => strip.getContext('2d').drawImage(f, i * size, 0));
      box.style.setProperty('--bee', `url(${strip.toDataURL()})`);
      box.classList.add('awake');
    },
    // Call once, when every job has been added
    finish(start) {
      whenDone = start;
      bakery.hire();
      quietAt = performance.now();
      timer ||= setTimeout(run);
    },
  };
})();
