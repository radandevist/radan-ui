import { cva } from 'class-variance-authority';

// Classes valid on both platforms: no hover:, focus-visible: or color-mix() here (platform states live in each file).
export const pageBackVariants = cva(
	'flex size-11 shrink-0 items-center justify-center rounded-control text-foreground',
);

/** The back arrow's silhouette (the fill + pulse come from `Bone`). */
export const pageBackSkeletonVariants = cva('size-11 shrink-0 rounded-control');

// Native: no svg (the arrow is drawn: a 14 px stroke and a chevron of two borders, Tabler's arrow-left on a 24 px box),
// no `hover:` / `focus-visible:` (`active:` is the press feedback, the system draws the focus), the screens stacked as
// two absolute layers of the stack (the leaving one and the current one) instead of view-transition snapshots.

/** Native: the arrow's 24 px box and its two strokes, in the arrow's colour. */
export const pageBackNativeArrow = {
	box: 'size-6 justify-center',
	shaft: 'absolute left-[5px] h-0.5 w-[14px] rounded-full bg-foreground',
	head: 'absolute left-[6px] size-[9px] rotate-45 border-b-2 border-l-2 border-foreground',
} as const;

/** Native: the stack fills its parent and clips the screens sliding out of it. */
export const pageStackNative = 'flex-1 overflow-hidden';
/** Native: the fill of each screen of the stack, the page background (a screen sliding over must hide the one under it). */
export const pageStackNativeLayer = 'flex-1 bg-background';
/** Native: the iPhone style's black veil over the screen pushed under (its opacity 0 → 0.1 is animated by the native file). */
export const pageStackNativeVeil = 'flex-1 bg-black';
