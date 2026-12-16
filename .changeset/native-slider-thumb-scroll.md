---
'@radandevist/radan-ui': patch
---

Native Slider: a vertical first move from the thumb changes and commits nothing. A thumb drag keeps the native scroll view blocked, so it keeps following the finger when it drifts vertically. A vertical swipe that starts within 22 pt of the thumb does not scroll the page.
