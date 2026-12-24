import { BoneLine } from '@radandevist/radan-ui/bone-line';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';

import { definePlayground, oneOf, pick, text } from './kit';

const sizes = ['xs', 'sm', 'md', 'lg'] as const;

export default definePlayground({
	controls: { size: pick('sm', ...sizes), width: text('w-2/3') },
	view: (v) => (
		<BoneRegion className="w-full max-w-xs">
			<BoneLine size={oneOf(sizes, v.size)} width={String(v.width)} />
		</BoneRegion>
	),
	code: (_v, attrs) =>
		`import { BoneLine } from '@radandevist/radan-ui/bone-line';\nimport { BoneRegion } from '@radandevist/radan-ui/bone-region';\n\n<BoneRegion className="w-full max-w-xs">\n  <BoneLine${attrs(['size', 'width'])} />\n</BoneRegion>`,
});
