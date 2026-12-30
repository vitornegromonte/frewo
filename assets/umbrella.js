// Draws a frevo umbrella as pen strokes, at any stage of opening.
// theta: how far the ribs are open. pitch, roll, spin: how it is held. The same seed gives the same hand.
function umbrella({ theta, pitch, roll, spin, home = spin, seed, color, tint = [0], swirl = 0 }) {
  const { sin, cos, PI, min, max, abs, hypot } = Math, L = 66, W = 170, H = 176, N = 8;
  // Every stroke has its own fixed wobble, so lines stay steady while the umbrella moves.
  const rnd = (key) => { const v = sin(seed * 91.7 + key * 37.3) * 43758.5453; return v - Math.floor(v); };
  const cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
  const pr = (x, y, z) => { const q = y * cp - z * sp; return [x * cr - q * sr, x * sr + q * cr]; };
  const prof = [[0, 0]];
  for (let i = 0, r = 0, a = 0; i < 9; i++) { const g = theta * (1.28 - .62 * (i + .5) / 9); r += sin(g) * L / 9; a += cos(g) * L / 9; prof.push([r, a]); }
  const [er, ea] = prof[9], psi = Array.from({ length: N }, (_, i) => spin + 2 * PI * i / N);
  const ribs = psi.map((p) => prof.map(([r, a]) => pr(r * cos(p), a, r * sin(p))));
  const edges = psi.map((p) => Array.from({ length: 7 }, (_, k) => { const g = sin(PI * k / 6), t = p + 2 * PI / N * k / 6, r = er * (1 - .13 * g); return pr(r * cos(t), ea - 4.5 * g, r * sin(t)); }));
  const shaft = [0, 30, 60, 90, 112].map((y) => pr(0, y, 0)), q = shaft[4], u = pr(0, 1, 0);
  const hook = Array.from({ length: 8 }, (_, k) => { const t = k * PI / 6; return [q[0] + cr * (9 - 9 * cos(t)) + u[0] * 11 * sin(t), q[1] + sr * (9 - 9 * cos(t)) + u[1] * 11 * sin(t)]; });
  const tip = [pr(0, -9, 0), pr(0, 0, 0)];
  // Placed by its handle, so it opens in the hand instead of drifting.
  const ox = W / 2 - (q[0] + tip[0][0]) / 2, oy = H - 8 - max(...hook.map((p) => p[1]), ...edges.flat().map((p) => p[1]));
  const T = (p) => [p[0] + ox, p[1] + oy], f = (v) => v.toFixed(1);
  const smooth = (P, m = 'M') => P.slice(0, -1).reduce((d, b, i) => { const a = P[max(0, i - 1)], c = P[i + 1], e = P[min(P.length - 1, i + 2)]; return d + 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f).join(' '); }, m + f(P[0][0]) + ' ' + f(P[0][1]));
  const ink = (pts, w, key) => {
    const P = pts.map(T), n = P.length, a = rnd(key) * 6, b = rnd(key + .5) * 6, l = [], r = [];
    P.forEach(([x, y], i) => {
      const p = P[max(0, i - 1)], v = P[min(n - 1, i + 1)], d = hypot(v[0] - p[0], v[1] - p[1]) || 1, nx = (p[1] - v[1]) / d, ny = (v[0] - p[0]) / d, t = i / (n - 1);
      const o = .75 * sin(a + t * 4.4), h = w / 2 * (.62 + .5 * sin(PI * min(1, t * 1.25 + .1)) + .22 * sin(b + t * 7));
      l.push([x + nx * (o + h), y + ny * (o + h)]); r.push([x + nx * (o - h), y + ny * (o - h)]);
    });
    return `<path d="${smooth(l)}${smooth(r.reverse(), 'L')}Z"/>`;
  };
  const poly = (i) => [...ribs[i], ...edges[i].slice(1), ...ribs[(i + 1) % N].slice(0, -1).reverse()];
  const area = (P) => P.reduce((v, a, i) => { const b = P[(i + 1) % P.length]; return v + a[0] * b[1] - b[0] * a[1]; }, 0);
  const face = psi.map((_, i) => area(poly(i))), turn = (i, at) => { const t = at + 2 * PI * (i + .5) / N + PI / 2; return abs(Math.atan2(sin(t), cos(t))); };
  const order = (at) => psi.map((_, i) => i).sort((a, b) => turn(a, at) - turn(b, at)), near = order(spin), sign = Math.sign(face[near[0]]) || 1;
  const front = near.filter((i) => face[i] * sign > 0), back = near.filter((i) => !front.includes(i)), wash = tint.map((k) => order(home)[k]);
  const panel = (i) => { const P = poly(i).map(T); return `<path d="${smooth(P)}Z" fill="var(--paper)"/>` + (wash.includes(i) ? `<path d="${smooth(P.map(([x, y]) => [x * .985 + 3.2, y * .985 + 3]))}Z" fill="var(--${color})"/>` : ''); };
  let o = back.map((i) => `<path d="${smooth(poly(i).map(T))}Z" fill="var(--paper)"/>` + ink(edges[i], 1.4, i)).join('') + ink(shaft, 2.3, 20) + ink(hook, 2.8, 21) + front.map(panel).join('');
  o += [...new Set(front.flatMap((i) => [i, (i + 1) % N]))].sort().map((i) => ink(ribs[i], 1.6, 10 + i)).join('') + front.map((i) => ink(edges[i], 1.9, i)).join('') + ink(tip, 2.8, 22);
  if (swirl > .02) { const c = pr(0, ea * .6, 0); for (const [k, a, b] of [[1.2, 3.5, 4.35], [1.32, 3.75, 4.2], [1.2, .35, 1.1], [1.32, .55, .95]]) o += ink(Array.from({ length: 8 }, (_, i) => { const t = a + (b - a) * swirl * i / 7; return [c[0] + er * k * cos(t), c[1] + er * k * .92 * sin(t)]; }), 1.5 * swirl, 30 + a); }
  return o;
}
// The four steps: closed, opening, turning, open. p runs from 0 (all closed) to 1.
const STEPS = [
  { theta: .22, pitch: .2, roll: .3, spin: .2, seed: 3, color: 'blue' },
  { theta: .62, pitch: .28, roll: .16, spin: .25, seed: 5, color: 'red' },
  { theta: 1.12, pitch: .95, roll: -.42, spin: .1, seed: 8, color: 'yellow', tint: [0, 3], swirl: 1 },
  { theta: 1.12, pitch: .3, roll: -.1, spin: .28, seed: 11, color: 'green' },
];
const stepAt = (i, p) => {
  const e = STEPS[i], k = p * p * (3 - 2 * p), mix = (a, b) => a + (b - a) * k;
  return umbrella({ ...e, theta: mix(i ? .16 : .3, e.theta), pitch: mix(.2, e.pitch), roll: mix(i ? .3 : .02, e.roll), spin: e.spin - (1 - k) * (i === 2 ? 1.6 : .4), home: e.spin, swirl: e.swirl ? Math.max(0, k * 2 - 1) : 0 });
};
if (typeof module !== 'undefined') module.exports = { STEPS, stepAt };
