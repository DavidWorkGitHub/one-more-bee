// The loading screen. Art is drawn as a list of small jobs, and the honey bar fills as they finish.
// The game itself only starts once every job is done, apart from a few that can wait until after.

const loading = (() => {
  const SHORTEST = 1700, // ms since the page opened, so there is time to see the logo
    FONT_WAIT = 2500; // ms to wait for slow fonts before starting without them
  const box = document.getElementById('loading'),
    bar = box.querySelector('.bar');
  document.getElementById('studio').innerHTML = letters.studio();
  const jobs = [],
    extras = [];
  let total = 0,
    timer = 0,
    broken = false,
    whenDone = null;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = () => new Promise((r) => requestAnimationFrame(r));

  function show(part) {
    bar.style.setProperty('--part', part);
    bar.setAttribute('aria-valuenow', Math.round(part * 100));
  }
  // Works in short bursts, so the honey and the bee keep moving
  function run() {
    timer = 0;
    if (broken) return;
    const stop = performance.now() + 40;
    while (jobs.length && performance.now() < stop) {
      const job = jobs.shift();
      try {
        job();
      } catch (e) {
        console.error(e); // one bad picture should not stop the game from opening
      }
    }
    if (whenDone) show(1 - jobs.length / total);
    if (jobs.length) timer = setTimeout(run);
    else if (whenDone) open();
  }
  async function open() {
    const start = whenDone;
    whenDone = null;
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
    // one at a time, well spread out, so the title screen stays smooth
    for (const job of extras) {
      await wait(120);
      job();
    }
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
    add(job) {
      jobs.push(job);
      total++;
    },
    // For art that is not needed until much later in a run
    after(job) {
      extras.push(job);
    },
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
      timer ||= setTimeout(run);
    },
  };
})();
