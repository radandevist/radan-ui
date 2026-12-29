import { flushSync } from 'react-dom';

import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { focusFirst, focusSearch, useData, usePending, useStore } from './add-panel.context';
import type { AddPanelClearSearchProps, AddPanelListProps, AddPanelStateProps } from './add-panel.contract';
import { highlightMatch } from './add-panel.highlight.web';
import { Row } from './add-panel.row.web';
import { AddPanelSkeleton } from './add-panel.skeleton.web';
import { textButton } from './add-panel.states.web';
import { useSelect } from './add-panel.store';
import { addPanelCaption, addPanelHint, addPanelScroll, addPanelState } from './add-panel.variants';

type Words = Omit<AddPanelListProps, 'children'>;

/** The caption and its button. It alone follows « how many are left to choose », so choosing does not render the rows. */
const Caption = ({ caption, resultsCaption, choicesCaption, chooseAllLabel, backLabel }: Words) => {
	const store = useStore();
	const { items, total, status, scrollRef } = useData();
	const pending = usePending();
	const only = useSelect(store, (state) => state.only);
	const searching = useSelect(store, (state) => state.query.trim() !== '');
	const left = useSelect(store, (state) => items.some((item) => !item.present && !state.choices.has(item.id)));
	const ready = status === 'ready';
	let text = caption(items.length, total);
	if (only) {
		text = choicesCaption;
	} else if (searching) {
		text = resultsCaption(total);
	}
	return (
		<div className={addPanelCaption}>
			{/* Nothing to count: no « 0 found » above « no one found ». */}
			<span>{(ready && items.length > 0) || only ? text : null}</span>
			{only && (
				<Button
					variant="link"
					className={textButton}
					onPress={() => {
						flushSync(() => store.setOnly(false));
						scrollRef.current?.scrollTo({ top: 0 });
						focusFirst(scrollRef.current, 'ul button:enabled');
					}}
				>
					{backLabel}
				</Button>
			)}
			{!only && ready && left && (
				<Button
					variant="link"
					className={textButton}
					disabled={pending}
					onClick={(event) => {
						const dialog = event.currentTarget.closest('[role="dialog"]');
						flushSync(() => store.chooseAll(items));
						// The button is gone: the focus goes to what comes next, the button that adds.
						focusFirst(dialog, '[data-slot="add-panel-add"]');
					}}
				>
					{chooseAllLabel}
				</Button>
			)}
		</div>
	);
};

/** The rows of the choices, in the order they were chosen (the « +98 » view). */
const ChoiceRows = ({ icons, itemLabel }: Pick<Words, 'icons' | 'itemLabel'>) => {
	const choices = useSelect(useStore(), (state) => state.choices);
	return [...choices.values()].map((item) => (
		<Row
			key={item.id}
			item={item}
			icons={icons}
			label={itemLabel(item, false)}
			removes
			matched=""
			highlight={undefined}
		/>
	));
};

/**
 * The list: the caption, then the rows of the search (or, after « +98 », the choices), then the hint that there are
 * more, then your state parts. While the app has not answered the search yet the rows are dimmed and cannot be used;
 * while it loads it shows skeleton rows, never the rows of the previous search.
 */
export const AddPanelList = ({ children, ...words }: AddPanelListProps) => {
	const store = useStore();
	const { items, total, status, itemsFor, scrollRef } = useData();
	const pending = usePending();
	const only = useSelect(store, (state) => state.only);
	const { icons, itemLabel, moreHint, loadingLabel, highlight = highlightMatch } = words;
	const rows = status === 'ready' && !only;
	return (
		<div
			ref={scrollRef}
			aria-busy={pending || undefined}
			// No click, no focus, no screen reader on rows that answer another query; the dimming waits a moment, so a fast answer does not flicker.
			inert={pending && !only}
			className={cn(addPanelScroll, 'transition-opacity duration-150', pending && !only && 'opacity-50 delay-200')}
		>
			<Caption {...words} />
			{(status === 'loading' || (pending && items.length === 0)) && !only && <AddPanelSkeleton label={loadingLabel} />}
			<ul className="flex flex-col">
				{only && <ChoiceRows icons={icons} itemLabel={itemLabel} />}
				{rows &&
					items.map((item) => (
						<Row
							key={item.id}
							item={item}
							icons={icons}
							label={itemLabel(item, item.present === true)}
							removes={false}
							matched={itemsFor ?? ''}
							highlight={itemsFor === undefined ? undefined : highlight}
						/>
					))}
			</ul>
			{rows && total > items.length && <p className={addPanelHint}>{moreHint(total - items.length)}</p>}
			{!only && children}
		</div>
	);
};

const StatePart = ({ shown, role, children }: AddPanelStateProps & { shown: boolean; role?: 'alert' }) =>
	shown ? (
		<div role={role} className={addPanelState}>
			{children}
		</div>
	) : null;

/** Shown when there is nothing to add at all (no search, no item). */
export const AddPanelEmpty = ({ children }: AddPanelStateProps) => {
	const { items, status } = useData();
	const pending = usePending();
	const searching = useSelect(useStore(), (state) => state.query.trim() !== '');
	return <StatePart shown={status === 'ready' && !pending && items.length === 0 && !searching}>{children}</StatePart>;
};

/** Shown when a search found nothing: say so, and offer to clear it (`AddPanel.List.ClearSearch`). */
export const AddPanelNoResult = ({ children }: AddPanelStateProps) => {
	const { items, status } = useData();
	const pending = usePending();
	const searching = useSelect(useStore(), (state) => state.query.trim() !== '');
	return <StatePart shown={status === 'ready' && !pending && items.length === 0 && searching}>{children}</StatePart>;
};

/** The button that empties the search, for the no-result state. It puts the focus back in the box. */
export const AddPanelClearSearch = ({ children }: AddPanelClearSearchProps) => {
	const { search } = useData();
	return (
		<Button
			variant="link"
			className={cn(textButton, 'mt-3')}
			onClick={(event) => {
				search('');
				focusSearch(event.currentTarget);
			}}
		>
			{children}
		</Button>
	);
};

/** Shown when the search failed: say what happened and offer to try again. */
export const AddPanelFailed = ({ children }: AddPanelStateProps) => {
	const pending = usePending();
	return (
		<StatePart shown={useData().status === 'error' && !pending} role="alert">
			{children}
		</StatePart>
	);
};
