# Error pages and empty states come from radan-ui

A 404, 403, 500, load-error or offline page, and any empty state, is built from `@radandevist/radan-ui/app-state`. An
app never draws its own pictogram, rings, title or empty block.

- **Error pages**: `NotFoundState`, `ForbiddenState`, `ServerErrorState`, `LoadErrorState`, `OfflineState` (icon, tone,
  role and `data-kind` are fixed), or `ErrorState` + `ErrorState.Pictogram` for any other case. Text and actions are
  `children`: the app owns i18n, routing, retry and classification.
- **Empty states**: `EmptyState` (`size="compact"` inside a card) with `.Pictogram`, `.Title`, `.Text`, `.Actions`.
- **A 404 has no "Try again"**: the way back is its action. Retry belongs to load, server and offline errors.
- **A forbidden page offers only the way back.**
- Terminal states never load, so they have no skeleton; the loading shape belongs to the page that owns the request.

Look and scales: [`visual-consistency.md`](./visual-consistency.md).
