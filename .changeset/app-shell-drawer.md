---
'@radandevist/radan-ui': minor
---

Add `AppShell.Drawer` (web): the phone menu, a drawer on the left below 768 px that holds the same `AppShell.Rail` and `AppShell.Panel` as the frame, with lines of 44 px. It follows the finger; a tap outside, Escape, the system Back or a swipe left closes it; the menu button or a swipe from the left edge opens it (`edgeSwipe={false}` turns the swipe off on a detail page). `Sheet.Content` takes `side="left"` and `backdropClassName` (web). The drawer rule is in `docs/rules/app-shell.md`.
