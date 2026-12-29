import { cn } from '../../lib/cn';
import { Button } from '../button/button.web';
import { Chip } from '../chip/chip.web';
import { inputField } from '../input/input.variants';
import { focusAround, focusSearch, useData, useStore, useWide } from './add-panel.context';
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
 * The application hears it in a transition: its request and the list it renders never hold the typing back.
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
	return (
		<>
			<p role="status" className="sr-only">
				{announce(all.length)}
			</p>
			{all.length > 0 && (
				<div className={addPanelChosenLine}>
					{shown.map((item) => (
						<Chip
							key={item.id}
							accessibilityLabel={removeLabel(item)}
							onClick={(event) => {
								focusAround(event.currentTarget);
								store.toggle(item);
							}}
						>
							<Chip.Label>{item.name}</Chip.Label>
							<Chip.Remove />
						</Chip>
					))}
					{crowded && (
						<>
							<Chip
								pressed={only}
								accessibilityLabel={showLabel}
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
								+{all.length - shown.length}
							</Chip>
							<Button
								variant="link"
								className={cn(textButton, 'ms-auto')}
								onClick={(event) => {
									focusSearch(event.currentTarget);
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
