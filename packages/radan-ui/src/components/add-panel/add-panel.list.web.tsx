import { flushSync } from 'react-dom';

import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { focusFirst, focusSearch, useData, usePending, useStore } from './add-panel.context';
import type {
	AddPanelClearSearchProps,
	AddPanelListProps,
	AddPanelRetryProps,
	AddPanelStateProps,
} from './add-panel.contract';
import { highlightMatch } from './add-panel.highlight.web';
import { Row } from './add-panel.row.web';
import { AddPanelSkeleton } from './add-panel.skeleton.web';
import { textButton } from './add-panel.states.web';
import { choosable, useSelect } from './add-panel.store';
import { addPanelCaption, addPanelHint, addPanelScroll, addPanelState } from './add-panel.variants';

type Words = Omit<AddPanelListProps, 'children'>;

/** The caption and its button. It alone follows « how many are left to choose », so choosing does not render the rows. */
const Caption = ({ caption, resultsCaption, choicesCaption, chooseAllLabel, backLabel }: Words) => {
	const store = useStore();
	const { scrollRef } = useData();
	const pending = usePending();
	const only = useSelect(store, (state) => state.only);
	const searching = useSelect(store, (state) => state.asked.trim() !== '');
	const shown = useSelect(store, (state) => state.items.length);
	const total = useSelect(store, (state) => state.total);
	const ready = useSelect(store, (state) => state.status === 'ready');
	const left = useSelect(store, (state) =>
		state.items.some((item) => choosable(item, state.present) && !state.choices.has(item.id)),
	);
	let text = caption(shown, total);
	if (only) {
		text = choicesCaption;
	} else if (searching) {
		text = resultsCaption(total);
	}
	return (
		<div className={addPanelCaption}>
			{/* Nothing to count: no « 0 found » above « no one found ». */}
			<span>{(ready && shown > 0) || only ? text : null}</span>
			{only && (
				<Button
					variant="link"
					className={textButton}
					onPress={() => {
						flushSync(() => store.setOnly(false));
						scrollRef.current?.scrollTo({ top: 0 });
						// A list that waits for its answer is inert: the focus goes to the box, never to a row it cannot take.
						focusFirst(scrollRef.current, scrollRef.current?.querySelector('[inert]') ? 'input' : 'ul button:enabled');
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
						flushSync(() => store.chooseAll());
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
	const { pictureFrame } = useData();
	const choices = useSelect(useStore(), (state) => state.choices);
	return [...choices.values()].map((item) => (
		<Row
			key={item.id}
			item={item}
			icons={icons}
			frame={pictureFrame}
			label={itemLabel(item)}
			removes
			matched=""
			highlight={undefined}
		/>
	));
};

/** The rows of the answer. They are drawn again only when an item, a name or the matched text changes. */
const AnswerRows = ({ icons, itemLabel, highlight }: Pick<Words, 'icons' | 'itemLabel' | 'highlight'>) => {
	const { pictureFrame } = useData();
	const items = useSelect(useStore(), (state) => state.items);
	const asked = useSelect(useStore(), (state) => state.asked);
	return items.map((item) => (
		<Row
			key={item.id}
			item={item}
			icons={icons}
			frame={pictureFrame}
			label={itemLabel(item)}
			removes={false}
			matched={asked}
			highlight={highlight ?? highlightMatch}
		/>
	));
};

/**
 * The list: the caption, then the rows of the answer (or, after « +98 », the choices), then the hint that there are
 * more, then your state parts. While the answer to the box is not there yet the rows are dimmed and cannot be used;
 * before the first answer it shows skeleton rows. An error comes with its retry, whatever else is waiting.
 */
export const AddPanelList = ({ children, ...words }: AddPanelListProps) => {
	const store = useStore();
	const { scrollRef } = useData();
	const pending = usePending();
	const only = useSelect(store, (state) => state.only);
	const status = useSelect(store, (state) => state.status);
	const empty = useSelect(store, (state) => state.items.length === 0);
	const hint = useSelect(store, (state) => state.total - state.items.length);
	const { icons, itemLabel, moreHint, loadingLabel, highlight } = words;
	const rows = status === 'ready' && !only;
	const waiting = pending && !only;
	return (
		<div ref={scrollRef} className={addPanelScroll}>
			{/* The skeleton is outside the inert part: its text can be read while the search is on its way. */}
			{!only && (status === 'loading' || (waiting && empty && status !== 'error')) && (
				<AddPanelSkeleton label={loadingLabel} />
			)}
			<div
				aria-busy={waiting || undefined}
				// No click, no focus, no screen reader on rows that answer another query; the dimming waits a moment, so a fast answer does not flicker.
				inert={waiting}
				className={cn('transition-opacity duration-150', waiting && 'opacity-50 delay-200')}
			>
				<Caption {...words} />
				<ul className="flex flex-col">
					{only && <ChoiceRows icons={icons} itemLabel={itemLabel} />}
					{rows && <AnswerRows icons={icons} itemLabel={itemLabel} highlight={highlight} />}
				</ul>
				{rows && hint > 0 && <p className={addPanelHint}>{moreHint(hint)}</p>}
			</div>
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
	const store = useStore();
	const pending = usePending();
	const shown = useSelect(
		store,
		(state) => state.status === 'ready' && state.items.length === 0 && state.asked.trim() === '',
	);
	return <StatePart shown={shown && !pending}>{children}</StatePart>;
};

/** Shown when a search found nothing: say so, and put `AddPanel.List.ClearSearch` in it to offer to clear it. */
export const AddPanelNoResult = ({ children }: AddPanelStateProps) => {
	const store = useStore();
	const pending = usePending();
	const shown = useSelect(
		store,
		(state) => state.status === 'ready' && state.items.length === 0 && state.asked.trim() !== '',
	);
	return <StatePart shown={shown && !pending}>{children}</StatePart>;
};

/** The button that empties the search, for the no-result state. It puts the focus back in the box. */
export const AddPanelClearSearch = ({ children }: AddPanelClearSearchProps) => {
	const { search } = useData();
	return (
		<Button
			variant="outline"
			className="mt-3"
			onClick={(event) => {
				search('');
				focusSearch(event.currentTarget);
			}}
		>
			{children}
		</Button>
	);
};

/** Shown when the search failed: say what happened, and put `AddPanel.List.Retry` in it. An error wins over everything else that waits. */
export const AddPanelFailed = ({ children }: AddPanelStateProps) => {
	const shown = useSelect(useStore(), (state) => state.status === 'error');
	return (
		<StatePart shown={shown} role="alert">
			{children}
		</StatePart>
	);
};

/** The button that searches again, for the failed state: « Try again ». */
export const AddPanelRetry = ({ children }: AddPanelRetryProps) => {
	const { retry } = useData();
	return (
		<Button
			variant="outline"
			className="mt-3"
			onClick={(event) => {
				// The button goes with the failure: the focus goes to the box, as « Clear the search » does.
				retry();
				focusSearch(event.currentTarget);
			}}
		>
			{children}
		</Button>
	);
};
