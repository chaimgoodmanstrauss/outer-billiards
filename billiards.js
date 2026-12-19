// Hyperbolic outer billiards on a regular polygon: the math of outerBilliardsSetup.nb (Mathematica, 2013).
// Everything is in the Klein model, where geodesics are straight, as in the notebook. Points are [x, y].
(function () {
const poinc2klein = ([x, y]) => { const d = 1 + x * x + y * y; return [2 * x / d, 2 * y / d]; };
const klein2poinc = ([x, y]) => { const d = 1 + Math.sqrt(Math.max(0, 1 - x * x - y * y)); return [x / d, y / d]; };
// half-turn about the Klein point c (the notebook's rots = RotAboutPt[·, Pi]), as a Lorentz map on (x, y, 1)
function halfTurn([cx, cy]) {
  const s = Math.sqrt(1 - cx * cx - cy * cy), C = [cx / s, cy / s, 1 / s];
  return ([x, y]) => { const ip = x * C[0] + y * C[1] - C[2];
    const X = -x - 2 * ip * C[0], Y = -y - 2 * ip * C[1], T = -1 - 2 * ip * C[2]; return [X / T, Y / T]; };
}
// the same half-turn as a 3×3 matrix on (x, y, 1); its last coordinate stays positive on the disk
function halfTurnMatrix([cx, cy]) {
  const s = Math.sqrt(1 - cx * cx - cy * cy), a = cx / s, b = cy / s, c = 1 / s;
  return [[-1 - 2 * a * a, -2 * a * b, 2 * a * c], [-2 * a * b, -1 - 2 * b * b, 2 * b * c], [-2 * a * c, -2 * b * c, -1 + 2 * c * c]];
}
// interior angle of the regular k-gon of circumradius r: cosh r = cot(π/k) cot(α/2)
const angleOf = (k, r) => 2 * Math.atan(1 / (Math.cosh(r) * Math.tan(Math.PI / k)));
// stops: radii where the interior angle is π/n
function stopsFor(k, rmin, rmax) { const out = [];
  for (let n = 2; n < 400; n++) { const c = 1 / (Math.tan(Math.PI / k) * Math.tan(Math.PI / (2 * n)));
    if (c <= 1) continue; const r = Math.acosh(c); if (r > rmax) break; if (r >= rmin) out.push({ n, r }); }
  return out; }

// the table: vertices, half-turns about them, cone rays
function table(k, r) {
  const R = Math.tanh(r), V = [];   // Klein radius of the circumscribed circle is tanh r
  for (let i = 0; i < k; i++) V.push([R * Math.cos(2 * Math.PI * i / k), R * Math.sin(2 * Math.PI * i / k)]);
  const rots = V.map(halfTurn), mats = V.map(halfTurnMatrix);
  // rays: each edge's line beyond each of its ends, out to the circle at infinity
  const toCircle = (p, d) => { const a = d[0] * d[0] + d[1] * d[1], b = p[0] * d[0] + p[1] * d[1], c = p[0] * p[0] + p[1] * p[1] - 1;
    const t = (-b + Math.sqrt(b * b - a * c)) / a; return [p[0] + t * d[0], p[1] + t * d[1]]; };
  const rays = [];
  for (let i = 0; i < k; i++) { const a = V[i], b = V[(i + 1) % k], d = [b[0] - a[0], b[1] - a[1]];
    rays.push([b, toCircle(b, d)], [a, toCircle(a, [-d[0], -d[1]])]); }
  const G = { V, rots, mats, rays };
  // which rays are where the forward map jumps (the notebook's backward cone segments) and which where its inverse does
  const side = (ray, dir) => { const [a, b] = ray, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nx = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nx, ny) / 1e-6;
    const u = which(G, [m[0] + nx / l, m[1] + ny / l], dir), w = which(G, [m[0] - nx / l, m[1] - ny / l], dir); return u.join() !== w.join(); };
  G.fwdSing = rays.filter(r => side(r, 1)); G.bwdSing = rays.filter(r => side(r, -1));
  return G;
}
const cross = (p, a, b) => (a[0] - p[0]) * (b[1] - p[1]) - (a[1] - p[1]) * (b[0] - p[0]);
// vertices the map could rotate p about: the support vertex with the table on its left (dir 1) or right (dir -1).
// Two candidates: p is on a singular line.
function which(G, p, dir) { const V = G.V, k = V.length, out = [];
  for (let i = 0; i < k; i++) { const a = dir * cross(p, V[i], V[(i + 1) % k]), b = dir * cross(p, V[i], V[(i + k - 1) % k]);
    if (a >= -1e-13 && b >= -1e-13) out.push(i); }
  return out; }
// p inside the table or past the circle at infinity (as the notebook, > 1: orbits at numerical infinity go on)
function inside(G, p) { if (p[0] * p[0] + p[1] * p[1] > 1) return true; const V = G.V, k = V.length;
  for (let i = 0; i < k; i++) if (cross(V[i], V[(i + 1) % k], p) <= 1e-13) return false; return true; }

// the orbit (the notebook's MapPoint[1]), forward (dir 1) or backward (dir -1), carried on until it comes back to its
// start (.closed), or is exhausted: cap points, the table, a singular line, or numerical infinity.
// Given home (p0's region, a cell), it also stops on coming back into that region (.closed): its period, one dot per
// image, rather than going round and round inside each image as a ring of dots (user 2026-12-13, 2026-12-18)
function orbit(G, p0, cap, dir = 1, home = null) { const pts = []; let p = p0; const tol = 1e-7 * Math.max(1e-6, 1 - p0[0] * p0[0] - p0[1] * p0[1]);
  for (let i = 0; i < cap && p; i++) { pts.push(p); if (inside(G, p)) break; const w = which(G, p, dir); p = w.length === 1 ? G.rots[w[0]](p) : null;
    if (p && ((Math.abs(p[0] - p0[0]) < tol && Math.abs(p[1] - p0[1]) < tol) || (home && inCell(home, p)))) { pts.closed = true; break; } }
  return pts; }

// the region of the web around p: the points whose orbits turn about the same vertices as p's for `steps` steps.
// A convex piece of the Klein disk, as a counter-clockwise list of [x, y, arc]: arc = 1 when the edge from that
// corner to the next is an arc of the circle at infinity. Each step's two lines are pulled back to the first frame.
function clipCell(poly, l) {
  const f = q => l[0] * q[0] + l[1] * q[1] + l[2], n = poly.length, pieces = [];
  const m = Math.hypot(l[0], l[1]);
  if (poly.every(A => f(A) >= 0) && (m <= Math.abs(l[2]) || !poly.some(A => A[2]))) return poly;   // the line misses it
  const pc = Math.atan2(l[1], l[0]), TAU = 2 * Math.PI, mod = a => ((a % TAU) + TAU) % TAU;
  for (let i = 0; i < n; i++) { const A = poly[i], B = poly[(i + 1) % n];
    if (A[2]) {            // an arc: cut it where the line crosses the circle (0, 1 or 2 places)
      const aA = Math.atan2(A[1], A[0]), d = mod(Math.atan2(B[1], B[0]) - aA) || TAU, offs = [0];
      if (m > Math.abs(l[2])) { const w = Math.acos(-l[2] / m); for (const ph of [pc - w, pc + w]) { const o = mod(ph - aA); if (o > 1e-12 && o < d - 1e-12) offs.push(o); } }
      offs.sort((x, y) => x - y); offs.push(d);
      for (let j = 0; j + 1 < offs.length; j++) { const mid = aA + (offs[j] + offs[j + 1]) / 2;
        if (f([Math.cos(mid), Math.sin(mid)]) < 0) continue;
        const at = o => o === 0 ? A : o === d ? B : [Math.cos(aA + o), Math.sin(aA + o)];
        pieces.push([at(offs[j]), at(offs[j + 1]), 1]); }
    } else { const fA = f(A), fB = f(B);
      if (fA < 0 && fB < 0) continue;
      const I = () => { const t = fA / (fA - fB); return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]; };
      pieces.push(fA >= 0 && fB >= 0 ? [A, B, 0] : fA >= 0 ? [A, I(), 0] : [I(), B, 0]); }
  }
  const out = [];
  pieces.forEach(([P, Q, arc], i) => { const N = pieces[(i + 1) % pieces.length][0];
    if (arc || Math.hypot(Q[0] - P[0], Q[1] - P[1]) > 1e-10) out.push([P[0], P[1], arc]);
    if (Math.hypot(Q[0] - N[0], Q[1] - N[1]) > 1e-10) out.push([Q[0], Q[1], 0]); });
  return out.length > 1 ? out : [];
}
// Past step 400 a cut that takes off less than 1/5000 of the region's width is skipped: a round region gets a new corner
// every step, all but invisible, and the work would grow as the square of the depth
const EXACT = 400, SLIVER = 2e-4;
const widthOf = poly => { let x0 = 1, x1 = -1, y0 = 1, y1 = -1; for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return Math.max(x1 - x0, y1 - y0); };
function cutsOff(poly, l, w) { const e = -SLIVER * w * Math.hypot(l[0], l[1]);
  for (const A of poly) if (A[2] || l[0] * A[0] + l[1] * A[1] + l[2] < e) return true; return false; }
