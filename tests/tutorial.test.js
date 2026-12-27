// Drives the real game in an iframe. Open tests/tutorial.html through a local server and press Run tests.

const KEY = 'one-more-bee',
  SAFE = 'one-more-bee-test-backup',
  frame = document.getElementById('game');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (code) => frame.contentWindow.eval(code); // the game's own variables
const el = (s) => frame.contentDocument.querySelector(s);
const saved = () => JSON.parse(localStorage.getItem(KEY) || 'null');

async function until(what, test, ms = 9000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      if (test()) return;
    } catch {}
    await wait(40);
  }
  throw new Error('Timed out waiting for ' + what);
}
const check = (what, ok) => {
  if (!ok) throw new Error(what);
};
// Loads the game with a given save. Leaving a page writes nothing, so this also stands in for closing the game
async function open(save) {
  if (save !== undefined) {
    frame.src = 'about:blank';
    await wait(80);
    if (save) localStorage.setItem(KEY, JSON.stringify(save));
    else localStorage.removeItem(KEY);
  }
  frame.src = '../index.html?test=' + Math.random();
  await until('the game to load', () => js('mode') === 'home' && el('#b_n'));
  js('M.mute = true; M.music = false; levels()');
  await wait(150);
}
const showing = () => !el('#tut').hidden && el('#tut').className !== 'bye';
const text = () => el('#tut p').textContent;
const shows = (part) => until(`"${part}"`, () => showing() && text().includes(part));
const point = (type, x, y) =>
  el('#cv').dispatchEvent(
    new frame.contentWindow.PointerEvent(type, {
      clientX: x,
      clientY: y,
      pointerType: 'mouse',
      bubbles: true,
    }),
  );
const press = (code) =>
  frame.contentWindow.dispatchEvent(
    new frame.contentWindow.KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }),
  );
const follow = (expr) => {
  const [x, y] = js(`(() => { const o = ${expr}; return [o.x * Z, o.y * Z]; })()`);
  point('pointermove', x, y);
};

// Plays each step by doing what it asks. Stops once the named step is on screen
async function playTo(stop) {
  const steps = [
    ['Press here to begin', () => el('#b_n').click()],
    [
      'This is your swarm',
      async () => {
        for (let i = 0; i < 60 && text().includes('This is your swarm'); i++) {
          point('pointermove', i % 20 < 10 ? 150 : 700, 300);
          await wait(60);
        }
      },
    ],
    [
      'Fly over this flower',
      () =>
        until('the flower to be emptied', () => (follow('nearestFlower()'), !text().includes('Fly over'))),
    ],
    ['The sun is your clock', () => el('.tut-next').click()],
    [
      'A wasp',
      () =>
        until(
          'the wasp to be hit',
          () => {
            if (js('G.ws.length')) {
              follow('G.ws[0]');
              if (js('Math.hypot(G.ws[0].x - G.x, G.ws[0].y - G.y) < 150')) press('Space');
            }
            return !text().includes('A wasp');
          },
          15000,
        ),
    ],
    [
      'fill this jar',
      () => until('the jar to fill', () => (follow('nearestFlower()'), js('G.got >= G.quota')), 40000),
    ],
    ['The jar is full', () => press('KeyH')],
    [
      'Pick one free upgrade',
      async () => {
        await wait(500);
        el('#c0').click();
      },
    ],
    ['Choose where to fly', () => el('#r0').click()],
    ["You're ready", () => el('.tut-next').click()],
  ];
  const from = steps.findIndex(([t]) => showing() && text().includes(t));
  for (const [t, act] of steps.slice(Math.max(0, from))) {
    await shows(t);
    if (t === stop) return;
    await act();
  }
}

