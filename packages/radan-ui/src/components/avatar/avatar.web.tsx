import { Avatar as Base } from '@base-ui/react/avatar';
import { Children } from 'react';

import { cn } from '../../lib/cn';
import type { AvatarProps, AvatarWebOnlyProps } from './avatar.contract';
import { toInitials, paletteIndex } from './avatar.initials';
import { AvatarIcon } from './avatar.parts.web';
import { AvatarSkeleton } from './avatar.skeleton.web';
import {
	avatar,
	avatarImage,
	avatarInitials,
	avatarInitialsText,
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
}: AvatarProps & AvatarWebOnlyProps) => {
	// null, false and nothing are no icon: the initials.
	const icon = Children.toArray(children).length > 0;
	return (
		<Base.Root
			data-slot="avatar"
			// Decoration unless it is given a name; then it is one image for a screen reader, whatever is inside.
			{...(!accessibilityLabel ? { 'aria-hidden': true } : { role: 'img', 'aria-label': accessibilityLabel })}
			{...rest}
			className={cn(avatar, avatarSize[size], avatarKind[kind], className)}
		>
			{/* `key`: a new picture is a new image, so the old one never shows beside the initials. */}
			{src ? <Base.Image key={src} src={src} alt="" className={avatarImage} /> : null}
			<Base.Fallback
				data-slot="avatar-fallback"
				className={cn(
					'flex size-full items-center justify-center',
					icon ? undefined : cn(avatarTint[paletteIndex(name) - 1], avatarInitials),
				)}
			>
				{icon ? children : <span className={avatarInitialsText}>{toInitials(name)}</span>}
			</Base.Fallback>
		</Base.Root>
	);
};

/** `Avatar` is the box; `.Icon` a glyph in place of the initials; `.Skeleton` its placeholder. */
export const Avatar = Object.assign(AvatarRoot, { Icon: AvatarIcon, Skeleton: AvatarSkeleton });

export type {
	AvatarIconProps,
	AvatarProps,
	AvatarSize,
	AvatarSkeletonProps,
	AvatarWebOnlyProps,
} from './avatar.contract';
