import data from '@/generated/options.json';
import { BoneRegion } from '@radandevist/radan-ui/bone-region';
import { BoneText } from '@radandevist/radan-ui/bone-text';
import { BoneTextLine } from '@radandevist/radan-ui/bone-text-line';

import { definePlayground, text } from './kit';

// The library's own default (`boneLoading`), as the contract states it: never typed here a second time.
const announced = (data['bone-region'].find((o) => o.key === 'label')?.default ?? '').slice(1, -1);

export default definePlayground({
	controls: { label: text(announced) },
	view: (v) => (
		<div className="w-full max-w-xs">
			<BoneRegion label={String(v.label) || undefined}>
				<BoneTextLine size="title" width="w-2/3" />
				<BoneText lines={2} />
			</BoneRegion>
			{/* Not part of the code: the label is never seen, so the example says it. */}
			<p className="mt-4 text-sm text-muted-foreground">A screen reader says: « {String(v.label) || announced} »</p>
		</div>
	),
	code: (_v, attrs) =>
		`import { BoneRegion } from '@radandevist/radan-ui/bone-region';\nimport { BoneText } from '@radandevist/radan-ui/bone-text';\nimport { BoneTextLine } from '@radandevist/radan-ui/bone-text-line';\n\n<BoneRegion${attrs(['label'])}>\n  <BoneTextLine size="title" width="w-2/3" />\n  <BoneText lines={2} />\n</BoneRegion>`,
});
