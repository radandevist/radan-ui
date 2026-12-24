import { View } from 'react-native';

import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.native';
import type { StepperSkeletonFrameProps, StepperSkeletonProps } from './stepper.contract';
import {
	stepperNativeFrameHeight,
	stepperRoot,
	stepperSkeletonButton,
	stepperSkeletonFrame,
	stepperSkeletonValue,
} from './stepper.variants';

/** The stepper's silhouette: − bone, value bone, + bone, same sizes and gap as the real one. */
const StepperSkeletonRoot = ({ className }: StepperSkeletonProps) => (
	<View className={cn(stepperRoot, 'flex-row self-start', className)}>
		<Bone className={stepperSkeletonButton} />
		<Bone className={stepperSkeletonValue} />
		<Bone className={stepperSkeletonButton} />
	</View>
);

/** `Stepper.Skeleton.Frame`: the in-frame field's silhouette, one bone as tall and wide as the frame. */
const StepperSkeletonFrame = ({ className }: StepperSkeletonFrameProps) => (
	<View className={cn(stepperRoot, 'flex-row self-start', className)}>
		<Bone className={cn(stepperSkeletonFrame, stepperNativeFrameHeight)} />
	</View>
);

export const StepperSkeleton = Object.assign(StepperSkeletonRoot, { Frame: StepperSkeletonFrame });
