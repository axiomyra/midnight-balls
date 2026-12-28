// The rules, with no drawing. One ball bounces inside a clock. When the minute hand passes over a ball, it becomes two.
// The glass holds goal - 1 balls. The next one breaks it.
const TAU = Math.PI * 2, wrap = a => a - TAU * Math.round(a / TAU);

export function createSim({ goal = 2027, R = 440, turn = 1, seed = 7 } = {}) {
  let s = seed; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const F = () => new Float64Array(goal), x = F(), y = F(), vx = F(), vy = F(), rest = F(), born = F(), shade = new Uint8Array(goal);
  const sim = { goal, R, turn, x, y, vx, vy, born, shade, n: 1, t: 0, r: 0, broken: false, splits: [] };
  x[0] = R * .15; y[0] = R * .5; vx[0] = 250; vy[0] = -560; born[0] = -9;

  // balls shrink as the glass fills, so the last one always finds the glass packed
  const radius = n => Math.min(R * .15, R * Math.sqrt(.8 * (n / goal) ** .4 / n));
  sim.r = radius(1);

  function split(i, hand) {
    const j = sim.n++, a = hand + Math.PI / 2, d = sim.r * .55, sp = Math.hypot(vx[i], vy[i]);
    x[j] = x[i] + Math.cos(a) * d; y[j] = y[i] + Math.sin(a) * d; x[i] -= Math.cos(a) * d; y[i] -= Math.sin(a) * d;
    const b = a + (rnd() - .5) * 1.4; vx[j] = Math.cos(b) * sp; vy[j] = Math.sin(b) * sp; const c = b + Math.PI + (rnd() - .5); vx[i] = Math.cos(c) * sp; vy[i] = Math.sin(c) * sp;
    rest[i] = rest[j] = turn * .3; born[i] = born[j] = sim.t; shade[j] = (shade[i] + 1 + Math.floor(rnd() * 2)) % 5; sim.splits.push(sim.t);
    if (sim.n === goal) sim.broken = true;
  }
  function sub(dt) {
    sim.t += dt; const hand = TAU * sim.t / turn, sweep = TAU * dt / turn, start = sim.n;
    sim.r += (radius(sim.n) - sim.r) * Math.min(1, dt * 14);
    const r = sim.r, want = 760 * (1 - .72 * (start / goal) ** .5);
    for (let i = 0; i < start; i++) {
      const v = Math.hypot(vx[i], vy[i]) || 1, k = 1 + (want / v - 1) * Math.min(1, dt * 5); vx[i] *= k; vy[i] *= k; x[i] += vx[i] * dt; y[i] += vy[i] * dt; rest[i] -= dt;
      const d = wrap(Math.atan2(y[i], x[i]) - hand); if (rest[i] <= 0 && d <= 0 && d > -sweep * 3 && !sim.broken) split(i, hand);
    }
    const n = sim.n, cell = r * 2.02, W = Math.ceil(R * 2 / cell) + 3, head = new Int32Array(W * W).fill(-1), next = new Int32Array(n);
    const at = v => Math.max(0, Math.min(W - 1, Math.floor((v + R) / cell) + 1));
    for (let i = 0; i < n; i++) { const c = at(y[i]) * W + at(x[i]); next[i] = head[c]; head[c] = i; }
    for (let i = 0; i < n; i++) {
      const cx = at(x[i]), cy = at(y[i]);
      for (let b = Math.max(0, cy - 1); b <= Math.min(W - 1, cy + 1); b++) for (let a = Math.max(0, cx - 1); a <= Math.min(W - 1, cx + 1); a++) for (let j = head[b * W + a]; j >= 0; j = next[j]) {
        if (j <= i) continue; const dx = x[j] - x[i], dy = y[j] - y[i], q = dx * dx + dy * dy; if (q >= 4 * r * r || q === 0) continue;
        const d = Math.sqrt(q), nx = dx / d, ny = dy / d, p = (2 * r - d) * .45; x[i] -= nx * p; y[i] -= ny * p; x[j] += nx * p; y[j] += ny * p;
        const w = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny; if (w < 0) { vx[i] += w * nx; vy[i] += w * ny; vx[j] -= w * nx; vy[j] -= w * ny; }
      }
    }
    for (let i = 0; i < n; i++) { const d = Math.hypot(x[i], y[i]), m = R - r; if (d > m) { const nx = x[i] / d, ny = y[i] / d, w = vx[i] * nx + vy[i] * ny; x[i] = nx * m; y[i] = ny * m; if (w > 0) { vx[i] -= 2 * w * nx; vy[i] -= 2 * w * ny; } } }
  }
  sim.step = (dt = 1 / 60) => { for (let i = 0; i < 6 && !sim.broken; i++) sub(dt / 6); return sim; };
  return sim;
}

// When does the glass break? The clock is set so that this moment is midnight.
export function breakTime(opts) { const s = createSim(opts); while (!s.broken && s.t < 60) s.step(); return s.t; }

// Exactly n points, evenly spread inside any shape. inside(x, y) says what is in the shape.
export function fillShape(n, w, h, inside) {
  const grid = (g, ox = 0, oy = 0) => { const p = []; for (let j = 0, y = g * (.5 - oy); y < h; j++, y += g * Math.sqrt(3) / 2) for (let x = g * ((j % 2 ? 1 : .5) - ox); x < w; x += g) if (inside(x, y)) p.push([x, y]); return p; };
  let lo = 1, hi = Math.max(w, h); for (let i = 0; i < 40; i++) { const g = (lo + hi) / 2; if (grid(g).length >= n) lo = g; else hi = g; }
  // nudge the grid until the count is exact, so the shape has no holes
  for (let k = 0; k < 60; k++) for (let o = 0; o < 8; o++) { const g = lo * (1.004 - k * .0004), p = grid(g, (o % 4) / 8, o > 3 ? .25 : 0); if (p.length === n) return { points: p, gap: g }; }
  const p = grid(lo), extra = p.length - n; for (let i = 0; i < extra; i++) p.splice(Math.floor((i + .5) * p.length / extra), 1);
  return { points: p, gap: lo };
}
