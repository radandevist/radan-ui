# One appear/disappear animation (HARD)

Everything that appears or disappears goes through the library's `Collapse` — never a hand-rolled transition; a single
element changing shape morphs, and both respect reduced motion.

- **Appear/disappear = `<Collapse open axis="x|y">`.** A button in a toolbar uses `axis="x"`, a block in a page
  `axis="y"`: two steps on a `0fr ↔ 1fr` grid track, `inert` + `aria-hidden` while closed. No bespoke
  `width`/`height`/`rotate`/`opacity` transition anywhere else.
- **One element changing shape = a morph**, not a cross-fade into a copy: the parts both states share stay mounted and
  glide to their new place and size; what belongs to one state appears or fades under them; the element's height follows
  its content so the elements below slide instead of jumping.
- **On the web, morphs use Motion** (on native, Animated), one pinned version: `LazyMotion` in strict mode (the `m`
  component only, never `motion.*`) and `MotionConfig reducedMotion="user"`. Its features load in their own chunk after
  the first paint; until they arrive, a change applies at once, without animation.
- **Morph timings and curves equal the CSS tokens** (`ease-enter`, `ease-exit`, the durations): define them once in the
  app's one morph module and guard it with a test that compares them to the CSS, so the two never drift.
- **In an accordion swap, the opening element waits for the other's fade-out.** A shared part whose content changes size
  switches only when it is in place (the glide has settled), never mid-glide.
- **One animated-height path** for drawers and sheets, shared; no second one.
- **Sequence**: closing, what leaves fades out first and fast, then the shape glides; opening, the shape glides at
  once, then what arrives fades in — a moving part never crosses text that is on screen. `Collapse` is the
  exception: at 240 ms in all, its content fades (120ms) while its room already closes.
- **Two curves, defined once** (`ease-enter`, `ease-exit`) and a small duration scale (colour ≈ 120ms, layout ≈
  240ms); reuse them, never invent a curve or duration of your own.
- **Entrances play once on mount** (`rise`, `pop`, `fade`), cascaded with `--i` (~45ms apart); never on re-render.
- **A route change is a page transition**, not an element appearing: use the view-transition path where supported,
  and never with reduced motion. How a surface moves (iPhone, Material, none) is read from `html[data-motion]`, which
  `@radandevist/radan-ui/page-transition` owns; nothing else writes it.
- **`prefers-reduced-motion` is respected inside the primitives** — entrances become plain fades, morphs don't move.
  Callers don't re-implement it.
- Reuse the existing motion utilities before writing a new keyframe or transition.

Related: [mobile-native.md](./mobile-native.md), [visual-consistency.md](./visual-consistency.md).

Exception: a page change below `md` is a screen transition, owned by [native-navigation.md](./native-navigation.md),
not by `Collapse`.

Exception: the side panel of `AppShell` slides under the rail, inside the component ([app-shell.md](./app-shell.md)).
