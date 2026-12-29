---
'@radandevist/radan-ui': patch
---

Fix: a data table with grid navigation no longer leaves a timer running when it leaves the screen while the focus is leaving it.

Fix: on native, a `Disclosure.Group` with several fragments of rows (for example two `.map()` lists with the same ids) keeps each row apart, so a removed row disappears instead of staying on screen.
