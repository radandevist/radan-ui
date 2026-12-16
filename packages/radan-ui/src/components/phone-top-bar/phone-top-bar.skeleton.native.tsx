import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { PhoneTopBarSkeletonProps } from './phone-top-bar.contract';
import { phoneTopBarNativeSkeleton } from './phone-top-bar.variants';

/** The bar's silhouette: the leading button and the title, as bones, in the bar's own box (same height, same inset). */
export const PhoneTopBarSkeleton = ({ className }: PhoneTopBarSkeletonProps) => (
	<View
		accessibilityElementsHidden
		importantForAccessibility="no-hide-descendants"
		className={cn(phoneTopBarNativeSkeleton, className)}
	>
		<Bone className="-ml-1 size-11 shrink-0 rounded-lg" />
		<Bone className="h-6 w-40 rounded-md" />
	</View>
);
