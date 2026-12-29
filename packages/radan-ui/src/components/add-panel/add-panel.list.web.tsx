import { Button } from '../button/button.web';
import { useData, useStore } from './add-panel.context';
import type { AddPanelListProps, AddPanelStateProps } from './add-panel.contract';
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
			<span>{ready || only ? text : null}</span>
			{only && (
				<Button
					variant="link"
					className={textButton}
					onPress={() => {
						store.setOnly(false);
						scrollRef.current?.scrollTo({ top: 0 });
					}}
				>
					{backLabel}
				</Button>
			)}
			{!only && ready && left && (
				<Button variant="link" className={textButton} onPress={() => store.chooseAll(items)}>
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
		<Row key={item.id} item={item} icons={icons} label={itemLabel(item, false)} removes />
	));
};

/**
 * The list: the caption, then the rows of the search (or, after « +98 », the choices), then the hint that there are
 * more, then your state parts. While it loads it shows skeleton rows, never the rows of the previous search.
 */
export const AddPanelList = ({ children, ...words }: AddPanelListProps) => {
	const store = useStore();
	const { items, total, status, scrollRef } = useData();
	const only = useSelect(store, (state) => state.only);
	const { icons, itemLabel, moreHint, loadingLabel } = words;
	const rows = status === 'ready' && !only;
	return (
		<div ref={scrollRef} className={addPanelScroll}>
			<Caption {...words} />
			{status === 'loading' && !only && <AddPanelSkeleton label={loadingLabel} />}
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
	const searching = useSelect(useStore(), (state) => state.query.trim() !== '');
	return <StatePart shown={status === 'ready' && items.length === 0 && !searching}>{children}</StatePart>;
};

/** Shown when a search found nothing: say so, and offer to clear it. */
export const AddPanelNoResult = ({ children }: AddPanelStateProps) => {
	const { items, status } = useData();
	const searching = useSelect(useStore(), (state) => state.query.trim() !== '');
	return <StatePart shown={status === 'ready' && items.length === 0 && searching}>{children}</StatePart>;
};

/** Shown when the search failed: say what happened and offer to try again. */
export const AddPanelFailed = ({ children }: AddPanelStateProps) => (
	<StatePart shown={useData().status === 'error'} role="alert">
		{children}
	</StatePart>
);
