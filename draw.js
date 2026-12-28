// Draws the clock, the balls, the break and the number they land in. Works on any 2D canvas.
import { fillShape } from './sim.js';
const TAU = Math.PI * 2;
export const BLUE = '#1b35d8', RED = '#e8362a', CREAM = '#fff3d1', LEMON = '#ffd02e', INK = '#0b1660';
const BALLS = [CREAM, LEMON, '#ff8b2c', '#ff5040', '#8fd8ff'], PARTY = [CREAM, LEMON, CREAM, LEMON, CREAM];
export const clamp = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k, io = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; }, out = x => 1 - (1 - clamp(x)) ** 3;
const rand = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const sprites = {};
function sprite(color) {
  if (sprites[color]) return sprites[color];
  const c = document.createElement('canvas'), g = c.getContext('2d'), S = c.width = c.height = 128; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.clip();
  g.fillStyle = color; g.fillRect(0, 0, S, S); g.globalAlpha = .2; g.fillStyle = '#0b1660'; g.beginPath(); g.arc(64, 64, 64, 0, TAU); g.arc(54, 50, 58, 0, TAU, true); g.fill('evenodd');
  g.globalAlpha = .75; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(44, 38, 13, 9, -.6, 0, TAU); g.fill(); return sprites[color] = c;
}
const ball = (g, color, x, y, r) => g.drawImage(sprite(color), x - r, y - r, r * 2, r * 2);
export const turnOf = (sim, end) => -Math.PI / 2 - TAU * end / sim.turn; // turns the picture so the break lands on 12

// The clock while the balls multiply. The origin is the centre of the glass.
export function drawClock(g, sim, end) {
  const { R, n, x, y, r } = sim, rot = turnOf(sim, end), cos = Math.cos(rot), sin = Math.sin(rot), full = n / sim.goal, shake = full > .6 && !sim.broken ? (full - .6) * 9 : 0;
  g.save(); g.translate(Math.sin(sim.t * 91) * shake, Math.cos(sim.t * 77) * shake);
  g.beginPath(); g.arc(0, 0, R + 6, 0, TAU); g.fillStyle = '#142ab4'; g.fill();
  for (let h = 0; h < 12; h++) { const a = h * TAU / 12 - Math.PI / 2, top = h === 0; g.strokeStyle = top ? LEMON : CREAM; g.lineWidth = top ? 14 : 7; g.lineCap = 'butt'; g.beginPath(); g.moveTo(Math.cos(a) * (R + 26), Math.sin(a) * (R + 26)); g.lineTo(Math.cos(a) * (R + (top ? 60 : 44)), Math.sin(a) * (R + (top ? 60 : 44))); g.stroke(); }
  for (let i = 0; i < n; i++) { const age = sim.t - sim.born[i], pop = age < .16 ? 1 + .35 * (1 - age / .16) : 1; ball(g, BALLS[sim.shade[i]], x[i] * cos - y[i] * sin, x[i] * sin + y[i] * cos, r * pop); }
  hand(g, (sim.t - end) / sim.turn / 12 * TAU - Math.PI / 2, R * .5, 24); hand(g, TAU * (sim.t - end) / sim.turn - Math.PI / 2, R * .93, 13);
  g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fillStyle = CREAM; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  cracks(g, R, clamp((full - .45) / .55));
  g.beginPath(); g.arc(0, 0, R + 8, 0, TAU); g.lineWidth = 16; g.strokeStyle = CREAM; g.stroke(); g.restore();
}
function hand(g, a, len, w) {
  g.save(); g.rotate(a); g.beginPath(); g.roundRect(-len * .12, -w / 2, len * 1.12, w, w / 2); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.fillStyle = CREAM; g.fill(); g.restore();
}
function cracks(g, R, k) {
  if (k <= 0) return; g.save(); g.lineJoin = 'round'; for (const [w, c] of [[9, INK], [4, '#fff']]) { g.lineWidth = w; g.strokeStyle = c;
    for (let c = 0; c < 9; c++) { const on = clamp(k * 9 - c * .8) * mix(.3, .75, rand(c + 3)); if (on <= 0) continue; const a0 = c * 2.4 + rand(c) * .7; g.beginPath(); for (let i = 0; i <= 9; i++) { const d = R * (1 - on * i / 9), a = a0 + (rand(c * 20 + i) - .5) * .26 * (i ? 1 : 0) * R / Math.max(d, 90) * .7; i ? g.lineTo(Math.cos(a) * d, Math.sin(a) * d) : g.moveTo(Math.cos(a) * d, Math.sin(a) * d); } g.stroke(); } } g.restore();
}

