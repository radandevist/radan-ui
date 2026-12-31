import { type ReactNode, useState } from 'react';

// jsdom has no `scrollTo` on elements; the panel brings its list back to the top on a new search.
Element.prototype.scrollTo ??= () => {};

import {
	AddPanel,
	type AddPanelItem,
	type AddPanelConfirmProps,
	type AddPanelListProps,
	type AddPanelProps,
	type AddPanelSearchFn,
} from './add-panel.web';

/** The panel with English words, for the tests: the library has no words of its own. */
export const people = (count: number): AddPanelItem[] =>
	Array.from({ length: count }, (_, index) => ({
		id: `p${index}`,
		name: `Person ${index}`,
		detail: `person${index}@example.com`,
		present: index === 1,
	}));

const icons = { add: <b>+</b>, remove: <b>-</b>, present: <b>ok</b> };
const plural = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`;

export const Words = ({
	extra,
	highlight,
	describe = () => 'They get the role at once.',
}: {
	extra?: ReactNode;
	highlight?: AddPanelListProps['highlight'];
	describe?: AddPanelConfirmProps['description'];
}) => (
	<AddPanel.Content>
		<AddPanel.Header closeLabel="Close">
			<AddPanel.Title>Add members</AddPanel.Title>
			<AddPanel.Description>Choose who gets the role.</AddPanel.Description>
		</AddPanel.Header>
		<AddPanel.Search label="Search people" placeholder="Search" clearLabel="Clear" />
		<AddPanel.Refused label="Warning" message={(added, refused) => `${added} added, ${refused} refused`} />
		<AddPanel.Chosen
			removeLabel={(item) => `Remove ${item.name}`}
			showLabel="Show my choices"
			clearLabel="Remove all"
			announce={(n) => `${plural(n)} chosen`}
		/>
		<AddPanel.List
			icons={icons}
			itemLabel={(item) => (item.present ? `${item.name}, already there` : item.name)}
			caption={(shown, total) => `First ${shown} of ${total}`}
			resultsCaption={(found) => `${found} found`}
			choicesCaption="My choices"
			chooseAllLabel="Choose all"
			backLabel="Back to the list"
			moreHint={(rest) => `Search to find the other ${rest}`}
			loadingLabel="Loading"
			highlight={highlight}
		>
			<AddPanel.List.Empty>Nobody to add</AddPanel.List.Empty>
			<AddPanel.List.NoResult>
				No one found
				<AddPanel.List.ClearSearch>Clear the search</AddPanel.List.ClearSearch>
			</AddPanel.List.NoResult>
			<AddPanel.List.Failed>
				Search failed
				<AddPanel.List.Retry>Try again</AddPanel.List.Retry>
			</AddPanel.List.Failed>
		</AddPanel.List>
		<AddPanel.Footer cancelLabel="Cancel" addLabel={(n) => (n === 0 ? 'Add' : `Add ${plural(n)}`)} />
		<AddPanel.Confirm
			title={(n) => `Add ${plural(n)}?`}
			description={describe}
			backLabel="Back"
			confirmLabel={(n) => `Confirm ${plural(n)}`}
			failedMessage={(added) => (added === 0 ? 'Nothing was saved.' : `Only ${added} saved.`)}
			leaveTitle="Leave without adding?"
			leaveDescription={(n) => `${plural(n)} will not be added.`}
			stayLabel="Stay"
			leaveLabel="Leave"
		/>
		{extra}
	</AddPanel.Content>
);

/** A server over `items`: it answers `{ items, total }` for a query, by the text of the name and the detail. */
export const serverOf =
	(items: readonly AddPanelItem[], total = items.length): AddPanelSearchFn =>
	async (query) => {
		const key = query.trim().toLowerCase();
		const found = items.filter((item) => `${item.name} ${item.detail ?? ''}`.toLowerCase().includes(key));
		return { items: found, total: key === '' ? total : found.length };
	};

type HostProps = Partial<
	Pick<
		AddPanelProps,
		'limit' | 'onSave' | 'onSaved' | 'onChoicesChange' | 'search' | 'debounce' | 'leaveRequest' | 'pictureFrame'
	>
> & {
	/** The items of the made-up server (default: five people). */
	items?: readonly AddPanelItem[];
	/** How many it holds in all (default: all of them). */
	total?: number;
	onOpenChange?: (open: boolean) => void;
	/** An app that ignores `onOpenChange(false)`: the panel stays open. */
	stayOpen?: boolean;
	/** An app that closes the panel one task later (its state is in the URL). */
	closeLater?: boolean;
	highlight?: AddPanelListProps['highlight'];
	describe?: AddPanelConfirmProps['description'];
};

/** An application: it keeps `open`, and opens from its own button. The search waits for nothing by default. */
export const Host = ({
	items = people(5),
	total,
	search,
	debounce = 0,
	limit,
	onSave,
	onSaved,
	onChoicesChange,
	onOpenChange,
	stayOpen,
	closeLater,
	leaveRequest,
	pictureFrame,
	highlight,
	describe,
}: HostProps) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button type="button" onClick={() => setOpen(true)}>
				Open
			</button>
			<AddPanel
				open={open}
				onOpenChange={(next) => {
					if (closeLater && !next) {
						setTimeout(() => setOpen(false), 0);
					} else if (!stayOpen || next) {
						setOpen(next);
					}
					onOpenChange?.(next);
				}}
				search={search ?? serverOf(items, total)}
				debounce={debounce}
				leaveRequest={leaveRequest}
				pictureFrame={pictureFrame}
				limit={limit}
				onSave={onSave ?? (async () => undefined)}
				onSaved={onSaved}
				onChoicesChange={onChoicesChange}
			>
				<Words highlight={highlight} describe={describe} />
			</AddPanel>
		</>
	);
};
