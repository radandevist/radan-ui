const timers = new WeakMap<Element, number>();

/** Scrolls to an option and flashes it, so the eye finds it even when it cannot reach the top of the window. */
export const go = (id: string) => {
	const e = document.getElementById(id);
	if (!e) {
		return false;
	}
	e.scrollIntoView();
	if (id.startsWith('o-')) {
		clearTimeout(timers.get(e));
		e.classList.remove('spot');
		void e.offsetWidth;
		e.classList.add('spot');
		timers.set(
			e,
			window.setTimeout(() => e.classList.remove('spot'), 1700),
		);
	}
	return true;
};

/**
 * Goes to an anchor of the page that just opened, retrying for a second while it mounts. When the page is there and the
 * anchor is not, it sits in the other platform's content: `flip` switches to it (once).
 */
export const reach = (id: string, flip: () => void) => {
	const start = performance.now();
	let frames = 0;
	let flipped = false;
	const step = () => {
		if (go(id)) {
			return;
		}
		if (!flipped && ++frames > 2 && document.querySelector('main h2')) {
			flipped = true;
			flip();
		}
		if (performance.now() - start < 1000) {
			requestAnimationFrame(step);
		}
	};
	step();
};
