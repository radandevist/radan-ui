import { cn } from '../../lib/cn';
import type { BoneProps } from './bone.contract';
import { bone } from './bone.variants';

// One per real element, hidden from assistive tech, never given text or a role. The pulse stops under
// `prefers-reduced-motion` (a web media variant, so it lives here, not in the shared variants).
export const Bone = ({ className }: BoneProps) => (
	<div aria-hidden className={cn(bone, 'motion-reduce:animate-none', className)} />
);

export type { BoneProps } from './bone.contract';
