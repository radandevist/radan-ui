import { createContext, type ReactNode, useContext, useState } from 'react';

export type Platform = 'web' | 'native';
const Context = createContext<{ platform: Platform; setPlatform: (p: Platform) => void }>({
	platform: 'web',
	setPlatform: () => {},
});

/** The Web / Native choice, one for the whole site. */
export const PlatformProvider = ({ children }: { children: ReactNode }) => {
	const [platform, setPlatform] = useState<Platform>('web');
	return <Context value={{ platform, setPlatform }}>{children}</Context>;
};
export const usePlatform = () => useContext(Context);
