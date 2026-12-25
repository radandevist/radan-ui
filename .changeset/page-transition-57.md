---
'@radandevist/radan-ui': patch
---

Page transitions: a popstate that keeps the URL, or a real swipe after a back that did nothing, no longer leaks into the next navigation; `markAppTraversal` and `markBackToParent` return a token that `clearMarks` and `clearBackToParent` now act on (called with no token they still do nothing).
