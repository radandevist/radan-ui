import { cn } from '../../lib/cn';
import { addPanelTextButton } from './add-panel.variants';

// Web-only states, kept out of `add-panel.variants.ts` (shared classes, decision 3): hover and the keyboard ring.
export const addPanelCloseWeb =
	'outline-none hover:bg-muted focus-visible:not-sr-only focus-visible:absolute focus-visible:top-2 focus-visible:inset-e-2 focus-visible:size-11 focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-ring md:focus-visible:static md:focus-visible:size-9';
export const addPanelRowWeb = 'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring';
/** « Choose all », « Remove all », « Clear »: the text buttons. */
export const textButton = cn(addPanelTextButton, 'hover:decoration-foreground');
