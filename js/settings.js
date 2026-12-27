// The settings page, the codes, and moving a save to another device. The pause menu shows the same switches.

// ==== Codes ====
// Each one works once for each player. They are kept scrambled, so reading this file doesn't give them away.
// To add one, run scramble('yourcode') in the browser's console and put the answer here
const GIFTS = {
  '1r9g7xh0vta': { combs: 10000 },
  '26j0eoe2byw': { crates: ['beach', 'nights'] }, // each with its key
};
function scramble(text) {
  let a = 0xdeadbeef,
    b = 0x41c6ce57;
  for (const ch of text.toLowerCase().replace(/[^a-z0-9]/g, '')) {
    const c = ch.codePointAt(0);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
// Returns what to tell the player, or nothing when a present opens instead
function redeem(text) {
  const id = scramble(text),
    gift = Object.hasOwn(GIFTS, id) && GIFTS[id];
  if (!gift) {
    earn('guess');
    return "That code doesn't work. Check the spelling and try again.";
  }
  if (M.codes.includes(id)) return 'You have already used that code.';
  const { combs = 0, crates = [] } = gift,
    next = ['b_next', 'What else?', () => show.next(), 1];
  // Saved first, so closing the page can't lose it
  M.codes.push(id);
  M.combs += combs;
  for (const k of crates) {
    M.crates[k]++;
    M.keys[k]++;
    cashIn(k); // somebody who has everything in it gets honeycombs instead
  }
  save();
  const prizes = [
    ...(combs
      ? [
          {
            rank: 4,
            col: '#ffc021',
            name: combCount(combs),
            html: `<p>You have ${M.combs.toLocaleString('en-GB')} now.</p>`,
            look: { model: combModel, zoom: 0.27, up: 0 },
          },
        ]
      : []),
    ...crates.map((k) => ({
      rank: 3,
      col: CRATES[k].col,
      name: `${CRATES[k].name} and key`,
      html: `<p>${inside(k).length ? 'It is waiting in the shop.' : 'You had everything in it, so it turned into honeycombs.'}</p>`,
      look: { model: () => crateModel(k, 0, 0, 1), ...crateView, zoom: 0.27 },
    })),
  ].map((p) => ({ kicker: 'Code accepted', ...p, buttons: [next] }));
  prizes.at(-1).buttons = [
    [
      'b_wear',
      crates.length ? 'Open them' : 'Go to the shop',
      () => {
        opening.close();
        if (crates.length) picked = crates[0];
        tab = crates.length ? 'crates' : 'outfits';
        shop();
      },
      1,
    ],
    [
      'b_done',
      'Back to settings',
      () => {
        opening.close();
        openSettings();
      },
    ],
  ];
  const look = CRATES[crates[0]] || { col: '#ffb81f', trim: '#fff3cf' },
    show = opening.show({
      label: 'Opening your present',
      box: {
        model: (open, pull, near) => giftModel(open, pull, near, look.col, look.trim),
        view: giftView,
        col: look.col,
        trim: look.trim,
        scene: look.scene,
        verb: 'Pull the ribbon',
        turns: 3,
        soft: true,
      },
      prizes,
    });
}

// ==== Moving a save ====
const PACK = 'BEES1-';
const packSave = () =>
  PACK + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ ...M, log: [] }))));
function unpackSave(text) {
  try {
    const raw = atob(text.trim().slice(PACK.length).replace(/\s/g, '')),
      o = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))));
    return Number.isFinite(o?.combs) && Array.isArray(o.queens) ? o : null;
  } catch {
    return null;
  }
}
// Puts a different save in place and starts again from it
function swapSave(o) {
  online.freeze();
  try {
    if (o) localStorage.setItem(KEY, JSON.stringify(o));
    else localStorage.removeItem(KEY);
  } catch {}
  location.reload();
}

