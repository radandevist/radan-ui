# @radandevist/radan-ui

## 0.36.0

### Minor Changes

- [#228](https://github.com/radandevist/radan-ui/pull/228) [`cffc208`](https://github.com/radandevist/radan-ui/commit/cffc2084595c2ce9c0abdefd1271c05299381ed6) Thanks [@radandevist](https://github.com/radandevist)! - ResponsiveMenu has one trigger, always the same element, and the surface is chosen at the press: the server and the client draw the same thing, a test id is found once, and the focus stays on the trigger when the window crosses `md`. Also: a dropdown wider than the room next to the edge of the window shifts along its trigger instead of flipping to the other edge, a radio group is named by its group's heading, a menu of actions is no longer wrapped in one more group, `Content` takes `data-*` attributes, and `Sheet.Content` (web) takes an optional `finalFocus`, a function returning where the focus goes when it closes (an element, or `false` to leave it). Tests that picked the sheet's trigger by index (`getAllByRole(...)[1]`) now stub `window.matchMedia` (see the docs).

## 0.35.0

### Minor Changes

- [#224](https://github.com/radandevist/radan-ui/pull/224) [`0c79295`](https://github.com/radandevist/radan-ui/commit/0c792955bf6dc0cc575f772d0e97dd12ee7a7709) Thanks [@radandevist](https://github.com/radandevist)! - `ResponsiveMenu.CheckboxItem` (a row with its box, always drawn, in the library's `Checkbox` look: `checked` and `onCheckedChange`, the menu stays open) and `ResponsiveMenu.RadioGroup` (`value`, `onValueChange`: its `Option`s become radio rows, a press changes the value and closes the menu), in a menu of actions. Controlled and nothing else: the box shows `checked`, every press calls `onCheckedChange` once, so ten quick presses are ten calls. They follow the rules of `Item`: a disabled row with its reason, no press reaching the row that holds the menu, the 350 ms rise guard, group names in the sheet, type-ahead, forced colours, a held Enter or Space never repeats. The menu's context is now memoised, so a press re-renders the pressed row only. Web and native.

- [#223](https://github.com/radandevist/radan-ui/pull/223) [`945a3e1`](https://github.com/radandevist/radan-ui/commit/945a3e1be9050173b21891bd3973a7f992f0d355) Thanks [@radandevist](https://github.com/radandevist)! - `ResponsiveMenu` can now be a menu of actions, not only a choice: leave out `value` and `onChange` and fill it with `ResponsiveMenu.Item` (with `Item.Icon`, `Item.Label`, `Item.Description` and `Item.Meta`) and `ResponsiveMenu.Group`. Pressing an item closes the menu and runs `onSelect` once, in the next tick and never stored, with the focus back on the trigger (or in the dialog it opens). `tone="danger"` paints a destructive action, `render={<a href />}` makes a real link, `data-*` and `aria-*` pass through (an item takes no other handler than `onSelect`, and no `title`), and a `disabled` item stays reachable by the keyboard and is read with its reason (`Item.Description`). A `Group`'s `Heading` is drawn in the phone sheet too. The sheet types ahead like the dropdown (except in a field), and `side="top"` opens the dropdown upward. `ResponsiveMenuProps` is unchanged (a choice); the menu of actions has its own type, `ResponsiveMenuActionsProps`. A choice menu has the same look and choices as before. In a menu of actions, a press on the trigger, an item or the backdrop no longer reaches the pressable row that holds it (nor `document` or a parent's `onClick`), a link item included: a listener above a menu of actions must use the capture phase (`AppShell.Drawer` now closes on a link press in the capture phase, and skips a disabled link). On a phone, a pointer press that began less than 350 ms after the sheet opened, or while it leaves, never presses the row that moves under the finger (an item or an option), and a held Enter acts once. Web and native.

### Patch Changes

- [#223](https://github.com/radandevist/radan-ui/pull/223) [`945a3e1`](https://github.com/radandevist/radan-ui/commit/945a3e1be9050173b21891bd3973a7f992f0d355) Thanks [@radandevist](https://github.com/radandevist)! - Sheet (and the drawer and the add panel): a swipe that closes it takes no press on its rows while it slides away; the presses come back if the owner keeps it open.

## 0.34.0

### Minor Changes

- [#220](https://github.com/radandevist/radan-ui/pull/220) [`151ab35`](https://github.com/radandevist/radan-ui/commit/151ab358844833f1e739e554d8160bb797158db7) Thanks [@radandevist](https://github.com/radandevist)! - `AddPanel.Confirm`: `title` and `description` get the chosen items as a second argument, so the app can say something true about them.

- [#222](https://github.com/radandevist/radan-ui/pull/222) [`5322245`](https://github.com/radandevist/radan-ui/commit/532224576c35d37a6c7980959dcd882bb5f1095a) Thanks [@radandevist](https://github.com/radandevist)! - Add `Avatar` (web) and eight avatar colour tokens (`avatar-1` to `avatar-8`, `avatar-foreground`): the picture, else the initials of a name on a colour that is always the same for the same name, round for a person and square for an organisation, in five sizes (20, 28, 32, 40, 56 px). A slow or broken picture leaves the initials in the same box, `Avatar.Icon` shows a glyph for something with no name, it is hidden from screen readers unless given an `accessibilityLabel`, and it has a skeleton.

- [#222](https://github.com/radandevist/radan-ui/pull/222) [`5322245`](https://github.com/radandevist/radan-ui/commit/532224576c35d37a6c7980959dcd882bb5f1095a) Thanks [@radandevist](https://github.com/radandevist)! - Add `Badge` (web): the small status pill every app wrote by hand. Six tones (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) on the theme's status tokens (and two new tokens, `primary-soft` and `primary-soft-foreground`), readable (4.5:1) in light and dark, an optional `Badge.Icon` or `Badge.Dot`, text and elements joined into one label, cut with an ellipsis, plain text kept whole in its `title`, and a skeleton. It is not a control: a pill that is pressed is a `Chip`.

- [#221](https://github.com/radandevist/radan-ui/pull/221) [`dd6517c`](https://github.com/radandevist/radan-ui/commit/dd6517c54a24a8e47d0060f56e317449da9a16b8) Thanks [@radandevist](https://github.com/radandevist)! - Add `Checkbox` and `Switch` (web): one look for the two controls every app wrote by hand. Each has a `Field`, a `Label` and a `Description` that screen readers link to the control, an indeterminate state (checkbox), disabled, read only, invalid, a 44 × 44 px touch target on touch screens (keep it in a row at least 44 px high), native form support (reset and `<fieldset disabled>` included), forced-colours and reduced-motion support, and a skeleton.

## 0.33.0

### Minor Changes

- [#217](https://github.com/radandevist/radan-ui/pull/217) [`5c54c87`](https://github.com/radandevist/radan-ui/commit/5c54c87efaf40011dd9d4d452cd0c4033a60d47f) Thanks [@radandevist](https://github.com/radandevist)! - `AddPanel`: an item can be `unavailable` (greyed, not choosable, its own sign; the reason goes in `detail`), `pictureFrame="square"` gives logos a rounded square, and the look of a refusal changes: its reason now takes the place of the detail, in the same grey on one line (whole in its title), instead of a red line under it.

## 0.32.2

### Patch Changes

- [#214](https://github.com/radandevist/radan-ui/pull/214) [`062a8b1`](https://github.com/radandevist/radan-ui/commit/062a8b160fa1536fcc3e4b46b215e46585c646b9) Thanks [@radandevist](https://github.com/radandevist)! - `AddPanel`: a chip of two people with the same name shows their detail cut once, at the end, like every other chip (the cut in three parts of 0.32.1 left a hole in the middle). Two details that start alike can read the same once cut; the row, the confirmation, the title of the chip and its accessible name tell them apart.

## 0.32.1

### Patch Changes

- [#212](https://github.com/radandevist/radan-ui/pull/212) [`8c065ad`](https://github.com/radandevist/radan-ui/commit/8c065ad80aebb4c7ea47391cbcd4e773f8547bff) Thanks [@radandevist](https://github.com/radandevist)! - `Sheet` and `AddPanel`: the second click of a double click on the button that opens them no longer closes them (it landed on the backdrop). In `AddPanel`, a double click on a row is one choice wherever the list moved, and chips of people with the same name show their detail cut so that the start and the end stay visible (the start shrinks, the last four characters before the `@` stay, the domain shrinks first).

## 0.32.0

### Minor Changes

- [#207](https://github.com/radandevist/radan-ui/pull/207) [`e5f1624`](https://github.com/radandevist/radan-ui/commit/e5f162415c7ffa610c957242ebbe399132a2ac40) Thanks [@radandevist](https://github.com/radandevist)! - `AddPanel` takes `leaveRequest` for an application whose router blocks its own navigation (the open state is in the URL and the browser's Back is blocked while there are choices). Give `{ onLeave, onStay }` while a leave is requested (`blocker.state === 'blocked'` with `onLeave: blocker.proceed`, `onStay: blocker.reset`) and nothing otherwise: the panel shows its own « Leave without adding? » window (same words, order and focus, Escape stays) and answers. With nothing chosen, or after a full save, it answers `onLeave` at once; while a save runs it answers `onStay`, as Escape does. The panel imports no router and does not close itself on « Leave ». « Leave » is remembered once, for the router's request that follows it, so a router that also blocks the panel's own close does not ask the question twice. A request given while the panel is closed is not answered.

### Patch Changes

- [#207](https://github.com/radandevist/radan-ui/pull/207) [`e5f1624`](https://github.com/radandevist/radan-ui/commit/e5f162415c7ffa610c957242ebbe399132a2ac40) Thanks [@radandevist](https://github.com/radandevist)! - Fix five defects of `AddPanel`. One guard for the whole panel ignores the second click of a double click that lands on another button than the first (the list moves when the first choice makes the chips line appear, so it landed on a neighbour row, on « Choose all » or on the next chip); two separate quick clicks and the keyboard still count. The reason of a refusal wraps and is read whole instead of being cut. A refused row keeps its second line (the e-mail or detail) and the reason comes under it. A chip takes at most the line divided by the number of chips shown, so a name alone is whole and one very long name crushes nobody; what does not fit is in « +N ». Two chosen people with the same name are told apart: their chips show the detail (the e-mail) instead of the name, and the accessible name of every chip holds both (so do not put the detail in `removeLabel`). In the confirmation, a long name is cut with an ellipsis again and the list no longer scrolls sideways.

- [#209](https://github.com/radandevist/radan-ui/pull/209) [`a729a26`](https://github.com/radandevist/radan-ui/commit/a729a26aa0bde24cce2f01a41e1d0e234e7a89a4) Thanks [@radandevist](https://github.com/radandevist)! - `DataTable`: the sideways scroll near an edge no longer fights the person. The left zone starts at the right edge of the pinned first column and no zone lies over that column (ticking a row there sent a scrolled table back to the start). Once the person acts (a sideways wheel or swipe, shift+wheel, a press, a drag that began elsewhere, a key that moves the focus) the table stays still until the pointer has left the zone, whatever scrolls meanwhile; a touch and reduced motion never start it. A sorted column that is not `sortable` for the moment keeps its arrow (its button stays disabled, `aria-sort` stays). `DataTable.Footer` takes the props of a `div`: an `aria-label` names it as a group, or as the totals row group in a grid.
  
  A short table keeps its vertical lines down to the totals in every page where the 320 px minimum leaves room: a plain page, a card, a drawer and a `flex min-h-full flex-col` page. Visible change: the `Empty` state is now centred in the height left, as it already was where the page had a definite height, instead of sitting at the top.

## 0.31.0

### Minor Changes

- [#200](https://github.com/radandevist/radan-ui/pull/200) [`50ee729`](https://github.com/radandevist/radan-ui/commit/50ee7291d9cb9d109bd8a589518fbe33c383f705) Thanks [@radandevist](https://github.com/radandevist)! - Add `AddPanel` (web): one drawer to add things to the page, a right drawer from 768 px and a bottom sheet below. It holds the whole flow. The app gives one function for the data, `search(query, { signal })`, that answers `{ items, total }`; the panel owns the search box, the wait after typing (`debounce`), the loading, the error with its retry (`AddPanel.List.Retry`), the abort of a search that a newer one replaces and the order of the answers, so the items and the box can never be out of step: until the answer to the box is there the list is dimmed and unusable, and « Choose all » is off. The matched text is highlighted (replaceable with `highlight`). The choices stay as chips on one line (`+98`, `Remove all`, `Choose all`), in a plain list with an icon button at the end of each row, with a footer and an alert dialog that names what will be added. Nothing is saved before the confirmation; nothing closes while saving; a save over the server's `limit` is sent in batches; a partly refused save keeps only the refused ones chosen and shows them with their reason; someone who is already there is never a choice, whatever search shows them. Closing with choices not saved asks « Leave without adding? » for Escape, the backdrop, Cancel, the cross and a swipe, and `onChoicesChange` (0 when the panel closes) lets the app guard its own links. `failedMessage` receives how many items had gone in. The words, the icons and the items are yours (no i18n, no word for « person »). Also new: `Chip` and `AlertDialog` (web), the two primitives it is made of.
  
  The peer range of `react` and `react-dom` is now `>=19.2` (it was `>=19`): `AddPanel` uses `useEffectEvent`, which React 19.0 and 19.1 do not have. The search function type is `AddPanelSearchFn`.

- [#201](https://github.com/radandevist/radan-ui/pull/201) [`0e1a58f`](https://github.com/radandevist/radan-ui/commit/0e1a58f6691942e83b3dc18c40684b1a5e80d3a7) Thanks [@radandevist](https://github.com/radandevist)! - Add the rules for adding things to the current view and for designing with 0, 1, 3, 100 and more items (`docs/rules/adding-to-the-view.md`, `docs/rules/design-with-many.md`), and `addPanelProblems(page)` in `@radandevist/radan-ui/qa`: it finds a drawer or a sheet built by hand from a list of items (a table of rows to select, a table beside a search box, five or more rows that each hold a checkbox or a switch, whatever the markup of a row), so an app can fail its own test instead of rewriting `AddPanel`. It leaves alone a table that only shows data, a form with a few checkboxes, radio options, a confirmation (`alertdialog`) and `AddPanel`. `allow` lets through a fixed set of switches, `search` names a search box the check does not know, and it throws when no drawer is open, so it never passes for nothing. The two rules agree on chips: all visible in a form field, on one line in the panel that adds things to a page.

### Patch Changes

- [#202](https://github.com/radandevist/radan-ui/pull/202) [`75ba039`](https://github.com/radandevist/radan-ui/commit/75ba0398ef63274c0a63f3aaa60932b5178f1308) Thanks [@radandevist](https://github.com/radandevist)! - Fix: a data table with grid navigation no longer leaves a timer running when it leaves the screen while the focus is leaving it.
  
  Fix: on native, a `Disclosure.Group` with several fragments of rows (for example two `.map()` lists with the same ids) keeps each row apart, so a removed row disappears instead of staying on screen.
  
  Fix: a `SplitBar` with several fragments of segments (for example two `.map()` lists with the same ids) keeps each segment apart on web and native, so a removed segment disappears from the bar and from what a screen reader hears.

- [#204](https://github.com/radandevist/radan-ui/pull/204) [`e4eedc0`](https://github.com/radandevist/radan-ui/commit/e4eedc0e9dd2e74b41b20e6e01676846258a328a) Thanks [@radandevist](https://github.com/radandevist)! - A finger that stops before it lets go is no longer a flick: the edge swipe that opens the menu and the drag that closes a sheet or a drawer ignore the speed when the last move is older than 100 ms, so only the distance decides. The first move after the touch no longer gives an absurd speed, on the web and on native.

## 0.30.0

### Minor Changes

- [#196](https://github.com/radandevist/radan-ui/pull/196) [`fa32c93`](https://github.com/radandevist/radan-ui/commit/fa32c93f6807826e1477603bcc364b42887bf28e) Thanks [@radandevist](https://github.com/radandevist)! - Add `AppShell.Drawer` (web): the phone menu, a drawer on the left below 768 px that holds the same `AppShell.Rail` and `AppShell.Panel` as the frame, with lines of 44 px. It follows the finger; a tap outside, Escape, the close button or a swipe left closes it (and the platform's close gesture where `CloseWatcher` exists); the menu button or a swipe from the left edge opens it (`edgeSwipe={false}` turns the swipe off on a detail page). `Sheet.Content` takes `side="left"` (web). The drawer never writes to the history. The drawer rule is in `docs/rules/app-shell.md`.

## 0.29.0

### Minor Changes

- [#194](https://github.com/radandevist/radan-ui/pull/194) [`92aaca2`](https://github.com/radandevist/radan-ui/commit/92aaca2abe5b3ef41e6e1a722ad22ea1abadb444) Thanks [@radandevist](https://github.com/radandevist)! - Add `AppShell` (web): the frame around every page, with an icon rail, a side panel you open and close, a top bar and the page area, and a skeleton with the same boxes for each part. New binding rule, `docs/rules/app-shell.md`. `panelLinkProblems(page, menuButton)`, in `@radandevist/radan-ui/qa`, checks with Playwright that every link of the panel can be reached at 1440, 820 and 390 px.

## 0.28.0

### Minor Changes

- [#181](https://github.com/radandevist/radan-ui/pull/181) [`e4cab85`](https://github.com/radandevist/radan-ui/commit/e4cab85b8e212cb4f4612e676f8e6e6fc3eafa90) Thanks [@radandevist](https://github.com/radandevist)! - `DataTable`: put a "select all" checkbox in a header with the `lead` of a column; pass any `div` prop to `DataTable.Head` and `DataTable.Body`; leave the totals row out of the skeleton with `totals={false}` and give it a `className`. The table's inner layers no longer compete with the page's.

- [#181](https://github.com/radandevist/radan-ui/pull/181) [`e4cab85`](https://github.com/radandevist/radan-ui/commit/e4cab85b8e212cb4f4612e676f8e6e6fc3eafa90) Thanks [@radandevist](https://github.com/radandevist)! - `RecordList`: put a checkbox before a row with `RecordList.Lead` and a menu or a switch after it with `RecordList.Action`, on the web and on native. Both stand outside the row's button, and each has its skeleton.

- [#177](https://github.com/radandevist/radan-ui/pull/177) [`6500c47`](https://github.com/radandevist/radan-ui/commit/6500c477885a292fa462ef3f17f2dad78d29c1f2) Thanks [@radandevist](https://github.com/radandevist)! - Set `--sheet-layer` on `:root` to choose the z-index of `Sheet` (with its backdrop) and of `ResponsiveMenu`, for example to open them above your own drawer. Set `--menu-layer` too to give the `ResponsiveMenu` dropdown its own. Both stay at 50 by default.

- [#192](https://github.com/radandevist/radan-ui/pull/192) [`aa2566a`](https://github.com/radandevist/radan-ui/commit/aa2566acd8388afd2f522b489544d74ca3a6da6c) Thanks [@radandevist](https://github.com/radandevist)! - New binding rule, `docs/rules/table-scroll.md`: on a table page the page scrolls, never the table, which only scrolls sideways. `tableScrollProblems(page)`, in `@radandevist/radan-ui/qa`, checks it on an app's own pages with Playwright.

### Patch Changes

- [#192](https://github.com/radandevist/radan-ui/pull/192) [`aa2566a`](https://github.com/radandevist/radan-ui/commit/aa2566acd8388afd2f522b489544d74ca3a6da6c) Thanks [@radandevist](https://github.com/radandevist)! - New binding rule, `docs/rules/choosing-in-a-list.md`: choosing in a list that can grow is a server search with chips, never a list of checkboxes.

- [#179](https://github.com/radandevist/radan-ui/pull/179) [`a7d2385`](https://github.com/radandevist/radan-ui/commit/a7d2385da8f7ef323168360b3456c278e615a164) Thanks [@radandevist](https://github.com/radandevist)! - Document the options of `PhoneTopBar`, `ResponsiveMenu`, `PageBack`, `Sheet`, `Disclosure`, `Collapse` and the TanStack adapter in their contracts, so the docs site can show the explanations; their part types are now exported.

- [#184](https://github.com/radandevist/radan-ui/pull/184) [`f9d7a96`](https://github.com/radandevist/radan-ui/commit/f9d7a96e3ac91462e69684531f12c17ed5e75161) Thanks [@radandevist](https://github.com/radandevist)! - Document the options of the `Bone` family and `LoadGuard` in their contracts, so the docs site can show the explanations; `BoneTextLine` and `LoadGuard` option types are now exported.

- [#188](https://github.com/radandevist/radan-ui/pull/188) [`64d3e09`](https://github.com/radandevist/radan-ui/commit/64d3e0909c0abcbe5484ce6acd4f818c3c9dd3a6) Thanks [@radandevist](https://github.com/radandevist)! - Page transitions: a popstate that keeps the URL, or a real swipe after a back that did nothing, no longer leaks into the next navigation; `markAppTraversal` and `markBackToParent` return a token that `clearMarks` and `clearBackToParent` now act on (called with no token they still do nothing).

- [#189](https://github.com/radandevist/radan-ui/pull/189) [`8a899a4`](https://github.com/radandevist/radan-ui/commit/8a899a4bdc107e461f86267010994273a084709f) Thanks [@radandevist](https://github.com/radandevist)! - Binding rules: add the page-skeleton, morph (Motion) and detail-page back-arrow rules to `docs/rules`.

## 0.27.3

### Patch Changes

- [#176](https://github.com/radandevist/radan-ui/pull/176) [`6381667`](https://github.com/radandevist/radan-ui/commit/6381667d780e937676ec47c32605549f3fada6fe) Thanks [@radandevist](https://github.com/radandevist)! - Document the options of `Card`, `DataRow`, `RecordList`, `DataTable`, `SplitBar`, `Toast` and `AppState` in their contracts, so the docs site can show the explanations; the web entry now also exports the `ToastData` type.

## 0.27.2

### Patch Changes

- [#172](https://github.com/radandevist/radan-ui/pull/172) [`711395e`](https://github.com/radandevist/radan-ui/commit/711395eba234210fe4052dec0f5e9af461055cd9) Thanks [@radandevist](https://github.com/radandevist)! - Document the options of `Input`, `Stepper`, `Slider`, `Tabs` and `Callout` in their contracts, so the docs site can show the explanations.

## 0.27.1

### Patch Changes

- [#170](https://github.com/radandevist/radan-ui/pull/170) [`b93702d`](https://github.com/radandevist/radan-ui/commit/b93702dfdeef253d562066148c9a4abe244d3062) Thanks [@radandevist](https://github.com/radandevist)! - Document every `Button` option in its contract, so the docs site can show the explanations.

## 0.27.0

### Minor Changes

- [#166](https://github.com/radandevist/radan-ui/pull/166) [`1201d49`](https://github.com/radandevist/radan-ui/commit/1201d49292d057ffd9a02358fd8698302a3ecfa2) Thanks [@radandevist](https://github.com/radandevist)! - Breaking look: `Collapse` is faster and no longer blocks clicks. Every open and every close now takes about 240 ms in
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

## 0.26.0

### Minor Changes

- [#162](https://github.com/radandevist/radan-ui/pull/162) [`92462c1`](https://github.com/radandevist/radan-ui/commit/92462c193b006816f83432decdf84807de919038) Thanks [@radandevist](https://github.com/radandevist)! - Breaking look: form fields are taller. `Input`, its skeleton, the framed `Stepper` (`Stepper.Frame`) and its skeleton are
  now 44 px tall on a phone and 40 px from the `md` width up (they were 36 px, the frame 44 px on a phone). On native they
  are 44 px everywhere. Text size, corners, padding, buttons, the unframed `Stepper`, textareas, menus and tabs do not
  change. The
  library now sets two heights (`h-11 md:h-10`), so a height class of yours replaces only its own half: `h-9` alone gives
  36 px on a phone and still 40 px from `md`, and so does `max-md:h-9`. Write `h-9 md:h-9` to pin one height. Check your
  screens for fields in a row beside 36 px buttons, and for your own controls drawn like a field (a select trigger, a date
  field): they do not follow by themselves.

## 0.25.0

### Minor Changes

- [#160](https://github.com/radandevist/radan-ui/pull/160) [`ff0067a`](https://github.com/radandevist/radan-ui/commit/ff0067a1ef970d9f1f876e8aa9c15404cebd1d21) Thanks [@radandevist](https://github.com/radandevist)! - New `RecordList`, the ready-made phone list for table data, on web and native. One bordered frame with a hairline
  between rows; each `RecordList.Item` holds a `RecordList.Title` (one line, cut with an ellipsis), a `RecordList.Status`
  (a pill, never cut) and `RecordList.Details` (muted, two lines at most). Give an item `onPress` and the whole row is one
  button (at least 44 px tall, visible keyboard focus, hover on web, pressed feedback on native). Every part has its
  skeleton. Use it inside `DataTable.Cards` for a table's phone view, or on its own; `DataTable.Cards` still takes your own
  cards too.

### Patch Changes

- [#157](https://github.com/radandevist/radan-ui/pull/157) [`eb8fe2e`](https://github.com/radandevist/radan-ui/commit/eb8fe2ea73237d8bf702bc1ac842660e584ce8ce) Thanks [@radandevist](https://github.com/radandevist)! - `Stepper`: « − » is disabled while the value is empty (`NaN`); it used to set the minimum. « + » still starts it. Native:
  in a `Stepper.Frame`, the focus ring no longer shows around « − » and « + » after an edit or a press.

## 0.24.1

### Patch Changes

- [#151](https://github.com/radandevist/radan-ui/pull/151) [`4756072`](https://github.com/radandevist/radan-ui/commit/47560725b0a931d5cc9a5fd138827bafdf1f9808) Thanks [@radandevist](https://github.com/radandevist)! - Native `Input` and unframed `Stepper` value: the field is now a box (a View) around the TextInput, and the hairline and the focus / invalid rings are drawn on the box. On Android, a box-shadow change on the TextInput rebuilt its background and put the EditText theme padding back. After a tap, the text lost its start padding and was cut, and it stayed that way after blur ([#150](https://github.com/radandevist/radan-ui/issues/150)).
  
  The app's layout classes (`w-*`, `m-*`, `flex-*`, `self-*`, …), its visibility classes (`hidden`, `invisible`, `opacity-*`) and its `shadow-*` / `ring-*` now go to the box. `rounded-*`, `size-*` and `aspect-*` go to both; the rest stays on the TextInput. An app's `focus:ring-*` is ignored: the library draws the focus ring.
  
  `cn` now knows the `rounded-input` radius: an app's `rounded-*` on an `Input` replaces it instead of both being kept.
  
  The native theme now re-emits `ring-*`, `inset-ring-*`, `inset-shadow-*` and `ring-offset-*` alpha colours too (`ring-ring/30` was dropped to the label colour, so the focus ring of `Input` and `Stepper` was not drawn).

## 0.24.0

### Minor Changes

- [#153](https://github.com/radandevist/radan-ui/pull/153) [`6e2871b`](https://github.com/radandevist/radan-ui/commit/6e2871b320d5be508a2cceee4457773912998de0) Thanks [@radandevist](https://github.com/radandevist)! - Stepper: press-and-hold on − / + repeats the step with acceleration (web and native), and a pointer press at a bound no longer focuses the value field (the phone keyboard opened).

## 0.23.0

### Minor Changes

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native ErrorState, EmptyState and the five ready-made error screens (`NotFoundState`, `ForbiddenState`, `ServerErrorState`, `LoadErrorState`, `OfflineState`): the same parts as the web, the pictograms drawn without svg, an alert announced when it appears (a polite live region for offline), `Details` as a row that folds the raw error, and the empty state's two sizes.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Callout: one accessible note that reads the tone in words then the text; the tone colours the glyph.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Collapse: the room's height (`y`) or width (`x`) animates with LayoutAnimation, closed it stays mounted but hidden from the screen reader and not touchable, and it opens and closes at once under the OS reduce-motion setting.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native DataRow (`@radandevist/radan-ui/data-row` on React Native): the same parts and skeletons as the web row, hairlines between divided rows, tabular values.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Disclosure: the same parts as the web (Group, Trigger, Heading, Icon, Label, Meta, Content), a button announced with its expanded state, the content in the native Collapse, and the row skeletons.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Input (a TextInput with the web field's look): `type` picks the keyboard, focus ring, invalid and disabled states, the muted placeholder, and `nativeID` / `accessibilityLabelledBy` to tie it to a visible label. Its props type is `InputNativeProps`; the contract now exports `InputFieldProps`, the props both platforms share. On native `invalid` is visual only (React Native has no invalid accessibility state): give the error in words through `accessibilityHint` or the label. `type="date"` is a plain text field on native (no picker yet).

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native page transitions: `PageBack` (44 px, guarded, the Android back button mapped to it) with its skeleton, and `PageStack`, the web's iPhone and Material styles played with Animated for an app that keeps its own navigation (`resolveTransitionStyle` for `auto`, no slide under reduced motion, the leaving screen drawn over the one it reveals on an iPhone back). The stack keeps the last 5 screens mounted and hidden, so a back reveals the earlier screen with its scroll and state; a back during a push plays it back from where it is; `useIsCurrentScreen` tells a screen's parts whether it is the current one.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native PhoneTopBar: the bar under the status bar (the safe area's inset), the menu button that gives its place to the screen's back arrow, the one-line title, the actions slot pages fill with `PhoneTopBar.Action`, the scrolled hairline (`scrolled`, native only) and the skeleton in the bar's own box. The Android back button calls the arrow's `onBack`.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native ResponsiveMenu: always the bottom sheet on native (the native Sheet), the same parts as the web, 52 px options announced as menu items with their selected and disabled state, the label cut on one line while the meta never shrinks, and the option skeletons.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - New `Sheet.Header` part (web and native): the title row and the description stay on top while the rest of the sheet scrolls. On the web it is sticky; on native it is drawn above the scroll view, next to the handle. The whole header is one swipe zone: a pull down anywhere in it closes the sheet (native: past a 4 px slop when it starts on a control), and its ✕ keeps its tap. `ResponsiveMenu` puts its title and subtitle there. `Title` / `Description` outside a header still work and scroll with the body. Make it a direct child of `Sheet.Content`: on native a deeper one scrolls in place, with a dev warning.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Sheet: a transparent Modal with the surface rising from the bottom (320 ms in, 200 ms out, played to its end before the Modal goes), the backdrop, the grab handle, a swipe down on the handle, title or description, Android Back and VoiceOver's escape gesture to close, the bottom safe area from the app's SafeAreaProvider, a plain fade under the OS reduce-motion setting, and the toast stack drawn in the sheet's window while it is open. Same parts as the web (Trigger with `render`, Content, Title, Description, Close).

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add `Slider`, web and React Native: drag the thumb or tap the track to pick a number by step, with `Slider.Track`, `Slider.Range`, `Slider.Thumb`, an optional scale of `Slider.Marks` / `Slider.Mark` (ticks, taller labelled main ones) and `Slider.Skeleton`. Keyboard on the web (arrows, Page Up / Down, Home / End), an adjustable for VoiceOver and TalkBack on native, the spoken value from `format` ("100 %").

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native SplitBar: proportional segments, the outlined empty track, the legend dot, and one accessible node reading each name with its whole-percent share (the same shares as on the web).

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Stepper: − / + with 44 px touch targets, the typed value as an adjustable the screen reader steps, the shared parse and format (a French "1,5"), invalid text kept as typed, Stepper.Frame with Stepper.Unit, and the skeletons.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Tabs: a sideways-scrolling tablist in the underline (page content) or segmented (drawer, modal, panel) look, tabs announced with their selected state, counts, panels and skeletons.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Add the native Toast and Toaster: a system-notification card, full width less 12 px a side, dropping in under the status bar; `toast()` with `success` / `error` / `warning` / `info` / `loading`, replace in place by `id`, `dismiss`, and sonner's `onDismiss` / `onAutoClose`; a stack like sonner's (newest in front, `visibleToasts` behind), swipe up or sideways and timeout to dismiss (a finger on a card holds its time), drawn over an open native Sheet, each toast announced to the screen reader, reduced motion respected, and the skeletons. The web's `ToasterProps` now lives in `toast.web.tsx` (same export, same shape); the shared props are `ToasterBaseProps`.

### Patch Changes

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native bones stop pulsing while the OS asks for reduced motion (and follow the setting live), as the web bones already do.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native `Card.Title` sits on its 20 px line, the height of its skeleton (it had React Native's default line height).

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native: alpha colours (`bg-foreground/10`, `bg-black/35`, `text-x/70`, `border-x/10`…) now paint on the device. The native theme re-emits those utilities with both color-mix weights; Metro's JSON hand-off turned the missing one into `null` and react-native-css dropped the colour (blank skeletons, no sheet scrim, untinted toast tiles).

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native theme: alpha colours also paint for `border-x/y/t/r/b/l-`, `outline-`, `fill-`, `stroke-` and `shadow-` colours, and for the `/12.5`, `/[0.35]` and `/[35%]` modifiers. docs/rules/mobile-native.md lists what is covered and what is not.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Collapse on `x`: only the width animates. The room keeps its height while it closes and drops it once the close has landed; an open gives it back at once, then animates the width.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Collapse: a closed `x` room has no height either. Its content was measured at the 0 px width, wrapped a word per line, and the invisible room pushed everything after it off the screen.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native DataRow: a row with a hint stays compact (the hint inherited the list's line height, multiplied to 240 px), and a long label is cut with its mark kept beside it instead of drawn over the value.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Input and Stepper value: an app's own `px-*` / `py-*` no longer bring back Android's theme padding. Every padding edge is made physical after the className resolves.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Input and Stepper value: the text is no longer cut at the top on Android. Their text boxes set the padding edges Android reads (it ignored `padding-inline` / `padding-block` and put the EditText theme padding back), with no font padding and the text centred.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native DataRow list and Disclosure row: the container Views carry no type classes any more, so an app's own Text inside them (`text-xs` in `DataRow.Mark`, a Text in a row) keeps its normal line height.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Sheet: the handle, title and description take the touch at the down, so swiping the sheet down works on Android phones. The title gives way to a `Sheet.Close` composed beside it in a row, as on the web.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Sheet: after a scroll, a close and a reopen, a downward swipe on the title or description drags the sheet again.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Sheet: a swipe up from the title or description scrolls a long sheet again. Only the handle takes the touch at the down; the title and description drag the sheet on a downward move while the list is at its top.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Slider: a finger landing on the thumb grabs it at once (a still press changes nothing), so dragging the thumb does not depend on a move claim. Elsewhere on the track, a tap or a sideways drag works as before.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Slider: a vertical first move from the thumb changes and commits nothing. A thumb drag keeps the native scroll view blocked, so it keeps following the finger when it drifts vertically. A vertical swipe that starts within 22 pt of the thumb does not scroll the page.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Document the native styling pitfalls (line heights in px, no inheritance or child selectors) and how to wire an svg icon into `DataRow.Icon` / `Callout.Icon` on React Native (`docs/rules/mobile-native.md`).

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Toast: the warning glyph is a triangle and the error glyph an octagon, as on the web. A card with an action is 94 px tall, so the 44 px chip no longer covers the corner time.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Toast: the warning « ! » is drawn, its dot 2 px clear of the triangle's base. The triangle and octagon corners are rounded.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Keep the code shared between components (Collapse inside Disclosure, the bones inside every skeleton) in its platform's folder (`dist/web/_chunks`, `dist/native/_chunks`), so an app's `@source` on `dist/web` or `dist/native` generates their classes.

- [#148](https://github.com/radandevist/radan-ui/pull/148) [`565d1e8`](https://github.com/radandevist/radan-ui/commit/565d1e86a7fcef0e0fdeb8ea6325d43de129f579) Thanks [@radandevist](https://github.com/radandevist)! - Native Sheet inside a `PageStack`: its Modal (a window over every screen) hides while its screen is not the current one (at once, on the push's first frame, with no exit animation), and comes back still open when a back returns to that screen, its contents remounted (uncontrolled field text and its inner scroll start fresh).

## 0.22.0

### Minor Changes

- [#135](https://github.com/radandevist/radan-ui/pull/135) [`9dc2a57`](https://github.com/radandevist/radan-ui/commit/9dc2a57314ca01c19b5a3e7a8b3fdb26e8442037) Thanks [@radandevist](https://github.com/radandevist)! - Add `Disclosure` (web; `Disclosure.Group`, `Disclosure.Trigger`, `Disclosure.Heading`, `Disclosure.Icon`, `Disclosure.Label`, `Disclosure.Meta` with `Disclosure.Meta.Icon`, `Disclosure.Content`, and their skeletons): a fold row — muted 20 px icon, semibold label, 13 px meta on the right (`tone="warning"` for points to check, said in words by `Meta.Icon label`), a chevron that turns when open — whose content folds open below in `Collapse`. Controlled (`open` + `onOpenChange`) or not (`defaultOpen`); a native button with `aria-expanded` / `aria-controls`, the content a region named by the label. `Disclosure.Group` stacks rows with the library hairline; `Disclosure.Heading` gives a section that does not fold (always open) the same row look; `render={<section />}` changes the root element. On a short row a muted meta is cut first, a warning meta is never cut (the label is).

## 0.21.0

### Minor Changes

- [#132](https://github.com/radandevist/radan-ui/pull/132) [`078c1b6`](https://github.com/radandevist/radan-ui/commit/078c1b63ac05ebd4f17573659919414ddf55f326) Thanks [@radandevist](https://github.com/radandevist)! - Add `Callout` (web; `Callout.Icon`, `Callout.Text`, `Callout.Skeleton`): a short inline note, `warning` or `info`, with the DataRow / ResponsiveMenu row sizes (15 px text on a 20 px line, 20 px icon 14 px from the text). The icon takes the tone; its `label` says the tone in words, so colour is never the only signal.

- [#132](https://github.com/radandevist/radan-ui/pull/132) [`078c1b6`](https://github.com/radandevist/radan-ui/commit/078c1b63ac05ebd4f17573659919414ddf55f326) Thanks [@radandevist](https://github.com/radandevist)! - Add `DataRow` (web; `DataRow.List`, `DataRow.Label`, `DataRow.Icon`, `DataRow.Mark`, `DataRow.Hint`, `DataRow.Secondary`, `DataRow.Value`, each with its skeleton): a label–value row in a `dl`, with the ResponsiveMenu sheet option's values (15 px text, 20 px muted icon 14 px from the text, 13 px muted secondary value) and a semibold tabular value. The label's text is one line cut with an ellipsis; a `DataRow.Mark` (a legend dot) after it is never cut; a `DataRow.Hint` is a 12 px muted line under it. `DataRow.List variant`: `divided` (default, hairline between rows) or `plain`.

- [#119](https://github.com/radandevist/radan-ui/pull/119) [`dfc2ad4`](https://github.com/radandevist/radan-ui/commit/dfc2ad4fc27b09ff4bcf49a769e098f9daa80ac4) Thanks [@radandevist](https://github.com/radandevist)! - `DataTable` now has a fluid column, a row height and an optional keyboard grid. A column without `width` takes the space the others leave (at least 160 px). `rowHeight` (44, 48, 52 or 56) sets the height of rows and group heads; 48 stays the default. `navigation="grid"` makes the table an ARIA grid (name it with `aria-label` on `DataTable.Table`; the headers are its column headers) with one cell as the tab stop: the arrow keys, Home and End move between cells, and Enter still belongs to the row. Controls inside cells keep their own Tab stops and arrows. Tables that use none of these look and behave as before.

- [#127](https://github.com/radandevist/radan-ui/pull/127) [`7e69332`](https://github.com/radandevist/radan-ui/commit/7e69332721668f8093c72a749eccb56527eb23bb) Thanks [@radandevist](https://github.com/radandevist)! - New `ResponsiveMenu` (`@radandevist/radan-ui/responsive-menu`, web): one choice menu that is a bottom sheet below `md` and a dropdown from `md`. Compose `ResponsiveMenu.Trigger` and `ResponsiveMenu.Content` with `Title`, `Subtitle`, `Heading`, `Separator` and `Option` (`Option.Icon`, `Option.Label`, `Option.Meta`); the checked option is ringed in the sheet and carries a check, a disabled one is dimmed. The sheet swipes down, closes on Escape or a backdrop tap, and traps focus. `Option` and its parts (`Icon`, `Label`, `Meta`) have a `.Skeleton`. `Content` takes the required `title` that names the sheet and the dropdown.

- [#131](https://github.com/radandevist/radan-ui/pull/131) [`88affae`](https://github.com/radandevist/radan-ui/commit/88affaea58ad5c2c5aa89129571a224224f59a72) Thanks [@radandevist](https://github.com/radandevist)! - New `Sheet` (`@radandevist/radan-ui/sheet`, web): the bottom sheet on its own, the one `ResponsiveMenu` uses below `md`. Controlled with `open` / `onOpenChange`; compose `Sheet.Trigger` and `Sheet.Content` (required `title` that names it, `maxHeight`, `closeLabel`) with `Sheet.Title`, `Sheet.Description` and any content. It swipes down, closes on Escape or a backdrop tap, traps focus and returns it to the trigger.

- [#132](https://github.com/radandevist/radan-ui/pull/132) [`078c1b6`](https://github.com/radandevist/radan-ui/commit/078c1b63ac05ebd4f17573659919414ddf55f326) Thanks [@radandevist](https://github.com/radandevist)! - Add `SplitBar` (web; `SplitBar.Segment`, `SplitBar.Legend`, `SplitBar.Skeleton`): a thin bar split into proportional segments in the chart tones (`chart-1` … `chart-4`), and the matching legend dot for a row's label. An explicit list (`role="list"`) to screen readers: each segment reads its name and its share, in whole percents that add up to 100 (a share under 1 % reads "< 1 %"), in the required `locale`. Zero, negative and non-finite values are skipped; a share under 1 % keeps 4 px; nothing to split shows an outlined empty track. Segments must be direct children (or in arrays / fragments): one wrapped in another component is dropped, with a warning in development.

- [#126](https://github.com/radandevist/radan-ui/pull/126) [`347168f`](https://github.com/radandevist/radan-ui/commit/347168f6e347126829acef211c14caecc7e25e1a) Thanks [@radandevist](https://github.com/radandevist)! - Add `Stepper` (`Stepper.Decrement`, `Stepper.Value`, `Stepper.Increment`, `Stepper.Skeleton`): a quantity stepper with 40 px − / + buttons, a typed value, min/max/step.

- [#130](https://github.com/radandevist/radan-ui/pull/130) [`8eb995d`](https://github.com/radandevist/radan-ui/commit/8eb995ddcb9f6488dc83c565a78f8fbf4012a19d) Thanks [@radandevist](https://github.com/radandevist)! - `Stepper` covers the in-frame number field too: `Stepper.Frame` (value · − · + inside the Input's frame) with `Stepper.Unit` (suffix, spoken in `aria-valuetext`), `Stepper.Skeleton.Frame`, a `parse` / `format` pair (French decimal comma), `snap={false}` (typed precision kept), `onEmpty` / `onInvalid`, `invalid` on `Stepper.Value`, a step derived from the value's decimals when no `step` is given, a typed number passed to the form as typed (clamped on blur, kept while `invalid`), `sanitize`, and `Stepper.Value` passing the input's own props through (id, name, placeholder, aria-describedby, onBlur, onKeyDown, ref…). Aimed at replacing ShopKartOS's `StepInput`, `NumberStepper` and `QuantityStepper`.

- [#132](https://github.com/radandevist/radan-ui/pull/132) [`078c1b6`](https://github.com/radandevist/radan-ui/commit/078c1b63ac05ebd4f17573659919414ddf55f326) Thanks [@radandevist](https://github.com/radandevist)! - Add the categorical chart tokens `chart-1` (blue), `chart-2` (amber), `chart-3` (violet) and `chart-4` (pink), light and dark, bridged to Tailwind (`bg-chart-1`, `text-chart-2`…). They are graphics colours with no status meaning (split-bar segments, legend dots, charts): every light value keeps at least 3:1 on `background`, `card` and `popover`.

### Patch Changes

- [#132](https://github.com/radandevist/radan-ui/pull/132) [`078c1b6`](https://github.com/radandevist/radan-ui/commit/078c1b63ac05ebd4f17573659919414ddf55f326) Thanks [@radandevist](https://github.com/radandevist)! - Skeleton bones (web) stop pulsing under `prefers-reduced-motion`: `Bone` and everything built on it (`BoneLine`, `BonePill`, `BoneText`, every `<Component>.Skeleton`) now carry `motion-reduce:animate-none`.

## 0.20.0

### Minor Changes

- [#114](https://github.com/radandevist/radan-ui/pull/114) [`4777dc3`](https://github.com/radandevist/radan-ui/commit/4777dc38bd873e59bf2f85f74f82e9014969c9c7) Thanks [@radandevist](https://github.com/radandevist)! - Add the ready-made error screens to `@radandevist/radan-ui/app-state`: `NotFoundState`, `ForbiddenState`, `ServerErrorState`, `LoadErrorState` and `OfflineState`, ShopKartOS's pictogram and tone pairings with the text and actions passed as children (no i18n, router or fetch). A not-found screen carries no retry button. New rule `docs/rules/error-and-empty-states.md`.

### Patch Changes

- [#117](https://github.com/radandevist/radan-ui/pull/117) [`3e2cf7e`](https://github.com/radandevist/radan-ui/commit/3e2cf7eb4d4b8f7f61c68037179bc2a017e6a734) Thanks [@radandevist](https://github.com/radandevist)! - Fix `DataTable` header and totals drifting from the rows when the rows are scrolled sideways or the header is scrolled by the browser (click or focus on a clipped header).

## 0.19.0

### Minor Changes

- [#110](https://github.com/radandevist/radan-ui/pull/110) [`38ab3ca`](https://github.com/radandevist/radan-ui/commit/38ab3ca20105f3583aa8fa515e98ce9edef2dd4d) Thanks [@radandevist](https://github.com/radandevist)! - Add `BoneTextLine` (`@radandevist/radan-ui/bone-text-line`), ShopKartOS's `TextLineBone`: a text bone inside the real line box of its text size (box xs 16, sm/md 20, lg 24, xl 28, title 32 px; bar 12, 14, 16, 20, 20, 28 px), so stacked lines keep the gap real text has. `width` is a Tailwind class or a number of px. The Card Title/Description, Toast label/title/description/time and Tabs label/count skeletons now use it in place of their hand-made `h-lh` boxes, with the same geometry.
  
  Deprecated: `BoneLine` (no line box, stacked lines touch). Use `BoneTextLine`; `BoneLine` stays until the next major, unchanged.

### Patch Changes

- [#113](https://github.com/radandevist/radan-ui/pull/113) [`224af6f`](https://github.com/radandevist/radan-ui/commit/224af6f88a38fbb71037bd6189ef5d88fb85b28a) Thanks [@radandevist](https://github.com/radandevist)! - Fix `Button`: a busy button never changes size. `aria-busy` (passed by the app) now means the same as `loading` (spinner, no pointer events, focus kept). With an icon in the label the spinner takes the icon's slot (same glyph size, text stays); without one the label is kept transparent (it stays in the accessibility tree) under a centred spinner. The native Button keeps the label's box while loading.

## 0.18.0

### Minor Changes

- [#108](https://github.com/radandevist/radan-ui/pull/108) [`e9c771e`](https://github.com/radandevist/radan-ui/commit/e9c771e23fad521996972a855a691e39c56f491f) Thanks [@radandevist](https://github.com/radandevist)! - New `Tabs` compound, web only, promoted as is from ShopKartOS: `Tabs` (root, `value` / `onValueChange`), `Tabs.List` (`variant="underline"` by default, or `"segmented"`; the variant reaches every tab by context), `Tabs.Tab` (icon and label as children), `Tabs.Count` (shows what it is given, 0 included; leave it out to show none), `Tabs.Panel`. Underline is for a page's main content (44 / 36 px), segmented for a closed surface such as a drawer, modal, panel or menu (40 / 30 px). A tab is a button by default; `render={<a href="…" />}` or your router's `Link` makes it a link with the same look and keyboard. `Tabs.List.Skeleton`, `Tabs.Tab.Skeleton`, `Tabs.Tab.Label.Skeleton` and `Tabs.Count.Skeleton` mirror both looks.
  
  ```tsx
  <Tabs value={tab} onValueChange={setTab}>
  	<Tabs.List variant="segmented">
  		<Tabs.Tab value="open">
  			<IconBox />
  			Open
  			<Tabs.Count>3</Tabs.Count>
  		</Tabs.Tab>
  		<Tabs.Tab value="done" render={<a href="/done" />}>
  			Done
  		</Tabs.Tab>
  	</Tabs.List>
  </Tabs>
  ```

- [#105](https://github.com/radandevist/radan-ui/pull/105) [`ffca38d`](https://github.com/radandevist/radan-ui/commit/ffca38d172ba71a0e92eaa2e8bc9efe41fa391f4) Thanks [@radandevist](https://github.com/radandevist)! - `Toast` is now a real compound component, web only: `Toast` (surface, `type` picks the tone and the role: `alert` for `error` / `warning`, `status` otherwise), `Toast.Icon` (the 40 px tile, the type's glyph or your children), `Toast.Content`, `Toast.Label`, `Toast.Title`, `Toast.Description`, `Toast.Time`, `Toast.Action`. It paints the same look as the toasts of `Toaster` (same tile, same type scale); `Toast.Skeleton` mirrors it part by part (`Toast.Icon.Skeleton`, `Toast.Label.Skeleton`, `Toast.Title.Skeleton`, `Toast.Description.Skeleton`, `Toast.Action.Skeleton`, inside `Toast.Content.Skeleton`), each text bone in a box of the real line height. `Toast.Skeleton` with no children still shows icon, label and title.
  
  ```tsx
  <Toast type="error">
  	<Toast.Icon />
  	<Toast.Content>
  		<Toast.Label>Error</Toast.Label>
  		<Toast.Title>Saving failed</Toast.Title>
  	</Toast.Content>
  	<Toast.Action>Retry</Toast.Action>
  </Toast>
  ```

## 0.17.0

### Minor Changes

- [#103](https://github.com/radandevist/radan-ui/pull/103) [`e492817`](https://github.com/radandevist/radan-ui/commit/e4928178e5d2d1b170b3b9e90a6b0e3de5e2d37f) Thanks [@radandevist](https://github.com/radandevist)! - Add `Card.Title`, `Card.Description` and `Card.Footer`, each with its `.Skeleton`, on web and native.

- [#102](https://github.com/radandevist/radan-ui/pull/102) [`a043d0c`](https://github.com/radandevist/radan-ui/commit/a043d0c7714333d65f2009aed155e92d0495ca31) Thanks [@radandevist](https://github.com/radandevist)! - Add `@radandevist/radan-ui/collapse`, the shared appear / disappear animation, extracted from ShopKartOS with the same timings, curve and DOM.
  
  `<Collapse open axis="x" | "y" from="left" | "right" onClosed>` animates a `0fr` to `1fr` grid track: opening, the room opens then the content fades in, slides back and unblurs; closing, the content goes first. Closed, it stays mounted but is `inert` and `aria-hidden`. `prefers-reduced-motion` removes the slide and the blur and makes every transition 1 ms (`onClosed` still fires). Give back a different gap with `className="[--collapse-gap:4px]"`.
  
  ```tsx
  import { Collapse } from '@radandevist/radan-ui/collapse';
  
  <Collapse open={hasFilter} axis="y">
  	<FilterCard />
  </Collapse>;
  ```
  
  Web only for now. No new dependency.

## 0.16.0

### Minor Changes

- [#97](https://github.com/radandevist/radan-ui/pull/97) [`e91e88c`](https://github.com/radandevist/radan-ui/commit/e91e88c54d97167a23211b4031b1673ca81c5318) Thanks [@radandevist](https://github.com/radandevist)! - Add `DataTable` (`@radandevist/radan-ui/data-table`), the list table promoted from ShopKartOS as-is: a compound component with a pinned header (sort, optional drag-and-drop of headers), a pinned first column, a pinned totals row, sideways scrolling at the edges, `Row` / `Cell`, `Group` (a head row and its lines in an inset, an optional closing foot), `Empty`, the caller's cards below `md` (`Cards`) and `DataTable.Skeleton`. The columns, the labels, the sort state and the cards come from the app: no i18n, no fetching, no router, no table library.

### Patch Changes

- [#100](https://github.com/radandevist/radan-ui/pull/100) [`08bb973`](https://github.com/radandevist/radan-ui/commit/08bb973ada29fd93b8f474f7bcb495ba76aace1a) Thanks [@radandevist](https://github.com/radandevist)! - Accept react-native-css 4 prereleases as an optional peer, so npm installs with nativewind 5.0.0-rc.2 resolve.

## 0.15.0

### Minor Changes

- [#94](https://github.com/radandevist/radan-ui/pull/94) [`dd8f073`](https://github.com/radandevist/radan-ui/commit/dd8f07374213b7e14ae14cf1d0c37b27f11b2383) Thanks [@radandevist](https://github.com/radandevist)! - Add `@radandevist/radan-ui/app-state`, the shared error and empty screens, extracted from ShopKartOS with the same look and DOM.
  
  `ErrorState` (pictogram, title, description, actions, technical details) and `EmptyState` (pictogram, title, text, actions, `size="default" | "compact"`) are compound components: compose the parts you need. Every text, icon, tone and action comes from the caller, so each app keeps its own translations and routing — no i18n, no router, no fetch, no icon dependency (the disclosure chevron is an inline SVG).
  
  ```tsx
  import { EmptyState } from '@radandevist/radan-ui/app-state';
  
  <EmptyState>
  	<EmptyState.Pictogram icon={IconTruckDelivery} />
  	<EmptyState.Title>{t('empty.forwarders')}</EmptyState.Title>
  	<EmptyState.Text>{t('empty.forwarders-text')}</EmptyState.Text>
  	<EmptyState.Actions>
  		<Button className="h-11 md:h-9" onClick={openCreate}>
  			{t('empty.add')}
  		</Button>
  	</EmptyState.Actions>
  </EmptyState>;
  ```
  
  Web only for now, and exempt from the skeleton files: a terminal state never loads. The visual-consistency rule now records the ShopKartOS aspect as the shared look (one family, three documented scales).

## 0.14.1

### Patch Changes

- [#90](https://github.com/radandevist/radan-ui/pull/90) [`1347fd1`](https://github.com/radandevist/radan-ui/commit/1347fd1d709e3f12dbc8a2518fdd93c282b2490c) Thanks [@radandevist](https://github.com/radandevist)! - Fix: one view transition per navigation when the early skeleton is already shown. With a slow root `beforeLoad`, the 80 ms early offer starts the navigation's transition; the router's own pending offer, arriving while that transition's update callback is still deferred, started a second `document.startViewTransition` for the same navigation. Once that swap has already played the navigation's transition, the router's pending offer and the commit after it are now plain updates (when no early offer played it, the router's pending offer is that transition). The guard now sits in the adapter's `router.startViewTransition` wrapper, which every path traverses, so it also holds on browsers without view-transition `types` (Safari 18.0/18.1, Chrome 111–124), where the router never calls `types`; `types` now only hands the decision back. Visible change on those browsers: below `md` the configured page animation (push/back/fade) now plays there too instead of the browser's default cross-fade, and from `md`, with style `none` or reduced motion, nothing plays (as on other browsers); not yet checked on a real old Safari/Chrome. Covered by the real-router contract test with a deferred callback and the same test with `CSS.supports: false`; the stale-offer, immediate-skeleton, exit-before-back-page, load-guard and online/visibility rules are unchanged.

## 0.14.0

### Minor Changes

- [#85](https://github.com/radandevist/radan-ui/pull/85) [`190b318`](https://github.com/radandevist/radan-ui/commit/190b3184135df58ab53dc5100507e050fb050117) Thanks [@radandevist](https://github.com/radandevist)! - New: the load guard, `@radandevist/radan-ui/load-guard` (web only, no router import, no new dependency). ShopKartOS's "a page never stays on its skeleton" nets, ported as they are.
  
  - **`watchLoad(router, now?)`**: a load pending for 15 s, or a router idle with a page still pending, is revalidated once (`router.invalidate()`); checked every 3 s, when the tab becomes visible and when the network returns. Returns what stops it.
  - **`withLoadTimeout(inner, { isLoaderCall, limitMs? })`**: a call `isLoaderCall` accepts that gets no answer in 20 s fails with `Error('load_timeout')`. The caller's abort signals are chained by hand (no `AbortSignal.any`) and a caller's own abort keeps its own error. `isLoaderCall` has **no default**: which calls are loaders is the app's decision.
  - **`isServerFnGet`**: ShopKartOS's test, a GET to `/_serverFn/` without the `x-no-load-timeout` header (`NO_LOAD_TIMEOUT`, for a GET that is an action). **`isLoadTimeout(error)`** for a query layer's retry policy. Constants `PENDING_LIMIT_MS`, `FETCH_LIMIT_MS`, `LOAD_TIMEOUT`.
  - **`installLoadGuard(router, { isLoaderCall })`**: browser only, idempotent; wraps `window.fetch`, starts `watchLoad`, returns the undo of both. The library does not touch `import.meta.hot`: in dev call `import.meta.hot?.dispose(undo)`.
  
  Presenting `load_timeout` (French or English copy, the retry button) stays in the app.

- [#84](https://github.com/radandevist/radan-ui/pull/84) [`5fc0557`](https://github.com/radandevist/radan-ui/commit/5fc05573864a4120fd52b36f8bc502989f4594d9) Thanks [@radandevist](https://github.com/radandevist)! - New: the TanStack Router adapter for the page transitions, `@radandevist/radan-ui/page-transition-tanstack-router` (web only; `@tanstack/react-router` is an optional peer, `>=1.170.45 <1.171.0`, tested on the exact 1.170.45), and the phone top bar block, `@radandevist/radan-ui/phone-top-bar`. ShopKartOS's behaviour, ported as it is.
  
  - **`createPageTransitions(options)`** returns `{ routerOptions, install(router), health() }`. Spread `routerOptions` into `createRouter` (`defaultViewTransition`, `defaultPendingMs: 0`, `defaultPendingMinMs: 300`: they travel together) and call `install(router)` after it (browser only, idempotent per router, returns what undoes it). It gives one view transition per navigation (the skeleton's swap is the navigation's transition), the skeleton from the click below `md`, and the rule that a deferred skeleton is never painted once its page committed or a newer navigation took over. State is per router, not module-level. Options: `isTopLevel`, `screenParams` (search params that make one pathname several phone screens), `overlay`.
  - **`health()`** (also on `window.__radanUiPageTransitions`): `earlyOffer` is `untested | ok | no-pending-component | shape-mismatch`. The early skeleton reads the router's private load transaction in one file, with runtime shape checks; an unexpected shape turns it off, reports `shape-mismatch` and warns once in development. A contract test runs against the real pinned router.
  - **`shownPath` / `useShownPath`, `useGoBack(fallback)`, `usePageTitle(title)`**: the page on screen (never the navigation's target), the back arrow's handler, the title a page publishes to the bar.
  - **`PhoneTopBar`** (`.Menu`, `.Back`, `.Title`, `.Actions`, `.Action`, `.Skeleton`, plus `PageTitleProvider`): ShopKartOS's phone header class for class (a parity test compares its DOM with the reference). Define `--header-title-width`. `react-dom` becomes an optional peer (the portalled action slot).
  
  Migration: none for existing imports. To adopt, replace a hand-written adapter (see the README) with `createPageTransitions`.

- [#82](https://github.com/radandevist/radan-ui/pull/82) [`31e235e`](https://github.com/radandevist/radan-ui/commit/31e235e94c5212e627845f01e3c0bfb2f35cb440) Thanks [@radandevist](https://github.com/radandevist)! - Breaking: the page-transition core (`@radandevist/radan-ui/page-transition`) takes ShopKartOS's behaviour verbatim, and gains the motion attribute. Nobody imported the 0.7 module; for a new adopter, the changes are:
  
  - **Marks**: `markAppTraversal`, `markBackToParent` and the browser listeners are ShopKartOS's. `popstate` is always listened to (and `navigate` too where the Navigation API exists, to unset a non-traversal and to learn the browser animated), a mark waits for the next transition with no expiry, and `goBack` is synchronous (it returns nothing for a back, and the parent navigation's promise as it is, with no rollback). `clearMarks` and `clearBackToParent` stay exported as no-ops; the hardened marks come back in a later release.
  - **`directionOf`**: the same-path-and-same-screen check comes before the arrow's `toParent`, so the arrow onto an identical place is `undefined`, no longer `'back'`. `Place` has an optional `screen`, and a different `screen` on the same path is a screen change (index to section a push, section to index a back, section to section a push, replaced in place none). `isTopLevel` is `({ path, screen }) => boolean` (was `(path) => boolean`), and `defaultIsTopLevel` is that shape: at most one path segment and no screen.
  - **`transitionFor('fade', …)`** is `undefined` on iPhone: switching between top-level pages is instant on iOS, and a Material fade-through (outgoing 90 ms, incoming 210 ms with a 0.92 → 1 scale) elsewhere. `page-transition.css` is ShopKartOS's file, with its durations and curves as `--radan-ui-page-*` tokens on `:root` (defaults unchanged).
  - **`guardViewTransitions`**: when `startViewTransition` throws, the fallback object has the two settled fields `{ updateCallbackDone, finished }` only. `viewTransitionRunning()` is exported.
  - **`installPageTransitions`** also applies the stored motion and follows `storage` events and the reduced-motion setting; `writeStyle` also writes the motion attribute.
  - **New**: `<html data-motion>` (`ios | material | none`, `auto` resolved by the platform, reduced motion resolved to `none`) through `applyMotion`, `applyStoredMotion`, `MOTION_SCRIPT` (derived from a function, proven equal to `appliedStyle` on the built package) and `<MotionScript nonce />` (inline script with `suppressHydrationWarning` plus the re-apply after a document swap).
  
  Migration: `goBack({ canGoBack, back, toParent })` keeps its call shape but no longer returns a promise for a back; drop an `await` you relied on to clear a mark. A custom `isTopLevel(path)` becomes `isTopLevel({ path })`.

- [#86](https://github.com/radandevist/radan-ui/pull/86) [`599b0b7`](https://github.com/radandevist/radan-ui/commit/599b0b70a8a7b04ec8a68de1584665050319c7b7) Thanks [@radandevist](https://github.com/radandevist)! - New: the QA tools, `@radandevist/radan-ui/qa` (Node only, never imported by web code). ShopKartOS's `nav-stress`, reusable, and the transition walk that makes a "no behaviour change" refactor provable. How to wire them in an app: `docs/guides/nav-stress.md`.
  
  - **`runNavStress(config)`**: fast taps (router navigate and history Back), every loader delayed, CPU 4x, then asserts what a resting app must never show: a visible skeleton, a router `idle` with a `pending` match, view-transition marks left on `<html>`, a live view transition. Config: `baseUrl`, `launch`, `login`, `routes`, `delayedRequests`, and a few knobs (`seeds`, `rounds`, `ignoreSelector`, `ua`, `taps`, `delayMs`, `screenshotDir`). Returns the runs (`stuck` rounds with a screenshot, the adapter's `earlyOffer` state); an app script maps them to exit 0 (clean) or 1 (stuck).
  - **`QaSetupError`** (exit class 2: the run could not be made, never a green run): thrown when the page exposes no `window.__TSR_ROUTER__`, or when the page transitions adapter reports `shape-mismatch` on `window.__radanUiPageTransitions`.
  - **`runTransitionWalk(config)`**: per scripted navigation (the app's `steps`), the `startViewTransition` count, direction and style, over Android/iOS user agent x Navigation API present/removed x loader delay 0/600 ms. Run it twice on the old build (identical), then on the new one (byte-identical).
  - **`restingProblems(page, { ignoreSelector })`**: the invariants alone.
  
  `playwright-core` (`>=1.60`) is an **optional peer**, imported as types only: the app passes `launch: () => chromium.launch()`. No new runtime dependency.
  
  The catalog gets a real-router demo (`router-demo.html`: TanStack Router, the adapter, the load guard, the phone top bar); radan-ui's CI runs a short fixed smoke and the walk on every PR, the full run nightly and on adapter/core PRs.
  
  Migration: none (new subpath).

## 0.13.0

### Minor Changes

- [#78](https://github.com/radandevist/radan-ui/pull/78) [`37fffee`](https://github.com/radandevist/radan-ui/commit/37fffeefa5f914a3fff205b969a983375f38da5c) Thanks [@radandevist](https://github.com/radandevist)! - Breaking: `Card` takes the ShopKartOS "double wall" shape, web and native. The frame is `bg-card` with a 4 px inset, the 14 px radius and the hairline ring; `Card.Header` is a 28 px row (`px-3 pt-1 pb-2`) holding `Card.Header.Heading` (a `Card.Header.Icon` and a `Card.Header.Label` in 12 px medium capitals) and any action after it; `Card.Body` is the inner panel (`bg-background`, 1 px `border`, `p-4`, 12 px radius), no longer a flex column with a gap. New token `--radan-ui-card-body-radius` and the `rounded-card-body` utility. `Card.Header.Label` takes `render={<h2 />}` on web (a real heading, same look) and `accessibilityRole="header"` on native. The frame no longer clips (`overflow-hidden` dropped). New parts `Card.Header.Heading`, `Card.Header.Icon`, `Card.Header.Label`, each with its `.Skeleton`; `Card.Skeleton` has the exact silhouette of the real card (no gap between header and body).

## 0.12.0

### Minor Changes

- [#73](https://github.com/radandevist/radan-ui/pull/73) [`e521ea1`](https://github.com/radandevist/radan-ui/commit/e521ea1ff313fa157606aef1b6bb130a50fc9edd) Thanks [@radandevist](https://github.com/radandevist)! - Breaking: every skeleton is now owned by its component, and the root `Skeleton` object (`@radandevist/radan-ui/skeleton`) is gone. A component carries its skeleton as a static member (`Button.Skeleton`, `Input.Skeleton`, `Toast.Skeleton`, `PageBack.Skeleton`), the generic bones are components imported one by one (`BoneLine`, `BonePill`, `BoneText`, `BoneRegion`, `Bone`), so a bundler only ships what is imported. New `Card` (web and React Native) with `Card.Header` and `Card.Body`, and `Card.Skeleton`, `Card.Header.Skeleton`, `Card.Body.Skeleton`. The look, the token (`bg-foreground/10` + one pulse) and the a11y are unchanged.
  
  | Before | After |
  | --- | --- |
  | `import { Skeleton } from '@radandevist/radan-ui/skeleton'` | one import per piece, see below |
  | `<Skeleton>` (the region) | `<BoneRegion>` from `@radandevist/radan-ui/bone-region` |
  | `<Skeleton.Card>` | `<Card.Skeleton>` from `@radandevist/radan-ui/card` |
  | `<Skeleton.Card.Header>` | `<Card.Header.Skeleton>` |
  | `<Skeleton.Card.Body>` | `<Card.Body.Skeleton>` |
  | `<Skeleton.Line>` | `<BoneLine>` from `@radandevist/radan-ui/bone-line` |
  | `<Skeleton.Pill>` | `<BonePill>` from `@radandevist/radan-ui/bone-pill` |
  | `<Skeleton.Text>` | `<BoneText>` from `@radandevist/radan-ui/bone-text` |
  | `<Skeleton.Bone>` | `<Bone>` from `@radandevist/radan-ui/bone` |
  | `<ButtonSkeleton>` | `<Button.Skeleton>` |
  | `<InputSkeleton>` | `<Input.Skeleton>` |
  | `<ToastSkeleton>` | `<Toast.Skeleton>` (`Toast` from `@radandevist/radan-ui/toast`) |
  | `<PageBackSkeleton>` | `<PageBack.Skeleton>` |
  | `SkeletonLineSize` | `BoneLineSize` |
  | `SkeletonLineProps` | `BoneLineProps` |
  | `SkeletonPillProps` | `BonePillProps` |
  | `SkeletonTextProps` | `BoneTextProps` |
  | `SkeletonBoneProps` | `BoneProps` |
  | `SkeletonRegionProps` | `BoneRegionProps` (a card skeleton: `CardSkeletonProps`) |
  | `SkeletonPartProps` | `CardPartProps` |
  
  ```diff
  - import { Skeleton } from '@radandevist/radan-ui/skeleton';
  + import { BoneLine } from '@radandevist/radan-ui/bone-line';
  + import { BonePill } from '@radandevist/radan-ui/bone-pill';
  + import { Card } from '@radandevist/radan-ui/card';
  
  - <Skeleton.Card>
  -   <Skeleton.Card.Header><Skeleton.Line width="w-16" /><Skeleton.Pill /></Skeleton.Card.Header>
  - </Skeleton.Card>
  + <Card.Skeleton>
  +   <Card.Header.Skeleton><BoneLine width="w-16" /><BonePill /></Card.Header.Skeleton>
  + </Card.Skeleton>
  ```

## 0.11.0

### Minor Changes

- [#71](https://github.com/radandevist/radan-ui/pull/71) [`c129932`](https://github.com/radandevist/radan-ui/commit/c1299329bdb6129df89cbb7d8ab00bfe8dd5ef60) Thanks [@radandevist](https://github.com/radandevist)! - Button (web): `text-*` classes in `className` now reach the label, and icons in the label are 16 px with the button's gap. Loading replaces the label icons with the spinner and blocks pointer events. Button and Input set `data-slot`. `Input` accepts `type="date"`.

## 0.10.0

### Minor Changes

- [#69](https://github.com/radandevist/radan-ui/pull/69) [`59169f5`](https://github.com/radandevist/radan-ui/commit/59169f52fc9b203df34b88740e15e57529195e3f) Thanks [@radandevist](https://github.com/radandevist)! - Breaking: `Input` takes back the ShopKartOS field look (fill `field`, 1 px border plus hairline, 12 px radius, `ring/30` halo on focus). New tokens `field`, `field-invalid`, `field-invalid-ring`, `--radan-ui-input-radius` and the `rounded-input` utility. The field text is now `foreground`.

## 0.9.0

### Minor Changes

- [#64](https://github.com/radandevist/radan-ui/pull/64) [`7f4912e`](https://github.com/radandevist/radan-ui/commit/7f4912e6bc77abf82b18333fbaf48601af0371cb) Thanks [@radandevist](https://github.com/radandevist)! - The web `Button` now takes native button props (`type="submit"`, `aria-*`, `ref`, `onClick`, `form`, ...) and Base UI's `render` (`<Button role="link" render={<a href="/x" />} nativeButton={false}>`) so it can replace an app's own button, link or menu trigger. `onPress` still works and the native `Button` is unchanged. New type `ButtonWebProps`.

### Patch Changes

- [#62](https://github.com/radandevist/radan-ui/pull/62) [`000ea62`](https://github.com/radandevist/radan-ui/commit/000ea624272a1d195d563aa4b0818a5b38910c98) Thanks [@radandevist](https://github.com/radandevist)! - Fix the invisible hover in light theme: `muted` is now `#e8e8e8` (was `#f7f7f7`, equal to `background`), so the hover of outline/ghost `Button` and `PageBack` shows on the page and on cards; `muted-foreground` goes to `#64646c` to keep 4.5:1 on it.

## 0.8.0

### Minor Changes

- [#59](https://github.com/radandevist/radan-ui/pull/59) [`c4e99bb`](https://github.com/radandevist/radan-ui/commit/c4e99bbe4f00ced0ed132bb2fd20b9febf634803) Thanks [@radandevist](https://github.com/radandevist)! - Add the `Input` field (web, with `InputSkeleton`), the `icon-xs`, `icon-sm` and `icon-lg` button sizes, the Geist font files (`@radandevist/radan-ui/fonts.css`), and a 24 px desktop offset for the toast; toast text now inherits the app's font family. `ButtonSize` gains `icon-xs`, `icon-sm` and `icon-lg`: an exhaustive `Record<ButtonSize, …>` or `switch` needs the new keys. The package licence is now `Apache-2.0 AND OFL-1.1` (the Geist font files are OFL 1.1).

## 0.7.0

### Minor Changes

- [#53](https://github.com/radandevist/radan-ui/pull/53) [`7cb82a0`](https://github.com/radandevist/radan-ui/commit/7cb82a0cdf29b3e2e6cbf69db82ef7d0c85940cf) Thanks [@radandevist](https://github.com/radandevist)! - Add the `house/no-boolean-prop-soup` lint rule (shipped in `lint/oxlint.json` at `warn`): it reports a component whose props type has more than `max` (default 1) boolean part-toggle props (`hasX`, `showY`, `hideZ`, `withX`, `noX`, `enableX`, `disableX`, `isX` that is not a real state like `isOpen`), enforcing `docs/rules/composition.md`. Only same-file props types are resolved; an imported props type is never reported. Options: `max`, `allow` (extra real states), `layoutUnions` (off by default, reports `variant` / `layout` / `mode` unions of layout names).

- [#52](https://github.com/radandevist/radan-ui/pull/52) [`c6e19b1`](https://github.com/radandevist/radan-ui/commit/c6e19b1f7e8d9a65633565be95ad9070e8bd920b) Thanks [@radandevist](https://github.com/radandevist)! - Add `page-transition` (web): native-feeling page transitions on the View Transitions API (iPhone, Material 3, fade; `@radandevist/radan-ui/page-transition.css`), router-agnostic direction marking (`beginPageTransition`, `directionOf`), the device style storage, and `PageBack` / `PageBackSkeleton` with their tap guard and `goBack`.

- [#54](https://github.com/radandevist/radan-ui/pull/54) [`bbf8c60`](https://github.com/radandevist/radan-ui/commit/bbf8c6038fb374c1a3fe84f2ab30bfbad738a9b2) Thanks [@radandevist](https://github.com/radandevist)! - Add the `Toast` component (web): `@radandevist/radan-ui/toast` exports `Toaster` (render once, with the labels and time text in your language) and sonner's `toast`. `sonner` is a new optional peer dependency. The `toast-radius` token is now 20px. Native follows in [#47](https://github.com/radandevist/radan-ui/issues/47).

## 0.6.0

### Minor Changes

- [#44](https://github.com/radandevist/radan-ui/pull/44) [`3134930`](https://github.com/radandevist/radan-ui/commit/313493058e69d6dd17f306843de160557740ec12) Thanks [@radandevist](https://github.com/radandevist)! - Add the `Skeleton` library (`@radandevist/radan-ui/skeleton`, web and React Native): a compound component (`Skeleton`, `Skeleton.Card` with `.Header` / `.Body`, `Skeleton.Line`, `Skeleton.Pill`, `Skeleton.Text`, `Skeleton.Bone`) that mirrors real content one bone per element. The region is `aria-busy` with a visually hidden "Loading…" status (`label` to translate it), bones are hidden from assistive tech. `ButtonSkeleton` now composes the same bone, its output is unchanged.

## 0.5.0

### Minor Changes

- [#40](https://github.com/radandevist/radan-ui/pull/40) [`2cd19ef`](https://github.com/radandevist/radan-ui/commit/2cd19ef9fc2141c2907105cf04890fe673dd489a) Thanks [@radandevist](https://github.com/radandevist)! - `@radandevist/radan-ui/button` is complete on web and React Native: variants `default`, `outline`, `secondary`, `ghost`, `destructive` and `link`; sizes `default`, `xs`, `sm`, `lg` and `icon`; a `loading` state (spinner, `aria-busy`, no press); `labelClassName` to style the label (on native `className` only reaches the pressable); `accessibilityLabel` for icon buttons; and a `ButtonSkeleton` exported beside it. Every component subpath (`@radandevist/radan-ui/<name>`) now resolves through one `./*` export pattern, to `dist/native` under the `react-native` condition and `dist/web` otherwise.
  
  Peer dependencies: adds `@base-ui/react` (`>=1.8.0`, web components) and `@rn-primitives/{slot,portal,dialog,select,tabs,checkbox,switch,label,collapsible}` (`>=1.5.0`, native components), **all optional**: a web app installs no React Native package and an Expo app installs no Base UI.
  
  The `link` variant label is `text-foreground` (underlined on hover on web): the primary yellow fails contrast on the light background. The component subpaths bring `class-variance-authority` and `tailwind-merge` as runtime dependencies, so theme- or CLI-only installs download them too (the `.` JS bundle does not import them).

## 0.4.0

### Minor Changes

- [#38](https://github.com/radandevist/radan-ui/pull/38) [`1b2545d`](https://github.com/radandevist/radan-ui/commit/1b2545daa141d4599eb0feb755191553361611ed) Thanks [@radandevist](https://github.com/radandevist)! - **Upgrade impact: 15 new rules at `error`.** The shared `lint/oxlint.json` now loads the `anti-slop` OxLint plugin next to `house` (`lint/plugins/anti-slop/index.js`, pre-bundled like `house`). An app that extends the shared config gets, on upgrade, `anti-slop/no-chained-type-assertions`, `no-conditional-empty-object-spread`, `no-known-value-widening`, `no-module-mocking`, `no-object-parameters`, `no-reflect-apply`, `no-reflect-get`, `no-runtime-typeof`, `no-shape-in-symbol-names`, `no-unknown-parameters`, `no-unknown-returns`, `no-unknown-type-aliases`, `no-unsafe-dictionary-type`, `no-widen-then-assert` and `require-safety-comment-for-type-assertion`, all `error`: existing code may start failing lint. Turn one off in your own `.oxlintrc.json` after the `extends`: `"rules": { "anti-slop/no-object-parameters": "off" }` (or `"warn"` to migrate gradually); for a single line use `// oxlint-disable-next-line anti-slop/<rule> -- reason`.
  
  Also: `house/no-console-in-source` now applies to `apps/<name>/src` and `packages/<name>/src` when linting from a monorepo root. The README lint section documents how an app adds its own plugins and rules on top.

- [#30](https://github.com/radandevist/radan-ui/pull/30) [`b7be023`](https://github.com/radandevist/radan-ui/commit/b7be023d71a461a0cdfe104eed6376f88c618e1d) Thanks [@radandevist](https://github.com/radandevist)! - React Native / Expo apps can follow the system light/dark setting. New `@radandevist/radan-ui/theme.native.css` is `theme.css` plus `@media (prefers-color-scheme: dark) { :root { … } }` (also `radan-ui theme --native`); `theme.css` is unchanged, so web apps that toggle `.dark` themselves are not turned dark by the OS. New `@radandevist/radan-ui/metro` exports `withRadanUi(config, options?)` for `metro.config.js`: it wraps `withNativewind` with `inlineVariables: false` and `inlineRem: 16`; `options` is passed through to `withNativewind` and overrides them. See the README « React Native / Expo » section.

### Patch Changes

- [#34](https://github.com/radandevist/radan-ui/pull/34) [`39e2f23`](https://github.com/radandevist/radan-ui/commit/39e2f23c12369846effb84f44318a7864f4fc4a9) Thanks [@radandevist](https://github.com/radandevist)! - New binding rule `docs/rules/native-navigation.md`: below `md`, a page change on the mobile web is a screen change of the whole viewport (top bar included), with push / back / fade / none. On back the leaving screen animates out over the previous screen, already shown with its content. The back arrow sits in the top bar. The style is iPhone or Material 3 by platform, and the user can override it. Exceptions are spelled out in the rule: a deep link's fallback to a never-visited parent may show its skeleton; switching between top-level sections is a fade when the app runs the navigation; on iOS a traversal the app did not start (Safari's swipe) gets no app transition.
  
  The rules index (`docs/rules/README.md`) now says to link it once from an app's `AGENTS.md` instead of each rule: an app that linked rule files one by one replaces those lines with the single index line, after which new rules arrive with the dependency bump.

- [#37](https://github.com/radandevist/radan-ui/pull/37) [`7693ca3`](https://github.com/radandevist/radan-ui/commit/7693ca33e4ea0a78fccd5f6c477bf73b88159b30) Thanks [@radandevist](https://github.com/radandevist)! - README and CONTRIBUTING brought up to date: the status no longer says « pre-release, 0.0.0, not yet on npm »; usage now covers the theme, the CLI, `Button` (web and native), `withRadanUi`, the lint configs and the docs index, plus how to contribute and how releases work.

## 0.3.0

### Minor Changes

- [#23](https://github.com/radandevist/radan-ui/pull/23) [`70970ff`](https://github.com/radandevist/radan-ui/commit/70970ffee3a380132211e129ccd577d6e7b154d8) Thanks [@radandevist](https://github.com/radandevist)! - Add an early `@radandevist/radan-ui/button` for web and React Native (behind the native spike): one import path, `react-native` condition for Expo/Metro, `default` for Vite. A conflicting `className` replaces the variant's utility (tailwind-merge, aware of `rounded-card`, `shadow-raised-control` and the theme colours).
  
  Peer dependencies: adds `react` (`>=19`), `react-native` (`>=0.81`), `nativewind` (`>=5.0.0-rc.1`) and `react-native-css` (`>=3.1.0-rc.1`), **all four marked optional** in `peerDependenciesMeta`. Only the component subpaths need them (`react` for both platforms, the other three for native), so theme/CLI-only and React 18 consumers are unaffected. New runtime dependencies: `class-variance-authority`, `tailwind-merge`.

## 0.2.0

### Minor Changes

- [#19](https://github.com/radandevist/radan-ui/pull/19) [`5ab2424`](https://github.com/radandevist/radan-ui/commit/5ab2424cba7f77eda75c5e2503dfd2cd58bf2efc) Thanks [@radandevist](https://github.com/radandevist)! - **Breaking**: the `input` semantic token now has the common shadcn/Tailwind meaning, the field outline/fill (`#e4e4e7` light, `#27272a` dark), so `border-input` and `bg-input/50` behave like shadcn. The pale outline is the deliberate default (no 3:1 raise). The old field text colour (`[#414141](https://github.com/radandevist/radan-ui/issues/414141)` light, `[#808697](https://github.com/radandevist/radan-ui/issues/808697)` dark) moves to the new bridged token `input-foreground`. `--radan-ui-input-border` still works: it is now a component token pointing at `input`. Owner decision, issue [#17](https://github.com/radandevist/radan-ui/issues/17).
  
  Migration:
  
  - `text-input` -> `text-input-foreground`
  - `border-input` used as the dark outline -> `border-input-foreground`
  - `border-[color:var(--radan-ui-input-border)]` -> `border-input` (the old variable still works; keep the arbitrary value if you override `--radan-ui-input-border`)

## 0.1.2

### Patch Changes

- [#13](https://github.com/radandevist/radan-ui/pull/13) [`ee75bc7`](https://github.com/radandevist/radan-ui/commit/ee75bc78bdd86506c7dc4e10c6ee95e00c3bee10) Thanks [@radandevist](https://github.com/radandevist)! - Fix the light-mode card text colour: the component knob `--radan-ui-card-foreground` shared the semantic token's name and pointed at itself (an invalid value in `:root`, so `text-card-foreground` was lost in light mode). The knob is now `--radan-ui-card-fg` (next to `--radan-ui-card-bg`); `--radan-ui-card-foreground` is the semantic token again. Not breaking: `--radan-ui-card-foreground` still exists (the semantic token) and `--radan-ui-card-fg` reads it, so an existing override of `--radan-ui-card-foreground` keeps working — and now actually applies in light mode.

- [#13](https://github.com/radandevist/radan-ui/pull/13) [`ee75bc7`](https://github.com/radandevist/radan-ui/commit/ee75bc78bdd86506c7dc4e10c6ee95e00c3bee10) Thanks [@radandevist](https://github.com/radandevist)! - Accessibility: the text/surface pairs the library actually draws now meet WCAG AA (4.5:1 text, 3:1 focus ring), pinned by an explicit pair list in `tests/contrast.test.ts` (both themes). Changed colours (ratio before -> after):
  
  - `muted-foreground`: light `#71717a` -> `#6b6b73`, dark `#7f7f7f` -> `[#898989](https://github.com/radandevist/radan-ui/issues/898989)` (4.32:1 on the light card, 4.1:1 on the dark card -> 4.72:1 / 4.7:1).
  - `sidebar-foreground`: same values (4.47:1 on the light sidebar, 4.42:1 on the dark one -> above 4.5:1).
  - `sidebar-ring`: light `oklch(0.705 …)` -> `#71717a` (2.43:1 on the light sidebar -> 4.47:1), dark `oklch(0.552 …)` -> `#71717a` (same colour, now a hex: 3.67:1 on the dark sidebar, unchanged).
  - `status-success` light `#15803d` -> `#157f3d` (4.48:1 -> 4.54:1 on the light card/popover).
  - `status-warning` light `#b45309` -> `#b35309` (4.49:1 -> 4.51:1 on the light card/popover).
  - `input` (field text) dark `#646a7a` -> `[#808697](https://github.com/radandevist/radan-ui/issues/808697)` (3.04:1 on the card, 3.28:1 on the background -> 4.52:1 / 4.87:1).
  - `accent-foreground` dark `paper` -> `ink` (1.79:1 on the cyan accent -> 9.88:1).

## 0.1.1

### Patch Changes

- [#6](https://github.com/radandevist/radan-ui/pull/6) [`107b7b5`](https://github.com/radandevist/radan-ui/commit/107b7b59f8dcc636c0505e33b17ae4d5a0cfa334) Thanks [@radandevist](https://github.com/radandevist)! - README: the package is published on npm; drop the stale "no docs/DESIGN.md" note.

## 0.1.0

### Minor Changes

- [#3](https://github.com/radandevist/radan-ui/pull/3) [`84df418`](https://github.com/radandevist/radan-ui/commit/84df41866b75f8bd31565cf7809b965fee67e04f) Thanks [@radandevist](https://github.com/radandevist)! - First release: the prefixed theme (`theme.css`, `generateThemeCss`, `radan-ui theme --prefix`), the shared OxLint/oxfmt
  config with the generic house rules, and the docs.
