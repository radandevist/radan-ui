---
'@radandevist/radan-ui': minor
---

Breaking look: `Collapse` is faster and no longer blocks clicks. Every open and every close now takes about 240 ms in
all (it was 540 ms to open and 560 ms to close on `y`, and nearly as much on `x`), on both axes, web and native. A close
no longer waits 120 to 140 ms before the room starts to shrink, and the content now ends within the same 240 ms (slide,
shrink and blur are kept, a little shorter). The room uses the library's `--ease-enter` curve instead of its own.
`Disclosure` and everything built on `Collapse` follow; `onClosed` still fires once, at the end of the close, and
reduced motion is still almost instant. Also fixed: an open `Collapse` could cover the bottom edge of the control just
before it (the last 6 px of a button 6 px above it on `y`, 3 px on `x`) and take its clicks; it no longer does. If your
app copies the old timings (420, 560 or 140 ms) or styles the clip with `[&>div]`, check them.
