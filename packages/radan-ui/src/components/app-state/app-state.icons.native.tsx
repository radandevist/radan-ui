import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { cn } from '../../lib/cn';
import type { StateIcon } from './app-state.contract';

// The five Tabler glyphs of the ready-made screens, drawn with Views (no svg on native, no icon package): a 32 px box
// (the pictogram's `size-8`) on Tabler's 24 grid × 4/3, 2 px strokes (1.75 × 4/3). Each screen has one fixed tone, so
// each glyph carries its tint as literal classes (Tailwind only generates what it reads). ponytail: approximations of
// the svg paths (an arc is a circle's top border, a triangle two border tricks); a real svg once react-native-svg is a
// peer of the library.
const tint = {
	neutral: {
		stroke: 'border-[color:var(--radan-ui-status-closed-foreground)]',
		fill: 'bg-[var(--radan-ui-status-closed-foreground)]',
		text: 'text-[var(--radan-ui-status-closed-foreground)]',
	},
	warning: {
		stroke: 'border-[color:var(--radan-ui-status-pending-foreground)]',
		fill: 'bg-[var(--radan-ui-status-pending-foreground)]',
	},
	danger: {
		stroke: 'border-[color:var(--radan-ui-status-breached-foreground)]',
		fill: 'bg-[var(--radan-ui-status-breached-foreground)]',
		text: 'text-[var(--radan-ui-status-breached-foreground)]',
		triangle: 'border-b-[color:var(--radan-ui-status-breached-foreground)]',
		hollow: 'border-b-[color:var(--radan-ui-status-breached-background)]',
	},
	info: {
		stroke: 'border-[color:var(--radan-ui-status-open-foreground)]',
		fill: 'bg-[var(--radan-ui-status-open-foreground)]',
		arc: 'border-t-[color:var(--radan-ui-status-open-foreground)]',
	},
} as const;

const Box = ({ className, children }: { className?: string; children: ReactNode }) => (
	<View className={cn('relative size-8', className)}>{children}</View>
);

/** The 45° slash of the « off » glyphs, corner to corner. */
const Slash = ({ fill }: { fill: string }) => (
	<View className={cn('absolute top-[15px] -left-px h-0.5 w-[34px] rotate-45 rounded-full', fill)} />
);

export const ZoomQuestionIcon: StateIcon = ({ className }) => (
	<Box className={className}>
		<View
			className={cn(
				'absolute top-1 left-1 size-[19px] items-center justify-center rounded-full border-2',
				tint.neutral.stroke,
			)}
		>
			<Text className={cn('text-[11px] leading-[13px] font-bold', tint.neutral.text)}>?</Text>
		</View>
		<View
			className={cn('absolute top-[23px] left-[18.5px] h-0.5 w-[11px] rotate-45 rounded-full', tint.neutral.fill)}
		/>
	</Box>
);

export const LockIcon: StateIcon = ({ className }) => (
	<Box className={className}>
		<View
			className={cn(
				'absolute top-1 left-[10.5px] h-[13px] w-[11px] rounded-t-full border-2 border-b-0',
				tint.warning.stroke,
			)}
		/>
		<View
			className={cn('absolute top-[15px] left-[7px] h-[13px] w-[18px] rounded-[3px] border-2', tint.warning.stroke)}
		/>
		<View className={cn('absolute top-[20px] left-[14.5px] size-[3px] rounded-full', tint.warning.fill)} />
	</Box>
);

export const ServerOffIcon: StateIcon = ({ className }) => (
	<Box className={className}>
		<View className={cn('absolute top-[5px] left-1 h-[11px] w-6 rounded-[4px] border-2', tint.danger.stroke)} />
		<View className={cn('absolute top-[16px] left-1 h-[11px] w-6 rounded-[4px] border-2', tint.danger.stroke)} />
		<View className={cn('absolute top-[9.5px] left-[8px] size-0.5 rounded-full', tint.danger.fill)} />
		<View className={cn('absolute top-[20.5px] left-[8px] size-0.5 rounded-full', tint.danger.fill)} />
		<Slash fill={tint.danger.fill} />
	</Box>
);

export const WifiOffIcon: StateIcon = ({ className }) => (
	<Box className={className}>
		{(
			[
				'top-[10px] left-[2px] size-7',
				'top-[14.5px] left-[6.5px] size-[19px]',
				'top-[19px] left-[11px] size-[10px]',
			] as const
		).map((arc) => (
			<View
				key={arc}
				className={cn('absolute rounded-full border-2 border-x-transparent border-b-transparent', arc, tint.info.arc)}
			/>
		))}
		<View className={cn('absolute top-[22.5px] left-[14.5px] size-[3px] rounded-full', tint.info.fill)} />
		<Slash fill={tint.info.fill} />
	</Box>
);

export const AlertTriangleIcon: StateIcon = ({ className }) => (
	<Box className={className}>
		<View
			className={cn(
				'absolute top-[3px] left-[2px] size-0 border-r-[14px] border-b-[25px] border-l-[14px] border-x-transparent',
				tint.danger.triangle,
			)}
		/>
		<View
			className={cn(
				'absolute top-[8.5px] left-[6px] size-0 border-r-[10px] border-b-[18px] border-l-[10px] border-x-transparent',
				tint.danger.hollow,
			)}
		/>
		<Text
			className={cn(
				'absolute top-[11px] right-0 left-0 text-center text-[12px] leading-[14px] font-bold',
				tint.danger.text,
			)}
		>
			!
		</Text>
	</Box>
);
