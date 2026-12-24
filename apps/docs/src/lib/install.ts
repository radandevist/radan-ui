/** The command that adds the package, for the Overview and the Install page. */
export const installCommand = (native: boolean) =>
	native
		? 'pnpm add @radandevist/radan-ui nativewind react-native-css'
		: 'pnpm add @radandevist/radan-ui @base-ui/react';
