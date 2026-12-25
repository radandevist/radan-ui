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
export const RailSkeleton = ({ className, children }: AppShellSkeletonProps) => (
	<div data-slot="app-shell-rail" className={cn(shellRail, className)}>
		{children}
	</div>
);

export const RailHomeSkeleton = ({ className }: AppShellSkeletonIconProps) => (
	<div className={cn(shellRailHome, 'bg-transparent shadow-none', className)}>
		<Bone className="size-8 rounded-lg" />
	</div>
);

export const RailItemSkeleton = ({ className }: AppShellSkeletonIconProps) => (
	<div className={cn(shellRailItem, className)}>
		<Bone className="size-4 rounded" />
	</div>
);

export const PanelSkeleton = ({ className, children }: AppShellSkeletonProps) => (
	<div data-slot="app-shell-panel" className={cn(shellPanel(useContext(AppShellContext).panelOpen), className)}>
		{children}
	</div>
);

export const PanelGroupSkeleton = ({ className, children }: AppShellSkeletonProps) => (
	<div className={cn(shellPanelGroup, className)}>{children}</div>
);

export const PanelTitleSkeleton = ({ width = 'w-20', className }: AppShellSkeletonLineProps) => (
	<div className={cn(shellPanelTitle, className)}>
		<BoneTextLine width={width} />
	</div>
);

export const PanelItemSkeleton = ({ width = 'w-28', className, children }: AppShellPanelItemSkeletonProps) => (
	<div className={cn(shellPanelItem, className)}>
		<Bone className="size-4 shrink-0 rounded" />
		<BoneTextLine width={width} />
		{children}
	</div>
);

export const PanelCountSkeleton = ({ width = 'w-5', className }: AppShellSkeletonLineProps) => (
	<div className={cn(shellPanelCount, className)}>
		<BoneTextLine size="xs" width={width} />
	</div>
);

export const PanelToggleSkeleton = ({ className }: AppShellSkeletonIconProps) => (
	<div className={cn(shellPanelToggle, className)}>
		<Bone className="size-4 rounded" />
	</div>
);

/** The real bar with the bone of the phone's menu button, which gives it its height there; the rest is the caller's. */
export const TopBarSkeleton = ({ className, children }: AppShellSkeletonProps) => (
	<PhoneTopBar className={cn(shellTopBar, className)}>
		<Bone className="-ml-1 size-11 shrink-0 rounded-lg md:hidden" />
		{children}
	</PhoneTopBar>
);
