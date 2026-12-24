# Seamless textures on the regions of hyperbolic outer billiards

Written 2026-12-23, at the user's request ("Make a doc about these seamless textures"). It describes the code as it stands
in `index.html` on that date. Names in `code` are functions or constants there.

## The problem

The outer billiards map T on a regular k-gon cuts the hyperbolic plane into regions (the cells of the web). On each
region T is a half-turn about one vertex of the table, so a region is carried rigidly from copy to copy along its orbit.
A region with a finite word w (the vertices turned about until it is back in itself, n of them) comes back by an isometry

    M = H_{w_n} ... H_{w_2} H_{w_1},     H_i the half-turn about vertex i.

The texture is Perlin noise, and the rule (user, 2026-12-23) is: every point of an orbit reads the noise at one and the
same place, and points of different orbits read it at different places. So the picture on a region R must be invariant
under M, which maps R to itself. A picture on R invariant under M is a picture on the quotient R / <M>.

The first version chose a fundamental domain of <M> in R and showed its picture in every translate. That is invariant, but
the noise does not match across the domain's edges: seams. A seamless texture needs noise that lives on the quotient
itself. The quotient is a surface with a flat or hyperbolic metric, and the trick in every case is the same: put the
quotient into Euclidean space of dimension 3 as a surface, without tearing, and read ordinary noise of space on it.
Noise of space is smooth, so its restriction to a surface is smooth along the surface, and there is no seam because
there is no cut.

M is an orientation-preserving isometry of the hyperbolic plane, so it is one of three kinds, told apart by its trace as
a Lorentz matrix on (x, y, z), x² + y² - z² = -1:

| M | trace | R / <M> | surface used | in the code |
|---|---|---|---|---|
| the identity | 3 | R itself | the plane | kind 1 |
| a turn by 2πa/m about a point | 1 + 2 cos(2πa/m) | a cone of angle 2π/m | a circular cone | kind m, 2 ≤ m ≤ 255 |
| a turn by an irrational angle | 1 + 2 cos θ | (closure of orbits: circles) | a ray | kind -1, "rings" |
| a slide of length L along an axis | 1 + 2 cosh L | a cylinder of girth L | a circular cylinder | kind -2, "strip" |

(The fourth kind of isometry, a parabolic one, trace 3 but not the identity, happens only at the last stop of the
radius, where the table tiles with apeirogons. It is not handled: those regions keep the older picture.)

## 1. The turn: a cone

Take coordinates c in the Poincaré disk with the fixed point of M at the middle, and treat them as flat (see "What is
approximate"). Write c = r (cos θ, sin θ), with θ measured from a fixed ray e1. The quotient by a turn of 2π/m is a flat
cone with cone angle 2π/m. That cone is isometric to a right circular cone in space whose half-angle α has

    sin α = 1/m,

because a circle of radius r about the apex must have length 2πr/m, and on the cone it has length 2π r sin α. The
embedding, placed so that the cone touches the region's own plane along the ray e1 (e2 the other direction in the
plane, e3 out of it), is

    P(r, θ) = r (sin²α cos mθ + cos²α) e1  +  r sin α sin mθ e2  +  r sin α cos α (1 - cos mθ) e3.

- P is unchanged by θ → θ + 2π/m: the picture has the m-fold symmetry.
- P is continuous everywhere: no seams.
- |dP| = |dc| away from the apex: the noise has the same grain as plain noise, not stretched.
- m = 1 gives P = c: the plain noise, exactly as before.
- m → ∞ gives P = r e1: the noise along one ray, a function of r alone. Those are the rings drawn for an irrational
  turn, where the orbit of a point is dense in a circle and the only invariant functions are functions of r. So one
  formula covers the identity, the rational turn and the irrational turn, and the rings are its limit.
- At the apex the surface has a corner: the picture is continuous at a region's middle but has a crease there.

This placement, rather than a cone standing upright on its axis, is what makes the two limits agree with what was drawn
before (kind 1 and rings unchanged to within one color level).

**Time and the orbit's own offset.** The texture moves in time, and each orbit has its own offset so that orbits do not
share a picture. Both go in a fourth coordinate: the noise is read at (P, offset + time) in four dimensions (`fbm4`).
Moving a cone rigidly through noise of space always has a part along the surface, so the picture would slide; a fourth
coordinate changes it in place. The four-dimensional noise is built so that its slice at 0 is the old three-dimensional
noise identically.

