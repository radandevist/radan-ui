import { Tooltip } from '@base-ui/react/tooltip';
import { useRender } from '@base-ui/react/use-render';
import { useContext, useId, useMemo } from 'react';

import { cn } from '../../lib/cn';
import { PhoneTopBar } from '../phone-top-bar/phone-top-bar.web';
import { AppShellContext, PanelGroupContext } from './app-shell.context';
import type {
	AppShellBodyProps,
	AppShellMainProps,
	AppShellPanelCountProps,
	AppShellPanelGroupProps,
	AppShellPanelItemProps,
	AppShellPanelProps,
	AppShellPanelTitleProps,
	AppShellPanelToggleProps,
	AppShellProps,
	AppShellRailBadgeProps,
	AppShellRailHomeProps,
	AppShellRailItemProps,
	AppShellRailProps,
	AppShellTopBarProps,
} from './app-shell.contract';
import {
	PanelCountSkeleton,
	PanelGroupSkeleton,
	PanelItemSkeleton,
	PanelSkeleton,
	PanelTitleSkeleton,
	PanelToggleSkeleton,
	RailHomeSkeleton,
	RailItemSkeleton,
	RailSkeleton,
	TopBarSkeleton,
} from './app-shell.skeleton.web';
import {
	shellActive,
	shellBody,
	shellMain,
	shellPanel,
	shellPanelCount,
	shellPanelGroup,
	shellPanelItem,
	shellPanelTitle,
	shellPanelToggle,
	shellRail,
	shellRailBadge,
	shellRailHome,
	shellRailItem,
	shellRoot,
	shellTooltip,
	shellTopBar,
} from './app-shell.variants';

export * from './app-shell.contract';

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring';
const entryState = `${focusRing} hover:text-sidebar-accent-foreground`;

const Root = ({ panelOpen = true, className, children }: AppShellProps) => {
	const panelId = useId();
	const shell = useMemo(() => ({ panelOpen, panelId }), [panelOpen, panelId]);
	return (
		<AppShellContext value={shell}>
			<div data-slot="app-shell" className={cn(shellRoot, className)}>
				{children}
			</div>
		</AppShellContext>
	);
};

const Rail = ({ className, ...props }: AppShellRailProps) => (
	<nav data-slot="app-shell-rail" className={cn(shellRail, className)} {...props} />
);

const RailHome = ({ render, className, ...props }: AppShellRailHomeProps) =>
	useRender({
		defaultTagName: 'a',
		render,
		props: { className: cn(shellRailHome, focusRing, 'focus-visible:ring-offset-2', className), ...props },
	});

/** The tooltip repeats the accessible name: one text, so what is seen and what is said never differ. */
const RailItem = ({ active = false, render, className, ...props }: AppShellRailItemProps) => {
	const link = useRender({
		defaultTagName: 'a',
		render,
		props: {
			'aria-current': active ? 'page' : undefined,
			className: cn(shellRailItem, entryState, active && shellActive, className),
			...props,
		},
	});
	return (
		<Tooltip.Root>
			<Tooltip.Trigger delay={0} render={link} />
			<Tooltip.Portal>
				<Tooltip.Positioner side="right" sideOffset={4} className="z-(--tooltip-layer,50)">
					<Tooltip.Popup data-slot="app-shell-tooltip" className={shellTooltip}>
						{props['aria-label']}
					</Tooltip.Popup>
				</Tooltip.Positioner>
			</Tooltip.Portal>
		</Tooltip.Root>
	);
};

const RailBadge = ({ children }: AppShellRailBadgeProps) => (
	<span aria-hidden className={shellRailBadge}>
		{children}
	</span>
);

/** Stays mounted while closed, so it slides both ways. */
const Panel = ({ className, ...props }: AppShellPanelProps) => {
	const { panelOpen, panelId } = useContext(AppShellContext);
	return <nav data-slot="app-shell-panel" className={cn(shellPanel(panelOpen), className)} {...props} id={panelId} />;
};

const PanelGroup = ({ className, children }: AppShellPanelGroupProps) => {
	const titleId = useId();
	return (
		<PanelGroupContext value={titleId}>
			<div role="group" aria-labelledby={titleId} className={cn(shellPanelGroup, className)}>
				{children}
			</div>
		</PanelGroupContext>
	);
};

const PanelTitle = ({ className, children }: AppShellPanelTitleProps) => (
	<div id={useContext(PanelGroupContext)} className={cn(shellPanelTitle, className)}>
		{children}
	</div>
);

const PanelItem = ({ active = false, render, className, ...props }: AppShellPanelItemProps) =>
	useRender({
		defaultTagName: 'a',
		render,
		props: {
			'aria-current': active ? 'page' : undefined,
			className: cn(shellPanelItem, entryState, active && shellActive, className),
			...props,
		},
	});

/** The space takes no room in the row, and keeps the name of the entry "Late 3", never "Late3". */
const PanelCount = ({ children }: AppShellPanelCountProps) => (
	<>
		{' '}
		<span className={shellPanelCount}>{children}</span>
	</>
);

const Body = ({ className, children }: AppShellBodyProps) => (
	<div data-slot="app-shell-body" className={cn(shellBody, className)}>
		{children}
	</div>
);

const TopBar = ({ className, children }: AppShellTopBarProps) => (
	<PhoneTopBar className={cn(shellTopBar, className)}>{children}</PhoneTopBar>
);

const PanelToggle = ({ className, children, ...props }: AppShellPanelToggleProps) => {
	const { panelOpen, panelId } = useContext(AppShellContext);
	return (
		<button
			type="button"
			data-slot="app-shell-panel-toggle"
			aria-expanded={panelOpen}
			aria-controls={panelId}
			className={cn(shellPanelToggle, focusRing, 'hover:bg-muted', className)}
			{...props}
		>
			{children ?? (
				// Tabler's `layout-sidebar`.
				<svg
					aria-hidden
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth={2}
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2zM9 4v16" />
				</svg>
			)}
		</button>
	);
};

const Main = ({ className, ...props }: AppShellMainProps) => (
	<main data-slot="app-shell-main" className={cn(shellMain, className)} {...props} />
);

/**
 * The application frame from md: `Rail` (56 px), `Panel` (247 px, `panelOpen` is yours), then `Body` with `TopBar` (64 px)
 * and `Main`, the only scroller. Below md the rail and the panel are hidden, the window scrolls, and the app opens its own
 * navigation. No router, text or data: links come through `render`.
 */
export const AppShell = Object.assign(Root, {
	Rail: Object.assign(Rail, {
		Home: Object.assign(RailHome, { Skeleton: RailHomeSkeleton }),
		Item: Object.assign(RailItem, { Skeleton: RailItemSkeleton }),
		Badge: RailBadge,
		Skeleton: RailSkeleton,
	}),
	Panel: Object.assign(Panel, {
		Group: Object.assign(PanelGroup, { Skeleton: PanelGroupSkeleton }),
		Title: Object.assign(PanelTitle, { Skeleton: PanelTitleSkeleton }),
		Item: Object.assign(PanelItem, { Skeleton: PanelItemSkeleton }),
		Count: Object.assign(PanelCount, { Skeleton: PanelCountSkeleton }),
		Skeleton: PanelSkeleton,
	}),
	Body,
	TopBar: Object.assign(TopBar, { Skeleton: TopBarSkeleton }),
	PanelToggle: Object.assign(PanelToggle, { Skeleton: PanelToggleSkeleton }),
	Main,
});
