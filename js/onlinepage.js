// What the player sees of the online save: a part of the settings page, and three small pages of their own.

const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1
    ? 'just now'
    : m < 60
      ? plural(m, 'minute') + ' ago'
      : m < 1440
        ? plural(Math.round(m / 60), 'hour') + ' ago'
        : plural(Math.round(m / 1440), 'day') + ' ago';
};
const WHYNOT = {
  off: "Can't reach the online saves right now. Check your internet, or try again later. Your progress is safe on this device.",
  full: 'There is no room for new online saves right now. Try again later.',
  none: 'No save has that code. Check every word and the number.',
};
const codePlate = (code) =>
  `<p class="plate" id="o_code" aria-label="Your save code">${code
    .split('-')
    .map((w) => `<b>${w}</b>`)
    .join('<i>-</i>')}</p>`;
async function copyCode(code, said) {
  try {
    await navigator.clipboard.writeText(code);
    said.textContent = 'Copied.';
  } catch {
    getSelection().selectAllChildren($('o_code'));
    said.textContent = 'Select the code and copy it.';
  }
}

// ==== In the settings ====
const saveSection = () => {
  const l = online.link();
  return `<h3>Your save</h3>${
    !online.ready()
      ? '<p class="tip">It stays in this browser. Copy it to carry on with another device.</p>'
      : l
        ? `<p class="tip" id="o_state">${saveState(l)}</p>${codePlate(l.code)}<p class="tip">Type this code in on another device to carry on there. Anyone who has it can play your save.</p><div class="row"><button class="go" id="o_copy">Copy code</button><button id="o_leave">Stop on this device</button><button id="o_erase">Delete online save</button></div>`
        : `<p class="tip">It only lives in this browser. Save it online to keep it safe and to carry on with any device. It's free, and you don't need a name, an email address or a password.</p><div class="row"><button class="go" id="o_make">Save online</button><button id="o_have">I have a save code</button></div>`
  }<p id="o_said" role="status"></p><div class="row small"><button id="s_copy">Copy my save as text</button><button id="s_wipe">Erase everything</button></div><textarea id="s_out" readonly hidden rows="3" aria-label="Your save"></textarea><p id="s_done" role="status"></p>`;
};
const saveState = (l) =>
  online.trouble === 'off'
    ? `Can't reach the online save right now. It will try again by itself. Last saved ${ago(l.at)}.`
    : `Saved online ${ago(l.at)}.`;
// Called by online.js when something has changed
function saveStatus() {
  const l = online.link();
  if ($('o_state') && l) $('o_state').textContent = saveState(l);
  else if ($('o_state')) openSettings();
}
function saveSectionOn() {
  const said = $('o_said');
  if ($('o_make'))
    $('o_make').onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      said.textContent = 'Saving...';
      const { code, why } = await online.create();
      if (!b.isConnected) return;
      if (code) {
        sfx.prize?.(2);
        return codePage(code);
      }
      b.disabled = false;
      said.textContent = WHYNOT[why];
    };
  if ($('o_have')) $('o_have').onclick = () => findPage();
  if ($('o_copy')) $('o_copy').onclick = () => copyCode(online.link().code, said);
  // both of these ask for a second tap
  const twice = (id, warning, sure, act) => {
    if ($(id))
      $(id).onclick = async (e) => {
        const b = e.currentTarget;
        if (!b.dataset.sure) {
          b.dataset.sure = 1;
          b.textContent = sure;
          said.textContent = warning;
          return;
        }
        b.disabled = true;
        if (await act()) return openSettings();
        b.disabled = false;
        said.textContent = WHYNOT.off;
      };
  };
  twice(
    'o_leave',
    'This device keeps its progress, but it stops updating the online save. Write the code down first.',
    'Tap again to stop',
    () => (online.leave(), true),
  );
  twice(
    'o_erase',
    `This deletes the online save for every device, and the code stops working. This device keeps its progress${friends.circle ? ', but your friends are gone' : ''}.`,
    'Tap again to delete',
    () => online.erase(),
  );
}

