import type { ReactElement, ReactNode } from 'react';

/**
 * The frame of a card: a grey outer wall around a white body. It is the look of a page. Do not use it in a drawer, a modal or a sheet: they use a simple bordered block.
 */
export type CardProps = {
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** `Card.Header`, then `Card.Body`. */
	children?: ReactNode;
};

/** The props every part of a card shares. */
export type CardPartProps = {
	/** Extra classes, for the layout. */
	className?: string;
	/** The content of the part. */
	children?: ReactNode;
};

/** The top row of the card: the heading on the left, any action (a pill, a button) on the right. */
export type CardHeaderProps = CardPartProps;
/** The icon and the label of the header, side by side. */
export type CardHeadingProps = CardPartProps;
/** The 14 px slot of the header icon. Its child is an svg: it fills the slot. */
export type CardIconProps = CardPartProps;

/** The small uppercase name of the card, in the header. One line, cut with an ellipsis. */
export type CardLabelProps = CardPartProps;
/**
 * What only the web `Card.Header.Label` takes.
 * @platform web
 */
export type CardLabelWebOnlyProps = {
	/** Renders the label as another element: `render={<h2 />}` makes it a real heading with the same look. */
	render?: ReactElement;
};
/**
 * What only the native `Card.Header.Label` takes.
 * @platform native
 */
export type CardLabelNativeOnlyProps = {
	/** `header` announces the label as a heading, as the web `render={<h2 />}` does. */
	accessibilityRole?: 'header';
};

/** The inner white panel of the card. It holds a title, a description and a footer, or your own content. */
export type CardBodyProps = CardPartProps;

/** The title of the card, in the body. One line, cut with an ellipsis. A heading for a screen reader. */
export type CardTitleProps = CardPartProps;
/**
 * What only the web `Card.Title` takes.
 * @platform web
 */
export type CardTitleWebOnlyProps = {
	/** Renders the title as another element. It is an `h3`: `render={<h2 />}` sets the level. */
	render?: ReactElement;
};
/**
 * What only the native `Card.Title` takes.
 * @platform native
 */
export type CardTitleNativeOnlyProps = {
	/**
	 * `header` announces the title as a heading, as the web `h3` does.
	 * @default 'header'
	 */
	accessibilityRole?: 'header';
};

/** A muted line under the title. */
export type CardDescriptionProps = CardPartProps;
/** The bottom line of the body: small muted text, such as a total. */
export type CardFooterProps = CardPartProps;

/** The skeleton of a card is a loading region: it holds the skeletons of the parts. */
export type CardSkeletonProps = {
	/** The announced "Loading…" text: translate it in the app. */
	label?: string;
	/** Extra classes, for the layout and the width. */
	className?: string;
	/** The skeletons of the header and the body. */
	children?: ReactNode;
};
/** The skeleton of the header row. */
export type CardHeaderSkeletonProps = CardPartProps;
/** The skeleton of the heading: it holds `Card.Header.Icon.Skeleton` and `Card.Header.Label.Skeleton`. */
export type CardHeadingSkeletonProps = CardPartProps;
/** The skeleton of the header icon: a bone the size of the 14 px slot. */
export type CardIconSkeletonProps = {
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the heading label: one bone line. */
export type CardLabelSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class (`w-24`), like a `BoneLine`'s.
	 * @default 'w-24'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the body: the real inner panel, with bones inside. */
export type CardBodySkeletonProps = CardPartProps;
/** A bone line of a title or a description: its width is a Tailwind width class. */
export type CardLineSkeletonProps = {
	/** The width of the bone, a Tailwind width class (`w-2/3`). */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the title: a bone as tall as the real title line. */
export type CardTitleSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-2/3'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the description: a smaller bone line under the title. */
export type CardDescriptionSkeletonProps = {
	/**
	 * The width of the bone, a Tailwind width class.
	 * @default 'w-1/2'
	 */
	width?: string;
	/** Extra classes. */
	className?: string;
};
/** The skeleton of the footer: the real bottom line, with bones inside. */
export type CardFooterSkeletonProps = CardPartProps;
