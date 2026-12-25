import type { ComponentProps, ComponentPropsWithoutRef, ComponentType, ReactElement, ReactNode } from 'react';

/** The four tints ShopKartOS uses, from the status palette (light and dark come with the tokens). */
export type StateTone = 'info' | 'neutral' | 'warning' | 'danger';

/** A 24-viewBox stroke icon component (Tabler, Lucide, an inline SVG): the block owns size and stroke. */
export type StateIcon = ComponentType<{ className?: string; stroke?: number }>;

/**
 * The error, not-found or offline screen: a pictogram, a title, one sentence and the actions. Text, icon, tone and
 * actions are yours: the block has no i18n, no router and no fetch. It fills its screen and centres its content.
 */
export type ErrorStateSharedProps = {
	/**
	 * `alert` for a failure, `status` for a state that fixes itself (offline).
	 * @default 'alert'
	 */
	role?: 'alert' | 'status';
	/** Extra classes, for the layout. */
	className?: string;
	/** `ErrorState.Pictogram`, `ErrorState.Title`, `ErrorState.Description`, `ErrorState.Actions`, `ErrorState.Details`. */
	children?: ReactNode;
};
/**
 * What only the web `ErrorState` takes: every prop of a `div`.
 * @platform web
 */
export type ErrorStateWebOnlyProps = Omit<ComponentPropsWithoutRef<'div'>, 'role' | 'className' | 'children'>;
/** The props of the web `ErrorState`. */
export type ErrorStateProps = ErrorStateSharedProps & ErrorStateWebOnlyProps;
/**
 * What only the native `ErrorState` and `EmptyState` take.
 * @platform native
 */
export type StateNativeOnlyProps = {
	/** The id tests use to find the block. The web has `data-testid`. */
	testID?: string;
};

/** The decorative picture: the icon on a tinted tile, inside two fading rings of the same tint. Screen readers skip it. */
export type ErrorStatePictogramProps = {
	/** The glyph, a 24-viewBox stroke icon component. */
	icon: StateIcon;
	/**
	 * The tint is your call: the pictogram is decorative.
	 * @default 'info'
	 */
	tone?: StateTone;
	/** Extra classes for the 144 px box (not the glyph). */
	className?: string;
};

/** The title of the screen. A heading: an `h1` on the web. */
export type ErrorStateTitleProps = {
	/** The title. */
	children: ReactNode;
	/** Extra classes. */
	className?: string;
};
/**
 * What only the web `ErrorState.Title` takes, on top of every prop of an `h1`.
 * @platform web
 */
export type ErrorStateTitleWebOnlyProps = {
	/** Renders the title as another element: `render={<h2 />}` keeps the look for a screen inside a page. */
	render?: ReactElement;
} & Omit<ComponentProps<'h1'>, 'children' | 'className' | 'render'>;
/**
 * What only the native titles (`ErrorState.Title` and `EmptyState.Title`) take.
 * @platform native
 */
export type StateTitleNativeOnlyProps = {
	/**
	 * `header` announces the title as a heading, as the web `h1` and `h2` do. `text` keeps the look without a heading, as the web `render={<div />}`.
	 * @default 'header'
	 */
	accessibilityRole?: 'header' | 'text';
};

/** The sentence under the title: the cause in plain words, and what to do next. */
export type ErrorStateDescriptionSharedProps = {
	/** Extra classes. */
	className?: string;
	/** The sentence. */
	children?: ReactNode;
};
/**
 * What only the web `ErrorState.Description` takes: every prop of a `p`.
 * @platform web
 */
export type ErrorStateDescriptionWebOnlyProps = Omit<ComponentPropsWithoutRef<'p'>, 'className' | 'children'>;
/** The props of the web `ErrorState.Description`. */
export type ErrorStateDescriptionProps = ErrorStateDescriptionSharedProps & ErrorStateDescriptionWebOnlyProps;

/** The row of buttons under the text: the way back, a retry. A 404 offers the way back only. */
export type ErrorStateActionsSharedProps = {
	/** Extra classes. */
	className?: string;
	/** The buttons. */
	children?: ReactNode;
};
/**
 * What only the web `ErrorState.Actions` takes: every prop of a `div`.
 * @platform web
 */
export type ErrorStateActionsWebOnlyProps = Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;
/** The props of the web `ErrorState.Actions`. */
export type ErrorStateActionsProps = ErrorStateActionsSharedProps & ErrorStateActionsWebOnlyProps;

