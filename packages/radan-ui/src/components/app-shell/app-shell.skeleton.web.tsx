import { useContext } from 'react';

import { cn } from '../../lib/cn';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import { PhoneTopBar } from '../phone-top-bar/phone-top-bar.web';
import { AppShellContext } from './app-shell.context';
import type {
	AppShellPanelItemSkeletonProps,
	AppShellSkeletonIconProps,
	AppShellSkeletonLineProps,
	AppShellSkeletonProps,
	AppShellTopBarSkeletonProps,
} from './app-shell.contract';
import {
	shellPanel,
	shellPanelCount,
	shellPanelGroup,
	shellPanelItem,
	shellPanelTitle,
	shellPanelToggle,
	shellRail,
	shellRailHome,
	shellRailItem,
	shellTopBar,
} from './app-shell.variants';

// Every box is the real part's class list, a plain div: no landmark, no name. The page's skeleton in `Main` says "Loading…".
export const RailSkeleton = ({ className, ...props }: AppShellSkeletonProps) => (
	<div data-slot="app-shell-rail" className={cn(shellRail, className)} {...props} />
);

export const RailHomeSkeleton = ({ className, ...props }: AppShellSkeletonIconProps) => (
	<div className={cn(shellRailHome, 'bg-transparent shadow-none', className)} {...props}>
		<Bone className="size-8 rounded-lg" />
	</div>
);

export const RailItemSkeleton = ({ className, ...props }: AppShellSkeletonIconProps) => (
	<div className={cn(shellRailItem, className)} {...props}>
		<Bone className="size-4 rounded" />
	</div>
);

/** It takes the panel's id: a real toggle can stand beside it. */
export const PanelSkeleton = ({ className, ...props }: AppShellSkeletonProps) => {
	const { panelOpen, panelId } = useContext(AppShellContext);
	return <div data-slot="app-shell-panel" className={cn(shellPanel(panelOpen), className)} {...props} id={panelId} />;
};

export const PanelGroupSkeleton = ({ className, ...props }: AppShellSkeletonProps) => (
	<div className={cn(shellPanelGroup, className)} {...props} />
);

export const PanelTitleSkeleton = ({ width = 'w-20', className, ...props }: AppShellSkeletonLineProps) => (
	<div className={cn(shellPanelTitle, className)} {...props}>
		<BoneTextLine width={width} />
	</div>
);

export const PanelItemSkeleton = ({
	width = 'w-28',
	className,
	children,
	...props
}: AppShellPanelItemSkeletonProps) => (
	<div className={cn(shellPanelItem, className)} {...props}>
		<Bone className="size-4 shrink-0 rounded" />
		<BoneTextLine width={width} />
		{children}
	</div>
);

export const PanelCountSkeleton = ({ width = 'w-5', className, ...props }: AppShellSkeletonLineProps) => (
	<div className={cn(shellPanelCount, className)} {...props}>
		<BoneTextLine size="xs" width={width} />
	</div>
);

export const PanelToggleSkeleton = ({ className, ...props }: AppShellSkeletonIconProps) => (
	<div className={cn(shellPanelToggle, className)} {...props}>
		<Bone className="size-4 rounded" />
	</div>
);

/** The real bar with the bone of the phone's menu button, which gives it its height there; the rest is the caller's. */
export const TopBarSkeleton = ({ className, children, ...props }: AppShellTopBarSkeletonProps) => (
	<PhoneTopBar className={cn(shellTopBar, className)} {...props}>
		<Bone className="-ml-1 size-11 shrink-0 rounded-lg md:hidden" />
		{children}
	</PhoneTopBar>
);
