// Keeps the save online as well, so a player can carry on with another device. There are no accounts: a player gets a
// code of four words and a number, and whoever has the code has the save. The database only ever sees a hash of it.
// server/saves.sql is the other half. onlinepage.js is what the player gets to see.
//
// How two devices stay out of each other's way: the database counts every change (rev), and this device remembers which
// one it saw last and what was in it. If only one side has changed, that side wins without a question. If both have,
// the player chooses. The game never waits for any of this, and without internet it simply plays on.

// 256 words, so each one is worth exactly 8 bits. Never change or reorder them: old codes are made of these
const WORDS =
  `acorn acrobat agate amber anchor apple april apron arrow aster atlas autumn badger bagel bamboo banana barley basil basket
beaver berry birch biscuit bison blossom bonnet border bottle branch breeze brick bridge bronze brook bubble bucket button
cabin cactus camel candle canoe canyon caramel carpet carrot castle cedar celery cherry chestnut cinema circle citrus clover
cobalt cocoa comet compass copper coral cotton cricket crystal cupcake daisy dolphin domino donkey dragon drum eagle easel
echo elbow ember engine fabric falcon feather fern fiddle finch flame flannel flute forest fossil fountain fox galaxy garden
garlic gecko giant ginger glacier globe goblin granite gravel guitar hammock harbor harvest hazel hedge heron hill honey
horizon igloo indigo island ivory jacket jaguar jasmine jelly jigsaw jungle kettle kite kitten koala ladder lagoon lantern
lava lemon lilac lily lizard llama lobster lotus magnet mango maple marble meadow melon mint mirror mitten monkey moss
muffin mustard napkin nectar needle nest noodle nutmeg oasis ocean olive onion orange orbit orchid otter owl oyster paddle
panda papaya parrot pasta pebble pencil penguin pepper picnic pigeon pillow pilot planet plum pocket pond poppy potato prism
pudding puffin pumpkin puzzle quartz quilt rabbit raccoon radish rainbow raven ribbon river robin rocket saddle saffron salmon
sandal saturn scarf seashell shadow silver sketch sloth snail socket sparrow spinach spiral spruce squirrel stable starfish
stone summer sunset swan teapot temple thistle thunder tiger timber toast tomato topaz tornado tractor tulip tunnel turnip
turtle umbrella valley vanilla velvet violet violin volcano waffle walnut walrus whistle willow window winter wizard yogurt zebra`.split(
    /\s+/,
  );

