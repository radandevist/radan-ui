import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { StepperSkeletonFrameProps, StepperSkeletonProps } from './stepper.contract';
import { stepperRoot, stepperSkeletonButton, stepperSkeletonFrame, stepperSkeletonValue } from './stepper.variants';

/** The stepper's silhouette: − bone, value bone, + bone, same sizes and gap as the real one. */
const StepperSkeletonRoot = ({ className }: StepperSkeletonProps) => (
	<div className={cn(stepperRoot, className)}>
		<Bone className={stepperSkeletonButton} />
		<Bone className={stepperSkeletonValue} />
		<Bone className={stepperSkeletonButton} />
	</div>
);

/** `Stepper.Skeleton.Frame`: the in-frame field's silhouette, one bone as tall and wide as the frame. */
const StepperSkeletonFrame = ({ className }: StepperSkeletonFrameProps) => (
	<div className={cn(stepperRoot, className)}>
		<Bone className={stepperSkeletonFrame} />
	</div>
);

export const StepperSkeleton = Object.assign(StepperSkeletonRoot, { Frame: StepperSkeletonFrame });
