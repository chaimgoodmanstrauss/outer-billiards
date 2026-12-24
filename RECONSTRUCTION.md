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
  "remove the solid web -- make that the panel icon, and make the others off/on switches working independently"; then
  "drop the colored web button; combine deeper lighter/thinner buttons and make the top level web darker for that
  state"): its key is a piece of solid web (three ranks of arches). Three switches in a choices well, each lit or not by
  itself, saved with the state: **web by depth** (`wf`: deeper, further back, lines lighter and thinner, the top of the
  web darker), **texture** (`wn`), **autocolor** (`auto`). Depth is the step of the pixel's orbit at which its nearest
  line was met, on a log scale (1 at step 2000); done in the shader, so the CPU fallback (no WebGL2) has neither the
  depth look nor the texture. Hue by depth was tried and dropped.
- **Congruent copies; texture** (user 2026-12-22: "note that each orbited region is in congruent copies (regions with
  cyclic symm have smaller fund domains), hence can do some quick inverse-bit-mapping texture maps. For color use some
  perlin noise as another option on the new subpanel"): the images of a region along its orbit are congruent (each is the
  last one turned about a vertex), so a picture on one copy can be put on all of them by mapping each pixel back; a
  region that its orbit brings back turned (cyclic symmetry) has a sector as its fundamental domain. As built, in the
  web's shader (mode 1, a layer of its own under everything): a pixel is colored by the point of its orbit nearest the
  middle of the disk, which is the same point for every pixel of that orbit: the inverse map without any bitmap or cell
  list. The copies match; a region turned by a rational angle shows one sector's picture in each sector, by an irrational
  one rings. The picture is Perlin noise (four octaves, k-fold symmetric about the table) through a hue wheel. Orbits
  that run off are left white. A stored bitmap per orbit (a real texture, or a picture of the user's) could use the same
  map: not built.
- **Texture, second version** (user 2026-12-23: "the symmetry should not be the symmetry of a shape, but of the orbits
  that move that shape around. For example, in the center four regions, they are shown with high cyclic symmetry, but the
  orbit seems to take the entire chunk to the entire chunk. Use a narrower range of hues within any orbit, and vary those
  ranges significantly across orbits. Make very small regions darker and varied"). The first version read a picture with
  the table's k-fold symmetry at the orbit's point nearest the middle; that gave a region every turn taking it to itself,
  whether or not its orbit turns it. Now (shader `tex`): the noise has no symmetry; a pixel's color is the average of the
  noise at the points of its orbit nearest the middle of the disk (within 8% of the least height on the hyperboloid, the
  weight falling to nothing at that edge, at most 32 points), a function of the orbit's points alone. So copies match and
  a region has exactly the symmetry its orbit gives it: none if it comes back unturned, m-fold at a turn of 1/m, rings at
  a turn that is no fraction (the usual case away from the stops). Each orbit has its own hues: its region's period n is
  found in the shader (the first time the last 40 vertices turned about equal the first 40), and a hash of the word over
  those n steps (steps between vertices, in threes, so orbits that are turns of one another match) gives the place of its
  hue range, the range's width, strength and lightness. Orbits with no period that run far out are left white; with no
  period but near (long ones), colored from what was read. **Small regions darker**: the first pass also writes each
  pixel's distance to its region's nearest wall; a second pass (`FRAG2`) climbs from pixel to pixel of the same orbit to
  the region's inradius, and under about 4.5 px the region darkens, to a darkness of its orbit's own (12% to 60%) at 1 px.
  **Moving in time** (user 2026-12-23: "have noise vary in time -- a slice of 3d noise"): the noise is a slice of 3D
  noise drifting .12 of a cell a second; the layer is redrawn as often as costs a third of the time (at most 20 a
  second), its second pass into a texture that is read back, so the GL canvas keeps the web.
  "Make the time thing an option on the perlin subpanel": a switch there (`nt`, on by default); off, the slice stays put.
  "Put a pace slider on the noise option subpanel": `np`, 0.1 to 10 times that drift (log; default 1); the noise has its
  own clock, added up, so a change of pace does not make it jump, and it stops where it is when the switch is put out.
  **Default** (user 2026-12-23: "default is pentagon with desert gradient and noise on"): k = 5, the texture on, within a
  gradient, SandyTerrain (the kit has none named desert).
  **Dust at the stops** (user 2026-12-23, a phone screenshot, zoomed in at a stop: dusty patches of another colour in the
  outer regions): the test that a point is back compares its derivatives with their start; they were not kept tangent
  as the point is kept on the hyperboloid, their rounding far out passed the test's tolerance, and the test went pixel
  by pixel. Now a second pair `ut`, `vt`, made tangent each step (`ut += md(ut, p) * p`), serves that test and the region's
  middle; the wall distance keeps the plain pair (the tangent pair is rough while the point is very far out, and darkened
  and blotched the outer regions when used for it). (Also: a saved state's gradient pick was not read back, a comment having
  swallowed the line.) Still there: a fine sprinkle in some banded outer regions.
  **In two steps** (user 2026-12-23: "As an intermediate step in computing the filled regions, work out what a complete
  polygon looks like as a texture to map back to, if that saves steps, if it's a speedup"): the slow step is the map
  back (each pixel's orbit followed to the one point where its orbit's picture is read); it depends only on table, view
  and depth, so it is kept in a float texture (the point, the orbit's hash; `geomKey`), and the picture (`SHADE`: noise at
  those points, coloured) is made from it in the second pass whenever time, grain, hues or gradient change.
  Measured (headless, 790×800): a redraw of the moving texture 18–28 ms, was 55–140; the pixels are the same. A change of
  table costs what it did. Drawing one polygon's picture into a texture of its own was not done: the picture is cheap,
  the map back is the cost, and finding which copy a pixel is in is that same map. Without `EXT_color_buffer_float`
  (or with `?direct`) the old single step is used.
  **The noise tracks the regions** (user 2026-12-23: "have the noise track the regions, maybe the tested point"): noise is
  read at a point's place relative to the middle of its region (the fixed point of the region's way back to itself,
  found in the shader from the pixel's point and its two derivatives followed round: `fixedPt`), carried along the
  orbit, so a region keeps its noise as the radius moves. At a stop the way back is no motion and has no fixed point:
  there the fixed point for a table 0.03 bigger is used (blended in as the turn goes under 0.003). Orbits with no
  period found keep the noise's place in the disk.
  **Outer regions** (user 2026-12-23: "outside regions don't seem to be transformed correctly ... bounded regions seem
  ok"): a region reaching the edge is passed through once by an orbit on its way out; forward alone, a point and its
  image further out saw different orbits. Unless the point itself comes back, its orbit is now followed backward too
  (`turnBack`) and both halves read (16 points each). Such regions have no period, and each its own word, which gave
  every one its own hues (rainbow bands): a run-off orbit's hash is instead of the set of threes in its last whole 64
  steps, the same all along it. Run-off orbits are no longer left white. Some speckle remains there (pixels whose
  orbits are cut off, for precision, at different steps).
  **Twist**: a slider added 2026-12-23 and removed the same day (user: "remove the twist option entirely and all code about it"); a saved state's `tw` is ignored.
  Not done: exact agreement of copies for orbits the pixel's orbit covers only partly within the web's depth.
- **Texture within a gradient; texture or autocolor** (user 2026-12-23: "color grad palette can be used with noise;
  noise and color toggle -- at most one is on"): the texture's options have their own "stay within a gradient" switch
  and tray (`ng`, `ngn`): an orbit's place along the gradient is its hash, moved by the noise over the same narrow
  range (folded back at the ends), with no change of lightness or strength. Lighting the texture switch puts autocolor
  out and the other way round; a saved state with both keeps the texture.
- **Symmetry back, and out again** (user 2026-12-23, state k 4, r 0.47357: "this state seems to have put back in the
  symmetry i asked you to remove"). Two causes, both mended: for a while the shader stopped following an orbit once its
  period was read, so a region was read at one visit to each copy and the copies round the table, blended by nearness,
  drew wedges; and once the noise was read from each copy's own middle, those copies read the same noise. Now the orbit
  is followed to the web's depth, and each copy reads its own slice of the noise (by where its middle is).
- **Table color** (user 2026-12-23: "make color of central polygon editable by clicking on it puts current color"): a
  click on the table puts the current color on it, every time (before, a second click took the color off); press and
  hold still opens the picker on it. Undo brings the green back.
- **Model panel; color panel** (user 2026-12-23: "move gradient subpanel and color picker panel to a new color panel;
  move the model toggle of the color panel to a new panel"): the old view panel is split. Model: the two disks. Color:
  the picker, clear all, and the kit's gradient tray. There is now one picked gradient (`agn`) for both the texture and
  autocolor; each keeps its own "stay within the gradient" switch (`ng`, `ag`) among its options (`ngn` is gone).
- **Texture, third version: a strict inverse map** (user 2026-12-23: "I think you messed everything up. Each region that
  is in the same orbit should be texture mapped from the same underlying texture: noise. The options apply to that base
  texture. There are regions that have more symmetry as shapes than they do under the orbits of this map. Only points
  that are actually in the same orbit should texture inverse map to the same spot on the input texture"; then "not
  everything -- everything else looks ok"). **This replaces the averaging of the second version** (the nearest points,
  weighted; each copy its own slice): no averaging, no blending. Every point of an orbit is sent to one point of it and
  the noise is read there only. Which point: the orbit is walked from as far back as it was followed forward, then
  forward; of its points, the one in the copy of the region whose way in (the last 40 vertices turned about) is least,
  one whole copy that all the orbit's points agree on; of the points in that copy (several when the region comes back
  turned), the one nearest the middle of the disk. So a region that comes back unturned shows plain noise, whatever its
  shape's symmetry; turned by 1/m, one sector's picture m times (seams between sectors are the fundamental domain's
  edges); turned by no fraction, rings, with fine radial streaks (finitely many visits). Regions with no middle found
  (the outer ones): the orbit's point nearest the middle of the disk, both ways along the orbit. The options (scale,
  time, hue range, gradient) act on the one noise read at that point. Hash, period, middle (`fixedPt`), the dark
  small regions and the run-off hash are as before.
- **Test point; rings read directly** (user 2026-12-23: "the test point used should track with the region, and the noise
  track with the test point, updating the point as necessary. The hyperbolic center of a region is a good tester"): every
  region's noise is read as seen from a test point that moves with the region. A region with a way back to itself: its
  middle (the way back's fixed point; at a stop, where the way back is no motion, midway between the middles for tables
  0.03 bigger and smaller, so it does not shift through a stop). A region an orbit only passes through: the vertex the
  point is next turned about. A region that comes back turned and whose points never come back is read along one ray
  from its middle at the point's distance out: rings, exact, no walking and no streaks. The walk to the one point is
  now only for regions whose points do come back (at stops: plain noise, or sectors) and for the passed-through ones.
- **Option shows the whole orbit** (user 2026-12-23, k 5, r 0.5: "There are five circular regions near the central
  pentagon. When I opt-mouse over them, I see one copy of the mouse point in each region. If those orbits continue, show
  them. If they do not, the texture mapping is incorrect"): they continue. Each time round, the disk comes back turned
  (which is why it is round, and why its texture is rings); Option had been made to stop at the first way back (one dot
  a region, 2026-12-19). It now goes on until the point itself is back, or 3000 dots.
- **Option always shows the mouse's orbit** (user 2026-12-23: "remember that opt shows orbit of mouse; this should always
  be so if mouse is over the disk, regardless of state"): the Option and Shift keys are heard in the capture phase and
  read again from every mouse event on the view, so a focused control or a key pressed elsewhere can't lose them. Still
  not drawn into a video being saved, nor over the table (no orbit there).
- **Options of the switches** (user 2026-12-23: "some of these buttons can pop out a panel with some options when they
  are selected ... Make some options for perlin (scale, range of hues on a slider ... Staying within a gradient is to be
  a subpanel option for the color cells toggle"): the web lines switches are the kit's `cgsUI.switches`; a lit switch's
  options show under the well, its icon staying in the well. Texture: scale (`ns`, first .25 to 4, then .1436 to 1.587: "on grain size slider, cut off bottom 1/3, add another 1/5 on right"; right = bigger features) and
  range of hues within an orbit (`nh`, 0 to 1, default .3). Defaults (user 2026-12-23: "default is just a little more range, enough to see but not distract, on the perlin noise. default grain is 1/2 current size"): the hue range a third wider than first built, the grain half its size (both in the shader's constants, so saved states follow). Autocolor: the smallest region (was a pop-up) and a switch
  "stay within a gradient" (`ag`), whose option is the kit's tray of preloaded gradients (`agn`, the gradient's name; the
  list is `ui-kit/cgs-gradients.js`, Mathematica's ColorData gradients, to be edited down with
  `private/gradient-editor`): an orbit's color is then the gradient at its hash.
- **Autocolor** (user 2026-12-22: "colors all regions by orbit above some reasonable threshold (for these can pop up some
  little sliders on their own ui standard pop up subpanels)"): every periodic region at least `autoMin` px wide (default 12,
  4 to 80; unzoomed, Klein) is filled, with all its images, one color to an orbit: the hue is a hash of the orbit's word
  up to turning the table, so orbits that are turns of one another match and a color stays as the radius moves. Regions
  that are not periodic stay white. Resting on the switch or holding it pops up (kit `popOn`) a slider for the smallest
  size. Found a few ms a frame on finer and finer grids, under the user's own colored regions. "Have this function during
  animation -- but it may need to be coarser on screen animation, higher for save (see web-depth)": while the radius
  moves on screen, regions twice as wide, grids to 48, 8 ms a frame, orbits already found carried over by their words;
  at rest the full search; for a saved video every frame is searched to the end (up to 2.5 s, 8 s high res).
  "Autocolors need to persist just like chosen ones": an orbit once colored stays colored as the radius moves, found
  again by its word each frame, and is dropped only as a chosen region is (gone, under 3 px, at the edge); the least
  size is only for finding new ones (a change of the least size starts over). Long-period orbits (hundreds of steps) do
  not survive even 0.001 of radius: their words stop closing up, so those come and go; short ones (the big disks) stay.
  "Make the colors shift considerably more" (asked which: the texture and autocolor): the texture runs over more than two
  turns of the hue wheel, strong, light to dark; an autocolored orbit's strength and lightness, as well as its hue, come
  from its hash.
  "In animation when color all option is selected, fill in newly appearing or newly enlarged regions as needed": while
  the radius moves the grids are gone on with from frame to frame (not begun again), at least 3 ms a frame whatever the
  carried orbits took, and regions found between a third of the least size and it are looked at again every frame.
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

**One colour key to an orbit (2026-12-23).** User: "regions that would be colored the same way in the solid color are shown in different noise colors -- these should match, and color be the same for all points in a given orbit." The orbit's hash went on adding steps after the region's period had been read (up to the point's own way back, plus 42), so it depended on where in the orbit the pixel began: regions of one orbit got several hues. Now the hash is frozen when the period is read (`hsn`). Also: a period read too soon (the first 40 vertices coming round before the region does) is found out at its next round and looked for again; and an orbit is taken to run off to infinity only if its point did not come back and its region has no middle. Checked against the solid colour's orbits (autocolor's list, the hash texture read at each region's middle, 6 tables): every orbit with a word under about 60 steps has one hash. What is left: small far regions of long orbits (hundreds of steps) that single precision cannot follow to the end (`lost`) or whose period is past the depth.

**Flashes in a saved video; background, edge color, saving (2026-12-23).** User, of a video saved at 12:35: "some color flashes many times, already within the first minute ... What are these, see about getting things to be smoother." Three things: (1) the orbit hash bug above (fixed 13:03, after that video); (2) orbits that run off, are past following, or whose period is past the depth had a hash that changed with the radius: all now share one constant key; (3) near the rim the web's own fine structure changes abruptly with the radius (at depth 400 whole bands of big regions are there at one radius and a dense web 1e-4 further on, e.g. pentagon near r = 0.5015): real, so the video now averages `BLUR` = 3 pictures into each frame, at radii spread over the step (three times the drawing per moving frame). Decisions the same day: the background is dark (`#17181c`) and a click off the disk puts the current color on it (`S.bg`); a click within 4 px of a wall between two regions each at least 30 px wide puts the current color on the web (`S.ec`); clear all puts both back; a video is always of the whole disk, centred, whatever the view's zoom (the view is put back after); save picture and record each ask first, in a pop-up menu, how much to compress (picture: PNG lossless, JPEG .95, JPEG .8; video: 60, 25, 8, 3 Mbit/s; it was 8, always lossy as H.264 is); saved pictures now include the background (they were clear around the disk); web by depth has an option, the web's opacity (`S.wo`), applied while that switch is lit.

**Color drops; depth toggles (2026-12-23).** User: "put a color drop button on the subpanels for each of the color options; this picks up the current color selection (color for one thing or palette for lots)"; "on the edge depth button put back depth opacity/line width toggle". Each of the three option subpanels has a drop button: web by depth, the current color onto the web (`S.ec`); texture and autocolor, the gradient now picked on the color panel, each keeping its own from then on (`S.ngn`, `S.aun`; picking a gradient on the color panel no longer changes them by itself; an older state's one gradient serves both). Web by depth's subpanel also has two switches, deeper lines lighter (`S.wda`) and thinner (`S.wdw`), both on by default.

**Later the same day (2026-12-23).** A gradient picked on the color panel changes the texture and autocolor at once again, drop pressed or not (user: "Picking a gradient on the colour SHOULD change the texture or autocolor whether or not I press that option's drop"): a pick sets `agn`, `ngn` and `aun` together. The picture is always a PNG, no menu (user: "make image always lossless, no option"); the video menu shows each option's largest file size, bit rate x length (user: "On vid show size for each option"). Speckled patches in the outer regions (user, of the video at 12:10: "can see some numerical instability in some spots"): for an orbit that only passes through, the walk back to find its point nearest the middle went as far out as the orbit had been followed forward, and a walk far out and back loses more than the noise's grain in single precision. It now stops going back once it is 30 times further out than the nearest point seen and still going out. (Tried first and dropped: drawing the read point in toward the test point by an error estimate; it flattened the regions or made steps.)

**The video's texture clock (2026-12-23).** User, of the video near 13:30: "it looks like the frame rate stutters. No need to put that in the recorded video -- it should be saved smooth." The frames were evenly timed (30 a second exactly); what stuttered was the moving texture, whose clock was the wall clock: in a video it moved by however long each frame took to draw, and stood still through the 0.9 s holds at the stops. While recording, the clock is now the film's (`rec.clock`, a thirtieth of a second a frame, each sub-picture its share), and the texture is redrawn in every frame, holds included. The holds at the stops themselves stay, as in the animation.

**Color keyframes (2026-12-23).** User: "in the animation palette, add the ability to add keyframes for the color or gradient." A keyframe (`S.kf`: `{ r, g, bg, ec, tc }`) holds, at a radius, the gradient (its name, or 17 stops if it was itself a mix) and the colors of the background, the web and the table. With any set, every move of the radius (slider, animation, video) sets those to the mix of the two keyframes about it (RGB, straight line in r; outside them, the nearest one's); the mixed gradient is `KFG`, used by texture and autocolor alike. Colors changed by hand stay until the radius next moves. One button on the animation panel (diamond): off a keyframe it adds one from the colors now showing; on one (lit) it takes the changed colors, or removes the keyframe if nothing was changed. Keyframes show as diamonds on the stops' line under the radius slider, filled from their gradient; a press on one goes to its radius; the slider snaps to them as to stops. Clear all colors removes them. My choices, not asked for in so many words: what a keyframe holds, the one button's three uses, the marks, the snapping.

**Whole regions for the texture (2026-12-23).** User, of speckle where the web lines up at a stop: "If these regions were computed as wholes, then textured, this wouldn't appear"; then "yes, build the whole-region texture". The first pass asks each pixel alone how its region comes back, which at a stop is a rounding-sized number against a tolerance. Now autocolor's finder (`autoStep`, with `TEXMIN` = 4 px; texture and autocolor are never on together) finds whole periodic regions in double precision, and for each orbit `texOf` works out once: the first pass's own hash from the word (`orbitHash`, the same sums), each copy's polygon, middle and turn onto the one copy read (least last-40-vertices, the first pass's choice), and how the region comes back (as is; turned, m times round: one sector's picture in each, folded toward the disk's middle as the first pass picks its nearest point; or never the same way: rings). `texCells` draws the copies' numbers into a canvas (`idCv`; a 2 px line rubbed out along every wall, since a fill's soft edge mixes numbers) and their data into a float texture; `FRAG2` reads a pixel's copy and works out its point from its offset from the copy's middle (a Möbius map, so no large numbers cancel). Pixels in no copy (the fine web, regions that run off, copies under about 2.4 px) keep the first pass's answer; the first pass skips pixels that are in one. `?nocells` in the address turns it off. Checked against the old picture: generic tables agree but for 0.1 to 0.4% of pixels; at the pentagon's right-angled stop the tiles are clean to the rim where the old picture had rings. Cost: a video frame about a quarter longer (40 ms of finding a frame); the animation the same. Not done: regions found by their unzoomed size, so zoomed in, a region big on screen but under 4 px unzoomed is still the first pass's. User the same hour: "for the polys with high rotational symm, just presume it is a radial gradient ... if that gives a speed up": it gives none here (a sector's fold costs nothing in the second pass), so not done.

**Also 2026-12-23.** The video menu's first line is how long the video will take to make (user: "give a time estimate based on watching the app animate on the users computer"): from the last video's measured time a picture, else the animation's watched frame time scaled by depth, else one picture timed on the spot. While a video is made the radius slider follows it (user: "while saving show animate slider moving"). The radius slider's knob is a thick upright line, 6 by 18 px (user: "Make that slide icon a thick line"; "vertical, right height").

**The record button while recording (2026-12-23).** User: "instead of disappearing the camera icon, make it a progress bar on top, hovering produces a stop icon on top of the bar, click cancels, goes back to icon." While a video is made the button keeps its icon, with a progress bar along its top; under the pointer the icon gives way to a stop square; a press cancels the recording and nothing is saved (before, a press ended it early and saved what was done), and the button is the icon again. The button is built once per recording and only the bar's width changes after: redrawn under a press, the press was lost.

**Whole regions: only the trustworthy ones (2026-12-23).** User, of a square at r = 0.1895 (state pasted 18:22): "whatever is happening here is totally wrong". A sliver at the rim reaching the circle at infinity had been taken for a periodic region 1028 steps long; carried round by matrices too large to keep it, its copies came out as huge polygons drawn over everything. `texOf` now refuses a region that reaches infinity, one whose middle does not come back to itself after its word, and any copy whose size is not what its place in the disk says (`bad`). Self-check added to my tests: every copy's number in the index picture, read at its middle, is its own (8 tables: none wrong on 6, 22 of 4496 and 12 of 433 on two, small copies overlapped by a neighbour; not chased).

**Cone-point orbifold noise (2026-12-23).** User: "make an agent to make the rotational patterns seamless -- design a cone point orbifold version of the noise to accomplish this. Make a note about how you do this, the math."

*The problem.* A region of the web comes back to itself, after its period, turned about its middle by some angle. If the turn is 2πa/m (a prime to m, m ≥ 2), the region's points come back to themselves only after m periods, and the orbit's one picture, carried to the region, must have m-fold rotational symmetry about the middle. Until now that was done by folding: the angle about the middle was reduced into one sector of width 2π/m, and plain noise read there. Each sector then showed the same piece of noise, but along the sector edges the two sides came from opposite edges of that piece, which have nothing to do with one another: seams.

*The cone.* The region modulo its turn is an orbifold with one cone point of order m: metrically, a cone of angle 2π/m. Write (r, θ) for polar coordinates about the middle; the cone is the sector 0 ≤ θ ≤ 2π/m with its two edges glued. A flat cone of angle 2π/m < 2π sits in R³ isometrically as a right circular cone: at distance r from the apex its circle has length 2πr/m, so radius r/m, so the half-angle α has sin α = 1/m. A function on R³, restricted to that cone, is a function on the orbifold: pulled back to the region it is the same m times round (it depends on θ only through mθ), it is continuous (the map to the cone is), and the map is a local isometry away from the apex (|dP| = |dc|), so noise of a given grain in R³ gives noise of that same grain in the region, not stretched in any direction. No seams, because there is no cut: the sector's edges are glued on the cone before the noise is read.

*Which cone.* The cone is placed touching the plane of the region along one ray, e₁ = (0.6, 0.8): the plane rolled up m times round with that ray held still. With e₂ = (−0.8, 0.6) in the plane, e₃ out of it, and θ measured from e₁, the cone's axis is A = cos α e₁ + sin α e₃, and with B = sin α e₁ − cos α e₃ (unit, perpendicular to A) and C = e₂,

    P(r, θ) = r [ sin α (cos mθ B + sin mθ C) + cos α A ]
            = r (sin²α cos mθ + cos²α) e₁ + r sin α sin mθ e₂ + r sin α cos α (1 − cos mθ) e₃ .

Checks: |P| = r; ∂P/∂r is a unit vector; |∂P/∂θ| = r sin α · m = r, perpendicular to ∂P/∂r: so the first fundamental form is dr² + r² dθ², the plane's. P(r, θ + 2π/m) = P(r, θ). The two limits are the two cases the code already had, which is why this placing was chosen over the more obvious one with the axis out of the plane:
- m = 1 (α = π/2): A = e₃, B = e₁, and P = r (cos θ e₁ + sin θ e₂) = c, the point itself: the plain noise of a region that comes back unturned.
- m → ∞ (α → 0): P → r e₁: the noise read along one ray at the point's distance out, which is what was already done for a region that never comes back the same way round (an irrational turn; its orbit fills circles about the middle): rings. |P − r e₁| ≤ 2r/m.
So one family of cones covers all three kinds, and a kind 1 region and a ring are read exactly where they were before.

*Time, and the orbit's offset.* The noise had three coordinates already: (c, s), s = an offset of the orbit's own (so orbits don't share a picture) plus the time. The cone uses up the third dimension, so s needs a fourth: the noise is read at (P, s) in R³ × R. Putting s along a direction of R³ instead (the cone's axis, say) would be cheaper, but any motion of a cone through three-dimensional noise has a part along the cone's surface, and the picture would be seen to slide (towards or away from the middle, for the axis; and a ring would run inward instead of changing where it stands). With s a coordinate of its own, each point of the cone stays put and the picture changes in place, as it always has.

*The four-dimensional noise* (`perlin4`, `fbm4` in `SHADE`) is the three-dimensional Perlin noise with one coordinate added, built so that its slice z = 0 IS the old noise, not merely like it: a lattice corner with z = 0 gets the old gradient in (x, y, s) (and one more component, which is multiplied by z = 0), and the corners of the layer above have weight 0 there; the octaves are not shifted in z. So `fbm4(x, y, 0, s) = fbm(x, y, s)` identically (checked in a double-precision copy: difference exactly 0), and the shader simply calls the old three-dimensional noise when m = 1 or the region is a ring (half the work), the four-dimensional one only for 2 ≤ m ≤ 255. A turn of order past 255 is drawn as rings (|P − r e₁| ≤ 2r/m: under a hundredth of r). In the same copy the cone noise has the same spread of values and the same mean slope as the plain noise to within 4% (m = 2 … 50), and |dP|/|dc| = 1.

*The apex.* The cone is not smooth at its point, and neither is the picture at the region's middle: near it the noise is nearly linear in P, so the picture is N₀ + r (g·A cos α + sin α (g·B cos mθ + g·C sin mθ)): continuous, with a crease at one point (a small m-lobed dimple or peak), where a smooth m-fold symmetric function would be flat. It is one point, and the lobes' share falls off as 1/m.

*Flat for hyperbolic.* The region is a piece of the hyperbolic plane and its turn a hyperbolic rotation. As everywhere in the texture, the point is taken in the Poincaré disk centred on the region's middle (c: the middle moved to 0 without turning), and that disk is treated as flat: r = |c|, θ = arg c. The hyperbolic rotation about the middle is then exactly the Euclidean rotation of c, so the symmetry is exact; what is approximate is only the grain, which in hyperbolic terms grows coarser away from the middle by the disk's factor 2/(1 − |c|²), the same for every kind of region, as before. (A cone of the hyperbolic metric, K = −1, does not sit in R³ as a round cone.)

*In the code.* `shade(c, hs, m)` takes m (1, m ≥ 2, or −1 for rings) and does all three cases; nothing else knows about the cone. Second pass, whole regions: the record's kind (`t0.w`) goes straight to `shade`; the fold is gone (the record's `beta`, the fold's direction, is still written, and not read). First pass: where a pixel's point comes back, m is its own period over its region's (`end − 41` over `n`, when that divides and the region's middle is known), and goes to the second pass in the first texture's third channel, above the 16 bits of the hash's low half (a float holds 24 bits whole; m = 1 leaves the channel as it was); `?direct` calls `shade` with it on the spot. Rings in the first pass are still made there (c = |c| e₁, m = 1), the same ray as the cone's limit, so the two paths agree. The first pass still takes, of the orbit's m points in the copy read, the one nearest the middle of the disk; on the cone all m read the same noise, so the choice no longer shows.

*What the two paths still don't agree on* (as before this change, and for the same reason the whole regions were made): at a stop, and for periods past the steps followed, the first pass often cannot tell that a point has come back, and draws such a region as rings, whatever its true m; `?nocells` shows it. Whole regions, found in double precision, get their true kind.

*Measured* (790 × 800 px, pictures before and after): colour step across the old sector edges, 3 px apart, in the big turned regions: triangle at r = 0.4096, m = 3: 8.5 → 2.1 (elsewhere in the same regions 2.5); square at r = 0.65848, m = 3: 45 → 6.5 (elsewhere 7.3); hexagon at r = 0.88137, m = 2: 9.4 → 2.7. Kind 1 regions and rings: the same pixels to within 1 level of 255. `noisePass`: no slower within the timing's scatter (second pass alone 11–16 ms before, 11–13 ms after).

**Keyframes take edits at once (2026-12-23).** User: "when a color key is selected (or slider is there) when color or gradient is selected, update the key, so that it can be edited." With the radius on a keyframe, any change of gradient or of the background's, web's or table's color goes into that keyframe at the next commit (`kfKeep`), no press needed; the keyframe button there only removes it. On a keyframe the colors are that keyframe's exactly (not a mix a hair off it).

**Saved pictures and videos are framed on the disk (2026-12-23).** User: "make sure that the entire disk is centered and visible, with a .03 diameter margin, in the saved images and video, regardless of the window." Both are now a square about the disk, the whole disk mid-frame with .03 of its diameter of background all round (`FRAME`, `frameTo`), whatever the window's shape, the zoom or where the view was moved to. A picture saved while the view is zoomed or moved is drawn again whole for the save (at the web's first depth, 400, not the finer web the still view works up to) and the view put back. Before: the picture was the whole window as it stood; the video had no margin. Measured in four windows (wide, tall, phone at 3x, zoomed and moved): the four margins equal, .027 to .029 of the disk's width as drawn with its outline.

**Keyframes: drag and delete (2026-12-23).** User: "make keys draggable; delete key removes selected key." A keyframe's mark under the radius slider is dragged along it to change its radius (snapping to stops within 6 px, as the slider does; never onto another keyframe); the radius follows it, so the picture shows that keyframe's colors as it moves. The selected keyframe is the one the radius is on (a press on a mark goes to it; its mark is ringed in the accent color); Delete or Backspace removes it, when no field has the keys.

**Keyframe gradients always win (2026-12-23).** User: "animation gradient always overrides any gradient on the noise subpanel"; asked whether that was wanted or the trouble, the user chose: wanted, and at all times (also right after loading and after the texture's drop), adding "right now it doesn't update even when the radius changes, so far as I can tell" (not reproduced: in my test the texture follows the keyframes as the radius moves; what I did find is that a loaded state showed its own saved gradient until the radius first moved). Now: a loaded state shows its keyframes' colors at once; and with keyframes set, off a keyframe a gradient picked on the color panel or dropped on a subpanel does not hold (every commit puts the keyframes' gradient back). To change the gradient there: add a keyframe, then pick. The other keyframed colors (background, web, table) still stay as changed until the radius next moves.

**The tray shows the keyframe's gradient (2026-12-23).** User: "highlight selected gradient when keyframe selected." With keyframes set, the gradient tray's lit strip follows the radius (`trayShow`): on a keyframe, that keyframe's gradient; between two keyframes of different gradients the gradient in use is a mix, and no strip is lit.

**The video's title (2026-12-23).** User: "on the animation, begin and end with the title, fading in or out." Taken as the saved video (the live view has the title over it already; say if the live animation was meant). A video now opens on its first picture held a second with the title on it (top left, white, as the app's title), the title fading out over the next second as the radius sets off; at the end it fades in over the last second of movement and the last picture is held a second (`TITLE_HOLD`, `TITLE_FADE`, `titleTo`; the two held seconds are part of `recRadii`, so the length, size and time estimates count them).

**Coarser noise where the orbits are discrete (2026-12-23).** User, of the square at its 4.7.4.7 stop (r = 0.72454, state pasted 19:23): "the cone pt perl noise isn't yet right ... it is mathematically right, but not what I want: much coarser, but with recognizable variation in the pattern. When reaching these moments in the animation, perhaps increase the grain size substantially." In a region that comes back the same way round after m turns (m >= 2, both passes, in `shade`) and in a whole region that comes back unturned (the plain tiles of a stop, in `FRAG2`), the noise is read `CONE_GRAIN` = 3 times coarser. Tried at 6: a tile is then smaller than one feature of the noise and comes out nearly plain, the variation gone. Rings and regions that run off keep the grain as set. It switches at the stop itself, where the animation holds.

**Three lines of keys, basic and advanced (2026-12-23).** User: "make the colors (always solid) of the central polygons and the web both be key framable too. To do this, make a toggle between 'basic' slider (just start and stop) and the 'advanced' one; the advanced one can take keys for those three color (regions, web, center) make simple little icons to go to the left of each row of keys; this is all in its own subpalette." This replaces the one line of keyframes (each a gradient and colors together) and its diamond button. On the animation panel a kit switch (`kfSw`, `S.adv`): off is basic, the slider with its start and stop keys and nothing else; lit is advanced, and its subpanel under the well holds three rows: the regions' gradient (`S.kf.g`), the web's color (`S.kf.w`), the center polygon's color (`S.kf.c`). Each row: a little icon, then its line of keys along the radius with a mark where the radius is. The icon adds a key at this radius from what is showing now, or on a key removes it; a key's diamond (in its own color) is pressed to go to it and dragged to move it; Delete removes the key the radius is on, of the row last touched; on a key, a change of that row's color or gradient goes into the key at once. Each row is mixed on its own between its two keys about the radius; a row with no keys leaves its color alone. In basic the keys are kept (and saved) but nothing follows them. The background is no longer keyed (not among the three); an older state's keyframes are read into the three rows, their background colors dropped. My choices: keys kept but idle in basic; the mark of the radius on each row; an old state with keyframes opens in advanced.

**Double click clears a row (2026-12-23).** User: "double clicking on the row icons erases all the key frames; these are independent on the rows." A double click on a row's icon removes all of that row's keys and leaves the other two rows alone (the two single clicks it begins with add and remove a key, or the other way, and cancel).

**Seamless texture for the regions that reach infinity (2026-12-23).** User: "can you make a seamless perlin texture for the non-compact regions that meet infinity and seem to have discrete orbits? Make a doc about these seamless textures." The doc is `SEAMLESS-TEXTURES.md` (the cone and the cylinder, the math, what is approximate, what was checked). The outer regions with a finite word come back slid along an axis (their way back is a translation, trace over 3: pentagon at r = 0.5, a 25-letter word, L = 2.47), so modulo that they are cylinders: `stripOf` finds the axis and its ends for every copy, and `FRAG2` reads the noise on a cylinder (kind -2), round by the place along the axis, along by tanh(d/2) of the distance from it. Girth L/12, by eye: at the isometric girth the regions were speckle near the rim. These are whole regions like the others; `?nostrips` turns them off. Not handled: the last stop (a parabolic way back), and copies carried by matrices with entries over 3000 or under about 2.4 px, which keep the older picture with its seams. First tried and found wrong for these: taking the way back as a turn about a point inside the table (`turnCentre`, still used if a region's way back is such a turn; none met in tests).

**A color chosen goes into the selected key; the gradient strip (2026-12-23).** User: "same thing on all keys as for the gradient fill: when color updated, so is selected key. Also when a gradient is selected from palette, show the gradient in the color panel, and allow selection from it, by clicking"; then "dragging or releasing". (1) With the radius on a key of the web's row or the center's, and that row the one last touched (its key pressed, or its icon), a color chosen on the picker or from the strip is that key's at once (`colorToKey`), and shows on the web or the center as it is chosen. Off a key, or with the gradient row last touched, a color chosen only sets the current color, as before. (2) The gradient in use is shown on the color panel as a strip under the picker (`#gradpick`, `gradStrip`; between two gradient keys it is their mix); a press on it, a drag along it or letting go on it takes the color at that place as the current color.

**A chosen color is held for the next key (2026-12-23).** User: "allow some persistence in color selection so can move from key in noise, get color from grad, then click on key in poly putting in color." A color chosen (strip or picker) that went into no key (no web or center key selected, as when a gradient key is) is held for 30 s (`held`, `HOLD_MS`): a press on a key of the web's row or the center's within that time puts it in that key, and holds it as long again for the next; a key added with those rows' icons takes it too. A color that did go into a selected key is not held, so pressing on to another key does not paint it. No mark shows that a color is held (not asked for).

**Keys by double click; trashcan on the row icon (2026-12-23).** User: "double clicking on a point on key timeline puts key there with selected color or palette as appropriate. double clicking on a key deletes it. hover over icon on left brings trashcan icon, erases all on that row." A double click on a row's line puts a key there (snapping to stops) and takes the radius to it: the gradient now picked for the gradient row, the current color (the picker's) for the web's and the center's. A double click on a key removes it (caught as two presses on the same key within 0.4 s, since the browser's own double click does not arrive: the mark is drawn again between the presses). A row's icon, under the pointer, shows a trashcan when the row has keys, and a press empties that row only. This replaces the icon's earlier uses (a press added or removed a key at the radius; a double click emptied the row). A single press on a key still goes to it, and a drag still moves it.

**Selection first; the color panel in two parts (2026-12-23).** User: "clicking on a gradient selects it - so should update the preview. Make toggle on color palette (might expand) solid color (with subpanel with hsb selector as now), or gradient preloads; for that subpanel, when selection is made, show the preview at top, from which colors can be chosen -- mouse down position. Work it in this order: select key frame, then select color. Or if color/gradient is selected, when key created that becomes the key. Do not, then, paint a key with the selected color/gradient when it is clicked (otherwise how to select it)." (1) The gradient selected (`S.pg`: the tray's lit strip, and the preview) is now its own thing, apart from the gradient the keys have the texture in. A press in the tray always selects and shows in the preview; it goes into the gradient key the radius is on, if any; with no gradient keys in play it is the texture's at once, as before; between keys it is only selected. Arriving on a gradient key (not while playing) selects that key's gradient. (2) The color panel has a choice of two (`cgsUI.choices`, `S.cm`): solid color, with the picker; gradients, with the preview at the top and the tray under it. A press on the preview takes the color at that place (a drag goes on taking it). (3) Order of work: select a key (press it: it is never painted by that), then choose, and the choice goes into it; or choose first, and a key made then (double click on a row's line) takes the selected gradient or the current color. The color held 30 s for the next key pressed, of earlier that day, is removed.

**A key placed by a press, under a ghost; the gradient bar upright (2026-12-23).** User: "adding a key frame is not a green plus button (and needs to work) The hover is a key symbol trying to get placed. Make the gradient preview a vertical gradient bar. All the colors straddle the bar." (1) Over a row's line, off its keys, a faint dashed key follows the pointer in the colors it would have (the selected gradient; the current color), snapping to stops as it will; one press puts it there and takes the radius to it. The copy cursor (the green plus) is gone, and so is the double click that used to add (the user found it not working; a single press does not depend on it). A press on a key, or letting go of one dragged, is not also a press on the line under it (`kfBusy`). A double press on a key still removes it. (2) The selected gradient's preview is an upright bar, its first color at the top, standing between the tray's two columns of gradients (the kit's tray with a wider gap between its columns, in this app only); a press on it takes the color at that height.

**Autocolor on the GPU (2026-12-23).** User: "for small regions and solid color option is there a way to go to gpu to fill in those in (as w noise)"; then "remove slider. the colors should come from the selected or keyed gradient ... try the tiny region business. Make the tracking consistent. Add the description of how this is done to the technical doc about it." Autocolor is now the texture's two passes with the noise off (`uFlat`; `FILL()`, `fillGrad()`): every region filled, whole regions and the per-pixel pass giving an orbit the same key from its word, the color the gradient in use at that key. Its options are gone: the slider for the smallest region colored, the stay-within-a-gradient switch (it always does now) and its color drop (the gradient is the one in use: the keys', else the selected). The older fill (polygons, 12 px and up, its own hash) runs only without the GPU. Written up in `SEAMLESS-TEXTURES.md`, "Solid color by orbit". Checked: under 0.05% of pixels unfilled on three tables; one region's color the same at r = 0.50, 0.51, 0.52.

**The band round the perimeter (2026-12-23).** User, of the square near r = 0.2736: "a weird effect with a yellow circular band around the entire perimeter; geometrically this doesn't make sense"; caught at r = 0.27353 while the animation runs (found by stepping 200 radii in play mode and keeping the frame with the yellowest rim). What it was: a region that turns about its middle is really only the disk about that middle that clears every wall its orbit meets; a point further out is cut off after enough steps. Near that radius the scalloped regions at the rim turn very slightly, so the cuts come after more steps than are followed (150 while moving, 400 still), and at that depth the whole of each scallop, out to the circle at infinity, still shared its steps with the middle. The per-pixel pass drew it all as the region's rings; far from the middle the ring coordinate (a Poincaré radius) runs up against 1, so every such pixel read the noise at the same place and came out one color, in every scallop alike: a band. Now (`tex`): the middle is taken once round its period and its nearest wall noted, and a ring pixel further from the middle than that is not of the region: it gets the one key of everything unfollowed and is drawn dark. After: the rim shows the separate round regions, dark web between. First guess, wrong: the whole-region path for regions turning about a point in the table (`turnCentre`); taken out anyway (it was unverified, and near r = 0.2739 it did catch slivers with words 200 to 400 long); strips are also limited to words of 64 or fewer.

**The fill row takes gradient or solid keys (2026-12-23).** User: "when gradient is selected, and a key created on the fill timeline, make the key a gradient, with style as described above." With gradients showing on the color panel, a key made on the fill (regions) row is the selected gradient; with solid color showing, it is the current color, kept as a gradient of that one color (`solidStops`, `fillKey`), so the two kinds mix along the radius. The ghost key shows which it will be. With a fill key selected, the solid picker makes that key solid; a color taken from the gradient bar does not change a fill key.

**Clear all also switches the fills off (2026-12-23).** User, of a state with only autocolor on: "how do i clear the colors in this ... trashcan should do the trick." The color panel's trashcan now also switches autocolor and the texture off, leaving the bare web (it already cleared the clicked regions, the table, background and web colors and the keys).

**Spikes, blotched disks and red ticks (2026-12-23).** User, of the square at r = 0.48727 (state pasted 20:47): "weird errors here". Two things, both in the whole-region path. (1) A region that turns and never comes back the same way was filled over its whole polygon as cut by the steps followed; in truth it is only the disk about its middle that clears its walls (the same point as the band round the perimeter, which was the per-pixel pass's). The polygons' corners and, here, long spikes between the disks were painted as rings, and one orbit's spike lay over another's disk. Now `texOf` draws each copy of such a region as that disk (a 32-gon; the walls are the polygon's sides, the middle's distance to the nearest gives the radius), and the rest is the first pass's. (2) A region drawn later rubs out a 2 px line along its walls, which can take edge pixels from one drawn before; the first pass, run earlier, had skipped those pixels as covered, so they had no orbit at all and came out in the gradient's first color (red ticks on disks' rims; the small black specks seen before were the same). The first pass is now run again each time more whole regions are found (`geomKey` carries `TX.ver`). After: the picture with whole regions and the one without differ in 1.4% of pixels, none of them the errors; no spikes, ticks or blotches.

**Speed on an arc key; play turns round on a double click (2026-12-23).** User: "replace the speed slider with a new ui standard interactive button much like the polygon selector button. same style; It is 220 degrees of arc for a track, round slider along it. put to right of play. Remove direction button. double clicking on play reverses play icon and direction; icon and direction always match." The speed is the kit's new arc key (`cgsUI.arcKey`, ui-core rule 34), right of play, the gauge glyph inside it; the speed slider and the reverse button are gone. The play icon points the way the radius will go (right: growing; left: shrinking), also after the animation turns itself round at an end key. A double click on play (two presses within 0.35 s, counted by the app) turns the direction round and leaves playing or stopped as it was.

**The file palette; all of the state saved (2026-12-23).** User: "make a save ui save palette (see the dimer app) all of the state is saved." The file panel is now the Dimer app's file palette (ui-core rule 9): save, load, undo, redo, then record, high res and full screen, 64 px, three to a row, the saved setups under them. Load reads a saved picture back as its setup (`cgsUI.stateFromPng`); undo and redo step the history that every commit already kept. The state now holds everything: added were the direction of play (`dir`) and the view where it is zoomed or moved (`vw`); a whole state with no view opens on the whole disk. Checked: the state written into a PNG and read back, by the kit's functions and through the load button's file input, is the same state to the letter (35 fields); the view and direction also survive a reload. The one thing not saved is the point under the mouse (`pt`), which the user had asked never to be kept (2026-12-18).

**The whole disk in every frame of a video (2026-12-23).** User: "make sure the entire disk is visible in saved video. that looks like it might still be a problem." Recorded real videos in five windows (plain; zoomed and moved first; high res; a wheel and a resize sent during the recording; phone size at 3x) and measured the disk in the first, middle and last frame of each. Four were right in every frame (the four margins equal, .027 to .029 of the disk's width). The one that was not: a scroll or pinch over the view while the video was being made zoomed the view, and every frame after it showed the zoomed disk, cut off. Now nothing zooms while a video is made (`zoomAt`), and each frame sets the view to the whole disk before it is drawn; the same test then gives all three frames right, and the view is put back afterwards as before.

**Polygons at a stop; the zoomed view; hover (2026-12-23, late).** User, of the heptagon at its 7.5.7.5 stop (r = 1.23499), zoomed in at the rim: "why in this one are textures of outer polygons circular -- looks like discrete orbits"; "same radius; these regions are messed up". (1) A region's turn was measured from a point seen near its middle through a product rescaled as it went; after 98 steps it missed a fifth of a turn, and read no turn as a slight one, so the outer pentagons were taken for regions that never come back and drawn as disks with dark corners. The angle is now taken from the trace of the way back (1 + 2 cos), and an order up to 60 is accepted at a stop (off a stop only up to 12, tightly: with 60 allowed one orbit in 150 was read as coming back by chance). (2) At an exact stop the per-pixel pass does not clip rings to the disk (`uAtStop`): there every region is a polygon. (3) Whole regions are now looked for in what the view shows and sized as on screen (`autoStep`: the grids and the mask of what was tried are laid over the window), so zoomed in, the regions on screen are found. What stays rough: the last strip at the rim (1 - |z|^2 under about 1e-4), where the words run to hundreds or thousands of steps and even double precision cannot carry the half-turns; those are the per-pixel pass's, with its one color for what it cannot follow. (4) The orbit shown under the mouse is see-through (alpha 0.45) so the texture shows (user: "make it a translucent overlay so underlying texture might be visible").

**Keys only while it plays; the selection otherwise (2026-12-23, late).** User: "when solid fill by gradient option is selected, fill with current gradient selection. Only use keyframes during animation; always with selection override when not playing. No 'drop' button necessary; same for noise"; and "remove opacity slider from line subpanel; always full opaque." This reverses "keyframe gradients always win" of earlier the same day. The fills (texture and autocolor alike) are colored from the gradient selected on the color panel, except while the animation runs or a video is made with gradient keys set: then from the keys (`gradInUse`). The web's and the center's keys likewise move their colors only while it plays; with it stopped, a key the radius lands on shows its own value (so it can be seen and edited) and nothing else changes. A gradient key is changed only by a pick made on it. Gone: the texture's color drop (the web's stays), the web's opacity slider and its state field `wo` (the web is always opaque).

**Turns of an orbit get related colors, not one; clicked orbits take the gradient's (2026-12-23, late).** User, of the heptagon at its first stop (r = 0.54527), two pictures, a ring of heptagons clicked in several greens and the same ring under autocolor all one orange: "There is a ring that's diff colors in the first but all the same in the second. If they are colored by orbits, they should be diff. The closely related colors are nice." The key was made of the steps between vertices alone, on purpose, so the seven period-3 orbits of the ring (614, 624, 024, 025, 613, 035, 513: turns of one another about the table) had one key. Now each is moved within a window 0.12 of the gradient wide about the family's place (`SPREAD`; evenly by the sum of the word's vertices mod k, then by a second sum with the vertices in it), in the shader (`ws`, `gs`) and in `orbitHash` alike; written up in `SEAMLESS-TEXTURES.md`. The texture uses the same key, so such orbits now also have their own noise pictures. My choices: moving along the gradient (not shifting the hue), the width 0.12 (first tried 0.06 at random: not visible on SunsetColors, and two orbits fell together). User, the same minutes: "when clicking to add colors of solid fill by orbit, should be from selected gradient": with the color panel on gradient (`S.cm === 'grad'`), a clicked orbit takes the selected gradient's color at a place picked at random (`addRegion`), and the picker's next color is left alone; on solid, as before. My choice: at random (not the orbit's own key's place).
