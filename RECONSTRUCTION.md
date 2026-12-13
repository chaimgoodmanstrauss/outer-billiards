# Hyperbolic Outer Billiards: reconstruction notes

A web port of the 2013 Mathematica notebooks on outer (dual) billiards in the hyperbolic plane, with one new control
the user asked for: an animated slider for the radius of the regular polygon that stops where the interior angle is π/n.

## What survived

| Copy | Date | Notes |
|---|---|---|
| `~/Archive/MathWork/just math/OuterBilliards/outerBilliardsSetup.nb` | Aug 2013 (cell times), file date Aug 2015 | All the code: Möbius maps, Klein-model maps, cone segments, `whichVertexMaps`, `MapPoint`, the web (`makeAlternateSegmentList`), `SetUpArchimedeanVerts`. **Ported. Copy in `original/`.** |
| `.../OuterBilliards/outerBilliardsManipulate.nb` | Aug 2013 | The `Manipulate`: locator point, Iterations 1–200 (20), Model Poincaré/Klein, Show Lines, Depth 1–50 (20), noOfSides 3–10 (3). **Ported. Copy in `original/`.** |
| `.../OuterBilliards/outerBilliardsTest.nb` (4 MB), `mastercopy-demo1.nb`, `Code to Make Web~~NEW!.nb`, `triangle_p2168_120_poincare.nb` (84 MB), PDFs and movies | 2013–15 | Experiments and big renders. Not ported. |
| `~/Archive/MathWork/just math/outbilliardsH2/` | Jun–Jul 2013, 2019 | Earlier H2 work (Poincaré disk tools, Ananya's notebooks, `webBuilder.nb`) and `outerHyperbolicBilliards/`, an unfinished 2019 JS port (dat.GUI) that already had a "radius" slider (circumradius 0.2–2, default .6, 4 sides). Not ported; its radius slider is the precedent for this one. |
| `~/Archive/MathWork/just math/hyperbolic billiards code/` | 2013, 2017 | Klein-model demos, "Dual Billiards in the plane". Not ported. |

## Decoding

- `original/load-setup.wl`: loads the notebook's Input cells into the kernel by reading the `.nb` with `Get` and
  interpreting each cell's boxes as StandardForm. `NotebookImport[..., "Input" -> "HeldExpression"]` mangles the
  notebook's notation (`\[LeftBracketingBar]a, c\[RightBracketingBar]` for a Möbius matrix, `\[SmallCircle]` for
  applying one) into products, so it can't be used.
- `original/export-code.wls` → `original/outerBilliardsSetup-code.txt`, `original/outerBilliardsManipulate-code.txt`:
  every Input cell as InputForm text.
