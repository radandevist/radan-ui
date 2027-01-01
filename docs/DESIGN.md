# DESIGN.md — the visual language

The single source for the look and feel of every project built on this library: principles, tokens, light/dark,
density, radius and shadow, status tones, typography, motion, accessibility, and how to override a token without
breaking consistency. Written so a designer or an agent can produce a new screen that looks like the rest **without
reading the code**.

Everything visible is a token: a colour, a radius, a shadow and a status tone are always a `--radan-ui-*` variable or
the Tailwind utility mapped to it — never a raw `hex` / `rgb()` / ad-hoc value in a component.

---

## 1. Principles

1. **One base everywhere.** The same yellow, ink, paper and greys in every project. Divergence happens through
   overrides, never by re-declaring colours locally.
2. **Tokens, never raw values.** Three layers (palette → semantic → component). A component reads a token or a
   Tailwind utility; it never spells a colour or the prefix itself.
3. **Consistency is non-negotiable.** One shared primitive per pattern (one card, one bone, one state
   view, one drawer). An app adds to the library instead of forking a component.
4. **Flat surfaces, crisp hairlines.** Cards and sections are outlined by a 1px shadow ring, not a drop shadow, and an
   element never carries both a real `border` and the ring (it would double the line).
5. **Presentational components.** No strings to translate, no router, no fetching inside the library: visible text
   arrives through props/children, so every project keeps its own copy.
