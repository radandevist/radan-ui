import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { BoneText } from '@radandevist/radan-ui/bone-text';

import { definePlayground, num, oneOf, pick } from './kit';

const sizes = ['xs', 'sm', 'md', 'lg'] as const;

export default definePlayground({
	controls: { lines: num(3, 1, 8), size: pick('sm', ...sizes) },
	view: (v) => (
		<BoneRegion className="w-full max-w-xs">
			<BoneText lines={Number(v.lines)} size={oneOf(sizes, v.size)} />
		</BoneRegion>
	),
	code: (_v, attrs) =>
		`import { BoneText } from '@radandevist/radan-ui/bone-text';\nimport { BoneRegion } from '@radandevist/radan-ui/bone-region';\n\n<BoneRegion className="w-full max-w-xs">\n  <BoneText${attrs(['lines', 'size'])} />\n</BoneRegion>`,
});
