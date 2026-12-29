import { AddPanel, type AddPanelItem, type AddPanelSearch } from '@radandevist/radan-ui/add-panel';
import { Button } from '@radandevist/radan-ui/button';
import { useState } from 'react';

import { definePlayground, oneOf, pick } from './kit';

const servers = ['answers', 'never answers', 'fails'] as const;
const names = ['Mia Dupont', 'Hugo Simon', 'Camille Bernard', 'Jean Garcia', 'Lina Robert', 'Paul Fontaine'];
const items: AddPanelItem[] = names.map((name, index) => ({
	id: `p${index}`,
	name,
	detail: `${name.toLowerCase().replace(' ', '.')}@example.com`,
	present: index === 3,
}));
const glyph = (d: string) => (
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
		<path d={d} />
	</svg>
);
const icons = {
	add: glyph('M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0 M16 19h6 M19 16v6 M6 21v-2a4 4 0 0 1 4 -4h4'),
	remove: glyph('M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0 M16 19h6 M6 21v-2a4 4 0 0 1 4 -4h4'),
	present: glyph('M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0 M6 21v-2a4 4 0 0 1 4 -4h4 M15 19l2 2l4 -4'),
};
const plural = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`;

// A made-up server: it answers after a short wait, never answers, or fails. It stops when the panel aborts the search.
const serverOf =
	(server: (typeof servers)[number]): AddPanelSearch =>
	(query, { signal }) =>
		new Promise((resolve, reject) => {
			signal.addEventListener('abort', () => reject(new Error('aborted')));
			if (server === 'never answers') {
				return;
			}
			setTimeout(() => {
				const found = items.filter((item) => `${item.name} ${item.detail}`.toLowerCase().includes(query.toLowerCase()));
				if (server === 'fails') {
					reject(new Error('The server failed'));
				} else {
					resolve({ items: found, total: found.length });
				}
			}, 300);
		});

const Example = ({ server }: { server: (typeof servers)[number] }) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button variant="outline" onPress={() => setOpen(true)}>
				Add members
			</Button>
			<AddPanel
				open={open}
				onOpenChange={setOpen}
				search={serverOf(server)}
				onSave={async () => new Promise((resolve) => setTimeout(() => resolve(undefined), 600))}
			>
				<AddPanel.Content>
					<AddPanel.Header closeLabel="Close">
						<AddPanel.Title>Add members</AddPanel.Title>
						<AddPanel.Description>Choose who gets the Editor role.</AddPanel.Description>
					</AddPanel.Header>
					<AddPanel.Search label="Search" placeholder="Name or e-mail…" clearLabel="Clear" />
					<AddPanel.Refused label="Warning" message={(added, refused) => `${added} added, ${refused} refused`} />
					<AddPanel.Chosen
						removeLabel={(item) => `Remove ${item.name}`}
						showLabel="Show my choices"
						clearLabel="Remove all"
						announce={(n) => `${plural(n)} chosen`}
					/>
					<AddPanel.List
						icons={icons}
						itemLabel={(item) => (item.present ? `${item.name}, already has this role` : item.name)}
						caption={(shown, total) => `${shown} of ${total}`}
						resultsCaption={(found) => `${found} found`}
						choicesCaption="My choices"
						chooseAllLabel="Choose all"
						backLabel="Back to the list"
						moreHint={(rest) => `Search to find the other ${rest}`}
						loadingLabel="Loading"
					>
						<AddPanel.List.Empty>Nobody to add</AddPanel.List.Empty>
						<AddPanel.List.NoResult>
							No one found
							<AddPanel.List.ClearSearch>Clear the search</AddPanel.List.ClearSearch>
						</AddPanel.List.NoResult>
						<AddPanel.List.Failed>
							The search failed
							<AddPanel.List.Retry>Try again</AddPanel.List.Retry>
						</AddPanel.List.Failed>
					</AddPanel.List>
					<AddPanel.Footer cancelLabel="Cancel" addLabel={(n) => (n === 0 ? 'Add' : `Add ${plural(n)}`)} />
					<AddPanel.Confirm
						title={(n) => `Add ${plural(n)}?`}
						description={() => 'They get the role at once.'}
						backLabel="Back"
						confirmLabel={(n) => `Add ${plural(n)}`}
						failedMessage={(added) => (added === 0 ? 'Nothing was saved.' : `${added} were saved, not the others.`)}
						leaveTitle="Leave without adding?"
						leaveDescription={(n) => `${plural(n)} will not be added.`}
						stayLabel="Stay"
						leaveLabel="Leave"
					/>
				</AddPanel.Content>
			</AddPanel>
		</>
	);
};

export default definePlayground({
	controls: { server: pick('answers', ...servers) },
	view: (v) => <Example server={oneOf(servers, v.server)} />,
	code: () =>
		[
			"import { AddPanel } from '@radandevist/radan-ui/add-panel';",
			'',
			'// The panel owns the box, the wait, the loading, the error and the order of the answers: you only answer a query.',
			'const search = async (query, { signal }) => {',
			'  const response = await fetch(`/api/members?q=${encodeURIComponent(query)}`, { signal });',
			"  if (!response.ok) throw new Error('search failed');",
			'  return response.json(); // { items, total }',
			'};',
			'',
			'<AddPanel open={open} onOpenChange={setOpen} search={search} limit={100} onSave={addMembers} onSaved={refresh} onChoicesChange={setChosen}>',
			'  <AddPanel.Content>',
			'    <AddPanel.Header closeLabel="Close">',
			'      <AddPanel.Title>Add members</AddPanel.Title>',
			'      <AddPanel.Description>Choose who gets the Editor role.</AddPanel.Description>',
			'    </AddPanel.Header>',
			'    <AddPanel.Search label="Search" placeholder="Name or e-mail…" clearLabel="Clear" />',
			'    <AddPanel.Refused label="Warning" message={refusedMessage} />',
			'    <AddPanel.Chosen removeLabel={removeLabel} showLabel="Show my choices" clearLabel="Remove all" announce={announce} />',
			'    <AddPanel.List icons={icons} itemLabel={itemLabel} caption={caption} resultsCaption={found} choicesCaption="My choices" chooseAllLabel="Choose all" backLabel="Back to the list" moreHint={more} loadingLabel="Loading">',
			'      <AddPanel.List.Empty>Nobody to add</AddPanel.List.Empty>',
			'      <AddPanel.List.NoResult>No one found <AddPanel.List.ClearSearch>Clear the search</AddPanel.List.ClearSearch></AddPanel.List.NoResult>',
			'      <AddPanel.List.Failed>The search failed <AddPanel.List.Retry>Try again</AddPanel.List.Retry></AddPanel.List.Failed>',
			'    </AddPanel.List>',
			'    <AddPanel.Footer cancelLabel="Cancel" addLabel={addLabel} />',
			'    <AddPanel.Confirm title={title} description={description} backLabel="Back" confirmLabel={confirmLabel} failedMessage={failedMessage} leaveTitle="Leave without adding?" leaveDescription={leaveDescription} stayLabel="Stay" leaveLabel="Leave" />',
			'  </AddPanel.Content>',
			'</AddPanel>',
		].join('\n'),
});
