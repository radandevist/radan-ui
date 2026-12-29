import { Dialog } from '@base-ui/react/dialog';
import { startTransition, useRef, useState } from 'react';

import { AddPanelContent } from './add-panel.content.web';
import { DataContext, StoreContext } from './add-panel.context';
import type { AddPanelProps } from './add-panel.contract';
import { AddPanelConfirm, AddPanelFooter, AddPanelRefused } from './add-panel.footer.web';
import { AddPanelDescription, AddPanelHeader, AddPanelTitle } from './add-panel.header.web';
import { AddPanelEmpty, AddPanelFailed, AddPanelList, AddPanelNoResult } from './add-panel.list.web';
import { AddPanelChosen, AddPanelSearch } from './add-panel.search.web';
import { AddPanelSkeleton } from './add-panel.skeleton.web';
import { createStore } from './add-panel.store';

/**
 * Adding things to the view a person is looking at, in one shape: a drawer (a bottom sheet on a phone) with a search that
 * the server answers, the choices as chips on one line, a plain list with an icon button at the end of each row, and a
 * footer. Nothing is saved before the confirmation. The application gives the items, their states and what to do on save;
 * the words come from the parts. Opened by your own button (`open` / `onOpenChange`): the focus returns to it.
 */
const AddPanelRoot = ({
	open,
	onOpenChange,
	items,
	total,
	status = 'ready',
	onSearchChange,
	limit,
	onSave,
	onSaved,
	children,
}: AddPanelProps) => {
	const [store] = useState(createStore);
	const scrollRef = useRef<HTMLDivElement>(null);
	// Nothing closes while a save runs: not Escape, not the backdrop, not Cancel.
	const close = () => store.get().phase !== 'saving' && onOpenChange(false);
	const data = {
		items,
		total,
		status,
		scrollRef,
		close,
		search: (query: string) => {
			store.setQuery(query);
			scrollRef.current?.scrollTo({ top: 0 });
			startTransition(() => onSearchChange?.(query));
		},
		confirm: async () => {
			const { added, done } = await store.save(onSave, limit);
			if (added > 0) {
				onSaved?.(added);
			}
			if (done) {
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
					// A new opening starts clean: the choices, the refusals and the search of the last one are gone once it has left.
					onOpenChangeComplete={(isOpen) => {
						if (!isOpen) {
							const searched = store.get().query !== '';
							store.reset();
							if (searched) {
								onSearchChange?.('');
							}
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
	List: Object.assign(AddPanelList, { Empty: AddPanelEmpty, NoResult: AddPanelNoResult, Failed: AddPanelFailed }),
	Footer: AddPanelFooter,
	Confirm: AddPanelConfirm,
	Skeleton: AddPanelSkeleton,
});

export type {
	AddPanelChosenProps,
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
