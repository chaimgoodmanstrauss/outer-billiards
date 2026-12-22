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

- **Radius slider** from 0.05 to a cap that depends on the number of sides (3: 0.67, 4: 1, 5: 1.23, 6: 1.42,
  7: 1.58, 8: 1.72, 9: 1.84, 10: 1.95). Each cap is about 0.1 past where the web empties out: there the count of web
  segments (depth 60) drops to only the cone lines and every orbit soon runs off to infinity. It has **stops** where the interior angle α = π/n:
  α(r) = 2 arctan(1 / (cosh r · tan(π/k))) (from cosh r = cot(π/k) cot(α/2)), so the stop for n is
  r_n = arccosh(cot(π/k) / tan(π/2n)), for every n with π/n < (k−2)π/k. Stops show as ticks under the slider, a drag
  within 6 px of one snaps to it. No text on the panel: the slider's hover tip gives the radius and "interior angle
  π/n" (π/x.xx off a stop). A saved radius within 2e-5 of a stop is that stop exactly (saved states keep 5 decimals).
- **Tiling stops, and where the slider ends** (user 2026-12-22): as well as the π/n stops there are stops where the k-gon
  and some q-gon tile k.q.k.q: a vertex sits at the right angle of the Wythoff triangle (2, k, q), the k-gon's center at
  its π/k corner, half the k-gon's angle and half the q-gon's to either side of the altitude through that vertex, so
  cosh r = cos(π/q) / sin(π/k). They pile up at q = ∞ (k.∞.k.∞, cosh r = 1 / sin(π/k)): kept for q = 3, 4, … only
  while 0.01 apart from each other and from the q = ∞ stop, which is always there. Same ticks; the hover tip adds
  "tiles k.q.k.q". A drag snaps to the nearest stop within 6 px (was the first in reach). The slider was first made to
  run further (to 1.7 for 5 sides), then cut off at the k.∞.k.∞ stop ("cut the slider off at about this point"): the
  caps are now 3: .549, 4: .881, 5: 1.124, 6: 1.317, 7: 1.477, 8: 1.615, 9: 1.735, 10: 1.843, and replace the ones above.
- **Tracking colored regions** (user 2026-12-22: "I don't think it is tracking regions correctly"): the glide to the
  middle of the region lost about 15% of regions over a sweep (small ones, whose walls move further in a step than they
  are wide). Now (`OB.carry`) a periodic region is known by its word, the vertices its orbit turns about until it is back
  in itself; its middle is the fixed point of those half-turns, and at the new radius the same word's fixed point is the
  same region if its orbit there still spells the word. The word is kept from the first move on (not saved; dropped when
  the number of sides changes). At a stop the way back can be
  no motion at all; then the middle comes from the tables 1e-4 to either side.
- **Dropping regions** (user 2026-12-22, same day: "still not correct. It was better before. When a region is too small
  to be confident that it should be tracked, then just drop it. And when colors reach the edge or become difficult to
  track there, drop them as well"): a colored region is removed (not hidden; undo brings it back) when, as the radius
  moves, no region spells its word any more; it is under 3 px wide (unzoomed, Klein); its point is at the edge (Poincaré
  radius over about .98); or it is not periodic and either its orbit doesn't run off to infinity (no telling it from its
  neighbours) or a wall passes over it (the vertices its orbit turns about change). Non-periodic regions that run off
  glide as before. The word is read as deep as the web was drawn when the move began. A film puts the regions back after.
- **Green blobs at k.∞.k.∞** (user 2026-12-22): there a point in an apeirogon never comes back, it marches out along a
  horocycle, and the GPU's single precision turned its orbit to noise, drawn as web. The shader now stops a pixel's orbit
  once the rounding, added up as a random walk (2e-7 · p.z a step), is half a pixel where it began.
