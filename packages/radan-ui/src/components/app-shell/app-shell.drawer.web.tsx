import type { MouseEvent } from 'react';

import { Sheet } from '../sheet/sheet.web';
import { DrawerContext } from './app-shell.context';
import type { AppShellDrawerProps } from './app-shell.contract';
import { useCloseAtMd, useCloseWatcher, useEdgeSwipe } from './app-shell.drawer';
import { shellDrawer } from './app-shell.variants';

/**
 * A tap on a link of the drawer follows it and closes the drawer; a button (a rail entry that previews a panel) leaves
 * it open. A disabled link (`aria-disabled`) does neither. It is heard in the capture phase: a menu of actions in the
 * drawer stops the presses that bubble (so a clickable row never sees them), and its link items must still close it.
 */
const closeOnLink = (close: () => void) => (e: MouseEvent<HTMLElement>) => {
	if (e.target instanceof Element && e.target.closest('a[href]:not([aria-disabled=true])')) {
		close();
	}
};

/**
 * The phone navigation: `Sheet` from the left, holding the app's own `AppShell.Rail` and `AppShell.Panel`. Nothing is
 * drawn before it opens (a closed dialog has no markup).
 */
export const Drawer = ({
	open,
	onOpenChange,
	children,
	closeLabel,
	edgeSwipe = true,
	'aria-label': label,
}: AppShellDrawerProps) => {
	useEdgeSwipe(open, onOpenChange, edgeSwipe);
	useCloseAtMd(open, onOpenChange);
	useCloseWatcher(open, onOpenChange);
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<Sheet.Content
				side="left"
				data-slot="app-shell-drawer"
				title={label}
				closeLabel={closeLabel}
				className={shellDrawer}
				onClickCapture={closeOnLink(() => onOpenChange(false))}
			>
				<DrawerContext value>{children}</DrawerContext>
			</Sheet.Content>
		</Sheet>
	);
};
