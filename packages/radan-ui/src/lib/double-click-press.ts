import type { Dialog } from '@base-ui/react/dialog';

/**
 * A modal that is opened by a double click must not be closed by the second click, which lands on its backdrop as an
 * outside press. Call it first in `onOpenChange`: it cancels that close and returns true. A single click (`detail` 1),
 * touch and the keyboard (`detail` 0) are not touched.
 */
export const keepOpenOnDoubleClick = (details: Dialog.Root.ChangeEventDetails) => {
	const { event } = details;
	if (details.reason === 'outside-press' && event instanceof MouseEvent && event.detail > 1) {
		details.cancel();
		return true;
	}
	return false;
};