- **Web lines panel** (user 2026-12-22: "a new panel with ? as the icon for now ... we'll try some things out"; then
  "remove the solid web -- make that the panel icon, and make the others off/on switches working independently"): its
  key is a piece of solid web (three ranks of arches). Four switches in a choices well, each lit or not by itself, saved
  with the state (`wf`, `wh`, `wt`, `auto`): deeper (further back) lines **lighter**, **by hue** (red through green to
  violet), **thinner**; and **autocolor**. Depth is the step of the pixel's orbit at which its nearest line was met, on a
  log scale (1 at step 2000); done in the shader, so the CPU fallback (no WebGL2) ignores the first three.
- **Autocolor** (user 2026-12-22: "colors all regions by orbit above some reasonable threshold (for these can pop up some
  little sliders on their own ui standard pop up subpanels)"): every periodic region at least `autoMin` px wide (default 12,
  4 to 80; unzoomed, Klein) is filled, with all its images, one color to an orbit: the hue is a hash of the orbit's word
  up to turning the table, so orbits that are turns of one another match and a color stays as the radius moves. Regions
  that are not periodic stay white. Resting on the switch or holding it pops up (kit `popOn`) a slider for the smallest
  size. Found a few ms a frame on finer and finer grids, under the user's own colored regions. "Have this function during
  animation -- but it may need to be coarser on screen animation, higher for save (see web-depth)": while the radius
  moves on screen, regions twice as wide, grids to 48, 8 ms a frame, orbits already found carried over by their words;
  at rest the full search; for a saved video every frame is searched to the end (up to 2.5 s, 8 s high res).
- **Animation** (stop/go beside the radius slider and in the File panel, Space): the radius sweeps up and down at the speed set by the speed slider under the radius slider (log scale, 0.001 to 0.5 per second, default 0.25; saved with the state) and holds 0.9 s
  at each stop.
- Leopard layout from Dummy Display: title over the view, panels Polygon (sides 3–10 as beads, with the current polygon drawn to their left; radius slider with a radius glyph, start and stop keys (brackets) above it and stop ticks under it; go button beside the speed slider), Model (Poincaré / Klein), File (save PNG with state, load, undo, redo, erase the colours, stop/go, record,
  stop/go, full screen, saved tray), About (floating). Cmd-Opt-C copies state; state is remembered.
- Default: the right-angled pentagon (k = 5 at its π/2 stop), point (0, −0.8).
- **The orbit** runs until it comes back to its start or is exhausted (20,000 points, a singular line, numerical
  infinity); the notebook's Iterations control is gone. Its dots are 3.4 px and finer where they crowd:
  3.4/√n px for n dots in the same 8 px square, at least 0.8. The orbit is always shown, of the point the mouse was last
  over in the disk and off the table (a finger drag moves it too); there is no starting-point marker. With a mouse, the orbit shows only while the mouse is over the disk. Dots lighten step by step, from black at the start to light grey (48 shades; lightest drawn first), so a
  closed orbit's way back to its first region can be read off. There are no lines along the orbit.
- **The web is drawn on the GPU** (WebGL2 fragment shader in `index.html`): each pixel follows its own orbit for
  depth + 1 steps on the hyperboloid, carrying its two screen derivatives, and keeps the least screen distance to the
  two lines bounding the wedge it is in at each step; that distance is the distance to the web, drawn as a 0.7 px
  line. The depth is not a control (user: "these are always max, to reason"): 400, or 150 and one sample per CSS
  pixel while the radius moves. Without WebGL2 (or with
  `?cpu`) the notebook's segment web of `billiards.js` is drawn, depth 50, capped at 40,000 segments.
