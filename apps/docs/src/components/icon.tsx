export const Icon = ({ d, className = 'size-4' }: { d: string; className?: string }) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden
		className={className}
	>
		<path d={d} />
	</svg>
);

export const paths = {
	search: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5L20 20',
	monitor: 'M3 5h18v11H3zM8 20h8M12 16v4',
	phone: 'M7 3h10v18H7zM11 18h2',
	moon: 'M12 3a6 6 0 0 0 9 7.5A9 9 0 1 1 12 3',
	chevron: 'M9 6l6 6l-6 6',
	menu: 'M4 7h16M4 12h16M4 17h16',
	copy: 'M8 8h12v12H8zM16 8V4H4v12h4',
	source: 'M8 8l-4 4l4 4M16 8l4 4l-4 4',
	back: 'M15 6l-6 6l6 6',
	list: 'M5 7h14M5 12h10M5 17h12',
};

/** One small icon per menu group and per Start page. */
const glyphs = {
	'Actions and fields': 'M7 9h10a3 3 0 0 1 0 6H7a3 3 0 0 1 0-6M12 5v2M12 17v2',
	'Showing data': 'M4 5h16v14H4zM4 10h16M10 10v9',
	Feedback: 'M4 5h16v11H9l-5 4z',
	Navigation: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M15.5 8.5l-2 5l-5 2l2-5z',
	'Opening and closing': 'M4 4h16v16H4zM4 14h16M10 11l2-2l2 2',
	Loading: 'M12 3a9 9 0 1 0 9 9',
	Install: 'M12 4v11M8 11l4 4l4-4M5 20h14',
	Theme: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5 0-2.5s7 0 7-5c0-5-4-8.5-9-8.5M8 11h.01M12 8h.01M16 11h.01',
	'Page transitions': 'M4 6h9v12H4zM16 8l4 4l-4 4',
	'For AI agents': 'M6 8h12v10H6zM12 4v4M9.5 13h.01M14.5 13h.01M3 12v3M21 12v3',
	'What is new': 'M12 8v4l3 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18',
};
export const glyph = (name: string) => Object.entries(glyphs).find(([key]) => key === name)?.[1] ?? '';

export const Logo = () => (
	<svg viewBox="0 0 100 100" aria-hidden className="size-6 flex-none">
		<rect x="6" y="6" width="42" height="42" rx="5" fill="currentColor" />
		<path d="M52 11a5 5 0 0 1 5-5a37 37 0 0 1 37 37a5 5 0 0 1-5 5H57a5 5 0 0 1-5-5Z" fill="currentColor" />
		<rect x="6" y="52" width="42" height="42" rx="5" fill="currentColor" />
		<circle cx="73" cy="73" r="21" fill="#fecd00" />
	</svg>
);
