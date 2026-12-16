---
'@radandevist/radan-ui': patch
---

Native Collapse: a closed `x` room has no height either. Its content was measured at the 0 px width, wrapped a word per line, and the invisible room pushed everything after it off the screen.
