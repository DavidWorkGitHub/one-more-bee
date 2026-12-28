// Skins that have to be earned. Some say what to do. The secret ones only give a riddle until they are won.
// goal is how much is needed, and have() is how far the player has got.

const QUESTS = {
  'hat.flowers': { goal: 1000, have: () => M.tally.flowers, text: 'Empty 1,000 flowers' },
  'hat.horn': { goal: 40, have: () => M.bugs?.beetle, text: 'Beat 40 beetles' },
  'trail.honey': { goal: 75, have: () => M.tally.combs, text: 'Pick up 75 honeycombs on the maps' },
  'coat.china': {
    goal: 3,
    have: () => M.tally.spotless,
    text: 'From day 3 on, clear 3 days in a row without losing a bee',
    riddle: 'It cracks if you drop a single bee. Can you carry it for three days?',
  },
  'face.granny': {
    goal: 5,
    have: () => M.bugs?.weaver,
    text: 'Beat the Weaver 5 times',
    riddle: 'She keeps leaving these behind after every fight. Fight number five should do it.',
  },
  'trail.flames': {
    goal: 4,
    have: () => M.tally.combo,
    text: 'Beat 4 enemies with one dash',
    riddle: 'One dash. Not two wasps. Not even three.',
  },
  'wings.gold': {
    goal: 4,
    have: () => M.dareBest,
    text: 'Win a challenge run with 4 or more rules',
    riddle: 'For those who make life harder on purpose, and win anyway.',
  },
  'hat.vespera': {
    goal: 1,
    have: () => M.tally.swift,
    text: 'Beat Vespera with half the day to spare',
    riddle: 'Take it from her while the sun is still high.',
  },
  'trail.aurora': {
    goal: 15,
    have: () => Math.max(M.far || 0, M.best || 0),
    text: 'Clear day 15 by flying on after a win',
    riddle: 'Fly north, past the edge of the map. Day 10 is not the end.',
  },
  'face.keith': {
    goal: 1,
    have: () => M.bugs?.keith,
    text: 'Calm Big Keith down',
    riddle: 'It belongs to somebody who has never once finished his breakfast.',
  },
  'trail.crumbs': {
    goal: 1,
    have: () => M.bugs?.machine,
    text: 'Break the Honey Machine',
    riddle: 'What is left of breakfast when the last engine stops.',
  },
  'hat.veil': {
    goal: 3,
    have: () => M.bugs?.keeper,
    text: 'Beat the Beekeeper 3 times',
    riddle: 'Knock it off his head. Then again. And then once more, to be sure.',
  },
  'hat.pip': {
    goal: 3,
    have: () => M.tally.pip,
    text: 'Walk Pip home 3 times',
    riddle: 'A small friend with squeaky boots keeps getting lost. His mum can knit.',
  },
  'hat.sweat': {
    goal: 5,
    have: () => M.tally.gary,
    text: "Win 5 of Gary's dares",
    riddle: 'For somebody who never says no. Not even to a frog with a stopwatch.',
  },
  'hat.rock': {
    goal: 5,
    have: () => M.tally.rocks,
    text: 'Buy 5 rocks from Nigel',
    riddle: 'It does nothing. It costs far too much. You will want five.',
  },
  // all four come together
  'coat.nightmare': {
    goal: 1,
    have: () => M.night.wins,
    text: 'Get through a whole nightmare',
  },
  'hat.nightmare': { goal: 1, have: () => M.night.wins, text: 'Get through a whole nightmare', quiet: 1 },
  'face.nightmare': { goal: 1, have: () => M.night.wins, text: 'Get through a whole nightmare', quiet: 1 },
  'wings.nightmare': { goal: 1, have: () => M.night.wins, text: 'Get through a whole nightmare', quiet: 1 },
  'coat.prism': {
    goal: 0, // all the others, counted below
    have: () => Object.keys(QUESTS).filter((id) => id !== 'coat.prism' && M.own.includes(id)).length,
    text: 'Win every other challenge skin',
    riddle: 'What do you get when every other secret shines at once?',
  },
};
// The hats of whoever is in the vault can't be won for now. Players who have one already keep it
for (const k of VAULT) delete QUESTS[{ nigel: 'hat.rock', pip: 'hat.pip', gary: 'hat.sweat' }[k]];
QUESTS['coat.prism'].goal = Object.keys(QUESTS).length - 1;
const progress = (id) => Math.min(QUESTS[id].goal, QUESTS[id].have() || 0);

// Remembers the best the player has done at something, or adds to a running total
const tallyBest = (k, n) => (M.tally[k] = Math.max(M.tally[k] || 0, n));
const tallyAdd = (k, n = 1) => (M.tally[k] = (M.tally[k] || 0) + n);
// Called when a day is cleared
function dayTally() {
  tallyAdd('days');
  if (R.day >= 3) R.spotless = G.lost ? 0 : (R.spotless || 0) + 1;
  tallyBest('spotless', R.spotless || 0);
  if (G.boss?.kind === 'queen' && G.t >= G.T / 2) tallyBest('swift', 1);
}
// Hands over every skin that has been earned, and then every achievement
function checkQuests(opening) {
  for (const id in QUESTS)
    if (!M.own.includes(id) && progress(id) >= QUESTS[id].goal) {
      M.own.push(id);
      if (QUESTS[id].quiet) continue; // the one before it has said it all
      const [slot, k] = id.split('.'),
        [name, , tier] = OUTFITS.SHOP[slot].items[k];
      toast({
        img: thumb(slot, k),
        title: k === 'nightmare' ? 'The nightmare bee' : `${OUTFITS.TIERS[tier].name} skin: ${name}`,
        text:
          QUESTS[id].text +
          (k === 'nightmare' ? '. Horns, eyes, wings and coat are in the shop.' : '. Put it on in the shop.'),
      });
      sfx.prize(tier);
      save();
    }
  checkEarned(opening);
}
function checkTally() {
  for (const k in M.tally) if (!(M.tally[k] >= 0) || !Number.isFinite(M.tally[k])) delete M.tally[k];
}
