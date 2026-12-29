import { Dialog } from '@base-ui/react/dialog';
import type { ElementType } from 'react';

import { cn } from '../../lib/cn';
import type { AddPanelHeaderProps, AddPanelTextProps } from './add-panel.contract';
import { addPanelCloseWeb } from './add-panel.states.web';
import {
	addPanelClose,
	addPanelDescription,
	addPanelHeader,
	addPanelTitle,
} from './add-panel.variants';

export const AddPanelHeader = ({ closeLabel, children }: AddPanelHeaderProps) => (
	<div className={addPanelHeader}>
		<div className="min-w-0 flex-1">{children}</div>
		<Dialog.Close aria-label={closeLabel} className={cn(addPanelClose, addPanelCloseWeb)}>
			<svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
				<path d="M6 6l12 12M18 6L6 18" />
			</svg>
		</Dialog.Close>
	</div>
);

// The title and the description are one shape: a Base UI part with the panel's classes first and the caller's after.
const text =
	(Part: ElementType, base: string) =>
	({ className, children }: AddPanelTextProps) => <Part className={cn(base, className)}>{children}</Part>;

export const AddPanelTitle = text(Dialog.Title, addPanelTitle);
export const AddPanelDescription = text(Dialog.Description, addPanelDescription);
