---
'@radandevist/radan-ui': patch
---

Fix five defects of `AddPanel`. The second click of a double click on another row than the first no longer chooses (the list moves when the first choice makes the chips line appear, so it landed on a neighbour nobody pointed at); the same row, the keyboard and two quick separate choices are unchanged. The reason of a refusal wraps and is read whole instead of being cut. A refused row keeps its second line (the e-mail or detail) and the reason comes under it. A chip takes at most a third of the line and keeps a readable minimum, so one very long name no longer crushes the others; what does not fit is in « +N ». Two chosen people with the same name are told apart: their chips also show the detail (the e-mail), cut by the same rule, and the accessible name of a chip always holds the detail.
