import { cn } from '../../lib/cn';
import type { CollapseProps } from './collapse.contract';
import { collapseClip, collapseContent, collapseRoom } from './collapse.variants';

/**
 * THE appear / disappear animation: anything that appears or disappears in a bar or a page goes through it.
 * Opening, the room leads and the content comes in 40 ms later; closing, both start together and the content is gone
 * at half time (120 of the 240 ms).
 * Closed, it stays mounted but is `inert` and `aria-hidden`: out of the tab order, unheard, not clickable. A card that
 * loads puts `aria-busy` on its own visible wrapper, never on a closed Collapse (its `aria-hidden` would hide it).
 */
export const Collapse = ({ open, axis = 'x', from = 'left', className, onClosed, children }: CollapseProps) => (
	<div
		data-collapse={axis}
		data-from={from}
		data-open={open || undefined}
		aria-hidden={!open || undefined}
		inert={!open}
		className={cn(collapseRoom(axis, from, open), className)}
		onTransitionEnd={
			onClosed
				? (e) => {
						// The room's own transition, not a child's: the track has reached 0fr.
						if (!open && e.target === e.currentTarget && e.propertyName.startsWith('grid-template-')) {
							onClosed();
						}
					}
				: undefined
		}
	>
		<div className={collapseClip(axis, from)}>
			<div className={collapseContent(axis, from, open)}>{children}</div>
		</div>
	</div>
);
