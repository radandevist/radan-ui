import { Bone } from '@radandevist/radan-ui/bone';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';

import { definePlayground, quote, text } from './kit';

export default definePlayground({
	controls: { className: text('h-6 w-48 rounded-md') },
	view: (v) => (
		<BoneRegion className="w-full max-w-xs">
			<Bone className={String(v.className)} />
		</BoneRegion>
	),
	code: (v) =>
		`import { Bone } from '@radandevist/radan-ui/bone';\nimport { BoneRegion } from '@radandevist/radan-ui/bone-region';\n\n<BoneRegion className="w-full max-w-xs">\n  <Bone className=${quote(String(v.className))} />\n</BoneRegion>`,
});
