// Shows a model turning slowly in a canvas. It can be dragged, or turned with the arrow keys.
// It stops by itself when the canvas leaves the page.

const viewer = (() => {
  const FRAME = 45; // ms between pictures: smooth enough, and light on phones
  function show(canvas, model, view = {}) {
    let yaw = view.turn ?? 0.85,
      held = null,
      rest = view.kick ? performance.now() + 2600 : 0,
      drawn = 0,
      born = performance.now(),
      spent = 0, // ms it takes to draw, on average
      stale = true;
    canvas.style.touchAction = 'pan-y';
    canvas.tabIndex = 0;
    canvas.onpointerdown = (e) => {
      held = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (held === null) return;
      yaw += (e.clientX - held) * 0.012;
      held = e.clientX;
      stale = true;
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      held = null;
      rest = performance.now() + 1800;
    };
    canvas.onkeydown = (e) => {
      const d = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key];
      if (!d) return;
      e.preventDefault();
      yaw += d;
      rest = performance.now() + 2500;
      stale = true;
    };
    const frame = (now) => {
      if (!canvas.isConnected) return;
      requestAnimationFrame(frame);
      if (canvas.closest('[inert]')) return; // hidden behind something, so there is no need to draw
      const moving = !still.matches;
      // kick is a fast spin at the start. It always ends facing the player
      const kick = view.kick ? view.kick * 0.43 * Math.exp((born - now) / 430) : 0;
      if (now - drawn < (kick > 0.1 ? 24 : FRAME) || (!moving && !stale)) return;
      if (moving && held === null && now > rest) yaw += Math.min(0.1, (now - drawn) / 1000) * 0.55;
      drawn = now;
      stale = false;
      const flap = moving ? 0.55 + 0.45 * Math.sin(now / 55) : 0.55;
      // a slower device gets a smaller picture, stretched to the same size. Resizing also clears it, so draw after
      if (spent > 15 && canvas.width > 260) {
        canvas.width = canvas.height = Math.round(canvas.width * 0.7);
        spent = 0;
      }
      const before = performance.now();
      lowpoly.draw(canvas, model(flap, moving ? now : 0), {
        pitch: 0.18,
        outline: canvas.width / 130,
        ...view,
        yaw: yaw - kick,
      });
      spent = spent * 0.7 + (performance.now() - before) * 0.3;
      view.after?.(canvas.getContext('2d'), moving ? now : 700);
    };
    requestAnimationFrame(frame);
  }
  return { show };
})();
