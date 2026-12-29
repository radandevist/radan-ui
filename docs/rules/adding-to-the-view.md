# Adding things to the current view: one drawer, `AddPanel` (HARD)

**HARD, owner decision 29/12/2026, on an accepted mock-up**, for every app. Adding items (members, roles, organisations,
accounts) to the view a person is looking at has ONE shape, and it is `@radandevist/radan-ui/add-panel`. An app never
writes it again.

Web scope: a right drawer from `md`, a bottom sheet below. It completes [choosing-in-a-list.md](./choosing-in-a-list.md):
that rule stays right for a **field inside a form**; this one is for **a page that gets more rows**.

- **A call to action in the page header opens it.** « Add members » is a button of the page, never a row of the table.
- **A search box on top, searched on the server**; then the chosen items as chips; then a plain list. **Never a table,
  never a checkbox, never a switch** in that drawer.
- **A row is a picture, a name, a second line, and at the END a transparent icon button without text**: the plus variant
  to choose, the minus variant to take back. No repeated words in the rows.
- **What is already there stays in the list**, greyed, with the check icon, and cannot be chosen.
- **The list holds the first 100**, says « first 100 out of 230 » and tells the person to search for the others.
- **The chosen items stay on ONE line**: two or three chips, then « +98 » (shows only the choices, to check them or take
  some back), then « Remove all ». The drawer never grows with the choice. « Choose all » once above the list: the items shown.
  Choices are kept when the search changes.
- **Nothing is saved before the footer's « Add 3 people »**; an alert dialog names what will be added and saves. It keeps its
  size: the number is in its title and on its button, the list scrolls inside, both buttons stay in sight.
- **While saving, nothing closes** and the button shows progress. **If some are refused**: say how many were added, keep only
  the refused ones chosen, and show them, each with its reason, with the way back to the list. If the save fails after some
  batches went in, say how many did (`failedMessage` receives that number).
- **Typed work is never lost in silence.** Closing with choices not saved (Escape, the backdrop, Cancel, the cross, a swipe)
  asks « Leave without adding? » first (with « Stay » as the strong button and the focus on it); with nothing chosen, or after a save
  that took everyone, it does not (with refused people left chosen, it does). Closing clears the panel and tells your app
  at once (`onChoicesChange(0)`), so opening it again, even a moment later, starts clean. `onChoicesChange` tells your app
  that choices exist, so it can guard its own links.
- **The server's limit per save is the panel's**: over it, it sends several batches; the person never reads an error about size.
- **Alignment**: the pictures start on the left edge of the search box; the icons, « Choose all » and « Remove all » end on its
  right edge, on a phone too.
- **Loading, empty, nothing found and error** are states of the list. Your app gives one function, `search(query, { signal })`;
  the panel owns the box, the wait after typing, the answers and their order, so the list is always the answer of one query:
  while the answer to the box is not there, the list is dimmed and cannot be used, « Choose all » is off and nothing is said
  about a query that was not answered. An error always shows with its retry (`AddPanel.List.Retry`). « Nothing found »
  shows `AddPanel.List.ClearSearch` when your app puts it there. The matched text is highlighted.
- **The footer is always in sight**, on a phone held sideways too: the list scrolls, never the footer.

## Use it

The application gives one function that answers a query, who is already there (`present` on an item), the words, and what to do
on save. The component holds the whole flow, so the items, the total, the loading, the error and the box cannot be out of step:
there is no `items`, `total`, `status` or query to keep in step by hand. The word « person » is nowhere in it: the icons and the
words are yours, so roles, organisations and accounts use it the same way.

```tsx
const search = async (query: string, { signal }: { signal: AbortSignal }) => {
	const response = await fetch(`/api/members?q=${encodeURIComponent(query)}`, { signal });
	if (!response.ok) throw new Error('search failed');
	const { rows, total } = await response.json();
	// Build the items here, pictures included, once per answer: the panel keeps these objects until the next answer.
	return { items: rows.map((row) => ({ id: row.id, name: row.name, detail: row.email, present: row.isMember, picture: <Avatar src={row.photo} /> })), total };
};

<AddPanel open={open} onOpenChange={setOpen} search={search} limit={100} onSave={save} onSaved={refresh} onChoicesChange={setChosen}>
	<AddPanel.Content>
		<AddPanel.Header closeLabel="Close">
			<AddPanel.Title>Add members</AddPanel.Title>
		</AddPanel.Header>
		<AddPanel.Search label="Search" clearLabel="Clear" />
		<AddPanel.Refused label="Warning" message={…} />
		<AddPanel.Chosen removeLabel={…} showLabel="Show my choices" clearLabel="Remove all" announce={…} />
		<AddPanel.List icons={…} itemLabel={…} caption={…} …>
			<AddPanel.List.Empty>…</AddPanel.List.Empty>
			<AddPanel.List.NoResult>… <AddPanel.List.ClearSearch>Clear the search</AddPanel.List.ClearSearch></AddPanel.List.NoResult>
			<AddPanel.List.Failed>… <AddPanel.List.Retry>Try again</AddPanel.List.Retry></AddPanel.List.Failed>
		</AddPanel.List>
		<AddPanel.Footer cancelLabel="Cancel" addLabel={…} />
		<AddPanel.Confirm title={…} description={…} backLabel="Back" confirmLabel={…} failedMessage={…} leaveTitle="Leave without adding?" leaveDescription={…} stayLabel="Stay" leaveLabel="Leave" />
	</AddPanel.Content>
</AddPanel>
```

`search` is called with `''` when the panel opens, with the text once the typing has paused (`debounce`, 300 ms by default; at
once for an empty box), after a save (quietly, to refresh who is there) and on « Try again ». Honour `signal`: it is aborted when
a newer search starts. A keystroke renders the search box and no row; a row renders again only when its item (the same object),
its name or the matched text changes, so build the items once per answer, as above (a `useMemo` of your own is not needed).

With a cache such as TanStack Query, call it from `search` and invalidate in `onSaved` (it runs before the panel searches
again, or the refresh reads the cache):

```tsx
search={async (q) => { const { rows, total } = await qc.fetchQuery(membersQuery(q)); return { items: rows.map(toItem), total }; }}
onSaved={() => void qc.invalidateQueries({ queryKey: ['members', roleId] })}
```

`fetchQuery` takes no signal: leave `signal` unused (a late answer is dropped and stays in the cache), or call `cancelQueries`
when it aborts. The list does not follow your data while it is open: a new `search` function does not search again, and the
total and who is there change at the next search (the typing, « Try again », a save). It needs React 19.2 or later.

## How it is checked

- **In the library**: `add-panel.web.test.tsx` (the flow), `add-panel.renders.web.test.tsx` (choosing one of 250 renders that
  row, the chips and the footer, not the other rows; a keystroke renders no row before the answer, and neither does a render of the app, with pictures written inline in `search`) and `apps/catalog/tests/add-panel.spec.ts` (alignments, one line, the
  confirmation's size, keyboard, reduced motion, RTL, in a real browser).
- **In each app**, `addPanelProblems(page)` of `@radandevist/radan-ui/qa` finds a drawer or a sheet built by hand from a list of
  items (a table, checkboxes or switches in it): see [design-with-many.md](./design-with-many.md#how-it-is-checked).

Related: [forms-in-drawer.md](./forms-in-drawer.md), [mobile-native.md](./mobile-native.md),
[composition.md](./composition.md), [error-and-empty-states.md](./error-and-empty-states.md).
