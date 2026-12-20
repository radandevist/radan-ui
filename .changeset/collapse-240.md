---
'@radandevist/radan-ui': minor
---

Breaking look: `Collapse` is faster and no longer blocks clicks. Every open and every close now takes about 240 ms in
all (it was 540 ms to open and 560 ms to close on `y`, and nearly as much on `x`), on both axes, web and native. A close
no longer waits 120 to 140 ms before the room starts to shrink, and the content now ends within the same 240 ms (slide,
shrink and blur are kept, a little shorter). The room uses the library's `--ease-enter` curve instead of its own.
`Disclosure` and everything built on `Collapse` follow; `onClosed` still fires once, at the end of the close, and
reduced motion is still almost instant.

Also fixed: an open `Collapse` covered the edge of the control just before it (on `y`, the bottom 6 px of a button placed
6 px above; on `x`, the right 3 px) and took its clicks. To do so, the open content now sets `pointer-events: auto`: a
`pointer-events-none` on a parent no longer locks it, use `inert` or disable the controls.

If your app waits for the old timings (420, 560 or 140 ms) or styles the inner box of `Collapse` from outside, check
those places.
