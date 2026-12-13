(* loads the notebook's Input cells into the kernel by interpreting their boxes as StandardForm,
   so \[LeftBracketingBar]a,c\[RightBracketingBar] and \[SmallCircle] keep their meaning (NotebookImport mangles them) *)
loadNotebookInputs[file_] := Module[{nb = Get[file], boxes},
  boxes = Cases[nb, Cell[BoxData[b_], "Input", ___] :> b, Infinity];
  Quiet[ToExpression[#, StandardForm] & /@ boxes]; Length[boxes]];
