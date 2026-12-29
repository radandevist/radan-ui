import { AlertDialog as Primitive } from '@base-ui/react/alert-dialog';

import { AlertDialogClose } from './alert-dialog.close.web';
import { AlertDialogContent } from './alert-dialog.content.web';
import type { AlertDialogProps } from './alert-dialog.contract';
import {
	AlertDialogActions,
	AlertDialogBody,
	AlertDialogDescription,
	AlertDialogTitle,
} from './alert-dialog.parts.web';

/** A confirmation dialog (`role="alertdialog"`): focus is trapped, Escape answers « no », a click outside does not. */
const AlertDialogRoot = ({ open, onOpenChange, onOpenChangeComplete, children }: AlertDialogProps) => (
	<Primitive.Root open={open} onOpenChange={(next) => onOpenChange(next)} onOpenChangeComplete={onOpenChangeComplete}>
		{children}
	</Primitive.Root>
);

/** `AlertDialog` holds the state; `.Content` is the window with `.Title`, `.Description`, `.Body`, `.Actions` and `.Close`. */
export const AlertDialog = Object.assign(AlertDialogRoot, {
	Content: AlertDialogContent,
	Title: AlertDialogTitle,
	Description: AlertDialogDescription,
	Body: AlertDialogBody,
	Actions: AlertDialogActions,
	Close: AlertDialogClose,
});

export type {
	AlertDialogActionsProps,
	AlertDialogBodyProps,
	AlertDialogCloseProps,
	AlertDialogContentProps,
	AlertDialogDescriptionProps,
	AlertDialogProps,
	AlertDialogTitleProps,
} from './alert-dialog.contract';