function cell(G, p, steps) {
  let w = 0;
  const V = G.V, k = V.length; let poly = [[1, 0, 1], [0, 1, 1], [-1, 0, 1], [0, -1, 1]], M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], q = p, j = 0;
  for (; j < steps && poly.length; j++) {
    if (inside(G, q)) break; const on = which(G, q, 1); if (on.length !== 1) break; const i = on[0], a = V[i];
    for (const b of [V[(i + 1) % k], V[(i + k - 1) % k]]) {
      const l = [a[1] - b[1], b[0] - a[0], a[0] * b[1] - a[1] * b[0]];           // cross(q, a, b) >= 0, as a line
      const L = [0, 1, 2].map(c => l[0] * M[0][c] + l[1] * M[1][c] + l[2] * M[2][c]);
      if (j >= EXACT) { w = w || widthOf(poly); if (!cutsOff(poly, L, w)) continue; w = 0; }
      poly = clipCell(poly, L);
    }
    const R = G.mats[i]; M = R.map(row => [0, 1, 2].map(c => row[0] * M[0][c] + row[1] * M[1][c] + row[2] * M[2][c]));
    const s = Math.max(Math.abs(M[2][2]), 1); if (s > 1e6) M = M.map(row => row.map(x => x / s));   // only the lines' directions matter
    q = G.rots[i](q);
  }
  poly.depth = j;            // how many steps of p's orbit the cell is cut by (fewer than steps when it leaves early)
  return poly;
}
function inCell(poly, p) { if (!poly.length || p[0] * p[0] + p[1] * p[1] >= 1) return false;
  for (let i = 0; i < poly.length; i++) if (!poly[i][2] && cross(p, poly[i], poly[(i + 1) % poly.length]) < 0) return false; return true; }