**Coarser at the stops.** Where M has finite order (kinds 1 and m, which happen at the stops of the radius) the noise is
read `CONE_GRAIN` = 3 times coarser, the user's choice by eye (2026-12-23): on a narrow cone the fine noise read as
texture rather than as a pattern.

## 2. The slide: a cylinder

The outer regions reach the circle at infinity. In the app's range of radii the ones that have a finite word come back
not turned but slid: M is a translation by a length L along an axis, a geodesic with both ends at infinity, and the
region is a neighbourhood of that axis reaching the circle at both ends. (For the pentagon at r = 0.5 the outer region's
word has 25 letters and L = 2.47; for the square at r = 0.474, 8 letters and L = 2.49.) The quotient R / <M> is a
hyperbolic cylinder.

Coordinates that M respects (Fermi coordinates about the axis): for a point p on the hyperboloid,

    sinh d = <p, N>                    d: signed distance from the axis
    s = ½ log( <p, v-> / <p, v+> )     s: place along the axis

where < , > is the Lorentz form, N is the unit normal of the axis's plane (the eigenvector of M with eigenvalue 1), and
v+, v- are null vectors at the axis's two ends (eigenvalues e^L and e^-L). M leaves d alone and adds L to s. So the
quotient is the cylinder with angle φ = 2π s / L round it and d along it, and the noise is read at

    P = ( ρ cos φ,  ρ sin φ,  tanh(d/2) ),      ρ = L / (24π).

- P is unchanged by s → s + L, and continuous: invariant and seamless.
- It is deliberately **not** an isometric picture of the hyperbolic cylinder. The true cylinder widens without bound
  (the circle at distance d from the axis has length L cosh d), and noise isometric to it becomes infinitely fine on
  screen toward the circle at infinity. Instead the cylinder has one girth all the way, and its length is tanh(d/2),
  which is the Poincaré disk's own radial coordinate seen from the axis. So the grain stays coarse on screen out to
  the rim, as the disk's picture of everything else does.
- The girth is L/12 in the noise's units: about two features of the noise to each slide's length. The exact isometric
  girth would be L; at that, a region near the rim was speckle on screen. The number 12 is chosen by eye.
- Time and the orbit's offset are the fourth coordinate, as for the cone.

Each copy of the region along its orbit gets N, v+, v- carried to it by the half-turns so far (`stripOf`), so the same
point of the orbit reads the same P in every copy.

## How it is computed

