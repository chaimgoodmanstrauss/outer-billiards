(* writes every Input cell of the two notebooks as InputForm text, interpreting the boxes as StandardForm *)
SetDirectory[DirectoryName[$InputFileName]];
Do[
  boxes = Cases[Get[f], Cell[BoxData[b_], "Input", ___] :> b, Infinity];
  Export[StringReplace[f, ".nb" -> "-code.txt"],
    StringRiffle[ToString[ToExpression[#, StandardForm, HoldComplete], InputForm, CharacterEncoding -> "ASCII"] & /@ boxes, "\n\n"], "Text"],
  {f, {"outerBilliardsSetup.nb", "outerBilliardsManipulate.nb"}}]
