// Shows a model turning slowly in a canvas. It can be dragged, or turned with the arrow keys.
// It stops by itself when the canvas leaves the page.

const viewer = (() => {
  const FRAME = 45; // ms between pictures: smooth enough, and light on phones
  function show(canvas, model, view = {}) {
    let yaw = view.turn ?? 0.85,
      held = null,
      rest = 0,
      drawn = 0,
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
      const moving = !still.matches;
      if (now - drawn < FRAME || (!moving && !stale)) return;
      if (moving && held === null && now > rest) yaw += Math.min(0.1, (now - drawn) / 1000) * 0.55;
      drawn = now;
      stale = false;
      const flap = moving ? 0.55 + 0.45 * Math.sin(now / 55) : 0.55;
      lowpoly.draw(canvas, model(flap, moving ? now : 0), {
        pitch: 0.18,
        outline: canvas.width / 130,
        ...view,
        yaw,
      });
      view.after?.(canvas.getContext('2d'), moving ? now : 700);
    };
    requestAnimationFrame(frame);
  }
  return { show };
})();