- `original/reference.wls` → `original/reference.json`: runs the notebook's own `SetUpOuterBilliards`, `MapPoint[1]`
  and `makeAlternateSegmentList[depth][1]` on six regular polygons and writes the orbits, cone segments and web.
  Note: the notebook keeps state in global symbols (`a`, `b`, `c` inside `KleinEndsOf`'s rules, `ii`, `seg`, …), so a
  driver script must not give those symbols values (an iterator named `c` broke every segment).
- `original/check.js` (node): compares `billiards.js` with `reference.json`.

## The maths (exact, as the notebook has it)

- Everything is computed in the **Klein model**, where geodesics are straight lines. `Poinc2Klein[v] = 2v/(1+|v|²)`,
  `Klein2Poinc[v] = v(1-√(1-|v|²))/|v|²`.
- The table is a convex polygon with vertices `vvertices` (Klein, counterclockwise). The map rotates by π about a
  vertex (`rots = RotAboutPt[Klein2Poinc[v], Pi]`, a Möbius map of the Poincaré disk).
- `whichVertexMaps[direction][pt]` picks the support vertex using the outward edge normals `nnormals`; on a singular
  line (two candidates) `MapPoint` returns nothing and the orbit stops. `ptInside` is true inside the polygon or for
  `pt.pt > 1`.
- Cone segments: for each edge, the geodesic beyond each end out to infinity (`KleinEndsOf`). Backward cones are drawn
  blue, forward red.
- The web (`makeAlternateSegmentList[depth][1]`): start with the backward cone segments; map each segment by the
  inverse map, splitting it where it crosses a forward cone line; repeat `depth` times. Drawn dark green on a white
  disk over a gray background.
- The `Manipulate`'s polygon came from `SetUpArchimedeanVerts[{noOfSides, 7}]`: the noOfSides-gon of the Archimedean
  tiling (n.7.n.7), so its size was fixed by n.

## Rebuilt / changed

- **Half-turns** are done as Lorentz maps on (x, y, 1) in the Klein model (σ(X) = −X − 2⟨X, C⟩C) instead of Möbius
  maps on the Poincaré disk, which keeps lines straight. Same map.
- **Vertex choice** uses the two neighbours of each vertex (cross products), not the notebook's normal-sign scan.
  Same answer; ties (|value| ≤ 1e-13) count as singular.
- **The web's splitting** cuts each segment at every forward cone line it crosses and maps each piece by the vertex
  its midpoint picks, instead of the notebook's case analysis. A piece lying along a singular line is mapped by both
  candidate vertices.
- **The polygon** is the regular k-gon with circumradius r (Klein radius tanh r, a vertex on the positive x axis),
  not the Archimedean n.7.n.7 polygon, so that the radius can be a slider.
- Orbits and web pieces that reach the circle at infinity in double precision are dropped from the web (both ends
  within 1e-9 of the circle) and end the orbit only when `x²+y² > 1`, as the notebook.

**Checked** (`node original/check.js` against the kernel running the notebook's code, `reference.json`), regular
5-gon r=1 depth 3, 4-gon r=.6 depth 4, 7-gon r=.8 depth 3, 3-gon r=.9 depth 4, 5-gon r=.5 depth 8, 6-gon r=.4 depth 10:
- backward and forward cone segments: identical in every case;
- orbits: identical to ≤1.4e-13 until the orbit reaches the circle at infinity (|p|² = 1 in double precision);
  after that both programs are only rounding error;
- web: identical segment sets in the first five cases (20, 32, 77, 15, 260 segments). In the 6-gon depth-10 case the
  JS has all 626 of the notebook's segments plus 16 more at depths 7–10; each of the 16 is genuine (its midpoint lands
  on a backward cone line after 7–10 forward steps). The notebook loses them where its splitting code fails
  (`Part::partd: Part specification seg[[2]]…` messages).

## New

- **Radius slider** (0.05–3), with **stops** where the interior angle α = π/n:
  α(r) = 2 arctan(1 / (cosh r · tan(π/k))) (from cosh r = cot(π/k) cot(α/2)), so the stop for n is
  r_n = arccosh(cot(π/k) / tan(π/2n)), for every n with π/n < (k−2)π/k. Stops show as ticks under the slider, a drag
  within 6 px of one snaps to it, and the readout shows "angle π/n" there (π/x.xx elsewhere).
- **Animation** (stop/go in the File panel, Space): the radius sweeps up and down at 0.25 per second and holds 0.9 s
  at each stop.
- Leopard layout from Dummy Display: title over the view, panels Polygon (sides 3–10 as icons, radius slider), Orbit
  and web (iterations, depth, show lines), Model (Poincaré / Klein), File (save PNG with state, load, undo, redo,
  stop/go, full screen, saved tray), About (floating). Cmd-Opt-C copies state; state is remembered.
- Default: the right-angled pentagon (k = 5 at its π/2 stop), point (0, −0.8), depth 20, 20 iterations.
- The web is capped at 40,000 segments.
- The radius slider is a native `<input type=range>` (accent colour only): the kit has no continuous horizontal slider.

## Decisions

- **Credit** (user, 2026-12-13): no credit to Chaim. The About panel names Ananya Uppal (the notebooks' collaborator;
  she is the author on the Wolfram Demonstration draft `Hyp Billiards Demonstration 1.nb`), Sergei Tabachnikov, and
  Lael Edwards-Costa's current work, "Outer length billiards on polygons", arXiv:2510.11869 (2025; a copy is in
  `~/Archive/Paper Library/laelOuterBilliards.pdf`).

## Unknown

- Stops: π/n as asked. The tiling angles 2π/n are a subset of these (2π/2m = π/m); should they be marked differently?
- The Manipulate used the n.7.n.7 Archimedean polygon. Should that be offered as a preset alongside the regular
  polygon of any radius?