- **Regions**: a click on the view colours the region under it and all its images, a click on a coloured region
  turns it off; press and hold opens the kit's colour picker in the kit's pop-up (`cgsUI.popOn`). A region is a point
  and a colour; its cells are `OB.cell` (the points turning about the same vertices for depth + 1 steps: a convex
  Klein polygon, clipped by each step's two lines pulled back) around every point of the seed's forward orbit and,
  if that doesn't close up, its backward orbit (1,500 points each way, 120 ms; 150 and 8 ms while the radius moves).
  A drag moves the starting point (a press alone no longer does).
- The radius slider is a native `<input type=range>` (accent colour only): the kit has no continuous horizontal slider.

## Decisions

- **Credit** (user, 2026-12-13): no credit to Chaim. The About panel reads "See: Lael Edwards-Costa,
  Outer length billiards on polygons (2025)" (arXiv:2510.11869; a copy is in
  `~/Archive/Paper Library/laelOuterBilliards.pdf`) and "Thanks to Sergei Tabachnikov and Ananya Uppal" (the
  notebooks' collaborator, whom the user called "Amaya"; she is the author on the Wolfram Demonstration draft
  `Hyp Billiards Demonstration 1.nb`). The notebooks are no longer mentioned there.

## Unknown

- Stops: π/n as asked. The tiling angles 2π/n are a subset of these (2π/2m = π/m); should they be marked differently?
- The Manipulate used the n.7.n.7 Archimedean polygon. Should that be offered as a preset alongside the regular
  polygon of any radius?

## Later additions (2026-12-13)

- **Cone lines** (red and blue, 2.5 px) show only while Shift and Option (Alt) are both held.
- **Start and stop keys** (S.from, S.to; saved, clamped to the polygon's range when used): the animation goes back and
  forth between them. Dragged along the slider, they snap to stops within 6 px.
- **Record** (File panel): asks for a file name, then draws the animation from the start key to the stop key once,
  frame by frame off screen at 30 fps (speed from the speed slider, 0.9 s hold at each stop, no orbit or cone lines),
  encodes it with WebCodecs (H.264) and writes an MP4 (`lib/mp4-muxer.js`, MIT, v5.2.1). It doesn't need watching and
  keeps going in a background tab (it yields with MessageChannel, which hidden tabs don't throttle). Pressing record
  again ends early and saves what is done. The frame is the unzoomed disk's square at mid-view, up to 1080 px, so a
  zoomed view records zoomed. The whole video is held in memory until it is saved.
- **Zoom**: wheel or trackpad pinch about the pointer, two-finger pinch (and pan) on touch; 1× to 2000×, the disk kept
  covering the middle of the view; not saved.

## Hover (user, 2026-12-19; replaces what "The orbit" above says about when it shows)

- Mouse over the disk: the orbit of the **region** under it is filled in the selected color, up to its period.
- With Option (Alt) held: the orbit of the **point** itself, as the dots described above, in place of the filled regions
  (Shift-Option adds the cone lines). In a colored region the dots are black or white, whichever contrasts more with the fill, lightening
  or darkening part of the way to it. It stops on coming back into the first region (or at 20,000 points): one dot
  per region.

## Web depth (user, 2026-12-19; replaces the depths given above)

- 150 while the radius moves, 400 at once when it stops or the view is zoomed, then, after 250 ms of stillness, refined to
  1000 and 2000 in strips of rows (about 10 ms a frame; the last whole web shows meanwhile). CPU fallback: 50.
- **High res video**: a toggle in the File panel (`S.hi`, saved): the film's web is drawn at 5000 instead of 400. About 1 s a
  frame on an M5 Mac. The film's pixel size is unchanged.
- **Precision**: the shader puts the point back on the hyperboloid after every half-turn (`p.z = sqrt(1 + x² + y²)`). Against
  the same web in double precision (7 sides, r = .5, depth 2000), false pixels went from 7.1% to 1.4%; at 5000, 2.2%.
  10,000 steps in one draw came out blank (probably the GPU's time limit), hence the strips.
- Colored regions and the hover orbit are cut as deep as the web shown, a few regions a frame (a region too slow to refine
  keeps its depth-400 cells). Past step 400 `OB.cell` skips cuts that take off less than 1/5000 of the region's width.

## Panel keys (user, 2026-12-19)

- Sides: the kit's polygon dialer (`cgsUI.dialKey({ polygon: true })`), the picked polygon inside the circle.
- The radius panel's key is the play glyph (`cgsUI.icons.go`); the reverse button is one left-right arrow with a stop bar past each tip.
