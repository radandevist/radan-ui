import { BonePill } from '@radandevist/radan-ui/bone-pill';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';

import { definePlayground, text } from './kit';

export default definePlayground({
	controls: { width: text('w-24') },
	view: (v) => (
		<BoneRegion className="w-full max-w-xs">
			<BonePill width={String(v.width)} />
		</BoneRegion>
	),
	code: (_v, attrs) =>
		`import { BonePill } from '@radandevist/radan-ui/bone-pill';\nimport { BoneRegion } from '@radandevist/radan-ui/bone-region';\n\n<BoneRegion className="w-full max-w-xs">\n  <BonePill${attrs(['width'])} />\n</BoneRegion>`,
});
