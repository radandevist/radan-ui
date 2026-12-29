import { AlertDialog as Primitive } from '@base-ui/react/alert-dialog';
import type { ElementType, ReactNode } from 'react';

import { cn } from '../../lib/cn';
import {
	alertDialogActions,
	alertDialogBody,
	alertDialogDescription,
	alertDialogTitle,
} from './alert-dialog.variants';

// The four text parts are one shape: an element with the part's classes first and the caller's after.
const part =
	(Element: ElementType, base: string, slot?: string) =>
	({ className, children }: { className?: string; children: ReactNode }) => (
		<Element data-slot={slot} className={cn(base, className)}>
			{children}
		</Element>
	);

export const AlertDialogTitle = part(Primitive.Title, alertDialogTitle);
export const AlertDialogDescription = part(Primitive.Description, alertDialogDescription);
export const AlertDialogBody = part('div', alertDialogBody, 'alert-dialog-body');
export const AlertDialogActions = part('div', alertDialogActions);
