# Design with 0, 1, 3, 100 and more (HARD)

**HARD, owner decision 29/12/2026**, for every app. A screen that shows a collection is designed AND shown with **0, 1, 3, 100
and more than 100 items**, with very long names, on a phone and on a computer, while it loads, on an error, and on a save that
is partly refused. Three items in a mock-up prove nothing.

- **Show all the cases before asking.** A mock-up, a catalogue page or a story has all the cases above (0, 1, 3, 100, more than 100, long names, loading, error, a partly refused save), not one. A screen
  that was only seen with 3 rows is not designed.
- **A zone of choices never grows in a panel.** In the panel that adds things to a page (`AddPanel`) the chosen items sit on
  ONE line: two or three, then « +98 », then « Remove all ». A line that wraps, a panel that gets taller with its content, a
  header pushed off the screen: all rejected. **In a form field** ([choosing-in-a-list.md](./choosing-in-a-list.md)) it is the
  other way round: the chips are all visible and the field grows, because a person checks a form whole before sending it. Each
  rule wins in its own place; neither applies to the other.
- **A window keeps its size and scrolls inside.** A dialog or a drawer has a fixed measure; its long content scrolls in its
  own box, and its buttons stay in sight. The number of items goes in its **title and on its button**, never in its height.
- **Long names are cut with an ellipsis** and keep their buttons: the end of a row never moves because a name is long.
- **A list shows its first 100** and says there are more (« first 100 out of 230 »), with the way to find the others.
- **0 and 1 have a design too**: nothing to show, nothing found, one row alone. They never look broken or lonely.
- **Loading, error, a partly refused action are screens**, not afterthoughts: skeleton rows of the same size, a message with
  its way out, the refused ones kept with their reason.
- **Phone and computer**: 390 px and 1920 px at least, light and dark.

## How it is checked

- **In the library**, the catalogue page of every component that shows a collection holds these cases (`add-panel.page.tsx`:
  0, 1, 3, 100, 250 items, long names, loading, error, partly refused, a server limit, a late answer), and its Playwright spec measures them.
- **In each app**, a screen joins its visual test with the same cases in the pull request that adds it. In review: the cases
  are shown on the pull request, and the 100-items case does not change the size of any window.
- **A drawer or a sheet built by hand from a list of items** (a table of rows to select, a table beside a search box, five rows
  or more that each hold a checkbox or a switch) is found by `addPanelProblems(page)` of `@radandevist/radan-ui/qa`, which an
  app runs in its own test with the drawer open. It throws when no drawer is open, so it never passes for nothing; `allow`
  lets through a drawer that holds a fixed set (the permissions of a module) and `search` names a search box it does not know.
  A read-only table with a search box is reported too: that is the rule, use `allow` if it is really not a list to add from.

Related: [adding-to-the-view.md](./adding-to-the-view.md), [skeletons.md](./skeletons.md),
[error-and-empty-states.md](./error-and-empty-states.md), [mobile-native.md](./mobile-native.md).
