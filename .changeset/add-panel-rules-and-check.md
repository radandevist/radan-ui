---
'@radandevist/radan-ui': minor
---

Add the rules for adding things to the current view and for designing with 0, 1, 3, 100 and more items (`docs/rules/adding-to-the-view.md`, `docs/rules/design-with-many.md`), and `addPanelProblems(page)` in `@radandevist/radan-ui/qa`: it finds a drawer or a sheet built by hand from a list of items (a table of rows to select, a table beside a search box, five or more rows that each hold a checkbox or a switch, whatever the markup of a row), so an app can fail its own test instead of rewriting `AddPanel`. It leaves alone a table that only shows data, a form with a few checkboxes, radio options, a confirmation (`alertdialog`) and `AddPanel`. `allow` lets through a fixed set of switches, `search` names a search box the check does not know, and it throws when no drawer is open, so it never passes for nothing. The two rules agree on chips: all visible in a form field, on one line in the panel that adds things to a page.
