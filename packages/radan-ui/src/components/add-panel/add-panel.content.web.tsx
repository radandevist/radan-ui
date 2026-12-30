import { Dialog } from '@base-ui/react/dialog';
import { useRef } from 'react';

import { cn } from '../../lib/cn';
import { useSheetDrag } from '../sheet/sheet.drag';
import { sheetBackdrop } from '../sheet/sheet.variants';
import { useData } from './add-panel.context';
import type { AddPanelContentProps } from './add-panel.contract';
import { addPanelGrab, addPanelHandle, addPanelPopup } from './add-panel.variants';

/** The surface. The focus lands in the search box (the surface itself on a touch screen, so no keyboard rises). */
export const AddPanelContent = ({ className, children }: AddPanelContentProps) => {
	const { close } = useData();
	// A swipe that slid the surface away but did not close it (the panel asks « Leave without adding? »): it comes back.
	const { popupRef, backdropRef, handlers } = useSheetDrag(close, 'y');
	// One guard for the whole panel. The first choice makes the chips line appear and the list moves, so the second click of
	// a double click lands on whatever is under the pointer then (a neighbour row, « Choose all », the next chip). A click
	// with `detail` > 1 on another button than the one of the first click is stopped before it reaches it. Two separate
	// quick clicks have `detail` 1 each, and the keyboard 0: they count. The confirmation is a child of the panel, so its clicks pass here too; its button keeps its own protection as well.
	const first = useRef<Element | null>(null);
	return (
		<Dialog.Portal>
			<Dialog.Backdrop ref={backdropRef} forceRender data-slot="add-panel-backdrop" className={sheetBackdrop} />
			<Dialog.Popup
				ref={popupRef}
				data-slot="add-panel"
				initialFocus={(type) => (type === 'touch' ? true : (popupRef.current?.querySelector('input') ?? true))}
				className={cn(addPanelPopup, className)}
				onClickCapture={(event) => {
					const button = event.target instanceof Element ? event.target.closest('button') : null;
					if (button === null) {
						return;
					}
					if (event.detail > 1 && first.current !== null && first.current !== button) {
						event.stopPropagation();
						event.preventDefault();
						return;
					}
					if (event.detail < 2) {
						first.current = button;
					}
				}}
			>
				<div {...handlers} className={addPanelGrab}>
					<div aria-hidden className={addPanelHandle} />
				</div>
				{children}
			</Dialog.Popup>
		</Dialog.Portal>
	);
};