// ==== Pages ====
function codePage(code) {
  mode = 'form';
  panel(
    `<h2>Saved online</h2><p>This is your save code. Type it in on another device, and your bees are there.</p>${codePlate(code)}<div class="row"><button class="go" id="o_copy">Copy code</button><button id="o_ok">Done</button></div><p id="o_said" role="status"></p><p class="tip">Write it down or take a screenshot. Anyone who has it can play your save, and nobody can look it up for you if you lose it. You can always find it in Settings on this device.</p>`,
    1,
  );
  $('o_copy').onclick = () => copyCode(code, $('o_said'));
  $('o_ok').onclick = () => pages.turn(home);
  $('o_copy').focus({ preventScroll: true });
}
function findPage(typed = '') {
  mode = 'form';
  panel(
    `<h2>Use a save code</h2><p><label for="o_in">Type the four words and the number.</label></p><div class="row slot wide"><input id="o_in" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="HONEY-OTTER-MAPLE-KITE-4821"><button class="go" id="o_find">Find my save</button></div><p id="o_said" role="status"></p><div class="row"><button id="o_back">Back</button></div>`,
    1,
  );
  const box = $('o_in'),
    said = $('o_said');
  box.value = typed;
  const find = async () => {
    const code = online.read(box.value);
    if (!code) {
      const w = box.value.trim() && online.typo(box.value);
      said.textContent = friends.find(box.value)
        ? 'That is a friend code. It goes on the Friends page.'
        : w
          ? `"${w.toUpperCase()}" is not one of the words we use. Check the spelling.`
          : 'A save code has four words and then four digits.';
      return box.focus();
    }
    $('o_find').disabled = true;
    said.textContent = 'Looking...';
    const { save, why } = await online.find(code);
    if (!box.isConnected) return;
    $('o_find').disabled = false;
    if (why) return (said.textContent = WHYNOT[why]);
    // nothing to lose on a device that has hardly been played on
    if (!M.runs && !M.own.length) return online.join(save, false);
    pickPage(save.data, save.at, (mine) => online.join(save, mine), findPage);
  };
  $('o_find').onclick = find;
  $('o_back').onclick = openSettings;
  box.onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    find();
  };
  box.focus({ preventScroll: true });
}
// Two saves, and only one can stay
function pickPage(theirs, at, choose, back) {
  mode = 'form';
  const card = (id, title, about, o) => {
    const s = online.summary(o);
    return `<section class="which"><h3>${title}</h3><p class="tip">${about}</p><ul><li><b>${plural(s.runs, 'run')}</b>, ${plural(s.wins, 'win')}</li><li>Best run: <b>${s.best}</b> days</li><li><b>${plural(s.skins, 'skin')}</b></li><li><b>${plural(s.feats, 'achievement')}</b></li><li><b>${combCount(s.combs)}</b></li></ul><button id="${id}">Keep this one</button></section>`;
  };
  panel(
    `<h2>Which save do you want?</h2><p>${back ? 'This device already has bees of its own.' : 'You have played on two devices, and they are not the same any more.'} Choose the one to go on with. The other one is replaced.</p><div class="cog two">${card('o_mine', 'On this device', 'What you have here now', M)}${card('o_theirs', 'Online', `Saved ${ago(Date.parse(at) || Date.now())}`, theirs)}</div>${back ? '<div class="row"><button id="o_back">Back</button></div>' : ''}`,
    1,
  );
  const on = (id, mine) =>
    ($(id).onclick = (e) => {
      if (!e.currentTarget.dataset.sure) {
        for (const x of ['o_mine', 'o_theirs']) {
          delete $(x).dataset.sure;
          $(x).className = '';
          $(x).textContent = 'Keep this one';
        }
        e.currentTarget.dataset.sure = 1;
        e.currentTarget.className = 'go';
        e.currentTarget.textContent = 'Tap again to keep it';
        return;
      }
      choose(mine);
      if (mine) home();
    });
  on('o_mine', true);
  on('o_theirs', false);
  if (back) $('o_back').onclick = () => back();
}

// ==== On the way to the main menu ====
// True if something else has to be shown first
function onlineFirst() {
  const newer = online.late();
  if (newer) {
    for (const k of Object.keys(M)) delete M[k];
    Object.assign(M, clone(FRESH));
    load(newer);
    store();
    applySettings();
    dress();
    toast({ icon: 'hive', title: 'Welcome back', text: 'Your save from the other device is here.' });
  } else if (online.clash) {
    const { data, at } = online.clash;
    pickPage(data, at, online.choose);
    return true;
  }
  if (online.ready() && !online.link() && !M.asked && M.runs >= 3 && !tutorial.active) {
    M.asked = true;
    save();
    toast({
      icon: 'hive',
      title: 'Keep your bees safe',
      text: 'They only live in this browser. Save them online in Settings, without an account.',
    });
  }
  return false;
}
