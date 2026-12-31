import { memo, type ReactNode, useId } from 'react';

import { cn } from '../../lib/cn';
import { focusAround, useStore } from './add-panel.context';
import type { AddPanelIcons, AddPanelItem } from './add-panel.contract';
import { addPanelRowWeb } from './add-panel.states.web';
import { useSelect } from './add-panel.store';
import { addPanelDetail, addPanelIcon, addPanelName, addPanelPicture, addPanelRow } from './add-panel.variants';

type RowProps = {
	item: AddPanelItem;
	icons: AddPanelIcons;
	frame: 'circle' | 'square';
	label: string;
	/** The list shows only the choices: a press removes the row, so the focus has to move on. */
	removes: boolean;
	/** The search the item answers, to mark in its text with `highlight` (nothing without it). */
	matched: string;
	highlight: ((text: string, query: string) => ReactNode) | undefined;
};

/** The default « not possible » sign: a circle with a bar, drawn like the icons of an icon set (24 px grid, 1.8 stroke). */
const NotPossible = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.8}
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<circle cx="12" cy="12" r="8" />
		<path d="M6.3 6.3l11.4 11.4" />
	</svg>
);

const mark = (highlight: RowProps['highlight'], text: string, matched: string) =>
	highlight === undefined ? text : highlight(text, matched);

/** The sign at the end of the row: there already, not possible, chosen (take it back) or free (add it). */
const iconOf = (item: AddPanelItem, icons: AddPanelIcons, chosen: boolean) => {
	if (item.present === true) {
		return icons.present;
	}
	if (item.unavailable === true) {
		return icons.unavailable ?? <NotPossible />;
	}
	return chosen ? icons.remove : icons.add;
};

/**
 * One row. It reads only « is this one chosen » and « why was it refused » from the store, so a choice renders this row and
 * no other; it takes no panel context, so it does not render when the panel's data is unchanged around it.
 */
const RowView = ({ item, icons, frame, label, removes, matched, highlight }: RowProps) => {
	const store = useStore();
	const chosen = useSelect(store, (state) => state.choices.has(item.id));
	const reason = useSelect(store, (state) => state.refusals.get(item.id));
	const detailId = useId();
	const off = item.present === true || item.unavailable === true;
	const icon = iconOf(item, icons, chosen);
	return (
		<li>
			<button
				type="button"
				disabled={off}
				aria-pressed={off ? undefined : chosen}
				aria-label={label}
				aria-describedby={reason === undefined ? undefined : detailId}
				onClick={(event) => {
					if (removes) {
						focusAround(event.currentTarget.parentElement!);
					}
					store.toggle(item);
				}}
				className={cn(addPanelRow, addPanelRowWeb, 'enabled:cursor-pointer')}
			>
				{item.picture !== undefined && (
					<span aria-hidden className={cn(addPanelPicture(frame), off && 'opacity-55')}>
						{item.picture}
					</span>
				)}
				<span className="min-w-0 flex-1">
					<span className={cn(addPanelName, off && 'opacity-55')}>{mark(highlight, item.name, matched)}</span>
					{/* After a refusal the server's reason takes the place of the detail: the same line, cut like it, whole in the title. */}
					{reason === undefined ? (
						item.detail !== undefined && <span className={addPanelDetail}>{mark(highlight, item.detail, matched)}</span>
					) : (
						<span id={detailId} title={reason} className={addPanelDetail}>
							{reason}
						</span>
					)}
				</span>
				<span
					aria-hidden
					className={cn(
						addPanelIcon,
						off && 'opacity-45',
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
		before.item.unavailable === after.item.unavailable &&
		before.frame === after.frame &&
		before.item.picture === after.item.picture &&
		before.label === after.label &&
		before.removes === after.removes &&
		before.matched === after.matched,
);
