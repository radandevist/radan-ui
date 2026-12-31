import { Avatar as Base } from '@base-ui/react/avatar';

import { cn } from '../../lib/cn';
import type { AvatarProps, AvatarWebOnlyProps } from './avatar.contract';
import { toInitials, paletteIndex } from './avatar.initials';
import { AvatarIcon } from './avatar.parts.web';
import { AvatarSkeleton } from './avatar.skeleton.web';
import {
	avatar,
	avatarImage,
	avatarInitials,
	avatarNeutral,
	avatarKind,
	avatarSize,
	avatarTint,
} from './avatar.variants';

/**
 * The picture, else the initials, in one box of a fixed size: a slow or broken picture leaves the initials in place, and
 * nothing moves when it arrives. It holds no state beyond Base UI's; a row computes its initials and colour in the render.
 */
const AvatarRoot = ({
	name = '',
	src,
	size = 'md',
	kind = 'person',
	accessibilityLabel,
	className,
	children,
	...rest
}: AvatarProps & AvatarWebOnlyProps) => (
	<Base.Root
		data-slot="avatar"
		// Decoration unless it is given a name; then it is one image for a screen reader, whatever is inside.
		{...(accessibilityLabel === undefined
			? { 'aria-hidden': true }
			: { role: 'img', 'aria-label': accessibilityLabel })}
		{...rest}
		className={cn(avatar, avatarSize[size], avatarKind[kind], className)}
	>
		{src ? <Base.Image src={src} alt="" className={avatarImage} /> : null}
		<Base.Fallback
			data-slot="avatar-fallback"
			className={cn(
				'flex size-full items-center justify-center',
				children === undefined ? cn(avatarTint[paletteIndex(name) - 1], avatarInitials) : avatarNeutral,
			)}
		>
			{children === undefined ? <span>{toInitials(name)}</span> : children}
		</Base.Fallback>
	</Base.Root>
);

/** `Avatar` is the box; `.Icon` a glyph in place of the initials; `.Skeleton` its placeholder. */
export const Avatar = Object.assign(AvatarRoot, { Icon: AvatarIcon, Skeleton: AvatarSkeleton });

export type {
	AvatarIconProps,
	AvatarProps,
	AvatarSize,
	AvatarSkeletonProps,
	AvatarWebOnlyProps,
} from './avatar.contract';
