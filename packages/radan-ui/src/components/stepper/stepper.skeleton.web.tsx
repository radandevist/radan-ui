import { cn } from '../../lib/cn';
import { Bone } from '../bone/bone.web';
import type { StepperSkeletonProps } from './stepper.contract';
import { stepperRoot, stepperSkeletonButton, stepperSkeletonValue } from './stepper.variants';

/** The stepper's silhouette: − bone, value bone, + bone, same sizes and gap as the real one. */
export const StepperSkeleton = ({ className }: StepperSkeletonProps) => (
	<div className={cn(stepperRoot, className)}>
		<Bone className={stepperSkeletonButton} />
		<Bone className={stepperSkeletonValue} />
		<Bone className={stepperSkeletonButton} />
	</div>
);
