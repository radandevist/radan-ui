import { useId } from 'react';

import { cn } from '../../lib/cn';
import { focusAround, useStore } from './add-panel.context';
import type { AddPanelIcons, AddPanelItem } from './add-panel.contract';
import { addPanelRowWeb } from './add-panel.states.web';
import { useSelect } from './add-panel.store';
import { addPanelDetail, addPanelIcon, addPanelName, addPanelPicture, addPanelRow } from './add-panel.variants';

type RowProps = {
	item: AddPanelItem;
	icons: AddPanelIcons;
	label: string;
	/** The list shows only the choices: a press removes the row, so the focus has to move on. */
	removes: boolean;
};

/**
 * One row. It reads only « is this one chosen » and « why was it refused » from the store, so a choice renders this row and
 * no other; it takes no panel context, so it does not render when the panel's data is unchanged around it.
 */
export const Row = ({ item, icons, label, removes }: RowProps) => {
	const store = useStore();
	const chosen = useSelect(store, (state) => state.choices.has(item.id));
	const reason = useSelect(store, (state) => state.refusals.get(item.id));
	const reasonId = useId();
	const present = item.present === true;
	const second = reason ?? item.detail;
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
					<span className={cn(addPanelName, present && 'opacity-55')}>{item.name}</span>
					{second !== undefined && (
						<span id={reasonId} className={cn(addPanelDetail, reason !== undefined && 'text-destructive')}>
							{second}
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