Whole regions (the texture's second pass, `FRAG2`): the regions at least 4 px wide are found on the CPU in double
precision (`autoStep`), and for each orbit `texOf` (turns) or `stripOf` (slides) works out M, its kind, and for every
copy the data the shader needs. A picture of copy numbers (`idCv`) tells each pixel which copy it is in; the shader
reads that copy's record and computes P from the pixel:

- cone: from the pixel's offset from the copy's middle, by the Möbius map that takes the middle to 0 (small numbers,
  no cancellation), then a turn `phi` onto the orbit's one reference copy;
- cylinder: from the pixel's point p on the hyperboloid and the copy's N, v+, v-.

Pixels in no whole region (the fine web, copies under about 2.4 px, regions with no finite word) use the older
per-pixel pass (`tex`). It also reads the cone for a turned region when it can tell the order m (the point's own period
over the region's). It has no cylinder: small or far copies of a strip, and strips whose carrying matrices are too large
for single precision (entries over 3000), keep the older picture, which has seams.

## Solid color by orbit (autocolor), on the same pass

Added 2026-12-23 (user: "for small regions and solid color option is there a way to go to gpu to fill in those in (as w
noise)"; "the colors should come from the selected or keyed gradient ... Make the tracking consistent").

Autocolor gives every region one flat color, the same for all the regions of an orbit. It used to be a separate thing:
the CPU found the regions at least so many pixels wide, colored them by a hash of its own, and filled them as polygons;
smaller regions were left blank. It is now the texture's own two passes with the noise switched off (`uFlat`), so every
pixel that the texture would fill is filled, however small its region.

**The color of an orbit.** An orbit is known by its word w = w_1 ... w_n, the vertices its region is turned about until
it is back. From the word, the steps d_i = w_{i+1} - w_i (mod k), read round the word as a cycle, and

    key(w) = mix( Σ_i mix(100 d_i + 10 d_{i+1} + d_{i+2} + 1)  xor  n · 2654435769 )      (32-bit, mix a fixed scrambler)

The sum runs over the whole cycle, so the key does not depend on where in the orbit one starts; and it uses only the
steps between vertices, so orbits that are turns of one another about the table's middle get the same key: the family's.
The orbit's color is the gradient in use read at the place (key mod 2^16) / 2^16, a number from 0 to 1 along the gradient.

**Turns of one orbit are told apart, a little** (user 2026-12-23, late, of a ring of regions all one color: "If they are
colored by orbits, they should be diff. The closely related colors are nice."). The place is moved within a window
SPREAD = 0.12 of the gradient wide, centred on the family's place (turned back at the gradient's ends):

    place = family's place + SPREAD · ( (a + f) / k  −  1/2 ),   a = (Σ_i w_i) mod k,   f = (mix(g) mod 256) / 256,
    g = Σ_i mix(1000 w_{i+3} + 100 d_i + 10 d_{i+1} + d_{i+2} + 7919)

Turning the orbit by j vertices adds n j to Σ w_i, so when n and k share no factor the k turns take the k evenly spaced
places of the window; g, which has the vertices themselves in it, separates what a leaves together. Both are sums over the
whole cycle (no dependence on the start), and an orbit that a turn carries to itself has the same a and g as its turn,
as it must. Only the low 16 bits (the place) change; the high bits (strength, width of hues) stay the family's. Checked
on the heptagon at its first stop (r = 0.54527): the seven period-3 orbits of the ring of heptagons, before all one key,
get seven places 0.47 to 0.58; whole regions and the per-pixel pass differ in 0.015% of pixels. The
gradient in use is the one the gradient keys give at this radius, or with no keys the one selected.

**Two ways to the same key.** A whole region (4 px and up) has its word found on the CPU in double precision, and the
key computed there (`orbitHash`). A pixel in no whole region follows its own orbit in the shader, reads the word as it
goes, finds the period (the first time the last 40 vertices recur, checked again at the next round), and forms the same
sum (`tex`). Since both compute the same function of the same word, a small copy of an orbit left to the shader has the
color of the large copies. That is the whole of the "tracking": nothing is carried from one radius to the next. As the
radius moves, a region keeps its word until the web changes there, so it keeps its key and its color; checked on the
pentagon, radius 0.50, 0.51, 0.52: the same region, the same color to the last bit.

**Where the shader cannot read a word** (the orbit runs off to infinity, or is too long to follow at this depth, or loses
single precision on the way) the pixel gets one fixed key, so all such dust has one color of the gradient, not a color
per orbit. This is the price of filling the tiny regions on the GPU.

**What is filled.** On three tables (pentagon r = 0.5, square r = 0.19, heptagon r = 0.4) under 0.05% of the disk's
pixels outside the table were left unfilled. Small regions are darkened as they are under the noise (by the region's
inradius), so the fine web reads as darker.

## What is approximate, and what is left

- **Flat for hyperbolic.** The cone is the quotient of a flat disk; the region is hyperbolic. Poincaré coordinates about
  the middle are conformal, so angles and the m-fold symmetry are exact, but the grain shrinks slightly toward the edge
  of a large region. The cylinder is, on purpose, not isometric (above).
- **The apex crease** of the cone (above).
- **Turns of order over 255** are drawn as rings; |P - r e1| ≤ 2r/m, which no eye could tell.
- **Parabolic M** (the last stop) is not handled.
- **Small copies at a stop**, in the per-pixel pass, often cannot tell they have come back and are drawn as rings
  whatever their order. Whole regions are right.
- **The grain of the cylinder** (12) and of the cone at stops (3) are choices by eye, not derived.

## Checks made

- Cone (the agent's measurements, 2026-12-23): the color step across the old sector edges fell to the level found
  elsewhere in the same region (square at r = 0.658: 45 to 6.5; triangle at r = 0.410: 8.5 to 2.1). In double precision,
  |dP|/|dc| is within 5e-4 of 1, and P is invariant under the turn to 1e-14. Kind 1 regions and rings unchanged to within
  one level.
- Cylinder: looked at on the pentagon at r = 0.5 and 0.93 and the square at r = 0.474, against the older picture: the
  wedge seams in the outer regions are gone, and all copies of the region match where they are whole regions (25 of 25,
  24 of 35, 8 of 8). No numerical measure of seamlessness was made for the cylinder.
