import { flushSync } from 'react-dom';

import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { Chip } from '../chip/chip.web';
import { inputField } from '../input/input.variants';
import { focusSearch, useData, useStore, useWide } from './add-panel.context';
import type { AddPanelChosenProps, AddPanelSearchProps } from './add-panel.contract';
import { textButton } from './add-panel.states.web';
import { useSelect } from './add-panel.store';
import { addPanelChosenLine, addPanelSearchZone } from './add-panel.variants';

const glyph = {
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 2,
	strokeLinecap: 'round',
} as const;

/**
 * The search box: the text is in the store, so a keystroke renders this box and, when it empties or fills it, the caption.
 * The panel searches once the typing has paused (`debounce`), so the typing never waits on the server or on the list.
 */
export const AddPanelSearch = ({ label, placeholder, clearLabel, className }: AddPanelSearchProps) => {
	const store = useStore();
	const { search } = useData();
	const query = useSelect(store, (state) => state.query);
	return (
		<div className={cn(addPanelSearchZone, className)}>
			<label
				className={cn(
					inputField,
					'flex items-center gap-2.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30',
				)}
			>
				<svg aria-hidden {...glyph} className="size-[18px] shrink-0 text-muted-foreground">
					<circle cx="10.5" cy="10.5" r="6.5" />
					<path d="M20 20l-4.5-4.5" />
				</svg>
				<input
					type="text"
					data-slot="add-panel-search"
					aria-label={label}
					placeholder={placeholder}
					autoComplete="off"
					value={query}
					onChange={(event) => search(event.target.value)}
					className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
				/>
				{query !== '' && (
					<Button
						variant="link"
						className={textButton}
						onClick={(event) => {
							search('');
							focusSearch(event.currentTarget);
						}}
					>
						{clearLabel}
					</Button>
				)}
			</label>
		</div>
	);
};

/** After a chip is removed the focus goes to the chip now at its place (else the last one, else the search box): never to a button that went with it. */
const focusChip = (line: HTMLElement, dialog: Element | null, index: number) => {
	const buttons = [...line.querySelectorAll<HTMLElement>('button')];
	const target = buttons[Math.min(index, buttons.length - 1)];
	// The line goes with the last chip: its old buttons are gone from the page.
	if (target && line.isConnected) {
		target.focus();
	} else if (dialog) {
		focusSearch(dialog);
	}
};

/** The choices on one line: chips, « +98 » (only the choices in the list), « Remove all ». It announces the count. */
export const AddPanelChosen = ({ removeLabel, showLabel, clearLabel, announce }: AddPanelChosenProps) => {
	const store = useStore();
	const { scrollRef, search } = useData();
	const wide = useWide();
	const choices = useSelect(store, (state) => state.choices);
	const only = useSelect(store, (state) => state.only);
	const all = [...choices.values()];
	const room = wide ? 3 : 2;
	const crowded = all.length > room;
	const shown = all.slice(0, crowded ? room - 1 : room);
	const rest = all.length - shown.length;
	// Two chosen people with the same name are told apart by their detail (the e-mail), shown instead of the name (the accessible name holds both).
	const seen = new Set<string>();
	const twins = new Set<string>();
	for (const item of all) {
		(seen.has(item.name) ? twins : seen).add(item.name);
	}
	return (
		<>
			<p role="status" className="sr-only">
				{announce(all.length)}
			</p>
			{all.length > 0 && (
				<div className={addPanelChosenLine}>
					{shown.map((item, index) => (
						<Chip
							key={item.id}
							accessibilityLabel={
								item.detail === undefined ? removeLabel(item) : `${removeLabel(item)}, ${item.detail}`
							}
							// A chip takes its share only: the line divided by the chips shown, so a name alone is whole and a long
							// one crushes nobody; what does not fit is in « +N ».
							style={{ maxWidth: `${100 / shown.length}%` }}
							onClick={(event) => {
								const line = event.currentTarget.parentElement;
								const dialog = event.currentTarget.closest('[role="dialog"]');
								flushSync(() => store.toggle(item));
								if (line) {
									focusChip(line, dialog, index);
								}
							}}
						>
							{twins.has(item.name) && item.detail !== undefined ? (
								<Chip.Label className="flex">
									<Tail text={item.detail} />
								</Chip.Label>
							) : (
								<Chip.Label>{item.name}</Chip.Label>
							)}
							<Chip.Remove />
						</Chip>
					))}
					{crowded && (
						<>
							<Chip
								pressed={only}
								// The visible text (« +98 ») is the start of the name.
								accessibilityLabel={`+${rest} ${showLabel}`}
								title={showLabel}
								className="shrink-0"
								onPress={() => {
									if (store.get().query !== '') {
										search('');
									}
									store.setOnly(!only);
									scrollRef.current?.scrollTo({ top: 0 });
								}}
							>
								+{rest}
							</Chip>
							<Button
								variant="link"
								className={cn(textButton, 'ms-auto')}
								onClick={(event) => {
									focusSearch(event.currentTarget, true);
									store.clear();
								}}
							>
								{clearLabel}
							</Button>
						</>
					)}
				</div>
			)}
		</>
	);
};

/**
 * The detail of a chip that told no name apart: three parts so the start and the end stay visible. The start shrinks, the
 * last four characters before the « @ » stay, and the domain shrinks first. No cut can tell apart what is alike at both
 * ends. `whitespace-pre` keeps the spaces a cut would drop.
 */
const Tail = ({ text }: { text: string }) => {
	const at = text.indexOf('@');
	const local = at > 0 ? at : text.length;
	const cut = Math.max(0, local - 4);
	return (
		<>
			<span className="min-w-0 truncate whitespace-pre">{text.slice(0, cut)}</span>
			<span className="shrink-0 whitespace-pre">{text.slice(cut, local)}</span>
			{local < text.length && <span className="min-w-9 shrink-[100] truncate whitespace-pre">{text.slice(local)}</span>}
		</>
	);
};