const online = (() => {
  const LINK = KEY + '-online',
    // Settings belong to a device, and feedback is only for whoever the player sends it to. Neither goes online
    STAYS = new Set(
      'mute music vs vm shake vib nums calm steer left quick scenes pages fps gfx log fb id tutorialKeep asked'.split(
        ' ',
      ),
    );
  let busy = false,
    timer = 0,
    lastTry = 0,
    fresh = null, // a newer save from another device, waiting for the right moment
    clash = null, // the same, but this device has changed as well
    trouble = '', // '', 'off', 'full' or 'gone'
    begun = false,
    frozen = false; // another save is being put in place, and the page is about to reload

  const ready = () => !!(ONLINE.url && ONLINE.key && globalThis.crypto?.subtle);

  // ==== What is remembered on this device: { id, code, rev, last, at } ====
  function link() {
    try {
      const l = JSON.parse(localStorage.getItem(LINK));
      return ready() && l && /^[0-9a-f]{64}$/.test(l.id) && typeof l.code === 'string' ? l : null;
    } catch {
      return null;
    }
  }
  function keepLink(l) {
    try {
      if (l) localStorage.setItem(LINK, JSON.stringify(l));
      else localStorage.removeItem(LINK);
    } catch {}
  }

  // ==== Codes ====
  const flat = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  // HONEY-OTTER-MAPLE-KITE-4821, however it was typed. Returns null if it can't be a save code
  function read(text) {
    const [, letters, digits] = flat(text).match(/^([a-z]+)(\d{4})$/) || [];
    const split = (rest, n) => {
      if (!n) return rest ? null : [];
      for (const w of WORDS)
        if (rest.startsWith(w)) {
          const more = split(rest.slice(w.length), n - 1);
          if (more) return [w, ...more];
        }
      return null;
    };
    const words = letters && split(letters, 4);
    return words ? [...words, digits].join('-').toUpperCase() : null;
  }
  // The first word that is not in the list, to help somebody who made a typo
  const typo = (text) => (text.toLowerCase().match(/[a-z]+/g) || []).find((w) => !WORDS.includes(w));
  function newCode() {
    const r = crypto.getRandomValues(new Uint8Array(4)),
      n = crypto.getRandomValues(new Uint32Array(1))[0] % 10000;
    return [...[...r].map((i) => WORDS[i]), String(n).padStart(4, '0')].join('-').toUpperCase();
  }
  async function hash(code) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('one-more-bee/' + flat(code)));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  // ==== Saves ====
  // The same save always gives the same text, whatever order things are in
  const stable = (v) =>
    Array.isArray(v)
      ? `[${v.map(stable).join()}]`
      : v && typeof v === 'object'
        ? `{${Object.keys(v)
            .sort()
            .map((k) => JSON.stringify(k) + ':' + stable(v[k]))
            .join()}}`
        : JSON.stringify(v);
  const pack = (m) =>
    stable(
      JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(m || {}).filter(([k]) => !STAYS.has(k))))),
    );
  // A save from somewhere else may hold anything, and parts of it end up on the page. Real ones have no markup in them
  const scrub = (v) =>
    typeof v === 'string'
      ? v.replace(/[<>&"'`]/g, '')
      : Array.isArray(v)
        ? v.map(scrub)
        : v && typeof v === 'object'
          ? Object.fromEntries(
              Object.entries(v)
                .filter(([k]) => /^[\w.:-]{1,40}$/.test(k) && k !== '__proto__')
                .map(([k, x]) => [k, scrub(x)]),
            )
          : v;
  const stays = (m) => Object.fromEntries(Object.entries(m || {}).filter(([k]) => STAYS.has(k)));
  const combine = (theirs, mine) => ({ ...scrub(theirs), ...stays(mine) });

  // ==== Talking to the database ====
  async function call(fn, args, late) {
    const r = await fetch(`${ONLINE.url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ONLINE.key },
      body: JSON.stringify(args),
      keepalive: late, // lets it finish after the page has been closed
      signal: AbortSignal.timeout?.(9000),
    });
    if (!r.ok) throw new Error('online ' + r.status);
    return r.json();
  }
  function gone() {
    keepLink(null);
    trouble = 'gone';
    toast({
      icon: 'hive',
      title: 'No longer saved online',
      text: 'The online save was deleted. Everything is still here on this device.',
    });
  }
  // Leaving a day halfway only keeps the time on its clock, and opening the game can bring a favour from next door or
  // something new from an update. None of that is worth a question
  const quiet = (text) => {
      const o = JSON.parse(text);
      if (o?.run) delete o.run.clock;
      if (o?.keith) o.keith = { ...FRESH.keith, n: o.keith.n };
      for (const k in FRESH) if (o && JSON.stringify(o[k]) === JSON.stringify(FRESH[k])) delete o[k];
      return JSON.stringify(o);
    },
    same = (a, b) => a === b || (!!a && !!b && quiet(a) === quiet(b));
  // Something newer is online. mine is what this device has, as text
  function meet(r, mine, l) {
    const theirs = stable(r.data);
    if (theirs === mine) keepLink({ ...l, rev: r.rev, last: mine, at: Date.now() });
    else if (same(mine, l.last)) fresh = r;
    else clash = r;
  }

  async function push(late) {
    const l = link();
    if (!l || frozen || busy || clash || fresh || M.tutorialKeep) return;
    const now = pack(M);
    if (now === l.last) return;
    clearTimeout(timer);
    busy = true;
    lastTry = Date.now();
    store(); // so that what is online is never ahead of what is here
    try {
      const r = await call('bee_save', { p_id: l.id, p_data: JSON.parse(now), p_base: l.rev }, late);
      trouble = '';
      if (link()?.id !== l.id) return; // unlinked in the meantime
      if (r.ok) keepLink({ ...l, rev: r.rev, last: now, at: Date.now() });
      else if (r.why === 'newer') meet(r, now, l);
      else if (r.why === 'gone') gone();
      else trouble = 'full';
    } catch {
      trouble = 'off';
    } finally {
      busy = false;
      told();
    }
    if (trouble === 'off') timer = setTimeout(push, 45000);
    else nudge();
  }
  // Called for every save. Waits until things calm down, and never sends more than one in 15 seconds
  function nudge() {
    if (!link()) return;
    clearTimeout(timer);
    timer = setTimeout(push, Math.max(3500, lastTry + 15000 - Date.now()));
  }
  async function pull(mine) {
    const l = link();
    if (!l || busy) return;
    busy = true;
    try {
      const r = await call('bee_load', { p_id: l.id });
      trouble = '';
      if (link()?.id !== l.id) return;
      if (!r) gone();
      else if (r.rev !== l.rev) meet(r, begun ? pack(M) : mine, l);
    } catch {
      trouble = 'off';
    } finally {
      busy = false;
    }
    if (begun) {
      if (mode === 'home' && (fresh || clash)) home();
      told();
      nudge();
    }
  }
  const told = () => globalThis.saveStatus?.();

  // ==== Moments ====
  // The first look happens behind the loading screen, long before the menu is there
  if (link()) pull(pack(SAVED));
  addEventListener('online', () => push());
  document.addEventListener('visibilitychange', () => {
    if (!begun) return;
    if (document.hidden) push(true);
    else if (mode === 'home') pull();
  });
  addEventListener('pagehide', () => begun && push(true));

  return {
    ready,
    link,
    call,
    read,
    typo,
    nudge,
    summary: (o) => ({
      runs: +o?.runs || 0,
      wins: +o?.wins || 0,
      best: +o?.best || 0,
      skins: Array.isArray(o?.own) ? o.own.length : 0,
      feats: Object.values(o?.ach || {}).filter(Boolean).length,
      combs: +o?.combs || 0,
    }),
    get trouble() {
      return trouble;
    },
    get frozen() {
      return frozen;
    },
    get busy() {
      return busy;
    },
    get clash() {
      return clash;
    },
    // The save to open the game with, if another device has been further
    first() {
      begun = true;
      if (!fresh) return null;
      const l = link(),
        r = fresh;
      fresh = null;
      keepLink({ ...l, rev: r.rev, last: stable(r.data), at: Date.now() });
      return combine(r.data, SAVED);
    },
    // The same when it only arrives later: home() asks for it, so it never interrupts a run
    late() {
      if (!fresh) return null;
      const l = link(),
        r = fresh;
      fresh = null;
      if (!l) return null;
      if (!same(pack(M), l.last)) {
        clash = r;
        return null;
      }
      keepLink({ ...l, rev: r.rev, last: stable(r.data), at: Date.now() });
      return combine(r.data, M);
    },
    // Puts this save online for the first time. Returns the code, or what went wrong
    async create() {
      for (let i = 0; i < 3; i++) {
        const code = newCode(),
          id = await hash(code),
          now = pack(M);
        try {
          const r = await call('bee_save', { p_id: id, p_data: JSON.parse(now), p_base: 0 });
          if (r.ok) {
            keepLink({ id, code, rev: r.rev, last: now, at: Date.now() });
            trouble = '';
            return { code };
          }
          if (r.why === 'full') return { why: 'full' };
        } catch {
          return { why: 'off' };
        }
      }
      return { why: 'off' };
    },
    // Looks a code up without changing anything. Returns { save }, or what went wrong
    async find(code) {
      try {
        const id = await hash(code),
          r = await call('bee_load', { p_id: id });
        return r ? { save: { ...r, id, code } } : { why: 'none' };
      } catch {
        return { why: 'off' };
      }
    },
    // Starts using a save that was found, either with what is online or with what is on this device
    join({ id, code, rev, data }, mine) {
      const theirs = stable(data);
      keepLink({ id, code, rev, last: theirs, at: Date.now() });
      if (mine) push();
      else swapSave(combine(data, M));
    },
    choose(mine) {
      const l = link(),
        r = clash;
      clash = null;
      if (!l || !r) return;
      keepLink({ ...l, rev: r.rev, last: stable(r.data), at: Date.now() });
      if (mine) push();
      else swapSave(combine(r.data, M));
    },
    // From here on what this page still has in memory must not reach the save any more, here or online
    freeze() {
      frozen = true;
      clearTimeout(timer);
    },
    leave() {
      clearTimeout(timer);
      fresh = clash = null;
      trouble = '';
      keepLink(null);
    },
    async erase() {
      const l = link();
      if (!l) return true;
      try {
        await call('bee_erase', { p_id: l.id });
      } catch {
        return false;
      }
      this.leave();
      return true;
    },
  };
})();
