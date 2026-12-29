import { AlertDialog as Primitive } from '@base-ui/react/alert-dialog';

import type { AlertDialogCloseProps } from './alert-dialog.contract';

export const AlertDialogClose = ({ render, className, children }: AlertDialogCloseProps) => (
	<Primitive.Close render={render} className={className}>
		{children}
	</Primitive.Close>
);
