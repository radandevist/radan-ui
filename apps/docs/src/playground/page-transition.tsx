import { Button } from '@radandevist/radan-ui/button';
import { PageBack } from '@radandevist/radan-ui/page-transition';
import { useState } from 'react';

import { definePlayground, quote, text } from './kit';

// Two screens, switched by state: the slide itself needs a router and plays on the whole page (see Page transitions).
const Example = ({ label }: { label: string }) => {
	const [detail, setDetail] = useState(false);
	return (
		<div className="w-full max-w-xs overflow-hidden rounded-card border border-border">
			{detail ? (
				<>
					<div className="flex items-center gap-1 border-b border-border p-2">
						<PageBack label={label} onBack={() => setDetail(false)} />
						<span className="text-[17px] font-semibold">Pickup P-4</span>
					</div>
					<p className="p-4 text-[15px] text-foreground-secondary">Guangzhou Forwarder, 3 parcels.</p>
				</>
			) : (
				<>
					<p className="border-b border-border p-4 text-[17px] font-semibold">Pickups</p>
					<Button variant="ghost" className="m-2" onPress={() => setDetail(true)}>
						Pickup P-4
					</Button>
				</>
			)}
		</div>
	);
};

export default definePlayground({
	controls: { 'PageBack.label': text('Back to pickups') },
	view: (v) => <Example label={String(v['PageBack.label'])} />,
	code: (v) =>
		`import { PageBack } from '@radandevist/radan-ui/page-transition';\n\n<PageBack label=${quote(String(v['PageBack.label']))} onBack={goBack} />`,
});