6. **An override is a named, documented exception** (see [§10](#10-overriding-a-token)) — never a per-page variant,
   never a copy of a component with a tweaked class.

Scope: the `md`-breakpoint rules in this document and in `docs/rules/` describe the **web** implementation. Native
(Expo) has no `md` contract: `Drawer` / `FormPanel` is always a bottom sheet and menus are action sheets
(cross-platform native design, §5).

## 2. Tokens: three layers

Every **token** variable the library defines is prefixed; the default prefix is `radan-ui`, chosen when the theme is
generated (`radan-ui theme --prefix <p>` writes a theme with another one, e.g. `--acme-primary`). The prefix must match
`^[a-z][a-z0-9-]*$`. The `@theme inline` bridge keeps Tailwind's own unprefixed `--color-*` / `--radius-*` /
`--shadow-*` names — those are utility keys, not tokens.

Components use Tailwind utilities (`bg-card`, `rounded-card`, `shadow-raised-control`) whose `@theme inline` entries
point at the prefixed variables — a new prefix needs no change for bridged names; rest read via arbitrary values
(§2, §6).

### Layer 1 — palette (the raw base)

| Token | Value |
| --- | --- |
| `--radan-ui-yellow` | `#fecd00` |
| `--radan-ui-yellow-ink` | `#423600` |
| `--radan-ui-cyan` | `#01d4f3` |
| `--radan-ui-ink` | `#18181b` |
| `--radan-ui-paper` | `#feffff` |

The palette is theme-invariant: it does not change in dark mode. Semantic tokens point at it; nothing else references
it directly except an override.

### Layer 2 — semantic (what a colour is *for*)

Light values on `:root`, dark values on `.dark`. A value is either a CSS value or a reference to another layer.

**Surfaces and text**

| Token | Light | Dark |
| --- | --- | --- |
| `background` | `#f7f7f7` | `var(--radan-ui-ink)` |
| `foreground` | `var(--radan-ui-ink)` | `var(--radan-ui-paper)` |
| `foreground-secondary` | `#3f3f46` | `#d4d4d8` |
| `card` / `card-foreground` | `#f2f2f2` / `ink` | `#1f1f23` / `paper` |
| `popover` / `popover-foreground` | `#f2f2f2` / `ink` | `#1f1f23` / `paper` |
| `popover-surface` | `#fff` | `#1f1f23` |
| `secondary` / `secondary-foreground` | `#f2f2f2` / `#3f3f46` | `#222226` / `#d4d4d8` |
| `muted` / `muted-foreground` | `#e8e8e8` / `#64646c` | `#1f1f23` / `#898989` |
| `sidebar` / `sidebar-foreground` | `#f6f6f6` / `#6b6b73` | `ink` / `#898989` |
| `sidebar-accent` / `-foreground` | `#fff` / `ink` | `#27272a` / `#fff` |
| `sidebar-ring` | `#71717a` | `#71717a` |

**Brand and interaction**

| Token | Light | Dark |
| --- | --- | --- |
| `primary` | `var(--radan-ui-yellow)` | *(inherited — yellow stays)* |
| `primary-foreground` | `var(--radan-ui-yellow-ink)` | *(inherited)* |
| `accent` | `var(--radan-ui-cyan)` | *(inherited)* |
| `accent-foreground` | `ink` | `ink` |
| `ring` | `var(--radan-ui-ink)` | `#d4d4d8` |
| `border` | `#e3e3e3` | `#323234` |
| `field` (field fill; `#f7f7f7` = `background` in light) | `#f7f7f7` | `#1f1f23` |
| `field-invalid` / `field-invalid-ring` (invalid border / 3 px ring) | `#b91c1c` / `rgb(185 28 28 / 20%)` | `rgb(252 165 165 / 50%)` / `rgb(252 165 165 / 40%)` |
| `input` (field outline) | `#e4e4e7` | `#27272a` |
| `input-foreground` (field text) | `#414141` | `#808697` |
| `destructive` / `destructive-surface` | `#b91c1c` / `#fef2f2` | `#fca5a5` / `#450909` |

`input` is the field outline (`border-input`); the fill is `field` (`bg-field`, ShopKartOS's former `muted` fill: radan-ui's `muted` is the hover tone and must not be reused). The field text is `foreground`; `input-foreground` stays a public token but `Input` no longer reads it. `--radan-ui-input-border` is kept as a component token that points at `input`.

**Chart tones** (categorical, no status meaning: split-bar segments and their legend dots, charts)

| Token | Light | Dark | Hue |
| --- | --- | --- | --- |
| `chart-1` | `#2563eb` | `#60a5fa` | blue |
| `chart-2` | `#b7791f` | `#f59e0b` | amber |
| `chart-3` | `#7c3aed` | `#a78bfa` | violet |
| `chart-4` | `#db2777` | `#f472b6` | pink |

**Soft primary** (the fill and text of a `primary` `Badge`): `primary-soft` `#fffbeb` / `#2a2400`, `primary-soft-foreground` `#733e0a` / `#fbbf24` (light / dark). Contrast >= 4.5:1 in both themes.

**Avatar colours** (the initials of an `Avatar` sit on one of eight, chosen from the name; the same in light and dark): `avatar-foreground` `#ffffff`, and `avatar-1` `#0f766e`, `avatar-2` `#6d28d9`, `avatar-3` `#be185d`, `avatar-4` `#be123c`, `avatar-5` `#c2410c`, `avatar-6` `#0369a1`, `avatar-7` `#0e7490`, `avatar-8` `#a21caf`. White on each is >= 4.5:1. They are read as `var(--radan-ui-avatar-N)`, not as Tailwind colour names.

Dark values are the ShopKartOS estimation sheet v3 colours; light ones keep at least 3:1 (graphics, WCAG 1.4.11) on
`background`, `card` and `popover` (pinned by `tests/contrast.test.ts`). They are graphics, not text colours. Never use
them for a status: that is what §6 is for.

**Effects**

| Token | Light | Dark |
| --- | --- | --- |
| `radius` | `0.625rem` | *(inherited)* |
| `effect-raised-control` | `0 0 0 1px var(--radan-ui-border)` | *(inherited)* |
| `effect-primary-raised` | `0 0 0 1px rgb(120 96 0 / 30%)` | *(inherited)* |
| `effect-popover` | `0 0 0 1px rgb(0 0 0 / 6%), 0 4px 8px -2px rgb(0 0 0 / 6%), 0 12px 24px -6px rgb(0 0 0 / 12%)` | `0 0 0 1px rgb(255 255 255 / 8%), 0 12px 24px -6px rgb(0 0 0 / 60%)` |

Status tones are semantic tokens too — see [§6](#6-status-tones).

### Layer 3 — component (one knob per component)

Pointing at the semantic layer: override one and every instance of that component follows.

| Token | Value |
| --- | --- |
| `--radan-ui-card-bg` | `var(--radan-ui-card)` |
| `--radan-ui-card-fg` | `var(--radan-ui-card-foreground)` |
| `--radan-ui-input-border` | `var(--radan-ui-input)` |
| `--radan-ui-card-radius` | `14px` |
| `--radan-ui-card-body-radius` | `calc(var(--radan-ui-card-radius) - 2px)` |
| `--radan-ui-card-shadow` | `var(--radan-ui-effect-raised-control)` |
| `--radan-ui-input-radius` | `12px` |
| `--radan-ui-control-radius` | `calc(var(--radan-ui-radius) * 1.4)` |
| `--radan-ui-popover-radius` | `14px` |
| `--radan-ui-toast-radius` | `20px` |

`card-foreground` is a semantic token (light `ink`, dark `paper`), bridged as `--color-card-foreground`. The card's
component knob is `--radan-ui-card-fg` (it reads `card-foreground`), next to `--radan-ui-card-bg`. A component knob never
shares a semantic token's name: 0.1.1 did, and its `--radan-ui-card-foreground` pointed at itself (invalid in light mode).

### The Tailwind bridge (`@theme inline`)

Components and screens use Tailwind names; the `@theme inline` block maps each to its prefixed variable.

| Tailwind name | Reads |
| --- | --- |
| `bg-background`, `text-foreground`, `bg-card`, `bg-primary`, `text-muted-foreground`, `border-border`, `ring-ring`, … | the semantic colour of the same name (only bridged names; see below) |
| `rounded-sm` … `rounded-4xl` | `radius × 0.6 / 0.8 / 1 / 1.4 / 1.8 / 2.2 / 2.6` |
| `rounded-card`, `rounded-card-body`, `rounded-control`, `rounded-popover`, `rounded-toast` | the component radius tokens |
| `shadow-raised-control`, `shadow-primary-raised`, `shadow-popover` | the `effect-*` tokens |

Only the semantic names listed in `tailwindColors` (36, including `status-success` / `status-warning` and `chart-1` … `chart-4`) get colour
utilities (`bg-*`, `text-*`, `border-*`, `ring-*`). The five domain status triplets are **not** in that list: there is
no `bg-status-open-background` utility — read them through arbitrary values on the prefixed variable (§6).
`input` and `input-foreground` are bridged: `border-input` is the pale outline (`#e4e4e7`), `text-input-foreground` the field text (`#414141`).

## 3. Light and dark

- Light is the design canvas (`:root`, `color-scheme: light`); dark lives under the `.dark` class on the root element
  (`color-scheme: dark`). A project toggles it by adding/removing the class — the swap is instant, no flash.
- System theme is native-only: `theme.native.css` (same data, `radan-ui theme --native`) also carries
  `@media (prefers-color-scheme: dark) { :root { … } }`. `theme.css` never has it, otherwise light-only web apps would
  turn dark under a dark OS. Never `:root.dark` (react-native-css rejects it).
- Every semantic token that changes is declared **in both blocks**; the palette and theme-invariant values are not
  duplicated.
- Dark is authored, not computed: each dark value is picked against its light counterpart (surfaces lift, text stays
  readable, borders darken rather than vanish).
- Never branch on the theme inside a component (`dark:` utilities are fine — they route through the same tokens).

## 4. Density

- **Dense by default.** This is an operations UI, not a landing page: compact controls, tight lists, tables that show
  more rows than whitespace.
- Spacing is the Tailwind spacing scale (4px base): `gap-2`, `p-3`, `space-y-1`. No one-off pixel margins.
- **Radius scales with control height** — a small control must not look pill-ish. The base radius is
  `--radan-ui-radius` (`0.625rem`); controls sit at `--radan-ui-control-radius`, cards at `--radan-ui-card-radius`.
- Button heights: `xs` 24, `sm` 32, `default` 36, `lg` 40; square icon buttons `icon-xs` 24 (12 px glyph), `icon-sm` 32,
  `icon` 36, `icon-lg` 40. Fields (`Input`, framed `Stepper`) are 44 high on a phone, 40 from md (native 44), `rounded-input` (`--radan-ui-input-radius`, 12 px), a 1 px `input` border
  plus the `shadow-raised-control` hairline (the one deliberate exception to "ring or border", the owner's field look, 19/11), the `field`
  fill; focus swaps the fill to `background`, the border to `ring` and adds a 3 px `ring/30` halo; invalid uses `field-invalid` / `field-invalid-ring`.
- Button label (web): the text colour, size and weight sit on the button, so a `text-*` / `font-*` in `className` (a red
  ghost action: `text-destructive`) applies to the label; the label is an inline row, icons in it are 16 px (12 px in
  `icon-xs`, unless they set their own `size-*`) and spaced by the button's `gap`. `Input` takes `type="date"` (native picker, same field look).
- The gap under the mobile top bar is page layout (an app decision), not a design-system value.
- On desktop the toast stack sits 24 px from the bottom and right edges.
- One button height and one radius inside a header action cluster; use the component's size variants, never ad-hoc
  heights.
- `rounded-full` / `999px` is only for genuinely circular things (avatars, dots, spinners). Everything else goes
  through the radius scale.

## 5. Radius and shadow scale

**Radius** — from `--radan-ui-radius` (`0.625rem`), via the bridge:

| Utility | Computed | Use |
| --- | --- | --- |
| `rounded-sm` | `0.375rem` | small chips, tags |
| `rounded-md` | `0.5rem` | compact controls |
| `rounded-lg` | `0.625rem` | default (tabs) |
| `rounded-xl` / `2xl` / `3xl` / `4xl` | `×1.4 / ×1.8 / ×2.2 / ×2.6` | menus, sheets, big panels |
| `rounded-card` | `14px` | cards |
| `rounded-card-body` | `12px` (`card-body-radius`) | a card's inner panel |
| `rounded-control` | `calc(radius × 1.4)` | buttons |
| `rounded-input` | `12px` (`input-radius`) | inputs |
| `rounded-popover` | `14px` | popovers, menus |
| `rounded-toast` | `20px` | toasts |

**Shadow** — flat surfaces, elevation only where something floats:

| Token / utility | Shape | Use |
| --- | --- | --- |
| `shadow-raised-control` (`effect-raised-control`) | `0 0 0 1px var(--radan-ui-border)` | card/section hairline ring — no layout width |
| `shadow-primary-raised` (`effect-primary-raised`) | `0 0 0 1px rgb(120 96 0 / 30%)` | the selected/primary-raised state |
| `shadow-popover` (`effect-popover`) | hairline + two soft drops | popovers, menus, dialogs |

Rules: a ring **or** a real `border`, never both; no `shadow-md`/`shadow-lg` ad-hoc elevation on flat surfaces;
popups are re-based in dark by the token, never by a component.

## 6. Status tones

Status tones are semantic tokens in two shapes:

- `status-success` and `status-warning` are **single foreground tones** (no `-background` / `-border`). Both are in
  the `@theme inline` bridge, so `text-status-success`, `bg-status-success`, `border-status-success` (and the
  `-warning` equivalents) are real utilities.
- The five domain statuses (`open`, `pending`, `resolved`, `closed`, `breached`) are **`background` / `foreground` /
  `border` triplets**. They are semantic tokens but are **not** in the bridge: there is no
  `bg-status-open-background` utility. Read the variables through Tailwind arbitrary values instead, e.g.

  ```tsx
  <span className="bg-[var(--radan-ui-status-open-background)] text-[color:var(--radan-ui-status-open-foreground)] border-[color:var(--radan-ui-status-open-border)]">
    Open
  </span>
  ```

  With a custom prefix, replace `radan-ui` with it (§10).

Triplet rows below list `background / foreground / border`; the single tones list their one value.

| Status | Light | Dark | Meaning |
| --- | --- | --- | --- |
| `status-success` | `#157f3d` (text/icon) | `#86efac` | generic success |
| `status-warning` | `#b35309` (text/icon) | `#fdd34d` | generic warning |
| `status-open-*` | `#dff2fe` / `#00598a` / `#b8e6fe` | `#082f49` / `#7dd3fc` / `#075985` | open / in progress |
| `status-pending-*` | `#fef3c7` / `#92400e` / `#fde68a` | `#382b12` / `#fcd34d` / `#78551b` | waiting / pending |
| `status-resolved-*` | `#dcfce7` / `#166534` / `#bbf7d0` | `#123524` / `#86efac` / `#226344` | done / resolved |
| `status-closed-*` | `#f4f4f5` / `#52525b` / `#e4e4e7` | `#27272a` / `#d4d4d8` / `#52525b` | neutral / closed |
| `status-breached-*` | `#fff1f2` / `#be123c` / `#fecdd3` | `#3f0d1a` / `#fda4af` / `#881337` | breach / overdue / SLA |
| `destructive` (+ `destructive-surface`) | `#b91c1c` / `#fef2f2` | `#fca5a5` / `#450909` | destructive actions and errors |

Map a domain status to one tone in **one place** (a `status → tone` map); a pill never invents its own colour.

## 7. Typography

- The family is **Geist** (SIL OFL 1.1). The library ships the latin woff2 files (sans 400/500/600, mono 400/500) and
  their `@font-face` rules: `@import '@radandevist/radan-ui/fonts.css';`, then
  `--font-sans: Geist, ui-sans-serif, system-ui, sans-serif` and `--font-mono: 'Geist Mono', ui-monospace, monospace`.
  There is no font token in the theme; apps and prototypes load these same files, never a CDN copy (its metrics, hence
  its line height, differ). Use Tailwind's type utilities; no bespoke type scale beyond them.
- **Fields are 16 px below `md`, 14 px from `md`** (`text-base md:text-sm`): iOS zooms the page into a smaller field.
  Every text field, prototypes included, follows it; the `Input` component does.
- Inherit the family everywhere (`font-family: inherit` on portalled or third-party surfaces such as the toast).
- Dense by default: body/UI text small and legible (`text-sm` / `text-[13px]` style), badges and eyebrows smaller,
  page titles `text-xl`/`text-2xl font-semibold`.
- Weight ladder is three steps: 400 regular, 500 medium, 600 semibold. No 700+ on UI chrome.
- **Copy case**: sentence case for status, field and message strings; Title Case for navigation and noun labels;
  imperative verbs for actions (`Save`, `Delete`, `Add`); an ellipsis for in-flight states (`Loading...`).
- Truncate list-row text to one line with a `title` tooltip under a `min-w-0` parent; full-width prose may wrap.

## 8. Motion

- **One appear/disappear path**: everything that appears or disappears goes through the library's `Collapse`
  (a `0fr ↔ 1fr` grid-track step), never a hand-rolled `width`/`height`/`opacity` transition.
- **One morph path**: a single element changing shape and state morphs (shared parts stay mounted and glide); it is
  never cross-faded into a copy of itself.
- **Two curves, defined once**: `ease-enter` and `ease-exit`. No bespoke `cubic-bezier` in a component.
- **A small duration scale**: colour/feedback ≈ `120ms`, layout/surfaces ≈ `240ms`. A surface unmounts after its exit.
- Entrances (`rise`, `pop`, `fade`) play **once on mount**, cascaded with a `--i` index (~45ms apart); never re-play on
  re-render.
- **Named exception, toasts**: sonner owns the toast's enter, exit, stack and swipe motion (its own curves, not
  `Collapse`); its stylesheet already drops them under `prefers-reduced-motion`, and the loading spinner carries
  `motion-reduce:animate-none`.
- `prefers-reduced-motion`: entrances become plain fades, morphs stop moving entirely — enforced inside the
  primitives, not by each caller.
- **`html[data-motion]` is the one source of how a surface moves**: `ios | material | none` (`auto` resolved by the
  platform, reduced motion resolved to `none`). `@radandevist/radan-ui/page-transition` owns and writes it
  (`MotionScript` before the first paint, `installPageTransitions` afterwards, even across tabs); nobody else writes
  it, every shared or app surface reads it. Page transitions are the one exception to the paths above
  ([`native-navigation.md`](./rules/native-navigation.md)).

## 9. Accessibility

- **Contrast floors**: body text **4.5:1** against its surface; large text, focus indicators and UI graphics
  **3:1**, with one deliberate exception: the pale field outline `input` (1.18:1) is the owner's default (issue #17).
  Every text token meets 4.5:1 on each surface it is drawn on, in both themes, `muted-foreground` and
  `sidebar-foreground` included (pinned by `tests/contrast.test.ts`); `foreground-secondary` stays the stronger
  choice for body-size secondary text, `muted-foreground` is for de-emphasised but still readable text.
- **Focus**: every interactive element shows a `focus-visible` ring built from `ring` (≥3:1 against its surface);
  the ring is part of the component, callers never remove it. `aria-invalid` adds a tint without replacing it.
- **Loading**: a loading region is `aria-busy` with a visually hidden status line; every skeleton bone is
  `aria-hidden` (`Bone` does it — never pass text or roles to a bone).
- **Touch**: below `md` on web (and at every size on native), controls and rows clear a 44px target; sheets close
  by swipe, backdrop or Escape.
- Keyboard: menus, drawers and dialogs are operable and focus-trapped per their primitive; Escape closes, focus
  returns to the trigger.
- Never encode meaning in colour alone: a status pill carries a label (and, where it exists, an icon).

## 10. Overriding a token

Three levels, in order of preference. An override is a **named, documented exception**: comment it where you write it
and record it in the project's docs (one line: what, why, when to remove it). Never a per-page variant class, never a
forked component.

**Per project** — regenerate with your own prefix, or re-declare after the import (later declaration wins):

```css
@import '@radandevist/radan-ui/theme.css';

:root {
	/* exception: brand-primary-2026 — project accent, revisit when the brand refreshes */
	--radan-ui-primary: #f59e0b;
}
```

**Per component** — override the component layer so every instance follows:

```css
:root {
	/* exception: flat-cards — this project's cards are square-ish */
	--radan-ui-card-radius: 4px;
	--radan-ui-card-shadow: 0 0 0 1px var(--radan-ui-border);
}
```

**Per surface** — one card, one button, one drawer: a scoped style, still a token, still named (plain DOM element,
web):

```tsx
import type { CSSProperties } from 'react';

<div className="rounded-card" style={{ '--radan-ui-card-radius': '2px' } as CSSProperties} />;
```

Dark mode: an override that must differ in dark is re-declared under `.dark`. An override never touches another
token's value (no overriding `card-radius` by changing `radius`), and it never hardcodes what a token exists to
express.

## 11. State views

`@radandevist/radan-ui/app-state` is the one shared family for error and empty screens: `ErrorState` and `EmptyState`,
compound components composed through `children`, with no i18n, router or fetch (ShopKartOS's look, kept verbatim by the
owner's decision of 24/11 — see [visual-consistency.md](./rules/visual-consistency.md)). Three documented scales: error
144 px (`h1` 20), empty 120 px (`h2` 18), compact 96 px (`h2` 16); the pictogram is two tinted rings around a −6° tilted
tile. The tile's 1px `border` **and** its `shadow-raised-control` ring together are the one documented border+ring
exception to §5. Tones: `info` / `neutral` / `warning` / `danger`, mapped to the `status-open` / `closed` / `pending` /
`breached` triplets.
