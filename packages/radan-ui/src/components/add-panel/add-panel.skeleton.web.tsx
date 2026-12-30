import { use } from 'react';

import { cn } from '../../lib/cn';
import { BoneRegion } from '../bone-region/bone-region.web';
import { BoneTextLine } from '../bone-text-line/bone-text-line.web';
import { Bone } from '../bone/bone.web';
import { DataContext } from './add-panel.context';
import type { AddPanelSkeletonProps } from './add-panel.contract';
import { addPanelIcon, addPanelRow } from './add-panel.variants';

/** The rows while the search loads: the real row's boxes (picture, two lines, the icon button), one bone each. */
export const AddPanelSkeleton = ({ label, rows = 8 }: AddPanelSkeletonProps) => {
	// A public part: it also draws alone, outside the panel, as a loading fallback (a circle then).
	const pictureFrame = use(DataContext)?.pictureFrame;
	return (
		<BoneRegion label={label} className="gap-0">
			{Array.from({ length: rows }, (_, index) => (
				<div key={index} className={cn(addPanelRow, 'cursor-default')}>
					<Bone className={cn('size-8 shrink-0', pictureFrame === 'square' ? 'rounded-lg' : 'rounded-full')} />
					<div className="min-w-0 flex-1">
						<BoneTextLine size="md" width={index % 3 === 0 ? 'w-2/5' : 'w-3/5'} />
						<BoneTextLine size="sm" width="w-4/5" />
					</div>
					<span className={addPanelIcon}>
						<Bone className="size-5 rounded-control" />
					</span>
				</div>
			))}
		</BoneRegion>
	);
};
