// Draws pictures away from the page, so the page stays smooth. bakery.js starts a few of these and hands out the jobs.
// It loads the same files as the game, with stand-ins for the parts of a page they expect to find.

self.window = self;
self.document = { createElement: () => new OffscreenCanvas(1, 1), getElementById: () => null };
self.M = { wear: {}, own: [], bugs: {} };
self.R = self.G = null;
importScripts(
  ...'config lowpoly models champmodels visitmodels outfits crate-items scenery places bossmodels giantmodels bossacts giantacts crates festive bugbook cardicons icons recipes'
    .split(' ')
    .map((f) => `${f}.js${self.location.search}`),
);

self.onmessage = async ({ data: { name, what } }) => {
  try {
    const [kind, ...args] = what,
      list = RECIPES[kind](...args);
    if (['icon', 'thumb', 'crate', 'badge', 'mug', 'pal'].includes(kind))
      postMessage({ name, blob: await list[0].convertToBlob() });
    else {
      // some recipes add a few numbers to the pictures
      const all = list.map((c) => (typeof c === 'number' ? c : c.transferToImageBitmap()));
      postMessage(
        { name, list: all },
        all.filter((c) => typeof c !== 'number'),
      );
    }
  } catch {
    postMessage({ name, failed: true });
  }
};
postMessage({ ready: true });