const TESTS = {
  'First launch: the tutorial starts by itself and points at the real Start button': async () => {
    await open(null);
    await shows('Press here to begin');
    check('should be saved as active', saved().tutorial === 'active');
    check(
      'Start button is not blocked',
      js(
        "(() => { const r = $('b_n').getBoundingClientRect(); return $('b_n').contains(document.elementFromPoint(r.x + 20, r.y + r.height / 2)); })()",
      ),
    );
  },
  'First launch: every step finishes by doing it, then it is marked done': async () => {
    await open(null);
    await playTo();
    await until('the tutorial to end', () => !js('tutorial.active'));
    check('saved as done', saved().tutorial === 'done');
    check('the player is on day 2 of a real run', js('mode') === 'day' && js('R.day') === 2);
    const t = js('G.t');
    await wait(2600);
    check('the day clock runs normally afterwards', js('G.t') < t);
  },
  'The day clock is stopped while a step is showing': async () => {
    await open(null);
    await playTo('Fly over this flower');
    const t = js('G.t');
    await wait(1200);
    check('clock moved', Math.abs(js('G.t') - t) < 0.1);
  },
  'Returning player: goes straight into the game': async () => {
    await open(null);
    const done = { ...saved(), tutorial: 'done', runs: 3 };
    await open(done);
    await wait(400);
    check('tutorial should not show', !showing() && !js('tutorial.active'));
  },
  'Player from before the tutorial existed: not interrupted': async () => {
    await open({ up: {}, jelly: 9, runs: 4, queens: ['honey'], queen: 'honey' });
    await wait(400);
    check('tutorial should not show', !js('tutorial.active') && saved().tutorial === 'done');
    check('progress kept', js('M.jelly') === 9);
  },
  'Skip on the first step: never comes back': async () => {
    await open(null);
    await shows('Press here to begin');
    el('.tut-skip').click();
    check('saved as done', saved().tutorial === 'done');
    await open();
    await wait(400);
    check('tutorial should not show', !js('tutorial.active'));
  },
  'Skip in the middle of a day: the same run carries on': async () => {
    await open(null);
    await playTo('Fly over this flower');
    el('.tut-skip').click();
    check('still playing day 1', js('mode') === 'day' && js('R.day') === 1);
    const t = js('G.t');
    await wait(1000);
    check('clock runs again', js('G.t') < t - 0.4);
  },
  'Closed in the middle of day 1: starts again with a fresh first day': async () => {
    await open(null);
    await playTo('The sun is your clock');
    await open();
    await shows('Press here to begin');
    check('no half-finished run is left', js('M.run') === null && !el('#b_c'));
    check('the abandoned run is not counted', js('M.runs') === 0);
  },
  'Closed while choosing an upgrade: picks up where it left off': async () => {
    await open(null);
    await playTo('Pick one free upgrade');
    await open();
    await shows('Welcome back');
    el('#b_c').click();
    await shows('Pick one free upgrade');
  },
  'Pausing hides the tutorial and resuming brings it back': async () => {
    await open(null);
    await playTo('Fly over this flower');
    press('Escape');
    await until('the tutorial to hide', () => !showing());
    el('#b_p').click();
    await shows('Fly over this flower');
  },
  'Replay from Settings: the saved run is safe': async () => {
    const run = {
      phase: 'draft',
      day: 7,
      bees: 40,
      stash: 90,
      up: { sting: 2 },
      queen: 'honey',
      winter: 0,
      buys: 0,
      kills: 5,
      total: 900,
      life: 0,
      bosses: 1,
      dares: [],
      cards: ['brood', 'wings', 'sting'],
      picked: false,
    };
    await open({ up: {}, runs: 6, queens: ['honey'], queen: 'honey', tutorial: 'done', run });
    el('#b_set').click();
    await until('the settings page', () => el('#s_tut'));
    el('#s_tut').click();
    await shows('This is your swarm');
    await open(); // closed in the middle of the replay
    check(
      'run restored after closing',
      js('M.run.day') === 7 && js('M.runs') === 6 && !js('tutorial.active'),
    );
    el('#b_set').click();
    await until('the settings page', () => el('#s_tut'));
    el('#s_tut').click();
    await shows('This is your swarm');
    el('.tut-skip').click();
    check(
      'run restored after skipping',
      js('mode') === 'home' && js('M.run.day') === 7 && js('M.runs') === 6,
    );
    el('#b_set').click();
    await until('the settings page', () => el('#s_tut'));
    el('#s_tut').click();
    await shows('This is your swarm');
    await playTo();
    await until('the hive', () => js('mode') === 'home');
    check('run restored after finishing', js('M.run.day') === 7 && js('M.runs') === 6);
  },
  'Starting a challenge instead ends the tutorial politely': async () => {
    await open(null);
    await shows('Press here to begin');
    el('#b_ch').click();
    await until('the page with challenges', () => el('#b_day'));
    el('#b_day').click();
    await until('the tutorial to end', () => !js('tutorial.active'));
    check('challenge is running', js('mode') === 'day' && !!js('R.daily'));
  },
};

async function run() {
  const out = document.getElementById('out'),
    sum = document.getElementById('sum');
  document.getElementById('run').disabled = true;
  out.innerHTML = '';
  const mine = localStorage.getItem(KEY);
  if (mine !== null) localStorage.setItem(SAFE, mine);
  let bad = 0;
  for (const [name, test] of Object.entries(TESTS)) {
    sum.textContent = 'Running: ' + name;
    const li = document.createElement('li');
    try {
      await test();
      li.textContent = 'Passed. ' + name;
    } catch (e) {
      bad++;
      li.className = 'bad';
      li.textContent = `Failed. ${name}. ${e.message}`;
    }
    out.append(li);
  }
  frame.src = 'about:blank';
  await wait(100);
  putBack();
  sum.textContent = bad ? `${bad} failed` : `All ${Object.keys(TESTS).length} passed`;
  document.getElementById('run').disabled = false;
}
function putBack() {
  const b = localStorage.getItem(SAFE);
  if (b === null) localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, b);
  localStorage.removeItem(SAFE);
}
// a run that was cut short last time left the real save set aside
if (localStorage.getItem(SAFE) !== null) putBack();
document.getElementById('run').onclick = run;
