// Draws pictures ahead of time, on several processor cores at once where the browser allows it.
//
//   bakery.want(true, 'flower', 'daisy')   put it on the list. true means the game can't open without it
//   bakery.get('flower', 'daisy')          the finished picture. Draws it on the spot if it isn't ready
//
// The workers and the page take jobs off the same list. If workers don't start, which is normal when the game is
// opened as a file, the page simply does all of them itself.

const bakery = (() => {
  const LINKS = ['icon', 'thumb', 'crate', 'badge', 'mug', 'pal']; // these end up in <img>, so they are kept as links
  const made = new Map(), // name -> finished pictures
    open = new Map(), // name -> a job that has not been finished
    lists = { true: [], false: [] }; // names still to start, the ones the game can't open without first
  const unwanted = new Set(); // being drawn when they were dropped
  let team = [],
    all = 0;
  const nameOf = (what) => what.join('|');

  function finish(name, value) {
    if (made.has(name)) return;
    if (unwanted.delete(name)) return value.forEach?.((c) => c.close?.());
    made.set(name, value);
    open.get(name)?.done(value);
    open.delete(name);
  }
  function draw([kind, ...args]) {
    const list = RECIPES[kind](...args);
    return LINKS.includes(kind) ? list[0].toDataURL() : list;
  }
  function get(...what) {
    const name = nameOf(what);
    if (!made.has(name)) finish(name, draw(what));
    return made.get(name);
  }
  function want(must, ...what) {
    const name = nameOf(what);
    if (made.has(name)) return Promise.resolve(made.get(name));
    if (open.has(name)) return open.get(name).promise;
    const job = { what, must, at: 0 };
    job.promise = new Promise((done) => (job.done = done));
    open.set(name, job);
    lists[must].push(name);
    all++;
    return job.promise;
  }
  // The next job nobody has started
  function next() {
    for (const list of [lists.true, lists.false])
      while (list.length) {
        const name = list.shift();
        if (open.has(name)) return name;
      }
  }

  // ==== Workers ====
  function feed(one) {
    // two at a time, so there is always one waiting when the other is finished
    while (one.busy.size < 2) {
      const name = next();
      if (!name) return;
      one.busy.add(name);
      one.worker.postMessage({ name, what: open.get(name).what });
    }
  }
  function lose(one) {
    team = team.filter((t) => t !== one);
    one.worker.terminate();
    // whatever it was doing goes back to the front of the list
    for (const name of one.busy) if (open.has(name)) lists[open.get(name).must].unshift(name);
    team.forEach(feed);
  }
  function hire() {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return;
    const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
    for (let i = 0; i < n; i++)
      try {
        const one = { worker: new Worker('js/worker.js?v=' + VERSION), busy: new Set() };
        one.worker.onmessage = ({ data }) => {
          if (data.ready) return feed(one);
          one.busy.delete(data.name);
          if (data.failed) {
            // let the page have a go at this one
            if (open.has(data.name)) lists.true.unshift(data.name);
          } else finish(data.name, data.blob ? URL.createObjectURL(data.blob) : data.list);
          feed(one);
        };
        one.worker.onerror = (e) => {
          e.preventDefault?.();
          lose(one);
        };
        team.push(one);
      } catch {
        return;
      }
  }
  // Draws one picture on the page. Returns false when there is nothing left to start
  function help() {
    const name = next();
    if (!name) return false;
    try {
      get(...open.get(name).what);
    } catch (e) {
      console.error(e); // one bad picture should not stop the game from opening
      finish(name, []);
    }
    return true;
  }
  // Forgets pictures, and jobs that nobody needs any more
  function drop(test) {
    for (const [name, list] of made)
      if (test(name.split('|'))) {
        made.delete(name);
        list.forEach?.((c) => c.close?.());
      }
    for (const [name, job] of open)
      if (test(job.what)) {
        open.delete(name);
        if (team.some((one) => one.busy.has(name))) unwanted.add(name);
      }
  }
  // Draws whatever is left on the list without getting in the way. Without workers the page has to do it: one picture
  // at a time, well spread out, and never in the middle of a day
  let finishing = false;
  async function rest() {
    if (finishing) return;
    finishing = true;
    if (!team.length) hire();
    while (open.size) {
      team.forEach(feed);
      await new Promise((r) => setTimeout(r, 60));
      if (!team.length && mode !== 'day') help();
    }
    team.forEach(lose);
    finishing = false;
  }
  return {
    get,
    want,
    drop,
    // The finished picture, or nothing if it isn't ready
    peek: (...what) => made.get(nameOf(what)),
    finish: rest,
    hire,
    help,
    // Sends the workers home, when they are done or have stopped answering. Unfinished jobs go back on the list
    rest: () => team.forEach(lose),
    get helpers() {
      return team.length;
    },
    get all() {
      return all;
    },
    get left() {
      return open.size;
    },
    get must() {
      let n = 0;
      for (const job of open.values()) n += job.must;
      return n;
    },
  };
})();
