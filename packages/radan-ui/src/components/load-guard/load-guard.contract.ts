/** Tells a page load from an action: `true` for a call that loads a page. */
export type IsLoaderCall = (input: RequestInfo | URL, init?: RequestInit) => boolean;

/**
 * What `installLoadGuard` takes.
 * @platform web
 */
export type InstallLoadGuardOptions = {
	/**
	 * Which calls load a page, so the guard may stop them. Any other call goes through untouched. `isServerFnGet` fits TanStack Start: a GET to `/_serverFn/` without the `x-no-load-timeout` header.
	 */
	isLoaderCall: (input: RequestInfo | URL, init?: RequestInit) => boolean;
};

/**
 * What `withLoadTimeout` takes.
 * @platform web
 */
export type LoadTimeoutOptions = {
	/**
	 * Which calls load a page, so the guard may stop them. Any other call goes through untouched.
	 */
	isLoaderCall: (input: RequestInfo | URL, init?: RequestInit) => boolean;
	/**
	 * How long a loading call may take, in milliseconds. After it the call fails with an Error whose message is `load_timeout`, and `isLoadTimeout` tells it.
	 * @default 20000
	 */
	limitMs?: number;
};
