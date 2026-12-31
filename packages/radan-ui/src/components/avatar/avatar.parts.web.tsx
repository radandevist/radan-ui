import { cn } from '../../lib/cn';
import type { AvatarIconProps } from './avatar.contract';
import { avatarIcon } from './avatar.variants';

/** `Avatar.Icon`: a glyph in place of the initials. */
export const AvatarIcon = ({ className, children }: AvatarIconProps) => (
	<span aria-hidden className={cn(avatarIcon, className)}>
		{children}
	</span>
);
