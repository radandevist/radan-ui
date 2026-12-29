import { AlertDialog as Primitive } from '@base-ui/react/alert-dialog';

import { cn } from '../../lib/cn';
import type { AlertDialogContentProps } from './alert-dialog.contract';
import { alertDialogBackdrop, alertDialogPopup } from './alert-dialog.variants';

export const AlertDialogContent = ({ className, children, ...rest }: AlertDialogContentProps) => (
	<Primitive.Portal>
		<Primitive.Backdrop data-slot="alert-dialog-backdrop" forceRender className={alertDialogBackdrop} />
		<Primitive.Popup data-slot="alert-dialog" {...rest} className={cn(alertDialogPopup, className)}>
			{children}
		</Primitive.Popup>
	</Primitive.Portal>
);