// ==== How the game looks and feels ====
// [name in the save, what it is called, what it does]
const SWITCHES = [
  ['glow', 'New lighting', 'Shadows, glow and depth. Turn it off for the classic look'],
  ['shake', 'Screen shake'],
  ['vib', 'Vibration', 'On phones and controllers'],
  ['nums', 'Floating numbers', 'Pollen and damage, as they happen'],
  ['calm', 'Less movement', 'Stops swaying, flashes and page effects'],
  ['left', 'Dash button on the left', 'The joystick swaps sides too'],
  ['quick', 'Quick crates', 'Skips to the prize'],
  ['scenes', 'Boss intros', 'Any key or tap skips one'],
  ['pages', 'Honeycomb between pages', 'Without it, pages switch at once'],
  ['fps', 'Show frame rate'],
];
const LOOKS = { auto: 'Auto', high: 'Sharpest', fast: 'Fastest' };
const picture = {
  // How sharp the game is drawn. Auto starts at full and steps down only if this device can't keep up
  step: 0,
  STEPS: [1, 0.75, 0.55],
  gaps: [],
  before: 0,
  settled: false,
  get sharp() {
    return M.gfx === 'high' ? 1 : this.STEPS[M.gfx === 'fast' ? 2 : this.step];
  },
  // 2 is everything, and 1 leaves out the glow in fights. That goes first on a device that can't keep up
  shine: 2,
  get glow() {
    return M.gfx === 'high' ? 2 : M.gfx === 'fast' ? 1 : this.shine;
  },
  // Slower devices also get fewer drifting specks
  get light() {
    return this.sharp < 1;
  },
  watch(ms) {
    if (M.gfx !== 'auto' || this.settled || ms > 250) return;
    this.gaps.push(ms);
    if (this.gaps.length < 100) return;
    const mid = this.gaps.sort((a, b) => a - b)[50];
    this.gaps = [];
    if (this.before && mid > this.before * 0.88) {
      // that didn't help, so whatever holds it back isn't the drawing. Go back to the sharper picture
      this.step--;
      this.settled = true;
      paint();
    } else if (mid > 22 && M.glow && this.shine > 1) {
      this.shine = 1;
    } else if (mid > 22 && this.step < 2) {
      this.before = mid;
      this.step++;
      paint();
    } else this.before = 0;
  },
};
let ticks = 0,
  since = 0;
function frameRate(now) {
  if (!M.fps) return;
  ticks++;
  if (now - since < 500) return;
  $('fps').textContent = Math.round((ticks * 1000) / (now - since)) + ' fps';
  since = now;
  ticks = 0;
}
function applySettings() {
  document.body.classList.toggle('calm', M.calm);
  document.body.classList.toggle('lefty', M.left);
  $('fps').hidden = !M.fps;
}
// A short buzz in the controller or the phone, whichever is being used
function rumble(strong, ms) {
  if (!M.vib) return;
  if (pad.using()) pad.buzz(strong, ms);
  else navigator.vibrate?.(Math.round(ms * 0.6));
}

// ==== The page ====
const sliders = () => `<div class="set">
 <label>Music<input type="range" id="s_m" min="0" max="100" value="${M.music === false ? 0 : Math.round(M.vm * 100)}"></label>
 <label>Sounds<input type="range" id="s_s" min="0" max="100" value="${M.mute ? 0 : Math.round(M.vs * 100)}"></label></div>`;
const switches = () =>
  `<div class="set">${SWITCHES.map(
    ([k, name, about]) =>
      `<label class="chk"><input type="checkbox" id="s_${k}" ${M[k] ? 'checked' : ''}><span>${name}${about ? `<small>${about}</small>` : ''}</span></label>`,
  ).join('')}</div>`;
const looks = () =>
  `<div class="chips" role="group" aria-label="Graphics">${Object.entries(LOOKS)
    .map(([k, name]) => `<button id="s_g_${k}" aria-pressed="${M.gfx === k}">${name}</button>`)
    .join('')}</div><p class="tip">Auto keeps the picture sharp, unless the game starts to lag.</p>`;
const steers = () =>
  `<div class="chips" role="group" aria-label="Touch steering">${Object.entries(STEER)
    .map(([k, name]) => `<button id="s_t_${k}" aria-pressed="${M.steer === k}">${name}</button>`)
    .join('')}</div><p class="tip">${
    {
      float: 'Put your thumb down anywhere and push. A quick tap dashes.',
      fixed: 'The joystick stays in its corner. Tap anywhere else to dash.',
      drag: 'The bees fly to your finger. A second finger dashes.',
    }[M.steer]
  }</p>`;
const canTouch = () => navigator.maxTouchPoints > 0 || tutorial.touch();
const canFill = () => document.fullscreenEnabled && !matchMedia('(display-mode: standalone)').matches;
// The pause menu keeps the longer list folded away
const settings = () =>
  `${sliders()}<button id="s_all" aria-expanded="false">More settings</button><div id="s_rest" hidden>${canTouch() ? `<h3>Touch steering</h3><div id="s_steer">${steers()}</div>` : ''}${switches()}<h3>Graphics</h3>${looks()}</div>`;

