import { Icon } from '@/components/icon';
import { Button } from '@radandevist/radan-ui/button';

import { bool, definePlayground, oneOf, pick, text, type Value } from './kit';

const variants = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] as const;
// Small to large, as the picker and both « size » rows show them.
const sizes = ['xs', 'sm', 'default', 'lg', 'icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const;
const isIcon = (size: Value | undefined) => String(size).startsWith('icon');

export default definePlayground({
	controls: {
		children: text('Save'),
		variant: pick('default', ...variants),
		size: pick('default', ...sizes),
		loading: bool(),
		disabled: bool(),
	},
	sameAs: { 'Button.Skeleton.size': 'size' },
	view: (v) => (
		<Button
			variant={oneOf(variants, v.variant)}
			size={oneOf(sizes, v.size)}
			loading={v.loading === true}
			disabled={v.disabled === true}
			accessibilityLabel={isIcon(v.size) ? 'Add' : undefined}
		>
			{isIcon(v.size) ? <Icon d="M12 5v14M5 12h14" className="size-[1.1em]" /> : String(v.children)}
		</Button>
	),
	code: (v, attrs) =>
		`import { Button } from '@radandevist/radan-ui/button';\n\n<Button${attrs(['variant', 'size', 'loading', 'disabled'])}${isIcon(v.size) ? ' accessibilityLabel="Add"' : ''} onPress={save}>\n  ${isIcon(v.size) ? '<PlusIcon />' : v.children}\n</Button>`,
});