/** The raw error, folded under its own label. Use it for the message a developer needs, not for the person. */
export type ErrorStateDetailsProps = {
	/** The text of the fold button ("Technical details"). */
	label: ReactNode;
	/** The raw error, shown as it is. */
	children: ReactNode;
	/** Extra classes. */
	className?: string;
};

/**
 * The five ready-made screens pair a pictogram and a tone, and take the same parts as `ErrorState` (`Title`,
 * `Description`, `Actions`, `Details`). Their props are the `ErrorState` ones, without `role`.
 */
export type ErrorPageSharedProps = {
	/** Extra classes, for the layout. */
	className?: string;
	/** The parts: `Title`, `Description`, `Actions`, `Details`. */
	children?: ReactNode;
};
/** Nothing at this address (404). Offer the way back, not "Try again". */
export type NotFoundStateProps = ErrorPageSharedProps;
/** Signed in, not allowed (403). Offer the way back, nothing to retry. */
export type ForbiddenStateProps = ErrorPageSharedProps;
/** A known server failure (500): its sentence, retry and back, the raw error under `Details`. */
export type ServerErrorStateProps = ErrorPageSharedProps;
/** A load that failed for no known reason: retry and back, the raw error under `Details`. */
export type LoadErrorStateProps = ErrorPageSharedProps;
/** No network. It is announced as a status because it fixes itself: reload when the network is back. */
export type OfflineStateProps = ErrorPageSharedProps;
/**
 * What only the web ready-made screens take: every prop of a `div`.
 * @platform web
 */
export type ErrorPageWebOnlyProps = Omit<ComponentPropsWithoutRef<'div'>, 'role' | 'className' | 'children'>;

export type EmptyStateSize = 'default' | 'compact';

/**
 * The empty state: two faint rings around a tilted tile, a title, a line of text and the actions. Use `compact` inside a card.
 */
export type EmptyStateSharedProps = {
	/**
	 * `default` has a 120 px pictogram. `compact` has 96 px: the sober variant for inside a card.
	 * @default 'default'
	 */
	size?: EmptyStateSize;
	/** Extra classes, for the layout. */
	className?: string;
	/** `EmptyState.Pictogram`, `EmptyState.Title`, `EmptyState.Text`, `EmptyState.Actions`. */
	children?: ReactNode;
};
/**
 * What only the web `EmptyState` takes: every prop of a `div`.
 * @platform web
 */
export type EmptyStateWebOnlyProps = Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;
/** The props of the web `EmptyState`. */
export type EmptyStateProps = EmptyStateSharedProps & EmptyStateWebOnlyProps;

/** The picture of an empty state: the icon on a tilted tile, inside two faint rings. Screen readers skip it. */
export type EmptyStatePictogramProps = {
	/** The glyph, a 24-viewBox stroke icon component. */
	icon: StateIcon;
	/** Classes for the glyph: the one documented override (the success tint). It replaces the muted default. */
	className?: string;
};

/** The title of an empty state: what is empty. A heading: an `h2` on the web. */
export type EmptyStateTitleProps = {
	/** The title. */
	children: ReactNode;
	/** Extra classes. */
	className?: string;
};
/**
 * What only the web `EmptyState.Title` takes, on top of every prop of an `h2`.
 * @platform web
 */
export type EmptyStateTitleWebOnlyProps = {
	/** Renders the title as another element: `render={<div />}` keeps the look without a heading. */
	render?: ReactElement;
} & Omit<ComponentProps<'h2'>, 'children' | 'className' | 'render'>;

/** The line under the title: why it is empty, and what to do. */
export type EmptyStateTextSharedProps = {
	/** Extra classes. */
	className?: string;
	/** The text. */
	children?: ReactNode;
};
/**
 * What only the web `EmptyState.Text` takes: every prop of a `p`.
 * @platform web
 */
export type EmptyStateTextWebOnlyProps = Omit<ComponentPropsWithoutRef<'p'>, 'className' | 'children'>;
/** The props of the web `EmptyState.Text`. */
export type EmptyStateTextProps = EmptyStateTextSharedProps & EmptyStateTextWebOnlyProps;

/** The buttons under the text: the action that fills the list. */
export type EmptyStateActionsSharedProps = {
	/** Extra classes. */
	className?: string;
	/** The buttons. */
	children?: ReactNode;
};
/**
 * What only the web `EmptyState.Actions` takes: every prop of a `div`.
 * @platform web
 */
export type EmptyStateActionsWebOnlyProps = Omit<ComponentPropsWithoutRef<'div'>, 'className' | 'children'>;
/** The props of the web `EmptyState.Actions`. */
export type EmptyStateActionsProps = EmptyStateActionsSharedProps & EmptyStateActionsWebOnlyProps;
