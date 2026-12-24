# Documentation site — design

Owner decisions of 24/12/2026, taken on a clickable mock-up after several rounds. Tracking issue: #168.

## Why

The Pages site (<https://radandevist.github.io/radan-ui/>) is the catalog: colour cards and component states, made for
the visual tests. A developer cannot learn the library from it. The docs site replaces it on Pages. The catalog stays,
for the visual tests only.

## Goals

- A developer understands a component in one page: what it is for, a live example, every option explained next to a
  control that changes it, the code that follows the changes.
- Simple and elegant. The owner rejected every richer layout as « trop compliqué »: when in doubt, remove.
- The ergonomics of Prisma's docs (also Fumadocs) with **our** design system: our theme, our components, our logo.
  Never a copy of Prisma's look (no rounded frame around the content, our colours, our type).
- Ready for AI agents: every page has a Markdown twin.

## Non-goals

- No marketing home page. The home only says the library exists and where to start.
- No live native preview: native shows phone captures; the live example is the web one, and the page says so.
- No versioned docs (only the latest release).
- No server: static files on GitHub Pages.

## Stack (decided)

- Fumadocs on TanStack Start, prerendered (SPA mode + prerender), served under `/radan-ui/`.
- Fumadocs is used **headless**: `fumadocs-core` (source, page tree, search, llms) and `fumadocs-mdx` (content). The
  layout is ours, written with radan-ui components and the radan-ui theme. `fumadocs-ui` layouts are not used.
- A trial (24/12) proved it works under `/radan-ui/`: search, a props table read from `*.contract.ts`, `.md` pages and
  `llms.txt`, client navigation. Traps met: MDX plugins go in `fumadocs-mdx`'s `globalOptions.mdxOptions`;
  `docsLlms.serve` needs the pathname without the base; `@tanstack/start-static-server-functions` fetches its cache from
  the domain root and ignores `base`; `useStaticSearch` needs `from` with the base; Fumadocs already adds the base to
  `markdownUrl`.

## Layout (decided)

- **Top bar**, sticky: the logo « Les blocs » (four pieces forming an R, one yellow circle) and « radan-ui », then
  `/ <page name>`; on the right a « Search ⌘K » button (« Ctrl K » off Apple, a magnifier on phones), the Web / Native
  switch, the theme button.
- **Left menu**: « Start » (Overview, Install, Theme, Page transitions, For AI agents, What is new) then « Components »
  by group (Actions and fields, Showing data, Feedback, Navigation, Opening and closing, Loading), groups fold, the
  group of the current page is open. The current page is a **full yellow button** (`bg-primary`), never a dot. A page
  not written yet shows greyed, not clickable. No search field in this menu.
- **Content**: one reading column (~750 px), a grey frame (`popover-surface`) around a white page, no rounded frame.
  Breadcrumb, title, lead, a « when to use it » sentence.
- **Right column** (from `xl`): Copy Markdown, View the source, then « On this page »: the headings, and under
  « Options » / « More options » **every option by name**. The current entry is marked; the list scrolls with the page.
  A click on an option scrolls to it and **flashes it yellow twice** (~1.6 s; a still outline when motion is reduced).
- **Previous / Next**: two outlined buttons in a bar **sticky at the bottom**; its top line runs to the window edge.
- **Phone**: the menu opens from a button in the top bar; no right column.

## Component page (decided)

1. Title, lead, when to use it.
2. A point of attention if there is one (see below).
3. **Example**: the live component, sticky under the top bar while the options scroll; a Reset button once changed.
   Then its code, which follows every change.
4. **Options**: each option that has a control, as a row: name (mono), explanation, type and default; its control on
   the right (select, switch, stepper, text). **More options**: the others, same row without a control.
5. Native mode: an orange notice « This is not the native version yet » (or a blue one with the phone capture when it
   exists). Web-only options are hidden in native mode.

The option list comes from the component's `*.contract.ts` (name, type, default, JSDoc = the explanation). The playground
config (which options get a control, start values, how to render and print the example) is written per component in
the docs app. A missing JSDoc is written in the contract, not in the docs.

## Points of attention (decided)

A framed block with an icon and a title, four levels on the status tokens of the theme:

| Level | Colour (theme triplet) | For |
|---|---|---|
| note | blue (`status-open`) | information |
| tip | green (`status-resolved`) | advice |
| warning | orange (`status-pending`) | check this |
| danger | red (`status-breached`) | it breaks if forgotten |

## Search (decided)

A pop-over opened by the top-bar button or ⌘K / Ctrl K: pages, headings **and options**, keyboard (↑ ↓ Enter Esc),
the match highlighted. Static index built at build time. Picking an option opens its page and flashes it.

## For AI agents (decided)

- `<page>.md` for every page, including the options table (name, type, default, explanation) and the example code.
- `llms.txt` (index) and `llms-full.txt` (everything).
- The Copy Markdown button copies that Markdown.

## What is new (decided)

A page fed by `packages/radan-ui/CHANGELOG.md` (changesets).

## Delivery

One PR per step, each closing its own issue: (1) the site with Overview, Install and Button, deployed; (2) Input,
Stepper, Slider, Tabs, Callout and the other Start pages; (3–5) the other components by group; (6) CI fails when a
component has no page, contributing guide updated.

## Left to the builder

File layout inside `apps/docs`, how the contract data reaches the page (build-time JSON, remark plugin…), the code
highlighter (colours close to the mock-up), test tooling — as long as the decisions above hold and the repo rules
(CONTRIBUTING.md, `pnpm check`) pass.
