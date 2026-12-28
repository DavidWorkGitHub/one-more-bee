// Friends: a friend code, a made-up bee name, today's scores and presents. server/friends.sql is the other half, and
// friendspage.js is what the player gets to see.
//
// It is made with children in mind. There is no chat, and nobody can type a name: a name is a number, and the words
// that go with it are below. Friends only see how somebody's bee is dressed and how far they have flown.
//
// It belongs to the online save, so it works on every device with the same save code. The two codes are nothing alike.
// The save code opens the save, so that one stays private. The friend code only lets somebody ask to be friends.

// 64 and 64, which makes 4096 names. Never change the order, or everybody gets a new name
const BEE_NAMES = [
  `Brave Bouncy Breezy Bright Bubbly Busy Buzzy Cheerful Cheery Chirpy Clever Cosy Crafty Curious Daring Dashing
Dizzy Dreamy Fearless Fluffy Frosty Funky Fuzzy Gentle Giggly Glowing Golden Goofy Happy Honest Humming Jazzy
Jolly Jumpy Kind Lively Loyal Lucky Merry Mighty Misty Nimble Noble Peppy Perky Plucky Polite Proud
Quick Rosy Royal Shiny Snappy Snowy Sparkly Speedy Starry Stripy Sunny Swift Twinkly Wiggly Wise Zippy`,
  `Acorn Alpaca Badger Beetle Bunny Butterfly Cheetah Clover Comet Cricket Daisy Dolphin Dormouse Dragon Dragonfly Duckling
Falcon Finch Firefly Fox Gecko Giraffe Hamster Hedgehog Heron Kangaroo Kitten Koala Ladybird Lemur Lion Llama
Lynx Meerkat Narwhal Newt Octopus Otter Owl Panda Penguin Phoenix Pony Puffin Puppy Quokka Rabbit Reindeer
Robin Seahorse Seal Sloth Sparrow Squirrel Starfish Swan Tiger Toucan Turtle Unicorn Wombat Wren Yeti Zebra`,
].map((list) => list.split(/\s+/));

