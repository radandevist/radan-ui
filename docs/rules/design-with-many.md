# Design with 0, 1, 3, 100 and more (HARD)

**HARD, owner decision 29/12/2026**, for every app. A screen that shows a collection is designed AND shown with **0, 1, 3, 100
and more than 100 items**, with very long names, on a phone and on a computer, while it loads, on an error, and on a save that
is partly refused. Three items in a mock-up prove nothing.

- **Show all the cases before asking.** A mock-up, a catalogue page or a story has the nine cases above, not one. A screen
  that was only seen with 3 rows is not designed.
- **A zone of choices never grows.** The chosen items sit on ONE line: two or three, then « +98 », then « Remove all ». A
  line that wraps, a panel that gets taller with its content, a header pushed off the screen: all rejected.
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
  0, 1, 3, 100, 250 items, long names, loading, error, partly refused), and its Playwright spec measures them.
- **In each app**, a screen joins its visual test with the same cases in the pull request that adds it. In review: the nine cases
  are shown on the pull request, and the 100-items case does not change the size of any window.

Related: [adding-to-the-view.md](./adding-to-the-view.md), [skeletons.md](./skeletons.md),
[error-and-empty-states.md](./error-and-empty-states.md), [mobile-native.md](./mobile-native.md).
