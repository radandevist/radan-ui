import { cva } from 'class-variance-authority';

/** The real line box of each text size: text-xs 16 px, text-sm / 13 px 20 px, text-base 24 px, text-xl 28 px, the title 32 px. */
export const boneTextLineBox = cva('flex flex-row items-center', {
	variants: { size: { xs: 'h-4', sm: 'h-5', md: 'h-5', lg: 'h-6', xl: 'h-7', title: 'h-8' } },
	defaultVariants: { size: 'md' },
});

/** The bar's glyph height per text size: xs 12, sm 14, md 16, lg 20, xl 20, title 28 px. */
export const boneTextLineBar = cva('rounded-md', {
	variants: { size: { xs: 'h-3', sm: 'h-3.5', md: 'h-4', lg: 'h-5', xl: 'h-5', title: 'h-7' } },
	defaultVariants: { size: 'md' },
});