const friends = (() => {
  const INVITE = KEY + '-invite',
    STALE = 90000, // ms after which it is worth asking again
    PRESENT = 5, // honeycombs in one
    MOST = 40000; // points nobody can reach in ten days. Scores come from other people's browsers, so check them
  let circle = null, // what the database said last, tidied up
    owner = '', // the save it belongs to
    at = 0,
    asking = null,
    trouble = false,
    invite = null; // a friend code from a link

  const ready = () => online.ready();
  const mine = () => {
    const id = online.link()?.id;
    return id && id === owner ? circle : null;
  };

  // ==== Codes and names ====
  // KX7-QP42, however it was typed. Which places have digits is fixed, so an O for a 0 is no problem
  function read(text) {
    const c = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 7) return null;
    const out = [...c]
      .map((x, i) =>
        [2, 5, 6].includes(i)
          ? ({ O: 0, Q: 0, D: 0, I: 1, L: 1, Z: 2, S: 5, G: 6, B: 8 }[x] ?? x)
          : ({ 1: 'L', 2: 'Z', 6: 'G', 8: 'B' }[x] ?? x),
      )
      .join('');
    return /^([B-DF-HJ-NP-RTV-XZ]{2}\d){2}\d$/.test(out) ? out : null;
  }
  // The same, out of a whole message or a link that somebody has pasted
  const find = (text) =>
    read(text) ||
    text
      .split(/[\s=#.,!]+/)
      .map(read)
      .find(Boolean) ||
    null;
  const show = (c) => c.slice(0, 3) + '-' + c.slice(3);
  const nameOf = (n) => `${BEE_NAMES[0][n >> 6]} ${BEE_NAMES[1][n & 63]}`;
  const anyName = () => Math.floor(Math.random() * 4096);

  // ==== The answer from the database ====
  const whole = (x, top) => Math.min(top, Math.max(0, Math.floor(+x) || 0)),
    name = (n) => nameOf(whole(n, 4095));
  // Only things the shop knows. Everything else is left out
  const clothes = (w) =>
    Object.fromEntries(
      Object.entries(OUTFITS.SHOP)
        .filter(([slot, { items }]) => typeof w?.[slot] === 'string' && Object.hasOwn(items, w[slot]))
        .map(([slot]) => [slot, w[slot]]),
    );
  const list = (x) => (Array.isArray(x) ? x : []);
  function take(c) {
    owner = online.link()?.id || '';
    at = Date.now();
    circle = c && {
      code: read(String(c.code)) || '',
      number: whole(c.name, 4095),
      name: name(c.name),
      friends: list(c.friends).map((f) => ({
        key: String(whole(f.key, 1e15)),
        name: name(f.name),
        wear: clothes(f.wear),
        best: whole(f.best, DAYS),
        far: whole(f.far, 9999),
        wins: whole(f.wins, 99999),
        feats: whole(f.ach, Object.keys(ACH).length),
        gave: f.gave === true,
        got: whole(f.got, 1e6),
        quick: whole(f.quick, 999999),
        rush: cleanLaps(f.rush).slice(0, rush.NINE),
        night: whole(f.night, 9999),
        nights: whole(f.nights, 99999),
        day:
          f.day && whole(f.day.best, 1e6) <= MOST
            ? {
                date: String(f.day.date),
                best: whole(f.day.best, MOST),
                days: whole(f.day.days, DAYS),
                laps: cleanLaps(f.day.laps),
              }
            : null,
      })),
      asks: list(c.asks).map((f) => ({
        key: String(whole(f.key, 1e15)),
        name: name(f.name),
        wear: clothes(f.wear),
      })),
      asked: list(c.asked).map((f) => ({ key: String(whole(f.key, 1e15)), name: name(f.name) })),
    };
    // forget about the presents of people who are not friends any more
    if (circle)
      for (const k of Object.keys(M.mates)) if (!circle.friends.some((f) => f.key === k)) delete M.mates[k];
  }
  async function ask(fn, args = {}) {
    const id = online.link()?.id;
    if (!id) return { why: 'gone' };
    try {
      const r = await online.call(fn, { p_id: id, ...args });
      if (online.link()?.id !== id) return { why: 'off' };
      trouble = false;
      return r;
    } catch {
      trouble = true;
      return { why: 'off' };
    }
  }
  // Something the player did. The answer always holds the whole page
  async function act(fn, args) {
    const r = (await ask(fn, args)) || { why: 'gone' };
    if ('circle' in r) take(r.circle);
    return r;
  }
  // Looks whether anything is new. Several at once share one question
  function refresh() {
    if (!ready() || !online.link()) return Promise.resolve();
    asking ??= ask('bee_friends').then((r) => {
      asking = null;
      at = Date.now();
      if (r?.why) return;
      take(r);
      friendNews();
    });
    return asking;
  }

  // ==== Presents ====
  const waitingFrom = (f) => Math.max(0, f.got - whole(M.mates[f.key], 1e6));
  const presents = () => (mine()?.friends || []).filter(waitingFrom);

  // ==== Links ====
  // …/one-more-bee/#friend=KX7QP42 brings a code along. It is kept until the player has had time to use it
  try {
    const [, c] = location.hash.match(/^#friend=([\w-]{7,9})$/) || [];
    if (c && read(c)) {
      localStorage.setItem(INVITE, read(c));
      history.replaceState(null, '', location.pathname + location.search);
    }
    invite = read(localStorage.getItem(INVITE) || '');
  } catch {}

  document.addEventListener('visibilitychange', () => !document.hidden && mode === 'home' && refresh());

  return {
    PRESENT,
    ready,
    read,
    find,
    show,
    nameOf,
    anyName,
    refresh,
    presents,
    waitingFrom,
    get circle() {
      return mine();
    },
    get trouble() {
      return trouble;
    },
    get invite() {
      return ready() ? invite : null;
    },
    // Holds on to a code until the player gets to use it
    keep(c) {
      invite = c;
      try {
        localStorage.setItem(INVITE, c);
      } catch {}
    },
    used() {
      invite = null;
      try {
        localStorage.removeItem(INVITE);
      } catch {}
    },
    // Called whenever the menu opens
    soon: () => Date.now() - at > STALE && refresh(),
    // How many things are waiting on the friends page
    news: () => (mine()?.asks.length || 0) + presents().length,
    link: () => link + '#friend=' + mine().code,
    // Joins, or takes another name or code. The save has to be online first, because that is where it belongs
    async join(n, fresh = false) {
      if (!online.link()) {
        const { why } = await online.create();
        if (why) return { why };
      }
      return act('bee_join', { p_name: n, p_fresh: fresh });
    },
    ask: (code) => act('bee_ask', { p_code: code }),
    answer: (key, yes) => act('bee_answer', { p_key: +key, p_yes: yes }),
    give: (key) => act('bee_gift', { p_key: key ? +key : null }),
    async leave() {
      const r = await ask('bee_part');
      if (r?.why) return false;
      take(null);
      M.mates = {};
      save();
      return true;
    },
    // Banked and remembered together, so one present can never be collected twice. Returns the honeycombs
    collect(f) {
      const n = waitingFrom(f) * PRESENT;
      if (!n) return 0;
      M.mates[f.key] = f.got;
      M.combs += n;
      save();
      return n;
    },
    // Everybody's best Boss Rush: most bosses first, and then the fastest
    rushTimes() {
      const me = M.rush.laps || [];
      return [
        ...(mine()?.friends || []).map((f) => ({ name: f.name, wear: f.wear, laps: f.rush })),
        { me: true, name: 'You', wear: M.wear, laps: me },
      ]
        .filter((r) => r.laps.length)
        .sort((a, b) => b.laps.length - a.laps.length || a.laps.at(-1) - b.laps.at(-1) || !!b.me - !!a.me);
    },
    // Everybody's longest nightmare
    nights() {
      const { best: days, wins } = M.night;
      return [
        ...(mine()?.friends || []).map((f) => ({
          name: f.name,
          wear: f.wear,
          days: f.night,
          wins: f.nights,
        })),
        { me: true, name: 'You', wear: M.wear, days, wins },
      ]
        .filter((r) => r.days)
        .sort((a, b) => b.days - a.days || b.wins - a.wins || !!b.me - !!a.me);
    },
    // The same people by the clock: whoever got furthest, and then whoever was there first
    times() {
      const day = today(),
        me = M.daily?.date === day ? M.daily : null;
      return [
        ...(mine()?.friends || [])
          .filter((f) => f.day?.date === day)
          .map((f) => ({ name: f.name, wear: f.wear, laps: f.day.laps })),
        ...(me ? [{ me: true, name: 'You', wear: M.wear, laps: me.laps || [] }] : []),
      ].sort(
        (a, b) =>
          b.laps.length - a.laps.length || (a.laps.at(-1) || 0) - (b.laps.at(-1) || 0) || !!b.me - !!a.me,
      );
    },
    // Today's daily challenge: everybody who has played it, best first, with the player among them
    board() {
      const day = today(),
        me = M.daily?.date === day ? M.daily : null;
      return [
        ...(mine()?.friends || [])
          .filter((f) => f.day?.date === day)
          .map((f) => ({ name: f.name, wear: f.wear, points: f.day.best, days: f.day.days })),
        ...(me ? [{ me: true, name: 'You', wear: M.wear, points: me.best, days: me.days }] : []),
      ].sort((a, b) => b.points - a.points || !!b.me - !!a.me);
    },
  };
})();
