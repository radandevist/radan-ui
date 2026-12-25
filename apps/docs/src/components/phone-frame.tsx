import { type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const page = '<!doctype html><html><head><meta charset="utf-8"></head><body data-phone></body></html>';

/**
 * A window of a phone's width: what is inside sees a phone's viewport, so `max-md:` classes and `100vw` give the phone
 * layout whatever the size of the site. It starts from the site's styles and follows its dark mode.
 */
export const PhoneFrame = ({ title, height, children }: { title: string; height: number; children: ReactNode }) => {
	const frame = useRef<HTMLIFrameElement>(null);
	const [body, setBody] = useState<HTMLElement | null>(null);
	useEffect(() => {
		const el = frame.current;
		if (!el) {
			return;
		}
		let stop = () => {};
		const mount = () => {
			const doc = el.contentDocument;
			// Before the page of the frame has loaded, it is still `about:blank`.
			if (!doc?.body.hasAttribute('data-phone') || doc.head.querySelector('[data-site]')) {
				return;
			}
			for (const node of document.head.querySelectorAll('link[rel="stylesheet"], style')) {
				const copy = node.cloneNode(true);
				if (copy instanceof HTMLElement) {
					copy.dataset.site = '';
				}
				doc.head.append(copy);
			}
			doc.body.className = 'bg-background text-foreground antialiased';
			const dark = () =>
				doc.documentElement.classList.toggle('dark', document.documentElement.classList.contains('dark'));
			dark();
			const observer = new MutationObserver(dark);
			observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
			stop = () => observer.disconnect();
			setBody(doc.body);
		};
		mount();
		el.addEventListener('load', mount);
		return () => {
			el.removeEventListener('load', mount);
			stop();
		};
	}, []);
	return (
		<>
			<iframe
				ref={frame}
				title={title}
				srcDoc={page}
				style={{ height }}
				className="w-full max-w-[390px] rounded-card border border-border"
			/>
			{body && createPortal(children, body)}
		</>
	);
};
