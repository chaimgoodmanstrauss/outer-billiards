// Hyperbolic outer billiards on a regular polygon: the maths of outerBilliardsSetup.nb (Mathematica, 2013).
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
  const rots = V.map(halfTurn);
  // rays: each edge's line beyond each of its ends, out to the circle at infinity
  const toCircle = (p, d) => { const a = d[0] * d[0] + d[1] * d[1], b = p[0] * d[0] + p[1] * d[1], c = p[0] * p[0] + p[1] * p[1] - 1;
    const t = (-b + Math.sqrt(b * b - a * c)) / a; return [p[0] + t * d[0], p[1] + t * d[1]]; };
  const rays = [];
  for (let i = 0; i < k; i++) { const a = V[i], b = V[(i + 1) % k], d = [b[0] - a[0], b[1] - a[1]];
    rays.push([b, toCircle(b, d)], [a, toCircle(a, [-d[0], -d[1]])]); }
  const G = { V, rots, rays };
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

// the orbit (the notebook's MapPoint[1]); stops inside the table or on a singular line
function orbit(G, p0, n) { const pts = []; let p = p0;
  for (let i = 0; i < n && p; i++) { pts.push(p); if (inside(G, p)) break; const w = which(G, p, 1); p = w.length === 1 ? G.rots[w[0]](p) : null; }
  return pts; }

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

const OB = { poinc2klein, klein2poinc, halfTurn, angleOf, stopsFor, table, which, inside, orbit, web };
if (typeof module !== 'undefined') module.exports = OB; else window.OB = OB;
})();