function settingsOn() {
  $('s_m').oninput = (e) => {
    M.vm = e.target.value / 100;
    M.music = M.vm > 0;
    levels();
  };
  $('s_s').oninput = (e) => {
    M.vs = e.target.value / 100;
    M.mute = !M.vs;
    levels();
  };
  $('s_s').onchange = () => {
    save();
    sfx.gather('std');
  };
  $('s_m').onchange = save;
  for (const [k] of SWITCHES)
    $('s_' + k).onchange = (e) => {
      M[k] = e.target.checked;
      save();
      applySettings();
      if (k === 'vib' && M.vib) rumble(0.7, 160);
      if (k === 'glow') daylight.renew();
    };
  for (const k in LOOKS)
    $('s_g_' + k).onclick = () => {
      M.gfx = k;
      Object.assign(picture, { step: 0, before: 0, settled: false, gaps: [], shine: 2 });
      for (const n in LOOKS) $('s_g_' + n).setAttribute('aria-pressed', n === k);
      save();
      paint();
    };
  const steerOn = () => {
    for (const k in STEER)
      $('s_t_' + k).onclick = () => {
        M.steer = k;
        save();
        $('s_steer').innerHTML = steers();
        steerOn();
        $('s_t_' + k).focus({ preventScroll: true });
      };
  };
  if ($('s_steer')) steerOn();
  if ($('s_all'))
    $('s_all').onclick = () => {
      const open = $('s_rest').hidden;
      $('s_rest').hidden = !open;
      $('s_all').setAttribute('aria-expanded', open);
      $('s_all').textContent = open ? 'Fewer settings' : 'More settings';
    };
}
function openSettings() {
  mode = 'form';
  panel(
    `<h2>Settings</h2><div class="cog">
 <section><h3>Sound</h3>${sliders()}<h3>Graphics</h3>${looks()}${canFill() ? `<button id="s_full">${document.fullscreenElement ? 'Leave full screen' : 'Full screen'}</button>` : ''}</section>
 <section>${canTouch() ? `<h3>Touch steering</h3><div id="s_steer">${steers()}</div>` : ''}<h3>Play</h3>${switches()}</section>
 <section><h3><label for="s_code">Codes</label></h3><p class="tip">Type a code to get what is inside. ${online.ready() ? 'Save codes and copied saves go' : 'A copied save goes'} here too.</p><div class="row slot"><input id="s_code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Your code"><button id="s_use">Use</button></div><p id="s_said" role="status"></p></section>
 <section>${saveSection()}</section>
 <section><h3>How to play</h3><p>Steer with the mouse, the arrow keys, a controller or the joystick on touch screens. Hover over flowers to gather pollen, and hit the target before sunset.</p><p>Click, press Space or tap Dash to charge through wasps. Once you hit the target, press H or tap Fly home to end the day early.</p><button id="s_tut">Replay tutorial</button></section>
 <section><h3>Tell us what you think</h3><p>Played a few runs? Your feedback helps improve the game.</p><button id="b_fb">Give feedback</button></section></div>
 <div class="row"><button class="go" id="s_ok">Done</button><span class="tip">Version ${VERSION}</span></div>`,
    1,
    'settings',
  );
  settingsOn();
  saveSectionOn();
  $('s_ok').onclick = () => pages.turn(home);
  $('s_tut').onclick = tutorial.replay;
  $('b_fb').onclick = () => pages.turn(feedback);
  if ($('s_full'))
    $('s_full').onclick = async () => {
      try {
        await (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen());
      } catch {}
      if ($('s_full'))
        $('s_full').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen';
    };
  let sure = null; // a save that is waiting for a second tap
  const said = $('s_said'),
    code = $('s_code'),
    use = () => {
      const text = code.value.trim();
      if (sure) return swapSave(sure);
      if (!text) return code.focus();
      if (online.ready() && online.read(text)) return findPage(text);
      if (friends.ready() && friends.read(text) && !Object.hasOwn(GIFTS, scramble(text))) {
        friends.keep(friends.read(text));
        return openFriends();
      }
      if (text.startsWith(PACK)) {
        sure = unpackSave(text);
        said.textContent = sure
          ? `This save has ${combCount(sure.combs)} and ${plural(sure.wins || 0, 'win')}. It replaces the one in this browser.`
          : 'Part of that save is missing. Copy the whole thing and try again.';
        if (sure) $('s_use').textContent = 'Replace';
        return;
      }
      said.textContent = redeem(text) || '';
    };
  code.oninput = () => {
    sure = null;
    said.textContent = '';
    $('s_use').textContent = 'Use';
  };
  code.onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault(); // or the same key press would also press Skip on the present
    use();
  };
  $('s_use').onclick = use;
  $('s_copy').onclick = async () => {
    const out = $('s_out');
    out.value = packSave();
    try {
      await navigator.clipboard.writeText(out.value);
      $('s_done').textContent = 'Copied. Paste it into Codes on the other device.';
    } catch {
      out.hidden = false;
      out.focus();
      out.select();
      $('s_done').textContent = 'Copy the text above and paste it into Codes on the other device.';
    }
  };
  $('s_wipe').onclick = (e) => {
    const l = online.link();
    if (e.target.dataset.sure) {
      online.leave();
      return swapSave(null);
    }
    e.target.dataset.sure = 1;
    e.target.textContent = 'Tap again to erase';
    $('s_done').textContent = l
      ? 'This removes everything from this device. The online save stays, so write the code down if you want it back.'
      : 'This removes your skins, honeycombs, upgrades and runs for good.';
  };
}
