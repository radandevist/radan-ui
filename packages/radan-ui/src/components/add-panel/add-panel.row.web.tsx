import { memo, type ReactNode, useId } from 'react';

import { cn } from '../../lib/cn';
import { focusAround, useStore } from './add-panel.context';
import type { AddPanelIcons, AddPanelItem } from './add-panel.contract';
import { addPanelRowWeb } from './add-panel.states.web';
import { useSelect } from './add-panel.store';
import {
	addPanelDetail,
	addPanelIcon,
	addPanelName,
	addPanelPicture,
	addPanelReason,
	addPanelRow,
} from './add-panel.variants';

type RowProps = {
	item: AddPanelItem;
	icons: AddPanelIcons;
	label: string;
	/** The list shows only the choices: a press removes the row, so the focus has to move on. */
	removes: boolean;
	/** The search the item answers, to mark in its text with `highlight` (nothing without it). */
	matched: string;
	highlight: ((text: string, query: string) => ReactNode) | undefined;
};

const mark = (highlight: RowProps['highlight'], text: string, matched: string) =>
	highlight === undefined ? text : highlight(text, matched);

/**
 * One row. It reads only « is this one chosen » and « why was it refused » from the store, so a choice renders this row and
 * no other; it takes no panel context, so it does not render when the panel's data is unchanged around it.
 */
const RowView = ({ item, icons, label, removes, matched, highlight }: RowProps) => {
	const store = useStore();
	const chosen = useSelect(store, (state) => state.choices.has(item.id));
	const reason = useSelect(store, (state) => state.refusals.get(item.id));
	const reasonId = useId();
	const present = item.present === true;
	let icon = icons.add;
	if (present) {
		icon = icons.present;
	} else if (chosen) {
		icon = icons.remove;
	}
	return (
		<li>
			<button
				type="button"
				disabled={present}
				aria-pressed={present ? undefined : chosen}
				aria-label={label}
				aria-describedby={reason === undefined ? undefined : reasonId}
				onClick={(event) => {
					if (!store.press(item, event.detail)) {
						return;
					}
					if (removes) {
						focusAround(event.currentTarget.parentElement!);
					}
					store.toggle(item);
				}}
				className={cn(addPanelRow, addPanelRowWeb, 'enabled:cursor-pointer')}
			>
				{item.picture !== undefined && (
					<span aria-hidden className={cn(addPanelPicture, present && 'opacity-55')}>
						{item.picture}
					</span>
				)}
				<span className="min-w-0 flex-1">
					<span className={cn(addPanelName, present && 'opacity-55')}>{mark(highlight, item.name, matched)}</span>
					{item.detail !== undefined && <span className={addPanelDetail}>{mark(highlight, item.detail, matched)}</span>}
					{/* The reason of a refusal wraps and is read whole, under the second line. */}
					{reason !== undefined && (
						<span id={reasonId} className={addPanelReason}>
							{reason}
						</span>
					)}
				</span>
				<span
					aria-hidden
					className={cn(
						addPanelIcon,
						present && 'opacity-45',
						chosen && 'text-foreground',
						'group-enabled:group-hover:bg-muted group-enabled:group-hover:text-foreground',
					)}
				>
					{icon}
				</span>
			</button>
		</li>
	);
};

/**
 * Rendered again only when its item, its name for a screen reader or the matched text changed. The application builds the
 * icons and the highlight in its own render, so they are new at every render and are not compared: they are read when
 * one of the others changes. This is what keeps a keystroke, or any render of the application, from rendering 100 rows.
 */
export const Row = memo(
	RowView,
	(before, after) =>
		before.item.id === after.item.id &&
		before.item.name === after.item.name &&
		before.item.detail === after.item.detail &&
		before.item.present === after.item.present &&
		before.item.picture === after.item.picture &&
		before.label === after.label &&
		before.removes === after.removes &&
		before.matched === after.matched,
);
