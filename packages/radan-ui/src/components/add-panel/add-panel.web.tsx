import { Dialog } from '@base-ui/react/dialog';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { keepOpenOnDoubleClick } from '../../lib/double-click-press';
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
 * Adding things to the view a person is looking at, in one frame: a drawer (a bottom sheet on a phone) with a search that
 * the server answers, the choices as chips on one line, a plain list with an icon button at the end of each row, and a
 * footer. Nothing is saved before the confirmation. The application gives one search function, who is already there and what to do on save;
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
	pictureFrame = 'circle',
	search,
	debounce = 300,
	onChoicesChange,
	limit,
	onSave,
	onSaved,
	leaveRequest,
	children,
}: AddPanelProps) => {
	const [store] = useState(createStore);
	const scrollRef = useRef<HTMLDivElement>(null);
	const begin = useEffectEvent(() => void store.begin(search));
	const report = useEffectEvent((count: number) => onChoicesChange?.(count));
	// Outside system: the app's router asks to leave. Nothing to lose or already saved: leave; saving: stay (as Escape does);
	// else the panel's own question, answered by `data.leave` and `data.stay`.
	const answerLeave = useEffectEvent(() => {
		if (store.get().phase === 'saving') {
			leaveRequest?.onStay();
		} else if (!store.askToLeave(true)) {
			leaveRequest?.onLeave();
		}
	});
	const leaveRequested = leaveRequest !== undefined;
	// One answer per request, even when the effect runs twice (StrictMode) or the panel opens with a request already there.
	const answered = useRef(false);
	useEffect(() => {
		if (leaveRequested && open) {
			if (!answered.current) {
				answered.current = true;
				answerLeave();
			}
		} else {
			answered.current = false;
		}
	}, [leaveRequested, open]);
	// Outside system: the panel is gone, and a save still running must not close the next one (reason of `store.ended`).
	useEffect(() => {
		store.revive();
		return store.end;
	}, [store]);
	// Outside system: the server. The first search when it opens; what is waiting or on its way stops when it closes. The
	// choices stay in the store while the windows leave (they still say their last number); a reopening is a new store.
	useEffect(() => {
		if (!open) {
			return;
		}
		begin();
		return store.close;
	}, [store, open]);
	// Outside system: the application hears the number of choices each time it changes, and 0 at once when the panel closes.
	useEffect(() => {
		if (!open) {
			return;
		}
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
	}, [store, open]);
	// Nothing closes while a save runs: not Escape, not the backdrop, not Cancel. Choices not saved: it asks first.
	const close = () => {
		if (store.get().phase === 'saving' || store.askToLeave()) {
			return false;
		}
		onOpenChange(false);
		return true;
	};
	const data = {
		pictureFrame,
		scrollRef,
		close,
		leave: () => {
			if (store.leave()) {
				// Asked by the router: its navigation closes the panel; else the panel asks to close.
				if (leaveRequest === undefined) {
					onOpenChange(false);
				} else {
					leaveRequest.onLeave();
				}
			}
		},
		stay: () => {
			// Once: a double press, or a window closed by Escape and pressed again, answers a request only once.
			if (store.get().leaving) {
				store.stay();
				leaveRequest?.onStay();
			}
		},
		search: (query: string) => {
			store.type(query, search, debounce);
			scrollRef.current?.scrollTo({ top: 0 });
		},
		retry: () => void store.retry(search),
		confirm: async () => {
			const { done } = await store.save(onSave, limit, search, (count) => onSaved?.(count));
			if (store.get().ended) {
				return;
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
					onOpenChange={(next, details) => {
						if (!keepOpenOnDoubleClick(details)) {
							if (next) {
								onOpenChange(true);
							} else {
								close();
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
 * `.Skeleton` is the rows' loading frame.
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
	AddPanelSearchFn,
	AddPanelSearchProps,
	AddPanelSearchResult,
	AddPanelSkeletonProps,
	AddPanelStateProps,
	AddPanelTextProps,
} from './add-panel.contract';