// a region's middle: the area centroid (Klein) of a cell, its arcs at infinity sampled; inside it, as the cell is convex
function centroid(c) { const P = [];
  c.forEach((A, i) => { P.push(A); if (!A[2]) return; const B = c[(i + 1) % c.length], a0 = Math.atan2(A[1], A[0]);
    let d = Math.atan2(B[1], B[0]) - a0; while (d <= 0) d += 2 * Math.PI;
    for (let j = 1; j < 16; j++) P.push([Math.cos(a0 + d * j / 16), Math.sin(a0 + d * j / 16)]); });
  let a = 0, x = 0, y = 0;
  P.forEach((A, i) => { const B = P[(i + 1) % P.length], w = A[0] * B[1] - B[0] * A[1]; a += w; x += (A[0] + B[0]) * w; y += (A[1] + B[1]) * w; });
  return Math.abs(a) < 1e-14 ? null : [x / (3 * a), y / (3 * a)]; }
// a colored region's point, carried along as the table changes (user 2026-12-18): moved a quarter of the way to the middle
// of its region in the new table each step, so the walls of the web, moving a little at a time, don't sweep over it, and
// where a new wall splits its region it glides (rather than jumps) to the middle of its piece. Left where it is if it has
// no region (on the table, on a wall, at infinity). The region is convex: on the way to its middle the point stays in it.
function track(G, p, steps, rate = .25) {
  if (p[0] * p[0] + p[1] * p[1] >= 1 || inside(G, p)) return p;
  const c = cell(G, p, steps); if (!c.length || !inCell(c, p)) return p;
  const m = centroid(c); if (!m || m[0] * m[0] + m[1] * m[1] >= 1 - 1e-9 || inside(G, m) || !inCell(c, m)) return p;
  return [p[0] + rate * (m[0] - p[0]), p[1] + rate * (m[1] - p[1])]; }
