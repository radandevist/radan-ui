import { Button } from '@radandevist/radan-ui/button';
import { type ComponentProps, type ReactNode, useRef, useState } from 'react';

const kind = (m: RegExpMatchArray) => {
	if (m[1]) {
		return 'tk-c';
	}
	if (m[2]) {
		return 'tk-s';
	}
	return m[3] ? 'tk-k' : 'tk-t';
};

const TOKENS =
	/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^#[^\n]*)|('[^'\n]*'|"[^"\n]*"|`[^`]*`)|\b(import|from|const|export|return|default|require|module|function)\b|(<\/?[A-Z][\w.]*|\/>)/gm;

/** Colours the code: comments, strings, keywords and component tags. Four colours, light and dark, are enough. */
export const paint = (code: string) => {
	const out: ReactNode[] = [];
	let last = 0;
	for (const m of code.matchAll(TOKENS)) {
		out.push(code.slice(last, m.index));
		out.push(
			<span key={m.index} className={kind(m)}>
				{m[0]}
			</span>,
		);
		last = m.index + m[0].length;
	}
	out.push(code.slice(last));
	return out;
};

/**
 * The label of a copy button and the function to call: it says what happened, then goes back. The clipboard is written
 * in the click itself, with the text still pending: Safari refuses a write that comes after an await.
 */
export const useCopy = (get: () => string | Promise<string>, idle: string): [string, () => void] => {
	const [message, setMessage] = useState('');
	const timer = useRef(0);
	return [
		message || idle,
		async () => {
			clearTimeout(timer.current);
			try {
				const text = Promise.resolve(get());
				if (!('ClipboardItem' in window)) {
					await navigator.clipboard.writeText(await text);
				} else {
					const blob = text.then((t) => new Blob([t], { type: 'text/plain' }));
					await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
				}
				setMessage('Copied');
			} catch {
				setMessage('Copy failed');
			}
			timer.current = window.setTimeout(() => setMessage(''), 1500);
		},
	];
};

export const CodeBlock = ({ title, children }: { title?: string; children: string }) => {
	const [label, copy] = useCopy(() => children, 'Copy');
	return (
		<div className="code mt-4 overflow-hidden rounded-card border border-border">
			<div className="flex h-10 items-center justify-between pr-1.5 pl-4 text-[13px] text-muted-foreground">
				<span>{title}</span>
				<Button variant="ghost" size="sm" onPress={copy}>
					{label}
				</Button>
			</div>
			<pre className="overflow-x-auto px-4 pb-4 font-mono text-[13.5px] leading-6">
				<code>{paint(children)}</code>
			</pre>
		</div>
	);
};

export const InlineCode = (props: ComponentProps<'code'>) => (
	<code
		className="rounded-md bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.9em] [overflow-wrap:anywhere]"
		{...props}
	/>
);
