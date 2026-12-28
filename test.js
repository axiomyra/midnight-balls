// node test.js
import assert from 'node:assert/strict';
import { createSim, breakTime, fillShape } from './sim.js';

const s = createSim(), counts = []; let worst = 0, last = 1;
while (!s.broken && s.t < 60) {
  s.step(); assert.ok(s.n >= last, 'balls never disappear'); last = s.n; if (Math.floor(s.t) > counts.length - 1) counts.push(s.n);
  for (let i = 0; i < s.n; i++) { const d = Math.hypot(s.x[i], s.y[i]); assert.ok(Number.isFinite(d)); worst = Math.max(worst, d + s.r - s.R); }
}
assert.equal(s.n, 2027, 'the glass breaks at ball 2,027'); assert.equal(s.splits.length, 2026, 'every new ball came from one hit');
assert.ok(worst < .01, 'no ball leaves the glass');
let deep = 0; for (let i = 0; i < s.n; i++) for (let j = 0; j < i; j++) if (Math.hypot(s.x[i] - s.x[j], s.y[i] - s.y[j]) < s.r * 1.2) deep++;
assert.ok(deep < s.n * .03, `${deep} pairs overlap badly`);
assert.equal(breakTime(), s.t, 'the same start always gives the same midnight');
for (const goal of [10, 365, 3000]) { const q = createSim({ goal }); while (!q.broken && q.t < 60) q.step(); assert.equal(q.n, goal); }
for (const n of [10, 2027]) { const f = fillShape(n, 700, 1000, (x, y) => Math.hypot(x - 350, y - 500) < 300); assert.equal(f.points.length, n); }
console.log(`All tests passed. Breaks at ${s.t.toFixed(2)} s. Balls each turn: ${counts.join(' ')}. Bad overlaps: ${deep}`);
