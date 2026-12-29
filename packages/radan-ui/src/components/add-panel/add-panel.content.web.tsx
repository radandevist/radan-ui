import { Dialog } from '@base-ui/react/dialog';

import { cn } from '../../lib/cn';
import { useSheetDrag } from '../sheet/sheet.drag';
import { sheetBackdrop } from '../sheet/sheet.variants';
import type { AddPanelContentProps } from './add-panel.contract';
import { useData } from './add-panel.context';
import { addPanelGrab, addPanelHandle, addPanelPopup } from './add-panel.variants';

/** The surface. The focus lands in the search box (the surface itself on a touch screen, so no keyboard rises). */
export const AddPanelContent = ({ className, children }: AddPanelContentProps) => {
	const { close } = useData();
	const { popupRef, backdropRef, handlers } = useSheetDrag(close, 'y');
	return (
		<Dialog.Portal>
			<Dialog.Backdrop ref={backdropRef} forceRender data-slot="add-panel-backdrop" className={sheetBackdrop} />
			<Dialog.Popup
				ref={popupRef}
				data-slot="add-panel"
				initialFocus={(type) => (type === 'touch' ? true : (popupRef.current?.querySelector('input') ?? true))}
				className={cn(addPanelPopup, className)}
			>
				<div {...handlers} className={addPanelGrab}>
					<div aria-hidden className={addPanelHandle} />
				</div>
				{children}
			</Dialog.Popup>
		</Dialog.Portal>
	);
};
