/** Scrolls to an option and flashes it, so the eye finds it even when it cannot reach the top of the window. */
export const go = (id: string) => {
	const e = document.getElementById(id);
	if (!e) {
		return;
	}
	e.scrollIntoView();
	if (!id.startsWith('o-')) {
		return;
	}
	e.classList.remove('spot');
	void e.offsetWidth;
	e.classList.add('spot');
	setTimeout(() => e.classList.remove('spot'), 1700);
};
