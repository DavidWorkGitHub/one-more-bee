# Tutorial

A ten-step walkthrough that runs by itself the first time the game opens. It points at the real buttons and the real field, and most steps finish when the player does the thing.

## Change the steps

Edit the `TUTORIAL` list in [`js/tutorial-steps.js`](../js/tutorial-steps.js). Reorder, remove or add entries; the step counter updates itself. Every field is explained at the top of the file. A minimal new step:

```js
{
  id: 'bees',
  when: () => flying(true),     // on day 1, once the day banner has gone
  text: 'These are your bees. Look after them!',
  target: '#cnt',               // any CSS selector, or onField(thing, radius)
  button: 'Got it',             // or done: () => ... to wait for an action
  freeze: true,                 // pause the field while they read
},
```

## How it connects to the game

`js/tutorial.js` builds its own overlay and never edits the rules. The game calls it from these places:

| File | Hook |
| --- | --- |
| `js/main.js`, `start()` | `tutorial.launch()` decides whether to run |
| `js/main.js`, `loop()` | `tutorial.frozen()`, `tutorial.hold(dt)` and `tutorial.update()` |
| `js/settings.js`, `openSettings()` | The Replay tutorial button calls `tutorial.replay()` |
| `js/achievements.js`, `hint()` | The older day 1 hints stay quiet while it runs |
| `js/state.js` | `tutorial: ''` in the saved progress |

## Behaviour

- **Saved flag:** `M.tutorial` is `''`, `'active'` or `'done'`, kept with the rest of the progress in local storage. Anyone who had already played before the tutorial existed is marked done.
- **Closed part-way through day 1:** it restarts with a fresh first day. The game only saves at the start of a day, so there is no half-day to return to, and day 1 takes about a minute.
- **Closed after day 1:** it resumes. The player continues their run and gets the next step they haven't done.
- **Replay:** the player's own run is set aside and put back when the replay ends, is skipped, or the game is closed.
- **Low pressure:** during practice steps the clock is stopped, no new enemies arrive and at most one bee can be lost.
- **Never in the way:** only the panel's own buttons take clicks. Starting a challenge ends the tutorial.
- **If the browser blocks local storage,** nothing can be saved, so the tutorial shows on every visit. Skip still works.

## Automated tests

Serve the folder and open `tests/tutorial.html`, then press **Run tests**. It plays the real game in a frame and takes about 80 seconds. Your own save is set aside and restored.

```sh
python3 -m http.server 8000
# http://localhost:8000/tests/tutorial.html
```

## Manual checklist

To act as a new player, open a private window.

- [ ] **First launch:** the welcome pop-up appears and points at Start a run.
- [ ] Each step lights up its target, and its arrow points there.
- [ ] Steer, gather, dash, fill, fly home, pick an upgrade and choose a route each finish by doing them.
- [ ] After the last step, refresh: no tutorial.
- [ ] **Skip:** in a new private window, skip on step 3. Day 1 carries on and the clock starts. Refresh: no tutorial.
- [ ] **Replay:** Settings, Replay tutorial. Do this with a saved run and check the run is still there afterwards.
- [ ] **Exit part-way:** close on step 4 and reopen. It starts again from step 1. Close on the upgrade screen and reopen. It says Welcome back and carries on.
- [ ] **Pause:** press Esc during a step. The pop-up hides, and returns when you resume.
- [ ] **Screens:** try a phone upright and sideways, and resize a desktop window mid-step.
- [ ] **Input:** try mouse, touch, a controller, and keyboard only (arrows, Space, H, Enter).
