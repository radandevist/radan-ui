import { createContext, useContext } from 'react';

/** What the parts read from `Slider`: the scale (marks), the spoken value and name (thumb). */
export type SliderState = {
	min: number;
	max: number;
	format: (value: number) => string;
	accessibilityLabel?: string;
	labelledBy?: string;
};

export const SliderContext = createContext<SliderState | null>(null);

export const useSlider = () => {
	const state = useContext(SliderContext);
	if (!state) {
		throw new Error('Slider parts must be inside <Slider>');
	}
	return state;
};
