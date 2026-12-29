import { Dialog } from '@base-ui/react/dialog';
import { startTransition, useEffect, useMemo, useRef, useState } from 'react';

import { AddPanelContent } from './add-panel.content.web';
import { DataContext, StoreContext } from './add-panel.context';
import type { AddPanelProps } from './add-panel.contract';
import { AddPanelConfirm, AddPanelFooter, AddPanelRefused } from './add-panel.footer.web';
import { AddPanelDescription, AddPanelHeader, AddPanelTitle } from './add-panel.header.web';
import {
	AddPanelClearSearch,
	AddPanelEmpty,
	AddPanelFailed,
	AddPanelList,
	AddPanelNoResult,
} from './add-panel.list.web';
import { AddPanelChosen, AddPanelSearch } from './add-panel.search.web';
import { AddPanelSkeleton } from './add-panel.skeleton.web';
import { createStore } from './add-panel.store';

/**
 * Adding things to the view a person is looking at, in one shape: a drawer (a bottom sheet on a phone) with a search that
 * the server answers, the choices as chips on one line, a plain list with an icon button at the end of each row, and a
 * footer. Nothing is saved before the confirmation. The application gives the items, their states and what to do on save;
 * the words come from the parts. Opened by your own button (`open` / `onOpenChange`): the focus returns to it.
 */
const AddPanelRoot = (props: AddPanelProps) => {
	// A new opening starts from a new panel: the choices, the refusals and the search of the last one are not there, even when
	// it opens again while the last one is still sliding out.
	const [session, setSession] = useState({ open: props.open, count: 0 });
	if (session.open !== props.open) {
		setSession({ open: props.open, count: props.open ? session.count + 1 : session.count });
	}
	return <AddPanelSession key={session.count} {...props} />;
};

const AddPanelSession = ({
	open,
	onOpenChange,
	items,
	total,
	status = 'ready',
	itemsFor,
	onSearchChange,
	onChoicesChange,
	limit,
	onSave,
	onSaved,
	children,
}: AddPanelProps) => {
	const [store] = useState(() => createStore(itemsFor ?? ''));
	// Outside system: the panel is gone, and a save still running must not close the next one (reason of `store.ended`).
	useEffect(() => {
		store.revive();
		return store.end;
	}, [store]);
	// Outside system: the application hears the number of choices each time it changes (and unsubscribes with the panel).
	useEffect(() => {
		let last = store.get().choices.size;
		return store.subscribe(() => {
			const count = store.get().choices.size;
			if (count !== last) {
				last = count;
				onChoicesChange?.(count);
			}
		});
	}, [store, onChoicesChange]);
	const scrollRef = useRef<HTMLDivElement>(null);
	const present = useMemo(() => new Set(items.flatMap((item) => (item.present ? [item.id] : []))), [items]);
	// Nothing closes while a save runs: not Escape, not the backdrop, not Cancel. Choices not saved: it asks first.
	const close = () => {
		if (store.get().phase === 'saving' || store.askToLeave(present)) {
			return false;
		}
		onOpenChange(false);
		return true;
	};
	const data = {
		items,
		total,
		status,
		itemsFor,
		present,
		scrollRef,
		close,
		leave: () => {
			store.stay();
			onOpenChange(false);
		},
		search: (query: string) => {
			store.setQuery(query);
			scrollRef.current?.scrollTo({ top: 0 });
			startTransition(() => onSearchChange?.(query));
		},
		confirm: async () => {
			const { added, done } = await store.save(onSave, limit, present);
			if (added > 0) {
				onSaved?.(added);
			}
			if (done && !store.get().ended) {
				onChoicesChange?.(0);
				onOpenChange(false);
			}
		},
	};
	return (
		<StoreContext value={store}>
			<DataContext value={data}>
				<Dialog.Root
					open={open}
					onOpenChange={(next) => (next ? onOpenChange(true) : close())}
					// The application's search starts clean at the next opening.
					onOpenChangeComplete={(isOpen) => {
						if (!isOpen && store.get().query !== '') {
							onSearchChange?.('');
						}
					}}
				>
					{children}
				</Dialog.Root>
			</DataContext>
		</StoreContext>
	);
};

/**
 * `AddPanel` holds the choices and the flow; `.Content` is the surface; inside it, top to bottom: `.Header` (`.Title`,
 * `.Description`), `.Search`, `.Refused`, `.Chosen`, `.List` (`.Empty`, `.NoResult`, `.Failed`), `.Footer`, `.Confirm`.
 * `.Skeleton` is the rows' loading shape.
 */
export const AddPanel = Object.assign(AddPanelRoot, {
	Content: AddPanelContent,
	Header: AddPanelHeader,
	Title: AddPanelTitle,
	Description: AddPanelDescription,
	Search: AddPanelSearch,
	Refused: AddPanelRefused,
	Chosen: AddPanelChosen,
	List: Object.assign(AddPanelList, {
		Empty: AddPanelEmpty,
		NoResult: AddPanelNoResult,
		ClearSearch: AddPanelClearSearch,
		Failed: AddPanelFailed,
	}),
	Footer: AddPanelFooter,
	Confirm: AddPanelConfirm,
	Skeleton: AddPanelSkeleton,
});

export type {
	AddPanelChosenProps,
	AddPanelClearSearchProps,
	AddPanelConfirmProps,
	AddPanelContentProps,
	AddPanelFooterProps,
	AddPanelHeaderProps,
	AddPanelIcons,
	AddPanelItem,
	AddPanelListProps,
	AddPanelProps,
	AddPanelRefusal,
	AddPanelRefusedProps,
	AddPanelResult,
	AddPanelSearchProps,
	AddPanelSkeletonProps,
	AddPanelStateProps,
	AddPanelStatus,
	AddPanelTextProps,
} from './add-panel.contract';
