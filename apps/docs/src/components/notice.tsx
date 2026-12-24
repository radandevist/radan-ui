import type { ReactNode } from 'react';

import { Icon } from './icon';

export type Level = 'note' | 'tip' | 'warning' | 'danger';

export const icons: Record<Level, string> = {
	note: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 11v5M12 8h.01',
	tip: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3',
	warning: 'M12 4L2.5 20h19zM12 10v4M12 17h.01',
	danger: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5M12 16h.01',
};

/** A point of attention: colour, icon and a title in words, so the colour is never the only signal. */
export const Notice = ({ level, title, children }: { level: Level; title: string; children: ReactNode }) => (
	<div role="note" className={`notice notice-${level} mt-6 flex gap-3.5 rounded-card border p-4`}>
		<Icon d={icons[level]} className="mt-0.5 size-5 flex-none" />
		<div className="min-w-0">
			<p className="font-semibold">
				<span className="sr-only">{level}: </span>
				{title}
			</p>
			<div className="mt-1 leading-7 text-foreground [&>p]:m-0">{children}</div>
		</div>
	</div>
);