// the cells of p's forward orbit, up to its period (until it comes back into its first cell; then .closed), cap cells and
// at most ms milliseconds. Fast (user 2026-12-18: "maybe the animation can optimize calculating regions and orbits if it
// knows what they were"): the first cell is worked out once, and each later one is that cell carried along by the same
// half-turns as the point, which hold on the whole cell for as many steps as it was cut by (home.depth) (a half-turn keeps lines straight and
// the circle at infinity, so a corner's arc flag carries over). After that, each cell is worked out afresh.
function forwardCells(G, p, steps, cap, ms = 1e9) {
  const out = []; if (p[0] * p[0] + p[1] * p[1] >= 1 || inside(G, p)) return out;
  const home = cell(G, p, steps), h = home.length && inCell(home, p) ? home : null;
  const tol = 1e-7 * Math.max(1e-6, 1 - p[0] * p[0] - p[1] * p[1]), t0 = Date.now();
  let q = p, poly = h;
  for (let i = 0; i < cap; i++) {
    if (q[0] * q[0] + q[1] * q[1] >= 1 || inside(G, q)) break;
    const c = poly || cell(G, q, steps); if (c.length) out.push(c);
    const w = which(G, q, 1); if (w.length !== 1) break; const R = G.rots[w[0]];
    poly = poly && i + 1 < h.depth ? poly.map(A => { const B = R(A); return [B[0], B[1], A[2]]; }) : null;
    q = R(q);
    if ((h && inCell(h, q)) || (Math.abs(q[0] - p[0]) < tol && Math.abs(q[1] - p[1]) < tol)) { out.closed = true; break; }
    if ((i & 7) === 7 && Date.now() - t0 > ms) { out.cut = true; break; } }   // .cut: ran out of time
  return out; }
// a region and all its images: the cells around p's forward orbit and, unless that closes up, its backward orbit
// (up to cap points each way, and for at most ms milliseconds)
function images(G, p, steps, cap, ms = 1e9) {
  const t0 = Date.now(), out = forwardCells(G, p, steps, cap, ms); if (!out.length || out.closed) return out;
  const b = orbit(G, p, cap, -1).slice(1);
  for (let i = 0; i < b.length; i++) { const q = b[i];
    if (q[0] * q[0] + q[1] * q[1] < 1 && !inside(G, q)) { const c = cell(G, q, steps); if (c.length) out.push(c); }
    if ((i & 7) === 7 && Date.now() - t0 > ms) { out.cut = true; break; } }
  return out;
}

// the web: the forward map's singular rays, carried back again and again by the inverse map, each piece split where
// the inverse map jumps (the notebook's makeAlternateSegmentList / makeAlternateNewSegments)
function segHit(p, q, a, b) { const rx = q[0] - p[0], ry = q[1] - p[1], sx = b[0] - a[0], sy = b[1] - a[1], den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-15) return -1; const ax = a[0] - p[0], ay = a[1] - p[1], t = (ax * sy - ay * sx) / den, u = (ax * ry - ay * rx) / den;
  return t > 1e-9 && t < 1 - 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 ? t : -1; }
function web(G, depth, maxSeg) {
  const out = G.fwdSing.map(s => s.slice()); let front = out.slice(); const cut = G.bwdSing;
  for (let d = 0; d < depth && front.length && out.length < maxSeg; d++) {
    const next = [];
    for (const [p, q] of front) {
      const ts = [0, 1]; for (const [a, b] of cut) { const t = segHit(p, q, a, b); if (t > 0) ts.push(t); } ts.sort((x, y) => x - y);
      for (let j = 0; j + 1 < ts.length; j++) {
        const at = t => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])], A = at(ts[j]), B = at(ts[j + 1]);
        if (Math.hypot(B[0] - A[0], B[1] - A[1]) < 1e-7) continue;
        if (1 - A[0] * A[0] - A[1] * A[1] < 1e-9 && 1 - B[0] * B[0] - B[1] * B[1] < 1e-9) continue;  // lost at infinity
        for (const v of which(G, at((ts[j] + ts[j + 1]) / 2), -1)) next.push([G.rots[v](A), G.rots[v](B)]);
      }
    }
    for (const s of next) { if (out.length >= maxSeg) break; out.push(s); }
    front = next;
  }
  return out;
}

const OB = { poinc2klein, klein2poinc, halfTurn, angleOf, stopsFor, table, which, inside, orbit, web, cell, inCell, forwardCells, images, centroid, track };
if (typeof module !== 'undefined') module.exports = OB; else window.OB = OB;
})();