// Every ball gets its own place in the number. lines: what to write, font: a loaded font
export function createFinale(sim, end, lines, { font, w = 900, h = 1060 }) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), rows = lines.length; g.font = `700 200px ${font}`; g.textBaseline = 'alphabetic';
  let W = 0, up = 0; for (const s of lines) { const m = g.measureText(s); W = Math.max(W, m.width); up = Math.max(up, m.actualBoundingBoxAscent); }
  const gap = 46, px = 200 * Math.min(w / W, (h - gap * (rows - 1)) / rows / up), tall = up * px / 200, total = tall * rows + gap * (rows - 1); g.font = `700 ${px}px ${font}`; g.textAlign = 'center'; lines.forEach((s, i) => g.fillText(s, w / 2, (h - total) / 2 + tall * (i + 1) + gap * i));
  const px4 = g.getImageData(0, 0, w, h).data, { points, gap: space } = fillShape(sim.n, w, h, (x, y) => px4[((y | 0) * w + (x | 0)) * 4 + 3] > 128);
  const rot = turnOf(sim, end), cos = Math.cos(rot), sin = Math.sin(rot), from = Array.from({ length: sim.n }, (_, i) => ({ i, x: sim.x[i] * cos - sim.y[i] * sin, y: sim.x[i] * sin + sim.y[i] * cos }));
  const cols = Math.ceil(Math.sqrt(sim.n)), order = (a, X, Y) => { a.sort((p, q) => X(p) - X(q)); const o = []; for (let i = 0; i < a.length; i += cols) o.push(...a.slice(i, i + cols).sort((p, q) => Y(p) - Y(q))); return o; };
  const A = order(from, p => p.x, p => p.y), B = order(points.map(p => [p[0] - w / 2, p[1] - h / 2]), p => p[0], p => p[1]);
  const bits = A.map((p, k) => { const a = Math.atan2(p.y, p.x) + (rand(p.i) - .5) * .5, v = 320 + 900 * rand(p.i + 9000); return { ...p, tx: B[k][0], ty: B[k][1], dx: Math.cos(a) * v, dy: Math.sin(a) * v, wait: .55 + rand(p.i + 500) * .55 }; });
  return { bits, r0: sim.r, r1: space * .49, R: sim.R, shade: sim.shade };
}
export function drawFinale(g, f, t, { size = 1, y = 0, wave = 1 } = {}) {
  const fly = t < .3 ? t * .28 : .084 + (t - .3), e = 1 - Math.exp(-fly * 2.4), party = clamp((fly - .5) / .7), land = clamp((fly - 1.1) / .5);
  for (const b of f.bits) { const k = io((fly - b.wait) / .8), x = mix(b.x + b.dx * e, b.tx * size, k), yy = mix(b.y + b.dy * e, b.ty * size + y, k) - wave * land * 20 * size * Math.max(0, Math.sin(b.tx * .007 + b.ty * .003 - t * 6.283)) ** 3, r = mix(f.r0, f.r1 * size, k), c = f.shade[b.i];
    if (party < 1) ball(g, BALLS[c], x, yy, r); if (party > 0) { g.globalAlpha = party; ball(g, PARTY[c], x, yy, r); g.globalAlpha = 1; } }
  if (land < 1) for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, v = 500 + 900 * rand(i + 70), d = f.R + 8 + v * fly, x = Math.cos(a) * d, yy = Math.sin(a) * d + 700 * fly * fly; g.save(); g.translate(x, yy); g.rotate(a + (rand(i) - .5) * 14 * fly); g.fillStyle = CREAM; g.beginPath(); g.moveTo(-8, -20); g.lineTo(8, -20 + 10 * rand(i + 5)); g.lineTo(9, 21); g.lineTo(-7, 17); g.fill(); g.restore(); }
}
export const ground = t => t < 0 ? 0 : clamp(((t < .3 ? t * .28 : .084 + t - .3) - .03) / .25);
export function mixHex(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join()})`; }
