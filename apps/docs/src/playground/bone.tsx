import { Bone } from '@radandevist/radan-ui/bone';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';

import { definePlayground, pick, quote } from './kit';

export default definePlayground({
	controls: {
		className: pick(
			'h-6 w-48 rounded-md',
			'h-6 w-48 rounded-md',
			'h-9 w-32 rounded-md',
			'h-6 w-24 rounded-full',
			'h-14 w-14 rounded-xl',
		),
	},
	view: (v) => (
		<BoneRegion className="w-full max-w-xs">
			<Bone className={String(v.className)} />
		</BoneRegion>
	),
	code: (v) =>
		`import { Bone } from '@radandevist/radan-ui/bone';\nimport { BoneRegion } from '@radandevist/radan-ui/bone-region';\n\n<BoneRegion className="w-full max-w-xs">\n  <Bone className=${quote(String(v.className))} />\n</BoneRegion>`,
});
