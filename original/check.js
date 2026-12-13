// node original/check.js: compares billiards.js with the notebook's own output (reference.json, from reference.wls)
const OB = require('../billiards.js'), ref = require('./reference.json');
const key = s => s.map(p => p.map(x => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',')).sort().join('|');
const same = (A, B) => { const a = new Set(A.map(key)), b = new Set(B.map(key)); let n = 0; for (const x of a) if (b.has(x)) n++; return `${n}/${a.size} js = ${n}/${b.size} nb`; };
for (const c of ref) {
  const G = OB.table(c.k, c.r), orb = OB.orbit(G, c.pt, c.orbit.length);
  let n = 0, maxd = 0; for (; n < orb.length; n++) { const q = c.orbit[n]; if (1 - q[0] * q[0] - q[1] * q[1] < 1e-12) break; maxd = Math.max(maxd, Math.hypot(orb[n][0] - q[0], orb[n][1] - q[1])); }
  console.log(`k=${c.k} r=${c.r}: orbit ${n} points before infinity, max diff ${maxd.toExponential(1)}; backward cones ${same(G.fwdSing, c.backwardCones)}; forward cones ${same(G.bwdSing, c.forwardCones)}; web (depth ${c.depth}) ${same(OB.web(G, c.depth, 1e6), c.web)}`);
}
