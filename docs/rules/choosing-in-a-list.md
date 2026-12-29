# Choosing in a list that can grow: a search with chips (HARD)

**HARD, owner decision**, for every app. When the list can grow (roles, members, organisations…), the field that picks from
it is an autocomplete that searches on the server, and what is chosen shows as chips. Never a list of checkboxes.

**Why.** Twenty checkboxes read well; two hundred push the rest of the form off the screen, load every row for the two that
matter, and hide what is already ticked.

- **The question is « can it grow? »**, not « is it long today? ». A list users add to can grow, even with three rows.
- **The server searches**, not the browser over a list loaded in full. The field shows the first results, then more on demand.
- **The chosen items are chips**, all visible in the field (a field in a form grows with them; the panel that adds things to a page keeps its choices on ONE line, see [design-with-many.md](./design-with-many.md)), each with a button that removes it and its own accessible name. They
  stay when the search changes, even when the new results do not contain them.
- **The results have their states**: loading, nothing found, failed with a retry. Results of the previous search are never
  offered as those of the new one.
- **Choosing one item only** is the same search without the chips.
- **Checkboxes stay for a fixed, short set**: the permissions of a module, a yes/no choice.
- **Selecting rows of a table** to act on them is not a field: its checkboxes stay.
- **Adding items to a page** (« Add members » on a role page) is not a field either: it is the drawer of
  [adding-to-the-view.md](./adding-to-the-view.md) (`AddPanel`), which holds the same search with chips and more.

## How it is checked

In review, there is no automatic check: no tool can tell whether a list can grow. The library has no such field yet, so each app
owns one shared component for it, and a test of that component: the search reaches the server, and a chip survives a new search.

Related: [adding-to-the-view.md](./adding-to-the-view.md), [design-with-many.md](./design-with-many.md),
[forms-in-drawer.md](./forms-in-drawer.md), [error-and-empty-states.md](./error-and-empty-states.md).
