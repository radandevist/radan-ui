---
'@radandevist/radan-ui': minor
---

Add `@radandevist/radan-ui/collapse`, the shared appear / disappear animation, extracted from ShopKartOS with the same timings, curve and DOM.

`<Collapse open axis="x" | "y" from="left" | "right" onClosed>` animates a `0fr` to `1fr` grid track: opening, the room opens then the content fades in, slides back and unblurs; closing, the content goes first. Closed, it stays mounted but is `inert` and `aria-hidden`. `prefers-reduced-motion` removes the slide and the blur and makes every transition 1 ms (`onClosed` still fires). Give back a different gap with `className="[--collapse-gap:4px]"`.

```tsx
import { Collapse } from '@radandevist/radan-ui/collapse';

<Collapse open={hasFilter} axis="y">
	<FilterCard />
</Collapse>;
```

Web only for now. No new dependency.
