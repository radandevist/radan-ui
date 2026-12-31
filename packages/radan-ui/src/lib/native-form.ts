import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

// One `reset` listener for the whole page (not one per control): it walks the form's elements and calls the reset
// callback each hidden input registered. A list of 100 rows costs 100 map entries, no more listeners.
const resets = new WeakMap<Element, () => void>();
let listening = false;
const listen = () => {
	if (listening) {
		return;
	}
	listening = true;
	document.addEventListener('reset', (event) => {
		if (event.target instanceof HTMLFormElement) {
			for (const element of event.target.elements) {
				resets.get(element)?.();
			}
		}
	});
};

const noSubscribe = () => () => undefined;

/**
 * What a checkbox or a switch needs from its native `<form>`, solved once for both:
 * - the state is always handed to Base UI (`checked`), so a form `reset` can put the screen and the hidden input
 *   back to `defaultChecked` together (the browser resets the input alone, after the event);
 * - a `<fieldset disabled>` around it turns it off (Base UI's box is a span, which the browser does not disable).
 * `ponytail: a fieldset toggled while the control does not re-render is read at its next render.`
 */
export const useNativeControl = ({
	checked,
	defaultChecked = false,
	disabled,
	onChange,
}: {
	checked: boolean | undefined;
	defaultChecked: boolean | undefined;
	disabled: boolean | undefined;
	onChange: ((checked: boolean) => void) | undefined;
}) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [own, setOwn] = useState(defaultChecked);
	const shown = checked ?? own;
	const controlled = checked !== undefined;
	const latest = useRef({ shown, controlled, defaultChecked });
	// React reads this at every render and again after each commit: a fieldset that changed shows at the next render.
	const blocked = useSyncExternalStore(
		noSubscribe,
		() => inputRef.current?.closest('fieldset:disabled') != null,
		() => false,
	);
	useLayoutEffect(() => {
		latest.current = { shown, controlled, defaultChecked };
	}, [shown, controlled, defaultChecked]);
	useLayoutEffect(() => {
		const input = inputRef.current;
		if (!input) {
			return;
		}
		listen();
		// The browser resets the input after the event: put it right once that is done.
		resets.set(input, () => {
			setTimeout(() => {
				const now = latest.current;
				const next = now.controlled ? now.shown : now.defaultChecked;
				input.checked = next;
				if (!now.controlled) {
					setOwn(next);
				}
			});
		});
		return () => {
			resets.delete(input);
		};
	}, []);
	return {
		inputRef,
		checked: shown,
		disabled: disabled || blocked,
		onCheckedChange: (next: boolean) => {
			if (!controlled) {
				setOwn(next);
			}
			onChange?.(next);
		},
	};
};
