import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { BoneTextLine } from '@radandevist/radan-ui/bone-text-line';

import { definePlayground, oneOf, pick } from './kit';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', 'title'] as const;

export default definePlayground({
	controls: { size: pick('md', ...sizes), width: pick('w-2/3', 'w-1/3', 'w-1/2', 'w-2/3', 'w-full') },
	view: (v) => (
		<BoneRegion className="w-full max-w-xs">
			<BoneTextLine size={oneOf(sizes, v.size)} width={String(v.width)} />
		</BoneRegion>
	),
	code: (_v, attrs) =>
		`import { BoneTextLine } from '@radandevist/radan-ui/bone-text-line';\nimport { BoneRegion } from '@radandevist/radan-ui/bone-region';\n\n<BoneRegion className="w-full max-w-xs">\n  <BoneTextLine${attrs(['size', 'width'])} />\n</BoneRegion>`,
});
