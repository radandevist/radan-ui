import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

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
	AddPanelRetry,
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
	search,
	debounce = 300,
	onChoicesChange,
	limit,
	onSave,
	onSaved,
	children,
}: AddPanelProps) => {
	const [store] = useState(createStore);
	const scrollRef = useRef<HTMLDivElement>(null);
	const begin = useEffectEvent(() => void store.begin(search));
	const report = useEffectEvent((count: number) => onChoicesChange?.(count));
	// Outside system: the panel is gone, and a save still running must not close the next one (reason of `store.ended`).
	useEffect(() => {
		store.revive();
		return store.end;
	}, [store]);
	// Outside system: the server. The first search when it opens; what is waiting, on its way or chosen goes when it closes
	// (so the application hears 0 at once and a reopening is clean).
	useEffect(() => {
		if (!open) {
			return;
		}
		begin();
		return () => {
			store.stop();
			store.clear();
		};
	}, [store, open]);
	// Outside system: the application hears the number of choices each time it changes, and 0 when the panel is gone.
	useEffect(() => {
		let last = store.get().choices.size;
		const off = store.subscribe(() => {
			const count = store.get().choices.size;
			if (count !== last) {
				last = count;
				report(count);
			}
		});
		return () => {
			off();
			if (last !== 0) {
				report(0);
			}
		};
	}, [store]);
	// Nothing closes while a save runs: not Escape, not the backdrop, not Cancel. Choices not saved: it asks first.
	const close = () => {
		if (store.get().phase === 'saving' || store.askToLeave()) {
			return false;
		}
		onOpenChange(false);
		return true;
	};
	const data = {
		scrollRef,
		close,
		leave: () => {
			store.stay();
			onOpenChange(false);
		},
		search: (query: string) => {
			store.type(query, search, debounce);
			scrollRef.current?.scrollTo({ top: 0 });
		},
		retry: () => void store.retry(search),
		confirm: async () => {
			const { added, done } = await store.save(onSave, limit);
			if (added > 0) {
				onSaved?.(added);
			}
			if (store.get().ended) {
				return;
			}
			if (done) {
				onOpenChange(false);
			} else if (added > 0) {
				void store.refresh(search);
			}
		},
	};
	return (
		<StoreContext value={store}>
			<DataContext value={data}>
				<Dialog.Root open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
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
		Retry: AddPanelRetry,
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
	AddPanelRetryProps,
	AddPanelSearch,
	AddPanelSearchProps,
	AddPanelSearchResult,
	AddPanelSkeletonProps,
	AddPanelStateProps,
	AddPanelTextProps,
} from './add-panel.contract';
