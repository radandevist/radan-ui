---
'@radandevist/radan-ui': patch
---

Native Sheet inside a `PageStack`: its Modal (a window over every screen) hides while its screen is not the current one (at once, on the push's first frame, with no exit animation), and comes back still open when a back returns to that screen, its contents remounted (uncontrolled field text and its inner scroll start fresh).
