/** The placeholder of a 24 px pill that is the app's own (the status of a `RecordList` row): fully rounded. For a `Badge` (20 px) use `Badge.Skeleton`. */
export type BonePillProps = {
	/**
	 * A Tailwind width class, e.g. `w-14`. Make it as wide as the real pill.
	 * @default 'w-16'
	 */
	width?: string;
	/** Extra classes for the pill: the margin, or a different height. */
	className?: string;
};
