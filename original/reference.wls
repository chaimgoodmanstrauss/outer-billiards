(* runs the 2013 notebook's own code and writes orbits and web segments for a few regular polygons to reference.json *)
(* note: the notebook uses the global symbols a, b, c, i, ii, seg, ... in its rules, so this script must not give them values *)
SetDirectory[DirectoryName[$InputFileName]]; Get["load-setup.wl"]; loadNotebookInputs["outerBilliardsSetup.nb"];
reg[k_, r_] := Table[Tanh[r] {Cos[2 Pi i/k], Sin[2 Pi i/k]}, {i, 0, k - 1}] // N;
orbitOf[p0_, n_] := Module[{p = p0, out = {}, i = 0},
  While[i++ < n && p =!= Null && Head[p] === List, AppendTo[out, p]; p = MapPoint[1][p]]; out];
cases = {{5, 1.0, {0.1, -0.85}, 3}, {4, 0.6, {0.05, -0.7}, 4}, {7, 0.8, {0.3, 0.75}, 3}, {3, 0.9, {-0.2, -0.8}, 4}, {5, 0.5, {0.2, -0.6}, 8}, {6, 0.4, {0.1, 0.5}, 10}};
res = Table[
  Module[{kk = cs[[1]], rr = cs[[2]]},
    SetUpOuterBilliards[reg[kk, rr]];
    makeAlternateSegmentList[cs[[4]]][1];
    <|"k" -> kk, "r" -> rr, "pt" -> cs[[3]], "depth" -> cs[[4]],
      "orbit" -> orbitOf[cs[[3]], 60],
      "backwardCones" -> backwardConeSegments, "forwardCones" -> forwardConeSegments,
      "web" -> Select[segmentListA, MatrixQ[#, NumericQ] &], "webFailed" -> Count[segmentListA, sg_ /; !MatrixQ[sg, NumericQ]]|>], {cs, cases}];
clean[x_] := x /. z_Complex :> Re[z]; res = Map[If[ListQ[#], clean[#], #] &, res, {2}]; Export["reference.json", res, "JSON"];
Print[{#["k"], Length[#["orbit"]], Length[#["web"]]} & /@ res];
