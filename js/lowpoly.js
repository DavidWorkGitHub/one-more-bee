// A small low-poly 3D renderer. Models are built from simple shapes, then drawn once to a canvas.
// x points forward, y is up and z points at the viewer. Colours with an alpha part (#rrggbbaa) are see-through.
// Colours that start with ~ are polished metal, and ones that start with ~~ are metal that reflects a rainbow.

const lowpoly = (() => {
  const LIGHT = [0.3, 0.74, 0.6];
  const INK = '#23120a';
  const seen = {};
  const rgba = (hex) =>
    (seen[hex] ??= (() => {
      const shine = hex.lastIndexOf('~') + 1,
        h = hex.slice(shine);
      return [1, 3, 5]
        .map((i) => parseInt(h.slice(i, i + 2), 16))
        .concat(h.length > 7 ? parseInt(h.slice(7), 16) / 255 : 1, shine);
    })());
  // Polished metal shows the world around it: a bright sky, a dark horizon and the ground. This is that world as a small
  // square picture, made once for each colour of metal. Further from the middle is further round the bend
  const WORLD = 192,
    FAR = 1.9;
  const worlds = {};
  function world([r, g, b, , shine]) {
    return (worlds[[r, g, b, shine]] ??= (() => {
      const px = new Uint32Array(WORLD * WORLD),
        soft = (a, z, v) => {
          const t = Math.max(0, Math.min(1, (v - a) / (z - a)));
          return t * t * (3 - 2 * t);
        };
      for (let j = 0; j < WORLD; j++)
        for (let i = 0; i < WORLD; i++) {
          const x = (i / WORLD - 0.5) * 2 * FAR,
            y = (j / WORLD - 0.5) * 2 * FAR,
            h = y - 0.09 * Math.sin(x * 3.1) - 0.05,
            up = 1.2 - 0.42 * soft(0.12, 1.5, h),
            down = 0.2 + 0.8 * soft(-0.08, -0.85, h),
            lit = down + (up - down) * soft(-0.03, 0.05, h),
            spark = 190 * soft(0.42, 0.08, Math.hypot(x - 0.42, y - 0.86)),
            turn = (x * 0.24 + y * 0.42) * 6.283,
            hue = (k) => (shine > 1 ? 0.8 + 0.34 * Math.cos(turn - k * 2.094) : 1),
            on = (v, k) => Math.max(0, Math.min(255, v * lit * hue(k) + spark));
          px[j * WORLD + i] = (255 << 24) | (on(b, 2) << 16) | (on(g, 1) << 8) | on(r, 0);
        }
      return px;
    })());
  }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const each = (v) => (typeof v === 'function' ? v : () => v);

  // Collects the triangles of one model
  function builder() {
    const tris = [];
    let place = (p) => p;
    const tri = (a, b, c, col, tint = Math.sin(tris.length * 91.7) / 40) =>
      tris.push({ p: [place(a), place(b), place(c)], col: rgba(col), tint });
    const quad = (a, b, c, d, col) => {
      tri(a, b, c, col);
      tri(a, c, d, col, tris[tris.length - 1].tint);
    };
    const m = { tris };
    // Moves, turns and scales everything drawn inside fn
    m.at = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }, fn) => {
      const outer = place,
        [cx, sx, cy, sy, cz, sz] = [rx, ry, rz].flatMap((a) => [Math.cos(a), Math.sin(a)]);
      place = ([X, Y, Z]) => {
        [X, Y, Z] = [X * s, Y * s, Z * s];
        [Y, Z] = [Y * cx - Z * sx, Y * sx + Z * cx];
        [X, Z] = [X * cy + Z * sy, -X * sy + Z * cy];
        [X, Y] = [X * cz - Y * sz, X * sz + Y * cz];
        return outer([X + x, Y + y, Z + z]);
      };
      fn();
      place = outer;
    };
    // A ball whose rings run along x, so they can be striped. shape(t) bends its outline
    m.ball = (rx, ry, rz, seg, rings, col, shape = (t) => Math.sin(t * Math.PI), turn = 0) => {
      const c = each(col),
        at = (i, j) => {
          const r = shape(i / rings),
            a = ((j + turn) / seg) * 2 * Math.PI;
          return [-Math.cos((i / rings) * Math.PI) * rx, Math.cos(a) * r * ry, Math.sin(a) * r * rz];
        };
      for (let i = 0; i < rings; i++)
        for (let j = 0; j < seg; j++) quad(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), c(i, j));
    };
    // A tube through some points. One radius per point makes cones, jars and drops
    m.tube = (pts, rad, seg, col) => {
      const c = each(col),
        last = pts.length - 1,
        rows = pts.map((p, i) => {
          const d = minus(pts[Math.min(i + 1, last)], pts[Math.max(i - 1, 0)]),
            l = Math.hypot(...d) || 1,
            t = d.map((v) => v / l),
            n = cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]),
            k = Math.hypot(...n),
            u = n.map((v) => v / k),
            w = cross(t, u),
            r = Array.isArray(rad) ? rad[i] : rad;
          return Array.from({ length: seg }, (_, j) => {
            const a = (j / seg) * 2 * Math.PI;
            return p.map((v, q) => v + (u[q] * Math.cos(a) + w[q] * Math.sin(a)) * r);
          });
        });
      for (let i = 0; i < last; i++)
        for (let j = 0; j < seg; j++) {
          const k = (j + 1) % seg;
          quad(rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j], c(i, j));
        }
      for (const e of [0, last])
        for (let j = 1; j + 1 < seg; j++)
          tri(rows[e][0], rows[e][j], rows[e][j + 1], c(Math.min(e, last - 1), j));
    };
    // A closed loop of tube, facing the viewer
    m.hoop = (rx, ry, r, seg, col, from = 0, to = 1) => {
      const n = Math.max(3, Math.round(16 * (to - from)));
      m.tube(
        Array.from({ length: n + 1 }, (_, i) => {
          const a = (from + ((to - from) * i) / n) * 2 * Math.PI;
          return [Math.cos(a) * rx, Math.sin(a) * ry, 0];
        }),
        r,
        seg,
        col,
      );
    };
    // A round shape that stands up, from [height, radius] pairs
    m.lathe = (rows, seg, col) =>
      m.tube(
        rows.map(([y]) => [0, y, 0]),
        rows.map(([, r]) => r),
        seg,
        col,
      );
    // A plain block between two corners
    m.box = ([x, y, z], [X, Y, Z], col) => {
      const c = each(col);
      quad([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], c(0));
      quad([x, y, z], [X, y, z], [X, Y, z], [x, Y, z], c(1));
      quad([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z], c(2));
      quad([x, y, z], [X, y, z], [X, y, Z], [x, y, Z], c(3));
      quad([x, y, z], [x, Y, z], [x, Y, Z], [x, y, Z], c(4));
      quad([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z], c(5));
    };
    // A thin flat shape lying on its side, from [x, z] points. Used for wings
    m.plate = (pts, h, col) => {
      const c = each(col),
        top = pts.map(([x, z]) => [x, h, z]),
        low = pts.map(([x, z]) => [x, -h, z]);
      for (let i = 1; i + 1 < pts.length; i++) {
        tri(top[0], top[i], top[i + 1], c(i));
        tri(low[0], low[i], low[i + 1], c(i));
      }
      pts.forEach((_, i) => {
        const j = (i + 1) % pts.length;
        quad(top[i], top[j], low[j], low[i], c(i));
      });
    };
    // A flat piece with corners anywhere, such as a leaf printed on a shirt
    m.flat = (pts, col) => {
      for (let i = 1; i + 1 < pts.length; i++) tri(pts[0], pts[i], pts[i + 1], col, 0);
    };
    // A cut stone facing the viewer, from [x, y] points. flat is how much of the front stays level
    m.gem = (pts, col, { h = 0.3, thick = 0.12, flat = 0, side = col, mid = [0, 0] } = {}) => {
      const c = each(col),
        s = each(side),
        ring = (z, k) => pts.map(([x, y]) => [mid[0] + (x - mid[0]) * k, mid[1] + (y - mid[1]) * k, z]),
        rim = ring(thick, 1),
        back = ring(-thick, 1),
        top = ring(thick + h, flat);
      pts.forEach((_, i) => {
        const j = (i + 1) % pts.length;
        quad(back[i], back[j], rim[j], rim[i], s(i));
        if (flat) {
          quad(rim[i], rim[j], top[j], top[i], c(i));
          tri(top[i], top[j], [...mid, thick + h], c(-1), 0);
        } else tri(rim[i], rim[j], [...mid, thick + h], c(i));
      });
    };
    return m;
  }

  // Fills one triangle, a row at a time. This is where nearly all the time goes, so it is kept plain.
  // px is only given for see-through triangles, which are mixed with what is already there
  function fill(t, S, depth, px32, px) {
    const [A, B, E] = t.v,
      ax = A[3],
      ay = A[4],
      bx = B[3],
      by = B[4],
      ex = E[3],
      ey = E[4],
      area = (bx - ax) * (ey - ay) - (by - ay) * (ex - ax);
    if (Math.abs(area) < 1e-6) return;
    const full = (255 << 24) | (t.b << 16) | (t.g << 8) | t.r,
      y1 = Math.min(S - 1, Math.ceil(Math.max(ay, by, ey))),
      // how each corner's weight changes along a row
      ux = -(ey - by) / area,
      vx = -(ay - ey) / area,
      wx = -ux - vx,
      dz = ux * A[2] + vx * B[2] + wx * E[2];
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, ey))); y <= y1; y++) {
      const Y = y + 0.5,
        u = ((bx - 0.5) * (ey - Y) - (by - Y) * (ex - 0.5)) / area,
        v = ((ex - 0.5) * (ay - Y) - (ey - Y) * (ax - 0.5)) / area,
        w = 1 - u - v;
      let lo = 0,
        hi = S - 1;
      if (ux > 0) lo = Math.max(lo, Math.ceil(-u / ux));
      else if (ux < 0) hi = Math.min(hi, Math.floor(-u / ux));
      else if (u < 0) continue;
      if (vx > 0) lo = Math.max(lo, Math.ceil(-v / vx));
      else if (vx < 0) hi = Math.min(hi, Math.floor(-v / vx));
      else if (v < 0) continue;
      if (wx > 0) lo = Math.max(lo, Math.ceil(-w / wx));
      else if (wx < 0) hi = Math.min(hi, Math.floor(-w / wx));
      else if (w < 0) continue;
      let z = u * A[2] + v * B[2] + (1 - u - v) * E[2] + dz * lo;
      if (px) blend(t, y * S + lo, y * S + hi, z, dz, depth, px);
      else
        for (let i = y * S + lo, end = y * S + hi; i <= end; i++, z += dz)
          if (z > depth[i]) {
            depth[i] = z;
            px32[i] = full;
          }
    }
  }
  // Fills one triangle of polished metal. t.m has the place in the picture of the world for each corner
  function gleam(t, S, depth, px32) {
    const [[, , az, ax, ay], [, , bz, bx, by], [, , ez, ex, ey]] = t.v,
      [[am, an], [bm, bn], [em, en]] = t.m,
      area = (bx - ax) * (ey - ay) - (by - ay) * (ex - ax),
      to = WORLD / (2 * FAR);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, ex))),
      x1 = Math.min(S - 1, Math.ceil(Math.max(ax, bx, ex))),
      y1 = Math.min(S - 1, Math.ceil(Math.max(ay, by, ey))),
      cell = (v) => Math.max(0, Math.min(WORLD - 1, (v * to + WORLD / 2) | 0));
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, ey))); y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const u = ((bx - x - 0.5) * (ey - y - 0.5) - (by - y - 0.5) * (ex - x - 0.5)) / area,
          v = ((ex - x - 0.5) * (ay - y - 0.5) - (ey - y - 0.5) * (ax - x - 0.5)) / area,
          w = 1 - u - v;
        if (u < 0 || v < 0 || w < 0) continue;
        const z = u * az + v * bz + w * ez,
          i = y * S + x;
        if (z <= depth[i]) continue;
        depth[i] = z;
        px32[i] = t.w[cell(u * an + v * bn + w * en) * WORLD + cell(u * am + v * bm + w * em)];
      }
  }
  function blend(t, from, to, z, dz, depth, px) {
    for (let i = from; i <= to; i++, z += dz) {
      if (z <= depth[i]) continue;
      const j = i * 4,
        under = (px[j + 3] / 255) * (1 - t.a),
        sum = t.a + under;
      px[j] = (t.r * t.a + px[j] * under) / sum;
      px[j + 1] = (t.g * t.a + px[j + 1] * under) / sum;
      px[j + 2] = (t.b * t.a + px[j + 2] * under) / sum;
      px[j + 3] = sum * 255;
    }
  }

  let big, ink, memory;
  // Draws a model into a square canvas. zoom is the share of the canvas that one unit covers.
  // up and over move the camera, so a model can be centred
  function draw(
    canvas,
    tris,
    { yaw = 0, pitch = 0.2, zoom = 0.3, up = 0, over = 0, outline = 0, bright = 1 } = {},
  ) {
    const size = canvas.width,
      S = size * 2, // drawn at twice the size, then shrunk, to smooth the edges
      [c, s, C, D] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)],
      solid = [],
      glass = [];
    // models that spin are drawn many times a second, so the working memory is kept
    if (memory?.S !== S) {
      const img = new ImageData(S, S);
      memory = {
        S,
        img,
        depth: new Float32Array(S * S),
        px: img.data,
        px32: new Uint32Array(img.data.buffer),
      };
    }
    const { img, depth, px, px32 } = memory;
    depth.fill(-1e9);
    px32.fill(0);
    for (const { p, col, tint } of tris) {
      const v = p.map(([x, y, z]) => {
        const X = x * c - z * s - over,
          far = x * s + z * c,
          Y = (y - up) * C - far * D,
          Z = (y - up) * D + far * C,
          k = (S * zoom * 7) / (7 - Z);
        return [X, Y, Z, S / 2 + X * k, S / 2 - Y * k];
      });
      const n = cross(minus(v[1], v[0]), minus(v[2], v[0])),
        l = Math.hypot(...n);
      if (l < 1e-7) continue;
      const f = n[2] < 0 ? -1 / l : 1 / l,
        [nx, ny, nz] = n.map((q) => q * f),
        lit = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]),
        see = col[3] < 1,
        k = (see ? 0.86 + 0.16 * lit : 0.57 + 0.55 * lit + 0.12 * ny + tint) * bright,
        rim = Math.pow(1 - nz, 3) * 26;
      if (col[4]) {
        // the reflection bends with the side it is on, and shifts a little from one corner to the next
        const [x, y] = [2 * nz * nx, 2 * nz * ny];
        solid.push({ v, w: world(col), m: v.map(([X, Y]) => [x * 0.72 + X * 0.62, y * 0.72 + Y * 0.62]) });
        continue;
      }
      (see ? glass : solid).push({
        v,
        r: Math.min(255, col[0] * k + rim * 0.7),
        g: Math.min(255, col[1] * k + rim * 0.8),
        b: Math.min(255, col[2] * (k * 0.93 + 0.07) + rim),
        a: col[3],
        z: v[0][2] + v[1][2] + v[2][2],
      });
    }
    glass.sort((a, b) => a.z - b.z);
    for (const t of solid) t.w ? gleam(t, S, depth, px32) : fill(t, S, depth, px32, null);
    for (const t of glass) fill(t, S, depth, px32, px);
    big ??= document.createElement('canvas');
    big.width = big.height = S;
    big.getContext('2d').putImageData(img, 0, 0);
    const g = canvas.getContext('2d');
    g.clearRect(0, 0, size, size);
    g.imageSmoothingQuality = 'high';
    if (outline) {
      // a dark edge keeps small sprites readable on busy grass
      ink ??= document.createElement('canvas');
      ink.width = ink.height = size;
      const q = ink.getContext('2d');
      q.drawImage(big, 0, 0, size, size);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = INK;
      q.fillRect(0, 0, size, size);
      for (let i = 0; i < 12; i++)
        g.drawImage(ink, Math.cos(i * 0.5236) * outline, Math.sin(i * 0.5236) * outline);
    }
    g.drawImage(big, 0, 0, size, size);
  }

  // Draws a model to a new canvas, with an outline that suits its size
  function bake(size, tris, view = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    draw(canvas, tris, { outline: size / 72, ...view });
    return canvas;
  }
  function copy(canvas) {
    const c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = canvas.height;
    c.getContext('2d').drawImage(canvas, 0, 0);
    return c;
  }
  return { builder, draw, bake, copy };
})();
